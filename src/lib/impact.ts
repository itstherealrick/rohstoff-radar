// Einordnung von Nachrichten: Rohstoff-/Unternehmenszuordnung, Ereignistyp, mögliche Preisrichtung
// und eine aus dem Datenmodell abgeleitete Wirkungskette.
// Liegt eine KI-Einordnung des Servers vor (Claude, auf Basis von Überschrift, Textauszug und
// Artikeltext), wird sie verwendet; sonst greifen die transparenten Schlagwortregeln unten.
// Keine Anlageempfehlung.

import type { NewsItem } from './api';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { COMPANIES } from '../data/companies';
import { industriesForCommodity, companiesForCommodity } from './analysis';

export type NewsCategory =
  | 'Exportkontrolle' | 'Angebotsstörung' | 'Handelspolitik' | 'Industriepolitik'
  | 'Neues Angebot' | 'Nachfrage' | 'Technologie' | 'Preis/Markt' | 'Übernahme/Finanzierung' | 'Allgemein';

const RULES: { cat: NewsCategory; re: RegExp }[] = [
  { cat: 'Exportkontrolle', re: /export (control|ban|curb|restriction|licen[cs])|exportkontroll|exportverbot|exportstopp|exportbeschränk|export quota|exportquote|ausfuhr/i },
  { cat: 'Angebotsstörung', re: /force majeure|höhere gewalt|strike|streik|shut ?down|halt(s|ed)? |suspend|stillleg|accident|unfall|flood|mudslide|landslide|outage|curtail|production cut|förderstopp|disrupt/i },
  { cat: 'Handelspolitik', re: /tariff|zoll|zölle|anti-?dumping|section 232|section 301|sanction|sanktion|trade (deal|war|talks)|handelsstreit|handelsabkommen/i },
  { cat: 'Industriepolitik', re: /stockpile|reserve|subsid|grant|loan|pentagon|department of (war|defense|energy)|price floor|preisuntergrenze|funding|förder(mittel|ung)|government stake|staatsbeteiligung|crma|critical minerals (deal|pact|agreement)|offtake|strategic project/i },
  { cat: 'Neues Angebot', re: /new mine|first (production|shipment|cargo|concentrate)|commission|ramp[- ]up|expan(d|sion)|inbetriebnahme|production start|starts production|feasibility|discover|refinery opens|plant opens|groundbreaking|breaks ground/i },
  { cat: 'Technologie', re: /sodium[- ]ion|natrium-ionen|solid[- ]state|festkörper|rare[- ]earth[- ]free|magnet[- ]free|substitut|recycl|lfp|new chemistry|breakthrough|durchbruch/i },
  { cat: 'Nachfrage', re: /demand|nachfrage|ev sales|absatz|deliveries|auslieferungen|orders|aufträge|consumption|verbrauch/i },
  { cat: 'Übernahme/Finanzierung', re: /acquir|acquisition|merger|takeover|übernahme|fusion|stake in|beteiligung|ipo|raises|kapitalerhöhung|private placement/i },
  { cat: 'Preis/Markt', re: /price|preis|record|rekord|rally|surge|soar|plunge|slump|tumble|crash|ausverkauf|eingebrochen|aktie|stock|shares|kurs|etf/i },
];

const UP = /surge|soar|rally|jump|record high|rekordhoch|climb|rise[sn]?|rising|gain|steig|klettert|anstieg|höhenflug|boom|shortage|knapp|deficit|defizit|tight/i;
const RELIEF = /eas(e|es|ed|ing)\b|lift|exempt|pause|truce|waffenstillstand|lockerung|lockert|aufgehoben|ausgesetzt|senkt|deal reached|einigung/i;
const EQUITY = /aktie|stock|shares|etf|kursziel|anleger|investor|dividend|börse/i;
const DOWN = /plunge|slump|tumble|fall|falls|fell|drop|decline|crash|sink|sinkt|fällt|einbruch|eingebrochen|ausverkauf|minus|glut|surplus|überangebot|überschuss|weak/i;

