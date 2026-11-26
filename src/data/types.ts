// Zentrales Datenmodell. Alle Fachdaten verweisen über `sourceId` auf einen Eintrag in sources.ts.
// Erweiterung: neuen Rohstoff in commodities/ anlegen und in commodities/index.ts registrieren;
// Unternehmen, Industrien und Einflussfaktoren verweisen per id darauf. Der Netzwerkgraph,
// die News-Zuordnung und die Szenarioanalyse werden daraus automatisch abgeleitet.

export type SourceId = string;

export interface Source {
  id: SourceId;
  title: string;
  publisher: string;
  url: string;
  published: string; // ISO-Datum oder Jahr/Monat
  accessed: string; // Abrufdatum
  note?: string;
}

export interface CountryValue {
  iso2: string; // ISO-Code oder 'XX' für "Andere"
  value: number;
}

export interface CountrySeries {
  unit: string;
  sourceId: SourceId;
  note?: string;
  /** Werte nach Jahr; Länder-Reihenfolge = Darstellung */
  years: { year: number; estimated?: boolean; world: number; worldPrefix?: string; byCountry: CountryValue[] }[];
}

export interface Reserves {
  unit: string;
  sourceId: SourceId;
  world: number;
  worldPrefix?: string;
  byCountry: CountryValue[];
  note?: string;
}

export interface ShareItem {
  label: string;
  pct: number;
}

export interface PricePoint {
  year: number;
  value: number;
  estimated?: boolean;
}

export interface PriceSeries {
  label: string;
  unit: string;
  sourceId: SourceId;
  points: PricePoint[];
}

export interface KeyFact {
  label: string;
  value: string;
  sourceId: SourceId;
  hint?: string;
}

export interface Outlook {
  /** Qualitative/zitierte Aussagen zur zukünftigen Nachfrage */
  statements: { text: string; sourceId: SourceId }[];
  /** optional: numerische Reihe (z. B. Verbrauch vs. Produktion) */
  balance?: {
    unit: string;
    sourceId: SourceId;
    rows: { year: number; production?: number; consumption?: number; surplus?: number }[];
    note?: string;
  };
}

export type Level = 1 | 2 | 3;

/** Inline-Quellenangabe (z. B. für Unternehmensprofile), alternativ zu einer sourceId */
export interface SourceRef {
  title: string;
  publisher: string;
  url: string;
  published: string;
}

export type IeaScenario = 'CPS' | 'STEPS' | 'HDS';
export type IeaSector =
  | 'electricVehicles' | 'gridBatteryStorage' | 'electricityNetworks' | 'solarPV' | 'wind'
  | 'hydrogenTechnologies' | 'otherLowEmissionsPowerGeneration' | 'otherUses';

/** Projektionstabellen der IEA (Global Critical Minerals Outlook 2026), siehe data/iea.ts */
export interface IeaOutlook {
  unit: string;
  /** Gesamtnachfrage je Szenario (nur für die sechs Schlüsselminerale veröffentlicht) */
  totalDemand?: { scenario: IeaScenario; points: { year: number; value: number }[] }[];
  demandPage?: number;
  /** true = IEA veröffentlicht nur die Nachfrage aus sauberen Energietechnologien */
  cleanEnergyOnly: boolean;
  sectors: { scenario: IeaScenario; rows: { year: number; values: Partial<Record<IeaSector, number>> }[] }[];
  supply?: {
    page?: number;
    case: string;
    mining?: IeaSupplyStage;
    refining?: IeaSupplyStage;
  };
  /** Erwartetes Angebot im Basisfall in % des Primärbedarfs 2035 (STEPS); < 100 = Lücke */
  coverage2035Pct?: number;
}

export interface IeaSupplyStage {
  label: string;
  world: { year: number; value: number }[];
  top3SharePct: { year: number; value: number }[];
  byCountry: { iso2: string; points: { year: number; value: number }[] }[];
}

export type CommodityGroup = 'Basismetall' | 'Batteriemetall' | 'Magnet-/Seltene Erden' | 'Strategisches Nebenmetall' | 'Edelmetall' | 'Energierohstoff';

