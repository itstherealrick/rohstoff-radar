# Rohstoff-Radar

Interaktive Web-App zur Analyse seltener Erden und strategischer Rohstoffe (Kupfer, Lithium, Nickel, Kobalt, Graphit, Mangan, Seltene Erden, Gallium, Germanium, Antimon, Wolfram, Silber, Uran) – mit Quellenangaben, Live-Preisen, IEA-Projektionen, automatisch eingeordnetem Newsfeed, Watchlist mit Preisalarmen, Szenario-Rechner und Netzwerkkarte der Ursache-Wirkungs-Zusammenhänge.

> Analysewerkzeug, keine Anlageberatung. Kurse verzögert, ohne Gewähr.

## Betrieb: immer aktuell, ohne laufende Kosten

Die App braucht **keinen eigenen Server, keinen API-Schlüssel und keine kostenpflichtige KI**:

- **GitHub Actions** ruft alle 15 Minuten Nachrichten und Kurse aus kostenlosen Quellen ab (`.github/workflows/update.yml`) – auch wenn der eigene PC aus ist.
- Der Datenstand wird als JSON im Branch `data` gespeichert (immer nur ein Commit, das Repository wächst nicht).
- **GitHub Pages** veröffentlicht die App mit den neuen Daten unter `https://<github-name>.github.io/<repository>/` – erreichbar von PC und Handy.
- Für **öffentliche** Repositories sind GitHub Actions und Pages unbegrenzt kostenlos.

Einrichtung (einmalig):

1. Repository auf GitHub anlegen (öffentlich) und den Code auf `main` pushen.
2. *Settings → Pages → Build and deployment → Source:* **GitHub Actions** wählen.
3. Unter *Actions* den Ablauf **Daten aktualisieren** einmal per *Run workflow* starten. Danach läuft er automatisch.

Den Zustand zeigt die App unter *Quellen & Methodik → Automatische Aktualisierung*. Liegt der letzte Abruf ungewöhnlich lange zurück, erscheint zusätzlich ein Hinweis in der Seitenleiste.

Hinweise:

- GitHub startet geplante Läufe bei hoher Auslastung manchmal einige Minuten später.
- Zeitpläne in Repositories ohne Aktivität pausiert GitHub nach 60 Tagen; der Ablauf aktiviert sich deshalb bei jedem Lauf selbst neu.
- Schlägt eine Kursquelle einmal fehl, bleibt der letzte gültige Wert stehen (als „veraltet“ markiert).

## Lokal entwickeln

Voraussetzung: Node.js ≥ 18 (getestet mit 22).

```bash
npm install
npm run data       # Nachrichten und Kurse einmal abrufen → public/data/
npm run dev        # http://localhost:5173
```

`npm run build` erzeugt die fertige App in `dist/` (inklusive der Daten aus `public/data/`), `npm run preview` zeigt sie an.

### Umgebungsvariablen der Daten-Pipeline

| Variable | Standard | Bedeutung |
|---|---|---|
| `RR_DATA_DIR` | `public/data` | Zielordner für Daten und Zustand |
| `RR_INTERVAL_MIN` | 15 | geplantes Abrufintervall (nur zur Anzeige in der App) |
| `RR_LONG_RANGE_HOURS` | 6 | Mindestabstand für 5- und 10-Jahres-Verläufe |
| `RR_FORCE_LONG` | – | `1` = lange Verläufe sofort neu abrufen |

## Funktionen

