// Lagebild der Woche – ohne KI aus den eingeordneten Meldungen berechnet:
// Nachrichtenvolumen je Rohstoff (und Veränderung zur Vorwoche), überwiegende Preiswirkung,
// häufigste Themen und die relevantesten Meldungen. Die Texte sind Vorlagen mit diesen Zahlen.

import type { NewsItem } from './api';
import { analyzeNews, type NewsAnalysis, type NewsCategory } from './impact';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';

export interface BriefingCommodity {
  id: string;
  count: number;
  prevCount: number;
  up: number;
  down: number;
  flat: number;
  direction: 1 | -1 | 0;
  topCategories: { category: NewsCategory; n: number }[];
  keyItems: NewsItem[];
  summary: string;
}

export interface Briefing {
  generatedAt: string;
  itemCount: number;
  overall: string;
  commodities: BriefingCommodity[];
}

const DAY = 86_400_000;
const CONF_WEIGHT = { hoch: 3, mittel: 2, niedrig: 1 } as const;

function countBy<T extends string>(values: T[]) {
  const m = new Map<T, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].map(([k, n]) => ({ k, n })).sort((a, b) => b.n - a.n);
}

function list(names: string[]) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} und ${names.at(-1)}`;
}

/** Überwiegende Richtung: gewichtet nach Sicherheit, erst ab klarem Übergewicht */
function netDirection(entries: NewsAnalysis[]): 1 | -1 | 0 {
  let up = 0, down = 0;
  for (const a of entries) {
    if (a.direction === 1) up += CONF_WEIGHT[a.confidence];
    if (a.direction === -1) down += CONF_WEIGHT[a.confidence];
  }
  if (up + down < 3) return 0;
  if (up >= down * 1.6) return 1;
  if (down >= up * 1.6) return -1;
  return 0;
}

export function buildBriefing(items: NewsItem[], now = Date.now()): Briefing {
  const week = items.filter((it) => now - new Date(it.published).getTime() <= 7 * DAY);
  const prevWeek = items.filter((it) => {
    const age = now - new Date(it.published).getTime();
    return age > 7 * DAY && age <= 14 * DAY;
  });
  const analyzed = week.map((it) => ({ it, a: analyzeNews(it) }));
  // Die Feeds liefern je Abruf nur die neuesten ~40 Meldungen je Thema. Die Vorwoche ist daher erst
  // vollständig erfasst, wenn die Pipeline seit mindestens 14 Tagen läuft – vorher kein Vergleich.
  const firstSeen = Math.min(...items.map((it) => new Date(it.firstSeen).getTime()));
  const comparable = Number.isFinite(firstSeen) && now - firstSeen >= 14 * DAY;
  const comparableFrom = Number.isFinite(firstSeen) ? new Date(firstSeen + 14 * DAY) : null;
  const prevAnalyzed = prevWeek.map((it) => analyzeNews(it));

  const commodities: BriefingCommodity[] = [];
  for (const c of COMMODITIES) {
    const rows = analyzed.filter((x) => x.a.commodities.includes(c.id));
    if (rows.length < 2) continue;
    const prevCount = prevAnalyzed.filter((a) => a.commodities.includes(c.id)).length;
    const up = rows.filter((x) => x.a.direction === 1).length;
    const down = rows.filter((x) => x.a.direction === -1).length;
    const flat = rows.length - up - down;
    const direction = netDirection(rows.map((x) => x.a));
    const cats = countBy(rows.map((x) => x.a.category).filter((k) => k !== 'Allgemein'));
    const topCategories = cats.slice(0, 3).map(({ k, n }) => ({ category: k, n }));
    // Relevanteste Meldungen: Relevanz, Sicherheit, Aktualität; möglichst verschiedene Kategorien
    const ranked = [...rows].sort((x, y) =>
      y.a.relevance - x.a.relevance ||
      CONF_WEIGHT[y.a.confidence] - CONF_WEIGHT[x.a.confidence] ||
      new Date(y.it.published).getTime() - new Date(x.it.published).getTime());
    const keyItems: NewsItem[] = [];
    const usedCats = new Set<string>();
    for (const r of ranked) {
      if (keyItems.length >= 3) break;
      if (usedCats.has(r.a.category) && ranked.length > 3) continue;
      usedCats.add(r.a.category);
      keyItems.push(r.it);
    }
    for (const r of ranked) { if (keyItems.length >= 3) break; if (!keyItems.includes(r.it)) keyItems.push(r.it); }

    const change = comparable && prevCount ? Math.round(((rows.length - prevCount) / prevCount) * 100) : null;
    const volume = change == null
      ? `${rows.length} Meldungen in den letzten 7 Tagen`
      : `${rows.length} Meldungen in den letzten 7 Tagen (${change >= 0 ? '+' : ''}${change} % zur Vorwoche)`;
    const themes = topCategories.length
      ? `, vor allem zu ${list(topCategories.map((t) => `${t.category} (${t.n})`))}`
      : '';
    const dirText = direction === 1
      ? `Überwiegend Signale für Preisdruck nach oben (${up} ↑, ${down} ↓).`
      : direction === -1
        ? `Überwiegend Signale für Preisdruck nach unten (${down} ↓, ${up} ↑).`
        : `Gemischte oder neutrale Lage (${up} ↑, ${down} ↓, ${flat} ohne klare Richtung).`;
    commodities.push({
      id: c.id, count: rows.length, prevCount, up, down, flat, direction, topCategories, keyItems,
      summary: `${volume}${themes}. ${dirText}`,
    });
  }
  commodities.sort((a, b) => b.count - a.count);

  // Gesamtlage
  const relevant = analyzed.filter((x) => x.a.commodities.length);
  const certain = relevant.filter((x) => x.a.confidence !== 'niedrig').length;
  const allCats = countBy(relevant.map((x) => x.a.category).filter((k) => k !== 'Allgemein')).slice(0, 3);
  const focus = commodities.slice(0, 3).map((c) => `${COMMODITY_BY_ID[c.id].name} (${c.count})`);
  const ups = commodities.filter((c) => c.direction === 1).map((c) => COMMODITY_BY_ID[c.id].name);
  const downs = commodities.filter((c) => c.direction === -1).map((c) => COMMODITY_BY_ID[c.id].name);
  const risers = commodities
    .filter((c) => comparable && c.prevCount >= 3 && c.count >= c.prevCount * 1.5)
    .map((c) => COMMODITY_BY_ID[c.id].name);
  const exportNews = relevant.filter((x) => x.a.category === 'Exportkontrolle' && x.a.confidence !== 'niedrig');

  const parts: string[] = [];
  parts.push(`In den letzten 7 Tagen sind ${week.length} Meldungen eingegangen, ${certain} davon mit eindeutiger Einordnung (Sicherheit mittel oder hoch).`);
  if (focus.length) parts.push(`Am stärksten im Fokus: ${list(focus)}.`);
  if (allCats.length) parts.push(`Häufigste Themen: ${list(allCats.map((c) => `${c.k} (${c.n})`))}.`);
  if (ups.length || downs.length) {
    parts.push([
      ups.length ? `Überwiegend Preisdruck nach oben bei ${list(ups)}` : '',
      downs.length ? `${ups.length ? ', nach unten bei ' : 'Überwiegend Preisdruck nach unten bei '}${list(downs)}` : '',
    ].join('') + '.');
  } else {
    parts.push('Bei keinem Rohstoff zeigen die Meldungen eine klar überwiegende Preisrichtung.');
  }
  if (risers.length) parts.push(`Deutlich mehr Meldungen als in der Vorwoche: ${list(risers)}.`);
  if (exportNews.length) parts.push(`${exportNews.length} Meldung${exportNews.length === 1 ? '' : 'en'} zu Exportkontrollen – ein Abgleich mit dem Stand auf der Geopolitik-Seite lohnt sich.`);

  if (!comparable && comparableFrom) parts.push(`Vergleich mit der Vorwoche ab ${comparableFrom.toLocaleDateString('de-DE')} (dann sind zwei volle Wochen erfasst).`);

  return { generatedAt: new Date(now).toISOString(), itemCount: week.length, overall: parts.join(' '), commodities };
}
