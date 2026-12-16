<?php

namespace Tedem\Alpine\Api;

use Flarum\Http\Exception\RouteNotFoundException;
use Laminas\Diactoros\Response\JsonResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Tedem\Alpine\Legal\LegalPages;

class ShowLegalPage implements RequestHandlerInterface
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
