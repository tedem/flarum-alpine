<?php

namespace Tedem\Alpine\Api;

use Flarum\Http\RequestUtil;
use Flarum\Http\SlugManager;
use Flarum\Post\PostRepository;
use Flarum\User\User;
use Illuminate\Support\Arr;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\Reactions\Reaction;

/** Who reacted to a post, grouped by reaction. */
class ListReactions implements RequestHandlerInterface
{
    public function __construct(private PostRepository $posts, private SlugManager $slugs)
    {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $actor = RequestUtil::getActor($request);
        $post = $this->posts->findOrFail((int) Arr::get($request->getAttribute('routeParameters'), 'id'), $actor);

        $groups = [];

        foreach (Reaction::query()->where('post_id', $post->id)->with('user')->orderByDesc('created_at')->limit(200)->get() as $reaction) {
            if (! $reaction->user) {
                continue;
            }

            $groups[$reaction->reaction][] = [
                'displayName' => $reaction->user->display_name,
                'slug' => $this->slugs->forResource(User::class)->toSlug($reaction->user),
                'avatarUrl' => $reaction->user->avatar_url,
                'color' => $reaction->user->color,
            ];
        }

        $ordered = [];
        foreach (array_keys(Reaction::TYPES) as $type) {
            if (isset($groups[$type])) {
                $ordered[] = ['reaction' => $type, 'users' => $groups[$type]];
            }
        }

        return new JsonResponse(['groups' => $ordered]);
    }
}
