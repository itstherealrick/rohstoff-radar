// Eigene Watchlist mit Preisalarmen. Zustand liegt auf dem Server (server/.cache/watchlist.json),
// damit Alarme auch geprüft werden, wenn kein Browserfenster offen ist – solange der Server läuft.
// Ein Alarm löst einmal aus und wird dann inaktiv; er lässt sich wieder scharf schalten.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getQuotes } from './quotes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.resolve(__dirname, '.cache');
const FILE = path.join(CACHE_DIR, 'watchlist.json');
const MAX_ITEMS = 100;
const MAX_ALERTS = 200;
const MAX_EVENTS = 200;

export const ALERT_TYPES = ['above', 'below', 'changeUp', 'changeDown'];

let state = { items: [], alerts: [], events: [], lastCheck: null };
try {
  state = { ...state, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) };
} catch { /* noch keine Watchlist */ }

function persist() {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(state, null, 1));
  } catch (e) { console.error('[watchlist] konnte nicht gespeichert werden', e); }
}

const SYMBOL_RE = /^[A-Za-z0-9.=^:\-]{1,24}$/;
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Übernimmt Instrumente und Alarme aus dem Frontend nach strenger Prüfung. */
export function saveWatchlist(body) {
  if (!body || typeof body !== 'object' || !Array.isArray(body.items) || !Array.isArray(body.alerts)) {
    throw Object.assign(new Error('ungültige Watchlist'), { status: 400 });
  }
  const items = [];
  const seen = new Set();
  for (const raw of body.items.slice(0, MAX_ITEMS)) {
    const symbol = str(raw?.symbol, 24);
    if (!SYMBOL_RE.test(symbol) || seen.has(symbol)) continue;
    seen.add(symbol);
    const prev = state.items.find((x) => x.symbol === symbol);
    items.push({ symbol, label: str(raw?.label, 120) || symbol, addedAt: prev?.addedAt ?? new Date().toISOString() });
  }
  const alerts = [];
  for (const raw of body.alerts.slice(0, MAX_ALERTS)) {
    const symbol = str(raw?.symbol, 24);
    const value = Number(raw?.value);
    if (!seen.has(symbol) || !ALERT_TYPES.includes(raw?.type) || !Number.isFinite(value) || value <= 0) continue;
    const prev = state.alerts.find((a) => a.id === raw?.id);
    alerts.push({
      id: prev?.id ?? crypto.randomUUID(),
      symbol, type: raw.type, value,
      note: str(raw?.note, 160) || undefined,
      active: raw?.active !== false,
      createdAt: prev?.createdAt ?? new Date().toISOString(),
      // Wird ein ausgelöster Alarm wieder scharf geschaltet, entfällt der alte Auslösestand
      triggeredAt: raw?.active !== false ? undefined : prev?.triggeredAt,
      triggeredPrice: raw?.active !== false ? undefined : prev?.triggeredPrice,
    });
  }
  state.items = items;
  state.alerts = alerts;
  persist();
  return getWatchlist();
}

export function ackEvents(ids) {
  const set = Array.isArray(ids) ? new Set(ids) : null;
  for (const e of state.events) if (!set || set.has(e.id)) e.seen = true;
  persist();
  return getWatchlist();
}

export function getWatchlist() {
  return { items: state.items, alerts: state.alerts, events: state.events, lastCheck: state.lastCheck };
}

function fmt(n) {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: Math.abs(n) < 10 ? 3 : 2 }).format(n);
}

function evaluate(alert, q) {
  if (!q || q.error || q.price == null) return null;
  const unit = q.unit || q.currency || '';
  switch (alert.type) {
    case 'above': return q.price >= alert.value ? `Kurs ${fmt(q.price)} ${unit} hat die Schwelle ${fmt(alert.value)} erreicht oder überschritten` : null;
    case 'below': return q.price <= alert.value ? `Kurs ${fmt(q.price)} ${unit} hat die Schwelle ${fmt(alert.value)} erreicht oder unterschritten` : null;
    case 'changeUp': return q.changePct1d != null && q.changePct1d >= alert.value ? `Tagesveränderung +${fmt(q.changePct1d)} % (Schwelle +${fmt(alert.value)} %)` : null;
    case 'changeDown': return q.changePct1d != null && q.changePct1d <= -alert.value ? `Tagesveränderung ${fmt(q.changePct1d)} % (Schwelle −${fmt(alert.value)} %)` : null;
    default: return null;
  }
}

let checking = null;

/** Prüft alle aktiven Alarme gegen aktuelle Kurse. */
export async function checkAlerts() {
  if (checking) return checking;
  checking = (async () => {
    const active = state.alerts.filter((a) => a.active);
    state.lastCheck = new Date().toISOString();
    if (!active.length) { persist(); return; }
    const { quotes } = await getQuotes([...new Set(active.map((a) => a.symbol))], '1mo');
    let fired = 0;
    for (const alert of active) {
      const q = quotes[alert.symbol];
      const message = evaluate(alert, q);
      if (!message) continue;
      const label = state.items.find((i) => i.symbol === alert.symbol)?.label ?? alert.symbol;
      alert.active = false;
      alert.triggeredAt = state.lastCheck;
      alert.triggeredPrice = q.price;
      state.events.unshift({
        id: crypto.randomUUID(), alertId: alert.id, symbol: alert.symbol, label, type: alert.type, value: alert.value,
        price: q.price, currency: q.unit || q.currency || null, quoteAsOf: q.asOf ?? null,
        at: state.lastCheck, message: `${label}: ${message}`, seen: false,
      });
      fired++;
    }
    state.events = state.events.slice(0, MAX_EVENTS);
    persist();
    if (fired) console.log(`[watchlist] ${fired} Alarm(e) ausgelöst`);
  })().catch((e) => console.error('[watchlist]', e)).finally(() => { checking = null; });
  return checking;
}

export function getWatchlistStatus() {
  return {
    items: state.items.length,
    activeAlerts: state.alerts.filter((a) => a.active).length,
    unseenEvents: state.events.filter((e) => !e.seen).length,
    lastCheck: state.lastCheck,
  };
}