| Bereich | Inhalt |
|---|---|
| **Dashboard** | Rohstoffkarten mit Versorgungsrisiko-Index und Live-Preis, Förder- vs. Raffinadekonzentration, Preisentwicklung 2023→2025e, neueste News, geopolitische Chronik |
| **Rohstoff-Detailseiten** | Überblick · Angebot & Reserven · Nachfrage & Prognose mit **IEA-Projektionen** (Gesamtnachfrage je Szenario bis 2050, Nachfrage nach Verwendung, Angebot nach Ländern bis 2040, Versorgungsdeckung 2035) · Preise & Markt · Einflussfaktoren, Unternehmen, Ereignisse · Nachrichten |
| **Nachrichten** | Google- und Bing-News (DE/EN, 20 Themen), alle 15 Minuten; **regelbasierte Einordnung** jeder Meldung (Rohstoffe, Unternehmen, Kategorie, Preisrichtung, Sicherheit, erkannte Begriffe) und **Lagebild der Woche** (berechnet, mit Vorwochenvergleich) – ohne KI, ohne Kosten |
| **Watchlist & Alarme** | Eigene Auswahl an Rohstoffpreisen, Indikatoren und Aktien (weitere Yahoo-Kürzel über `shared/extraSymbols.json`); Alarme bei Kursschwellen oder Tagesveränderung; gespeichert im Browser, geprüft beim Öffnen und alle 5 Minuten – inklusive der Schlusskurse seit der letzten Prüfung; Hinweis in der Seitenleiste und optional Browser-Benachrichtigung |
| **Zusammenhänge** | Netzwerkgraph Einflussfaktor → Rohstoff → Industrie → Unternehmen sowie Förder-/Raffinadeländer |
| **Investment & Szenarien** | Szenario-Rechner (19 Faktoren, 5 Presets), **anpassbare Stärken**, Preisdruck je Rohstoff, Chancen-Risiko-Matrix, begünstigte/belastete Unternehmen, Marktübersicht |
| **Geopolitik** | Stand der chinesischen Exportkontrollen (21.11.2026, mit Primärquellen), Länderprofile, filterbare Chronik |
| **Einflussfaktoren, Industrien, Unternehmen** | Je eigene Übersichts- und Detailseiten; alle 79 Unternehmensprofile mit Belegen |
| **Quellen & Methodik** | Alle Quellen mit Stand, Status der automatischen Aktualisierung (News, Kurse, Händlerpreise), Formeln für Risiko-Index und Wirkungsmodell |

## Datenquellen

- **USGS Mineral Commodity Summaries 2026** (Februar 2026): Förderung 2024/2025e nach Ländern, Reserven, Endverwendungen, Jahresdurchschnittspreise, Recycling, Substitute.
- **IEA Global Critical Minerals Outlook 2026** (Bericht und Anhang „Key projection results“) und **IEA Critical Minerals Data Explorer** (CC BY 4.0): Nachfrage je Szenario (CPS, STEPS, HDS) und Sektor bis 2050, Angebot nach Ländern bis 2040, Versorgungsdeckung 2035, Raffinadekonzentration. Die Tabellen liegen in `src/data/iea.ts`.
- **Uran:** World Nuclear Association (Förderung, Ressourcen nach „Red Book“ 2026, Konversion, Anreicherung, World Nuclear Fuel Report 2025), OECD-NEA/IAEA, Cameco (Spotpreise).
- **Silber:** Silver Institute / Metals Focus, World Silver Survey 2026 und Update vom November 2026. **Mangan:** Eramet, IEA, USGS.
- **Preise:** Yahoo Finance (Futures, ETFs, Aktien), Eastmoney (Börsen-Tagesdaten: Lithiumcarbonat GFEX, Nickel LME/SHFE, Silber SHFE, Silicomangan CZCE), Strategic Metals Invest (Händler-Referenzpreise für Seltene Erden, Gallium, Germanium, Antimon; der Server baut daraus einen eigenen Verlauf auf).
- **Nachrichten:** Google News RSS und Bing News RSS (Suchthemen in `shared/newsTopics.json`); Einordnung über Schlagwortregeln in `src/lib/impact.ts`.
- **Unternehmen und Ereignisse:** Geschäftsberichte, Börsenmitteilungen, Regierungs- und Behördenquellen sowie Fachpresse; die Belege stehen direkt am Eintrag.

Keine Zahl ist geschätzt oder erfunden. Wo die App Werte selbst berechnet (z. B. Anteile aus Tabellenwerten oder Jahresmittel aus Monatswerten), ist das angegeben. Die Stärken des Wirkungsmodells sind für Nachfragewirkungen mit IEA-Bezug aus den IEA-Projektionen berechnet (Anteil am Nachfragewachstum 2025–2035), die übrigen sind begründete Einschätzungen und im Szenario-Rechner anpassbar.

### Was die Daten nicht leisten

