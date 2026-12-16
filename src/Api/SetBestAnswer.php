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
use Flarum\Discussion\DiscussionRepository;
use Flarum\Foundation\ValidationException;
use Flarum\Http\RequestUtil;
use Flarum\Post\PostRepository;
use Flarum\User\Exception\PermissionDeniedException;
use Illuminate\Support\Arr;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\BestAnswer;

/** Marks a reply as the best answer of its discussion, or clears it (Pro). */
final readonly class SetBestAnswer implements RequestHandlerInterface
{
    public function __construct(
        private BestAnswer $bestAnswer,
        private DiscussionRepository $discussions,
        private PostRepository $posts,
    ) {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $actor = RequestUtil::getActor($request);
        $discussion = $this->discussions->findOrFail((int) Arr::get($request->getAttribute('routeParameters'), 'id'), $actor);

        if (! $this->bestAnswer->canSelect($actor, $discussion)) {
            throw new PermissionDeniedException();
        }

        $postId = Arr::get((array) $request->getParsedBody(), 'postId');

        if ($postId === null || $postId === '') {
            $discussion->alpine_best_answer_post_id = null;
            $discussion->alpine_best_answer_user_id = null;
            $discussion->alpine_best_answer_set_at = null;
        } else {
            $post = $this->posts->findOrFail((int) $postId, $actor);

            if ($post->discussion_id !== $discussion->id || $post->type !== 'comment' || $post->number <= 1 || $post->hidden_at) {
                throw new ValidationException(['postId' => 'Only a visible reply in this discussion can be the best answer.']);
            }

            $discussion->alpine_best_answer_post_id = $post->id;
            $discussion->alpine_best_answer_user_id = $actor->id;
            $discussion->alpine_best_answer_set_at = Carbon::now();
        }

        $discussion->timestamps = false;
        $discussion->save();

        return new JsonResponse(['postId' => $discussion->alpine_best_answer_post_id]);
    }
}
