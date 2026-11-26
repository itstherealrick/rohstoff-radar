import type { Commodity, Company, Driver } from '../data/types';
import { COMMODITIES } from '../data/commodities';
import { COMPANIES } from '../data/companies';
import { DRIVERS } from '../data/drivers';
import { INDUSTRIES } from '../data/industries';

export function latestProduction(c: Commodity) {
  return c.production.years[c.production.years.length - 1];
}

/** Anteile je Land an der letzten verfügbaren Produktion (bezogen auf Welttotal) */
/** Nenner für Anteile: Welttotal (USGS rundet) oder – falls größer – Summe der Länderwerte */
export function shareBase(world: number, byCountry: { value: number }[]) {
  return Math.max(world, byCountry.reduce((s, x) => s + x.value, 0));
}

export function productionShares(c: Commodity) {
  const y = latestProduction(c);
  const base = shareBase(y.world, y.byCountry);
  return y.byCountry
    .filter((x) => x.iso2 !== 'XX')
    .map((x) => ({ iso2: x.iso2, value: x.value, pct: (x.value / base) * 100 }))
    .sort((a, b) => b.value - a.value);
}

/** Anzeige des Raffinadeanteils (z. B. "> 90 %") */
export function refinerLabel(c: Commodity): string {
  return c.topRefiner ? c.topRefiner.label ?? `${c.topRefiner.pct} %` : '–';
}

export function topProducer(c: Commodity) {
  return productionShares(c)[0];
}

export function chinaProductionShare(c: Commodity): number | null {
  if (c.id === 'germanium') return null; // keine globalen Daten
  return productionShares(c).find((x) => x.iso2 === 'CN')?.pct ?? 0;
}

/** Herfindahl-Hirschman-Index der Förderung (0–10.000) */
export function hhi(c: Commodity): number | null {
  if (c.id === 'germanium') return null;
  const y = latestProduction(c);
  const base = shareBase(y.world, y.byCountry);
  return Math.round(y.byCountry.filter((x) => x.iso2 !== 'XX').reduce((s, x) => s + ((x.value / base) * 100) ** 2, 0));
}

export interface RiskBreakdown {
  score: number;
  parts: { label: string; value: number; weight: number }[];
}

/**
 * Versorgungsrisiko-Index (0–100), transparent aus vier Komponenten:
 * Förderkonzentration (Anteil Top-Land), Raffinadekonzentration (IEA), Handelsbeschränkungen, Substitutionsschwierigkeit.
 */
export function supplyRisk(c: Commodity): RiskBreakdown {
  const top = c.id === 'germanium' ? (c.topRefiner?.pct ?? 50) / 100 : (topProducer(c)?.pct ?? 0) / 100;
  const ref = (c.topRefiner?.pct ?? 50) / 100;
  const trade = c.tradeRestrictions / 3;
  const subst = c.substitution.difficulty / 3;
  const parts = [
    { label: 'Förderkonzentration', value: top, weight: 0.25 },
    { label: 'Raffinadekonzentration', value: ref, weight: 0.3 },
    { label: 'Handelsbeschränkungen', value: trade, weight: 0.25 },
    { label: 'Substitution schwierig', value: subst, weight: 0.2 },
  ];
  return { score: Math.round(parts.reduce((s, p) => s + p.value * p.weight, 0) * 100), parts };
}

export function riskLevel(score: number): { label: string; status: 'good' | 'warning' | 'serious' | 'critical' } {
  if (score >= 80) return { label: 'kritisch', status: 'critical' };
  if (score >= 65) return { label: 'hoch', status: 'serious' };
  if (score >= 45) return { label: 'erhöht', status: 'warning' };
  return { label: 'moderat', status: 'good' };
}

// ---------------------------------------------------------------- Szenario-Modell

export type Scenario = Record<string, number>; // driverId -> -2..+2
/** Vom Nutzer angepasste Stärken: Schlüssel effectKey(...) -> 1..3 */
export type WeightOverrides = Record<string, number>;

export function effectKey(driverId: string, e: Driver['effects'][number]) {
  return `${driverId}|${e.commodityId}|${e.channel}`;
}

const CHANNEL_SIGN = { Nachfrage: 1, Angebot: -1, Kosten: 0.5 } as const;

/** Preisdruck-Beitrag eines Effekts (positiv = Preise tendenziell ↑) */
export function effectPressure(e: Driver['effects'][number], strength: number = e.strength): number {
  return CHANNEL_SIGN[e.channel] * e.direction * strength;
}

