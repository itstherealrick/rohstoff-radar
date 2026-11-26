// Erzeugt shared/catalog.json aus dem TypeScript-Datenmodell (src/data).
// Die Daten-Pipeline (reines Node ohne TypeScript) braucht die Liste der Rohstoffe, Unternehmen
// und Kurs-Symbole. Läuft automatisch vor "data", "dev" und "build".

import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tmp = path.join(root, 'node_modules', '.cache', 'rr-catalog.mjs');

await build({
  entryPoints: [path.join(root, 'src', 'data', 'catalogExport.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmp,
  logLevel: 'silent',
});

const { CATALOG } = await import(`${pathToFileURL(tmp).href}?t=${Date.now()}`);
const out = path.join(root, 'shared', 'catalog.json');
const next = JSON.stringify(CATALOG, null, 1) + '\n';
if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== next) fs.writeFileSync(out, next);
console.log(`[catalog] ${CATALOG.commodities.length} Rohstoffe, ${CATALOG.companies.length} Unternehmen, ${CATALOG.symbols.length} Kurs-Symbole → shared/catalog.json`);
