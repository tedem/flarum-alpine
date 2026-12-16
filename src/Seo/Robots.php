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

namespace Tedem\Alpine\Seo;

use Flarum\Http\UrlGenerator;
use Laminas\Diactoros\Response\TextResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;

/** /robots.txt pointing crawlers at the sitemap and away from admin and API. */
final readonly class Robots implements RequestHandlerInterface
{
    public function __construct(private UrlGenerator $url)
    {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $base = rtrim($this->url->to('forum')->base(), '/');

        return new TextResponse(implode("\n", [
            'User-agent: *',
            'Disallow: /admin',
            'Disallow: /api/',
            'Allow: /',
            '',
            'Sitemap: '.$base.'/sitemap.xml',
            '',
        ]));
    }
}
