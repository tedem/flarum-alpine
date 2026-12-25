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

namespace Tedem\Alpine\Legal;

use Flarum\Settings\SettingsRepositoryInterface;
use League\CommonMark\CommonMarkConverter;

/**
 * Terms, privacy, and cookie policy pages. The text is Markdown written in
 * the admin panel; raw HTML in it is escaped and unsafe links are dropped.
 */
final readonly class LegalPages
{
    public const array PAGES = ['terms', 'privacy', 'cookies'];

    public function __construct(private SettingsRepositoryInterface $settings)
    {
    }

    public function exists(string $page): bool
    {
        return in_array($page, self::PAGES, true) && trim($this->markdown($page)) !== '';
    }

    /** @return list<string> pages that have text */
    public function available(): array
    {
        return array_values(array_filter(self::PAGES, $this->exists(...)));
    }

    public function html(string $page): string
    {
        $converter = new CommonMarkConverter([
            'html_input' => 'escape',
            'allow_unsafe_links' => false,
            'max_nesting_level' => 20,
        ]);

        return (string) $converter->convert($this->markdown($page));
    }

    private function markdown(string $page): string
    {
        return (string) $this->settings->get("tedem-alpine.legal_$page");
    }
}
