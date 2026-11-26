// Schlanker Auszug des Datenmodells für den API-Server (siehe scripts/catalog.mjs).
import { COMMODITIES } from './commodities';
import { COMPANIES } from './companies';
import { INDUSTRIES } from './industries';

export const CATALOG = {
  commodities: COMMODITIES.map((c) => ({ id: c.id, name: c.name, symbol: c.symbol, group: c.group, keywords: c.keywords })),
  companies: COMPANIES.map((c) => ({
    id: c.id, name: c.name, ticker: c.ticker, aliases: c.aliases ?? [],
    exposures: c.exposures.map((e) => ({ commodityId: e.commodityId, side: e.side })),
  })),
  industries: INDUSTRIES.map((i) => ({ id: i.id, name: i.name })),
};
