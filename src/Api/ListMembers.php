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
use Flarum\Extension\ExtensionManager;
use Flarum\Group\Group;
use Flarum\Http\RequestUtil;
use Flarum\Http\SlugManager;
use Flarum\User\Exception\PermissionDeniedException;
use Flarum\User\User;
use Illuminate\Support\Arr;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\License\Edition;

/**
 * Member directory (Pro). Needs the core "View user list" permission; only
 * public profile data is returned, and online state only for members who
 * share it.
 */
final readonly class ListMembers implements RequestHandlerInterface
{
    private const int PER_PAGE = 24;

    // No "last seen" sort: it would reveal when members who hide their
    // online status were last around.
    private const array SORTS = ['posts', 'newest', 'oldest', 'discussions', 'name'];

    public function __construct(private Edition $edition, private SlugManager $slugs, private ExtensionManager $extensions)
    {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $actor = RequestUtil::getActor($request);

        if (! $this->edition->isPro() || ! $actor->can('searchUsers')) {
            throw new PermissionDeniedException();
        }

        $params = $request->getQueryParams();
        $q = trim(mb_substr((string) Arr::get($params, 'q', ''), 0, 60));
        $sort = in_array(Arr::get($params, 'sort'), self::SORTS, true) ? Arr::get($params, 'sort') : 'posts';
        $group = (int) Arr::get($params, 'group', 0);
        $page = max(1, (int) Arr::get($params, 'page', 1));

        // Only groups the member may see: a hidden group's members stay hidden.
        $visibleGroups = Group::whereVisibleTo($actor)->where('is_hidden', false)
            ->whereNotIn('id', [Group::GUEST_ID, Group::MEMBER_ID])->get();

        if ($group && ! $visibleGroups->contains('id', $group)) {
            $group = 0;
        }

        $nicknames = $this->extensions->isEnabled('flarum-nicknames');
        $query = User::query()->whereVisibleTo($actor)->where('is_email_confirmed', true);

        if ($q !== '') {
            $like = '%'.addcslashes($q, '%_\\').'%';
            $query->where(function ($query) use ($like, $nicknames): void {
                $query->where('username', 'like', $like);
                if ($nicknames) {
                    $query->orWhere('nickname', 'like', $like);
                }
            });
        }

        if ($group) {
            $query->whereHas('groups', fn ($groups) => $groups->where('groups.id', $group));
        }

        match ($sort) {
            'newest' => $query->orderByDesc('joined_at'),
            'oldest' => $query->orderBy('joined_at'),
            'discussions' => $query->orderByDesc('discussion_count'),
            'name' => $query->orderBy('username'),
            default => $query->orderByDesc('comment_count'),
        };

        $total = (clone $query)->count();
        $users = $query->with('groups')->skip(($page - 1) * self::PER_PAGE)->take(self::PER_PAGE + 1)->get();
        $online = Carbon::now()->subMinutes(5);

        return new JsonResponse([
            'total' => $total,
            'hasMore' => $users->count() > self::PER_PAGE,
            'groups' => $visibleGroups
                ->map(fn (Group $g): array => ['id' => $g->id, 'name' => $g->name_plural, 'color' => $g->color, 'icon' => $g->icon])->values(),
            'members' => $users->take(self::PER_PAGE)->map(function (User $user) use ($online): array {
                $discloses = (bool) $user->getPreference('discloseOnline');

                return [
                    'displayName' => $user->display_name,
                    'slug' => $this->slugs->forResource(User::class)->toSlug($user),
                    'avatarUrl' => $user->avatar_url,
                    'color' => $user->color,
                    'joinedAt' => $user->joined_at?->toIso8601String(),
                    'posts' => (int) $user->comment_count,
                    'discussions' => (int) $user->discussion_count,
                    'online' => $discloses && $user->last_seen_at && $user->last_seen_at->gt($online),
                    'groups' => $user->groups->where('is_hidden', false)
                        ->map(fn (Group $g): array => ['name' => $g->name_singular, 'color' => $g->color, 'icon' => $g->icon])->values(),
                ];
            })->values(),
        ]);
    }
}
