// Datenzugriff der App. Alle Live-Daten liegen als statische JSON-Dateien unter data/ – erzeugt von
// der Daten-Pipeline (pipeline/update.mjs), in GitHub Actions automatisch alle 15 Minuten.
// Es gibt keinen laufenden Server: Watchlist und Preisalarme liegen im Browser (localStorage).

import { useCallback, useEffect, useState } from 'react';

export interface Quote {
  symbol: string;
  name?: string;
  currency?: string | null;
  exchange?: string | null;
  instrumentType?: string | null;
  price?: number | null;
  asOf?: string | null;
  changePct1d?: number | null;
  perf1m?: number | null;
  perfRange?: number | null;
  high52?: number | null;
  low52?: number | null;
  series?: [number, number][];
  error?: string;
  stale?: boolean;
  staleReason?: string;
  /** Mengeneinheit, falls bekannt (z. B. "CNY/t", "USD/kg") */
  unit?: string | null;
  source?: string;
  note?: string;
  perfYtd?: number | null;
}

export interface NewsItem {
  id: string;
  title: string;
  link: string;
  published: string;
  source: string | null;
  lang: 'de' | 'en';
  firstSeen: string;
  topics: string[];
  topicCommodities: string[];
  /** Textauszug aus dem Feed (Bing News) */
  snippet?: string | null;
  /** direkte Artikeladresse */
  url?: string | null;
}

export type QuoteRange = '1mo' | '6mo' | '1y' | '5y' | '10y';

// ---------------------------------------------------------------- Dateien laden

const FILE_TTL = 4 * 60_000;
const files = new Map<string, { at: number; data: unknown; promise?: Promise<unknown> }>();

export function dataUrl(file: string) {
  return `${import.meta.env.BASE_URL}data/${file}`;
}

/** Lädt eine Datendatei; innerhalb von FILE_TTL aus dem Speicher. force umgeht auch den Browser-Cache. */
export async function loadDataFile<T>(file: string, force = false): Promise<T> {
  const hit = files.get(file);
  if (hit?.promise) return hit.promise as Promise<T>;
  if (hit && !force && Date.now() - hit.at < FILE_TTL) return hit.data as T;
  // Abfrageparameter umgeht Zwischenspeicher von Browser und GitHub Pages (max. 1 Minute alt)
  const bust = force ? Date.now() : Math.floor(Date.now() / 60_000);
  const promise = fetch(`${dataUrl(file)}?v=${bust}`)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((data) => { files.set(file, { at: Date.now(), data }); return data; })
    .catch((e) => {
      if (hit) files.set(file, { at: hit.at, data: hit.data }); else files.delete(file);
      throw e;
    });
  files.set(file, { at: hit?.at ?? 0, data: hit?.data, promise });
  return promise as Promise<T>;
}

function peekDataFile<T>(file: string): T | undefined {
  return files.get(file)?.data as T | undefined;
}

const MISSING = 'Für dieses Kürzel liegen keine Daten vor. Es muss in shared/extraSymbols.json eingetragen werden, dann ruft die Pipeline es beim nächsten Lauf mit ab.';

interface QuoteFile { fetchedAt: string; quotes: Record<string, Quote> }

function pick(file: QuoteFile | undefined, symbols: string[]) {
  const out: Record<string, Quote> = {};
  if (!file) return out;
  for (const s of symbols) out[s] = file.quotes[s] ?? { symbol: s, error: MISSING };
  return out;
}

export function useQuotes(symbols: string[], range: QuoteRange = '1y') {
  const key = symbols.join(',');
  const file = `quotes-${range}.json`;
  const [data, setData] = useState<QuoteFile | undefined>(() => peekDataFile<QuoteFile>(file));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!symbols.length) return;
    let cancelled = false;
    setLoading(true);
    loadDataFile<QuoteFile>(file)
      .then((d) => { if (!cancelled) { setData(d); setError(null); } })
      .catch((e) => !cancelled && setError(`Kursdaten nicht ladbar (${(e as Error).message})`))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, file]);

  return { quotes: pick(data, symbols), loading, error, fetchedAt: data?.fetchedAt ?? null };
}

// ---------------------------------------------------------------- Status der Pipeline

