// Git hooks, commit message rules and staged file checks, all run by Limon:
// https://github.com/tedem/limon#configure. CONTRIBUTING.md explains the message rules.
import { defineConfig } from '@tedem/limon';

export default defineConfig({
  commitMessage: {
    style: 'strict',
    rules: {
      // What each kind of file is in this project. The extension is what a forum gets; the files a
      // release changes (CONTRIBUTING.md, "Releases") are build files, so the release commit is
      // `build: release x.y.z`.
      'type-fits-files': [
        2,
        'always',
        {
          app: [
            'extend.php',
            'src/**',
            'migrations/**',
            'views/**',
            'less/**',
            'locale/**',
            'assets/**',
            'js/src/**',
            'js/dist/**',
            'js/*.ts',
            '!src/License/revoked.php',
            '!src/License/Edition.php',
          ],
          build: [
            '.gitattributes',
            'composer.json',
            'package.json',
            'package-lock.json',
            'js/package.json',
            'js/package-lock.json',
            'js/tsconfig.json',
            'js/webpack.config.cjs',
            'CHANGELOG.md',
            'src/License/revoked.php',
            'src/License/Edition.php',
          ],
          docs: ['**/*.md', '.github/assets/**'],
          ci: ['.github/workflows/**'],
          server: [],
        },
      ],
      'names-spelled-by-makers': [
        2,
        'always',
        {
          add: ['Flarum', 'Mithril'],
          remove: ['Laravel', 'PHPStan', 'Wayfinder', 'Vite'],
        },
      ],
      // A breaking change is marked by `!` after the type, a `BREAKING CHANGE:` footer, or both.
      'breaking-change-both': [0],
    },
  },

  // Before each commit: no keys or `.env` files, no conflict markers, no large files, and
  // `package-lock.json` goes with `package.json`. An extension has no `composer.lock` to commit.
  secrets: true,
  conflicts: true,
  fileSize: '5 MB',
  lockfile: { ignore: ['composer.json'] },
  staged: {
    // Rector first, then Pint formats what it wrote. Both skip Blade views and `js/`.
    '*.php': ['vendor/bin/rector process', 'vendor/bin/pint'],

    // `js/dist/` is built from `js/src/`, and Flarum loads the built files, so check the types,
    // rebuild and stage the build whenever the source changes.
    'js/{src/**/*.{ts,tsx},*.ts}': () => ['npm run typecheck', 'npm run build', 'git add js/dist'],
  },

  // Checks that must pass before code leaves this machine: Rector and Pint in dry-run mode, and
  // the TypeScript type check. Skip once with `git push --no-verify`.
  prePush: 'composer check',

  // `npm run prepare` writes AGENTS.md and the like on this computer only; Git leaves them out.
  agents: true,
});
