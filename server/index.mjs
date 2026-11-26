// Rohstoff-Radar API-Server
// - /api/news            aggregierte Nachrichten (Google- und Bing-News-RSS), periodisch aktualisiert, mit "firstSeen"
// - /api/quotes          Kurs-/Preisdaten (Yahoo Finance, Eastmoney, Händler-Referenzpreise) mit Cache
// - /api/ai/briefing     KI-Lagebild der Nachrichten (nur mit Claude-Zugangsdaten)
// - /api/watchlist       eigene Watchlist mit Preisalarmen (GET, PUT), /api/watchlist/ack (POST)
// - /api/status          Zeitpunkte der letzten Aktualisierung, Fehler
// Node >= 18 (globales fetch). Einzige Abhängigkeit: @anthropic-ai/sdk für die KI-Einordnung.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { refreshNews, getNews, getNewsStatus } from './news.mjs';
import { getQuotes, getQuoteStatus } from './quotes.mjs';
import { analyzePending, getAiStatus, getBriefing } from './ai.mjs';
import { ackEvents, checkAlerts, getWatchlist, getWatchlistStatus, saveWatchlist } from './watchlist.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 8787);
const NEWS_INTERVAL_MIN = Number(process.env.NEWS_INTERVAL_MIN || 15);
const ALERT_INTERVAL_MIN = Number(process.env.ALERT_INTERVAL_MIN || 10);
const SERVE_DIST = process.argv.includes('--serve-dist');
const DIST = path.join(ROOT, 'dist');

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

/** Liest einen JSON-Rumpf (max. 200 kB). Verlangt Content-Type application/json – das verhindert
 *  Schreibzugriffe fremder Webseiten per einfachem Formular-Request. */
function readJson(req) {
  return new Promise((resolve, reject) => {
    if (!(req.headers['content-type'] || '').includes('application/json')) {
      return reject(Object.assign(new Error('Content-Type application/json erwartet'), { status: 415 }));
    }
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 200_000) { reject(Object.assign(new Error('Anfrage zu groß'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('ungültiges JSON'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.normalize(path.join(DIST, urlPath));
  if (!file.startsWith(DIST)) return sendJson(res, 403, { error: 'forbidden' });
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  if (!fs.existsSync(file)) return sendJson(res, 404, { error: 'dist fehlt – bitte zuerst "npm run build" ausführen' });
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

async function refreshAll() {
  await refreshNews();
  // KI-Einordnung läuft im Hintergrund; die Meldungen sind sofort (regelbasiert) nutzbar
  analyzePending().catch((e) => console.error('[ki]', e));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/api/news') {
      if (url.searchParams.get('refresh') === '1') await refreshAll();
      return sendJson(res, 200, getNews({
        commodity: url.searchParams.get('commodity') || undefined,
        days: Number(url.searchParams.get('days') || 21),
      }));
    }
    if (url.pathname === '/api/quotes') {
      const symbols = (url.searchParams.get('symbols') || '')
        .split(',').map((s) => s.trim()).filter(Boolean).slice(0, 120);
      const range = url.searchParams.get('range') || '1y';
      return sendJson(res, 200, await getQuotes(symbols, range));
    }
    if (url.pathname === '/api/ai/briefing') {
      return sendJson(res, 200, { ...(await getBriefing({ refresh: url.searchParams.get('refresh') === '1' })), status: getAiStatus() });
    }
    if (url.pathname === '/api/watchlist') {
      if (req.method === 'PUT') {
        const saved = saveWatchlist(await readJson(req));
        checkAlerts();
        return sendJson(res, 200, saved);
      }
      if (req.method === 'GET') return sendJson(res, 200, getWatchlist());
      return sendJson(res, 405, { error: 'Methode nicht erlaubt' });
    }
    if (url.pathname === '/api/watchlist/ack' && req.method === 'POST') {
      const body = await readJson(req);
      return sendJson(res, 200, ackEvents(body.ids));
    }
    if (url.pathname === '/api/watchlist/check' && req.method === 'POST') {
      await readJson(req);
      await checkAlerts();
      return sendJson(res, 200, getWatchlist());
    }
    if (url.pathname === '/api/status') {
      return sendJson(res, 200, {
        news: getNewsStatus(), quotes: getQuoteStatus(), ai: getAiStatus(), watchlist: getWatchlistStatus(),
        newsIntervalMin: NEWS_INTERVAL_MIN, alertIntervalMin: ALERT_INTERVAL_MIN,
      });
    }
    if (url.pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'unbekannter Endpunkt' });
    if (SERVE_DIST) return serveStatic(req, res);
    return sendJson(res, 404, { error: 'Frontend läuft im Dev-Modus über Vite (npm run dev)' });
  } catch (err) {
    const status = Number(err?.status) || 500;
    if (status >= 500) console.error('[api]', err);
    return sendJson(res, status, { error: String(err?.message || err) });
  }
});

server.listen(PORT, () => {
  console.log(`[api] Rohstoff-Radar API auf http://localhost:${PORT}${SERVE_DIST ? ' (inkl. Frontend aus dist/)' : ''}`);
  const ai = getAiStatus();
  console.log(ai.configured
    ? `[ki] KI-Einordnung aktiv (Modell ${ai.model})`
    : '[ki] KI-Einordnung aus – ANTHROPIC_API_KEY setzen, um sie zu aktivieren (bis dahin regelbasiert)');
  refreshAll().catch((e) => console.error('[news] Erstabruf fehlgeschlagen', e));
  setInterval(() => refreshAll().catch((e) => console.error('[news]', e)), NEWS_INTERVAL_MIN * 60_000);
  checkAlerts();
  setInterval(() => checkAlerts(), ALERT_INTERVAL_MIN * 60_000);
});
