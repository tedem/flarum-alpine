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

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Schema\Builder;

// Best answer (Pro) and view counter. Views are counted on every edition so
// the numbers are there when a forum upgrades.
return [
    'up' => function (Builder $schema): void {
        $schema->table('discussions', function (Blueprint $table): void {
            $table->unsignedInteger('alpine_best_answer_post_id')->nullable();
            $table->unsignedInteger('alpine_best_answer_user_id')->nullable();
            $table->dateTime('alpine_best_answer_set_at')->nullable();
            $table->unsignedInteger('alpine_view_count')->default(0);

            $table->foreign('alpine_best_answer_post_id')->references('id')->on('posts')->nullOnDelete();
            $table->foreign('alpine_best_answer_user_id')->references('id')->on('users')->nullOnDelete();
        });
    },
    'down' => function (Builder $schema): void {
        $schema->table('discussions', function (Blueprint $table): void {
            $table->dropForeign(['alpine_best_answer_post_id']);
            $table->dropForeign(['alpine_best_answer_user_id']);
            $table->dropColumn(['alpine_best_answer_post_id', 'alpine_best_answer_user_id', 'alpine_best_answer_set_at', 'alpine_view_count']);
        });
    },
];
