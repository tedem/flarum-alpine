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
use Flarum\Post\Post;
use stdClass;
use Tedem\Alpine\Reactions\Reaction;

final class PostFields
{
    public function __invoke(): array
    {
        return [
            Schema\Arr::make('alpineReactions')
                ->get(fn (Post $post): stdClass => (object) Reaction::summarize($post->alpineReactions)),
            Schema\Str::make('alpineMyReaction')
                ->nullable()
                ->get(function (Post $post, Context $context) {
                    $actor = $context->getActor();

                    return $actor->isGuest() ? null : $post->alpineReactions->firstWhere('user_id', $actor->id)?->reaction;
                }),
        ];
    }
}
