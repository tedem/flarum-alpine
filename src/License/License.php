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

use JsonException;
use SodiumException;

/**
 * Alpine Pro license keys: a payload signed with the seller's Ed25519 key. A
 * key is "ALPINE-" + base64url(payload JSON) + "." + base64url(signature).
 *
 * The key pair is this extension's own (bin/alpine-license.php), apart from
 * Alpine for MyBB's, so a key for one product unlocks nothing in the other.
 * Keys also say "product": "flarum". The forum never contacts a server.
 */
final class License
{
    public const string PREFIX = 'ALPINE-';

    public const string PRODUCT = 'flarum';

    public const array TIERS = ['pro'];

    /** The seller's public key (base64), written by `bin/alpine-license.php keypair`. */
    public const string PUBLIC_KEY = 'wwu3ouLFaHyQLUuzQ9KyJxgcyrSF3gXTMJK+nrPbjeo=';

    private const array DEV_HOSTS = ['localhost', '127.0.0.1', '::1'];

    /** Reserved names that never reach the public internet; `.local` is left out, as intranet forums run on it. */
    private const array DEV_SUFFIXES = ['.test', '.localhost', '.invalid', '.example'];

    /**
     * The payload of a key with a valid signature for this product, or null.
     *
     * @return array{id: string, product: string, tier: string, domain: string, name: string, issued: int, updates: int}|null
     */
    public static function decode(string $key, string $publicKey = self::PUBLIC_KEY): ?array
    {
        $key = preg_replace('~\s+~', '', $key) ?? '';

        if (! str_starts_with($key, self::PREFIX) || ! function_exists('sodium_crypto_sign_verify_detached')) {
            return null;
        }

        [$body, $signature] = array_pad(explode('.', substr($key, strlen(self::PREFIX)), 2), 2, '');

        $json = self::base64Decode($body);
        $signature = self::base64Decode($signature);
        $publicKey = base64_decode($publicKey, true);

        if ($json === null || $signature === null || $publicKey === false
            || strlen($signature) !== SODIUM_CRYPTO_SIGN_BYTES
            || strlen($publicKey) !== SODIUM_CRYPTO_SIGN_PUBLICKEYBYTES) {
            return null;
        }

        try {
            if (! sodium_crypto_sign_verify_detached($signature, $json, $publicKey)) {
                return null;
            }

            $payload = json_decode($json, true, 4, JSON_THROW_ON_ERROR);
        } catch (JsonException|SodiumException) {
            return null;
        }

        return self::payload($payload);
    }

    /**
     * Signs a payload (seller tool only).
     *
     * @throws JsonException
     * @throws SodiumException
     */
    public static function issue(array $payload, string $secretKey): string
    {
        $json = json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        return self::PREFIX.self::base64Encode($json).'.'.self::base64Encode(sodium_crypto_sign_detached($json, $secretKey));
    }

    /**
     * Whether a key made for $domain may be used on $host: the domain itself,
     * its subdomains, and development hosts.
     */
    public static function domainMatches(string $domain, string $host): bool
    {
        $domain = self::normalizeHost($domain);
        $host = self::normalizeHost($host);

        if ($host === '' || $domain === '') {
            return false;
        }

        if ($host === $domain || str_ends_with($host, '.'.$domain) || in_array($host, self::DEV_HOSTS, true)) {
            return true;
        }

        foreach (self::DEV_SUFFIXES as $suffix) {
            if (str_ends_with($host, $suffix)) {
                return true;
            }
        }

        return false;
    }

    /** "https://www.Example.com:8080/forum" → "example.com". */
    public static function normalizeHost(string $value): string
    {
        $value = strtolower(trim($value));

        if (str_contains($value, '://')) {
            $value = (string) parse_url($value, PHP_URL_HOST);
        }

        $value = preg_replace('~[:/].*$~', '', $value) ?? '';

        return str_starts_with($value, 'www.') ? substr($value, 4) : $value;
    }

    private static function payload(mixed $payload): ?array
    {
        if (! is_array($payload)) {
            return null;
        }

        foreach (['id', 'product', 'tier', 'domain', 'name'] as $field) {
            if (! is_string($payload[$field] ?? null)) {
                return null;
            }
        }

        foreach (['issued', 'updates'] as $field) {
            if (! is_int($payload[$field] ?? null)) {
                return null;
            }
        }

        if ($payload['product'] !== self::PRODUCT || ! in_array($payload['tier'], self::TIERS, true)) {
            return null;
        }

        return array_intersect_key($payload, array_flip(['id', 'product', 'tier', 'domain', 'name', 'issued', 'updates']));
    }

    private static function base64Encode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }

    private static function base64Decode(string $value): ?string
    {
        if ($value === '' || preg_match('~^[A-Za-z0-9_-]+$~', $value) !== 1) {
            return null;
        }

        $decoded = base64_decode(strtr($value, '-_', '+/'), true);

        return $decoded === false ? null : $decoded;
    }
}
