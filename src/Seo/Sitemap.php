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

use Flarum\Discussion\Discussion;
use Flarum\Extension\ExtensionManager;
use Flarum\Http\SlugManager;
use Flarum\Http\UrlGenerator;
use Flarum\Tags\Tag;
use Flarum\User\Guest;
use Illuminate\Contracts\Cache\Repository as Cache;
use Laminas\Diactoros\Response\TextResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\Legal\LegalPages;

/**
 * /sitemap.xml: the home page, tags, and every discussion a guest can read.
 * Registered only while FoF Sitemap is off. Cached for an hour.
 */
final readonly class Sitemap implements RequestHandlerInterface
{
    private const int LIMIT = 50000;

    public function __construct(
        private UrlGenerator $url,
        private SlugManager $slugs,
        private Cache $cache,
        private ExtensionManager $extensions,
        private LegalPages $legal,
    ) {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $xml = $this->cache->remember('tedem-alpine.sitemap', 3600, fn (): string => $this->build());

        return new TextResponse($xml, 200, ['Content-Type' => 'application/xml; charset=utf-8']);
    }

    private function build(): string
    {
        $forum = $this->url->to('forum');
        $entries = [[$forum->base(), null]];

        if ($this->extensions->isEnabled('flarum-tags')) {
            $entries[] = [$forum->route('tags'), null];

            foreach (Tag::query()->whereVisibleTo(new Guest())->get() as $tag) {
                $entries[] = [$forum->route('tag', ['slug' => $tag->slug]), $tag->last_posted_at];
            }
        }

        foreach ($this->legal->available() as $page) {
            $entries[] = [$forum->route('alpine.legal', ['page' => $page]), null];
        }

        $discussions = Discussion::query()
            ->whereVisibleTo(new Guest())
            ->orderByDesc('last_posted_at')
            ->limit(max(0, self::LIMIT - count($entries)))
            ->select(['id', 'slug', 'title', 'last_posted_at', 'created_at']);

        // A cursor reads one row at a time, so large forums fit in memory.
        foreach ($discussions->cursor() as $discussion) {
            $entries[] = [
                $forum->route('discussion', ['id' => $this->slugs->forResource(Discussion::class)->toSlug($discussion)]),
                $discussion->last_posted_at ?? $discussion->created_at,
            ];
        }

        $out = '<?xml version="1.0" encoding="UTF-8"?>'."\n".'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach ($entries as [$loc, $modified]) {
            $out .= '  <url><loc>'.htmlspecialchars($loc, ENT_XML1).'</loc>'
                .($modified ? '<lastmod>'.$modified->toAtomString().'</lastmod>' : '')
                .'</url>'."\n";
        }

        return $out.'</urlset>'."\n";
    }
}