export interface DataStatus {
  generatedAt: string;
  durationSec: number;
  intervalMin: number;
  news: {
    lastRefresh: string | null; total: number; withSnippet: number; added: number;
    topics: Record<string, { ok: boolean; at: string; count?: number; error?: string; feeds?: Record<string, number | string> }>;
  };
  quotes: {
    symbols: number; fresh: number; stale: number; missing: number; fetchedAt: string;
    errors: { symbol: string; error: string }[];
    long: Record<string, { fetchedAt: string; errors: number }>;
  };
  spot: { updated: string | null; fetchedAt: string | null; error: string | null; days: number };
  symbols: { symbol: string; label: string }[];
}

export function useDataStatus() {
  const [status, setStatus] = useState<DataStatus | null>(() => peekDataFile<DataStatus>('status.json') ?? null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = () => loadDataFile<DataStatus>('status.json')
      .then((s) => { if (!cancelled) { setStatus(s); setError(null); } })
      .catch((e) => !cancelled && setError((e as Error).message));
    load();
    const t = window.setInterval(load, 5 * 60_000);
    return () => { cancelled = true; window.clearInterval(t); };
  }, []);
  return { status, error };
}

/** Wie alt die Daten sind und ob die automatische Aktualisierung offenbar hängt. */
export function dataAge(status: DataStatus | null) {
  if (!status) return { minutes: null as number | null, overdue: false };
  const minutes = Math.round((Date.now() - new Date(status.generatedAt).getTime()) / 60_000);
  // GitHub startet geplante Läufe oft mit Verzögerung – erst ab dem Vierfachen des Intervalls (mind. 90 Min.) warnen
  return { minutes, overdue: minutes > Math.max(90, status.intervalMin * 4) };
}

// ---------------------------------------------------------------- Nachrichten

const LAST_VISIT_KEY = 'rr.newsLastSeen';
const NEWS_DAYS = 21;

function readLastSeen(): string | null {
  try { return localStorage.getItem(LAST_VISIT_KEY); } catch { return null; }
}
function writeLastSeen(v: string) {
  try { localStorage.setItem(LAST_VISIT_KEY, v); } catch { /* ignorieren */ }
}

/**
 * Globaler News-Store: lädt alle 5 Minuten neu. "Neu" = firstSeen nach dem letzten Besuch
 * der News-Seite (im Browser gespeichert).
 */
type NewsState = { items: NewsItem[]; lastRefresh: string | null; loading: boolean; error: string | null; lastSeen: string | null };
let newsState: NewsState = { items: [], lastRefresh: null, loading: false, error: null, lastSeen: readLastSeen() };
const listeners = new Set<(s: NewsState) => void>();
let pollTimer: number | undefined;

function setNewsState(patch: Partial<NewsState>) {
  newsState = { ...newsState, ...patch };
  listeners.forEach((l) => l(newsState));
}

export async function loadNews(force = false) {
  setNewsState({ loading: true });
  try {
    const json = await loadDataFile<{ lastRefresh: string | null; items: NewsItem[] }>('news.json', force);
    const cutoff = Date.now() - NEWS_DAYS * 86_400_000;
    const items = json.items.filter((it) => new Date(it.published).getTime() >= cutoff);
    // Nur bei geänderten Daten neu setzen, damit abgeleitete Berechnungen nicht unnötig neu laufen
    if (json.lastRefresh !== newsState.lastRefresh || items.length !== newsState.items.length) {
      setNewsState({ items, lastRefresh: json.lastRefresh });
    }
    setNewsState({ error: null });
  } catch (e) {
    setNewsState({ error: `Nachrichten nicht ladbar (${(e as Error).message}). Lokal zuerst „npm run data“ ausführen.` });
  } finally {
    setNewsState({ loading: false });
  }
}

export function useNews() {
  const [state, setState] = useState(newsState);
  useEffect(() => {
    listeners.add(setState);
    if (!newsState.items.length && !newsState.loading) loadNews();
    if (!pollTimer) pollTimer = window.setInterval(() => loadNews(), 5 * 60_000);
    return () => { listeners.delete(setState); };
  }, []);
  const markAllSeen = useCallback(() => {
    const now = new Date().toISOString();
    writeLastSeen(now);
    setNewsState({ lastSeen: now });
  }, []);
  const isNew = useCallback(
    (it: NewsItem) => !state.lastSeen || new Date(it.firstSeen) > new Date(state.lastSeen),
    [state.lastSeen],
  );
  const newCount = state.items.filter(isNew).length;
  return { ...state, isNew, newCount, markAllSeen, refresh: () => loadNews(true) };
}

