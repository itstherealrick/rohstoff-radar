// Nachrichten-Aggregation je Thema (shared/newsTopics.json) aus zwei RSS-Suchfeeds:
//   - Google News: breite Abdeckung, liefert aber nur Überschriften.
//   - Bing News:   liefert zusätzlich einen Textauszug und die direkte Artikeladresse.
// Gleiche Meldungen aus beiden Feeds werden über den normalisierten Titel zusammengeführt.
// Jede Meldung erhält "firstSeen" (Zeitpunkt des ersten Abrufs), damit das Frontend neue
// Meldungen markieren kann. Ergebnis und Zustand liegen in DATA_DIR/news.json.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, UA, readJson, writeJson } from './paths.mjs';

const TOPICS_FILE = path.join(ROOT, 'shared', 'newsTopics.json');
const FILE = 'news.json';
const MAX_AGE_DAYS = 30;
const FEED_WINDOW_DAYS = 14;

function loadStore() {
  const raw = readJson(FILE, null);
  if (!raw) return { items: {}, lastRefresh: null, topicStatus: {} };
  // Datei enthält die Meldungen als Liste; der Abruf arbeitet mit einer Zuordnung id -> Meldung.
  const list = Array.isArray(raw.items) ? raw.items : Object.values(raw.items || {});
  return {
    items: Object.fromEntries(list.map(({ articleText: _t, articleTried: _a, ai: _ai, ...it }) => [it.id, it])),
    lastRefresh: raw.lastRefresh ?? null,
    topicStatus: raw.topicStatus ?? {},
  };
}

const store = loadStore();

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
  const items = Object.values(store.items).sort((a, b) => new Date(b.published) - new Date(a.published));
  writeJson(FILE, {
    lastRefresh: store.lastRefresh,
    source: 'Google News RSS und Bing News RSS (Suchanfragen siehe shared/newsTopics.json)',
    topicStatus: store.topicStatus,
    items,
  });
}

/** Ruft alle Themen ab (je Thema Google und Bing parallel, Themen zu viert parallel). */
export async function refreshNews() {
  const topics = loadTopics();
  const now = new Date().toISOString();
  const windowStart = Date.now() - FEED_WINDOW_DAYS * 86_400_000;
  const byTitle = new Map(Object.values(store.items).map((it) => [normTitle(it.title), it]));
  let added = 0;

  const merge = (topic, items) => {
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
  };

  const fetchTopic = async (topic) => {
    const feeds = [['google', googleUrl(topic), parseGoogle], ['bing', bingUrl(topic), parseBing]];
    const results = await Promise.all(feeds.map(async ([feed, url, parse]) => {
      try {
        const items = (await fetchFeed(url, parse)).filter((it) => new Date(it.published).getTime() >= windowStart);
        return [feed, items];
      } catch (err) {
        return [feed, `Fehler: ${String(err?.message || err)}`];
      }
    }));
    const status = { ok: true, at: now, count: 0, feeds: {} };
    for (const [feed, r] of results) {
      if (typeof r === 'string') { status.feeds[feed] = r; continue; }
      status.feeds[feed] = r.length;
      status.count += r.length;
      merge(topic, r);
    }
    // Ein Thema gilt als fehlgeschlagen, wenn kein Feed geantwortet hat
    const failed = Object.values(status.feeds).every((v) => typeof v === 'string');
    store.topicStatus[topic.id] = failed
      ? { ok: false, at: now, error: Object.entries(status.feeds).map(([k, v]) => `${k}: ${v}`).join('; ') }
      : status;
  };

  const queue = [...topics];
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await fetchTopic(queue.shift()); }));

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
  const failedTopics = Object.values(store.topicStatus).filter((s) => !s.ok).length;
  console.log(`[news] ${added} neu, ${Object.keys(store.items).length} gesamt, ${failedTopics} Thema/Themen ohne Antwort`);
  return { added, failedTopics };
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
