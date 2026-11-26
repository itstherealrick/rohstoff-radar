// Kurs- und Preisdaten aus frei zugänglichen Quellen (ohne Schlüssel, ohne Kosten). Das Symbol bestimmt den Anbieter:
//   "HG=F", "ALB" …      Yahoo Finance (Futures, ETFs, Aktien; verzögert)
//   "EM:225.lcm" …       Eastmoney (Börsen-Tagesdaten chinesischer Terminbörsen und der LME)
//   "SMI:gallium" …      Strategic Metals Invest (Händler-Referenzpreise, siehe spot.mjs)

import { UA } from './paths.mjs';
import { getSpotQuote } from './spot.mjs';

export const RANGES = { '1mo': '1d', '6mo': '1d', '1y': '1d', '5y': '1wk', '10y': '1mo' };
const RANGE_DAYS = { '1mo': 31, '6mo': 183, '1y': 366, '5y': 1827, '10y': 3653 };

function pct(a, b) {
  return a != null && b ? ((a - b) / b) * 100 : null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- Yahoo Finance

async function fetchYahooJson(symbol, range, interval) {
  let lastErr;
  // query1 und query2 sind gleichwertige Spiegel; bei Drosselung (429) kurz warten und wechseln
  for (const [i, host] of ['query1', 'query2', 'query1'].entries()) {
    try {
      const url = `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=${interval}`;
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(15_000) });
      if (res.status === 404) {
        const j = await res.json().catch(() => null);
        throw Object.assign(new Error(j?.chart?.error?.description || 'Kürzel nicht gefunden'), { final: true });
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (err.final) break;
      await sleep(1000 * (i + 1));
    }
  }
  throw lastErr;
}

async function fetchYahoo(symbol, range) {
  const interval = RANGES[range] || '1d';
  const json = await fetchYahooJson(symbol, range, interval);
  const r = json?.chart?.result?.[0];
  if (!r) throw new Error(json?.chart?.error?.description || 'keine Daten');
  const m = r.meta || {};
  const ts = r.timestamp || [];
  const closes = r.indicators?.quote?.[0]?.close || [];
  const series = [];
  for (let i = 0; i < ts.length; i++) {
    if (closes[i] != null) series.push([ts[i] * 1000, Number(closes[i].toFixed(4))]);
  }
  const last = m.regularMarketPrice ?? series.at(-1)?.[1] ?? null;
  const first = series[0]?.[1] ?? null;
  const prevClose = m.chartPreviousClose ?? m.previousClose ?? null;
  const findAgo = (days) => {
    const t = Date.now() - days * 86_400_000;
    const p = series.find(([x]) => x >= t);
    return p ? p[1] : null;
  };
  // Wenig gehandelte Futures (z. B. Lithiumhydroxid, Kobalt, Uran an der CME) liefern nur den letzten
  // Abrechnungspreis ohne Verlauf – dann gibt es keine belastbare Veränderungsrate.
  const thin = series.length < 2;
  return {
    symbol,
    name: m.longName || m.shortName || symbol,
    currency: m.currency || null,
    exchange: m.fullExchangeName || m.exchangeName || null,
    instrumentType: m.instrumentType || null,
    price: last,
    asOf: m.regularMarketTime ? new Date(m.regularMarketTime * 1000).toISOString() : null,
    changePct1d: thin ? null : m.regularMarketChangePercent ?? pct(last, prevClose),
    perf1m: thin ? null : pct(last, findAgo(30)),
    perfRange: thin ? null : pct(last, first),
    high52: m.fiftyTwoWeekHigh ?? null,
    low52: m.fiftyTwoWeekLow ?? null,
    range,
    series,
    prevClose,
    source: 'Yahoo Finance',
    note: thin ? 'Nur letzter Abrechnungspreis verfügbar (wenig gehandelter Kontrakt)' : undefined,
  };
}

// ---------------------------------------------------------------- Eastmoney (Terminbörsen)

/** Bekannte Kontrakte: secid -> Beschriftung. Unbekannte secids funktionieren ebenfalls (Name von der Quelle). */
const EM_META = {
  '225.lcm': { name: 'Lithiumcarbonat-Future, Hauptkontrakt', exchange: 'Guangzhou Futures Exchange (GFEX)', currency: 'CNY', unit: 'CNY/t' },
  '113.nim': { name: 'Nickel-Future, Hauptkontrakt', exchange: 'Shanghai Futures Exchange (SHFE)', currency: 'CNY', unit: 'CNY/t' },
  '113.cum': { name: 'Kupfer-Future, Hauptkontrakt', exchange: 'Shanghai Futures Exchange (SHFE)', currency: 'CNY', unit: 'CNY/t' },
  '113.agm': { name: 'Silber-Future, Hauptkontrakt', exchange: 'Shanghai Futures Exchange (SHFE)', currency: 'CNY', unit: 'CNY/kg' },
  '115.SMM': { name: 'Mangan-Silizium-Future (Silicomangan), Hauptkontrakt', exchange: 'Zhengzhou Commodity Exchange (CZCE)', currency: 'CNY', unit: 'CNY/t' },
  '109.LNKT': { name: 'LME Nickel, 3 Monate', exchange: 'London Metal Exchange (LME)', currency: 'USD', unit: 'USD/t' },
  '109.LCPT': { name: 'LME Kupfer, 3 Monate', exchange: 'London Metal Exchange (LME)', currency: 'USD', unit: 'USD/t' },
};
// Zeitraum -> [klt (101 Tag, 102 Woche, 103 Monat), Anzahl Kerzen]
const EM_RANGE = { '1mo': [101, 24], '6mo': [101, 130], '1y': [101, 260], '5y': [102, 262], '10y': [103, 121] };

