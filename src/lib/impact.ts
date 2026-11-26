// Einordnung von Nachrichten ohne KI: Rohstoff-/Unternehmenszuordnung, Ereignistyp, mögliche
// Preisrichtung, Sicherheit und eine aus dem Datenmodell abgeleitete Wirkungskette.
// Grundlage sind gewichtete Schlagwortregeln (Deutsch und Englisch) auf Überschrift und – falls
// vorhanden – Textauszug. Treffer in der Überschrift zählen doppelt. Die erkannten Begriffe werden
// mit ausgegeben, damit jede Einordnung nachvollziehbar bleibt. Kostenlos, ohne externe Dienste.
// Keine Anlageempfehlung.

import type { NewsItem } from './api';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { COMPANIES } from '../data/companies';
import { industriesForCommodity, companiesForCommodity } from './analysis';

export type NewsCategory =
  | 'Exportkontrolle' | 'Angebotsstörung' | 'Handelspolitik' | 'Industriepolitik'
  | 'Neues Angebot' | 'Nachfrage' | 'Technologie' | 'Preis/Markt' | 'Übernahme/Finanzierung' | 'Allgemein';

type Rule = [RegExp, number];

/** Je Kategorie: Muster mit Gewicht. Reihenfolge = Vorrang bei Gleichstand. */
const CATEGORY_RULES: [Exclude<NewsCategory, 'Allgemein'>, Rule[]][] = [
  ['Exportkontrolle', [
    [/\bexport (controls?|bans?|curbs?|restrictions?|licen[cs](e|es|ing)|quotas?|halts?|suspension|permits?)\b/i, 3],
    [/\b(bans?|banned|halts?|halted|restricts?|restricted|restricting|curbs?|curbed) (on )?(the )?(exports?|shipments?|sales abroad)\b/i, 3],
    [/exportkontroll|exportverbot|exportstopp|exportbeschränk|exportquote|exportlizenz|exportgenehmigung|ausfuhrkontroll|ausfuhrverbot|ausfuhrbeschränk|ausfuhrgenehmigung|ausfuhrstopp/i, 3],
    [/\b(mofcom|ministry of commerce|dual[- ]use|entity list)\b|handelsministerium|dual-use/i, 1],
  ]],
  ['Angebotsstörung', [
    [/force majeure|höhere gewalt/i, 3],
    [/\b(shut ?downs?|closures?|halts? (production|operations|mining|output)|suspends? (production|operations|mining|output)|suspended (production|operations|mining|output))\b|stillleg|produktionsstopp|förderstopp|betriebsunterbrechung/i, 3],
    [/\b(strikes?|walkouts?|industrial action)\b|streik/i, 2],
    [/\b(accident|explosion|fire at|floods?|flooding|mudslide|landslide|collapse|earthquake|cyclone|drought)\b|unfall|überschwemmung|erdrutsch|einsturz|erdbeben|dürre/i, 2],
    [/\b(outages?|curtail(s|ed|ment)?|production cuts?|output cuts?|cuts? (output|production)|disrupt(s|ed|ion|ions)?|supply (crunch|squeeze|shock|concerns|fears))\b|ausfall|drosselt|kürzt (die )?(produktion|förderung)|störung|lieferengp|lieferprobleme/i, 2],
    [/\b(shortages?|supply (gaps?|deficits?|shortfalls?)|deficits?|tight (supply|market))\b|knappheit|angebotsdefizit|defizit|engpass|versorgungslücke|angebotslücke/i, 2],
    [/\b(blockades?|protests?|unrest|coup|riots?)\b|blockade|unruhen|putsch/i, 1],
  ]],
  ['Handelspolitik', [
    [/\btariffs?\b|\bzoll\b|zölle|strafzoll|einfuhrzoll/i, 3],
    [/\b(anti-?dumping|countervailing|section 232|section 301)\b|antidumping/i, 3],
    [/\b(sanctions?|embargo)\b|sanktion|embargo/i, 3],
    [/\btrade (deal|war|talks|truce|agreement|tensions|dispute|pact)\b|handelsstreit|handelskrieg|handelsabkommen|handelsgespräch|handelskonflikt/i, 2],
  ]],
  ['Industriepolitik', [
    [/\b(stockpil(e|es|ing)|strategic reserves?|national defen[cs]e stockpile)\b|strategische reserve|staatliche lager|rohstoffreserve/i, 3],
    [/\b(price floor|government stake|equity stake|critical (raw )?materials act|crma|critical minerals? (deal|pact|agreement|framework|list|partnership)|strategic projects?)\b|preisuntergrenze|mindestpreis|staatsbeteiligung|strategische[sn]? projekt|rohstoffstrategie|rohstofffonds|rohstoffpartnerschaft/i, 3],
    [/\b(offtake)\b|abnahmevertrag/i, 2],
    [/\b(pentagon|department of (war|defen[cs]e|energy)|doe|dod|exim|eximbank|dfc|white house|european commission)\b|bundesregierung|eu-kommission|weißes haus/i, 1],
    [/\b(subsid(y|ies|ise|ize)|grants?|loans?|funding)\b|förderung|fördermittel|zuschuss|darlehen|staatskredit/i, 1],
  ]],
  ['Neues Angebot', [
    [/\b(new mine|first (production|shipment|cargo|concentrate|ore|pour|output)|production start|starts production|begins production|commenc(es|ed) production)\b|neue mine|erste (produktion|lieferung|förderung)|nimmt (die )?produktion auf|produktionsstart/i, 3],
    [/\b(commission(s|ed|ing)|ramp[- ]?up|ramping up)\b|inbetriebnahme|in betrieb genommen|hochlauf/i, 3],
    [/\b(expan(d|ds|ded|sion)|capacity (increase|addition|expansion)|new (plant|refinery|smelter|facility))\b|erweiter|kapazitätsausbau|neue (anlage|raffinerie|hütte)/i, 2],
    [/\b(feasibility|discover(y|s|ed)|resource (estimate|upgrade)|drill(ing)? results|high[- ]grade)\b|machbarkeitsstudie|entdeck|ressourcenschätzung|bohrergebnis/i, 2],
    [/\b(groundbreaking|breaks ground|permits? (approved|granted)|receives? (approval|permit)|final investment decision|fid)\b|spatenstich|genehmigung erteilt|investitionsentscheidung/i, 2],
    [/\b(boost(s|ed|ing)? (output|production|supply|capacity)|doubl(e|es|ed|ing) (output|production|capacity)|increas(e|es|ed|ing) (output|production|capacity)|rais(e|es|ed|ing) (output|production)|record (output|production)|clearance|gets? approval|approved)\b|steigert (die )?(produktion|förderung)|produktionsrekord|rekordproduktion|genehmigung/i, 2],
  ]],
  ['Technologie', [
    [/\b(sodium[- ]ion|solid[- ]state|rare[- ]earth[- ]free|magnet[- ]free|cobalt[- ]free|nickel[- ]free|lfp|lmfp|lithium[- ]iron[- ]phosphate|new chemistry|substitut(e|es|ion))\b|natrium-ionen|festkörper|ohne seltene erden|kobaltfrei|ersatzstoff|substitution/i, 3],
    [/\b(recycl(e|es|ed|ing)|urban mining|black mass)\b|recycl|wiederverwert/i, 3],
    [/\b(breakthrough|patent|prototype)\b|durchbruch|prototyp/i, 1],
  ]],
  ['Nachfrage', [
    [/\b(demand|consumption)\b|nachfrage|bedarf|verbrauch/i, 2],
    [/\b(ev sales|car sales|registrations|deliveries|sales (rise|rose|fall|fell|jump|jumped|drop|dropped|surge|surged))\b|neuzulassung|auslieferungen|absatz/i, 2],
    [/\b(orders|imports? (rise|rose|jump|jumped|surge|surged|fall|fell|drop|dropped))\b|aufträge|importe/i, 1],
    [/\b(data cent(er|re)s?|ai boom|grid investment|defen[cs]e spending)\b|rechenzent|ki-boom|netzausbau|rüstungsausgaben/i, 1],
  ]],
  ['Übernahme/Finanzierung', [
    [/\b(acquir(e|es|ed|ing)|acquisition|merger|takeover|buyout|bid for|to buy)\b|übernahme|übernimmt|fusion|kauft/i, 3],
    [/\b(stake in|joint venture|jv)\b|beteiligung|gemeinschaftsunternehmen/i, 2],
    [/\b(ipo|raises|capital raise|private placement|placement|financing|bond issue)\b|börsengang|kapitalerhöhung|finanzierung|anleihe/i, 2],
  ]],
  ['Preis/Markt', [
    [/\b(record|all[- ]time high|rally|rallies|surg(e|es|ed)|soar(s|ed)?|plung(e|es|ed)|slump(s|ed)?|tumbl(e|es|ed)|crash(es|ed)?|\d+-(year|month|week) (high|low))\b|rekord|allzeithoch|höchststand|tiefststand|ausverkauf|eingebrochen|hoch seit|tief seit/i, 2],
    [/\b(prices?|futures|lme|comex|shfe|spot)\b|preis|preise|notierung/i, 1],
    [/\b(glut|surplus|oversuppl(y|ied))\b|überangebot|überschuss/i, 2],
    [/\b(rose|rises|climbs?|climbed|jumps?|jumped|gains?|gained|falls|fell|drops?|dropped|slides?|slid|declines?|declined|sinks?|sank)\b|steigt|fällt|sinkt|klettert|legt zu|gibt nach/i, 1],
    [/\b(analyst|forecast|outlook|price target)\b|kursziel|prognose|ausblick/i, 1],
  ]],
];

