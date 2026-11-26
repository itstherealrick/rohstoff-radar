import { useEffect, useState } from 'react';
import { SOURCES } from '../data/sources';
import { COMMODITIES } from '../data/commodities';
import { Card } from '../components/ui';
import { supplyRisk } from '../lib/analysis';
import { fmtDate } from '../lib/format';
import type { AiStatus } from '../lib/api';
import { DRIVERS } from '../data/drivers';
import { COMPANIES } from '../data/companies';

interface Status {
  news: { lastRefresh: string | null; total: number; withSnippet?: number; topics: Record<string, { ok: boolean; at: string; count?: number; error?: string; feeds?: Record<string, number | string> }> };
  quotes: { cached: number; lastFetch: string | null; lastError: { symbol: string; error: string } | null; spot?: { updated: string | null; fetchedAt: string | null; error: string | null; days: number } };
  ai?: AiStatus;
  watchlist?: { items: number; activeAlerts: number; unseenEvents: number; lastCheck: string | null };
  newsIntervalMin: number;
  alertIntervalMin?: number;
}

export function SourcesPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const allEffects = DRIVERS.flatMap((d) => d.effects);
  const iea = allEffects.filter((e) => e.basis === 'IEA').length;
  const total = allEffects.length;
  const verified = COMPANIES.filter((c) => c.sources?.length).length;
  useEffect(() => {
    fetch('/api/status').then((r) => r.json()).then(setStatus).catch(() => setStatus(null));
  }, []);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Quellen & Methodik</h1>
          <p className="sub">Alle Fachdaten stammen aus öffentlich zugänglichen Primärquellen und sind auf den Seiten einzeln verlinkt. Wo keine verlässlichen Daten vorliegen, zeigt die App das ausdrücklich an, statt Werte zu schätzen.</p>
        </div>
      </div>

      <Card title="Datenquellen">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Quelle</th><th>Herausgeber</th><th>Stand</th><th>Abruf</th><th>Hinweis</th></tr></thead>
            <tbody>
              {Object.values(SOURCES).map((s) => (
                <tr key={s.id}>
                  <td><a href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{s.title}</a></td>
                  <td className="small">{s.publisher}</td>
                  <td className="small">{s.published}</td>
                  <td className="small">{s.accessed}</td>
                  <td className="xs secondary">{s.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid g2">
        <Card title="Live-Datenanbindung (Status)">
          {!status && <div className="callout warn">API-Server nicht erreichbar.</div>}
          {status && (
            <div className="stack small">
              <div>Nachrichten: <strong>{status.news.total}</strong> Meldungen ({status.news.withSnippet ?? 0} mit Textauszug), letzte Aktualisierung {fmtDate(status.news.lastRefresh, true)}, Intervall {status.newsIntervalMin} Min.</div>
              <div>
                KI-Einordnung: {status.ai?.enabled
                  ? <><strong className="up">aktiv</strong> (Modell {status.ai.model}) – {status.ai.analyzed} eingeordnet, {status.ai.pending} ausstehend; Grundlage: {Object.entries(status.ai.basis).map(([k, v]) => `${k} ${v}`).join(', ')}{status.ai.lastError && <> · letzter Fehler: {status.ai.lastError.message}</>}</>
                  : <><strong>aus</strong> – {status.ai?.disabledReason ?? 'kein ANTHROPIC_API_KEY gesetzt'}; Meldungen werden regelbasiert eingeordnet.</>}
              </div>
              <table>
                <thead><tr><th>Suchthema</th><th>Status</th><th className="num">Google</th><th className="num">Bing</th></tr></thead>
                <tbody>
                  {Object.entries(status.news.topics).map(([k, v]) => (
                    <tr key={k}><td className="xs">{k}</td><td className={`xs ${v.ok ? 'up' : 'down'}`}>{v.ok ? 'OK' : `Fehler: ${v.error}`}</td><td className="num xs">{v.feeds?.google ?? v.count ?? '–'}</td><td className="num xs">{v.feeds?.bing ?? '–'}</td></tr>
                  ))}
                </tbody>
              </table>
              <div>Kurse: {status.quotes.cached} Instrumente im Cache, letzter Abruf {fmtDate(status.quotes.lastFetch, true)}{status.quotes.lastError && ` · letzter Fehler: ${status.quotes.lastError.symbol} (${status.quotes.lastError.error})`}</div>
              {status.quotes.spot && <div>Händler-Referenzpreise: Stand {status.quotes.spot.updated ?? '–'}, eigener Verlauf aus {status.quotes.spot.days} Tag(en){status.quotes.spot.error && ` · Fehler: ${status.quotes.spot.error}`}</div>}
              {status.watchlist && <div>Watchlist: {status.watchlist.items} Instrumente, {status.watchlist.activeAlerts} aktive Alarme, letzte Prüfung {fmtDate(status.watchlist.lastCheck, true)} (alle {status.alertIntervalMin ?? 10} Min.)</div>}
            </div>
          )}
        </Card>
        <Card title="Versorgungsrisiko-Index">
          <p className="small secondary">Transparenter Index (0–100) aus vier Komponenten, jeweils auf 0–1 normiert:</p>
          <ul className="small" style={{ paddingLeft: 18 }}>
            <li><strong>25 % Förderkonzentration</strong> – Anteil des größten Förderlandes (USGS, letztes Jahr)</li>
            <li><strong>30 % Raffinadekonzentration</strong> – Anteil des größten Raffinadelandes (IEA 2025)</li>
            <li><strong>25 % Handelsbeschränkungen</strong> – 0–3 (keine / regionale Zölle / Quoten bzw. Exportverbot eines Erzlands / umfassende Exportkontrollen)</li>
            <li><strong>20 % Substitution schwierig</strong> – 1–3, abgeleitet aus den USGS-Substitutionsangaben</li>
          </ul>
          <table className="mt-s">
            <thead><tr><th>Rohstoff</th>{supplyRisk(COMMODITIES[0]).parts.map((p) => <th key={p.label} className="num xs">{p.label}</th>)}<th className="num">Index</th></tr></thead>
            <tbody>
              {COMMODITIES.map((c) => {
                const r = supplyRisk(c);
                return <tr key={c.id}><td>{c.name}</td>{r.parts.map((p) => <td key={p.label} className="num small">{Math.round(p.value * 100)}</td>)}<td className="num"><strong>{r.score}</strong></td></tr>;
              })}
            </tbody>
          </table>
          <p className="xs muted mt-s">Germanium: mangels globaler Förderdaten wird die Raffinadekonzentration auch als Förderkonzentration verwendet. Uran: „Raffination“ = Anreicherungskapazität (WNA); Mangan: batteriefähiges Mangansulfat (IEA).</p>
        </Card>
      </div>

      <div className="grid g2">
        <Card title="Wirkungsmodell & Szenarien">
          <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>
            <li>Jeder <strong>Einflussfaktor</strong> wirkt auf Rohstoffe über einen Kanal: <em>Nachfrage</em> (+ → Preisdruck ↑), <em>Angebot</em> (+ → Preisdruck ↓) oder <em>Kosten</em> (+ → Preisdruck ↑, halb gewichtet).</li>
            <li><strong>Stärke 1–3:</strong> Für Nachfragewirkungen von Faktoren mit IEA-Sektorbezug (E-Autos, Netzspeicher, Stromnetze, Solar/Wind) aus den IEA-Projektionen berechnet – Anteil des Sektors am Nachfragewachstum 2025–2035 im STEPS: ab 30 % → 3, ab 10 % → 2, sonst 1 ({iea} von {total} Wirkungen). Die übrigen Stärken sind begründete Einschätzungen mit Faktenbeleg in der Erläuterung. Im Szenario-Rechner lassen sich alle Stärken ändern.</li>
            <li>Im Szenario-Rechner wird jeder Faktor mit −2 … +2 skaliert. Preisdruck je Rohstoff = Σ (Szenariowert × Kanalvorzeichen × Richtung × Stärke).</li>
            <li><strong>Unternehmenswirkung</strong> = Σ (Preisdruck × Bedeutung des Rohstoffs) – positiv für Produzenten, negativ für Abnehmer.</li>
            <li>Das Modell zeigt Richtungen und Zusammenhänge, keine Preis- oder Kursprognosen.</li>
          </ul>
        </Card>
        <Card title="Datenstand">
          <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>
            <li><strong>Länderdaten:</strong> USGS MCS 2026 (Februar 2026) mit Werten für 2024 und Schätzungen (e) für 2025; Uran nach World Nuclear Association (2023/2024) und OECD-NEA/IAEA „Red Book“ 2026.</li>
            <li><strong>Prognosen:</strong> vollständige Projektionstabellen der IEA (Global Critical Minerals Outlook 2026, Anhang, und Data Explorer, CC BY 4.0) – Gesamtnachfrage je Szenario, Nachfrage nach Verwendung bis 2050, Angebot nach Ländern bis 2040 und Versorgungsdeckung 2035. Für Uran die Szenarien von WNA und IAEA, für Silber der World Silver Survey 2026.</li>
            <li><strong>Preise:</strong> Börsenpreise für Kupfer, Nickel (LME, SHFE), Lithiumcarbonat (GFEX), Silber (COMEX, SHFE) und Silicomangan (CZCE); CME-Futures für Kobalt, Lithiumhydroxid und Uran; Händler-Referenzpreise (USD/kg) für Neodym, Praseodym, Dysprosium, Terbium, Gallium, Germanium und Antimon. Für Graphit und Wolfram gibt es keinen frei zugänglichen Tagespreis – dort zeigt die App Leitaktien; Jahresdurchschnittspreise liefert die USGS.</li>
            <li><strong>Nachrichten:</strong> Google- und Bing-News; mit API-Schlüssel ordnet Claude jede Meldung anhand von Überschrift, Textauszug und Artikeltext ein, sonst greifen Schlagwortregeln. Die Grundlage steht an jeder Meldung.</li>
            <li><strong>Unternehmen:</strong> {verified} von {COMPANIES.length} Profilen im November 2026 anhand von Geschäftsberichten, Börsenmitteilungen und Fachpresse geprüft; die Belege stehen auf jeder Unternehmensseite.</li>
            <li><strong>Exportkontrollen:</strong> Stand der chinesischen Maßnahmen vom 21.11.2026 nach den Bekanntmachungen von MOFCOM und Zollverwaltung (siehe Geopolitik). Neuere Entwicklungen zeigt der Newsfeed.</li>
            <li>Für Germanium und Gallium sind globale Förderdaten lückenhaft; Endverwendungen liegen teils nur für die USA vor – jeweils gekennzeichnet.</li>
          </ul>
        </Card>
      </div>

      <Card title="Erweitern">
        <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>
          <li><strong>Neuer Rohstoff:</strong> Datei in <code>src/data/commodities/</code> anlegen (Typ <code>Commodity</code>) und in <code>index.ts</code> registrieren; Newsthema in <code>shared/newsTopics.json</code> ergänzen.</li>
          <li><strong>Neues Unternehmen:</strong> Eintrag in <code>src/data/companies.ts</code> mit Yahoo-Ticker und Rohstoff-Exposures.</li>
          <li><strong>Neuer Einflussfaktor:</strong> Eintrag in <code>src/data/drivers.ts</code> – erscheint automatisch im Netzwerk, Szenario-Rechner und auf den Rohstoffseiten.</li>
          <li><strong>Neue Quelle:</strong> in <code>src/data/sources.ts</code> und per <code>sourceId</code> referenzieren – oder als Beleg direkt am Eintrag (<code>sources</code>).</li>
          <li><strong>Neue Preisquelle:</strong> Symbol mit Präfix angeben – ohne Präfix Yahoo Finance, <code>EM:</code> Eastmoney-Terminkontrakt, <code>SMI:</code> Händler-Referenzpreis (siehe <code>server/quotes.mjs</code>).</li>
        </ul>
      </Card>
    </div>
  );
}
