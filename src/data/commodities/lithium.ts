import type { Commodity } from '../types';

const S = 'usgs-lithium';

export const lithium: Commodity = {
  id: 'lithium',
  name: 'Lithium',
  symbol: 'Li',
  group: 'Batteriemetall',
  tagline: 'Kernrohstoff jeder Lithium-Ionen-Batterie – E-Autos und Stromspeicher',
  description:
    'Rund 88 % des weltweiten Lithiums fließen in Batterien. Gefördert wird vor allem in Australien (Hartgestein/Spodumen), Chile und Argentinien (Salzlaken) sowie zunehmend in China, Simbabwe und Mali. Die chemische Weiterverarbeitung zu Carbonat/Hydroxid ist stark in China konzentriert. Der Markt ist extrem zyklisch: Nach dem Preisboom 2022 folgte ein Überangebot, seit Mitte 2025 erholen sich die Preise durch den Speicherboom.',
  keywords: ['lithium', 'spodumene', 'spodumen', 'lepidolite', 'brine', 'lithiumcarbonat', 'lithium carbonate', 'hydroxide', 'albemarle', 'sqm', 'pilbara', 'ganfeng', 'tianqi'],
  productionLabel: 'Bergwerksförderung (Li-Inhalt, ohne USA)',
  production: {
    unit: 't Li',
    sourceId: S,
    note: 'US-Produktion von USGS nicht veröffentlicht (Betriebsgeheimnis). 2024er Werte für Argentinien und Chile sind gemeldete Werte.',
    years: [
      {
        year: 2024, world: 222000,
        byCountry: [
          { iso2: 'AU', value: 82700 }, { iso2: 'CL', value: 48900 }, { iso2: 'CN', value: 41400 }, { iso2: 'ZW', value: 20000 },
          { iso2: 'AR', value: 13800 }, { iso2: 'BR', value: 10200 }, { iso2: 'CA', value: 4820 }, { iso2: 'ML', value: 770 },
          { iso2: 'PT', value: 380 },
        ],
      },
      {
        year: 2025, estimated: true, world: 290000,
        byCountry: [
          { iso2: 'AU', value: 92000 }, { iso2: 'CN', value: 62000 }, { iso2: 'CL', value: 56000 }, { iso2: 'ZW', value: 28000 },
          { iso2: 'AR', value: 23000 }, { iso2: 'BR', value: 12000 }, { iso2: 'ML', value: 9400 }, { iso2: 'CA', value: 5600 },
          { iso2: 'PT', value: 380 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't Li',
    sourceId: S,
    world: 37000000,
    byCountry: [
      { iso2: 'CL', value: 9200000 }, { iso2: 'AU', value: 8400000 }, { iso2: 'CN', value: 4600000 }, { iso2: 'AR', value: 4400000 },
      { iso2: 'US', value: 4400000 }, { iso2: 'CA', value: 1600000 }, { iso2: 'BR', value: 540000 }, { iso2: 'ZW', value: 500000 },
      { iso2: 'ML', value: 370000 }, { iso2: 'XX', value: 2460000 },
    ],
    note: 'Australien: 8,4 Mio. t; davon JORC-konform 5,1 Mio. t. „Andere“ = Portugal (60 kt) + „Other countries“ (2,4 Mio. t). Weltweite gemessene und angezeigte Ressourcen: ≈ 150 Mio. t.',
  },
  topRefiner: { iso2: 'CN', pct: 74, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 28.85 },
  endUses: {
    scope: 'weltweit (Schätzung USGS)',
    sourceId: S,
    items: [
      { label: 'Batterien', pct: 88 }, { label: 'Keramik & Glas', pct: 4 }, { label: 'Schmierfette', pct: 2 },
      { label: 'Luftbehandlung', pct: 1 }, { label: 'Stranggießpulver', pct: 1 }, { label: 'Medizin', pct: 1 }, { label: 'Sonstige', pct: 3 },
    ],
  },
  prices: [
    {
      label: 'Lithiumcarbonat, Batteriequalität (Kontrakt/Spot, real)', unit: 'USD/t', sourceId: S,
      points: [{ year: 2021, value: 11700 }, { year: 2022, value: 63700 }, { year: 2023, value: 39000 }, { year: 2024, value: 11800 }, { year: 2025, value: 9000, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2025e (ohne USA)', value: '290.000 t Li (+31 %)', sourceId: S },
    { label: 'Weltverbrauch 2025e', value: '263.000 t Li (+20 %)', sourceId: S },
    { label: 'Chinas Anteil Raffination', value: '74 % (2025)', sourceId: 'iea-gcmo26-es' },
    { label: 'Nachfrage bis 2040', value: 'mehr als Verdreifachung (IEA STEPS)', sourceId: 'iea-gcmo26-outlook' },
    { label: 'Preisentwicklung 01/2025–04/2026', value: 'mehr als verdoppelt', sourceId: 'iea-gcmo26-es' },
    { label: 'Investitionen Lithiumunternehmen 2025', value: '≈ −40 %', sourceId: 'iea-gcmo26-es' },
  ],
  outlook: {
    statements: [
      { text: 'Lithium zeigt das stärkste Nachfragewachstum aller Schlüsselminerale und steigt bis 2040 um mehr als das Dreifache (STEPS).', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Die Lithiumnachfrage wuchs in den letzten zwei Jahren um durchschnittlich rund 25 % pro Jahr; die globale Batterienachfrage stieg 2025 um über 35 % auf mehr als 1,5 TWh – mit Batteriespeichern als wichtigem Treiber.', sourceId: 'iea-gcmo26-market' },
      { text: 'Laut Projektpipeline bleibt ein Angebotsdefizit bis 2035 bestehen, auch wenn sich der Ausblick verbessert hat.', sourceId: 'iea-gcmo26-es' },
      { text: 'Die geplante Kathodenproduktion außerhalb Chinas entspricht nur etwa einem Drittel der projizierten Lithium-Bergbaukapazität – die Weiterverarbeitung ist der Engpass.', sourceId: 'iea-gcmo26-es' },
      { text: 'Lateinamerika liefert rund ein Viertel des globalen Lithiums; der Output soll bis Ende des Jahrzehnts um fast 50 % wachsen.', sourceId: 'iea-gcmo26-es' },
    ],
    balance: {
      unit: 't Li',
      sourceId: S,
      rows: [
        { year: 2024, production: 222000, consumption: 220000 },
        { year: 2025, production: 290000, consumption: 263000 },
      ],
      note: 'Produktion ohne USA. Differenz ist kein exakter Marktsaldo (Lagerbewegungen, Verluste, US-Produktion).',
    },
  },
  recycling: {
    text: 'Batterierecycling-Anlagen wurden 2025 weiter ausgebaut; Autohersteller und Recycler gehen Partnerschaften ein. Laut IEA befindet sich Lithium-Recycling noch in einem frühen Stadium, soll aber schnell wachsen. China hält über drei Viertel der globalen Vorbehandlungs- und 90 % der Materialrückgewinnungskapazität für Batterien.',
    sourceId: 'iea-gcmo26-es',
  },
  substitution: {
    text: 'In Batterien gibt es kurzfristig kaum Ersatz für Lithium; Natrium-Ionen-Batterien sind eine aufkommende Alternative für Speicher und günstige Fahrzeuge. In Keramik, Glas und Schmierfetten ist Substitution möglich (z. B. Natrium-/Kaliumflussmittel, Calcium- und Aluminiumseifen).',
    sourceId: S, difficulty: 3,
  },
  priceProxies: [
    { symbol: 'EM:225.lcm', label: 'Lithiumcarbonat-Future, Guangzhou Futures Exchange (CNY/t)', kind: 'Börsenpreis', note: 'Börsenpreis für Lithiumcarbonat in China, Hauptkontrakt, Tagesschluss' },
    { symbol: 'LTH=F', label: 'Lithiumhydroxid CIF China/Japan/Korea, CME (USD/kg)', kind: 'Future', note: 'Wenig gehandelt – oft nur letzter Abrechnungspreis' },
    { symbol: 'LIT', label: 'Global X Lithium & Battery Tech ETF', kind: 'ETF' },
    { symbol: 'ALB', label: 'Albemarle (größter westlicher Produzent)', kind: 'Aktie' },
  ],
  tradeRestrictions: 1,
};
