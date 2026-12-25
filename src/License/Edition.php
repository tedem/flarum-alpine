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

namespace Tedem\Alpine\License;

use Flarum\Foundation\Config;
use Flarum\Settings\SettingsRepositoryInterface;

/**
 * Which edition this forum runs: "pro" with a valid key for this domain,
 * otherwise "free".
 */
final class Edition
{
    /** Release date of this version (UNIX time). A key unlocks versions released before its "updates" date. */
    public const int RELEASED = 1798156800; // 2026-12-25

    private ?array $state = null;

    public function __construct(
        private readonly SettingsRepositoryInterface $settings,
        private readonly Config $config,
    ) {
    }

    public function isPro(): bool
    {
        return $this->state()['status'] === 'valid';
    }

    public function name(): string
    {
        return $this->isPro() ? 'pro' : 'free';
    }

    /**
     * For the admin panel: Status is none | invalid | revoked | domain | expired | valid.
     *
     * @return array{status: string, domain?: string, name?: string, updates?: int, id?: string}
     */
    public function state(): array
    {
        if ($this->state !== null) {
            return $this->state;
        }

        $key = trim((string) $this->settings->get('tedem-alpine.license_key'));

        if ($key === '') {
            return $this->state = ['status' => 'none'];
        }

        $payload = License::decode($key);

        if ($payload === null) {
            return $this->state = ['status' => 'invalid'];
        }

        $info = [
            'id' => $payload['id'],
            'domain' => $payload['domain'],
            'name' => $payload['name'],
            'updates' => $payload['updates'],
        ];

        $revoked = require __DIR__.'/revoked.php';

        if (isset($revoked[$payload['id']])) {
            return $this->state = ['status' => 'revoked'] + $info;
        }

        if (! License::domainMatches($payload['domain'], (string) $this->config->url()->getHost())) {
            return $this->state = ['status' => 'domain'] + $info;
        }

        if ($payload['updates'] < self::RELEASED) {
            return $this->state = ['status' => 'expired'] + $info;
        }

        return $this->state = ['status' => 'valid'] + $info;
    }
}
