import type { Commodity } from '../types';

const P = 'wna-production';

export const uranium: Commodity = {
  id: 'uranium',
  name: 'Uran',
  symbol: 'U',
  group: 'Energierohstoff',
  tagline: 'Brennstoff der Kernenergie – Engpass liegt bei Konversion und Anreicherung',
  description:
    'Uran wird fast ausschließlich als Brennstoff in Kernreaktoren genutzt; rund 9 % des weltweiten Stroms stammen aus Kernkraft. Gefördert wird vor allem in Kasachstan, Kanada, Namibia und Australien. Bevor Uran in den Reaktor kommt, muss es zu Uranhexafluorid konvertiert und angereichert werden – bei der Anreicherung hält Russland (Rosatom) laut WNA gut 40 % der Weltkapazität. Die USA verbieten seit 2024 Importe von russischem Uran, Russland hat im Gegenzug Exporte in die USA beschränkt.',
  keywords: ['uranium', 'uran ', 'uranpreis', 'uranbergbau', 'urananreicherung', 'u3o8', 'yellowcake', 'kazatomprom', 'cameco', 'enriched uranium', 'haleu', 'centrus', 'nexgen', 'paladin', 'sprott physical uranium'],
  productionLabel: 'Bergwerksförderung (U-Inhalt)',
  production: {
    unit: 't U',
    sourceId: P,
    note: 'Werte für Usbekistan, China, Indien, Ukraine und Südafrika sind WNA-Schätzungen. „Andere“ = WNA-Position „Others“. Für 2025 liegt noch keine Länderaufteilung vor.',
    years: [
      {
        year: 2023, world: 54433,
        byCountry: [
          { iso2: 'KZ', value: 21109 }, { iso2: 'CA', value: 11001 }, { iso2: 'NA', value: 6986 }, { iso2: 'AU', value: 4693 },
          { iso2: 'UZ', value: 4000 }, { iso2: 'RU', value: 2710 }, { iso2: 'CN', value: 1600 }, { iso2: 'NE', value: 1130 },
          { iso2: 'IN', value: 485 }, { iso2: 'UA', value: 340 }, { iso2: 'ZA', value: 200 }, { iso2: 'US', value: 19 },
          { iso2: 'XX', value: 161 },
        ],
      },
      {
        year: 2024, world: 60213,
        byCountry: [
          { iso2: 'KZ', value: 23270 }, { iso2: 'CA', value: 14309 }, { iso2: 'NA', value: 7333 }, { iso2: 'AU', value: 4598 },
          { iso2: 'UZ', value: 4000 }, { iso2: 'RU', value: 2738 }, { iso2: 'CN', value: 1600 }, { iso2: 'NE', value: 962 },
          { iso2: 'IN', value: 500 }, { iso2: 'UA', value: 288 }, { iso2: 'US', value: 260 }, { iso2: 'ZA', value: 200 },
          { iso2: 'XX', value: 155 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't U',
    sourceId: 'wna-supply',
    world: 5864500,
    byCountry: [
      { iso2: 'AU', value: 1701600 }, { iso2: 'KZ', value: 827500 }, { iso2: 'CA', value: 551700 }, { iso2: 'RU', value: 471700 },
      { iso2: 'NA', value: 392800 }, { iso2: 'NE', value: 351100 }, { iso2: 'CN', value: 325400 }, { iso2: 'ZA', value: 320900 },
      { iso2: 'BR', value: 167800 }, { iso2: 'UA', value: 161300 }, { iso2: 'MN', value: 144600 }, { iso2: 'TZ', value: 57700 },
      { iso2: 'XX', value: 390400 },
    ],
    note: 'Keine Reserven im Sinne der USGS, sondern identifizierte gewinnbare Ressourcen zu Kosten unter 130 USD/kgU, Stand 1.1.2025 (OECD-NEA/IAEA „Red Book“ 2026, via WNA). Bis 260 USD/kgU: 8,105 Mio. tU.',
  },
  topRefiner: { iso2: 'RU', pct: 43, year: 2025, sourceId: 'wna-enrichment', label: '42,8 %', refersTo: 'Anreicherungskapazität (Rosatom)' },
  endUses: {
    scope: 'weltweit (WNA, ohne Mengenanteile)',
    sourceId: 'wna-what-is-uranium',
    items: [],
    note: 'Uran dient fast ausschließlich als Kernbrennstoff: Rund 440 Leistungsreaktoren mit etwa 400 GWe in 31 Ländern liefern rund 9 % des weltweiten Stroms. Daneben treiben rund 200 kleine Reaktoren etwa 150 Schiffe an, überwiegend U-Boote. Mengenanteile je Verwendung veröffentlicht die Quelle nicht.',
  },
  prices: [
    {
      label: 'Uran-Spotpreis U3O8 (Mittel der Monatsendwerte, UxC/TradeTech)', unit: 'USD/lb', sourceId: 'cameco-price',
      points: [
        { year: 2021, value: 35.28 }, { year: 2022, value: 49.81 }, { year: 2023, value: 62.51 }, { year: 2024, value: 85.14 },
        { year: 2025, value: 73.54 }, { year: 2026, value: 87.83, estimated: true },
      ],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2024', value: '60.213 tU (+11 %)', sourceId: P },
    { label: 'Reaktorbedarf 2025', value: '≈ 68.920 tU', sourceId: 'wna-fuel-report' },
    { label: 'Deckung durch Bergbau', value: '≈ 90 % des Reaktorbedarfs (2024)', sourceId: P },
    { label: 'Größter Anreicherer', value: 'Rosatom (Russland) 42,8 % der Kapazität 2025', sourceId: 'wna-enrichment' },
    { label: 'Konversion (UF6) 2024', value: '62.000 tU Kapazität; China und Frankreich je ≈ 24 %', sourceId: 'wna-conversion' },
    { label: 'Bedarf 2040 (WNA-Referenzszenario)', value: 'gut 150.000 tU', sourceId: 'wna-fuel-report' },
  ],
  outlook: {
    statements: [
      { text: 'Laut World Nuclear Fuel Report 2025 steigt der Reaktorbedarf im Referenzszenario von rund 68.920 tU (2025) auf knapp über 150.000 tU im Jahr 2040 (oberes Szenario: über 204.000 tU, unteres: über 107.000 tU). Die Kernkraftkapazität wächst von 372 GWe (2024) auf 746 GWe. Bestehende Minen stoßen ab Mitte der 2030er-Jahre an Ressourcengrenzen.', sourceId: 'wna-fuel-report' },
      { text: 'Die IAEA erwartet im hohen Fall 1.045 GWe Kernkraftkapazität im Jahr 2050, im niedrigen Fall 641 GWe (Ende 2025: 377 GWe in 413 Reaktoren).', sourceId: 'wnn-iaea-2026' },
      { text: 'Laut IEA liegt der jährliche Uranbedarf heute bei knapp 70 kt Natururan-Äquivalent und soll mit dem Ausbau der Kernkraft stark steigen; die weltweite UF6-Konversionskapazität von 62 ktU lässt kaum Spielraum für Störungen.', sourceId: 'iea-gcmo26-report' },
      { text: '2024 deckte die Bergwerksförderung rund 90 % des Reaktorbedarfs (2023: 83 %); den Rest liefern Lagerbestände, Wiederaufarbeitung, Wiederanreicherung abgereicherten Urans und „Underfeeding“ in Anreicherungsanlagen.', sourceId: P },
    ],
  },
  recycling: {
    text: 'Recycling spielt mengenmäßig eine kleine Rolle: Wiederverwertetes Plutonium und Uran ersetzen laut WNA etwa 2.000 tU Primärförderung pro Jahr. Plutonium wird als MOX-Brennstoff wiederverwendet (im Januar 2025 in 24 Reaktoren, rund 5 % der Weltflotte), wiederaufgearbeitetes Uran wird überwiegend gelagert. Alle Sekundärquellen zusammen decken laut Red Book rund 6 % des Bedarfs.',
    sourceId: 'wna-supply',
  },
  substitution: {
    text: 'In heutigen Reaktoren gibt es keinen Ersatz für Uran – es ist laut WNA derzeit der einzige gelieferte Kernbrennstoff. Thorium kann in speziell ausgelegten Reaktoren genutzt werden, der Thorium-Brennstoffkreislauf ist aber noch nicht kommerziell. Der Natururanbedarf lässt sich nur begrenzt senken, etwa durch niedrigere Restgehalte bei der Anreicherung oder Wiederaufarbeitung.',
    sourceId: 'wna-supply', difficulty: 3,
  },
  priceProxies: [
    { symbol: 'U-UN.TO', label: 'Sprott Physical Uranium Trust (hält physisches U3O8, CAD)', kind: 'ETF', note: 'Hält physisches Uran – folgt dem Spotpreis, kann aber mit Auf- oder Abschlag handeln' },
    { symbol: 'UX=F', label: 'UxC Uran-U3O8-Future, CME (USD/lb)', kind: 'Future', note: 'Sehr wenig gehandelt – oft nur letzter Abrechnungspreis' },
    { symbol: 'URA', label: 'Global X Uranium ETF', kind: 'ETF' },
  ],
  tradeRestrictions: 2,
};
