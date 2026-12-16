<?php

namespace Tedem\Alpine;

use Flarum\Settings\Event\Saved;
use Illuminate\Contracts\Container\Container;

/**
 * Core recompiles only the forum stylesheet when a LESS setting changes.
 * The admin panel shares the theme's colors, so its stylesheet is flushed
 * too; it is rebuilt on the next admin page load.
 */
class RecompileAdminCss
{
    private const KEYS = ['tedem-alpine.accent', 'tedem-alpine.radius', 'tedem-alpine.license_key'];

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
