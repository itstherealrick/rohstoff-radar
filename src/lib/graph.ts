// Baut das Zusammenhangsnetz automatisch aus dem Datenmodell.
import { COMMODITIES } from '../data/commodities';
import { COMPANIES } from '../data/companies';
import { INDUSTRIES } from '../data/industries';
import { DRIVERS } from '../data/drivers';
import { countryName } from '../data/countries';
import { productionShares, effectPressure } from './analysis';

export type NodeKind = 'commodity' | 'industry' | 'company' | 'country' | 'driver';

export interface GNode {
  id: string; // z. B. "commodity:copper"
  kind: NodeKind;
  refId: string;
  label: string;
  detail?: string;
}

export interface GEdge {
  source: string;
  target: string;
  kind: 'nachfrage' | 'liefert' | 'produziert' | 'verbraucht' | 'wirkt' | 'raffiniert' | 'aktiv in';
  weight: number;
  label: string;
  sign?: 1 | -1; // für Wirkungen: + = Preisdruck ↑
}

export const KIND_LABEL: Record<NodeKind, string> = {
  commodity: 'Rohstoff',
  industry: 'Industrie',
  company: 'Unternehmen',
  country: 'Land',
  driver: 'Einflussfaktor',
};

export function buildGraph() {
  const nodes = new Map<string, GNode>();
  const edges: GEdge[] = [];
  const add = (n: GNode) => { if (!nodes.has(n.id)) nodes.set(n.id, n); };

  for (const c of COMMODITIES) {
    add({ id: `commodity:${c.id}`, kind: 'commodity', refId: c.id, label: c.name, detail: c.tagline });
    // Länder mit ≥ 10 % Förderanteil
    for (const s of productionShares(c)) {
      if (s.pct < 10 && !(c.id === 'germanium' && s.iso2 === 'CN')) continue;
      add({ id: `country:${s.iso2}`, kind: 'country', refId: s.iso2, label: countryName(s.iso2) });
      edges.push({ source: `country:${s.iso2}`, target: `commodity:${c.id}`, kind: 'liefert', weight: s.pct >= 50 ? 3 : s.pct >= 25 ? 2 : 1, label: c.id === 'germanium' ? 'führender Produzent' : `${Math.round(s.pct)} % der Förderung` });
    }
    if (c.topRefiner) {
      add({ id: `country:${c.topRefiner.iso2}`, kind: 'country', refId: c.topRefiner.iso2, label: countryName(c.topRefiner.iso2) });
      edges.push({ source: `country:${c.topRefiner.iso2}`, target: `commodity:${c.id}`, kind: 'raffiniert', weight: c.topRefiner.pct >= 80 ? 3 : 2, label: `${c.topRefiner.pct} % der Raffination` });
    }
  }
  for (const ind of INDUSTRIES) {
    add({ id: `industry:${ind.id}`, kind: 'industry', refId: ind.id, label: ind.name, detail: ind.description });
    for (const d of ind.demand) {
      edges.push({ source: `commodity:${d.commodityId}`, target: `industry:${ind.id}`, kind: 'nachfrage', weight: d.intensity, label: d.mechanism });
    }
  }
  for (const co of COMPANIES) {
    add({ id: `company:${co.id}`, kind: 'company', refId: co.id, label: co.name, detail: co.description });
    for (const e of co.exposures) {
      edges.push({ source: e.side === 'Angebot' ? `company:${co.id}` : `commodity:${e.commodityId}`, target: e.side === 'Angebot' ? `commodity:${e.commodityId}` : `company:${co.id}`, kind: e.side === 'Angebot' ? 'produziert' : 'verbraucht', weight: e.weight, label: e.side === 'Angebot' ? 'produziert/verarbeitet' : 'Abnehmer' });
    }
    for (const indId of co.industries) {
      edges.push({ source: `company:${co.id}`, target: `industry:${indId}`, kind: 'aktiv in', weight: 1, label: 'aktiv in' });
    }
  }
  for (const d of DRIVERS) {
    add({ id: `driver:${d.id}`, kind: 'driver', refId: d.id, label: d.name, detail: d.description });
    for (const e of d.effects) {
      const p = effectPressure(e);
      edges.push({ source: `driver:${d.id}`, target: `commodity:${e.commodityId}`, kind: 'wirkt', weight: e.strength, sign: p >= 0 ? 1 : -1, label: `${e.channel} ${e.direction > 0 ? '↑' : '↓'} → Preisdruck ${p >= 0 ? '↑' : '↓'}: ${e.explanation}` });
    }
    for (const iso of d.countries ?? []) {
      add({ id: `country:${iso}`, kind: 'country', refId: iso, label: countryName(iso) });
      edges.push({ source: `country:${iso}`, target: `driver:${d.id}`, kind: 'wirkt', weight: 1, label: 'Akteur' });
    }
  }
  return { nodes: [...nodes.values()], edges };
}

export function nodeLink(n: GNode): string | null {
  switch (n.kind) {
    case 'commodity': return `/rohstoff/${n.refId}`;
    case 'industry': return `/industrie/${n.refId}`;
    case 'company': return `/unternehmen/${n.refId}`;
    case 'driver': return `/einflussfaktoren#${n.refId}`;
    default: return null;
  }
}
