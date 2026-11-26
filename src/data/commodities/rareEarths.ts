import type { Commodity } from '../types';

const S = 'usgs-ree';

export const rareEarths: Commodity = {
  id: 'rare-earths',
  name: 'Seltene Erden',
  symbol: 'SE (NdPr, Dy, Tb)',
  group: 'Magnet-/Seltene Erden',
  tagline: 'Permanentmagnete für E-Motoren, Windkraft, Robotik und Rüstung',
  description:
    'Seltene Erden (Lanthanoide + Yttrium) sind geologisch nicht selten, aber selten in abbauwürdiger Konzentration. Entscheidend sind die Magnetmetalle Neodym und Praseodym (NdPr) sowie die schweren Seltenen Erden Dysprosium und Terbium, die NdFeB-Magnete hitzebeständig machen. China kontrolliert rund 70 % der Förderung, ~85 % der Raffination und den Großteil der Magnetproduktion – und setzt Exportkontrollen seit 2025 gezielt als Machtinstrument ein.',
  keywords: ['rare earth', 'rare-earth', 'seltene erden', 'seltenen erden', 'ndpr', 'neodym', 'neodymium', 'praseodym', 'dysprosium', 'terbium', 'samarium', 'magnet', 'lynas', 'mp materials', 'mountain pass', 'yttrium'],
  productionLabel: 'Bergwerksförderung (SEO-Äquivalent)',
  production: {
    unit: 't SEO',
    sourceId: S,
    note: 'Myanmar, Madagaskar, Malaysia, Thailand, Vietnam: von USGS aus chinesischen Importdaten geschätzt. „Andere“ = „Other“ + Malaysia + Vietnam.',
    years: [
      {
        year: 2024, world: 380000,
        byCountry: [
          { iso2: 'CN', value: 270000 }, { iso2: 'US', value: 45500 }, { iso2: 'AU', value: 29000 }, { iso2: 'MM', value: 27000 },
          { iso2: 'IN', value: 2900 }, { iso2: 'RU', value: 2600 }, { iso2: 'TH', value: 2100 }, { iso2: 'NG', value: 1500 },
          { iso2: 'MG', value: 1400 }, { iso2: 'BR', value: 560 }, { iso2: 'XX', value: 1440 },
        ],
      },
      {
        year: 2025, estimated: true, world: 390000,
        byCountry: [
          { iso2: 'CN', value: 270000 }, { iso2: 'US', value: 51000 }, { iso2: 'AU', value: 29000 }, { iso2: 'MM', value: 22000 },
          { iso2: 'TH', value: 4800 }, { iso2: 'IN', value: 2900 }, { iso2: 'MG', value: 2700 }, { iso2: 'RU', value: 2600 },
          { iso2: 'BR', value: 2000 }, { iso2: 'NG', value: 1500 }, { iso2: 'XX', value: 810 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't SEO',
    sourceId: S,
    world: 75000000,
    worldPrefix: '>',
    byCountry: [
      { iso2: 'CN', value: 44000000 }, { iso2: 'BR', value: 11000000 }, { iso2: 'AU', value: 6300000 }, { iso2: 'RU', value: 3800000 },
      { iso2: 'VN', value: 3500000 }, { iso2: 'US', value: 1900000 }, { iso2: 'GL', value: 1500000 }, { iso2: 'TZ', value: 890000 },
      { iso2: 'ZA', value: 860000 }, { iso2: 'CA', value: 830000 }, { iso2: 'MY', value: 710000 },
    ],
    note: 'Australien: JORC-konform 3,3 Mio. t. Für Myanmar, Indien, Madagaskar, Nigeria, Thailand keine Reservedaten verfügbar.',
  },
  topRefiner: { iso2: 'CN', pct: 85, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 6.4 },
  endUses: {
    scope: 'qualitativ (USGS)',
    sourceId: S,
    items: [],
    note: 'Wichtigste globale Anwendung: Magnete. Weitere: Katalysatoren (größte US-Anwendung), Batterien, Keramik & Glas, Metallurgie/Legierungen, Poliermittel.',
  },
  prices: [
    {
      label: 'NdPr-Oxid ≥ 99 % (FOB)', unit: 'USD/kg', sourceId: S,
      points: [{ year: 2021, value: 92 }, { year: 2022, value: 124 }, { year: 2023, value: 75 }, { year: 2024, value: 55 }, { year: 2025, value: 69, estimated: true }],
    },
    {
      label: 'Neodymoxid ≥ 99,5 %', unit: 'USD/kg', sourceId: S,
      points: [{ year: 2021, value: 98 }, { year: 2022, value: 134 }, { year: 2023, value: 78 }, { year: 2024, value: 56 }, { year: 2025, value: 73, estimated: true }],
    },
    {
      label: 'Praseodymoxid ≥ 99,99 %', unit: 'USD/kg', sourceId: S,
      points: [{ year: 2021, value: 93 }, { year: 2022, value: 128 }, { year: 2023, value: 76 }, { year: 2024, value: 56 }, { year: 2025, value: 74, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2025e', value: '390.000 t SEO, China 270.000 t (≈ 69 %)', sourceId: S },
    { label: 'Chinas Anteil Raffination', value: '85 % (2025, rückläufig dank USA/Malaysia)', sourceId: 'iea-gcmo26-es' },
    { label: 'Preisaufschlag Europa vs. China (Dy, Tb)', value: '≈ 5-fach', sourceId: 'iea-gcmo26-es' },
    { label: 'Gefährdete Wertschöpfung außerhalb Chinas', value: '≈ 6,5 Bio. USD/Jahr bei voller Umsetzung der Kontrollen', sourceId: 'iea-gcmo26-es' },
    { label: 'Investitionsbedarf Diversifizierung', value: '≈ 60 Mrd. USD über 10 Jahre', sourceId: 'iea-gcmo26-es' },
    { label: 'SE-Kosten am Fahrzeugwert', value: '< 1 % (≈ 40 % der Magnetkosten)', sourceId: 'iea-gcmo26-es' },
  ],
  outlook: {
    statements: [
      { text: 'Die Nachfrage nach Seltenen Erden (Magnetelemente) wächst bis 2040 um 50 % bis 90 % (STEPS) – getrieben durch E-Mobilität, Windkraft und Hochleistungsmotoren.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Bis 2035 könnten angekündigte Bergbauprojekte außerhalb Chinas knapp 50 kt liefern; geplante Raffination liegt unter 40 kt (v. a. Malaysia, USA), Metalle/Legierungen/Magnete nur bei ≈ 18 kt – der Engpass liegt in der Weiterverarbeitung.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Eine Verdreifachung der SE-Preise würde die Kosten eines Autos nur um ≈ 0,1 % erhöhen – Abnehmer könnten höhere Preise für diversifizierte Lieferketten tragen.', sourceId: 'iea-gcmo26-es' },
      { text: 'Die Korngrenzendiffusion (Grain Boundary Diffusion), Schlüsseltechnologie für Hochleistungsmagnete, ist stark patentiert; außerhalb Chinas gibt es nur einen Ausrüster.', sourceId: 'iea-gcmo26-es' },
    ],
  },
  recycling: {
    text: 'Bisher werden nur begrenzte Mengen aus Batterien, Permanentmagneten und Leuchtstofflampen zurückgewonnen. Laut IEA kann Magnetrecycling künftig von wachsenden Rückläufen aus frühen E-Autos und Windturbinen profitieren.',
    sourceId: S,
  },
  substitution: {
    text: 'Substitute sind für viele Anwendungen verfügbar, aber meist weniger leistungsfähig (USGS). Beispiele: Ferritmagnete, fremderregte Synchronmotoren (EESM) oder Asynchronmotoren ohne Magnete, Reduktion von Dy/Tb durch Korngrenzendiffusion.',
    sourceId: S, difficulty: 3,
  },
  priceProxies: [
    { symbol: 'SMI:neodymium', label: 'Neodym-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis', note: 'Privatanleger-Referenzpreis inkl. Händleraufschlag, kein Großhandelspreis' },
    { symbol: 'SMI:praseodymium', label: 'Praseodym-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis' },
    { symbol: 'SMI:dysprosium', label: 'Dysprosium-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis' },
    { symbol: 'SMI:terbium', label: 'Terbium-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis' },
    { symbol: 'REMX', label: 'VanEck Rare Earth & Strategic Metals ETF', kind: 'ETF' },
    { symbol: 'MP', label: 'MP Materials (größter US-Produzent)', kind: 'Aktie' },
    { symbol: 'LYC.AX', label: 'Lynas (größter Produzent außerhalb Chinas)', kind: 'Aktie' },
  ],
  tradeRestrictions: 3,
};
