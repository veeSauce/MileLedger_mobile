import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wwwDir = resolve(root, 'www');
const defaultUrl = 'https://mile-ledger-ashen.vercel.app';

function resolveAppUrl() {
  const raw = (
    process.env.TORAMILE_APP_URL ||
    process.env.MILELEDGER_APP_URL ||
    defaultUrl
  ).trim();
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`TORAMILE_APP_URL is not a valid URL: ${raw}`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(
      `TORAMILE_APP_URL must use HTTPS (got ${parsed.protocol}). ToraMile mobile is HTTPS-only.`,
    );
  }
  return parsed.origin;
}

const appUrl = resolveAppUrl();

mkdirSync(wwwDir, { recursive: true });

const indexPath = resolve(wwwDir, 'index.html');
if (!existsSync(indexPath)) {
  throw new Error('www/index.html is missing. Restore the branded offline fallback page.');
}

writeFileSync(
  resolve(wwwDir, 'app-config.js'),
  `window.TORAMILE_APP_URL = ${JSON.stringify(appUrl)};\n`,
  'utf8',
);

const html = readFileSync(indexPath, 'utf8');
if (!html.includes('app-config.js')) {
  throw new Error('www/index.html must load app-config.js so Retry uses the configured host.');
}

console.log(`ToraMile mobile web assets ready. Live host: ${appUrl}`);
