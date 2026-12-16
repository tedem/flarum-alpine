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

namespace Tedem\Alpine\Reactions;

use Flarum\Database\AbstractModel;
use Flarum\Post\Post;
use Flarum\User\User;

/**
 * @property int $id
 * @property int $post_id
 * @property int $user_id
 * @property string $reaction
 */
final class Reaction extends AbstractModel
{
    /** The reactions members can pick, in display order. */
    public const array TYPES = ['like' => '👍', 'love' => '❤️', 'haha' => '😂', 'wow' => '😮', 'sad' => '😢', 'party' => '🎉'];

    public $timestamps = false;

    protected $table = 'alpine_post_reactions';

    protected $casts = ['created_at' => 'datetime'];

    /** Reaction counts in display order, empty types left out. */
    public static function summarize(iterable $reactions): array
    {
        $counts = array_fill_keys(array_keys(self::TYPES), 0);

        foreach ($reactions as $reaction) {
            if (isset($counts[$reaction->reaction])) {
                $counts[$reaction->reaction]++;
            }
        }

        return array_filter($counts);
    }

    public function post()
    {
        return $this->belongsTo(Post::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
