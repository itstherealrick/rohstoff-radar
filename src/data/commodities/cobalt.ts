import type { Commodity } from '../types';

const S = 'usgs-cobalt';

export const cobalt: Commodity = {
  id: 'cobalt',
  name: 'Kobalt',
  symbol: 'Co',
  group: 'Batteriemetall',
  tagline: 'Batterien und Superlegierungen – Förderung zu ~3/4 aus der DR Kongo',
  description:
    'Kobalt fällt überwiegend als Nebenprodukt von Kupfer (DR Kongo) und Nickel (Indonesien) an. Die DR Kongo stellte 2025 rund 73 % der Weltförderung, China raffiniert den Großteil. Nach einem Exportstopp im Februar 2025 führte die DR Kongo im Oktober 2025 Exportquoten ein – die Preise stiegen stark. Wichtigste Anwendungen: Lithium-Ionen-Batterien (global) sowie Superlegierungen für Flugzeugturbinen (Rüstung/Luftfahrt).',
  keywords: ['cobalt', 'kobalt', 'congo', 'kongo', 'drc', 'katanga', 'superalloy'],
  productionLabel: 'Bergwerksförderung (Co-Inhalt)',
  production: {
    unit: 't Co',
    sourceId: S,
    years: [
      {
        year: 2024, world: 302000,
        byCountry: [
          { iso2: 'CD', value: 226000 }, { iso2: 'ID', value: 35000 }, { iso2: 'RU', value: 8000 }, { iso2: 'AU', value: 4780 },
          { iso2: 'CU', value: 3450 }, { iso2: 'CA', value: 3350 }, { iso2: 'MG', value: 3100 }, { iso2: 'PH', value: 3100 },
          { iso2: 'PG', value: 2630 }, { iso2: 'TR', value: 2200 }, { iso2: 'CN', value: 2000 }, { iso2: 'XX', value: 7980 },
        ],
      },
      {
        year: 2025, estimated: true, world: 310000,
        byCountry: [
          { iso2: 'CD', value: 230000 }, { iso2: 'ID', value: 44000 }, { iso2: 'RU', value: 7700 }, { iso2: 'MG', value: 3900 },
          { iso2: 'AU', value: 3700 }, { iso2: 'PH', value: 3700 }, { iso2: 'CA', value: 3500 }, { iso2: 'PG', value: 2800 },
          { iso2: 'CN', value: 2000 }, { iso2: 'CU', value: 2000 }, { iso2: 'TR', value: 1900 }, { iso2: 'XX', value: 9400 },
        ],
      },
    ],
    note: '„Andere“ = „Other countries“ + USA.',
  },
  reserves: {
    unit: 't Co',
    sourceId: S,
    world: 12000000,
    byCountry: [
      { iso2: 'CD', value: 6000000 }, { iso2: 'AU', value: 1700000 }, { iso2: 'RU', value: 800000 }, { iso2: 'ID', value: 760000 },
      { iso2: 'CU', value: 500000 }, { iso2: 'PH', value: 260000 }, { iso2: 'CA', value: 220000 }, { iso2: 'CN', value: 160000 },
      { iso2: 'XX', value: 1125000 },
    ],
    note: 'Australien: JORC-konform 680.000 t. „Andere“ inkl. Madagaskar, Türkei, PNG, USA und „Other countries“. Auf dem Meeresboden (polymetallische Knollen) werden ≈ 5 Mrd. t vermutet.',
  },
  topRefiner: { iso2: 'CN', pct: 76, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 13.93 },
  endUses: {
    scope: 'USA (USGS) – global ist die Batterie der wichtigste Einsatz',
    sourceId: S,
    items: [
      { label: 'Superlegierungen (v. a. Flugzeugturbinen)', pct: 51 }, { label: 'Chemische Anwendungen', pct: 25 },
      { label: 'Sonstige metallische Anwendungen', pct: 15 }, { label: 'Hartmetalle', pct: 9 },
    ],
  },
  prices: [
    {
      label: 'US-Spot Kathode', unit: 'USD/lb', sourceId: S,
      points: [{ year: 2021, value: 24.21 }, { year: 2022, value: 30.78 }, { year: 2023, value: 17.2 }, { year: 2024, value: 16.77 }, { year: 2025, value: 21, estimated: true }],
    },
    {
      label: 'LME Cash', unit: 'USD/lb', sourceId: S,
      points: [{ year: 2021, value: 23.17 }, { year: 2022, value: 28.83 }, { year: 2023, value: 15.48 }, { year: 2024, value: 11.84 }, { year: 2025, value: 15, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Anteil DR Kongo an Förderung 2025', value: '≈ 73 % (Indonesien ≈ 14 %)', sourceId: S },
    { label: 'Exportquote DR Kongo 2026/27', value: 'max. 96.600 t/Jahr (inkl. 9.600 t Staatsreserve)', sourceId: S },
    { label: 'Chinas Anteil Raffination', value: '76 % (2025)', sourceId: 'iea-gcmo26-es' },
    { label: 'Preisanstieg 01/2025–04/2026', value: '≈ +130 %', sourceId: 'iea-gcmo26-es' },
    { label: 'Prognostizierte Versorgungslücke 2035', value: '> 25 % (zuvor gut 15 %)', sourceId: 'iea-gcmo26-outlook' },
  ],
  outlook: {
    statements: [
      { text: 'Die Kobaltnachfrage bis 2040 hat sich durch den raschen Aufstieg von LFP-Batterien abgeschwächt; teilweise ausgeglichen durch Verschiebungen innerhalb der NMC-Chemien.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Durch die Exportquote der DR Kongo hat sich eine Versorgungslücke aufgetan: von gut 15 % auf über 25 % im Jahr 2035 – Beispiel dafür, wie Politik eines dominanten Förderlands den Ausblick schlagartig verändert.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Kobalt gehört laut IEA-Risikobewertung zu den Materialien mit der höchsten Versorgungsanfälligkeit (neben Gallium, Magnet-SE, Yttrium, Graphit, Wolfram, Tellur, Germanium).', sourceId: 'iea-gcmo26-es' },
    ],
  },
  recycling: {
    text: 'In den USA entsprach der Kobaltgehalt von Schrott 2025 rund 25 % des geschätzten Verbrauchs. Kobalt hat laut IEA bereits relativ etablierte Recyclingströme (Batterien, Superlegierungen); die Quote soll bis 2040 weiter steigen.',
    sourceId: S, ratePct: 25, rateLabel: 'Schrott-Anteil am US-Verbrauch 2025',
  },
  substitution: {
    text: 'Der Kobaltgehalt in Batterien sinkt; kobaltfreie LFP-Zellen hatten in China einen erheblichen Marktanteil. In Magneten, Farben, Hartmetallen oder Turbinen ist Ersatz meist mit Leistungs- oder Kostennachteilen verbunden.',
    sourceId: S, difficulty: 2,
  },
  priceProxies: [
    { symbol: 'COB=F', label: 'Kobaltmetall (Fastmarkets), CME-Future (USD/lb)', kind: 'Future', note: 'Wenig gehandelt – oft nur letzter Abrechnungspreis ohne Verlauf' },
    { symbol: '603993.SS', label: 'CMOC (größter Kobaltproduzent, DR Kongo)', kind: 'Aktie' },
    { symbol: 'GLEN.L', label: 'Glencore (Kupfer/Kobalt, DR Kongo)', kind: 'Aktie' },
  ],
  tradeRestrictions: 3,
};
