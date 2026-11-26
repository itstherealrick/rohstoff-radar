import type { Commodity } from '../types';

export const gallium: Commodity = {
  id: 'gallium',
  name: 'Gallium',
  symbol: 'Ga',
  group: 'Strategisches Nebenmetall',
  tagline: 'Halbleiter (GaN/GaAs) für Radar, 5G, Leistungselektronik – 99 % aus China',
  description:
    'Gallium wird als Nebenprodukt der Aluminiumoxid- (Bauxit) und Zinkverarbeitung gewonnen. China produzierte 2025 rund 99 % des primären Rohgalliums. Galliumnitrid (GaN) und Galliumarsenid (GaAs) sind unverzichtbar für Radar, Satelliten, 5G-Funk und effiziente Leistungselektronik – für viele militärische Anwendungen gibt es keinen gleichwertigen Ersatz.',
  keywords: ['gallium', 'gallium nitride', 'gaas', 'galliumnitrid'],
  productionLabel: 'Primärproduktion Rohgallium (niedrige Reinheit)',
  production: {
    unit: 'kg Ga',
    sourceId: 'usgs-gallium',
    note: 'Japan und Russland: USGS-Schätzungen. Produktionskapazität 2025: weltweit ≈ 1.700 t, davon China ≈ 1.600 t.',
    years: [
      { year: 2024, world: 848000, byCountry: [{ iso2: 'CN', value: 839000 }, { iso2: 'RU', value: 6000 }, { iso2: 'JP', value: 3000 }] },
      { year: 2025, estimated: true, world: 900000, byCountry: [{ iso2: 'CN', value: 900000 }, { iso2: 'RU', value: 6000 }, { iso2: 'JP', value: 3000 }] },
    ],
  },
  topRefiner: { iso2: 'CN', pct: 99, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 0.36 },
  endUses: {
    scope: 'USA (USGS)',
    sourceId: 'usgs-gallium',
    items: [{ label: 'Integrierte Schaltungen (ICs)', pct: 73 }, { label: 'Optoelektronik (LED, Laser, Solar)', pct: 26 }, { label: 'Sonstige', pct: 1 }],
  },
  prices: [
    {
      label: 'Galliummetall (US-Importdurchschnittswert)', unit: 'USD/kg', sourceId: 'usgs-gallium',
      points: [{ year: 2021, value: 277 }, { year: 2022, value: 432 }, { year: 2023, value: 365 }, { year: 2024, value: 439 }, { year: 2025, value: 580, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Chinas Anteil Primärproduktion', value: '99 % (2025)', sourceId: 'usgs-gallium' },
    { label: 'Preisaufschlag Europa vs. China', value: '≈ 5-fach', sourceId: 'iea-gcmo26-es' },
    { label: 'Chinesischer Exportstopp in die USA', value: 'Dez. 2024; im Nov. 2025 für 1 Jahr aufgehoben', sourceId: 'usgs-gallium' },
    { label: 'US-Importpreis 2025e', value: '580 USD/kg (+30 %)', sourceId: 'usgs-gallium' },
    { label: 'Marktgröße (IEA)', value: '≈ 0,36 Mrd. USD', sourceId: 'iea-gcmo26-es' },
  ],
  outlook: {
    statements: [
      { text: 'Gallium gehört laut IEA-Risikobewertung zu den am stärksten exponierten Materialien – hohe Konzentration, begrenzte Substitution, strategische Anwendungen in Halbleitern und Rüstung.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Halbleiter, Robotik und KI treiben die nächste Innovationswelle; die Sicherung von Gallium, Germanium, Indium und Antimon wird wichtiger.', sourceId: 'iea-gcmo26-es' },
      { text: 'Neue Galliumprojekte wurden u. a. in Australien, Kanada, Griechenland, Kasachstan und Südkorea angekündigt.', sourceId: 'usgs-gallium' },
    ],
  },
  recycling: {
    text: 'Kein Recycling von Altschrott. Erhebliche Mengen Neuschrott aus der GaAs-Fertigung werden aufbereitet, um hochreines Gallium zurückzugewinnen.',
    sourceId: 'usgs-gallium', ratePct: 0, rateLabel: 'Altschrott-Recycling',
  },
  substitution: {
    text: 'In vielen Rüstungsanwendungen gibt es keinen effektiven Ersatz für GaAs/GaN. Silizium-CMOS konkurriert in Mobilfunk-Verstärkern, Indiumphosphid bei bestimmten Laserdioden, Silizium-Germanium in Heterobipolartransistoren.',
    sourceId: 'usgs-gallium', difficulty: 3,
  },
  priceProxies: [
    { symbol: 'SMI:gallium', label: 'Gallium-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis', note: 'Privatanleger-Referenzpreis inkl. Händleraufschlag, kein Großhandelspreis' },
    { symbol: 'REMX', label: 'VanEck Rare Earth & Strategic Metals ETF', kind: 'ETF' },
  ],
  tradeRestrictions: 3,
};

export const germanium: Commodity = {
  id: 'germanium',
  name: 'Germanium',
  symbol: 'Ge',
  group: 'Strategisches Nebenmetall',
  tagline: 'Glasfaser, Infrarotoptik (Nachtsicht), Weltraum-Solarzellen',
  description:
    'Germanium fällt als Nebenprodukt der Zinkverhüttung und aus Kohleflugasche an. China ist der führende Produzent und Exporteur. Germanium ist zentral für Glasfaserkabel, Infrarotoptiken (Wärmebild/Nachtsicht in Rüstung) und Mehrfachsolarzellen für Satelliten. Globale Produktionsdaten werden kaum veröffentlicht.',
  keywords: ['germanium'],
  productionLabel: 'Chinesische Exporte Germaniummetall (Jan.–Sept.)',
  production: {
    unit: 'kg Ge',
    sourceId: 'usgs-germanium',
    note: 'Keine belastbaren globalen Produktionsdaten verfügbar. Dargestellt: Chinas gemeldete Exporte von Germaniummetall jeweils Januar–September.',
    years: [
      { year: 2023, world: 36656, byCountry: [{ iso2: 'CN', value: 36656 }] },
      { year: 2024, world: 18787, byCountry: [{ iso2: 'CN', value: 18787 }] },
      { year: 2025, world: 7520, byCountry: [{ iso2: 'CN', value: 7520 }] },
    ],
  },
  topRefiner: { iso2: 'CN', pct: 74, year: 2025, sourceId: 'iea-gcmo26-es', marketSizeBnUsd: 0.4 },
  endUses: {
    scope: 'USA (USGS, Rangfolge ohne Anteile)',
    sourceId: 'usgs-germanium',
    items: [],
    note: 'In absteigender Reihenfolge: Glasfaser, Infrarotoptik, Halbleiter & Solarzellen, Strahlungsdetektoren.',
  },
  prices: [
    {
      label: 'Germaniummetall ≥ 99,999 % (Europa)', unit: 'USD/kg', sourceId: 'usgs-germanium',
      points: [{ year: 2021, value: 1187 }, { year: 2022, value: 1294 }, { year: 2023, value: 1392 }, { year: 2024, value: 1991 }, { year: 2025, value: 4100, estimated: true }],
    },
    {
      label: 'Germaniumdioxid (Europa)', unit: 'USD/kg', sourceId: 'usgs-germanium',
      points: [{ year: 2021, value: 770 }, { year: 2022, value: 828 }, { year: 2023, value: 883 }, { year: 2024, value: 1281 }, { year: 2025, value: 2500, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Preis Ge-Metall 2025e vs. 2023', value: '4.100 vs. 1.392 USD/kg (≈ ×3)', sourceId: 'usgs-germanium' },
    { label: 'Chinas Ge-Metallexporte 1–9/2025', value: '7.520 kg (2023: 36.656 kg)', sourceId: 'usgs-germanium' },
    { label: 'Preisaufschlag Europa vs. China', value: '≈ 3-fach', sourceId: 'iea-gcmo26-es' },
    { label: 'Top-Raffinadeland (IEA)', value: 'China, 74 %', sourceId: 'iea-gcmo26-es' },
  ],
  outlook: {
    statements: [
      { text: 'Germanium zählt zu den Materialien mit der höchsten Risikoexponierung; für Hochleistungs-Glasfaser gibt es kaum Substitute.', sourceId: 'iea-gcmo26-outlook' },
      { text: 'Die US-Regierung kündigte 2025 Förderinitiativen über 1 Mrd. USD an, u. a. zur Gewinnung von Germanium als Nebenprodukt bestehender Industrieprozesse.', sourceId: 'usgs-germanium' },
      { text: 'Buntmetallhütten (Zink, Kupfer, Blei) sind strategische Knotenpunkte für Nebenprodukte wie Germanium und Gallium – sie stehen aber durch historisch niedrige Schmelzlöhne unter Druck.', sourceId: 'iea-gcmo26-es' },
    ],
  },
  recycling: {
    text: 'Neuschrott aus der Infrarotoptik-Fertigung wird routinemäßig recycelt; ebenso IR-Linsen aus ausgemusterter Militärtechnik, Abfälle der Glasfaserproduktion und Ge-Wafer von Solarzellen. Verlässliche Mengen liegen nicht vor.',
    sourceId: 'usgs-germanium',
  },
  substitution: {
    text: 'Silizium oder GaAs ersetzen Germanium in einigen Elektronikanwendungen; Chalkogenidglas in Infrarotanwendungen; Antimon und Titan als Polymerisationskatalysatoren.',
    sourceId: 'usgs-germanium', difficulty: 2,
  },
  priceProxies: [
    { symbol: 'SMI:germanium', label: 'Germanium-Metall, Händler-Referenzpreis (USD/kg)', kind: 'Händlerpreis', note: 'Privatanleger-Referenzpreis inkl. Händleraufschlag, kein Großhandelspreis' },
    { symbol: 'UMI.BR', label: 'Umicore (Germanium-Verarbeitung, Belgien)', kind: 'Aktie' },
    { symbol: 'TECK', label: 'Teck Resources (Germanium aus Zinkhütte Trail)', kind: 'Aktie' },
  ],
  tradeRestrictions: 3,
};
