# Contributing

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/). [Limon](https://github.com/tedem/limon) checks most of the rules below on every commit, with commitlint and [`@tedem/commitlint-plugin-copyedit`](https://github.com/tedem/commitlint-plugin-copyedit), as `limon.config.js` sets them: the form of the message, and these:

- **The type fits the files:** a `docs` commit changes only Markdown, the README images or comments, a `chore` neither the extension's code nor its tests, and so on, as [Choosing the type](#choosing-the-type) says. A commit that fails this is either the wrong type or two changes to split.
- **The subject starts with a verb:** from `@tedem/commitlint-plugin-copyedit`'s list. A verb missing there is added in `limon.config.js` (`subject-starts-with-verb`, `add`) in the same commit.
- **Names keep their spelling,** from that plugin's list and the project's own names in `limon.config.js`.
- **Code is in backticks:** file names, commands, calls, static members, variables and flags.
- **No commit hashes or "sync with", "upstream", "cherry-pick".**
- **No articles** and **American English**, as below.

Some rules stay with whoever writes the message: which of `feat`, `fix`, `refactor` and `perf` fits, whether `style` is formatting only, whether code Limon does not spot (extenders, classes, settings, values) is in backticks, whether a body says something the diff cannot, and whether the rest of the subject reads well.

It reads the staged files. To check a message before staging, name the files of the commit:

```bash
echo "fix: keep draft title after reload" | COMMIT_FILES="js/src/forum/community.tsx js/dist/forum.js" npx limon commit-msg
```

To check a commit already made, such as a message rewritten in history, name the commit; its own files and diffs are read:

```bash
git log -1 --format=%B 841c79f | COMMIT_REF=841c79f npx limon commit-msg
```

```text
type: subject

Optional body: why the change was made, wrapped at 72 characters.

Optional-Footer: value
```

- **Header:** at most 50 characters. Most commits are the header alone.
- **Subject:** imperative mood ("add", not "added"), lowercase, no trailing period.
- **Names keep their spelling:** products and tools are written the way their makers write them, even mid-subject (Flarum, Mithril, PHP, Composer, but npm).
- **Say what changed, not where it came from:** a change taken from upstream (Flarum's own code, another project) is described as this project's own change, without commit hashes or "sync with …" (`fix: keep composer height on phones`).
- **No articles:** leave out _a_, _an_ and _the_ ("fix: keep case of words in quotes").
- **American English:** _color_, _center_, _behavior_, _gray_, _license_, _organize_, _canceled_, never _colour_, _centre_, _behaviour_, _grey_, _licence_, _organise_ or _cancelled_ ("fix: keep accent color in dark mode"). The same goes for the body.
- **Code in backticks:** anything written exactly as it is typed or read in code (``fix: read `basePath` for footer links``):
  - file names, extensions, folders and paths: `extend.php`, `.less`, `js/src/forum/community.tsx`
  - extenders and components: `Extend\Settings`, `CommentPost`, `DiscussionPage`
  - package names: `@tedem/limon`, `flarum/core`
  - commands and scripts: `composer check`, `npm run build`
  - functions, methods, classes and static members: `sideItems()`, `ForumFields`, `Edition::isPro`
  - variables, constants and settings: `$actor`, `RELEASED`, `tedem-alpine.postbit`
  - flags and options: `--no-verify`
  - literal values, HTTP methods and status codes: `true`, `null`, `POST`, `404`
  - database tables and columns: `alpine_post_reactions`, `alpine_view_count`
  - error messages copied from a log or the terminal
- **Not in backticks:** names of products, services and companies (Flarum, PHP, Composer, and npm as a tool, but `npm install` as a command), version numbers (v2) and URLs.
- **No scope:** `feat: …`, never `feat(settings): …`; the type and subject say enough for a project this size.
- **Breaking changes:** `!` after the type (`feat!: …`), a `BREAKING CHANGE:` footer, or both.

### Body and footer

Only when they add something the header and the diff cannot say; never to repeat the subject or list the changed files.

- **Body**, after a blank line, when the reason is not obvious: why this way and not another, a trade-off, a step someone has to take after pulling (run a command), or a side effect worth knowing. Plain prose, wrapped at 72 characters.
- **Footer**, after a blank line, as `Token: value` lines (`BREAKING CHANGE` keeps its space):
  - `BREAKING CHANGE: …` says what breaks and how to move on.
  - `Refs: #12`, `Closes: #12` link an issue.
  - `Co-authored-by: Name <email>` credits someone who wrote part of the change.

### Types

The [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) specification defines only `feat` and `fix`; the other types come from [`@commitlint/config-conventional`](https://github.com/conventional-changelog/commitlint/tree/master/%40commitlint/config-conventional), whose rules Limon's `strict` style builds on, and before it from the [Angular commit guidelines](https://github.com/angular/angular/blob/main/contributing-docs/commit-message-guidelines.md). The table keeps their meaning; the notes under it say how it applies here.

| Type       | Use for                                                                                       |
| ---------- | --------------------------------------------------------------------------------------------- |
| `feat`     | New functionality, or a deliberate change to how the extension behaves                        |
| `fix`      | A bug fix: the extension did something wrong, or a value was wrong                            |
| `refactor` | A change to the extension's code or tests that neither fixes a bug nor adds a feature         |
| `perf`     | A change to the extension's code made for speed or lower resource use                         |
| `docs`     | Documentation only: `README.md`, `CONTRIBUTING.md`, the README images in `.github/assets`, comments |
| `test`     | Tests only: new tests, or tests corrected, while the extension's code stays as it is          |
| `style`    | Formatting only (whitespace, ordering, quotes), what `composer lint` would change             |
| `build`    | Releases, dependencies and how the package is made (Composer, npm, webpack, `.gitattributes`) |
| `ci`       | Automation scripts (`.github/workflows/`)                                                     |
| `chore`    | Anything else that touches neither the extension's code nor its tests: tooling and its config |

### Choosing the type

The type follows what the change does, not which file it touches. Ask, in this order, and take the first answer that fits:

1. Does a forum get something new, or something different on purpose? `feat`
2. Did the extension do something wrong before, and not now? `fix`
3. Is it the same behavior, only faster or lighter? `perf`
4. Is it the same behavior, in different code: renamed, moved, merged, split or removed? `refactor`
5. Is it only documentation, only tests, only formatting? `docs`, `test`, `style`
6. Is it a release, a dependency, or how the package is made? `build`, `ci`
7. Nothing above, and neither the extension's code nor its tests change? `chore`

The extension's code is everything a forum runs: `extend.php`, `src/`, `migrations/`, `views/`, `less/`, `locale/`, `assets/`, `js/src/` and the build in `js/dist/`. `src/License/Edition.php` holds the release date and `src/License/revoked.php` ships with each release, so `limon.config.js` counts both as release files ([Releases](#releases)): a `build` commit may change them.

#### `refactor` or `chore`

`@commitlint/config-conventional` describes `chore` as changes "that don't modify src or test files". So a commit that changes the extension's code or tests is never a `chore`, however routine it feels:

- removing code nobody runs any more (an old extender, a one-off migration step): `refactor`
- renaming classes, components or files without changing what the extension does: `refactor`
- updating the settings of a tool that only checks the code (`rector.php`, `pint.json`, `limon.config.js`, `.editorconfig`): `chore`
- `.gitignore`, editor settings and local scripts used only while working on the project: `chore`

Removing something forums still use (a setting, a feature, a translation key their language packs rely on) changes behavior: that is `feat`, marked as a breaking change when a forum has to act on it.

#### Settings and translations

The settings in `extend.php` and `js/src/admin/`, and the files in `locale/`, change what a forum sees, so they take the type of their effect:

- a new setting, or a deliberate change to a default or its wording: `feat`
- a default or a phrase that was wrong: `fix`
- a renamed setting: `feat` marked as a breaking change, since a forum has to set it again

#### One commit, one change

- When a change does two things (a fix and a refactor), split it into two commits. If it cannot be split, the type follows the main intent, and the body names the other part.
- Each commit stands on its own: `composer check` passes and the extension runs at every commit, not only at the last one.
- `git mv` and `git rm` stage their change at once. Before committing part of the work, check `git diff --cached --stat` for renames and deletions that belong to the next commit, and move them out with `git restore --staged <path>`.

#### Pushed history stays

- The rules apply from the day they change. A commit that kept the rules of its day stays as it is when a rule is added or tightened later.
- A type or message found wrong after the push stays too; the next commit of that kind gets it right.
- Pushed history is rewritten only to take out what must not be there: a secret, personal data, or a file committed by mistake (a dump, a key). Rotate a leaked secret first, since a rewrite does not unpublish it.

### Examples

```text
feat: add table of contents to discussions
fix: keep draft title after reload
feat: support Flarum 2.1
perf: load post reactions in one query
build: release 1.1.0
build: update npm dependencies
build: update Composer dependencies
chore: enable more Rector rules
docs: update installation guide
refactor: move level math into `LevelPill`
```

With a body or a footer:

```text
fix: count views once per address

A script could call the endpoint in a loop and push any discussion
to the top of the views sort.
```

```text
feat: rename list layout setting

BREAKING CHANGE: choose the discussion list layout again in
Admin -> Alpine.
```

## Project structure

```text
assets/      Logo and fonts
js/          Frontend: TypeScript source (`src/`) and the build Flarum loads (`dist/`)
  src/forum/   Forum features, one file per area (`community.tsx`, `discussion.tsx`, `pro.tsx`, ...)
  src/admin/   Admin settings and the license card
less/        Styles: tokens, accents and one file per component (`spacing.less` loads last)
locale/      English and Turkish translations
marketing/   Website, pictures and launch copy, left out of the package
migrations/  Database changes: reactions table, best answer and view columns
src/         PHP: API endpoints and fields, license check, SEO, legal pages, BBCode blocks
views/       Blade templates that replace Flarum's own
extend.php   Entry point: every extender the extension registers
```

## Setup

```bash
composer install
npm install
npm --prefix js install
npm run prepare  # installs the Git hooks
```

`.npmrc` turns off npm install scripts, so the hooks are installed by `npm run prepare`, not by `npm install`.

To work on the extension inside a Flarum install, add this folder as a Composer path repository there and require `tedem/flarum-alpine:*@dev`; Flarum then loads it through a symlink.

## Git hooks

[Limon](https://github.com/tedem/limon) runs them, from `limon.config.js`:

- **commit-msg:** checks the message.
- **pre-commit:** stops keys and `.env` files, conflict markers, files over 5 MB and a `package.json` without its lock file; runs Rector and Pint on staged PHP files; when TypeScript changes, checks its types, rebuilds `js/dist/` and stages it.
- **pre-push:** runs `composer check`. Skip once with `git push --no-verify`.

## Building the frontend

Flarum loads `js/dist/forum.js` and `js/dist/admin.js`, so the build is committed with the source that made it:

```bash
npm run build      # production build of `js/dist/`
npm run dev        # rebuild on every change
npm run typecheck  # TypeScript only, no build
```

Components Flarum loads on demand (`ComposerBody`, `ReplyComposer`, `DiscussionComposer`, `PostStream`, `ReplyPlaceholder`, `Composer`) are extended by their module name, `extend('flarum/forum/components/ReplyComposer', ...)`, never imported: an import of one is `undefined` when the forum starts, and the whole theme fails to start with it.

Styles are LESS files Flarum compiles itself; after changing one, run `php flarum cache:clear` in the Flarum install.

## PHP code

The extension supports PHP 8.3 and newer, as Flarum 2 does: Rector reads that from `composer.json` and never uses newer syntax.

The code is formatted with [Laravel Pint](https://laravel.com/docs/pint), `laravel` preset, set in `pint.json` to Flarum's StyleCI rules (`! $value` with a space, constructor bodies on their own lines, no forced parentheses after `new`, the license comment at the top of every file) and to the house rules that do not clash with them: `declare(strict_types=1)`, `final` classes, imported global names, strict comparison and a fixed order of class members. `mb_str_functions` stays off: Pint running on PHP 8.4 or newer would write `mb_trim()` and other functions PHP 8.3 lacks. Rector adds the types and makes classes `readonly` where it can.

```bash
composer lint          # format with Pint
composer rector        # apply Rector refactorings
composer check         # Rector, Pint and the TypeScript check, without changing files
```

## Editions and license keys

`License\Edition` says which edition a forum runs (`isPro()`). Pro is enforced on the server: Pro settings and features are left out of the forum payload (`Api\ForumFields`), and Pro endpoints refuse Free forums. To make a feature Pro, add it to the Pro list in `ForumFields`, check `Edition::isPro()` in its endpoint, and gate the frontend with `has('feature')`.

A license key is a JSON payload (id, product, tier, domain, name, issued, updates) signed with Ed25519, so the forum checks it with the public key in `License\License` and never contacts a server. This extension has its own key pair, apart from Alpine for MyBB's: Alpine for MyBB 3.0.0 does not read `product`, so a key signed with its pair would unlock it too. Keys for this extension also carry `"product": "flarum"`. A key works on its domain, its subdomains and development hosts, for every version released (`Edition::RELEASED`) before its updates end. Set `Edition::RELEASED` to the release date with each release.

`bin/alpine-license.php` makes and checks keys on the seller's computer; it is left out of release archives:

| Command | What it does |
| --- | --- |
| `php bin/alpine-license.php keypair` | Makes the key pair once: saves the secret key in `~/.alpine-license/flarum-secret.key` and writes the public key into `License\License` |
| `php bin/alpine-license.php issue --domain=example.com --name="Buyer" --updates=365` | Prints a Pro key for the domain, with that many days of updates |
| `php bin/alpine-license.php verify KEY` | Prints what a key contains, if it is valid |
| `php bin/alpine-license.php revoke ID\|KEY` | Adds a key to `src/License/revoked.php` |

When a key turns up where it should not (shared, nulled, refunded or charged back), add its id to `src/License/revoked.php`; the list ships with each release. Keep that file in the commit of the release.

Never commit or share the secret key, and never test with it: test Pro with a throwaway key pair and put the real public key back before committing.

## Releases

Each release is a signed tag named after the version (`v1.0.0`) on the commit `build: release 1.0.0`. The tag message says what kind of changes the release holds, not what each one is: that is in `CHANGELOG.md` and the GitHub release notes.

The release commit changes only these files:

- `package.json` and `package-lock.json`: `version`
- `CHANGELOG.md`: the version and the date of its heading
- `src/License/revoked.php`, when keys were revoked
- `src/License/Edition.php`: `RELEASED`

`limon.config.js` counts these as release files, so `build` fits them.

Flarum and Composer read the version from the tag, so `composer.json` has none.

### Version

| Version | When                              | Example           |
| ------- | --------------------------------- | ----------------- |
| major   | A breaking change                 | `1.4.2` → `2.0.0` |
| minor   | A feature, and no breaking change | `1.0.0` → `1.1.0` |
| patch   | Only changes and fixes            | `1.0.0` → `1.0.1` |

A breaking change is one a forum has to act on beyond `composer update`: a removed or renamed setting, a removed feature, or a step such as running `php flarum migrate` with data to move.

### Tag message

The message names the kinds of change in the release, always in this order:

| Kind     | Commits            | In the message |
| -------- | ------------------ | -------------- |
| Features | `feat`             | features       |
| Changes  | `perf`, `refactor` | changes        |
| Fixes    | `fix`              | fixes          |

A breaking change is not named: the version says there is one, and `CHANGELOG.md` says what breaks. It counts as the kind of its commit (`feat!` as a feature).

`docs`, `test`, `style`, `build`, `ci` and `chore` commits do not count: they leave the extension as it works.

- A capital letter first, and no trailing period.
- The first release: `Initial release`
- One kind: `Features only`, `Changes only`, `Fixes only`
- Two kinds: `Features and fixes`, `Changes and fixes`
- Three kinds: `Features, changes, and fixes`

```bash
git tag -s v1.1.0 -m "Features and fixes"
git push origin v1.1.0
```

The download for the GitHub release is made from the tag, so it holds only what `.gitattributes` does not leave out:

```bash
git archive --format=zip --prefix=flarum-alpine-1.1.0/ -o dist/flarum-alpine-1.1.0.zip v1.1.0
```

### GitHub release

The release is named after its tag (`v1.1.0`), with nothing before or after it. Its notes are the version's section of `CHANGELOG.md` without the heading, followed by an "Installation" section, and the zip above is its only download:

```bash
gh release create v1.1.0 --verify-tag --title "v1.1.0" --notes-file dist/release-notes-1.1.0.md dist/flarum-alpine-1.1.0.zip
```