export interface Commodity {
  id: string;
  name: string;
  symbol: string;
  group: CommodityGroup;
  tagline: string;
  description: string;
  keywords: string[]; // für News-Zuordnung (Kleinbuchstaben, Regex-tauglich)
  production: CountrySeries;
  productionLabel: string; // z. B. "Bergwerksförderung"
  refinery?: CountrySeries;
  reserves?: Reserves;
  /** Anteil des größten Raffinadelandes laut IEA, 2025 */
  topRefiner?: { iso2: string; pct: number; year: number; sourceId: SourceId; marketSizeBnUsd?: number; label?: string; refersTo?: string };
  endUses?: { scope: string; items: ShareItem[]; sourceId: SourceId; note?: string };
  prices: PriceSeries[];
  keyFacts: KeyFact[];
  outlook: Outlook;
  recycling: { text: string; sourceId: SourceId; ratePct?: number; rateLabel?: string };
  substitution: { text: string; sourceId: SourceId; difficulty: Level };
  /**
   * Live-Preise. Symbolpräfix bestimmt die Quelle (siehe server/quotes.mjs): ohne Präfix Yahoo Finance,
   * "EM:" Eastmoney (Börsen-Tagesdaten), "SMI:" Händler-Referenzpreis. kind 'Preis' = direkter
   * Rohstoffpreis (Börse oder Händler), 'ETF'/'Aktie' = Stimmungsindikator ohne direkten Preisbezug.
   */
  priceProxies: { symbol: string; label: string; kind: 'Future' | 'Börsenpreis' | 'Händlerpreis' | 'ETF' | 'Aktie'; note?: string }[];
  /** Exportkontrollen/Handelsbeschränkungen aktiv (manuell gepflegt, mit Ereignis-Verweis) */
  tradeRestrictions: Level | 0;
}

export interface Industry {
  id: string;
  name: string;
  icon: string;
  description: string;
  demand: { commodityId: string; intensity: Level; mechanism: string }[];
  trends: string[];
}

export type CompanyRole = 'Bergbau' | 'Raffination/Verarbeitung' | 'Batterie/Komponenten' | 'OEM/Endprodukt' | 'Recycling' | 'Handel';

export interface Company {
  id: string;
  name: string;
  ticker: string;
  country: string; // iso2
  roles: CompanyRole[];
  description: string;
  exposures: { commodityId: string; side: 'Angebot' | 'Nachfrage'; weight: Level; note?: string }[];
  industries: string[];
  aliases?: string[]; // für News-Zuordnung
  /** Belege für die Beschreibung (geprüft, Stand siehe published) */
  sources?: SourceRef[];
  /** Stand der Prüfung der Beschreibung */
  verified?: string;
}

export type Channel = 'Nachfrage' | 'Angebot' | 'Kosten';

export interface DriverEffect {
  commodityId: string;
  channel: Channel;
  direction: 1 | -1;
  /** Stärke 1–3. Bei Nachfrageeffekten mit IEA-Sektorbezug aus Daten abgeleitet (siehe basis). */
  strength: Level;
  explanation: string;
  /** Herkunft der Stärke: 'IEA' = aus Projektionsdaten berechnet, 'Einschätzung' = begründete Einordnung */
  basis?: 'IEA' | 'Einschätzung';
  basisNote?: string;
}

export interface Driver {
  id: string;
  name: string;
  category: 'Technologie' | 'Markt' | 'Politik' | 'Geopolitik' | 'Substitution' | 'Kreislaufwirtschaft';
  description: string;
  /** direction: +1 = erhöht Nachfrage/Angebot/Kosten, -1 = senkt sie */
  effects: DriverEffect[];
  /** IEA-Nachfragesektoren, über die sich die Stärke der Nachfragewirkung aus Daten ableiten lässt */
  ieaSectors?: IeaSector[];
  industries?: string[];
  countries?: string[];
  sourceId?: SourceId;
}

export type EventType = 'Exportkontrolle' | 'Angebotsstörung' | 'Handelspolitik' | 'Industriepolitik' | 'Markt' | 'Technologie';

export interface GeoEvent {
  date: string; // YYYY-MM oder YYYY
  title: string;
  type: EventType;
  commodities: string[];
  countries: string[];
  description: string;
  /** Beleg aus sources.ts – alternativ oder zusätzlich: sources */
  sourceId?: SourceId;
  /** zusätzliche Belege direkt am Ereignis */
  sources?: SourceRef[];
  status?: string;
}

export interface Country {
  iso2: string;
  name: string;
  flag: string;
}
