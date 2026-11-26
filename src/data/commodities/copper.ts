import type { Commodity } from '../types';

const S = 'usgs-copper';

export const copper: Commodity = {
  id: 'copper',
  name: 'Kupfer',
  symbol: 'Cu',
  group: 'Basismetall',
  tagline: 'Leitmetall der Elektrifizierung – Netze, E-Mobilität, Rechenzentren',
  description:
    'Kupfer ist das wichtigste Leitermetall der Energiewende: Stromnetze, Transformatoren, Elektromotoren, Ladeinfrastruktur und KI-Rechenzentren benötigen große Mengen. Die Förderung ist geografisch breiter verteilt als bei Batteriemetallen (Chile, DR Kongo, Peru), die Verhüttung und Raffination ist jedoch zunehmend in China konzentriert.',
  keywords: ['copper', 'kupfer', 'comex', 'grasberg', 'escondida', 'kamoa', 'codelco', 'smelter', 'cathode'],
  productionLabel: 'Bergwerksförderung (Cu-Inhalt)',
  production: {
    unit: 'kt Cu',
    sourceId: S,
    years: [
      {
        year: 2024, world: 23000,
        byCountry: [
          { iso2: 'CL', value: 5510 }, { iso2: 'CD', value: 2990 }, { iso2: 'PE', value: 2740 }, { iso2: 'CN', value: 1840 },
          { iso2: 'US', value: 1050 }, { iso2: 'RU', value: 1020 }, { iso2: 'ID', value: 1010 }, { iso2: 'ZM', value: 823 },
          { iso2: 'AU', value: 765 }, { iso2: 'KZ', value: 724 }, { iso2: 'MX', value: 717 }, { iso2: 'CA', value: 515 },
          { iso2: 'PL', value: 400 }, { iso2: 'XX', value: 2877 },
        ],
      },
      {
        year: 2025, estimated: true, world: 23000,
        byCountry: [
          { iso2: 'CL', value: 5300 }, { iso2: 'CD', value: 3200 }, { iso2: 'PE', value: 2700 }, { iso2: 'CN', value: 1800 },
          { iso2: 'RU', value: 1300 }, { iso2: 'US', value: 1000 }, { iso2: 'ZM', value: 940 }, { iso2: 'AU', value: 730 },
          { iso2: 'ID', value: 710 }, { iso2: 'KZ', value: 710 }, { iso2: 'MX', value: 690 }, { iso2: 'CA', value: 500 },
          { iso2: 'PL', value: 410 }, { iso2: 'XX', value: 3023 },
        ],
      },
    ],
    note: '„Andere“ = USGS-Position „Other countries“ + Indien. Welttotal von USGS gerundet.',
  },
  refinery: {
    unit: 'kt Cu',
    sourceId: S,
    years: [
      {
        year: 2025, estimated: true, world: 29000,
        byCountry: [
          { iso2: 'CN', value: 14000 }, { iso2: 'CD', value: 2800 }, { iso2: 'CL', value: 1700 }, { iso2: 'JP', value: 1400 },
          { iso2: 'RU', value: 950 }, { iso2: 'US', value: 850 }, { iso2: 'IN', value: 620 }, { iso2: 'DE', value: 610 },
          { iso2: 'KR', value: 610 }, { iso2: 'PL', value: 560 }, { iso2: 'KZ', value: 500 }, { iso2: 'XX', value: 4370 },
        ],
      },
    ],
    note: 'Raffinadeproduktion (primär + sekundär). „Andere“ = Rest bis Welttotal.',
  },
  reserves: {
    unit: 'kt Cu',
    sourceId: S,
    world: 980000,
    byCountry: [
      { iso2: 'CL', value: 180000 }, { iso2: 'AU', value: 100000 }, { iso2: 'PE', value: 85000 }, { iso2: 'CD', value: 80000 },
      { iso2: 'RU', value: 80000 }, { iso2: 'MX', value: 53000 }, { iso2: 'US', value: 47000 }, { iso2: 'CN', value: 41000 },
      { iso2: 'PL', value: 33000 }, { iso2: 'XX', value: 281200 },
    ],
    note: 'Für Australien JORC-konforme Reserven: 27 Mio. t (USGS-Fußnote).',
  },
  topRefiner: { iso2: 'CN', pct: 47, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 345.5 },
  endUses: {
    scope: 'USA (Copper Development Association, via USGS)',
    sourceId: S,
    items: [
      { label: 'Bau', pct: 42 }, { label: 'Elektrik & Elektronik', pct: 23 }, { label: 'Transport', pct: 18 },
      { label: 'Konsum- & Gebrauchsgüter', pct: 10 }, { label: 'Industriemaschinen', pct: 7 },
    ],
  },
  prices: [
    {
      label: 'COMEX High-Grade', unit: 'US-Cent/lb', sourceId: S,
      points: [{ year: 2021, value: 424.3 }, { year: 2022, value: 400.7 }, { year: 2023, value: 385.7 }, { year: 2024, value: 421.6 }, { year: 2025, value: 480, estimated: true }],
    },
    {
      label: 'LME Grade A Cash', unit: 'US-Cent/lb', sourceId: S,
      points: [{ year: 2021, value: 422.5 }, { year: 2022, value: 399.8 }, { year: 2023, value: 384.8 }, { year: 2024, value: 414.7 }, { year: 2025, value: 440, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2025e', value: '23 Mio. t', sourceId: S },
    { label: 'Raffinade 2025e', value: '29 Mio. t, davon China 14 Mio. t', sourceId: S },
    { label: 'Chinas Anteil Raffination', value: '47 % (2025)', sourceId: 'iea-gcmo26-es' },
    { label: 'Chinas Anteil Hüttenkapazität', value: '≈ 50 % (2025; 2005: ≈ 15 %)', sourceId: 'iea-gcmo26-es' },
    { label: 'Benchmark-Schmelzlohn (TC) 2026', value: '0 USD/t – historisches Tief', sourceId: 'iea-gcmo26-es' },
    { label: 'Prognostizierte Versorgungslücke 2035', value: '≈ 25 % (IEA STEPS, Basisfall)', sourceId: 'iea-gcmo26-outlook' },
  ],
  outlook: {
    statements: [
      { text: 'Kupfer verzeichnet bis 2040 das größte absolute Nachfragewachstum aller Schlüsselminerale: rund +7 Mio. t, getrieben von Stromnetzen und neuen Technologien (STEPS).', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Auf Basis der Projektpipeline bleibt ein Angebotsdefizit bis 2035; die Lücke hat sich von ≈ 30 % (Vorjahresausgabe) auf ≈ 25 % verringert – v. a. durch Projekte in DR Kongo und Sambia.', sourceId: 'iea-gcmo26-es' },
      { text: 'Investitionen kupferfokussierter Unternehmen stiegen 2025 um 8 %, während die Gesamtinvestitionen in kritische Minerale um 9 % fielen.', sourceId: 'iea-gcmo26-es' },
      { text: 'Basismetallpreise (Aluminium, Kupfer, Zinn) stiegen zwischen Januar 2025 und April 2026 um rund ein Drittel; Kupfer erreichte Rekordhochs.', sourceId: 'iea-gcmo26-es' },
    ],
  },
  recycling: {
    text: 'In den USA stammte 2025 rund 30 % des Kupferangebots aus Schrott (Alt- und Neuschrott). Kupfer hat laut IEA bereits etablierte Recyclingströme; die Recyclingquoten sollen bis 2040 weiter steigen. Europäische Hütten wie Aurubis sind zugleich große Recycler.',
    sourceId: S, ratePct: 30, rateLabel: 'Anteil Schrott am US-Kupferangebot 2025',
  },
  substitution: {
    text: 'Aluminium ersetzt Kupfer in Kühlern, Kälte- und Klimarohren, elektrischen Geräten und Stromkabeln; Glasfaser in der Telekommunikation; Kunststoffe in Rohren. In Motoren, Wicklungen und Leiterplatten ist Kupfer nur mit Effizienzverlust ersetzbar.',
    sourceId: S, difficulty: 2,
  },
  priceProxies: [
    { symbol: 'HG=F', label: 'COMEX Kupfer-Future (USD/lb)', kind: 'Future' },
    { symbol: 'COPX', label: 'Global X Copper Miners ETF', kind: 'ETF' },
  ],
  tradeRestrictions: 1,
};