const PRIORITY = CATEGORY_RULES.map(([c]) => c);

/** Hinweise auf Entspannung: Lockerung, Aussetzung, Wiederaufnahme */
const RELIEF = /\b(lift(s|ed|ing)?|eas(e|es|ed|ing)|exempt(s|ed|ion|ions)?|pause[sd]?|truce|deal reached|resum(e|es|ed|ption)|restart(s|ed)?|reopen(s|ed|ing)?|ends? (the )?strike|approv(es|ed) (export )?licen[cs]es|suspend(s|ed)? (the )?(ban|controls?|restrictions?|measures?|tariffs?))\b|lockert|lockerung|aufgehoben|aufhebung|ausgesetzt|aussetzung|ausnahme|waffenstillstand|einigung|wieder aufgenommen|wiederaufnahme|beendet (den )?streik/i;
/** Hinweise darauf, dass neues Angebot ausbleibt oder sich verzögert */
const SETBACK = /\b(delay(s|ed)?|postpone[sd]?|scrap(s|ped)?|cancel(s|led|ed)?|shelve[sd]?|halt(s|ed)? (construction|development)|blocked|rejected)\b|verzöger|verschoben|abgesagt|gestoppt|auf eis|abgelehnt/i;
const STOCKPILE = /\b(stockpil(e|es|ing)|price floor|strategic reserves?)\b|preisuntergrenze|mindestpreis|strategische reserve|rohstoffreserve/i;
const UP = /\b(surg(e|es|ed|ing)|soar(s|ed|ing)?|rall(y|ies|ied)|jump(s|ed)?|climb(s|ed)?|ris(e|es|ing)|rose|gain(s|ed)?|spike[sd]?|record high|all[- ]time high|multi-year high|\d+-(year|month|week) high|boom(s|ing)?|shortages?|deficits?|tight(er|ening)?|strong(er)? demand)\b|steig|klettert|anstieg|höhenflug|rekordhoch|allzeithoch|höchststand|knappheit|defizit|engpass|zieht an|legt zu|teurer|verteuer/i;
const DOWN = /\b(plung(e|es|ed)|slump(s|ed)?|tumbl(e|es|ed)|fall(s|en|ing)?|fell|drop(s|ped)?|declin(e|es|ed|ing)|crash(es|ed)?|sinks?|sank|slid(e|es)?|lowest since|\d+-(year|month|week) low|glut|surplus|oversuppl(y|ied)|weak(er|ening|ness)?|slowdown|soft(er|ening))\b|sinkt|fällt|gefallen|einbruch|eingebrochen|ausverkauf|überangebot|überschuss|schwäche|schwach|tiefststand|tief seit|billiger|verbillig|gibt nach|rutscht/i;
const EQUITY = /\b(stocks?|shares|etfs?|price target|investors?|dividends?|nasdaq|nyse|asx|tsx|equit(y|ies)|market cap)\b|aktie|kursziel|anleger|dividende|börse/i;

