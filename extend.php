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

namespace Tedem\Alpine;

use Flarum\Api\Endpoint\Index;
use Flarum\Api\Endpoint\Show;
use Flarum\Api\Resource\DiscussionResource;
use Flarum\Api\Resource\ForumResource;
use Flarum\Api\Resource\PostResource;
use Flarum\Extend;
use Flarum\Post\Post;
use Flarum\Settings\Event\Saved;
use Flarum\Settings\SettingsRepositoryInterface;

return [
    // Spoilers and callouts: [spoiler], [spoiler=Title], [note], [tip],
    // [warning]. Their labels come from the stylesheet, so stored posts
    // read right in every language.
    (new Extend\Conditional())->whenExtensionDisabled('fof-spoilers', fn (): array => [
        (new Extend\Formatter())->configure(Formatter\Blocks::class),
    ]),

    // Branded layout for the pages rendered on the server (errors, password
    // reset, email confirmation).
    (new Extend\View())->extendNamespace('flarum.forum', __DIR__.'/views'),

    (new Extend\Frontend('forum'))
        ->js(__DIR__.'/js/dist/forum.js')
        ->css(__DIR__.'/less/forum.less')
        ->route('/legal/{page:terms|privacy|cookies}', 'alpine.legal', Content\LegalPage::class),

    (new Extend\Frontend('admin'))
        ->js(__DIR__.'/js/dist/admin.js')
        ->css(__DIR__.'/less/admin.less'),

    new Extend\Locales(__DIR__.'/locale'),

    (new Extend\ServiceProvider())
        ->register(AlpineServiceProvider::class),

    (new Extend\Routes('api'))
        ->get('/alpine/legal/{page:terms|privacy|cookies}', 'alpine.legal.show', Api\ShowLegalPage::class)
        ->get('/alpine/widgets', 'alpine.widgets', Api\ShowWidgets::class)
        ->get('/alpine/members', 'alpine.members', Api\ListMembers::class)
        ->get('/alpine/posts/{id:[0-9]+}/reactions', 'alpine.reactions.list', Api\ListReactions::class)
        ->post('/alpine/posts/{id:[0-9]+}/reactions', 'alpine.reactions.toggle', Api\ToggleReaction::class)
        ->post('/alpine/discussions/{id:[0-9]+}/best-answer', 'alpine.best-answer', Api\SetBestAnswer::class)
        ->post('/alpine/discussions/{id:[0-9]+}/view', 'alpine.view', Api\RecordView::class),

    (new Extend\Frontend('forum'))
        ->route('/members', 'alpine.members')
        // Open Graph, Twitter, and JSON-LD tags, after the page's own content.
        ->content(Seo\SeoMeta::class, -100),

    // Sitemap and robots.txt, unless FoF Sitemap already provides them.
    (new Extend\Conditional())
        ->whenExtensionDisabled('fof-sitemap', fn (): array => [
            (new Extend\Routes('forum'))
                ->get('/sitemap.xml', 'alpine.sitemap', Seo\Sitemap::class)
                ->get('/robots.txt', 'alpine.robots', Seo\Robots::class),
        ]),

    (new Extend\Model(Post::class))
        ->hasMany('alpineReactions', Reactions\Reaction::class, 'post_id'),

    (new Extend\ApiResource(PostResource::class))
        ->fields(Api\PostFields::class)
        ->endpoint([Index::class, Show::class], fn ($endpoint) => $endpoint->eagerLoad('alpineReactions')),

    // The discussion list shows an excerpt of the first post, so the server
    // includes it in the list it preloads with the page.
    (new Extend\ApiResource(DiscussionResource::class))
        ->fields(Api\DiscussionFields::class)
        ->endpoint(Index::class, function (Index $endpoint): Index {
            $excerpt = resolve(SettingsRepositoryInterface::class)->get('tedem-alpine.list_excerpt', true);

            $endpoint->eagerLoadWhenIncluded([
                'firstPost' => ['firstPost.alpineReactions'],
                'mostRelevantPost' => ['mostRelevantPost.alpineReactions'],
            ]);

            return $excerpt ? $endpoint->addDefaultInclude(['firstPost']) : $endpoint;
        })
        // Posts included with a discussion carry their reactions: Load them
        // in one query instead of one per post.
        ->endpoint(Show::class, fn (Show $endpoint): Show => $endpoint->eagerLoadWhenIncluded([
            'firstPost' => ['firstPost.alpineReactions'],
            'lastPost' => ['lastPost.alpineReactions'],
        ])),

    (new Extend\ApiResource(ForumResource::class))
        ->fields(Api\ForumFields::class),

    (new Extend\Settings())
        ->default('tedem-alpine.accent', 'indigo')
        ->default('tedem-alpine.radius', 'default')
        ->default('tedem-alpine.nav_links', "Discussions | / | fa-comments\nTags | /tags | fa-tags")
        ->default('tedem-alpine.cookie_enabled', true)
        ->default('tedem-alpine.footer_stats', true)
        ->default('tedem-alpine.widget_stats', true)
        ->default('tedem-alpine.widget_online', true)
        ->default('tedem-alpine.widget_top', true)
        ->default('tedem-alpine.widget_newest', true)
        ->default('tedem-alpine.hover_cards', true)
        ->default('tedem-alpine.back_to_top', true)
        ->default('tedem-alpine.reading_progress', true)
        ->default('tedem-alpine.list_layout', 'list')
        ->default('tedem-alpine.list_excerpt', true)
        ->default('tedem-alpine.post_details', true)
        ->default('tedem-alpine.pattern', 'dots')
        ->default('tedem-alpine.seo_enabled', true)
        ->default('tedem-alpine.share_enabled', true)
        ->default('tedem-alpine.mobile_tabbar', true)
        ->default('tedem-alpine.code_tools', true)
        ->default('tedem-alpine.lightbox', true)
        ->default('tedem-alpine.recent_replies', true)
        ->default('tedem-alpine.related_discussions', true)
        ->default('tedem-alpine.drafts', true)
        ->default('tedem-alpine.postbit', 'vertical')
        ->default('tedem-alpine.shortcuts', true)
        ->default('tedem-alpine.levels', true)
        ->default('tedem-alpine.toc', true)
        ->default('tedem-alpine.best_answer', true)
        ->default('tedem-alpine.reactions', true)
        ->default('tedem-alpine.views', true)
        ->default('tedem-alpine.members_page', true)
        ->default('tedem-alpine.widget_trending', true)
        ->default('tedem-alpine.widget_tags', true)
        ->default('tedem-alpine.announcement_style', 'primary')
        // Saving any of these rebuilds the stylesheets. The license key is
        // here because Pro unlocks the accent and corner settings.
        ->registerLessConfigVar('alpine-accent', 'tedem-alpine.accent', Less\AccentVar::class)
        ->registerLessConfigVar('alpine-radius', 'tedem-alpine.radius', Less\RadiusVar::class)
        ->registerLessConfigVar('alpine-license', 'tedem-alpine.license_key', fn (): string => 'true'),

    (new Extend\Event())
        ->listen(Saved::class, RecompileAdminCss::class),
];
