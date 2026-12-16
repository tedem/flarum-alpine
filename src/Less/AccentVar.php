<?php

namespace Tedem\Alpine\Less;

use Tedem\Alpine\License\Edition;

/** LESS @alpine-accent: the chosen accent on Pro, indigo otherwise. */
class AccentVar
{
    public const ACCENTS = ['indigo', 'blue', 'sky', 'teal', 'emerald', 'violet', 'rose', 'orange'];

    /** The 600 shade of each accent, for pages drawn without the stylesheet. */
    public const HEX = [
        'indigo' => '#4f46e5', 'blue' => '#2563eb', 'sky' => '#0284c7', 'teal' => '#0d9488',
        'emerald' => '#059669', 'violet' => '#7c3aed', 'rose' => '#e11d48', 'orange' => '#ea580c',
    ];

    public function __construct(private Edition $edition)
    {
    }

    public function __invoke($value): string
    {
        return '"'.$this->name($value).'"';
    }

    /** The accent in effect: the chosen one on Pro, indigo otherwise. */
    public function name($value): string
    {
        return $this->edition->isPro() && in_array($value, self::ACCENTS, true) ? $value : 'indigo';
    }
}