// ---------------------------------------------------------------- Watchlist & Preisalarme (im Browser)

export type AlertType = 'above' | 'below' | 'changeUp' | 'changeDown';
export interface WatchItem { symbol: string; label: string; addedAt?: string }
export interface PriceAlert {
  id?: string; symbol: string; type: AlertType; value: number; note?: string; active: boolean;
  createdAt?: string; triggeredAt?: string; triggeredPrice?: number;
  /** bis zu diesem Kurszeitpunkt ist der Alarm bereits geprüft */
  checkedUntil?: number;
}
export interface AlertEvent {
  id: string; alertId: string; symbol: string; label: string; type: AlertType; value: number;
  price: number; currency: string | null; quoteAsOf: string | null; at: string; message: string; seen: boolean;
}
export interface WatchlistState { items: WatchItem[]; alerts: PriceAlert[]; events: AlertEvent[]; lastCheck: string | null }

const WL_KEY = 'rr.watchlist.v1';
const MAX_EVENTS = 200;

function readWl(): WatchlistState {
  const empty: WatchlistState = { items: [], alerts: [], events: [], lastCheck: null };
  try {
    const raw = JSON.parse(localStorage.getItem(WL_KEY) || 'null');
    if (!raw || !Array.isArray(raw.items)) return empty;
    return { ...empty, ...raw };
  } catch { return empty; }
}

let wlState: WatchlistState = readWl();
let wlStorageOk = true;
const wlListeners = new Set<() => void>();
let wlTimer: number | undefined;
let checking: Promise<void> | null = null;

function setWl(next: WatchlistState) {
  wlState = next;
  try { localStorage.setItem(WL_KEY, JSON.stringify(next)); wlStorageOk = true; } catch { wlStorageOk = false; }
  wlListeners.forEach((l) => l());
}

// Änderungen aus einem anderen Tab übernehmen
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === WL_KEY) { wlState = readWl(); wlListeners.forEach((l) => l()); }
  });
}

