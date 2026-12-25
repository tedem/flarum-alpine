// Photographs the card pages into cards/<lang>/. Needs macOS with Google Chrome.
// Run build.mjs first: node marketing/src/build.mjs && node marketing/src/cards.mjs
import { execFileSync } from 'node:child_process';
import { copyFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const jpg = (from, to) => execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', from, '--out', to], { stdio: 'ignore' });
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
for (const f of readdirSync(`${root}build`).filter((x) => x.endsWith('.html'))) {
  const [lang, ...name] = f.replace('.html', '').split('-');
  const png = `${root}build/${f}.png`;
  execFileSync(chrome, ['--headless', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2', '--window-size=1200,675', '--virtual-time-budget=4000', `--screenshot=${png}`, `file://${root}build/${f}`], { stdio: 'ignore' });
  jpg(png, `${root}cards/${lang}/${name.join('-')}.jpg`);
}
for (const lang of ['en', 'tr']) copyFileSync(`${root}cards/${lang}/01-home.jpg`, `${root}landing/assets/og-${lang}.jpg`);
rmSync(`${root}build`, { recursive: true });
