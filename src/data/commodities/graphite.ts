import type { Commodity } from '../types';

const S = 'usgs-graphite';

export const graphite: Commodity = {
  id: 'graphite',
  name: 'Graphit',
  symbol: 'C',
  group: 'Batteriemetall',
  tagline: 'Anodenmaterial jeder Li-Ionen-Batterie – >90 % Verarbeitung in China',
  description:
    'Graphit ist das mengenmäßig größte Material in der Batterieanode. Natürlicher Flockengraphit wird vor allem in China, Madagaskar, Tansania, Brasilien und Mosambik gefördert; zu batterietauglichem sphärischem Graphit (SPG) und synthetischem Graphit verarbeitet wird zu über 90 % in China. Im Oktober 2025 kündigte China zusätzliche Exportkontrollen auf Graphit-Anodenmaterialien an.',
  keywords: ['graphite', 'graphit', 'anode', 'anoden', 'spherical graphite', 'syrah', 'novonix'],
  productionLabel: 'Bergwerksförderung natürlicher Graphit',
  production: {
    unit: 't',
    sourceId: S,
    note: 'Nur natürlicher Graphit; synthetischer Graphit (aus Petrolkoks) ist nicht enthalten. „Andere“ = übrige von USGS genannte Länder. Anteile hier bezogen auf das gerundete Welttotal; USGS nennt im Text für China ≈ 82 %.',
    years: [
      {
        year: 2024, world: 1550000,
        byCountry: [
          { iso2: 'CN', value: 1270000 }, { iso2: 'MG', value: 85000 }, { iso2: 'BR', value: 58000 }, { iso2: 'MZ', value: 39000 },
          { iso2: 'TZ', value: 27000 }, { iso2: 'RU', value: 20000 }, { iso2: 'IN', value: 17600 }, { iso2: 'CA', value: 11700 },
          { iso2: 'KP', value: 8100 }, { iso2: 'NO', value: 5340 }, { iso2: 'XX', value: 8946 },
        ],
      },
      {
        year: 2025, estimated: true, world: 1800000,
        byCountry: [
          { iso2: 'CN', value: 1400000 }, { iso2: 'MG', value: 80000 }, { iso2: 'TZ', value: 75000 }, { iso2: 'BR', value: 65000 },
          { iso2: 'MZ', value: 60000 }, { iso2: 'RU', value: 25000 }, { iso2: 'IN', value: 17000 }, { iso2: 'CA', value: 8000 },
          { iso2: 'KP', value: 8000 }, { iso2: 'NO', value: 6600 }, { iso2: 'XX', value: 8280 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't',
    sourceId: S,
    world: 310000000,
    byCountry: [
      { iso2: 'CN', value: 100000000 }, { iso2: 'BR', value: 74000000 }, { iso2: 'MG', value: 27000000 }, { iso2: 'MZ', value: 25000000 },
      { iso2: 'TZ', value: 18000000 }, { iso2: 'RU', value: 14000000 }, { iso2: 'VN', value: 9700000 }, { iso2: 'IN', value: 8600000 },
      { iso2: 'TR', value: 6900000 }, { iso2: 'CA', value: 5900000 },
    ],
  },
  topRefiner: { iso2: 'CN', pct: 90, year: 2025, sourceId: 'iea-gcmo26-outlook', label: '> 90 %', refersTo: 'Batteriegraphit' },
  endUses: {
    scope: 'qualitativ (USGS)',
    sourceId: S,
    items: [],
    note: 'Batterien (Anoden), Bremsbeläge, Schmierstoffe, Pulvermetallurgie, Feuerfestmaterialien, Stahlerzeugung sowie verteidigungsrelevante Komponenten.',
  },
  prices: [
    {
      label: 'Flockengraphit (US-Importdurchschnittswert)', unit: 'USD/t', sourceId: S,
      points: [{ year: 2021, value: 1330 }, { year: 2022, value: 1200 }, { year: 2023, value: 1080 }, { year: 2024, value: 1050 }, { year: 2025, value: 1000, estimated: true }],
    },
    {
      label: 'Amorpher Graphit (US-Importdurchschnittswert)', unit: 'USD/t', sourceId: S,
      points: [{ year: 2021, value: 629 }, { year: 2022, value: 563 }, { year: 2023, value: 607 }, { year: 2024, value: 535 }, { year: 2025, value: 470, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Chinas Anteil an Naturgraphit-Förderung 2025', value: '≈ 82 %', sourceId: S },
    { label: 'Chinas Anteil Raffination (batteriefähig)', value: '> 90 %', sourceId: 'iea-gcmo26-outlook' },
    { label: 'US-Antidumpingzoll auf chinesisches Anodenmaterial', value: '93,5 % (vorläufig, 2025)', sourceId: S },
    { label: 'Gefährdete Wertschöpfung außerhalb Chinas', value: '> 300 Mrd. USD/Jahr bei vollständiger Unterbrechung', sourceId: 'iea-gcmo26-es' },
    { label: 'Förderung Tansania 2025e', value: '75.000 t (mehr als verdoppelt)', sourceId: S },
  ],
  outlook: {
    statements: [
      { text: 'Die Graphitnachfrage wächst bis 2040 um 50 % bis 90 % (STEPS), getrieben durch Batterien für E-Autos und Speicher.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Im Basisfall zeigt sich eine leichte Versorgungslücke; zahlreiche frühe Projekte könnten sie schließen.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Im Oktober 2025 kündigte China Exportkontrollen für Graphit-Anodenmaterialien sowie Batterieproduktionsausrüstung an.', sourceId: 'iea-gcmo26-es' },
      { text: 'Chinesische Unternehmen bauen SPG-Werke im Ausland (Indonesien in Betrieb; geplant in Finnland, Malaysia, Marokko, Oman, Schweden).', sourceId: S },
    ],
  },
  recycling: {
    text: 'Recycling erfolgt vor allem bei Feuerfestmaterialien (u. a. zu Bremsbelägen und Wärmedämmung). Die hohe Verfügbarkeit von Graphit hemmt Recyclinganstrengungen; Mengenangaben liegen nicht vor.',
    sourceId: S,
  },
  substitution: {
    text: 'Synthetischer Graphit konkurriert mit Naturgraphit in Batterien (wird aber ebenfalls überwiegend in China hergestellt). Silizium-Anteile in Anoden und Hard Carbon (Natrium-Ionen) können den Graphitbedarf langfristig senken.',
    sourceId: S, difficulty: 2,
  },
  priceProxies: [{ symbol: 'SYR.AX', label: 'Syrah Resources (Balama, Mosambik)', kind: 'Aktie' }],
  tradeRestrictions: 3,
};
