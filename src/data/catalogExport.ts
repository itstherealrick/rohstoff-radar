// Schlanker Auszug des Datenmodells für die Daten-Pipeline (siehe scripts/catalog.mjs).
import { COMMODITIES } from './commodities';
import { COMPANIES, INDICATORS } from './companies';
import { INDUSTRIES } from './industries';

/** Alle Kurs-Symbole, die die App anzeigt – die Pipeline ruft genau diese ab. */
function symbols() {
  const m = new Map<string, string>();
  for (const c of COMMODITIES) for (const p of c.priceProxies) if (!m.has(p.symbol)) m.set(p.symbol, p.label);
  for (const i of INDICATORS) if (!m.has(i.symbol)) m.set(i.symbol, i.label);
  for (const c of COMPANIES) if (!m.has(c.ticker)) m.set(c.ticker, c.name);
  return [...m].map(([symbol, label]) => ({ symbol, label }));
}

export const CATALOG = {
  commodities: COMMODITIES.map((c) => ({ id: c.id, name: c.name, symbol: c.symbol, group: c.group, keywords: c.keywords })),
  companies: COMPANIES.map((c) => ({
    id: c.id, name: c.name, ticker: c.ticker, aliases: c.aliases ?? [],
    exposures: c.exposures.map((e) => ({ commodityId: e.commodityId, side: e.side })),
  })),
  industries: INDUSTRIES.map((i) => ({ id: i.id, name: i.name })),
  symbols: symbols(),
};
