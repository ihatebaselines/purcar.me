import { cpSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = file => readFileSync(file, 'utf8');
const catalog = JSON.parse(Buffer.from(JSON.parse(read('launcher/catalog.json')).payload, 'base64'));
const exe = 'launcher/PLM-Launcher.exe';
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex').toUpperCase();
if (catalog.launcher.bytes !== statSync(exe).size || catalog.launcher.sha256 !== hash(exe)) {
  throw new Error('PLM Launcher and its signed catalog must be deployed together.');
}

// Keep game packages, local test catalogs and publishing tools outside static hosting.
const files = ['index.html', 'styles.css', 'app.js', '_headers', 'assets', exe, 'launcher/catalog.json'];
for (const digest of Object.values(catalog.images || {})) {
  if (!/^[0-9A-F]{64}$/.test(digest)) throw new Error('Invalid image key.');
  const file = 'launcher/media/' + digest + '.jpg';
  if (hash(file) !== digest) throw new Error('Incorrect image hash.');
  files.push(file);
}

mkdirSync('dist/launcher/media', { recursive: true });
for (const file of files) cpSync(file, 'dist/' + file, { recursive: true });