function uid() {
  try { return crypto.randomUUID(); } catch { return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`; }
}

function fmtN(n: number) {
  return new Intl.NumberFormat('de-DE', { maximumFractionDigits: Math.abs(n) < 10 ? 3 : 2 }).format(n);
}

function notifyBrowser(events: AlertEvent[]) {
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    for (const e of events.slice(0, 3)) new Notification('Rohstoff-Radar: Preisalarm', { body: e.message, tag: e.id });
  } catch { /* Benachrichtigungen nicht verfügbar */ }
}

/**
 * Prüft alle aktiven Alarme gegen die neuesten Kursdaten. Neben dem aktuellen Kurs werden auch die
 * Tagesschlusskurse seit der letzten Prüfung betrachtet – so löst ein Alarm auch dann aus, wenn die
 * Schwelle erreicht wurde, während die App geschlossen war.
 */
export function checkAlerts(force = false): Promise<void> {
  if (checking) return checking;
  checking = (async () => {
    const active = wlState.alerts.filter((a) => a.active);
    const lastCheck = new Date().toISOString();
    if (!active.length) { setWl({ ...wlState, lastCheck }); return; }
    let file: QuoteFile;
    try { file = await loadDataFile<QuoteFile>('quotes-1y.json', force); } catch { return; }
    const fired: AlertEvent[] = [];
    const alerts = wlState.alerts.map((alert) => {
      if (!alert.active) return alert;
      const q = file.quotes[alert.symbol];
      if (!q || q.error || q.price == null) return alert;
      const since = alert.checkedUntil ?? (alert.createdAt ? new Date(alert.createdAt).getTime() : Date.now());
      const unit = q.unit || q.currency || '';
      // Kandidaten: Tagesschlusskurse nach "since" (mit Veränderung zum Vortag) und der aktuelle Kurs
      const pts: { t: number; price: number; change: number | null; close: boolean }[] = [];
      const s = q.series ?? [];
      for (let i = 0; i < s.length; i++) {
        if (s[i][0] <= since) continue;
        const prev = s[i - 1]?.[1];
        pts.push({ t: s[i][0], price: s[i][1], change: prev ? ((s[i][1] - prev) / prev) * 100 : null, close: true });
      }
      const asOf = q.asOf ? new Date(q.asOf).getTime() : Date.now();
      pts.push({ t: asOf, price: q.price, change: q.changePct1d ?? null, close: false });
      const hit = pts.find((p) => {
        switch (alert.type) {
          case 'above': return p.price >= alert.value;
          case 'below': return p.price <= alert.value;
          case 'changeUp': return p.change != null && p.change >= alert.value;
          case 'changeDown': return p.change != null && p.change <= -alert.value;
          default: return false;
        }
      });
      const checkedUntil = Math.max(since, ...pts.map((p) => p.t));
      if (!hit) return { ...alert, checkedUntil };
      const label = wlState.items.find((i) => i.symbol === alert.symbol)?.label ?? alert.symbol;
      const when = hit.close ? ` (Schlusskurs ${new Date(hit.t).toLocaleDateString('de-DE')})` : '';
      const text = alert.type === 'above'
        ? `Kurs ${fmtN(hit.price)} ${unit} hat die Schwelle ${fmtN(alert.value)} erreicht oder überschritten${when}`
        : alert.type === 'below'
          ? `Kurs ${fmtN(hit.price)} ${unit} hat die Schwelle ${fmtN(alert.value)} erreicht oder unterschritten${when}`
          : `Tagesveränderung ${hit.change! > 0 ? '+' : ''}${fmtN(hit.change!)} % (Schwelle ${alert.type === 'changeUp' ? '+' : '−'}${fmtN(alert.value)} %)${when}`;
      fired.push({
        id: uid(), alertId: alert.id!, symbol: alert.symbol, label, type: alert.type, value: alert.value,
        price: hit.price, currency: unit || null, quoteAsOf: new Date(hit.t).toISOString(),
        at: lastCheck, message: `${label}: ${text}`, seen: false,
      });
      return { ...alert, active: false, triggeredAt: lastCheck, triggeredPrice: hit.price, checkedUntil };
    });
    setWl({ ...wlState, alerts, events: [...fired, ...wlState.events].slice(0, MAX_EVENTS), lastCheck });
    if (fired.length) notifyBrowser(fired);
  })().finally(() => { checking = null; });
  return checking;
}

export function useWatchlist() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    wlListeners.add(l);
    if (!wlTimer) {
      checkAlerts();
      wlTimer = window.setInterval(() => checkAlerts(), 5 * 60_000);
    }
    return () => { wlListeners.delete(l); };
  }, []);
  const state = wlState;
  const save = (next: Pick<WatchlistState, 'items' | 'alerts'>) => setWl({ ...wlState, ...next });
  return {
    ...state,
    loaded: true,
    error: wlStorageOk ? null : 'Der Browser erlaubt keine lokale Speicherung (z. B. privates Fenster) – die Watchlist geht beim Schließen verloren.',
    unseen: state.events.filter((e) => !e.seen).length,
    has: (symbol: string) => state.items.some((i) => i.symbol === symbol),
    add: (item: WatchItem) => save({
      items: [...state.items.filter((i) => i.symbol !== item.symbol), { ...item, addedAt: item.addedAt ?? new Date().toISOString() }],
      alerts: state.alerts,
    }),
    remove: (symbol: string) => save({ items: state.items.filter((i) => i.symbol !== symbol), alerts: state.alerts.filter((a) => a.symbol !== symbol) }),
    addAlert: (a: PriceAlert) => {
      save({ items: state.items, alerts: [...state.alerts, { ...a, id: uid(), createdAt: new Date().toISOString() }] });
      checkAlerts();
    },
    updateAlert: (id: string, patch: Partial<PriceAlert>) => {
      // Wird ein ausgelöster Alarm wieder scharf geschaltet, beginnt die Prüfung ab jetzt neu
      const rearm = patch.active === true ? { triggeredAt: undefined, triggeredPrice: undefined, checkedUntil: Date.now() } : {};
      save({ items: state.items, alerts: state.alerts.map((a) => (a.id === id ? { ...a, ...patch, ...rearm } : a)) });
      if (patch.active) checkAlerts();
    },
    removeAlert: (id: string) => save({ items: state.items, alerts: state.alerts.filter((a) => a.id !== id) }),
    ack: (ids?: string[]) => setWl({ ...wlState, events: wlState.events.map((e) => (!ids || ids.includes(e.id) ? { ...e, seen: true } : e)) }),
    checkNow: () => checkAlerts(true),
  };
}
