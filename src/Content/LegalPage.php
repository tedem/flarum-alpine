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

namespace Tedem\Alpine\Content;

use Flarum\Frontend\Document;
use Flarum\Http\Exception\RouteNotFoundException;
use Flarum\Locale\TranslatorInterface;
use Psr\Http\Message\ServerRequestInterface as Request;
use Tedem\Alpine\Legal\LegalPages;

/**
 * Server-side content for /legal/{page}, so the page has a title and text
 * for search engines and visitors without JavaScript.
 */
final readonly class LegalPage
{
    public function __construct(
        private LegalPages $pages,
        private TranslatorInterface $translator,
    ) {
    }

    public function __invoke(Document $document, Request $request): Document
    {
        $page = (string) ($request->getAttribute('routeParameters')['page'] ?? '');

        if (! $this->pages->exists($page)) {
            throw new RouteNotFoundException();
        }

        $document->title = $this->translator->trans("tedem-alpine.forum.legal.$page");
        $document->content = '<article class="AlpineLegal-content">'.$this->pages->html($page).'</article>';

        return $document;
    }
}
