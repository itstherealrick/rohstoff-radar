# Rohstoff-Radar

Interaktive Web-App zur Analyse seltener Erden und strategischer Rohstoffe (Kupfer, Lithium, Nickel, Kobalt, Graphit, Mangan, Seltene Erden, Gallium, Germanium, Antimon, Wolfram, Silber, Uran) – mit Quellenangaben, Live-Preisen, IEA-Projektionen, KI-gestütztem Newsfeed, Watchlist mit Preisalarmen, Szenario-Rechner und Netzwerkkarte der Ursache-Wirkungs-Zusammenhänge.

> Analysewerkzeug, keine Anlageberatung. Kurse verzögert, ohne Gewähr.

## Starten

Voraussetzung: Node.js ≥ 18 (getestet mit 22).

```bash
npm install
npm run dev        # API-Server (Port 8787) + Vite-Frontend (http://localhost:5173)
```

Produktionsbetrieb (ein Prozess, Frontend + API):

```bash
npm run build
npm start          # http://localhost:8787
```

### KI-Einordnung der Nachrichten einschalten

Die Nachrichten werden mit Claude (Anthropic) zusammengefasst und eingeordnet, sobald beim Start des Servers ein API-Schlüssel gesetzt ist. Ohne Schlüssel läuft die App vollständig weiter und ordnet Meldungen über Schlagwortregeln ein.

```powershell
# PowerShell (Windows)
$env:ANTHROPIC_API_KEY = "sk-ant-..."
npm run dev
```

```bash
# bash / macOS / Linux
ANTHROPIC_API_KEY=sk-ant-... npm run dev
```

Die KI-Einordnung verursacht API-Kosten: Der Server ordnet neue Meldungen in Paketen zu je 20 ein (beim ersten Start alle vorhandenen, danach nur neue) und erstellt höchstens alle 6 Stunden ein Lagebild. Ergebnisse werden in `server/.cache/` gespeichert und nicht erneut abgefragt.

### Umgebungsvariablen

| Variable | Standard | Bedeutung |
|---|---|---|
| `PORT` | 8787 | Port des API-Servers |
| `NEWS_INTERVAL_MIN` | 15 | Abrufintervall der Nachrichten |
| `ALERT_INTERVAL_MIN` | 10 | Prüfintervall der Preisalarme |
| `ANTHROPIC_API_KEY` | – | schaltet die KI-Einordnung ein |
| `AI_MODEL` | `claude-opus-5-5` | Claude-Modell für Einordnung und Lagebild |
| `AI_MAX_PER_RUN` | 200 | höchstens so viele Meldungen je Abruf einordnen |
| `AI_BRIEFING_HOURS` | 6 | Mindestabstand zwischen zwei Lagebildern |
| `AI_FETCH_ARTICLES` | 1 | `0` = Artikeltext nicht abrufen (nur Überschrift und Textauszug) |

## Funktionen

| Bereich | Inhalt |
|---|---|
| **Dashboard** | Rohstoffkarten mit Versorgungsrisiko-Index und Live-Preis, Förder- vs. Raffinadekonzentration, Preisentwicklung 2023→2025e, neueste News, geopolitische Chronik |
| **Rohstoff-Detailseiten** | Überblick · Angebot & Reserven · Nachfrage & Prognose mit **IEA-Projektionen** (Gesamtnachfrage je Szenario bis 2050, Nachfrage nach Verwendung, Angebot nach Ländern bis 2040, Versorgungsdeckung 2035) · Preise & Markt · Einflussfaktoren, Unternehmen, Ereignisse · Nachrichten |
| **Nachrichten** | Google- und Bing-News (DE/EN, 20 Themen); **KI-Einordnung** jeder Meldung (Zusammenfassung, Rohstoffe, Unternehmen, Kategorie, Preisrichtung, Sicherheit, Grundlage) und **Lagebild der Woche**; ohne API-Schlüssel regelbasiert |
| **Watchlist & Alarme** | Eigene Auswahl an Rohstoffpreisen, Indikatoren und Aktien (auch beliebige Yahoo-Kürzel); Alarme bei Kursschwellen oder Tagesveränderung; Prüfung auf dem Server, Hinweis in der Seitenleiste und optional Browser-Benachrichtigung |
| **Zusammenhänge** | Netzwerkgraph Einflussfaktor → Rohstoff → Industrie → Unternehmen sowie Förder-/Raffinadeländer |
| **Investment & Szenarien** | Szenario-Rechner (19 Faktoren, 5 Presets), **anpassbare Stärken**, Preisdruck je Rohstoff, Chancen-Risiko-Matrix, begünstigte/belastete Unternehmen, Marktübersicht |
| **Geopolitik** | Stand der chinesischen Exportkontrollen (21.11.2026, mit Primärquellen), Länderprofile, filterbare Chronik |
| **Einflussfaktoren, Industrien, Unternehmen** | Je eigene Übersichts- und Detailseiten; alle 79 Unternehmensprofile mit Belegen |
| **Quellen & Methodik** | Alle Quellen mit Stand, Live-Status (News, KI, Kurse, Alarme), Formeln für Risiko-Index und Wirkungsmodell |

## Datenquellen

