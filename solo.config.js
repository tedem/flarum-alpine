// Git hooks and commit message rules, all run by Solo: https://github.com/tedem/solo#configure.
// CONTRIBUTING.md explains them.
import { defineConfig } from '@tedem/solo';

export default defineConfig({
  commitMessage: {
    style: 'strict',
    rules: {
      // What each kind of file is in this project. The extension is what a forum gets.
      // `Edition.php` holds the release date and `revoked.php` ships with a release, so they count
      // as files of the release.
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
            'js/dist/*.js',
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
          // A source map holds the comments of the TypeScript, so it changes with them.
          docs: ['**/*.md', 'js/dist/*.map'],
          ci: ['.github/workflows/**'],
          server: false,
        },
      ],
      'names-spelled-by-makers': [
        2,
        'always',
        { add: ['Flarum', 'Mithril', 'Rector'], remove: ['Laravel', 'PHPStan', 'Wayfinder', 'Vite'] },
      ],
    },
  },

  // Before each commit.
  secrets: true,
  conflicts: true,
  debug: true,
  whitespace: true,
  fileNames: true,
  fileSize: '5 MB',
  // An extension has no `composer.lock` to commit.
  lockfile: { ignore: ['composer.json'] },
  author: true,
  branch: { words: 5 },
  // One writing style in the lines a commit adds to Markdown and text files.
  text: { style: 'strict' },
  staged: {
    // Rector first, then Pint formats what it wrote. Both skip Blade views and `js/`.
    '*.php': ['vendor/bin/rector process', 'vendor/bin/pint'],
    // Flarum loads `js/dist/`, which is built from `js/src/`, so the types are checked, and the
    // build is made again and staged when the source changes.
    'js/{src/**/*.{ts,tsx},*.ts}': () => ['npm run typecheck', 'npm run build', 'git add js/dist'],
  },

  // Before each push: Rector, Pint, and the TypeScript check, without changing files.
  prePush: ['composer check'],
  // Straight to main is fine; its history stays.
  protect: { direct: true },
  history: true,
  tags: { name: true, keep: true, commit: true, verify: true },
  release: { verbs: true },

  // Written on this computer only. With `limits`, agents leave pushing to a person.
  agents: { limits: true },
});
