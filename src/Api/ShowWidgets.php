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

use Carbon\Carbon;
use Flarum\Discussion\Discussion;
use Flarum\Http\RequestUtil;
use Flarum\Http\SlugManager;
use Flarum\Post\CommentPost;
use Flarum\User\Guest;
use Flarum\User\User;
use Illuminate\Contracts\Cache\Repository as Cache;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\License\Edition;

/**
 * Sidebar widgets (Pro): members online, top posters, newest members.
 * Cached for a minute; only public profile data is returned.
 */
final readonly class ShowWidgets implements RequestHandlerInterface
{
    public function __construct(
        private Edition $edition,
        private Cache $cache,
        private SlugManager $slugs,
    ) {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        // A private forum keeps its members to itself.
        if (! $this->edition->isPro() || RequestUtil::getActor($request)->cannot('viewForum')) {
            return new JsonResponse(['online' => [], 'top' => [], 'newest' => [], 'trending' => [], 'onlineCount' => 0]);
        }

        return new JsonResponse($this->cache->remember('tedem-alpine.widgets', 60, fn (): array => $this->build()));
    }

    private function build(): array
    {
        $online = User::query()
            ->where('last_seen_at', '>', Carbon::now()->subMinutes(5))
            ->orderByDesc('last_seen_at')
            ->limit(500)
            ->get()
            ->filter(fn (User $user): bool => (bool) $user->getPreference('discloseOnline'));

        return [
            'onlineCount' => $online->count(),
            'online' => $online->take(12)->map(fn (User $u): array => $this->user($u))->values(),
            'top' => User::query()->where('comment_count', '>', 0)->orderByDesc('comment_count')->limit(5)->get()
                ->map(fn (User $u): array => $this->user($u) + ['count' => (int) $u->comment_count])->values(),
            'newest' => User::query()->whereNotNull('is_email_confirmed')->where('is_email_confirmed', true)
                ->orderByDesc('joined_at')->limit(5)->get()
                ->map(fn (User $u): array => $this->user($u) + ['joinedAt' => $u->joined_at?->toIso8601String()])->values(),
            'trending' => $this->trending(),
        ];
    }

    /**
     * Public discussions with the most replies in the last seven days. The
     * list is cached for everyone, so it only uses what guests can see.
     */
    private function trending(): array
    {
        $counts = CommentPost::query()
            ->where('created_at', '>', Carbon::now()->subDays(7))
            ->whereNull('hidden_at')
            ->where('is_private', false)
            ->where('number', '>', 1)
            ->groupBy('discussion_id')
            ->selectRaw('discussion_id, count(*) as recent')
            ->orderByDesc('recent')
            ->limit(20)
            ->pluck('recent', 'discussion_id');

        if ($counts->isEmpty()) {
            return [];
        }

        return Discussion::query()
            ->whereVisibleTo(new Guest())
            ->whereIn('id', $counts->keys())
            ->get()
            ->sortByDesc(fn (Discussion $d) => $counts[$d->id])
            ->take(5)
            ->map(fn (Discussion $d): array => [
                'id' => $d->id,
                'slug' => $this->slugs->forResource(Discussion::class)->toSlug($d),
                'title' => $d->title,
                'recent' => (int) $counts[$d->id],
                'replies' => max(0, (int) $d->comment_count - 1),
            ])
            ->values()
            ->all();
    }

    private function user(User $user): array
    {
        return [
            'displayName' => $user->display_name,
            'slug' => $this->slugs->forResource(User::class)->toSlug($user),
            'avatarUrl' => $user->avatar_url,
            'color' => $user->color,
        ];
    }
}
