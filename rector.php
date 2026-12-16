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

use Rector\Config\RectorConfig;

// The extension supports PHP 8.3 and newer; `withPhpSets()` reads that from `composer.json`.
// Blade views are templates, not PHP code: they stay out.
return RectorConfig::configure()
    ->withPaths([
        __DIR__.'/src',
        __DIR__.'/migrations',
    ])
    ->withRootFiles()
    ->withPhpSets()
    ->withPreparedSets(
        deadCode: true,
        codeQuality: true,
        typeDeclarations: true,
    );
