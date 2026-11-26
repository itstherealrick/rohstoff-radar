import { useCallback, useEffect, useState } from 'react';

export interface Quote {
  symbol: string;
  name?: string;
  currency?: string | null;
  exchange?: string | null;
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
  /** Mengeneinheit, falls bekannt (z. B. "CNY/t", "USD/kg") */
  unit?: string | null;
  source?: string;
  note?: string;
  perfYtd?: number | null;
}

export interface NewsAi {
  commodities: string[];
  companies: string[];
  category: string;
  direction: 1 | -1 | 0;
  confidence: 'hoch' | 'mittel' | 'niedrig';
  summary: string;
  reasoning: string;
  basis: 'Artikeltext' | 'Textauszug' | 'Überschrift';
  model: string;
  at: string;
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
  /** KI-Einordnung (nur wenn auf dem Server Claude-Zugangsdaten hinterlegt sind) */
  ai?: NewsAi;
}

const quoteCache = new Map<string, { at: number; data: Quote }>();
const QUOTE_TTL = 5 * 60_000;

export function useQuotes(symbols: string[], range: '1mo' | '6mo' | '1y' | '5y' | '10y' = '1y') {
  const key = symbols.join(',');
  const [quotes, setQuotes] = useState<Record<string, Quote>>(() => {
    const init: Record<string, Quote> = {};
    for (const s of symbols) {
      const hit = quoteCache.get(`${s}|${range}`);
      if (hit) init[s] = hit.data;
    }
    return init;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!symbols.length) return;
    let cancelled = false;
    const missing = symbols.filter((s) => {
      const hit = quoteCache.get(`${s}|${range}`);
      return !hit || Date.now() - hit.at > QUOTE_TTL;
    });
    if (!missing.length) {
      setQuotes(Object.fromEntries(symbols.map((s) => [s, quoteCache.get(`${s}|${range}`)!.data])));
      return;
    }
    setLoading(true);
    fetch(`/api/quotes?range=${range}&symbols=${encodeURIComponent(missing.join(','))}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json) => {
        if (cancelled) return;
        for (const [s, q] of Object.entries(json.quotes as Record<string, Quote>)) {
          quoteCache.set(`${s}|${range}`, { at: Date.now(), data: q });
        }
        setQuotes(Object.fromEntries(symbols.map((s) => [s, quoteCache.get(`${s}|${range}`)?.data ?? { symbol: s, error: 'keine Daten' }])));
        setFetchedAt(json.fetchedAt);
        setError(null);
      })
      .catch((e) => !cancelled && setError(String(e.message || e)))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, range]);

  return { quotes, loading, error, fetchedAt };
}

const LAST_VISIT_KEY = 'rr.newsLastSeen';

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
    const r = await fetch(`/api/news?days=21${force ? '&refresh=1' : ''}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const json = await r.json();
    setNewsState({ items: json.items, lastRefresh: json.lastRefresh, error: null });
  } catch (e) {
    setNewsState({ error: `News-API nicht erreichbar (${(e as Error).message}). Läuft der Server (npm run dev)?` });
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

// ---------------------------------------------------------------- KI-Lagebild

export interface Briefing {
  generatedAt: string;
  model: string;
  itemCount: number;
  overall: string;
  commodities: { id: string; summary: string; direction: 1 | -1 | 0; keyItemIds: string[] }[];
}
export interface AiStatus {
  enabled: boolean;
  configured: boolean;
  model: string;
  analyzed: number;
  pending: number;
  basis: Record<string, number>;
  running: boolean;
  lastRun: string | null;
  lastError: { at: string; message: string } | null;
  disabledReason: string | null;
  briefingAt: string | null;
}

export function useBriefing() {
  const [data, setData] = useState<{ enabled: boolean; briefing: Briefing | null; status: AiStatus } | null>(null);
  const [loading, setLoading] = useState(false);
  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const r = await fetch(`/api/ai/briefing${refresh ? '?refresh=1' : ''}`);
      if (r.ok) setData(await r.json());
    } catch { /* Server nicht erreichbar */ } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  return { ...data, loading, refresh: () => load(true) };
}

// ---------------------------------------------------------------- Watchlist & Preisalarme

export type AlertType = 'above' | 'below' | 'changeUp' | 'changeDown';
export interface WatchItem { symbol: string; label: string; addedAt?: string }
export interface PriceAlert {
  id?: string; symbol: string; type: AlertType; value: number; note?: string; active: boolean;
  createdAt?: string; triggeredAt?: string; triggeredPrice?: number;
}
export interface AlertEvent {
  id: string; alertId: string; symbol: string; label: string; type: AlertType; value: number;
  price: number; currency: string | null; quoteAsOf: string | null; at: string; message: string; seen: boolean;
}
export interface WatchlistState { items: WatchItem[]; alerts: PriceAlert[]; events: AlertEvent[]; lastCheck: string | null }

let wlState: WatchlistState | null = null;
let wlError: string | null = null;
const wlListeners = new Set<() => void>();
let wlTimer: number | undefined;
const notifiedIds = new Set<string>();

function emitWl() { wlListeners.forEach((l) => l()); }

function notifyBrowser(events: AlertEvent[]) {
  const fresh = events.filter((e) => !e.seen && !notifiedIds.has(e.id));
  fresh.forEach((e) => notifiedIds.add(e.id));
  try {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    for (const e of fresh.slice(0, 3)) new Notification('Rohstoff-Radar: Preisalarm', { body: e.message, tag: e.id });
  } catch { /* Benachrichtigungen nicht verfügbar */ }
}

async function wlRequest(method: 'GET' | 'PUT' | 'POST', url: string, body?: unknown) {
  try {
    const r = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || `HTTP ${r.status}`);
    const first = wlState == null;
    wlState = await r.json();
    wlError = null;
    // Beim ersten Laden alle bereits vorhandenen Alarme als "bekannt" markieren, damit nur neue benachrichtigen
    if (first) wlState!.events.forEach((e) => notifiedIds.add(e.id));
    else notifyBrowser(wlState!.events);
  } catch (e) {
    wlError = `Watchlist-Server nicht erreichbar (${(e as Error).message})`;
  }
  emitWl();
}

export function useWatchlist() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    wlListeners.add(l);
    if (!wlState) wlRequest('GET', '/api/watchlist');
    if (!wlTimer) wlTimer = window.setInterval(() => wlRequest('GET', '/api/watchlist'), 60_000);
    return () => { wlListeners.delete(l); };
  }, []);
  const state = wlState ?? { items: [], alerts: [], events: [], lastCheck: null };
  const save = (next: Pick<WatchlistState, 'items' | 'alerts'>) => wlRequest('PUT', '/api/watchlist', next);
  return {
    ...state,
    loaded: wlState != null,
    error: wlError,
    unseen: state.events.filter((e) => !e.seen).length,
    has: (symbol: string) => state.items.some((i) => i.symbol === symbol),
    add: (item: WatchItem) => save({ items: [...state.items.filter((i) => i.symbol !== item.symbol), item], alerts: state.alerts }),
    remove: (symbol: string) => save({ items: state.items.filter((i) => i.symbol !== symbol), alerts: state.alerts.filter((a) => a.symbol !== symbol) }),
    addAlert: (a: PriceAlert) => save({ items: state.items, alerts: [...state.alerts, a] }),
    updateAlert: (id: string, patch: Partial<PriceAlert>) => save({ items: state.items, alerts: state.alerts.map((a) => (a.id === id ? { ...a, ...patch } : a)) }),
    removeAlert: (id: string) => save({ items: state.items, alerts: state.alerts.filter((a) => a.id !== id) }),
    ack: (ids?: string[]) => wlRequest('POST', '/api/watchlist/ack', { ids: ids ?? null }),
    checkNow: () => wlRequest('POST', '/api/watchlist/check', {}),
  };
}
