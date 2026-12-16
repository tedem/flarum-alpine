<?php

namespace Tedem\Alpine;

use Flarum\Discussion\Discussion;
use Flarum\User\User;
use Tedem\Alpine\License\Edition;

/** Who may mark a reply as the best answer (Pro). */
class BestAnswer
{
    public const PERMISSION = 'discussion.alpineSelectBestAnswer';

    public function __construct(private Edition $edition)
    {
    }

    public function canSelect(User $actor, Discussion $discussion): bool
    {
        if (! $this->edition->isPro() || $actor->isGuest()) {
            return false;
        }

        if ($actor->hasPermission(self::PERMISSION)) {
            return true;
        }

        // The person who asked may pick, as long as they can still take part.
        return $actor->id === $discussion->user_id && $actor->can('reply', $discussion);
    }
}
