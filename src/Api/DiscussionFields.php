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
use Tedem\Alpine\BestAnswer;

final readonly class DiscussionFields
{
    public function __construct(private BestAnswer $bestAnswer)
    {
    }

    public function __invoke(): array
    {
        return [
            Schema\Integer::make('alpineBestAnswerPostId')
                ->nullable()
                ->get(fn (Discussion $discussion) => $discussion->alpine_best_answer_post_id),
            Schema\Integer::make('alpineViewCount')
                ->get(fn (Discussion $discussion): int => (int) $discussion->alpine_view_count),
            Schema\Boolean::make('canAlpineSelectBestAnswer')
                ->get(fn (Discussion $discussion, Context $context): bool => $this->bestAnswer->canSelect($context->getActor(), $discussion)),
        ];
    }
}
