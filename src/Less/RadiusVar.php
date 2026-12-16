<?php

namespace Tedem\Alpine\Less;

use Tedem\Alpine\License\Edition;

/** LESS @alpine-radius: the chosen corner roundness on Pro, default otherwise. */
class RadiusVar
{
    private const RADII = ['compact' => '0.375rem', 'default' => '0.625rem', 'round' => '0.875rem'];

    public function __construct(private Edition $edition)
    {
    }

    public function __invoke($value): string
    {
        return $this->edition->isPro() ? (self::RADII[$value] ?? self::RADII['default']) : self::RADII['default'];
    }
}