- Für **Graphit und Wolfram** gibt es keinen frei zugänglichen Tagespreis; dort zeigt die App Leitaktien, Jahresdurchschnittspreise liefert die USGS.
- Die **Händler-Referenzpreise** (Seltene Erden, Gallium, Germanium, Antimon) enthalten einen Aufschlag für Privatanleger und zeigen Richtung und Größenordnung, nicht den Großhandelspreis. Ihr Verlauf entsteht erst ab dem ersten Abruf.
- Einige CME-Futures (Kobalt, Lithiumhydroxid, Uran) werden kaum gehandelt; Yahoo liefert dann nur den letzten Abrechnungspreis.
- **Preisalarme** werden im Browser geprüft, wenn die App geöffnet ist. Überschreitungen, die zwischendurch passiert sind, werden beim nächsten Öffnen anhand der Tagesschlusskurse nachgeholt; eine Push-Nachricht bei geschlossener App gibt es nicht.
- Die **Einordnung der Nachrichten** beruht auf Schlagwörtern in Überschrift und Textauszug. Sie ist nachvollziehbar, versteht aber keine Zusammenhänge wie eine KI; im Zweifel die Originalmeldung lesen.
- Der **Stand der chinesischen Exportkontrollen** ist am 21.11.2026 recherchiert; spätere Änderungen zeigt der Newsfeed, die Datei `src/data/chinaStatus.ts` muss dann nachgetragen werden.

## Architektur

```
.github/workflows/
  update.yml       alle 15 Min.: Datenstand laden → Pipeline → Branch "data" → Build → GitHub Pages
pipeline/          Daten-Pipeline (reines Node, keine Abhängigkeiten)
  update.mjs       ein Lauf: News, Kurse (1y, daraus 6mo/1mo; 5y/10y alle 6 Std.), status.json
  news.mjs         RSS-Abruf (Google + Bing), Deduplizierung, "firstSeen"
  quotes.mjs       Kurse: Yahoo, Eastmoney ("EM:"), Händlerpreise ("SMI:", spot.mjs)
  spot.mjs         Händler-Referenzpreise mit selbst aufgebautem Verlauf
scripts/
  catalog.mjs      erzeugt shared/catalog.json (Rohstoffe, Unternehmen, Kurs-Symbole) aus src/data
shared/
  newsTopics.json  Suchthemen für den Newsfeed
  extraSymbols.json zusätzliche Kürzel für die Watchlist
public/data/       erzeugte Daten (lokal; online im Branch "data")
src/
  data/            Datenmodell (types.ts) + Inhalte: commodities/, companies, industries, drivers,
                   events, sources, countries, iea (IEA-Projektionen), chinaStatus
  lib/             analysis (Risiko-Index, Szenario-Modell), impact (News-Einordnung), briefing (Lagebild),
                   graph (Netzwerk), api (Daten laden, Watchlist, Alarme), theme, format
  components/      UI-Bausteine, ECharts-Wrapper, Diagramme, Layout
  pages/           Seiten
```

## Erweitern

- **Rohstoff:** Datei in `src/data/commodities/` (Typ `Commodity`) anlegen, in `index.ts` registrieren, Suchthema in `shared/newsTopics.json` ergänzen.
- **Unternehmen:** Eintrag in `src/data/companies.ts` mit Yahoo-Ticker, `exposures` und Belegen (`sources`).
- **Einflussfaktor:** Eintrag in `src/data/drivers.ts` – erscheint automatisch im Netzwerk, Szenario-Rechner und auf den Rohstoffseiten. Mit `ieaSectors` wird die Stärke der Nachfragewirkung aus IEA-Daten berechnet.
- **Quelle:** in `src/data/sources.ts` anlegen und per `sourceId` referenzieren, oder als `sources` direkt am Eintrag.
- **Preisquelle:** Symbol ohne Präfix = Yahoo Finance, `EM:<secid>` = Eastmoney-Kontrakt, `SMI:<metall>` = Händler-Referenzpreis (siehe `pipeline/quotes.mjs`).
- **Kürzel nur für die Watchlist:** in `shared/extraSymbols.json` eintragen und pushen – ab dem nächsten Lauf sind Kurse da.
- **Einordnungsregeln:** Muster und Gewichte in `src/lib/impact.ts` (`CATEGORY_RULES`).

Netzwerk, News-Zuordnung, Risiko-Index und Szenarien werden vollständig aus diesen Daten abgeleitet.
