import type { Commodity } from '../types';

const S = 'usgs-manganese';

export const manganese: Commodity = {
  id: 'manganese',
  name: 'Mangan',
  symbol: 'Mn',
  group: 'Basismetall',
  tagline: 'Unverzichtbar für Stahl – und zunehmend für Batteriekathoden',
  description:
    'Der Großteil des Mangans geht in die Stahlherstellung (als Ferromangan und Silicomangan); einen gleichwertigen Ersatz gibt es laut USGS in den Hauptanwendungen nicht. Gefördert wird vor allem in Südafrika, Gabun, Ghana und Australien – Südafrika verfügt über rund 70 % der weltweiten Ressourcen. Für Batterien wird hochreines Mangansulfat benötigt, dessen Produktion laut IEA zu über 95 % in China liegt.',
  keywords: ['manganese', 'mangan', 'ferromanganese', 'silicomanganese', 'manganese sulphate', 'manganese sulfate', 'south32', 'eramet', 'comilog', 'groote eylandt', 'gemco'],
  productionLabel: 'Bergwerksförderung (Mn-Inhalt)',
  production: {
    unit: 'kt Mn',
    sourceId: S,
    note: 'Manganinhalt. Australien 2024 geschätzt; die USGS hat die Werte 2024 für Australien und Ghana deutlich revidiert. „Andere“ = USGS-Position „Other countries“.',
    years: [
      {
        year: 2024, world: 18700,
        byCountry: [
          { iso2: 'ZA', value: 7490 }, { iso2: 'GA', value: 4640 }, { iso2: 'AU', value: 1600 }, { iso2: 'GH', value: 1280 },
          { iso2: 'IN', value: 731 }, { iso2: 'BR', value: 705 }, { iso2: 'CN', value: 690 }, { iso2: 'CI', value: 340 },
          { iso2: 'XX', value: 1240 },
        ],
      },
      {
        year: 2025, estimated: true, world: 20000,
        byCountry: [
          { iso2: 'ZA', value: 7600 }, { iso2: 'GA', value: 5000 }, { iso2: 'GH', value: 2000 }, { iso2: 'AU', value: 1600 },
          { iso2: 'BR', value: 800 }, { iso2: 'IN', value: 790 }, { iso2: 'CN', value: 700 }, { iso2: 'CI', value: 350 },
          { iso2: 'XX', value: 1300 },
        ],
      },
    ],
  },
  reserves: {
    unit: 'kt Mn',
    sourceId: S,
    world: 1800000,
    byCountry: [
      { iso2: 'AU', value: 580000 }, { iso2: 'ZA', value: 550000 }, { iso2: 'BR', value: 300000 }, { iso2: 'CN', value: 260000 },
      { iso2: 'GA', value: 61000 }, { iso2: 'IN', value: 34000 }, { iso2: 'GH', value: 13000 },
    ],
    note: 'Australien: JORC-konforme Reserven 110 Mio. t. Für die Elfenbeinküste weist die USGS keine Reserven aus, für übrige Länder „gering“. Südafrika hält rund 70 % der weltweiten Ressourcen.',
  },
  topRefiner: { iso2: 'CN', pct: 95, year: 2025, sourceId: 'iea-gcmo26-report', label: '> 95 %', refersTo: 'batteriefähiges Mangansulfat' },
  endUses: {
    scope: 'weltweit 2024 (Eramet)',
    sourceId: 'eramet-mn-2026',
    items: [{ label: 'Stahl (über Ferro- und Silicomangan)', pct: 90 }, { label: 'Chemie (Batterien, Elektronik, Landwirtschaft, Pigmente)', pct: 10 }],
    note: 'Eramet: 2024 wurden rund 20 Mio. t Manganlegierungen für 1,9 Mrd. t Stahl verbraucht. Batterien weist Eramet nicht getrennt aus; laut USGS (Minerals Yearbook 2023) gehen knapp 5 % des Mangans in Batteriematerialien, laut IEA entfällt auf batteriefähiges Mangansulfat heute weniger als 1 % der Nachfrage (2035: ≈ 5 %, 2040: ≈ 10 %) – die Abgrenzung unterscheidet sich.',
  },
  prices: [
    {
      label: 'Manganerz 44 % Mn, CIF China (CRU)', unit: 'USD/mtu', sourceId: S,
      points: [{ year: 2021, value: 5.27 }, { year: 2022, value: 5.97 }, { year: 2023, value: 4.80 }, { year: 2024, value: 5.53 }, { year: 2025, value: 4.50, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2025e', value: '20 Mio. t Mn-Inhalt (+7 %)', sourceId: S },
    { label: 'Größte Förderländer', value: 'Südafrika, Gabun, Ghana, Australien', sourceId: S },
    { label: 'China-Anteil batteriefähiges Mangansulfat', value: '> 95 % (2025)', sourceId: 'iea-gcmo26-report' },
    { label: 'Versorgungslücke Mangansulfat 2035', value: 'knapp 20 % (Vorjahresausgabe: 45 %)', sourceId: 'iea-gcmo26-report' },
    { label: 'Erzpreis China 10/2025', value: '−22 % gegenüber Ø 2024', sourceId: S },
    { label: 'Nachfrage E-Autos 2025 → 2035 (IEA STEPS)', value: '≈ 60 kt → ≈ 790 kt Mn', sourceId: 'iea-cmde' },
  ],
  outlook: {
    statements: [
      { text: 'Die Mangannachfrage folgt eng der Stahlindustrie; der Weltstahlverband schätzte den globalen Stahlverbrauch 2025 als unverändert gegenüber 2024 ein.', sourceId: S },
      {"text":"Die Nachfrage nach batteriefähigem Mangansulfat soll bis 2035 unter heutigen Politikrahmen auf fast 1 Mt steigen (≈5 % der gesamten Mangannachfrage, heute < 1 %) und sich zwischen 2035 und 2040 auf knapp 10 % fast verdoppeln – getrieben von manganreichen Chemien.","sourceId":"iea-gcmo26-report"},
      {"text":"LMFP-Batterien setzen sich langsamer durch als erwartet, weil sich LFP stetig verbessert; lithium-manganreiche Kathoden (LMR) sind ein mittelfristiges Aufwärtspotenzial, großskalig aber erst in den 2030er-Jahren.","sourceId":"iea-gcmo26-report"},
      {"text":"IEA (STEPS): Manganbedarf von Elektrofahrzeugen steigt von 59,9 kt (2025) auf 309 kt (2030) und 787 kt (2035); Netzspeicher von 6,9 kt auf 69 kt bzw. 150 kt.","sourceId":"iea-cmde"},
      {"text":"Neue Sulfat-Projekte diversifizieren: Die USA (2025 ohne Kapazität) könnten bis 2035 über 140 kt Mangansulfat-Kapazität (Mn-Inhalt, ≈20 % weltweit) erreichen, Kanada ≈10 %, Tschechien 5 % – Hochlauf technisch und wirtschaftlich anspruchsvoll.","sourceId":"iea-gcmo26-report"},
      {"text":"Die Stahlproduktion soll binnen zehn Jahren 2 Mrd. t erreichen, zugleich steigt der Mangangehalt in Batterien – die Mangannachfrage dürfte langfristig weiter wachsen; höherfeste Stähle benötigen mehr Manganlegierung je Tonne.","sourceId":"eramet-mn-2026"},
      { text: 'Für batteriefähiges Mangansulfat hat sich die erwartete Versorgungslücke 2035 auf knapp 20 % verringert (Vorjahresausgabe: 45 %). Die Produktion ist extrem konzentriert: China lieferte 2025 über 95 %, außerhalb Chinas gibt es nur zwei Raffinerien (Japan, Belgien).', sourceId: 'iea-gcmo26-report' },
    ],
  },
  recycling: {
    text: 'Mangan wird nur nebenbei als Bestandteil von Stahl- und Nichteisenschrott recycelt; eine gezielte Rückgewinnung von Mangan aus Schrott findet laut USGS praktisch nicht statt. Aus Stahlschlacke wird Mangan zusammen mit Eisen zurückgewonnen. Laut IEA wird Recycling von Mangan aus Altbatterien wichtiger, falls die erwarteten Engpässe bei batteriefähigem Mangansulfat eintreten; eine globale Recyclingquote wird nicht veröffentlicht.',
    sourceId: S,
  },
  substitution: {
    text: 'Mangan hat laut USGS in seinen Hauptanwendungen keinen gleichwertigen Ersatz.',
    sourceId: S, difficulty: 3,
  },
  priceProxies: [
    { symbol: 'EM:115.SMM', label: 'Silicomangan-Future, Zhengzhou Commodity Exchange (CNY/t)', kind: 'Börsenpreis', note: 'Börsenpreis der Ferrolegierung Silicomangan, die vor allem in der Stahlherstellung eingesetzt wird' },
    { symbol: 'S32.AX', label: 'South32 (Manganminen in Südafrika und Australien)', kind: 'Aktie' },
  ],
  tradeRestrictions: 0,
};
