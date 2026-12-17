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

/*
 * Makes Alpine for Flarum license keys. Run it on your own computer only: the
 * secret key must never be committed, uploaded or shared.
 *
 *   php bin/alpine-license.php keypair [--secret=PATH]
 *       Makes the signing key pair once: saves the secret key (default
 *       ~/.alpine-license/flarum-secret.key) and writes the public key into
 *       src/License/License.php. This pair is Flarum's own, apart from the
 *       one Alpine for MyBB uses.
 *
 *   php bin/alpine-license.php issue --domain=example.com [--name="Buyer"] [--updates=365] [--secret=PATH]
 *       Prints a Pro key for one domain (its subdomains and development
 *       hosts included). --updates is the number of days of updates.
 *
 *   php bin/alpine-license.php verify KEY
 *       Prints what a key contains, if its signature is valid.
 *
 *   php bin/alpine-license.php revoke ID|KEY
 *       Adds a key to src/License/revoked.php: from the next release on, it
 *       unlocks nothing.
 */

use Tedem\Alpine\License\License;

$root = dirname(__DIR__);

require $root.'/src/License/License.php';

/**
 * @return array<string, string>
 */
function options(array $arguments): array
{
    $options = [];

    foreach ($arguments as $argument) {
        if (preg_match('~^--([a-z]+)=(.*)$~s', (string) $argument, $match) === 1) {
            $options[$match[1]] = $match[2];
        }
    }

    return $options;
}

function fail(string $message): never
{
    fwrite(STDERR, $message."\n");

    exit(1);
}

function default_secret_path(): string
{
    $home = getenv('HOME') ?: getenv('USERPROFILE') ?: '.';

    return $home.'/.alpine-license/flarum-secret.key';
}

/**
 * @return array<string, string>
 */
function revoked_list(string $file): array
{
    $list = is_file($file) ? require $file : [];

    return is_array($list) ? $list : [];
}

if (! function_exists('sodium_crypto_sign_keypair')) {
    fail('The sodium extension is needed.');
}

$command = $argv[1] ?? '';
$options = options(array_slice($argv, 2));
$secretPath = $options['secret'] ?? default_secret_path();
$licenseFile = $root.'/src/License/License.php';
$revokedFile = $root.'/src/License/revoked.php';

switch ($command) {
    case 'keypair':
        if (is_file($secretPath)) {
            fail("A secret key already exists at {$secretPath}. Keys made with it would stop working with a new pair, so it is kept.");
        }

        $pair = sodium_crypto_sign_keypair();
        $public = base64_encode(sodium_crypto_sign_publickey($pair));

        if (! is_dir(dirname($secretPath)) && ! mkdir(dirname($secretPath), 0o700, true)) {
            fail('Cannot create '.dirname($secretPath));
        }

        file_put_contents($secretPath, base64_encode(sodium_crypto_sign_secretkey($pair))."\n");
        chmod($secretPath, 0o600);

        $source = (string) file_get_contents($licenseFile);
        $source = preg_replace("~(public const string PUBLIC_KEY = ')[^']*(';)~", '${1}'.$public.'${2}', $source, 1, $count);

        if ($count !== 1) {
            fail("Secret key saved to {$secretPath}, but PUBLIC_KEY was not found in License.php. Set it by hand to: {$public}");
        }

        file_put_contents($licenseFile, $source);

        echo "Secret key: {$secretPath} (back it up; never commit or share it)\n";
        echo "Public key: {$public} (written to src/License/License.php)\n";

        break;

    case 'issue':
        $domain = License::normalizeHost($options['domain'] ?? '');
        $days = (int) ($options['updates'] ?? 365);

        if ($domain === '' || ! str_contains($domain, '.')) {
            fail('--domain must be a domain name, such as example.com.');
        }

        if ($days < 1) {
            fail('--updates must be at least 1 day.');
        }

        $secret = is_file($secretPath) ? base64_decode(trim((string) file_get_contents($secretPath)), true) : false;

        if ($secret === false || strlen($secret) !== SODIUM_CRYPTO_SIGN_SECRETKEYBYTES) {
            fail("No valid secret key at {$secretPath}. Run the keypair command first.");
        }

        $key = License::issue([
            'id' => bin2hex(random_bytes(8)),
            'product' => License::PRODUCT,
            'tier' => 'pro',
            'domain' => $domain,
            'name' => trim($options['name'] ?? ''),
            'issued' => time(),
            'updates' => time() + $days * 86400,
        ], $secret);

        // The key must open with the public key the extension ships.
        if (License::decode($key) === null) {
            fail('The key does not match the public key in License.php. Was it made with another key pair?');
        }

        echo $key."\n";

        break;

    case 'verify':
        $payload = License::decode($argv[2] ?? '');

        if ($payload === null) {
            fail('Invalid key: wrong signature, format or product.');
        }

        foreach ($payload as $field => $value) {
            printf("%-8s %s\n", $field, in_array($field, ['issued', 'updates'], true) ? gmdate('Y-m-d', $value) : $value);
        }

        $list = revoked_list($revokedFile);

        if (isset($list[$payload['id']])) {
            echo 'revoked  '.$list[$payload['id']]."\n";
        }

        break;

    case 'revoke':
        $id = $argv[2] ?? '';

        // A whole key, or its id.
        if (str_starts_with($id, License::PREFIX)) {
            $id = License::decode($id)['id'] ?? '';
        }

        if (preg_match('~^[a-f0-9]{16}$~', $id) !== 1) {
            fail('Give a key id (16 hex characters, as shown by `verify`) or a whole valid key.');
        }

        $list = revoked_list($revokedFile);

        if (isset($list[$id])) {
            fail("{$id} was already revoked on {$list[$id]}.");
        }

        $list[$id] = gmdate('Y-m-d');
        ksort($list);

        $entries = '';

        foreach ($list as $revokedId => $date) {
            $entries .= "    '{$revokedId}' => '{$date}',\n";
        }

        $source = (string) file_get_contents($revokedFile);
        $source = preg_replace('~return \[.*\];~s', "return [\n".$entries.'];', $source, 1, $count);

        if ($count !== 1) {
            fail("Cannot find the list in {$revokedFile}.");
        }

        file_put_contents($revokedFile, $source);

        echo "Revoked {$id}. Ship src/License/revoked.php with the next release.\n";

        break;

    default:
        fail("Usage: php bin/alpine-license.php keypair|issue|verify|revoke\nSee the comment at the top of this file.");
}
