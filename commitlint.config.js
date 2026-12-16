// Commit message rules. CONTRIBUTING.md explains each one.
// The house style comes from `@tedem/commitlint-plugin-copyedit`; the lists below fit it to a Flarum extension.

export default {
  extends: ['@tedem/commitlint-plugin-copyedit/config/strict'],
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
};
