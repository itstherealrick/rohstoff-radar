// Nachrichten-Aggregation je Thema (shared/newsTopics.json) aus zwei RSS-Suchfeeds:
//   - Google News: breite Abdeckung, liefert aber nur Überschriften.
//   - Bing News:   liefert zusätzlich einen Textauszug und die direkte Artikeladresse.
// Gleiche Meldungen aus beiden Feeds werden über den normalisierten Titel zusammengeführt.
// Jede Meldung erhält "firstSeen" (Zeitpunkt, zu dem der Server sie zuerst gesehen hat),
// damit das Frontend neue Meldungen markieren kann. Der Cache wird auf Platte gespeichert.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOPICS_FILE = path.resolve(__dirname, '../shared/newsTopics.json');
const CACHE_DIR = path.resolve(__dirname, '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'news.json');
const MAX_AGE_DAYS = 30;
const FEED_WINDOW_DAYS = 14;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) RohstoffRadar/0.2';

let store = { items: {}, lastRefresh: null, topicStatus: {} };
try {
  store = { ...store, ...JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')) };
} catch { /* noch kein Cache */ }

let refreshing = null;

function loadTopics() {
  return JSON.parse(fs.readFileSync(TOPICS_FILE, 'utf8')).topics;
}

function decodeEntities(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

function stripTags(s = '') {
  return decodeEntities(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`));
  return m ? m[1] : '';
}

function isoDate(s) {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function parseGoogle(xml) {
  const items = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const rawTitle = stripTags(tag(b, 'title'));
    const sourceName = stripTags(tag(b, 'source'));
    const sourceUrl = (b.match(/<source url="([^"]+)"/) || [])[1] || null;
    // Google News hängt " - Quelle" an den Titel an
    const title = sourceName && rawTitle.endsWith(` - ${sourceName}`)
      ? rawTitle.slice(0, -(sourceName.length + 3)) : rawTitle;
    const published = isoDate(tag(b, 'pubDate'));
    if (!title || !published) continue;
    items.push({ title, link: decodeEntities(tag(b, 'link')).trim(), published, source: sourceName || null, sourceUrl, feed: 'google' });
  }
  return items;
}

function parseBing(xml) {
  const items = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const b = m[1];
    const title = stripTags(tag(b, 'title'));
    const published = isoDate(tag(b, 'pubDate'));
    if (!title || !published) continue;
    const link = decodeEntities(tag(b, 'link')).trim();
    // Bing verpackt die Artikeladresse im Parameter "url" eines Weiterleitungslinks
    let url = null;
    try {
      const u = new URL(link).searchParams.get('url');
      if (u && /^https?:\/\//.test(u)) url = u;
    } catch { /* kein gültiger Link */ }
    const snippet = stripTags(tag(b, 'description')).slice(0, 600) || null;
    const source = stripTags(tag(b, 'News:Source')) || null;
    let sourceUrl = null;
    try { if (url) sourceUrl = new URL(url).origin; } catch { /* ignorieren */ }
    items.push({ title, link: url || link, url, snippet, published, source, sourceUrl, feed: 'bing' });
  }
  return items;
}

function googleUrl(topic) {
  const lang = topic.lang === 'de' ? 'hl=de&gl=DE&ceid=DE:de' : 'hl=en-US&gl=US&ceid=US:en';
  return `https://news.google.com/rss/search?q=${encodeURIComponent(`${topic.q} when:${FEED_WINDOW_DAYS}d`)}&${lang}`;
}

function bingUrl(topic) {
  const lang = topic.lang === 'de' ? 'setlang=de&cc=DE' : 'setlang=en&cc=US';
  return `https://www.bing.com/news/search?q=${encodeURIComponent(topic.q)}&format=rss&qft=sortbydate%3d%221%22&${lang}`;
}

function normTitle(t) {
  return t.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim();
}

async function fetchFeed(url, parse, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(25_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return parse(await res.text()).slice(0, 40);
  } catch (err) {
    if (attempt >= 3) throw err;
    await new Promise((r) => setTimeout(r, 1500 * attempt));
    return fetchFeed(url, parse, attempt + 1);
  }
}

function persist() {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify(store));
  } catch (e) { console.error('[news] Cache konnte nicht gespeichert werden', e); }
}

export async function refreshNews() {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const topics = loadTopics();
    const now = new Date().toISOString();
    const windowStart = Date.now() - FEED_WINDOW_DAYS * 86_400_000;
    const byTitle = new Map(Object.values(store.items).map((it) => [normTitle(it.title), it]));
    let added = 0;
    for (const topic of topics) {
      const status = { ok: true, at: now, count: 0, feeds: {} };
      const feeds = [['google', googleUrl(topic), parseGoogle], ['bing', bingUrl(topic), parseBing]];
      for (const [feed, url, parse] of feeds) {
        try {
          const items = (await fetchFeed(url, parse)).filter((it) => new Date(it.published).getTime() >= windowStart);
          status.feeds[feed] = items.length;
          status.count += items.length;
          for (const it of items) {
            const key = normTitle(it.title);
            if (!key) continue;
            const existing = byTitle.get(key);
            if (existing) {
              if (!existing.topics.includes(topic.id)) existing.topics.push(topic.id);
              if (topic.commodity && !existing.topicCommodities.includes(topic.commodity)) existing.topicCommodities.push(topic.commodity);
              // Textauszug und direkte Adresse nachtragen, falls die Meldung bisher nur aus Google kam
              if (it.snippet && !existing.snippet) existing.snippet = it.snippet;
              if (it.url && !existing.url) { existing.url = it.url; existing.link = it.url; }
              continue;
            }
            const id = crypto.createHash('sha1').update(key).digest('hex').slice(0, 12);
            const { feed: _feed, ...rest } = it;
            const entry = {
              id, ...rest, lang: topic.lang, firstSeen: now,
              topics: [topic.id], topicCommodities: topic.commodity ? [topic.commodity] : [],
            };
            store.items[id] = entry;
            byTitle.set(key, entry);
            added++;
          }
        } catch (err) {
          status.feeds[feed] = `Fehler: ${String(err?.message || err)}`;
        }
      }
      // Ein Thema gilt als fehlgeschlagen, wenn kein Feed geantwortet hat
      const failed = Object.values(status.feeds).every((v) => typeof v === 'string');
      store.topicStatus[topic.id] = failed
        ? { ok: false, at: now, error: Object.entries(status.feeds).map(([k, v]) => `${k}: ${v}`).join('; ') }
        : status;
    }
    // Themen entfernen, die es nicht mehr gibt
    const ids = new Set(topics.map((t) => t.id));
    for (const k of Object.keys(store.topicStatus)) if (!ids.has(k)) delete store.topicStatus[k];
    // alte Meldungen entfernen
    const cutoff = Date.now() - MAX_AGE_DAYS * 86_400_000;
    for (const [id, it] of Object.entries(store.items)) {
      if (new Date(it.published).getTime() < cutoff) delete store.items[id];
    }
    store.lastRefresh = now;
    persist();
    console.log(`[news] aktualisiert: ${added} neu, ${Object.keys(store.items).length} gesamt`);
  })().finally(() => { refreshing = null; });
  return refreshing;
}

/** Für die KI-Einordnung: direkter Zugriff auf die gespeicherten Meldungen (werden dort um "ai" ergänzt). */
export function newsItems() {
  return Object.values(store.items);
}
export function saveNews() {
  persist();
}

export function getNews({ commodity, days = 21 } = {}) {
  const cutoff = Date.now() - days * 86_400_000;
  let items = Object.values(store.items).filter((it) => new Date(it.published).getTime() >= cutoff);
  if (commodity) items = items.filter((it) => it.topicCommodities.includes(commodity) || it.ai?.commodities?.includes(commodity));
  items.sort((a, b) => new Date(b.published) - new Date(a.published));
  return {
    lastRefresh: store.lastRefresh,
    source: 'Google News RSS und Bing News RSS (Suchanfragen siehe shared/newsTopics.json)',
    // Der abgerufene Artikeltext dient nur der KI-Einordnung und wird nicht ausgeliefert
    items: items.map(({ articleText: _t, articleTried: _a, ...it }) => it),
  };
}

export function getNewsStatus() {
  const items = Object.values(store.items);
  return {
    lastRefresh: store.lastRefresh,
    total: items.length,
    withSnippet: items.filter((it) => it.snippet).length,
    topics: store.topicStatus,
  };
}
