// Händler-Referenzpreise für Seltene Erden und Technologiemetalle (Symbol "SMI:<metall>").
// Quelle: öffentliche Preistabelle von Strategic Metals Invest (Referenzpreise für Privatanleger,
// USD/kg, täglich aktualisiert). Wichtig: Das sind Händlerpreise inklusive Aufschlag – keine
// Großhandels- oder Börsenpreise. Für diese Metalle existiert kein Börsenhandel.
// Die Seite liefert nur den aktuellen Wert; der Server speichert jeden neuen Stand und baut so
// nach und nach einen eigenen Verlauf auf (server/.cache/spot.json).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.resolve(__dirname, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'spot.json');
const URL_PRICES = 'https://strategicmetalsinvest.com/current-strategic-metals-prices/';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RohstoffRadar/0.2';
const REFRESH_MS = 6 * 3_600_000;

const LABELS = {
  dysprosium: 'Dysprosium', neodymium: 'Neodym', praseodymium: 'Praseodym', terbium: 'Terbium',
  gallium: 'Gallium', germanium: 'Germanium', hafnium: 'Hafnium', indium: 'Indium', rhenium: 'Rhenium',
  antimony: 'Antimon', bismuth: 'Bismut', tellurium: 'Tellur',
};

/** history: { "YYYY-MM-DD": { metal: price } }, ytd: { metal: pct }, fetchedAt, updated */
let store = { history: {}, ytd: {}, fetchedAt: null, updated: null, error: null };
try {
  store = { ...store, ...JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) };
} catch { /* noch kein Cache */ }

let refreshing = null;

function parsePage(html) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((m) =>
    [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => c[1].replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim()));
  const prices = {};
  const ytd = {};
  for (const r of rows) {
    const key = (r[0] || '').toLowerCase();
    if (!LABELS[key]) continue;
    const price = Number((r[1] || '').replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(price) || price <= 0) continue;
    prices[key] = price;
    const y = Number((r[2] || '').replace(/[^0-9.+-]/g, ''));
    if (r[2] && Number.isFinite(y)) ytd[key] = y;
  }
  const upd = html.replace(/<[^>]+>/g, ' ').match(/Last updated\s+([A-Z][a-z]{2,8})\s+(\d{1,2}),?\s+(\d{4})/);
  const date = upd ? new Date(`${upd[1]} ${upd[2]}, ${upd[3]} 12:00:00 UTC`) : new Date();
  return { prices, ytd, date: Number.isNaN(date.getTime()) ? new Date() : date };
}

async function refresh() {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const res = await fetch(URL_PRICES, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { prices, ytd, date } = parsePage(await res.text());
      if (!Object.keys(prices).length) throw new Error('Preistabelle nicht gefunden (Seitenaufbau geändert?)');
      const day = date.toISOString().slice(0, 10);
      store.history[day] = { ...(store.history[day] || {}), ...prices };
      store.ytd = ytd;
      store.updated = day;
      store.error = null;
    } catch (err) {
      store.error = String(err?.message || err);
    }
    store.fetchedAt = new Date().toISOString();
    try {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
      fs.writeFileSync(CACHE_FILE, JSON.stringify(store));
    } catch (e) { console.error('[spot] Cache konnte nicht gespeichert werden', e); }
  })().finally(() => { refreshing = null; });
  return refreshing;
}

export async function getSpotQuote(symbol, range) {
  const metal = symbol.slice(4).toLowerCase();
  if (!LABELS[metal]) throw new Error('unbekanntes Metall');
  if (!store.fetchedAt || Date.now() - new Date(store.fetchedAt).getTime() > REFRESH_MS) await refresh();
  const days = Object.keys(store.history).filter((d) => store.history[d][metal] != null).sort();
  if (!days.length) throw new Error(store.error || 'keine Daten');
  const series = days.map((d) => [Date.parse(`${d}T12:00:00Z`), store.history[d][metal]]);
  const last = series.at(-1);
  const prev = series.at(-2);
  const pct = (a, b) => (a != null && b ? ((a - b) / b) * 100 : null);
  const ago = (n) => series.find(([t]) => t >= last[0] - n * 86_400_000);
  const monthAgo = ago(30);
  const hasMonth = series[0][0] <= last[0] - 25 * 86_400_000;
  return {
    symbol,
    name: `${LABELS[metal]} – Händler-Referenzpreis`,
    currency: 'USD',
    unit: 'USD/kg',
    exchange: 'Strategic Metals Invest (Referenzpreis für Privatanleger)',
    instrumentType: 'SPOT',
    price: last[1],
    asOf: new Date(last[0]).toISOString(),
    changePct1d: prev ? pct(last[1], prev[1]) : null,
    perf1m: hasMonth && monthAgo ? pct(last[1], monthAgo[1]) : null,
    perfRange: series.length > 1 ? pct(last[1], series[0][1]) : null,
    perfYtd: store.ytd[metal] ?? null,
    high52: null,
    low52: null,
    range,
    series,
    prevClose: prev?.[1] ?? null,
    source: 'Strategic Metals Invest',
    note: `Händlerpreis inkl. Aufschlag, kein Großhandelspreis. Eigener Verlauf seit ${days[0]} (${days.length} Stand/Stände).`,
    stale: Boolean(store.error) || undefined,
  };
}

export function getSpotStatus() {
  return { updated: store.updated, fetchedAt: store.fetchedAt, error: store.error, days: Object.keys(store.history).length };
}
