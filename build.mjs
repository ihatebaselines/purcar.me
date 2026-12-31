import { cpSync, mkdirSync, rmSync, statSync } from 'node:fs';

const files = ['index.html', 'styles.css', 'app.js', '_headers', 'assets'];
const videos = ['han-fhd', 'gameplay-iarna', 'cursa-09-treziri'];
for (const name of videos) {
  const size = statSync(`assets/han/${name}.mp4`).size;
  if (!size || size > 25 * 1024 * 1024) throw Error(`Invalid web video size for ${name}`);
}

// Always publish a clean set of public assets, even on an incremental build.
const output = new URL('./dist/', import.meta.url);
rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const file of files) cpSync(file, new URL(file, output), { recursive: true });
