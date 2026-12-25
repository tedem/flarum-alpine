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
use Flarum\Foundation\ValidationException;
use Flarum\Http\RequestUtil;
use Flarum\Post\PostRepository;
use Flarum\User\Exception\PermissionDeniedException;
use Illuminate\Support\Arr;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\License\Edition;
use Tedem\Alpine\Reactions\Reaction;

/** Sets, changes, or removes the actor's reaction on a post (Pro). */
final readonly class ToggleReaction implements RequestHandlerInterface
{
    public function __construct(private Edition $edition, private PostRepository $posts)
    {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $actor = RequestUtil::getActor($request);
        $actor->assertRegistered();

        if (! $this->edition->isPro()) {
            throw new PermissionDeniedException();
        }

        $id = (int) Arr::get($request->getAttribute('routeParameters'), 'id');
        $post = $this->posts->findOrFail($id, $actor);
        $type = (string) Arr::get((array) $request->getParsedBody(), 'reaction', '');

        if ($post->type !== 'comment' || ! $actor->can('reply', $post->discussion)) {
            throw new PermissionDeniedException();
        }

        if ($type !== '' && ! isset(Reaction::TYPES[$type])) {
            throw new ValidationException(['reaction' => 'Unknown reaction.']);
        }

        $mine = Reaction::query()->where('post_id', $post->id)->where('user_id', $actor->id)->first();

        if ($type === '' || ($mine && $mine->reaction === $type)) {
            $mine?->delete();
            $type = null;
        } elseif ($mine) {
            $mine->reaction = $type;
            $mine->save();
        } else {
            // updateOrInsert: A double click sends two requests at once, and
            // the unique (post, user) index would reject the second insert.
            Reaction::query()->toBase()->updateOrInsert(
                ['post_id' => $post->id, 'user_id' => $actor->id],
                ['reaction' => $type, 'created_at' => Carbon::now()]
            );
        }

        return new JsonResponse([
            'reactions' => (object) Reaction::summarize(Reaction::query()->where('post_id', $post->id)->get()),
            'mine' => $type,
        ]);
    }
}
