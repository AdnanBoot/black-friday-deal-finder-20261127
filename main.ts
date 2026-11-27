import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';
import { deals } from './app/data.js';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  index_max_bytes: 1048576,
};

function scanTree(dir) {
  let entries = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    entries += 1;
    if (st.isDirectory()) {
      const sub = scanTree(full);
      entries += sub.entries;
      bytes += sub.bytes;
    } else if (st.isFile()) {
      bytes += st.size;
    }
  }
  return { entries, bytes };
}

function validateInputs(rootDir) {
  const appDir = join(rootDir, 'app');
  const indexPath = join(appDir, 'index.html');
  if (!existsSync(indexPath)) throw new Error('Missing app/index.html');

  const indexBytes = statSync(indexPath).size;
  if (indexBytes > CAPS.index_max_bytes) {
    throw new Error(`app/index.html exceeds 1 MiB (${indexBytes} bytes)`);
  }

  const appStats = scanTree(appDir);
  if (appStats.entries > CAPS.app_max_files) {
    throw new Error(`app/ exceeds ${CAPS.app_max_files} entries (${appStats.entries})`);
  }
  if (appStats.bytes > CAPS.app_max_bytes) {
    throw new Error(`app/ exceeds ${CAPS.app_max_bytes} bytes (${appStats.bytes})`);
  }

  const shotsDir = join(rootDir, 'screenshots');
  const shotFiles = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
    : [];
  if (shotFiles.length < 3 || shotFiles.length > CAPS.screenshots.max) {
    throw new Error(`Expected 3-${CAPS.screenshots.max} screenshots, found ${shotFiles.length}`);
  }
  let shotBytes = 0;
  for (const file of shotFiles) {
    const size = statSync(join(shotsDir, file)).size;
    if (size > CAPS.screenshots.max_bytes) {
      throw new Error(`Screenshot ${file} exceeds ${CAPS.screenshots.max_bytes} bytes (${size})`);
    }
    shotBytes += size;
  }

  return { appDir, shotsDir, appStats, shotFiles, shotBytes };
}

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const { appDir, shotsDir, appStats, shotFiles, shotBytes } = validateInputs(here);

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: CAPS.text_max_bytes,
    screenshots: CAPS.screenshots,
    app_max_files: CAPS.app_max_files,
    app_max_bytes: CAPS.app_max_bytes,
  }),
);

console.log(
  `FridayLedger handover ready: ${deals.length} deals, ${appStats.entries} app files (${appStats.bytes} bytes), ${shotFiles.length} screenshots (${shotBytes} bytes) -> ${outDir}`,
);
