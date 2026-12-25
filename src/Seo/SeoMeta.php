<?php

/*
 * This file is part of tedem/flarum-alpine.
 *
 * Copyright (c) Medet Erdal.
 *
 * For the full copyright and license information, please view the
 * LICENSE.md file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tedem\Alpine\Seo;

use Flarum\Frontend\Document;
use Flarum\Settings\SettingsRepositoryInterface;
use Illuminate\Support\Str;
use Psr\Http\Message\ServerRequestInterface as Request;

/**
 * Open Graph, Twitter card, and JSON-LD tags, so shared links get a title,
 * description, and image, and search engines see discussions as forum posts.
 * Runs after the page's own content (low priority) to read its title.
 */
final readonly class SeoMeta
{
    public function __construct(private SettingsRepositoryInterface $settings)
    {
    }

    public function __invoke(Document $document, Request $request): void
    {
        if (! $this->settings->get('tedem-alpine.seo_enabled', true)) {
            return;
        }

        $forum = $document->getForumApiDocument()['data']['attributes'] ?? [];
        $site = (string) ($forum['title'] ?? '');
        $title = $document->title ?: $site;
        $description = (string) ($document->meta['description'] ?? $forum['description'] ?? '');
        $url = $document->canonicalUrl ?: (string) $request->getUri();
        $image = $this->settings->get('tedem-alpine.og_image') ?: ($forum['logoUrl'] ?? null);
        $type = 'website';
        $ld = null;

        $api = $document->payload['apiDocument'] ?? null;
        $data = is_object($api) ? ($api->data ?? null) : null;

        if (is_object($data) && ($data->type ?? null) === 'discussions') {
            $type = 'article';
            $first = $this->firstPost($api);
            $author = $this->included($api, 'users', $data->relationships->user->data->id ?? null);

            if ($first) {
                $description = Str::limit(trim(preg_replace('/\s+/u', ' ', strip_tags($this->withoutSpoilers((string) ($first->attributes->contentHtml ?? ''))))), 200);
            }

            $ld = [
                '@context' => 'https://schema.org',
                '@type' => 'DiscussionForumPosting',
                'headline' => $data->attributes->title ?? $title,
                'url' => $url,
                'datePublished' => $data->attributes->createdAt ?? null,
                'text' => $description,
                'author' => ['@type' => 'Person', 'name' => $author->attributes->displayName ?? '[deleted]'],
                'interactionStatistic' => [
                    '@type' => 'InteractionCounter',
                    'interactionType' => 'https://schema.org/CommentAction',
                    'userInteractionCount' => max(0, (int) ($data->attributes->commentCount ?? 1) - 1),
                ],
            ];
        } elseif (is_object($data) && ($data->type ?? null) === 'users') {
            $type = 'profile';
        } elseif (trim($request->getUri()->getPath(), '/') === '') {
            $ld = [
                '@context' => 'https://schema.org',
                '@type' => 'WebSite',
                'name' => $site,
                'url' => $url,
                'potentialAction' => [
                    '@type' => 'SearchAction',
                    'target' => rtrim($url, '/').'/?q={search_term_string}',
                    'query-input' => 'required name=search_term_string',
                ],
            ];
        }

        if ($description !== '' && empty($document->meta['description'])) {
            $document->meta['description'] = $description;
        }

        $tags = [
            'og:site_name' => $site,
            'og:type' => $type,
            'og:title' => $title,
            'og:description' => $description,
            'og:url' => $url,
            'og:image' => $image,
        ];

        foreach (array_filter($tags) as $property => $content) {
            $document->head[] = '<meta property="'.$property.'" content="'.e($content).'">';
        }

        $document->head[] = '<meta name="twitter:card" content="'.($image ? 'summary_large_image' : 'summary').'">';
        $document->head[] = '<meta name="twitter:title" content="'.e($title).'">';

        if ($description !== '') {
            $document->head[] = '<meta name="twitter:description" content="'.e($description).'">';
        }

        if ($ld) {
            $document->head[] = '<script type="application/ld+json">'.json_encode(array_filter($ld), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP).'</script>';
        }
    }

    private function firstPost(object $api): ?object
    {
        foreach ($api->included ?? [] as $item) {
            if (($item->type ?? null) === 'posts' && (int) ($item->attributes->number ?? 0) === 1) {
                return $item;
            }
        }

        return null;
    }

    private function included(object $api, string $type, mixed $id): ?object
    {
        foreach ($api->included ?? [] as $item) {
            if (($item->type ?? null) === $type && (string) ($item->id ?? '') === (string) $id) {
                return $item;
            }
        }

        return null;
    }

    /** Spoilers (Alpine's and FoF's) must not show up in link previews. */
    private function withoutSpoilers(string $html): string
    {
        return (string) preg_replace([
            '#<details\b[^>]*>.*?</details>#is',
            '#<span class="spoiler"[^>]*>.*?</span>#is',
        ], ' ', $html);
    }
}
