<?php

namespace Tedem\Alpine\Api;

use Flarum\Api\Context;
use Flarum\Api\Schema;
use Flarum\Discussion\Discussion;
use Tedem\Alpine\BestAnswer;

class DiscussionFields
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
                ->get(fn (Discussion $discussion) => (int) $discussion->alpine_view_count),
            Schema\Boolean::make('canAlpineSelectBestAnswer')
                ->get(fn (Discussion $discussion, Context $context) => $this->bestAnswer->canSelect($context->getActor(), $discussion)),
        ];
    }
}