export interface PressureResult {
  commodityId: string;
  total: number;
  contributions: { driverId: string; value: number }[];
}

export function commodityPressure(scenario: Scenario, overrides: WeightOverrides = {}): PressureResult[] {
  return COMMODITIES.map((c) => {
    const contributions: { driverId: string; value: number }[] = [];
    for (const d of DRIVERS) {
      const v = scenario[d.id] ?? 0;
      if (!v) continue;
      const sum = d.effects.filter((e) => e.commodityId === c.id).reduce((s, e) => s + effectPressure(e, overrides[effectKey(d.id, e)] ?? e.strength), 0);
      if (sum) contributions.push({ driverId: d.id, value: sum * v });
    }
    return { commodityId: c.id, total: contributions.reduce((s, x) => s + x.value, 0), contributions };
  });
}

export interface CompanyImpact {
  company: Company;
  total: number;
  parts: { commodityId: string; value: number; side: 'Angebot' | 'Nachfrage' }[];
}

/** Unternehmenswirkung: Produzenten profitieren von Preisdruck ↑, Abnehmer werden belastet */
export function companyImpact(pressure: PressureResult[]): CompanyImpact[] {
  const byId = Object.fromEntries(pressure.map((p) => [p.commodityId, p.total]));
  return COMPANIES.map((company) => {
    const parts = company.exposures.map((e) => ({
      commodityId: e.commodityId,
      side: e.side,
      value: (byId[e.commodityId] ?? 0) * e.weight * (e.side === 'Angebot' ? 1 : -1),
    }));
    return { company, parts, total: parts.reduce((s, p) => s + p.value, 0) };
  }).sort((a, b) => b.total - a.total);
}

export const PRESETS: { id: string; name: string; description: string; scenario: Scenario }[] = [
  { id: 'base', name: 'Status quo', description: 'Alle Faktoren auf heutigem Niveau – kein zusätzlicher Impuls.', scenario: {} },
  {
    id: 'escalation', name: 'Eskalation China–Westen',
    description: 'China setzt die ausgesetzten Kontrollen wieder ein und verschärft sie; Aufrüstung beschleunigt sich, der Westen reagiert mit Industriepolitik.',
    scenario: { 'china-export-controls': 2, 'defense-spending': 2, 'western-industrial-policy': 1, 'us-tariffs': 1, 'russia-nuclear-trade': 1 },
  },
  {
    id: 'ev-boom', name: 'Elektrifizierungs-Boom',
    description: 'E-Autos, Speicher, Netze, Solar- und Windkraft sowie Kernenergie wachsen schneller als erwartet.',
    scenario: { 'ev-growth': 2, 'storage-boom': 2, 'grid-ai': 2, renewables: 2, 'nuclear-expansion': 1 },
  },
  {
    id: 'tech-shift', name: 'Technologiewandel & Kreislauf',
    description: 'LFP, Natrium-Ionen, SE-freie Motoren, silberarme Solarzellen und Recycling setzen sich schnell durch.',
    scenario: { 'lfp-shift': 2, 'sodium-ion': 2, 'ree-free-motors': 2, recycling: 2, 'silver-thrifting': 2 },
  },
  {
    id: 'detente', name: 'Entspannung & Überangebot',
    description: 'Exportkontrollen werden gelockert, Indonesien und DR Kongo erhöhen das Angebot, Chinas Konjunktur schwächelt.',
    scenario: { 'china-export-controls': -2, 'drc-cobalt-quota': -1, 'indonesia-nickel': 1, 'china-construction': -1 },
  },
];

// ---------------------------------------------------------------- Abhängigkeiten

export function industriesForCommodity(id: string) {
  return INDUSTRIES.flatMap((ind) => ind.demand.filter((d) => d.commodityId === id).map((d) => ({ industry: ind, ...d })))
    .sort((a, b) => b.intensity - a.intensity);
}

export function companiesForCommodity(id: string) {
  return COMPANIES.flatMap((co) => co.exposures.filter((e) => e.commodityId === id).map((e) => ({ company: co, ...e })))
    .sort((a, b) => b.weight - a.weight);
}

export function driversForCommodity(id: string) {
  return DRIVERS.flatMap((d) => d.effects.filter((e) => e.commodityId === id).map((e) => ({ driver: d, effect: e, pressure: effectPressure(e) })))
    .sort((a, b) => Math.abs(b.pressure) - Math.abs(a.pressure));
}
