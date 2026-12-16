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

namespace Tedem\Alpine\Api;

use Flarum\Http\Exception\RouteNotFoundException;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\Legal\LegalPages;

final readonly class ShowLegalPage implements RequestHandlerInterface
{
    public function __construct(private LegalPages $pages)
    {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $page = (string) ($request->getAttribute('routeParameters')['page'] ?? '');

        if (! $this->pages->exists($page)) {
            throw new RouteNotFoundException();
        }

        return new JsonResponse(['page' => $page, 'html' => $this->pages->html($page)]);
    }
}
