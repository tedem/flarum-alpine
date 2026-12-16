<?php

namespace Tedem\Alpine\Api;

use Flarum\Api\Context;
use Flarum\Api\Schema;
use Flarum\Post\Post;
use Tedem\Alpine\Reactions\Reaction;

class PostFields
{
    public function __invoke(): array
    {
        return [
            Schema\Arr::make('alpineReactions')
                ->get(fn (Post $post) => (object) Reaction::summarize($post->alpineReactions)),
            Schema\Str::make('alpineMyReaction')
                ->nullable()
                ->get(function (Post $post, Context $context) {
                    $actor = $context->getActor();

                    return $actor->isGuest() ? null : $post->alpineReactions->firstWhere('user_id', $actor->id)?->reaction;
                }),
        ];
    }
}
