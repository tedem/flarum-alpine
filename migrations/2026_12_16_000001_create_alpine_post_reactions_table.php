<?php

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Schema\Builder;

// Emoji reactions on posts (Pro): one reaction per member per post.
return [
    'up' => function (Builder $schema) {
        $schema->create('alpine_post_reactions', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('post_id');
            $table->unsignedInteger('user_id');
            $table->string('reaction', 16);
            $table->dateTime('created_at')->nullable();

            $table->unique(['post_id', 'user_id']);
            $table->index(['post_id', 'reaction']);
            $table->foreign('post_id')->references('id')->on('posts')->cascadeOnDelete();
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
        });
    },
    'down' => function (Builder $schema) {
        $schema->dropIfExists('alpine_post_reactions');
    },
];
