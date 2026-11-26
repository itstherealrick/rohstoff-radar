import type { Driver, DriverEffect, IeaSector, Level } from './types';
import { IEA_OUTLOOK } from './iea';

// Einflussfaktoren (Ursachen) und ihre Wirkung auf Rohstoffe.
// channel 'Nachfrage': direction +1 = mehr Nachfrage → Preisdruck ↑
// channel 'Angebot':   direction +1 = mehr Angebot   → Preisdruck ↓ ; -1 = Angebotsverknappung → Preisdruck ↑
// channel 'Kosten':    direction +1 = höhere Produktionskosten → Preisdruck ↑ (halbe Gewichtung)
// strength 1–3: Stärke der Wirkung. Für Nachfrageeffekte von Faktoren mit IEA-Sektorbezug (ieaSectors)
// wird sie unten aus den IEA-Projektionen berechnet (Anteil des Sektors am Nachfragewachstum 2025–2035,
// STEPS). Alle übrigen Stärken sind begründete Einschätzungen; die Begründung steht in "explanation".
// Im Szenario-Rechner lassen sich alle Stärken anpassen.
const RAW_DRIVERS: Driver[] = [
  {
    id: 'ev-growth', name: 'Wachstum E-Mobilität', category: 'Markt',
    description: 'Absatz von Elektrofahrzeugen. Treibt Batterie- und Magnetnachfrage; die IEA sieht Energietechnologien als dominanten Treiber der künftigen Mineralnachfrage.',
    effects: [
      { commodityId: 'lithium', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Jede Li-Ionen-Batterie benötigt Lithium – größter Hebel.' },
      { commodityId: 'graphite', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Anode ist mengenmäßig größtes Batteriematerial.' },
      { commodityId: 'nickel', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'NMC-Kathoden in Fahrzeugen mit hoher Reichweite.' },
      { commodityId: 'cobalt', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Sinkender Kobaltanteil je Batterie dämpft den Effekt.' },
      { commodityId: 'rare-earths', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Permanentmagnet-Traktionsmotoren.' },
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Motor, Kabelbaum, Ladeinfrastruktur.' },
      { commodityId: 'manganese', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Mangan in NMC- und LMFP-Kathoden; laut IEA der größte Treiber der Mangannachfrage aus Energietechnologien.' },
      { commodityId: 'silver', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Elektronik und Leistungselektronik im Fahrzeug.' },
    ],
    industries: ['ev'], sourceId: 'iea-gcmo26-outlook', ieaSectors: ['electricVehicles'],
  },
  {
    id: 'storage-boom', name: 'Boom Batteriespeicher', category: 'Markt',
    description: 'Netzspeicher (fast ausschließlich LFP) wuchsen 2025 stark und stützen seither den Lithiummarkt.',
    effects: [
      { commodityId: 'lithium', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Speicherboom trug laut USGS zum Lithiumpreisanstieg in H2/2025 bei.' },
      { commodityId: 'graphite', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Anodenmaterial in jeder Zelle.' },
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Netzanschluss und Verkabelung.' },
      { commodityId: 'manganese', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Manganhaltige Kathoden (LMFP) in Speichern.' },
    ],
    industries: ['storage'], sourceId: 'iea-gcmo26-market', ieaSectors: ['gridBatteryStorage'],
  },
  {
    id: 'lfp-shift', name: 'Verschiebung zu LFP-Batterien', category: 'Technologie',
    description: 'Lithium-Eisenphosphat ersetzt nickel- und kobalthaltige Kathoden. Laut IEA hat der rasche Aufstieg von LFP die Kobaltnachfrage-Prognose gedämpft.',
    effects: [
      { commodityId: 'cobalt', channel: 'Nachfrage', direction: -1, strength: 3, explanation: 'LFP ist kobaltfrei.' },
      { commodityId: 'nickel', channel: 'Nachfrage', direction: -1, strength: 2, explanation: 'LFP ist nickelfrei.' },
      { commodityId: 'lithium', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'LFP benötigt je kWh tendenziell etwas mehr Lithium als nickelreiche Chemien.' },
    ],
    industries: ['ev', 'storage'], sourceId: 'iea-gcmo26-outlook',
  },
  {
    id: 'sodium-ion', name: 'Natrium-Ionen-Batterien', category: 'Substitution',
    description: 'Natrium-Ionen-Zellen kommen ohne Lithium, Nickel und Kobalt aus und nutzen Hard Carbon statt Graphit sowie Aluminium- statt Kupferfolie an der Anode.',
    effects: [
      { commodityId: 'lithium', channel: 'Nachfrage', direction: -1, strength: 2, explanation: 'Direkter Ersatz in Speichern und Kleinwagen.' },
      { commodityId: 'graphite', channel: 'Nachfrage', direction: -1, strength: 1, explanation: 'Hard Carbon statt Graphit.' },
      { commodityId: 'copper', channel: 'Nachfrage', direction: -1, strength: 1, explanation: 'Aluminium-Stromableiter statt Kupfer.' },
    ],
    industries: ['storage', 'ev'],
  },
  {
    id: 'grid-ai', name: 'Netzausbau & KI-Rechenzentren', category: 'Markt',
    description: 'Elektrifizierung, Netzausbau und Rechenzentren. Kupfer verzeichnet laut IEA das größte absolute Nachfragewachstum bis 2040.',
    effects: [
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 3, explanation: '+7 Mio. t Kupfernachfrage bis 2040 (IEA STEPS).' },
      { commodityId: 'gallium', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'GaN-Leistungselektronik in Server-Netzteilen.' },
      { commodityId: 'germanium', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Glasfaser für Datennetze.' },
      { commodityId: 'silver', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Elektrik und Elektronik sind laut USGS der größte Silber-Verwendungsbereich in den USA (25 %, 2025).' },
    ],
    industries: ['grid', 'semis'], sourceId: 'iea-gcmo26-outlook', ieaSectors: ['electricityNetworks'],
  },
  {
    id: 'defense-spending', name: 'Steigende Verteidigungsausgaben', category: 'Geopolitik',
    description: 'Aufrüstung in Europa/NATO und den USA erhöht den Bedarf an Munition, Radar, Optronik und Triebwerken. Die Mengen sind klein, aber Substitution ist kaum möglich.',
    effects: [
      { commodityId: 'antimony', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Munition und Zündmittel; 40 % des US-Antimons gehen in Antimonblei & Munition.' },
      { commodityId: 'tungsten', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Wuchtgeschosse, Panzerung.' },
      { commodityId: 'gallium', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'GaN-Radar, elektronische Kampfführung.' },
      { commodityId: 'germanium', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Infrarot-/Nachtsichtoptik.' },
      { commodityId: 'rare-earths', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Magnete in Lenk- und Antriebssystemen.' },
      { commodityId: 'cobalt', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Superlegierungen für Triebwerke.' },
    ],
    industries: ['defense'], sourceId: 'iea-gcmo26-es',
  },
  {
    id: 'china-export-controls', name: 'Chinesische Exportkontrollen', category: 'Geopolitik',
    description: 'Seit 2023 hat sich die Zahl der Zolltarifnummern unter chinesischen Exportkontrollen verdreifacht (IEA). Betroffen u. a. Ga, Ge, Graphit, Sb, W, schwere SE, Batterietechnologie. Folge: Preisspaltung zwischen China und dem Rest der Welt.',
    effects: [
      { commodityId: 'rare-earths', channel: 'Angebot', direction: -1, strength: 3, explanation: 'Kontrollen auf 7 schwere SE seit April 2025; Dy/Tb in Europa ≈ 5× teurer als in China.' },
      { commodityId: 'gallium', channel: 'Angebot', direction: -1, strength: 3, explanation: '99 % der Primärproduktion in China; Europa-Preis ≈ 5× China-Inlandspreis.' },
      { commodityId: 'germanium', channel: 'Angebot', direction: -1, strength: 3, explanation: 'Chinas Ge-Metallexporte fielen 2023→2025 um ≈ 80 %.' },
      { commodityId: 'antimony', channel: 'Angebot', direction: -1, strength: 3, explanation: 'Preis verdoppelte sich nach Kontrollen 2024 und erneut 2025.' },
      { commodityId: 'tungsten', channel: 'Angebot', direction: -1, strength: 3, explanation: 'Kontrollen seit Februar 2025; Preis bis April 2026 ≈ sechsfach.' },
      { commodityId: 'graphite', channel: 'Angebot', direction: -1, strength: 2, explanation: '> 90 % der Batteriegraphit-Verarbeitung in China.' },
      { commodityId: 'lithium', channel: 'Angebot', direction: -1, strength: 1, explanation: 'Kontrollen auf Batterietechnologie/Kathodenmaterial (Okt. 2025).' },
    ],
    countries: ['CN'], sourceId: 'iea-gcmo26-es',
  },
  {
    id: 'drc-cobalt-quota', name: 'Exportquote DR Kongo (Kobalt)', category: 'Politik',
    description: 'Nach einem Exportstopp (Feb. 2025) begrenzt die DR Kongo Kobaltexporte 2026/27 auf max. 96.600 t/Jahr – bei einer Förderung von 230.000 t (2025e).',
    effects: [
      { commodityId: 'cobalt', channel: 'Angebot', direction: -1, strength: 3, explanation: 'Versorgungslücke 2035 laut IEA > 25 %; Preis +130 % (01/2025–04/2026).' },
    ],
    countries: ['CD'], sourceId: 'usgs-cobalt',
  },
  {
    id: 'indonesia-nickel', name: 'Indonesiens Nickel-Expansion', category: 'Politik',
    description: 'Erzexportverbot plus massiver Hüttenausbau: Indonesien lieferte 2025 ≈ 67 % der Nickelförderung und fast das gesamte Angebotswachstum.',
    effects: [
      { commodityId: 'nickel', channel: 'Angebot', direction: 1, strength: 3, explanation: 'Struktureller Marktüberschuss seit 2022 (INSG); Australien −54 % Förderung 2025.' },
      { commodityId: 'cobalt', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Kobalt als HPAL-Nebenprodukt (Indonesien ≈ 14 % der Förderung).' },
    ],
    countries: ['ID'], sourceId: 'usgs-nickel',
  },
  {
    id: 'western-industrial-policy', name: 'Westliche Industriepolitik & Preisuntergrenzen', category: 'Politik',
    description: 'Staatliche Beteiligungen, Preisuntergrenzen (z. B. MP Materials/US-DoD), Defense-Production-Act-Förderungen und Lagerhaltung. Laut IEA senkte gezielte Förderung die SE-Raffinationskonzentration bereits leicht.',
    effects: [
      { commodityId: 'rare-earths', channel: 'Angebot', direction: 1, strength: 2, explanation: 'Neue Raffination in USA/Malaysia; Magnetwerke im Aufbau.' },
      { commodityId: 'antimony', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Neue US-Minen (Idaho, Montana).' },
      { commodityId: 'tungsten', channel: 'Angebot', direction: 1, strength: 1, explanation: 'DPA-Projekte in Kanada/USA, JV Kasachstan–USA.' },
      { commodityId: 'uranium', channel: 'Angebot', direction: 1, strength: 1, explanation: 'US-Energieministerium vergab im Januar 2026 2,7 Mrd. USD für heimische Anreicherung.' },
      { commodityId: 'gallium', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Projekte in Australien, Kanada, Griechenland, Kasachstan, Südkorea.' },
      { commodityId: 'graphite', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Antidumpingzölle und neue Anodenwerke in den USA.' },
    ],
    countries: ['US', 'AU'], sourceId: 'iea-gcmo26-es',
  },
  {
    id: 'recycling', name: 'Ausbau des Recyclings', category: 'Kreislaufwirtschaft',
    description: 'Die IEA erwartet, dass die durchschnittliche Recyclingquote kritischer Energieminerale von ≈ 10 % auf fast 20 % bis 2040 steigt.',
    effects: [
      { commodityId: 'copper', channel: 'Angebot', direction: 1, strength: 2, explanation: 'Etablierte Recyclingströme.' },
      { commodityId: 'cobalt', channel: 'Angebot', direction: 1, strength: 2, explanation: 'Batterie- und Superlegierungsrecycling.' },
      { commodityId: 'lithium', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Frühes Stadium, schnelles Wachstum.' },
      { commodityId: 'nickel', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Edelstahlschrott, künftig Batterien.' },
      { commodityId: 'rare-earths', channel: 'Angebot', direction: 1, strength: 1, explanation: 'Magnetrecycling aus Alt-E-Autos und Windturbinen.' },
    ],
    sourceId: 'iea-gcmo26-es',
  },
  {
    id: 'ree-free-motors', name: 'SE-freie Motoren', category: 'Substitution',
    description: 'Fremderregte Synchron- und Asynchronmotoren sowie Ferritmagnete reduzieren den Bedarf an NdFeB-Magneten – meist mit Effizienz- oder Gewichtsnachteilen.',
    effects: [
      { commodityId: 'rare-earths', channel: 'Nachfrage', direction: -1, strength: 2, explanation: 'Substitution in E-Antrieben (z. B. BMW).' },
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Fremderregte Motoren benötigen mehr Kupferwicklung.' },
    ],
    industries: ['ev'],
  },
  {
    id: 'middle-east-sulphur', name: 'Nahost-Konflikt / Straße von Hormus', category: 'Geopolitik',
    description: 'Laut IEA führte die Schließung der Straße von Hormus 2026 zu Engpässen bei Aluminium, Schwefel und Helium. Schwefelsäure ist Schlüsselreagenz für das Laugen von Kupfer, Nickel, Kobalt und die SE-/Batteriechemie; China begrenzte im Mai 2026 Schwefelsäureexporte.',
    effects: [
      { commodityId: 'copper', channel: 'Kosten', direction: 1, strength: 2, explanation: 'SX-EW-Laugung benötigt Schwefelsäure.' },
      { commodityId: 'nickel', channel: 'Kosten', direction: 1, strength: 2, explanation: 'HPAL-Verfahren in Indonesien ist säureintensiv.' },
      { commodityId: 'cobalt', channel: 'Kosten', direction: 1, strength: 2, explanation: 'Laugung in DR Kongo.' },
      { commodityId: 'lithium', channel: 'Kosten', direction: 1, strength: 1, explanation: 'Säure in der Spodumen-Verarbeitung.' },
      { commodityId: 'rare-earths', channel: 'Kosten', direction: 1, strength: 1, explanation: 'Aufschluss von SE-Konzentraten.' },
      { commodityId: 'uranium', channel: 'Kosten', direction: 1, strength: 2, explanation: 'Die In-situ-Laugung in Kasachstan braucht Schwefelsäure; Kazatomprom macht seine Förderprognose 2026 von der Säureverfügbarkeit abhängig, Russland schränkte im September 2026 Säureexporte ein.' },
    ],
    sourceId: 'iea-gcmo26-es',
  },
  {
    id: 'us-tariffs', name: 'US-Zölle (Section 232/301)', category: 'Politik',
    description: '50 % Zoll auf Kupfer-Halbzeuge (seit 08/2025, Kathoden ausgenommen), Section-301-Zölle auf chinesisches Wolfram und Antidumpingzölle auf chinesisches Anodenmaterial. Folge: regionale Preisprämien (COMEX vs. LME) und Lageraufbau in den USA.',
    effects: [
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Vorzieheffekte: US-Kupferbestände stiegen 2025 auf 450 kt (2024: 123 kt).' },
      { commodityId: 'graphite', channel: 'Angebot', direction: -1, strength: 1, explanation: 'Vorläufige AD-Zölle 93,5 % auf chinesisches Anodenmaterial.' },
      { commodityId: 'tungsten', channel: 'Angebot', direction: -1, strength: 1, explanation: '50 % Zoll auf mehrere Wolframprodukte aus China.' },
    ],
    countries: ['US'], sourceId: 'wh-copper-2025',
  },
  {
    id: 'china-construction', name: 'Konjunktur & Bausektor China', category: 'Markt',
    description: 'China ist größter Verbraucher fast aller Metalle; Bau- und Industrieaktivität bestimmen die Basismetallnachfrage.',
    effects: [
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Bau ist größter Kupfer-Endmarkt.' },
      { commodityId: 'nickel', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Edelstahl für Bau und Industrie.' },
      { commodityId: 'tungsten', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Hartmetallwerkzeuge.' },
      { commodityId: 'manganese', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Die Mangannachfrage folgt laut USGS eng der Stahlindustrie; China ist der größte Stahlproduzent.' },
    ],
    countries: ['CN'],
  },
  {
    id: 'renewables', name: 'Ausbau Solar- und Windkraft', category: 'Markt',
    description: 'Zubau von Photovoltaik und Windkraft. Solarzellen benötigen Silberpaste und Kupfer, Windgeneratoren Magnete, Kupfer und Mangan (im Stahl). Laut IEA brach die Photovoltaik 2025 erneut Rekorde.',
    effects: [
      { commodityId: 'silver', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Silberpaste für die Kontakte von Solarzellen; laut USGS 15 % der US-Silbernutzung 2025.' },
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Verkabelung, Wechselrichter, Netzanbindung.' },
      { commodityId: 'rare-earths', channel: 'Nachfrage', direction: 1, strength: 2, explanation: 'Permanentmagnet-Generatoren in Windturbinen.' },
      { commodityId: 'manganese', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Stahl für Türme und Fundamente.' },
    ],
    industries: ['solar', 'wind'], sourceId: 'iea-gcmo26-es', ieaSectors: ['solarPV', 'wind'],
  },
  {
    id: 'nuclear-expansion', name: 'Ausbau der Kernenergie', category: 'Markt',
    description: 'Laufzeitverlängerungen, Neubauten, kleine modulare Reaktoren und Stromverträge mit Rechenzentren. Laut World Nuclear Fuel Report 2025 verdoppelt sich die Kernkraftkapazität im Referenzszenario bis 2040 auf 746 GWe.',
    effects: [
      { commodityId: 'uranium', channel: 'Nachfrage', direction: 1, strength: 3, explanation: 'Reaktorbedarf steigt im WNA-Referenzszenario von rund 68.920 tU (2025) auf gut 150.000 tU (2040).' },
    ],
    industries: ['nuclear'], sourceId: 'wna-fuel-report',
  },
  {
    id: 'russia-nuclear-trade', name: 'Handelsbeschränkungen für russischen Kernbrennstoff', category: 'Geopolitik',
    description: 'Die USA verbieten seit August 2024 Importe von russischem Uran (Ausnahmen bis Anfang 2028), Großbritannien seit Mai 2026; Russland beschränkt seit November 2024 Exporte angereicherten Urans in die USA. Rosatom hält 42,8 % der weltweiten Anreicherungskapazität.',
    effects: [
      { commodityId: 'uranium', channel: 'Angebot', direction: -1, strength: 2, explanation: 'Westliche Betreiber müssen Anreicherung außerhalb Russlands beschaffen, dort ist die Kapazität knapp; neue Kapazität (Urenco, Orano, Centrus) entsteht erst bis Ende des Jahrzehnts.' },
    ],
    countries: ['RU', 'US'], sourceId: 'wna-enrichment',
  },
  {
    id: 'silver-thrifting', name: 'Weniger Silber je Solarzelle', category: 'Substitution',
    description: 'Hersteller senken den Silbergehalt je Solarzelle und ersetzen Silber teils durch Kupfer. Laut USGS sank 2025 die Silberbeladung im PV-Sektor; die IEA erwartet im STEPS einen Rückgang der Silbernachfrage aus der Photovoltaik von rund 10 kt (2025) auf rund 6,5 kt (2040).',
    effects: [
      { commodityId: 'silver', channel: 'Nachfrage', direction: -1, strength: 2, explanation: 'Geringere Silberbeladung je Zelle dämpft die Nachfrage trotz steigenden Zubaus.' },
      { commodityId: 'copper', channel: 'Nachfrage', direction: 1, strength: 1, explanation: 'Kupfer-Metallisierung als Ersatz.' },
    ],
    industries: ['solar'], sourceId: 'iea-cmde',
  },
];

// ---------------------------------------------------------------- Kalibrierung mit IEA-Daten

/** Anteil von Sektoren am Nachfragewachstum 2025–2035 im STEPS, falls die IEA die Gesamtnachfrage veröffentlicht */
export function ieaGrowthShare(commodityId: string, sectors: IeaSector[]): { share: number; growth: number; unit: string } | null {
  const o = IEA_OUTLOOK[commodityId];
  if (!o || o.cleanEnergyOnly) return null;
  const rows = o.sectors.find((s) => s.scenario === 'STEPS')?.rows;
  const a = rows?.find((r) => r.year === 2025)?.values;
  const b = rows?.find((r) => r.year === 2035)?.values;
  if (!a || !b) return null;
  const sum = (v: Partial<Record<IeaSector, number>>) => Object.values(v).reduce<number>((x, y) => x + (y ?? 0), 0);
  const total = sum(b) - sum(a);
  if (total <= 0) return null;
  const part = sectors.reduce((x, k) => x + (b[k] ?? 0) - (a[k] ?? 0), 0);
  return { share: part / total, growth: part, unit: o.unit };
}

export function levelFromShare(share: number): Level {
  return share >= 0.3 ? 3 : share >= 0.1 ? 2 : 1;
}

function calibrate(d: Driver): Driver {
  return {
    ...d,
    effects: d.effects.map((e): DriverEffect => {
      if (d.ieaSectors && e.channel === 'Nachfrage' && e.direction === 1) {
        const g = ieaGrowthShare(e.commodityId, d.ieaSectors);
        if (g) {
          const pct = Math.round(g.share * 100);
          return {
            ...e, strength: levelFromShare(Math.max(0, g.share)), basis: 'IEA',
            basisNote: `IEA (STEPS): ${pct} % des Nachfragewachstums 2025–2035 entfallen auf diesen Bereich (≥ 30 % → Stärke 3, ≥ 10 % → 2, sonst 1).`,
          };
        }
      }
      return { ...e, basis: 'Einschätzung' };
    }),
  };
}

export const DRIVERS: Driver[] = RAW_DRIVERS.map(calibrate);

export const DRIVER_BY_ID: Record<string, Driver> = Object.fromEntries(DRIVERS.map((d) => [d.id, d]));
