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

namespace Tedem\Alpine;

use Flarum\Settings\Event\Saved;
use Illuminate\Contracts\Container\Container;

/**
 * Core recompiles only the forum stylesheet when a LESS setting changes.
 * The admin panel shares the theme's colors, so its stylesheet is flushed
 * too; it is rebuilt on the next admin page load.
 */
final readonly class RecompileAdminCss
{
    private const array KEYS = ['tedem-alpine.accent', 'tedem-alpine.radius', 'tedem-alpine.license_key'];

    public function __construct(private Container $container)
    {
    }

    public function handle(Saved $event): void
    {
        if (! array_intersect(array_keys($event->settings), self::KEYS)) {
            return;
        }

        $this->container->make('flarum.assets.admin')->makeCss()->flush();
    }
}
