// Runs on staged files before every commit.

export default {
  // Rector first, then Pint formats what it wrote. Both skip Blade views and `js/`.
  '*.php': ['vendor/bin/rector process', 'vendor/bin/pint'],

  // `js/dist/` is built from `js/src/`, and Flarum loads the built files, so check the types,
  // rebuild and stage the build whenever the source changes.
  'js/{src/**/*.{ts,tsx},*.ts}': () => ['npm run typecheck', 'npm run build', 'git add js/dist'],
};
