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

use Flarum\Foundation\AbstractServiceProvider;
use Tedem\Alpine\License\Edition;

final class AlpineServiceProvider extends AbstractServiceProvider
{
    public function register(): void
    {
        // One license check per request.
        $this->container->singleton(Edition::class);
    }
}