- **USGS Mineral Commodity Summaries 2026** (Februar 2026): Förderung 2024/2025e nach Ländern, Reserven, Endverwendungen, Jahresdurchschnittspreise, Recycling, Substitute.
- **IEA Global Critical Minerals Outlook 2026** (Bericht und Anhang „Key projection results“) und **IEA Critical Minerals Data Explorer** (CC BY 4.0): Nachfrage je Szenario (CPS, STEPS, HDS) und Sektor bis 2050, Angebot nach Ländern bis 2040, Versorgungsdeckung 2035, Raffinadekonzentration. Die Tabellen liegen in `src/data/iea.ts`.
- **Uran:** World Nuclear Association (Förderung, Ressourcen nach „Red Book“ 2026, Konversion, Anreicherung, World Nuclear Fuel Report 2025), OECD-NEA/IAEA, Cameco (Spotpreise).
- **Silber:** Silver Institute / Metals Focus, World Silver Survey 2026 und Update vom November 2026. **Mangan:** Eramet, IEA, USGS.
- **Preise:** Yahoo Finance (Futures, ETFs, Aktien), Eastmoney (Börsen-Tagesdaten: Lithiumcarbonat GFEX, Nickel LME/SHFE, Silber SHFE, Silicomangan CZCE), Strategic Metals Invest (Händler-Referenzpreise für Seltene Erden, Gallium, Germanium, Antimon; der Server baut daraus einen eigenen Verlauf auf).
- **Nachrichten:** Google News RSS und Bing News RSS (Suchthemen in `shared/newsTopics.json`); Einordnung mit Claude (Anthropic).
- **Unternehmen und Ereignisse:** Geschäftsberichte, Börsenmitteilungen, Regierungs- und Behördenquellen sowie Fachpresse; die Belege stehen direkt am Eintrag.

Keine Zahl ist geschätzt oder erfunden. Wo die App Werte selbst berechnet (z. B. Anteile aus Tabellenwerten oder Jahresmittel aus Monatswerten), ist das angegeben. Die Stärken des Wirkungsmodells sind für Nachfragewirkungen mit IEA-Bezug aus den IEA-Projektionen berechnet (Anteil am Nachfragewachstum 2025–2035), die übrigen sind begründete Einschätzungen und im Szenario-Rechner anpassbar.

### Was die Daten nicht leisten

- Für **Graphit und Wolfram** gibt es keinen frei zugänglichen Tagespreis; dort zeigt die App Leitaktien, Jahresdurchschnittspreise liefert die USGS.
- Die **Händler-Referenzpreise** (Seltene Erden, Gallium, Germanium, Antimon) enthalten einen Aufschlag für Privatanleger und zeigen Richtung und Größenordnung, nicht den Großhandelspreis. Ihr Verlauf entsteht erst ab dem ersten Abruf.
- Einige CME-Futures (Kobalt, Lithiumhydroxid, Uran) werden kaum gehandelt; Yahoo liefert dann nur den letzten Abrechnungspreis.
- **Preisalarme** werden nur geprüft, solange der Server läuft.
- Der **Stand der chinesischen Exportkontrollen** ist am 21.11.2026 recherchiert; spätere Änderungen zeigt der Newsfeed, die Datei `src/data/chinaStatus.ts` muss dann nachgetragen werden.

## Architektur

```
server/            Node-API (einzige Abhängigkeit: @anthropic-ai/sdk für die KI-Einordnung)
  index.mjs        HTTP-Server: /api/news, /api/quotes, /api/ai/briefing, /api/watchlist, /api/status; liefert dist/ aus
  news.mjs         RSS-Abruf (Google + Bing), Deduplizierung, "firstSeen", Plattencache (server/.cache)
  ai.mjs           KI-Einordnung und Lagebild mit Claude (strukturierte Ausgabe, Ergebnisse im Cache)
  quotes.mjs       Kurse: Yahoo, Eastmoney ("EM:"), Händlerpreise ("SMI:", spot.mjs) mit 10-Min.-Cache
  watchlist.mjs    Watchlist, Preisalarme, Alarmprüfung
scripts/
  catalog.mjs      erzeugt shared/catalog.json (Rohstoffe/Unternehmen für den Server) aus src/data
shared/
  newsTopics.json  Suchthemen für den Newsfeed
src/
  data/            Datenmodell (types.ts) + Inhalte: commodities/, companies, industries, drivers,
                   events, sources, countries, iea (IEA-Projektionen), chinaStatus
  lib/             analysis (Risiko-Index, Szenario-Modell), impact (News-Einordnung),
                   graph (Netzwerk), api (Hooks für News, Kurse, KI, Watchlist), theme, format
  components/      UI-Bausteine, ECharts-Wrapper, Diagramme, Layout
  pages/           Seiten
```

## Erweitern

- **Rohstoff:** Datei in `src/data/commodities/` (Typ `Commodity`) anlegen, in `index.ts` registrieren, Suchthema in `shared/newsTopics.json` ergänzen.
- **Unternehmen:** Eintrag in `src/data/companies.ts` mit Yahoo-Ticker, `exposures` und Belegen (`sources`).
- **Einflussfaktor:** Eintrag in `src/data/drivers.ts` – erscheint automatisch im Netzwerk, Szenario-Rechner und auf den Rohstoffseiten. Mit `ieaSectors` wird die Stärke der Nachfragewirkung aus IEA-Daten berechnet.
- **Quelle:** in `src/data/sources.ts` anlegen und per `sourceId` referenzieren, oder als `sources` direkt am Eintrag.
- **Preisquelle:** Symbol ohne Präfix = Yahoo Finance, `EM:<secid>` = Eastmoney-Kontrakt, `SMI:<metall>` = Händler-Referenzpreis (siehe `server/quotes.mjs`).

Netzwerk, News-Zuordnung, Risiko-Index und Szenarien werden vollständig aus diesen Daten abgeleitet.
