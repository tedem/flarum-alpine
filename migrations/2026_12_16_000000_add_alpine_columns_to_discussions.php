<?php

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Schema\Builder;

// Best answer (Pro) and view counter. Views are counted on every edition so
// the numbers are there when a forum upgrades.
return [
    'up' => function (Builder $schema) {
        $schema->table('discussions', function (Blueprint $table) {
            $table->unsignedInteger('alpine_best_answer_post_id')->nullable();
            $table->unsignedInteger('alpine_best_answer_user_id')->nullable();
            $table->dateTime('alpine_best_answer_set_at')->nullable();
            $table->unsignedInteger('alpine_view_count')->default(0);

            $table->foreign('alpine_best_answer_post_id')->references('id')->on('posts')->nullOnDelete();
            $table->foreign('alpine_best_answer_user_id')->references('id')->on('users')->nullOnDelete();
        });
    },
    'down' => function (Builder $schema) {
        $schema->table('discussions', function (Blueprint $table) {
            $table->dropForeign(['alpine_best_answer_post_id']);
            $table->dropForeign(['alpine_best_answer_user_id']);
            $table->dropColumn(['alpine_best_answer_post_id', 'alpine_best_answer_user_id', 'alpine_best_answer_set_at', 'alpine_view_count']);
        });
    },
];
