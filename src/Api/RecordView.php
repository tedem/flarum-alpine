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

use Flarum\Discussion\Discussion;
use Flarum\Discussion\DiscussionRepository;
use Flarum\Http\RequestUtil;
use Illuminate\Contracts\Cache\Repository as Cache;
use Illuminate\Support\Arr;
use Laminas\Diactoros\Response\EmptyResponse;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;
use Psr\Http\Server\RequestHandlerInterface;

/**
 * Counts a discussion view. The forum calls it once per browser session and
 * discussion, so reloads and crawlers (which do not run the script) are not
 * counted. The server also counts an IP address once an hour per
 * discussion, so a script calling the endpoint in a loop adds nothing.
 */
final readonly class RecordView implements RequestHandlerInterface
{
    public function __construct(private DiscussionRepository $discussions, private Cache $cache)
    {
    }

    public function handle(ServerRequestInterface $request): ResponseInterface
    {
        $discussion = $this->discussions->findOrFail((int) Arr::get($request->getAttribute('routeParameters'), 'id'), RequestUtil::getActor($request));

        // By IP rather than session: a script can start a new session for
        // every call, but not change its address.
        $visitor = (string) ($request->getAttribute('ipAddress') ?? $request->getServerParams()['REMOTE_ADDR'] ?? '');
        $key = 'tedem-alpine.viewed.'.sha1($visitor.'|'.$discussion->id);

        if ($this->cache->add($key, 1, 3600)) {
            Discussion::query()->whereKey($discussion->id)->toBase()->increment('alpine_view_count');
        }

        return new EmptyResponse(204);
    }
}