async function fetchEastmoney(symbol, range) {
  const secid = symbol.slice(3);
  if (!/^\d{1,4}\.[A-Za-z0-9]{1,12}$/.test(secid)) throw new Error('ungültiges Eastmoney-Symbol');
  const [klt, lmt] = EM_RANGE[range] || EM_RANGE['1y'];
  const url = `https://push2his.eastmoney.com/api/qt/stock/kline/get?secid=${secid}&fields1=f1,f2,f3&fields2=f51,f52,f53,f54,f55&klt=${klt}&fqt=0&end=20500101&lmt=${lmt}`;
  let json;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Referer: 'https://quote.eastmoney.com/' }, signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      json = await res.json();
      break;
    } catch (err) {
      if (attempt >= 3) throw err;
      await sleep(1500 * attempt);
    }
  }
  const d = json?.data;
  if (!d?.klines?.length) throw new Error('keine Daten');
  // Zeile: Datum, Eröffnung, Schluss, Hoch, Tief
  const rows = d.klines.map((l) => l.split(',')).map(([date, , close, high, low]) => ({
    t: Date.parse(`${date}T08:00:00Z`), close: Number(close), high: Number(high), low: Number(low),
  })).filter((r) => Number.isFinite(r.close) && r.close > 0);
  if (!rows.length) throw new Error('keine Daten');
  const series = rows.map((r) => [r.t, r.close]);
  const last = rows.at(-1);
  const prev = rows.at(-2);
  const meta = EM_META[secid] || { name: d.name || secid, exchange: 'Eastmoney', currency: null, unit: null };
  const yearAgo = last.t - 366 * 86_400_000;
  const lastYear = rows.filter((r) => r.t >= yearAgo);
  const coversYear = rows[0].t <= yearAgo + 12 * 86_400_000;
  const findAgo = (days) => rows.find((r) => r.t >= last.t - days * 86_400_000)?.close ?? null;
  return {
    symbol,
    name: meta.name,
    currency: meta.currency,
    unit: meta.unit,
    exchange: meta.exchange,
    instrumentType: 'FUTURE',
    price: last.close,
    asOf: new Date(last.t).toISOString(),
    changePct1d: prev ? pct(last.close, prev.close) : null,
    perf1m: pct(last.close, findAgo(30)),
    perfRange: pct(last.close, rows[0].close),
    high52: coversYear ? Math.max(...lastYear.map((r) => r.high)) : null,
    low52: coversYear ? Math.min(...lastYear.map((r) => r.low)) : null,
    range,
    series,
    prevClose: prev?.close ?? null,
    source: 'Eastmoney (Börsen-Tagesdaten)',
  };
}

// ---------------------------------------------------------------- Öffentliche Funktionen

export function fetchQuote(symbol, range) {
  if (symbol.startsWith('EM:')) return fetchEastmoney(symbol, range);
  if (symbol.startsWith('SMI:')) return getSpotQuote(symbol, range);
  return fetchYahoo(symbol, range);
}

/** Leitet aus einem längeren Tagesverlauf (1y) einen kürzeren Zeitraum (1mo, 6mo) ab. */
export function deriveRange(q, range) {
  if (!q || q.error || !q.series?.length) return { ...q, range };
  const end = q.series.at(-1)[0];
  const series = q.series.filter(([t]) => t >= end - RANGE_DAYS[range] * 86_400_000);
  const thin = series.length < 2;
  return {
    ...q,
    range,
    series,
    perfRange: thin ? null : pct(q.price, series[0][1]),
  };
}

/** Lädt viele Symbole mit begrenzter Parallelität. Fehler werden je Symbol zurückgegeben. */
export async function fetchMany(symbols, range, concurrency = 4) {
  const out = {};
  const errors = [];
  const queue = [...new Set(symbols)];
  const worker = async () => {
    while (queue.length) {
      const s = queue.shift();
      try {
        out[s] = await fetchQuote(s, range);
      } catch (err) {
        const error = String(err?.message || err);
        errors.push({ symbol: s, error });
        out[s] = { symbol: s, error };
      }
      // Yahoo nicht zu schnell hintereinander anfragen
      if (!s.startsWith('SMI:')) await sleep(150);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  return { quotes: out, errors };
}
