import type { Commodity } from '../types';

const S = 'usgs-nickel';

export const nickel: Commodity = {
  id: 'nickel',
  name: 'Nickel',
  symbol: 'Ni',
  group: 'Batteriemetall',
  tagline: 'Edelstahl und Hochenergie-Kathoden (NMC) – dominiert von Indonesien',
  description:
    'Nickel wird überwiegend für Edelstahl verwendet; Batterien (NMC/NCA-Kathoden) sind der Wachstumsmarkt. Indonesien hat sich durch ein Erzexportverbot und massive (meist chinesisch finanzierte) Hüttenkapazitäten zum dominanten Produzenten entwickelt. Das Überangebot drückt seit 2022 die Preise und führt zur Schließung von Minen u. a. in Australien.',
  keywords: ['nickel', 'nmc', 'stainless', 'edelstahl', 'laterite', 'hpal', 'ferronickel', 'matte'],
  productionLabel: 'Bergwerksförderung (Ni-Inhalt)',
  production: {
    unit: 't Ni',
    sourceId: S,
    years: [
      {
        year: 2024, world: 3710000,
        byCountry: [
          { iso2: 'ID', value: 2310000 }, { iso2: 'PH', value: 354000 }, { iso2: 'RU', value: 205000 }, { iso2: 'CA', value: 125000 },
          { iso2: 'NC', value: 116000 }, { iso2: 'CN', value: 115000 }, { iso2: 'AU', value: 98000 }, { iso2: 'BR', value: 67500 },
          { iso2: 'US', value: 7490 }, { iso2: 'XX', value: 308000 },
        ],
      },
      {
        year: 2025, estimated: true, world: 3900000,
        byCountry: [
          { iso2: 'ID', value: 2600000 }, { iso2: 'PH', value: 270000 }, { iso2: 'RU', value: 200000 }, { iso2: 'CA', value: 140000 },
          { iso2: 'NC', value: 140000 }, { iso2: 'CN', value: 120000 }, { iso2: 'BR', value: 70000 }, { iso2: 'AU', value: 45000 },
          { iso2: 'US', value: 10000 }, { iso2: 'XX', value: 290000 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't Ni',
    sourceId: S,
    world: 140000000,
    worldPrefix: '>',
    byCountry: [
      { iso2: 'ID', value: 62000000 }, { iso2: 'AU', value: 25000000 }, { iso2: 'BR', value: 16000000 }, { iso2: 'RU', value: 8300000 },
      { iso2: 'NC', value: 7100000 }, { iso2: 'PH', value: 4800000 }, { iso2: 'CN', value: 4400000 }, { iso2: 'CA', value: 2200000 },
      { iso2: 'XX', value: 9440000 },
    ],
    note: 'Australien: davon JORC-konform 11 Mio. t. „Andere“ = USA (0,34 Mio. t) + „Other countries“ (>9,1 Mio. t). Globale Ressourcen >350 Mio. t; Meeresboden-Vorkommen ≈ 4,5 Mrd. t.',
  },
  topRefiner: { iso2: 'ID', pct: 45, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 60.22 },
  endUses: {
    scope: 'USA (USGS) – global dominiert ebenfalls Edelstahl',
    sourceId: S,
    items: [
      { label: 'Edelstahl, legierte Stähle & Ni-Legierungen', pct: 85 },
      { label: 'Galvanik, Katalysatoren, Chemie u. a.', pct: 15 },
    ],
    note: 'USGS: Edelstahl/Legierungen „typischerweise mehr als 85 %“ des US-Verbrauchs; Rest als Restgröße dargestellt.',
  },
  prices: [
    {
      label: 'LME Cash', unit: 'USD/t', sourceId: S,
      points: [{ year: 2021, value: 18476 }, { year: 2022, value: 25815 }, { year: 2023, value: 21495 }, { year: 2024, value: 16812 }, { year: 2025, value: 15000, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2025e', value: '3,9 Mio. t (+5 %)', sourceId: S },
    { label: 'Anteil Indonesien 2025e', value: '≈ 67 % der Förderung', sourceId: S, hint: '2,6 von 3,9 Mio. t' },
    { label: 'Top-Raffinadeland', value: 'Indonesien, 45 % (2025)', sourceId: 'iea-gcmo26-es' },
    { label: 'Marktüberschuss (INSG)', value: '2024: 182 kt; 1–9/2025: 189 kt', sourceId: S },
    { label: 'Förderung Australien 2025e', value: '−54 % (Minen stillgelegt)', sourceId: S },
    { label: 'Nachfrage bis 2040', value: '+50 % bis +90 % (Spanne für Ni, Graphit, SE; IEA STEPS)', sourceId: 'iea-gcmo26-outlook' },
  ],
  outlook: {
    statements: [
      { text: 'Die Nachfrage nach Nickel, Graphit und Seltenen Erden wächst bis 2040 jeweils um 50 % bis 90 % (STEPS).', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Im Basisfall zeigt sich eine leichte Versorgungslücke; kommen frühe Projekte planmäßig hinzu (High-Production-Case), wäre die Nachfrage in fast allen Szenarien gedeckt.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Indonesien lieferte – wie China bei anderen Mineralen – nahezu das gesamte Angebotswachstum; die Explorationsausgaben für Nickel sanken 2025 um rund 40–45 %.', sourceId: 'iea-gcmo26-es' },
    ],
    balance: {
      unit: 't Ni (Primärnickel-Marktsaldo, INSG)',
      sourceId: S,
      rows: [{ year: 2022, surplus: 98500 }, { year: 2023, surplus: 170000 }, { year: 2024, surplus: 182000 }],
      note: 'Zusätzlich: 189.000 t Überschuss in den ersten 9 Monaten 2025 (Vorjahreszeitraum: 107.000 t).',
    },
  },
  recycling: {
    text: 'Sekundärnickel stammt überwiegend aus Edelstahlschrott und wird wieder zu Edelstahl/Legierungen. In den USA deckte Schrott 2025 rund 60 % des scheinbaren Verbrauchs. Batterierecycling von Nickel steht laut IEA noch am Anfang, soll aber rasch wachsen.',
    sourceId: S, ratePct: 60, rateLabel: 'Anteil Schrott am US-Verbrauch 2025',
  },
  substitution: {
    text: 'In Batterien verdrängt nickelfreies LFP (Lithium-Eisenphosphat) zunehmend NMC – v. a. in Speichern und Standard-E-Autos. Im Bau ersetzen nickelarme Duplex- oder hochchromhaltige Stähle austenitische Sorten; Titanlegierungen ersetzen Ni-Legierungen in korrosiven Umgebungen.',
    sourceId: S, difficulty: 1,
  },
  priceProxies: [
    { symbol: 'EM:109.LNKT', label: 'LME Nickel, 3 Monate (USD/t)', kind: 'Börsenpreis', note: 'London Metal Exchange, Tagesschluss' },
    { symbol: 'EM:113.nim', label: 'Nickel-Future, Shanghai Futures Exchange (CNY/t)', kind: 'Börsenpreis' },
    { symbol: 'VALE', label: 'Vale (großer westlicher Nickelproduzent)', kind: 'Aktie' },
    { symbol: 'NIC.AX', label: 'Nickel Industries (Indonesien-Hütten)', kind: 'Aktie' },
  ],
  tradeRestrictions: 2,
};
