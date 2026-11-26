import type { Commodity } from '../types';

export const antimony: Commodity = {
  id: 'antimony',
  name: 'Antimon',
  symbol: 'Sb',
  group: 'Strategisches Nebenmetall',
  tagline: 'Munition, Flammschutz, Bleiakkus, Solarglas – Preis 2025 mehr als verdoppelt',
  description:
    'Antimon wird für Flammschutzmittel, Antimonblei (Bleiakkus, Munition), Zündmittel sowie in Keramik und Glas eingesetzt. China, Russland und Tadschikistan dominieren die Förderung. Nach chinesischen Exportbeschränkungen (2024) und dem Exportverbot in die USA verdoppelte sich der Preis 2024 und erneut 2025 – mit direkter Relevanz für die Munitionsproduktion.',
  keywords: ['antimony', 'antimon', 'stibnite', 'perpetua'],
  productionLabel: 'Bergwerksförderung (Sb-Inhalt)',
  production: {
    unit: 't Sb',
    sourceId: 'usgs-antimony',
    note: 'Viele Länderwerte sind USGS-Schätzungen. US-Produktion 2025 nicht veröffentlicht. „Andere“ = Guatemala, Iran, Laos, Pakistan, Vietnam.',
    years: [
      {
        year: 2024, world: 119000,
        byCountry: [
          { iso2: 'CN', value: 40000 }, { iso2: 'RU', value: 40000 }, { iso2: 'TJ', value: 22000 }, { iso2: 'BO', value: 5300 },
          { iso2: 'MM', value: 4500 }, { iso2: 'TR', value: 3000 }, { iso2: 'AU', value: 1270 }, { iso2: 'KZ', value: 800 },
          { iso2: 'KG', value: 700 }, { iso2: 'MX', value: 600 }, { iso2: 'XX', value: 820 },
        ],
      },
      {
        year: 2025, estimated: true, world: 110000,
        byCountry: [
          { iso2: 'CN', value: 40000 }, { iso2: 'RU', value: 32000 }, { iso2: 'TJ', value: 22000 }, { iso2: 'BO', value: 5000 },
          { iso2: 'MM', value: 4500 }, { iso2: 'TR', value: 3000 }, { iso2: 'AU', value: 1300 }, { iso2: 'KZ', value: 800 },
          { iso2: 'KG', value: 700 }, { iso2: 'MX', value: 600 }, { iso2: 'XX', value: 820 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't Sb',
    sourceId: 'usgs-antimony',
    world: 2000000,
    worldPrefix: '>',
    byCountry: [
      { iso2: 'CN', value: 830000 }, { iso2: 'US', value: 760000 }, { iso2: 'RU', value: 350000 }, { iso2: 'BO', value: 310000 },
      { iso2: 'KG', value: 260000 }, { iso2: 'MM', value: 140000 }, { iso2: 'AU', value: 110000 }, { iso2: 'TR', value: 99000 },
      { iso2: 'CA', value: 78000 }, { iso2: 'TJ', value: 60000 },
    ],
    note: 'USA: unternehmensgemeldete Reserven des Stibnite-Gold-Projekts (Idaho). Australien: JORC-konform 11.000 t.',
  },
  topRefiner: { iso2: 'CN', pct: 74, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 4.28 },
  endUses: {
    scope: 'USA (USGS)',
    sourceId: 'usgs-antimony',
    items: [
      { label: 'Metallprodukte inkl. Flammschutz', pct: 49 }, { label: 'Antimonblei & Munition', pct: 40 }, { label: 'Nichtmetallisch (Keramik, Glas, Gummi)', pct: 11 },
    ],
  },
  prices: [
    {
      label: 'Antimonmetall ≥ 99,65 % (CIF)', unit: 'USD/lb', sourceId: 'usgs-antimony',
      points: [{ year: 2021, value: 5.31 }, { year: 2022, value: 6.18 }, { year: 2023, value: 5.49 }, { year: 2024, value: 10.24 }, { year: 2025, value: 25, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Preis 2025e', value: '25 USD/lb (2023: 5,49)', sourceId: 'usgs-antimony' },
    { label: 'Preisspitze', value: '27,50 USD/lb im Juni 2025, 20,30 im Nov. 2025', sourceId: 'usgs-antimony' },
    { label: 'US-Importabhängigkeit 2025e', value: '91 %', sourceId: 'usgs-antimony' },
    { label: 'Top-Raffinadeland (IEA)', value: 'China, 74 %', sourceId: 'iea-gcmo26-es' },
  ],
  outlook: {
    statements: [
      { text: 'Im Oktober 2025 begann in Idaho der Bau einer Antimonmine, bedingt gefördert mit 80 Mio. USD durch das US-Kriegsministerium; im November startete der Abbau in der Stibnite Hill Mine (Montana).', sourceId: 'usgs-antimony' },
      { text: 'Antimon zählt laut IEA zu den strategischen Nebenmetallen, deren Sicherung für Halbleiter, Rüstung und Energie zunehmend wichtig wird.', sourceId: 'iea-gcmo26-es' },
    ],
  },
  recycling: {
    text: 'Sekundärantimon stammt überwiegend aus Antimonblei aus Altbatterien und geht zurück in die Bleiakku-Industrie. In den USA deckte Recycling 2025 rund 12 % des Verbrauchs.',
    sourceId: 'usgs-antimony', ratePct: 12, rateLabel: 'Recyclinganteil am US-Verbrauch 2025',
  },
  substitution: {
    text: 'Organische Verbindungen und Aluminiumhydroxid ersetzen Antimon als Flammschutz; Chrom-, Zinn-, Titan-, Zink- und Zirkonverbindungen in Emaille und Pigmenten; Calcium/Kupfer/Selen/Zinn-Kombinationen in Bleiakku-Legierungen.',
    sourceId: 'usgs-antimony', difficulty: 2,
  },
  priceProxies: [
    { symbol: 'SMI:antimony', label: 'Antimon-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis', note: 'Privatanleger-Referenzpreis inkl. Händleraufschlag, kein Großhandelspreis' },
    { symbol: 'PPTA', label: 'Perpetua Resources (Stibnite, Idaho)', kind: 'Aktie' },
    { symbol: 'UAMY', label: 'United States Antimony', kind: 'Aktie' },
  ],
  tradeRestrictions: 3,
};

export const tungsten: Commodity = {
  id: 'tungsten',
  name: 'Wolfram',
  symbol: 'W',
  group: 'Strategisches Nebenmetall',
  tagline: 'Hartmetall-Werkzeuge und panzerbrechende Munition – Preis vervielfacht',
  description:
    'Wolfram ist das Metall mit dem höchsten Schmelzpunkt und extrem dicht. Rund 60 % des US-Verbrauchs gehen in Hartmetalle (Zerspanung, Bergbau, Bohrtechnik); dazu kommen Spezialstähle, Elektronik sowie Rüstung (Wuchtgeschosse, Panzerung). China fördert ≈ 79 % und ist zugleich größter Verbraucher. Seit chinesischen Exportkontrollen im Februar 2025 sind die Preise sprunghaft gestiegen.',
  keywords: ['tungsten', 'wolfram', 'ammonium paratungstate', 'almonty', 'sangdong'],
  productionLabel: 'Bergwerksförderung (W-Inhalt)',
  production: {
    unit: 't W',
    sourceId: 'usgs-tungsten',
    note: '„Andere“ = USGS-Position „Other countries“.',
    years: [
      {
        year: 2024, world: 82000,
        byCountry: [
          { iso2: 'CN', value: 67000 }, { iso2: 'VN', value: 3400 }, { iso2: 'KP', value: 1900 }, { iso2: 'BO', value: 1700 },
          { iso2: 'RU', value: 1500 }, { iso2: 'RW', value: 1300 }, { iso2: 'AU', value: 920 }, { iso2: 'AT', value: 840 },
          { iso2: 'ES', value: 700 }, { iso2: 'PT', value: 650 }, { iso2: 'XX', value: 1700 },
        ],
      },
      {
        year: 2025, estimated: true, world: 85000,
        byCountry: [
          { iso2: 'CN', value: 67000 }, { iso2: 'VN', value: 3000 }, { iso2: 'KZ', value: 2400 }, { iso2: 'KP', value: 2000 },
          { iso2: 'RU', value: 2000 }, { iso2: 'BO', value: 1700 }, { iso2: 'RW', value: 1300 }, { iso2: 'AU', value: 1000 },
          { iso2: 'AT', value: 840 }, { iso2: 'ES', value: 800 }, { iso2: 'PT', value: 700 }, { iso2: 'XX', value: 2400 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't W',
    sourceId: 'usgs-tungsten',
    world: 4700000,
    worldPrefix: '>',
    byCountry: [
      { iso2: 'CN', value: 2500000 }, { iso2: 'AU', value: 570000 }, { iso2: 'RU', value: 400000 }, { iso2: 'VN', value: 170000 },
      { iso2: 'ES', value: 66000 }, { iso2: 'KP', value: 29000 }, { iso2: 'XX', value: 963400 },
    ],
    note: 'Australien: JORC-konform 220.000 t. „Andere“ = „Other countries“ (950.000 t) + Österreich + Portugal.',
  },
  topRefiner: { iso2: 'CN', pct: 79, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 0.21 },
  endUses: {
    scope: 'USA (USGS)',
    sourceId: 'usgs-tungsten',
    items: [{ label: 'Hartmetall (Schneid-/Verschleißteile)', pct: 60 }, { label: 'Legierungen, Spezialstähle, Elektronik, Chemie', pct: 40 }],
    note: 'Restgröße 40 % von USGS nicht weiter aufgeschlüsselt.',
  },
  prices: [
    {
      label: 'Konzentrat, Rotterdam (je mtu WO₃)', unit: 'USD/mtu', sourceId: 'usgs-tungsten',
      points: [{ year: 2021, value: 225 }, { year: 2022, value: 275 }, { year: 2023, value: 258 }, { year: 2024, value: 252 }, { year: 2025, value: 380, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Chinas Förderanteil 2025e', value: '≈ 79 % (67.000 von 85.000 t)', sourceId: 'usgs-tungsten' },
    { label: 'APT-Preis Rotterdam 2025', value: '331 → 675 USD/mtu', sourceId: 'usgs-tungsten' },
    { label: 'Preisanstieg 01/2025–04/2026', value: '≈ sechsfach', sourceId: 'iea-gcmo26-es' },
    { label: 'Neue Förderung', value: 'Kasachstan (Boguty) ab 2025: 2.400 t', sourceId: 'usgs-tungsten' },
  ],
  outlook: {
    statements: [
      { text: 'Preise für strategische Nebenmetalle haben sich mehr als verdoppelt; Wolfram stieg zwischen Januar 2025 und April 2026 um das Sechsfache.', sourceId: 'iea-gcmo26-es' },
      { text: 'Luftfahrt und Rüstung sind auf Wolfram angewiesen; es zählt laut IEA zu den Materialien mit der höchsten Risikoexponierung.', sourceId: 'iea-gcmo26-es' },
      { text: 'Mehrere Projekte in Kanada und den USA erhielten Förderung nach dem Defense Production Act; im Oktober 2025 wurde ein Joint Venture Kasachstan–USA angekündigt.', sourceId: 'usgs-tungsten' },
    ],
  },
  recycling: {
    text: 'Wolframschrott (v. a. Hartmetall) wird recycelt; die US-Mengen veröffentlicht USGS aus Vertraulichkeitsgründen nicht.',
    sourceId: 'usgs-tungsten',
  },
  substitution: {
    text: 'Hartmetall-Alternativen (Molybdän-, Niob-, Titancarbid, Keramik, Cermets) reduzieren meist nur den Wolframanteil. In Wuchtgeschossen können abgereichertes Uran oder gehärteter Stahl ersetzen – mit Kosten- oder Leistungsnachteilen.',
    sourceId: 'usgs-tungsten', difficulty: 3,
  },
  priceProxies: [{ symbol: 'ALM', label: 'Almonty Industries (Sangdong, Südkorea)', kind: 'Aktie' }],
  tradeRestrictions: 3,
};