export interface NewsAnalysis {
  method: 'Regeln';
  summary?: string;
  /** Welche Begriffe zur Einordnung geführt haben */
  reasoning?: string;
  confidence: 'hoch' | 'mittel' | 'niedrig';
  basis: 'Überschrift + Textauszug' | 'Überschrift';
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

// Schlagwort mit optionaler Pluralendung, ohne Treffer mitten im Wort (verhindert z. B. „matte“ in „matter“)
const commodityMatchers = COMMODITIES.map((c) => ({
  id: c.id,
  re: new RegExp(`(?:^|[^a-zäöüß])(${c.keywords.map(escapeRe).join('|')})(?:s|es|n|en)?(?![a-zäöüß])`, 'gi'),
}));
const companyMatchers = COMPANIES.map((co) => ({
  id: co.id,
  re: new RegExp(`\\b(${[co.name, ...(co.aliases ?? [])].map((a) => escapeRe(a.toLowerCase())).join('|')})\\b`, 'i'),
}));

function keywordHits(re: RegExp, text: string) {
  const hits = new Set<string>();
  for (const m of text.matchAll(re)) hits.add(m[1].toLowerCase());
  return hits;
}

const cache = new WeakMap<NewsItem, NewsAnalysis>();

export function analyzeNews(item: NewsItem): NewsAnalysis {
  const hit = cache.get(item);
  if (hit) return hit;
  const a = analyzeByRules(item);
  cache.set(item, a);
  return a;
}

function firstMatch(re: RegExp, text: string) {
  const m = text.match(re);
  return m ? m[0].trim().toLowerCase() : null;
}

function analyzeByRules(item: NewsItem): NewsAnalysis {
  const title = item.title;
  const snippet = item.snippet && item.snippet !== item.title ? item.snippet : '';
  const text = snippet ? `${title} ${snippet}` : title;

  // --- Rohstoffe: Treffer in der Überschrift immer; im Textauszug nur, wenn das Suchthema passt
  //     oder mindestens zwei verschiedene Schlagwörter vorkommen (weniger Fehlzuordnungen).
  const inTitle: string[] = [];
  const inSnippet: string[] = [];
  for (const m of commodityMatchers) {
    if (keywordHits(m.re, title).size) inTitle.push(m.id);
    else if (snippet) {
      const hits = keywordHits(m.re, snippet);
      if (hits.size >= 2 || (hits.size === 1 && item.topicCommodities.includes(m.id))) inSnippet.push(m.id);
    }
  }
  const commodities = new Set<string>([...inTitle, ...inSnippet]);
  const companies = companyMatchers.filter((m) => m.re.test(text)).map((m) => m.id);
  if (!commodities.size) {
    for (const coId of companies) {
      COMPANIES.find((c) => c.id === coId)?.exposures.filter((e) => e.weight >= 2).forEach((e) => commodities.add(e.commodityId));
      if (commodities.size) break;
    }
  }
  if (!commodities.size) item.topicCommodities.forEach((c) => commodities.add(c));

  // --- Kategorie: gewichtete Punkte, Überschrift zählt doppelt
  const scores = CATEGORY_RULES.map(([cat, rules]) => {
    let score = 0;
    const terms: string[] = [];
    for (const [re, w] of rules) {
      const t = firstMatch(re, title);
      if (t) { score += 2 * w; terms.push(t); continue; }
      const s = snippet ? firstMatch(re, snippet) : null;
      if (s) { score += w; terms.push(s); }
    }
    return { cat, score, terms };
  }).sort((a, b) => b.score - a.score || PRIORITY.indexOf(a.cat) - PRIORITY.indexOf(b.cat));
  const top = scores[0];
  const second = scores[1];
  const category: NewsCategory = top.score > 0 ? top.cat : 'Allgemein';

  // --- Preisrichtung
  const relief = firstMatch(RELIEF, text);
  const equity = EQUITY.test(title);
  const moveDir = (t: string): 1 | -1 | 0 => {
    const up = UP.test(t), down = DOWN.test(t);
    return up && !down ? 1 : down && !up ? -1 : 0;
  };
  // Bei widersprüchlichen Signalen entscheidet die Überschrift
  const priceMove = moveDir(text) || moveDir(title);
  let direction: 1 | -1 | 0 = 0;
  let why = '';
  switch (category) {
    case 'Exportkontrolle':
      direction = relief ? -1 : 1;
      why = relief ? `Lockerung erkannt („${relief}“)` : 'Beschränkung verknappt das Angebot';
      break;
    case 'Angebotsstörung':
      direction = relief ? -1 : 1;
      why = relief ? `Wiederaufnahme/Entspannung erkannt („${relief}“)` : 'Ausfall oder Knappheit verknappt das Angebot';
      break;
    case 'Neues Angebot': {
      const setback = firstMatch(SETBACK, text);
      direction = setback ? 0 : -1;
      why = setback ? `Verzögerung/Absage erkannt („${setback}“) – Wirkung unklar` : 'zusätzliches Angebot';
      break;
    }
    case 'Technologie':
      direction = -1;
      why = 'Ersatz/Recycling senkt den Bedarf an Primärmaterial';
      break;
    case 'Handelspolitik':
      direction = relief ? 0 : 1;
      why = relief ? `Entspannung erkannt („${relief}“)` : 'Handelshemmnis kann regionale Preise erhöhen';
      break;
    case 'Industriepolitik': {
      const sp = firstMatch(STOCKPILE, text);
      direction = sp ? 1 : 0;
      why = sp ? `staatliche Lagerhaltung/Preisstütze („${sp}“) erhöht die Nachfrage bzw. stützt den Preis` : 'Wirkung auf den Preis nicht eindeutig';
      break;
    }
    case 'Nachfrage':
      direction = priceMove;
      why = priceMove ? `Nachfrage ${priceMove === 1 ? 'steigt' : 'sinkt'}` : 'Richtung der Nachfrage nicht eindeutig';
      break;
    case 'Preis/Markt':
      // Kursbewegungen von Aktien/ETFs sind kein direktes Signal für den Rohstoffpreis
      direction = equity ? 0 : priceMove;
      why = equity ? 'Aktien-/ETF-Meldung, kein direktes Rohstoffpreissignal' : priceMove ? `Preisbewegung ${priceMove === 1 ? 'nach oben' : 'nach unten'}` : 'Preisbewegung nicht eindeutig';
      break;
    default:
      direction = 0;
  }

  // --- Sicherheit der Einordnung
  const margin = top.score - (second?.score ?? 0);
  const commodityInTitle = inTitle.length > 0;
  let confidence: NewsAnalysis['confidence'] = 'niedrig';
  if (category !== 'Allgemein' && commodityInTitle && top.score >= 6 && margin >= 2) confidence = 'hoch';
  else if (category !== 'Allgemein' && (inTitle.length || inSnippet.length) && top.score >= 3) confidence = 'mittel';
  if (category === 'Handelspolitik' && confidence === 'hoch' && direction === 1) confidence = 'mittel';

  const ids = [...commodities];
  const { explanation, chain } = buildChain(ids, category, direction, text);
  const relevance = Math.min(3, (ids.length ? 1 : 0) + (category !== 'Allgemein' && category !== 'Preis/Markt' ? 1 : 0) + (companies.length ? 1 : 0));
  const reasoning = category === 'Allgemein'
    ? undefined
    : `Erkannt: ${top.terms.slice(0, 4).map((t) => `„${t}“`).join(', ')} → ${category}${why ? `; ${why}` : ''}.`;
  return {
    method: 'Regeln', reasoning, confidence, basis: snippet ? 'Überschrift + Textauszug' : 'Überschrift',
    commodities: ids, companies, category, direction, explanation, chain, relevance,
  };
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
      Angebotsstörung: direction === 1 ? 'Produktionsausfall oder Angebotsdefizit verknappt das Angebot' : 'Wiederaufnahme der Produktion entlastet das Angebot',
      Handelspolitik: direction === 0
        ? 'Handelspolitische Entspannung: regionale Preisprämien und Vorzieheffekte können sich zurückbilden'
        : 'Zölle/Sanktionen verteuern Importe und können regionale Preisprämien erzeugen',
      Industriepolitik: direction === 1
        ? 'Staatliche Lagerhaltung oder Preisstützen erhöhen die Nachfrage bzw. setzen eine Preisuntergrenze'
        : 'Staatliche Förderung stärkt mittelfristig Angebot außerhalb Chinas und stützt Produzenten',
      'Neues Angebot': direction === -1 ? 'Zusätzliche Kapazität erhöht mittelfristig das Angebot' : 'Neues Angebot verzögert sich oder fällt aus',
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