export interface NewsAnalysis {
  /** Herkunft der Einordnung */
  method: 'KI' | 'Regeln';
  summary?: string;
  reasoning?: string;
  confidence?: 'hoch' | 'mittel' | 'niedrig';
  basis?: string;
  commodities: string[];
  companies: string[];
  category: NewsCategory;
  direction: 1 | -1 | 0; // erwartete Preisrichtung für den/die Rohstoff(e)
  explanation: string;
  chain: string[];
  relevance: number; // 0–3
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const commodityMatchers = COMMODITIES.map((c) => ({ id: c.id, re: new RegExp(`(^|[^a-zäöü])(${c.keywords.map(escapeRe).join('|')})`, 'i') }));
const companyMatchers = COMPANIES.map((co) => ({
  id: co.id,
  re: new RegExp(`\\b(${[co.name, ...(co.aliases ?? [])].map((a) => escapeRe(a.toLowerCase())).join('|')})\\b`, 'i'),
}));

const CATEGORY_SET = new Set<NewsCategory>(['Exportkontrolle', 'Angebotsstörung', 'Handelspolitik', 'Industriepolitik', 'Neues Angebot', 'Nachfrage', 'Technologie', 'Preis/Markt', 'Übernahme/Finanzierung', 'Allgemein']);
const cache = new WeakMap<NewsItem, NewsAnalysis>();

export function analyzeNews(item: NewsItem): NewsAnalysis {
  const hit = cache.get(item);
  if (hit) return hit;
  const a = item.ai ? fromAi(item) : analyzeByRules(item);
  cache.set(item, a);
  return a;
}

function fromAi(item: NewsItem): NewsAnalysis {
  const ai = item.ai!;
  const category = CATEGORY_SET.has(ai.category as NewsCategory) ? (ai.category as NewsCategory) : 'Allgemein';
  const ids = ai.commodities.filter((id) => COMMODITY_BY_ID[id]);
  const base = buildChain(ids, category, ai.direction, item.title);
  const relevance = Math.min(3, (ids.length ? 1 : 0) + (category !== 'Allgemein' && category !== 'Preis/Markt' ? 1 : 0) + (ai.companies.length ? 1 : 0));
  return {
    method: 'KI', summary: ai.summary, reasoning: ai.reasoning, confidence: ai.confidence, basis: ai.basis,
    commodities: ids, companies: ai.companies, category, direction: ai.direction,
    explanation: base.explanation, chain: base.chain, relevance,
  };
}

function analyzeByRules(item: NewsItem): NewsAnalysis {
  // Überschrift plus – falls vorhanden – Textauszug des Feeds
  const text = item.snippet ? `${item.title} ${item.snippet}` : item.title;
  const commodities = new Set<string>();
  for (const m of commodityMatchers) if (m.re.test(text)) commodities.add(m.id);
  if (!commodities.size) item.topicCommodities.forEach((c) => commodities.add(c));
  const companies = companyMatchers.filter((m) => m.re.test(text)).map((m) => m.id);
  for (const coId of companies) {
    if (commodities.size) break;
    COMPANIES.find((c) => c.id === coId)?.exposures.forEach((e) => commodities.add(e.commodityId));
  }

  const category = RULES.find((r) => r.re.test(text))?.cat ?? 'Allgemein';
  let direction: 1 | -1 | 0 = 0;
  switch (category) {
    case 'Exportkontrolle':
    case 'Angebotsstörung':
      direction = /lift|ease|lockert|aufgehoben|aussetz|suspend(s|ed)? (the )?(ban|control)|pause|resum|wieder aufgenommen/i.test(text) ? -1 : 1;
      break;
    case 'Neues Angebot':
    case 'Technologie':
      direction = -1;
      break;
    case 'Handelspolitik':
      direction = RELIEF.test(text) ? 0 : 1;
      break;
    case 'Preis/Markt':
      // Kursbewegungen von Aktien/ETFs sind kein direktes Signal für den Rohstoffpreis
      direction = EQUITY.test(text) ? 0 : UP.test(text) && !DOWN.test(text) ? 1 : DOWN.test(text) && !UP.test(text) ? -1 : 0;
      break;
    case 'Nachfrage':
      direction = UP.test(text) && !DOWN.test(text) ? 1 : DOWN.test(text) && !UP.test(text) ? -1 : 0;
      break;
    default:
      direction = 0;
  }

  const ids = [...commodities];
  const { explanation, chain } = buildChain(ids, category, direction, text);
  const relevance = Math.min(3, (ids.length ? 1 : 0) + (category !== 'Allgemein' && category !== 'Preis/Markt' ? 1 : 0) + (companies.length ? 1 : 0)) as number;
  return { method: 'Regeln', commodities: ids, companies, category, direction, explanation, chain, relevance };
}

function buildChain(ids: string[], category: NewsCategory, direction: 1 | -1 | 0, text: string): { explanation: string; chain: string[] } {
  const names = ids.map((id) => COMMODITY_BY_ID[id]?.name).filter(Boolean);
  const chain: string[] = [];
  let explanation = '';
  const first = ids[0];
  if (first) {
    const c = COMMODITY_BY_ID[first];
    const inds = industriesForCommodity(first).filter((x) => x.intensity >= 2).slice(0, 3).map((x) => x.industry.name);
    const producers = companiesForCommodity(first).filter((x) => x.side === 'Angebot').slice(0, 3).map((x) => x.company.name);
    const consumers = companiesForCommodity(first).filter((x) => x.side === 'Nachfrage').slice(0, 3).map((x) => x.company.name);
    const dirText = direction === 1 ? 'Preisdruck ↑' : direction === -1 ? 'Preisdruck ↓' : 'Preiswirkung unklar';
    const mech: Record<NewsCategory, string> = {
      Exportkontrolle: direction === 1
        ? 'Exportbeschränkung verknappt das verfügbare Angebot außerhalb des Förderlands'
        : 'Lockerung/Aussetzung von Beschränkungen erhöht das verfügbare Angebot',
      Angebotsstörung: direction === 1 ? 'Produktionsausfall reduziert kurzfristig das Angebot' : 'Wiederaufnahme der Produktion entlastet das Angebot',
      Handelspolitik: direction === 0
        ? 'Handelspolitische Entspannung: regionale Preisprämien und Vorzieheffekte können sich zurückbilden'
        : 'Zölle/Sanktionen verteuern Importe und können regionale Preisprämien erzeugen',
      Industriepolitik: 'Staatliche Förderung/Lagerhaltung stärkt mittelfristig Angebot außerhalb Chinas und stützt Produzenten',
      'Neues Angebot': 'Zusätzliche Kapazität erhöht mittelfristig das Angebot',
      Nachfrage: 'Signal zur Nachfrageentwicklung in Abnehmerindustrien',
      Technologie: 'Technologiewandel/Substitution/Recycling verändert den Rohstoffbedarf je Einheit',
      'Preis/Markt': EQUITY.test(text)
        ? 'Kursbewegung von Rohstoffaktien/ETFs – Stimmungssignal, kein direkter Rohstoffpreis'
        : 'Preisbewegung als Reaktion auf Angebot, Nachfrage oder Stimmung',
      'Übernahme/Finanzierung': 'Kapitalfluss/Konsolidierung verändert Eigentum und Investitionsfähigkeit',
      Allgemein: 'Allgemeine Meldung mit Bezug zum Rohstoff',
    };
    chain.push(`${category}: ${mech[category]}`);
    chain.push(`${c.name}: ${dirText}`);
    if (inds.length) chain.push(`Betroffene Industrien: ${inds.join(', ')}`);
    if (direction !== 0 && (producers.length || consumers.length)) {
      if (direction === 1) {
        if (producers.length) chain.push(`Potenziell begünstigt: ${producers.join(', ')}`);
        if (consumers.length) chain.push(`Potenziell belastet: ${consumers.join(', ')}`);
      } else {
        if (consumers.length) chain.push(`Potenziell entlastet: ${consumers.join(', ')}`);
        if (producers.length) chain.push(`Potenziell unter Druck: ${producers.join(', ')}`);
      }
    }
    explanation = `${category} · ${names.join(', ')} · ${dirText}`;
  } else {
    explanation = 'Allgemeine Meldung zu kritischen Rohstoffen ohne eindeutige Rohstoffzuordnung.';
  }

  return { explanation, chain };
}
