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

namespace Tedem\Alpine\Api;

use Flarum\Api\Context;
use Flarum\Api\Schema;
use Flarum\Discussion\Discussion;
use Flarum\Http\SlugManager;
use Flarum\Post\CommentPost;
use Flarum\Settings\SettingsRepositoryInterface;
use Flarum\User\User;
use Illuminate\Contracts\Cache\Repository as Cache;
use Tedem\Alpine\Legal\LegalPages;
use Tedem\Alpine\License\Edition;

/**
 * Forum attributes the theme's front end reads: one "alpine" object with the
 * public settings, edition, and footer statistics, and the license state for
 * admins. Pro-only settings are sent only when the forum runs Pro.
 */
final readonly class ForumFields
{
    public const array PATTERNS = ['dots', 'grid', 'diagonal', 'waves', 'circuit', 'none'];

    private const array SOCIAL = ['facebook', 'x', 'instagram', 'discord', 'youtube', 'github', 'linkedin', 'tiktok'];

    public function __construct(
        private SettingsRepositoryInterface $settings,
        private Edition $edition,
        private LegalPages $legal,
        private Cache $cache,
        private SlugManager $slugs,
    ) {
    }

    public function __invoke(): array
    {
        return [
            Schema\Arr::make('alpine')->get(fn (object $model, Context $context): array => $this->attributes($context->getActor()->can('viewForum'))),

            Schema\Arr::make('alpineLicense')
                ->visible(fn (object $model, Context $context): bool => $context->getActor()->isAdmin())
                ->get(fn (): array => $this->edition->state()),
        ];
    }

    private function attributes(bool $canView): array
    {
        $pro = $this->edition->isPro();

        $attributes = [
            'edition' => $this->edition->name(),
            'nav' => $this->links('nav_links', true),
            'footer' => [
                'about' => (string) $this->setting('footer_about'),
                'links' => $this->links('footer_links', false),
                'social' => $this->social(),
                'stats' => (bool) $this->setting('footer_stats', true),
                'credit' => ! $pro || ! $this->setting('hide_credit'),
            ],
            // A private forum shows its guests no member names.
            'stats' => $canView ? $this->stats() : ['newest' => null] + $this->stats(),
            'cookie' => [
                'enabled' => (bool) $this->setting('cookie_enabled', true),
                'text' => (string) $this->setting('cookie_text'),
            ],
            'legal' => $this->legal->available(),
            // Statistics is free; the community cards are Pro.
            'widgets' => array_values(array_filter(
                ['stats', 'tags'],
                fn (string $widget): bool => (bool) $this->setting("widget_$widget", true)
            )),
            'excerpt' => (bool) $this->setting('list_excerpt', true),
            'postDetails' => (bool) $this->setting('post_details', true),
            // Post layout: author column at the side (vertical) or in the header.
            'postbit' => $this->setting('postbit') === 'horizontal' ? 'horizontal' : 'vertical',
            // Free uses the dot pattern; Pro picks any or none.
            'pattern' => $pro && in_array($this->setting('pattern'), self::PATTERNS, true) ? $this->setting('pattern') : 'dots',
            // Feature switches. Free: share, mobile tab bar, code tools,
            // image viewer, recent replies. Pro adds the community features.
            'features' => array_values(array_filter(
                array_merge(
                    ['share', 'mobile_tabbar', 'code_tools', 'lightbox', 'recent_replies', 'related', 'drafts', 'shortcuts'],
                    $pro ? ['best_answer', 'reactions', 'views', 'members_page', 'levels', 'toc'] : []
                ),
                fn (string $feature): bool => (bool) $this->setting(match ($feature) {
                    'share' => 'share_enabled',
                    'related' => 'related_discussions',
                    default => $feature,
                }, true)
            )),
        ];

        if ($pro) {
            $attributes['announcement'] = [
                'enabled' => (bool) $this->setting('announcement_enabled'),
                'text' => (string) $this->setting('announcement_text'),
                'link' => $this->url((string) $this->setting('announcement_link')),
                'style' => (string) $this->setting('announcement_style', 'primary'),
                'id' => substr(md5((string) $this->setting('announcement_text')), 0, 8),
            ];
            $attributes['widgets'] = array_values(array_filter(
                ['stats', 'tags', 'trending', 'online', 'top', 'newest'],
                fn (string $widget): bool => (bool) $this->setting("widget_$widget", true)
            ));
            $attributes['hoverCards'] = (bool) $this->setting('hover_cards', true);
            $attributes['listLayout'] = in_array($this->setting('list_layout'), ['list', 'cards'], true) ? $this->setting('list_layout') : 'list';
            $attributes['hero'] = [
                'style' => (string) $this->setting('hero_style', 'gradient'),
                'cta' => (string) $this->setting('hero_cta'),
                'ctaUrl' => $this->url((string) $this->setting('hero_cta_url')),
            ];
            $attributes['backToTop'] = (bool) $this->setting('back_to_top', true);
            $attributes['readingProgress'] = (bool) $this->setting('reading_progress', true);
        }

        return $attributes;
    }

    private function setting(string $key, mixed $default = null): mixed
    {
        return $this->settings->get("tedem-alpine.$key", $default);
    }

    /**
     * Links written one per line as "Label | URL" or "Label | URL | icon".
     *
     * @return list<array{label: string, url: string, icon?: string}>
     */
    private function links(string $key, bool $icons): array
    {
        $links = [];

        foreach (preg_split('/\R/', (string) $this->setting($key)) as $line) {
            $parts = array_map(trim(...), explode('|', $line, 3));

            if (count($parts) < 2 || $parts[0] === '' || ($url = $this->url($parts[1])) === null) {
                continue;
            }

            $link = ['label' => mb_substr($parts[0], 0, 60), 'url' => $url];

            if ($icons && isset($parts[2]) && preg_match('/^(fa[a-z]*\s+)?fa-[a-z0-9-]+$/', $parts[2])) {
                $link['icon'] = str_contains($parts[2], ' ') ? $parts[2] : 'fas '.$parts[2];
            }

            $links[] = $link;
        }

        return array_slice($links, 0, 12);
    }

    /** Site-relative paths and http(s) links only; anything else is dropped. */
    private function url(string $url): ?string
    {
        $url = trim($url);

        if ($url === '' || mb_strlen($url) > 500) {
            return null;
        }

        return (str_starts_with($url, '/') && ! str_starts_with($url, '//')) || preg_match('#^https?://#i', $url) ? $url : null;
    }

    /** @return array<string, string> */
    private function social(): array
    {
        $social = [];

        foreach (self::SOCIAL as $network) {
            $url = $this->url((string) $this->setting("social_$network"));

            if ($url !== null && preg_match('#^https?://#i', $url)) {
                $social[$network] = $url;
            }
        }

        return $social;
    }

    private function stats(): array
    {
        return $this->cache->remember('tedem-alpine.stats', 600, function (): array {
            $newest = User::query()->where('is_email_confirmed', true)->orderByDesc('joined_at')->first();

            return [
                'users' => User::query()->count(),
                'discussions' => Discussion::query()->whereNull('hidden_at')->where('is_private', false)->count(),
                'posts' => CommentPost::query()->whereNull('hidden_at')->where('is_private', false)->count(),
                'newest' => $newest ? [
                    'displayName' => $newest->display_name,
                    'slug' => $this->slugs->forResource(User::class)->toSlug($newest),
                ] : null,
            ];
        });
    }
}
