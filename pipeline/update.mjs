// Daten-Pipeline: ein Lauf holt Nachrichten und Kurse aus kostenlosen Quellen und schreibt
// statische JSON-Dateien nach DATA_DIR (Standard public/data). Die App liest nur diese Dateien –
// es braucht keinen laufenden Server, keinen API-Schlüssel und keine kostenpflichtige KI.
//
//   news.json            Meldungen der letzten 30 Tage (Google News + Bing News RSS)
//   quotes-1y.json       Kurse aller Symbole, Tagesverlauf 1 Jahr (bei jedem Lauf)
//   quotes-6mo.json      daraus abgeleitet
//   quotes-1mo.json      daraus abgeleitet
//   quotes-5y.json       Wochenverlauf 5 Jahre (höchstens alle LONG_RANGE_HOURS Stunden)
//   quotes-10y.json      Monatsverlauf 10 Jahre (höchstens alle LONG_RANGE_HOURS Stunden)
//   spot.json            selbst aufgebauter Verlauf der Händler-Referenzpreise
//   status.json          Zeitpunkte, Fehler, Abdeckung
//
// Aufruf: npm run data   (in GitHub Actions automatisch alle 15 Minuten, siehe .github/workflows)

import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, ROOT, readJson, writeJson } from './paths.mjs';
import { getNewsStatus, refreshNews } from './news.mjs';
import { deriveRange, fetchMany } from './quotes.mjs';
import { getSpotStatus } from './spot.mjs';

const LONG_RANGE_HOURS = Number(process.env.RR_LONG_RANGE_HOURS || 6);
const INTERVAL_MIN = Number(process.env.RR_INTERVAL_MIN || 15);
const started = Date.now();

function loadSymbols() {
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'shared', 'catalog.json'), 'utf8'));
  let extra = [];
  try {
    extra = JSON.parse(fs.readFileSync(path.join(ROOT, 'shared', 'extraSymbols.json'), 'utf8')).symbols ?? [];
  } catch { /* keine Zusatzsymbole */ }
  const all = new Map();
  for (const s of [...catalog.symbols, ...extra]) {
    const symbol = String(s?.symbol ?? '').trim();
    if (/^[A-Za-z0-9.=^:\-]{1,24}$/.test(symbol) && !all.has(symbol)) all.set(symbol, String(s.label ?? symbol));
  }
  return all;
}

/** Fehlgeschlagene Symbole behalten den letzten guten Stand (als "veraltet" markiert). */
function mergeWithPrevious(file, quotes) {
  const prev = readJson(file, null)?.quotes ?? {};
  for (const [s, q] of Object.entries(quotes)) {
    if (q.error && prev[s] && !prev[s].error) quotes[s] = { ...prev[s], stale: true, staleReason: q.error };
  }
  return quotes;
}

function writeQuotes(file, range, quotes, fetchedAt) {
  writeJson(file, {
    source: 'Yahoo Finance, Eastmoney, Strategic Metals Invest (verzögert, ohne Gewähr)',
    range,
    fetchedAt,
    quotes,
  });
}

function hoursSince(iso) {
  return iso ? (Date.now() - new Date(iso).getTime()) / 3_600_000 : Infinity;
}

async function main() {
  console.log(`[pipeline] Ziel: ${path.relative(ROOT, DATA_DIR) || DATA_DIR}`);
  const symbols = loadSymbols();
  const list = [...symbols.keys()];
  const status = readJson('status.json', {});

  // 1) Nachrichten
  let newsResult = { added: 0, failedTopics: 0 };
  try {
    newsResult = await refreshNews();
  } catch (err) {
    console.error('[news] Abruf fehlgeschlagen', err);
  }

  // 2) Kurse 1 Jahr (Tageswerte) – daraus 6 Monate und 1 Monat
  const now = new Date().toISOString();
  const y1 = await fetchMany(list, '1y');
  const q1y = mergeWithPrevious('quotes-1y.json', y1.quotes);
  writeQuotes('quotes-1y.json', '1y', q1y, now);
  for (const range of ['6mo', '1mo']) {
    writeQuotes(`quotes-${range}.json`, range, Object.fromEntries(Object.entries(q1y).map(([s, q]) => [s, deriveRange(q, range)])), now);
  }
  console.log(`[kurse] 1y: ${list.length - y1.errors.length}/${list.length} aktuell${y1.errors.length ? `, Fehler: ${y1.errors.slice(0, 5).map((e) => `${e.symbol} (${e.error})`).join(', ')}${y1.errors.length > 5 ? ' …' : ''}` : ''}`);

  // 3) Lange Zeiträume seltener
  const longStatus = { ...(status.quotes?.long ?? {}) };
  for (const range of ['5y', '10y']) {
    const prevAt = readJson(`quotes-${range}.json`, null)?.fetchedAt;
    if (hoursSince(prevAt) < LONG_RANGE_HOURS && !process.env.RR_FORCE_LONG) continue;
    const r = await fetchMany(list, range, 3);
    writeQuotes(`quotes-${range}.json`, range, mergeWithPrevious(`quotes-${range}.json`, r.quotes), new Date().toISOString());
    longStatus[range] = { fetchedAt: new Date().toISOString(), errors: r.errors.length };
    console.log(`[kurse] ${range}: ${list.length - r.errors.length}/${list.length} aktuell`);
  }

  // 4) Status
  const news = getNewsStatus();
  writeJson('status.json', {
    generatedAt: new Date().toISOString(),
    durationSec: Math.round((Date.now() - started) / 1000),
    intervalMin: INTERVAL_MIN,
    news: { ...news, added: newsResult.added },
    quotes: {
      symbols: list.length,
      fresh: list.length - y1.errors.length,
      stale: Object.values(q1y).filter((q) => q.stale).length,
      missing: Object.values(q1y).filter((q) => q.error).length,
      errors: y1.errors.slice(0, 30),
      fetchedAt: now,
      long: longStatus,
    },
    spot: getSpotStatus(),
    symbols: [...symbols].map(([symbol, label]) => ({ symbol, label })),
  });

  const topicsOk = Object.values(news.topics).filter((t) => t.ok).length;
  console.log(`[pipeline] fertig in ${Math.round((Date.now() - started) / 1000)} s`);
  // Nur wenn wirklich gar nichts ankam, als Fehler melden (dann zeigt GitHub den Lauf rot an)
  if (topicsOk === 0 && y1.errors.length === list.length) {
    console.error('[pipeline] Weder Nachrichten noch Kurse erreichbar');
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[pipeline]', err);
  process.exitCode = 1;
});
