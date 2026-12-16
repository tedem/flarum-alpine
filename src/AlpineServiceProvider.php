<?php

namespace Tedem\Alpine;

use Flarum\Foundation\AbstractServiceProvider;
use Tedem\Alpine\License\Edition;

class AlpineServiceProvider extends AbstractServiceProvider
{
    public function register(): void
    {
        // One license check per request.
        $this->container->singleton(Edition::class);
    }
}
