# Contributing

The [shared contributing rules](https://github.com/tedem/.github/blob/main/CONTRIBUTING.md) hold here: signing, commit messages, writing style, types, branches, pull requests, and releases. This file adds only what this extension needs.

## Setup

You need PHP 8.3 or newer with [Composer](https://getcomposer.org), [Node.js](https://nodejs.org) 22.22.1 or newer, and Git.

```bash
composer install
npm install
npm --prefix js install
npm run prepare
```

To work on the extension inside a Flarum install, add this folder as a Composer path repository there and require `tedem/flarum-alpine:*@dev`; Flarum then loads it through a symlink.

`.npmrc` turns off the install scripts of npm, so `npm run prepare` sets up the Git hooks. They run [Solo](https://github.com/tedem/solo) with the settings in `solo.config.js`:

- **pre-commit:** looks for secrets, conflict markers, debug leftovers, whitespace errors, clashing file names, large files, a lock file that doesn't fit, a made-up author's address, and a branch name of another form. It also checks the writing style of the lines a commit adds to Markdown and text files. Then it runs Rector and Pint on the staged PHP files. When the TypeScript changes, it checks the types, rebuilds `js/dist/`, and stages it.
- **commit-msg:** checks the message.
- **pre-push:** stops a push that rewrites `main`, looks for merges, unfinished or unsigned commits, and refused messages, checks a version tag, then runs `composer check`.

`npm run prepare` also writes `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` for AI agents. None of them is in the repository.

There is no CI: These checks run on your computer only.

- `composer check`: says what Rector and Pint would change, checks the types, and changes nothing.
- `composer rector`: applies the Rector rules.
- `composer lint`: corrects the code style.

## Project structure

```text
.github/assets/  The social preview and the screenshots
assets/          Logo and fonts
bin/             The license key tool
js/              Frontend: TypeScript source (`src/`) and the build Flarum loads (`dist/`)
  src/forum/     Forum features, one file per area (`community.tsx`, `discussion.tsx`, `pro.tsx`, ...)
  src/admin/     Admin settings and the license card
less/            Styles: tokens, accents, and one file per component (`spacing.less` loads last)
locale/          English and Turkish translations
marketing/       Website, pictures, and launch copy, left out of the package
migrations/      Database changes: reactions table, best answer, and view columns
src/             PHP: API endpoints and fields, license check, SEO, legal pages, and BBCode blocks
views/           Blade templates that replace Flarum's own
extend.php       Entry point: every extender the extension registers
solo.config.js   The checks of commits and pushes
```

## Building the frontend

Flarum loads `js/dist/forum.js` and `js/dist/admin.js`, so the build is committed with the source that made it:

```bash
npm run build      # production build of `js/dist/`
npm run dev        # rebuild on every change
npm run typecheck  # TypeScript only, no build
```

Components Flarum loads on demand (`ComposerBody`, `ReplyComposer`, `DiscussionComposer`, `PostStream`, `ReplyPlaceholder`, and `Composer`) are extended by their module name, `extend('flarum/forum/components/ReplyComposer', ...)`, never imported: An import of one is `undefined` when the forum starts, and the whole theme fails to start with it.

Styles are LESS files Flarum compiles itself; after changing one, run `php flarum cache:clear` in the Flarum install.

## Code

- **PHP 8.3:** The extension supports PHP 8.3 and newer, as Flarum 2 does. Rector reads that from `composer.json` and never uses newer syntax.
- **Code style:** [Laravel Pint](https://laravel.com/docs/pint) formats the code with the `laravel` preset, set in `pint.json` to Flarum's StyleCI rules (`! $value` with a space, constructor bodies on their own lines, no forced parentheses after `new`, and the license comment at the top of every file) and to the house rules that don't clash with them: `declare(strict_types=1)`, `final` classes, imported global names, strict comparison, and a fixed order of class members.
- **No `mb_str_functions`:** The rule stays off, because Pint running on PHP 8.4 or newer would write `mb_trim()` and other functions PHP 8.3 lacks.
- **Both languages:** A phrase in `locale/` has an English and a Turkish text.

## Editions and license keys

`License\Edition` says which edition a forum runs (`isPro()`). Pro is enforced on the server: Pro settings and features are left out of the forum payload (`Api\ForumFields`), and Pro endpoints refuse Free forums. To make a feature Pro, add it to the Pro list in `ForumFields`, check `Edition::isPro()` in its endpoint, and gate the frontend with `has('feature')`.

A license key is a JSON payload (id, product, tier, domain, name, issued, updates) signed with Ed25519, so the forum checks it with the public key in `License\License` and never contacts a server. A key works on its domain, its subdomains, and development hosts, for every version released (`Edition::RELEASED`) before its updates end.

This extension has its own key pair, apart from that of Alpine for MyBB: Alpine for MyBB 3.0.0 doesn't read `product`, so a key signed with its pair would unlock it too. Keys for this extension also carry `"product": "flarum"`.

Keys are made with `bin/alpine-license.php`, on the seller's computer only:

| Command | What it does |
| --- | --- |
| `php bin/alpine-license.php keypair` | Makes the key pair once: saves the secret key in `~/.alpine-license/flarum-secret.key` and writes the public key into `License\License` |
| `php bin/alpine-license.php issue --domain=example.com --name="Buyer" --updates=365` | Prints a Pro key for the domain, with that many days of updates |
| `php bin/alpine-license.php verify KEY` | Prints what a key contains, if it's valid |
| `php bin/alpine-license.php revoke ID\|KEY` | Adds a key to `src/License/revoked.php` |

**Never commit or share the secret key,** and never test with it: Test Pro with a throwaway key pair, and put the real public key back before committing.

When a key turns up where it shouldn't (shared, nulled, refunded, or charged back), `revoke` adds its id to `src/License/revoked.php`. The list ships with each release. Keep that file in the commit of the release.

## Commit messages

Solo checks them with its `strict` style. `solo.config.js` tells `type-fits-files` where this project keeps its files. To check a message before committing, name the files of the commit:

```bash
echo "fix: keep draft title after reload" | COMMIT_FILES="js/src/forum/community.tsx js/dist/forum.js" npx --no solo commit-msg
```

A verb or a name the rules don't know is added in `solo.config.js` (`subject-starts-with-verb` or `names-spelled-by-makers`, `add`) in the commit that first needs it. A change taken from upstream, such as Flarum's own code, is described as this project's own change, without commit hashes or "sync with".

### Choosing the type

The shared rules decide. Here, "whoever uses the project" is a forum that runs the extension, its administrators, members, and visitors included:

- **The extension's code** is everything a forum runs: `extend.php`, `src/`, `migrations/`, `views/`, `less/`, `locale/`, `assets/`, `js/src/`, and the build in `js/dist/`. A commit that changes it is never a `chore`.
- **Settings and translations** take the type of their effect: A new setting or a default changed on purpose is `feat`, and a wrong default or phrase is `fix`.
- **What is breaking:** a change a forum has to act on beyond `composer update`, such as a removed or renamed setting, a removed feature or translation key, or a step such as running `php flarum migrate` with data to move.
- **What goes into the package** (`.gitattributes`) is `build`.
- **Marketing files, the social preview, and tools that only check the code** (`marketing/`, `rector.php`, `pint.json`, `solo.config.js`) are `chore`.

`src/License/Edition.php` holds the release date, so `solo.config.js` counts it as a file of the release, and `src/License/revoked.php` with it.

## Releases

The release commit changes only these files:

- `src/License/Edition.php`: `RELEASED` set to the release date
- `package.json` and `package-lock.json`: `version`
- `CHANGELOG.md`: the notes of the version with its date
- `src/License/revoked.php`: only when keys were revoked since the last release

Flarum and Composer read the version from the tag, so `composer.json` has none.

`npx solo release` shows the next version, the tag message, and the notes. Read the notes over before using them: A subject is written for whoever reads the code.

After the push, Packagist offers the version to Composer. The owner makes the download from the tag, so that it holds only what `.gitattributes` doesn't leave out, and publishes the release with it. Its notes end with an "Installation" section:

```bash
git archive --format=zip --prefix=flarum-alpine-1.1.0/ -o dist/flarum-alpine-1.1.0.zip v1.1.0
gh release create v1.1.0 dist/flarum-alpine-1.1.0.zip --verify-tag --title "v1.1.0" --notes-file dist/release-notes-1.1.0.md
```
