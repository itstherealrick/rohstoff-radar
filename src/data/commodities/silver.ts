import type { Commodity } from '../types';

const S = 'usgs-silver';

export const silver: Commodity = {
  id: 'silver',
  name: 'Silber',
  symbol: 'Ag',
  group: 'Edelmetall',
  tagline: 'Bester elektrischer Leiter – Elektronik, Photovoltaik und Wertanlage zugleich',
  description:
    'Silber ist zugleich Industriemetall und Anlageobjekt: Elektrik und Elektronik, Photovoltaik (Silberpaste in Solarzellen), Löten und Katalysatoren stehen neben Münzen, Barren und Schmuck. Rund zwei Drittel der Förderung fallen laut USGS als Nebenprodukt von Blei-Zink-, Kupfer- und Goldminen an – das Angebot reagiert daher kaum auf den Silberpreis. Größte Förderländer sind Mexiko, Peru und China. Seit November 2025 steht Silber auf der Liste kritischer Minerale der USA.',
  keywords: ['silver', 'silber', 'fresnillo', 'hecla', 'pan american silver', 'first majestic', 'silver institute'],
  productionLabel: 'Bergwerksförderung (Ag-Inhalt)',
  production: {
    unit: 't Ag',
    sourceId: S,
    note: 'Werte mit e (Schätzung) für Kanada, Chile und Kasachstan 2024. „Andere“ = USGS-Position „Other countries“.',
    years: [
      {
        year: 2024, world: 25300,
        byCountry: [
          { iso2: 'MX', value: 5780 }, { iso2: 'CN', value: 3430 }, { iso2: 'PE', value: 3510 }, { iso2: 'BO', value: 1490 },
          { iso2: 'PL', value: 1320 }, { iso2: 'RU', value: 1280 }, { iso2: 'CL', value: 1200 }, { iso2: 'US', value: 1050 },
          { iso2: 'AU', value: 1050 }, { iso2: 'KZ', value: 850 }, { iso2: 'AR', value: 774 }, { iso2: 'IN', value: 700 },
          { iso2: 'SE', value: 432 }, { iso2: 'CA', value: 366 }, { iso2: 'XX', value: 2110 },
        ],
      },
      {
        year: 2025, estimated: true, world: 26000,
        byCountry: [
          { iso2: 'MX', value: 6300 }, { iso2: 'PE', value: 3600 }, { iso2: 'CN', value: 3400 }, { iso2: 'BO', value: 1500 },
          { iso2: 'CL', value: 1400 }, { iso2: 'PL', value: 1300 }, { iso2: 'RU', value: 1200 }, { iso2: 'US', value: 1100 },
          { iso2: 'AU', value: 1000 }, { iso2: 'AR', value: 800 }, { iso2: 'IN', value: 800 }, { iso2: 'KZ', value: 630 },
          { iso2: 'SE', value: 400 }, { iso2: 'CA', value: 400 }, { iso2: 'XX', value: 2100 },
        ],
      },
    ],
  },
  reserves: {
    unit: 't Ag',
    sourceId: S,
    world: 610000,
    byCountry: [
      { iso2: 'PE', value: 110000 }, { iso2: 'RU', value: 92000 }, { iso2: 'AU', value: 91000 }, { iso2: 'CN', value: 67000 },
      { iso2: 'PL', value: 59000 }, { iso2: 'MX', value: 37000 }, { iso2: 'CL', value: 33000 }, { iso2: 'US', value: 23000 },
      { iso2: 'BO', value: 22000 }, { iso2: 'IN', value: 8000 }, { iso2: 'AR', value: 6500 }, { iso2: 'CA', value: 4900 },
      { iso2: 'XX', value: 57000 },
    ],
    note: 'Australien: JORC-konforme Reserven 22.000 t. Für Kasachstan und Schweden weist die USGS keine Reserven aus.',
  },
  endUses: {
    scope: 'weltweit 2025 – Anteil an der Gesamtnachfrage von 1.130,6 Mio. oz (World Silver Survey 2026)',
    sourceId: 'wss-2026',
    items: [{"label":"Photovoltaik","pct":16.5},{"label":"Elektrik & Elektronik ohne Photovoltaik","pct":23.3},{"label":"Hartlote & Lote","pct":4.5},{"label":"Sonstige Industrie","pct":13.9},{"label":"Fotografie","pct":2.1},{"label":"Schmuck","pct":16.7},{"label":"Silberwaren","pct":3.7},{"label":"Münzen & Barren (netto)","pct":19.3}],
    note: 'Industrielle Nachfrage zusammen 657,4 Mio. oz (58 %). Zusätzlich flossen 278,1 Mio. oz in börsengehandelte Silberprodukte (ETP); sie zählen im World Silver Survey nicht zur Gesamtnachfrage. Anteile aus den Tabellenwerten berechnet. In den USA (USGS 2025): Elektrik/Elektronik 25 %, sonstige Industrie und Fotografie 19 %, Barren 18 %, Photovoltaik 15 %, Münzen 14 %, Schmuck/Silberwaren 6 %, Löten 3 %.',
  },
  prices: [
    {
      label: 'Silberbarren, Jahresdurchschnitt (Engelhard)', unit: 'USD/oz', sourceId: S,
      points: [{ year: 2021, value: 25.23 }, { year: 2022, value: 21.88 }, { year: 2023, value: 23.54 }, { year: 2024, value: 28.37 }, { year: 2025, value: 38, estimated: true }],
    },
  ],
  keyFacts: [
    { label: 'Weltförderung 2025e', value: '26.000 t (+3 %)', sourceId: S },
    { label: 'Weltnachfrage 2025', value: '1.130,6 Mio. oz (≈ 35.170 t)', sourceId: 'wss-2026' },
    { label: 'Marktdefizit 2025', value: '−40,3 Mio. oz – fünftes Defizitjahr in Folge', sourceId: 'wss-2026' },
    { label: 'Prognose 2026', value: 'Defizit ≈ 35 Mio. oz (Stand 12.11.2026)', sourceId: 'si-2026-11' },
    { label: 'Preis 2025e', value: 'Ø 38 USD/oz (+34 %); Rekord > 121 USD/oz im Januar 2026', sourceId: 'wss-2026' },
    { label: 'Photovoltaik 2025', value: '186,6 Mio. oz = 16,5 % der Nachfrage', sourceId: 'wss-2026' },
  ],
  outlook: {
    statements: [
      {"text":"Für 2026 erwartet der World Silver Survey ein sechstes Defizitjahr (46,3 Moz); die Industrienachfrage soll das zweite Jahr in Folge um 3 % sinken, weil schwächere Photovoltaik-Nachfrage die Elektro-/Elektronik-Verwendung belastet – KI-Infrastruktur, Autoindustrie, Netzinvestitionen und Ethylenoxid-Katalysatoren bleiben stützend.","sourceId":"wss-2026"},
      {"text":"Update vom 12.11.2026: Industrienachfrage ohne Photovoltaik soll 2026 um 4,5 % auf 492 Moz steigen (Elektrifizierung von Fahrzeugen, Ladeinfrastruktur, Hartlote); PV-Installationen blieben v. a. in China hinter den Erwartungen zurück, Rekordpreise beschleunigten Thrifting und Substitution. Defizit 2026 nun 35 Moz.","sourceId":"si-2026-11"},
      {"text":"2025 profitierte die Elektro-/Elektronik-Nachfrage strukturell von KI-Infrastruktur (Rechenzentren), Autoindustrie und Stromnetzinvestitionen; dies wurde jedoch durch schwächere PV-Nachfrage überkompensiert (E&E -2 %).","sourceId":"wss-2026"},
      {"text":"Langfristig erwartet Metals Focus durch preisgetriebenes Thrifting und Substitution (u. a. in der Photovoltaik) sowie Verluste bei Schmuck/Silberwaren aufeinanderfolgende Nachfragerückgänge; Rechenzentren, Infrastruktur, Autoindustrie und Luftfahrt könnten dies dämpfen. Das strukturelle Defizit dürfte sich über die Zeit abbauen und der Markt sich einem ausgeglicheneren Zustand annähern.","sourceId":"wss-2026"},
      {"text":"Mainstream-PV-Zellen sollen die durchschnittliche Silberbeladung dank Silber-Kupfer-Pasten bis 2027 auf unter 5 mg/W senken; der Silberbedarf des Elektro-/Elektroniksektors soll 2026 um rund 10 % fallen.","sourceId":"wss-2026"},
      { text: 'Die IEA erwartet im STEPS, dass die Silbernachfrage aus Solarmodulen trotz weiter wachsendem Zubau von rund 10,1 kt (2025) auf rund 6,5 kt (2040) sinkt, weil je Zelle weniger Silber eingesetzt wird.', sourceId: 'iea-cmde' },
    ],
    balance: {
      unit: 'Mio. oz',
      sourceId: 'wss-2026',
      rows: [{"year":2020,"surplus":52.5},{"year":2021,"surplus":-83.7},{"year":2022,"surplus":-254},{"year":2023,"surplus":-200.1},{"year":2024,"surplus":-137.9},{"year":2025,"surplus":-40.3},{"year":2026,"surplus":-35}],
      note: 'Marktbilanz ohne ETP-Bewegungen (negativ = Defizit). 2026: aktualisierte Prognose vom 12.11.2026 (April-Prognose: −46,3 Mio. oz). Kumuliertes Defizit 2021–2026 rund 746 Mio. oz.',
    },
  },
  recycling: {
    text: "Das Silberrecycling stieg 2025 um 2 % auf 197,6 Moz (6.145 t), den höchsten Stand seit 13 Jahren, getrieben von Schmuck- und Silberwaren-Schrott (v. a. Europa, Indien); Raffinerie-Engpässe und hohe Leasingraten bremsten die Reaktion. In den USA deckte Recycling 2025 rund 11 % des Verbrauchs (USGS).",
    sourceId: 'wss-2026', ratePct: 18, rateLabel: 'Anteil Recycling am weltweiten Silberangebot 2025 (197,6 von 1.090,4 Mio. oz)',
  },
  substitution: {
    text: "Die PV-Industrie reagiert auf den Silberpreis (Silberanteil an den Zellkosten stieg 2025 von 8–10 % auf über 20 %) mit zwei Pfaden: (1) Thrifting – silberbeschichtete Kupferpasten (Ag-Cu) mit nur 10 % Silbergehalt sind seit Q4 2025 in Großserie; Zero-Busbar plus Feinstdruck (PTP, Schablonendruck) spart weitere 10–20 % gegenüber SMBB; TOPCon-Hersteller testen Hybridstrukturen. (2) Substitution – Kupfer-Galvanik (könnte Beladung unter 1 mg/W senken) und reine Kupferpasten (Ausbeute-/Zuverlässigkeitsprobleme, Massenfertigung 2026 unwahrscheinlich). In Hochzuverlässigkeitsanwendungen (Raumfahrt, Offshore-PV, Premiumzellen) bleibt Silber unverzichtbar. Beispiel: LONGi startete im Juli 2026 eine 21-GW-Linie für Rückkontaktzellen mit kupferbasierter 'Alloy Contact Matrix'-Metallisierung statt Silberpaste. Außerhalb der Photovoltaik ersetzen laut USGS Edelstahl, Tantal und Titan Silber in Implantaten und Besteck, Aluminium und Rhodium in Spiegeln.",
    sourceId: 'wss-2026', difficulty: 2,
  },
  priceProxies: [
    { symbol: 'SI=F', label: 'COMEX Silber-Future (USD/oz)', kind: 'Future' },
    { symbol: 'EM:113.agm', label: 'Silber-Future, Shanghai Futures Exchange (CNY/kg)', kind: 'Börsenpreis' },
    { symbol: 'SLV', label: 'iShares Silver Trust (physisch besichert)', kind: 'ETF' },
  ],
  tradeRestrictions: 0,
};
