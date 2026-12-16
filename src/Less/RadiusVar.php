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

namespace Tedem\Alpine\Less;

use Tedem\Alpine\License\Edition;

/** LESS @alpine-radius: the chosen corner roundness on Pro, default otherwise. */
final readonly class RadiusVar
{
    private const array RADII = ['compact' => '0.375rem', 'default' => '0.625rem', 'round' => '0.875rem'];

    public function __construct(private Edition $edition)
    {
    }

    public function __invoke($value): string
    {
        return $this->edition->isPro() ? (self::RADII[$value] ?? self::RADII['default']) : self::RADII['default'];
    }
}
