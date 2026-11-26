// Gemeinsame Pfade der Daten-Pipeline.
// DATA_DIR enthält alle erzeugten Dateien (News, Kurse, Status) und zugleich den Zustand für den
// nächsten Lauf (z. B. "firstSeen" der Meldungen, Verlauf der Händlerpreise). Lokal ist das
// public/data (Vite liefert es im Dev-Modus aus und kopiert es beim Build nach dist/data),
// in GitHub Actions wird der Ordner aus dem Branch "data" geladen und danach dorthin zurückgeschrieben.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = path.resolve(ROOT, process.env.RR_DATA_DIR || 'public/data');
export const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RohstoffRadar/0.3';

export function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJson(file, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const target = path.join(DATA_DIR, file);
  const tmp = `${target}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, target);
}
