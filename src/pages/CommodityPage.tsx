import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { commodity } from '../data/commodities';
import { EVENTS } from '../data/events';
import { countryName } from '../data/countries';
import { Card, CommodityBadge, Level, QuoteLine, RiskStatus, SourceTag, SrcInline, Tabs, Meter, EventSources } from '../components/ui';
import { BalanceChart, CountryBars, IEA_SCENARIO_LABEL, IeaDemandChart, IeaSectorChart, LiveLine, PriceHistory, ShareBars } from '../components/charts';
import { IEA_OUTLOOK } from '../data/iea';
import type { IeaScenario, IeaSupplyStage } from '../data/types';
import { WatchButton } from './WatchlistPage';
import { NewsEntry } from '../components/News';
import { useNews, useQuotes } from '../lib/api';
import { companiesForCommodity, driversForCommodity, hhi, industriesForCommodity, productionShares, refinerLabel, supplyRisk } from '../lib/analysis';
import { analyzeNews } from '../lib/impact';
import { fmtEventDate, fmtNum, fmtPct } from '../lib/format';
import { useTokens } from '../lib/theme';

type Tab = 'overview' | 'supply' | 'demand' | 'market' | 'links' | 'news';

export function CommodityPage() {
  const { id = '' } = useParams();
  const c = commodity(id);
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'overview';
  const setTab = (t: Tab) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true });
  if (!c) return <div className="empty">Rohstoff nicht gefunden. <Link to="/">Zum Dashboard</Link></div>;
  return <CommodityView key={c.id} id={c.id} tab={tab} setTab={setTab} />;
}

function CommodityView({ id, tab, setTab }: { id: string; tab: Tab; setTab: (t: Tab) => void }) {
  const c = commodity(id)!;
  const risk = supplyRisk(c);
  const news = useNews();
  const related = useMemo(
    () => news.items.filter((it) => it.topicCommodities.includes(c.id) || analyzeNews(it).commodities.includes(c.id)),
    [news.items, c.id],
  );
  const newRelated = related.filter(news.isNew).length;

  return (
    <div className="stack">
      <div>
        <div className="crumbs"><Link to="/">Dashboard</Link> / Rohstoffe / {c.name}</div>
        <div className="page-head" style={{ marginBottom: 8 }}>
          <div className="row" style={{ gap: 14, flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <CommodityBadge c={c} size={48} />
            <div>
              <h1>{c.name} <span className="muted" style={{ fontWeight: 400, fontSize: 18 }}>{c.symbol}</span></h1>
              <p className="sub">{c.tagline}</p>
            </div>
          </div>
          <RiskStatus score={risk.score} />
        </div>
      </div>
      <Tabs<Tab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'overview', label: 'Überblick' },
          { id: 'supply', label: 'Angebot & Reserven' },
          { id: 'demand', label: 'Nachfrage & Prognose' },
          { id: 'market', label: 'Preise & Markt' },
          { id: 'links', label: 'Abhängigkeiten & Einflüsse' },
          { id: 'news', label: `Nachrichten (${related.length}${newRelated ? `, ${newRelated} neu` : ''})` },
        ]}
      />
      {tab === 'overview' && <Overview id={id} />}
      {tab === 'supply' && <Supply id={id} />}
      {tab === 'demand' && <Demand id={id} />}
      {tab === 'market' && <Market id={id} />}
      {tab === 'links' && <Links id={id} />}
      {tab === 'news' && (
        <Card title={`Nachrichten zu ${c.name}`} subtitle="Automatische Zuordnung über Suchthema und Schlagwörter; Wirkung regelbasiert eingeordnet.">
          {!related.length && <div className="empty">Keine aktuellen Meldungen.</div>}
          <div className="news-list">{related.slice(0, 60).map((it) => <NewsEntry key={it.id} item={it} isNew={news.isNew(it)} />)}</div>
          <SourceTag ids="gnews" />
        </Card>
      )}
    </div>
  );
}

function Overview({ id }: { id: string }) {
  const c = commodity(id)!;
  const t = useTokens();
  const risk = supplyRisk(c);
  const { quotes } = useQuotes(c.priceProxies.map((p) => p.symbol), '1y');
  return (
    <div className="grid g3">
      <Card title="Kurzprofil" className="span2">
        <p className="secondary">{c.description}</p>
        <div className="grid g2 mt">
          {c.keyFacts.map((f) => (
            <div key={f.label} className="card" style={{ boxShadow: 'none', padding: '10px 12px' }}>
              <div className="xs muted">{f.label}</div>
              <div style={{ fontWeight: 650 }}>{f.value}</div>
              <div><SrcInline id={f.sourceId} /></div>
            </div>
          ))}
        </div>
      </Card>
      <div className="stack">
        <Card title="Versorgungsrisiko-Index" subtitle="0–100, gewichtete Komponenten (siehe Methodik)">
          <div className="stack" style={{ gap: 10 }}>
            {risk.parts.map((p) => (
              <div key={p.label}>
                <div className="row between small"><span>{p.label} <span className="muted xs">×{p.weight}</span></span><strong className="tabular">{Math.round(p.value * 100)}</strong></div>
                <Meter pct={p.value * 100} color={t.series[0]} />
              </div>
            ))}
            <div className="row between"><span className="secondary">Gesamt</span><RiskStatus score={risk.score} /></div>
          </div>
        </Card>
        <Card title="Live-Preise & Indikatoren" subtitle="Börsen- und Händlerpreise des Rohstoffs; ETFs und Aktien als Stimmungsindikator">
          <div className="stack" style={{ gap: 12 }}>
            {c.priceProxies.map((p) => (
              <div key={p.symbol}>
                <div className="row between small" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <span><span className={`pill ${KIND_DIRECT.has(p.kind) ? 'on' : ''}`}>{p.kind}</span> {p.label}</span>
                  <WatchButton symbol={p.symbol} label={p.label} />
                </div>
                <QuoteLine q={quotes[p.symbol]} />
                {p.note && <div className="xs muted">{p.note}</div>}
              </div>
            ))}
          </div>
          <div className="mt-s"><SourceTag ids={sourcesForProxies(c.priceProxies.map((p) => p.symbol))} prefix="Kurse" /></div>
        </Card>
      </div>
      <Card title="♻️ Recycling-Potenzial">
        {c.recycling.ratePct != null && (
          <div className="stat" style={{ marginBottom: 8 }}>
            <div className="stat-value">{c.recycling.ratePct} %</div>
            <div className="stat-note">{c.recycling.rateLabel}</div>
          </div>
        )}
        <p className="secondary small">{c.recycling.text}</p>
        <div className="mt-s"><SourceTag ids={c.recycling.sourceId} /></div>
        <div className="callout mt-s">IEA: Die durchschnittliche Recyclingquote kritischer Energieminerale könnte von ≈ 10 % auf fast 20 % bis 2040 steigen. <SrcInline id="iea-gcmo26-es" /></div>
      </Card>
      <Card title="🔁 Substitution & neue Materialien">
        <div className="row small" style={{ marginBottom: 6 }}>Substitution schwierig: <Level n={c.substitution.difficulty} /></div>
        <p className="secondary small">{c.substitution.text}</p>
        <div className="mt-s"><SourceTag ids={c.substitution.sourceId} /></div>
      </Card>
      <Card title="Konzentration">
        <dl className="kv">
          <dt>Größtes Förderland</dt><dd>{c.id === 'germanium' ? 'China (keine globalen Daten)' : `${countryName(productionShares(c)[0].iso2)} ${fmtPct(productionShares(c)[0].pct, 0)}`}</dd>
          <dt>Top-3-Förderanteil</dt><dd>{c.id === 'germanium' ? '–' : fmtPct(productionShares(c).slice(0, 3).reduce((s, x) => s + x.pct, 0), 0)}</dd>
          <dt>HHI Förderung</dt><dd>{fmtNum(hhi(c))} <span className="muted xs">(&gt; 2.500 = hoch konzentriert)</span></dd>
          <dt>Größtes Raffinadeland</dt><dd>{c.topRefiner ? `${countryName(c.topRefiner.iso2)} ${refinerLabel(c)}` : '–'}{c.topRefiner?.refersTo && <div className="xs muted" style={{ fontWeight: 400 }}>{c.topRefiner.refersTo}</div>}</dd>
          {c.topRefiner?.marketSizeBnUsd && <><dt>Marktgröße (IEA-Grafik)</dt><dd>{fmtNum(c.topRefiner.marketSizeBnUsd, 2)} Mrd. USD</dd></>}
        </dl>
        <div className="mt-s"><SourceTag ids={[c.production.sourceId, c.topRefiner?.sourceId ?? 'iea-gcmo26-es']} /></div>
      </Card>
    </div>
  );
}

function Supply({ id }: { id: string }) {
  const c = commodity(id)!;
  const [yi, setYi] = useState(c.production.years.length - 1);
  const y = c.production.years[yi];
  return (
    <div className="grid g2">
      <Card
        title={`${c.productionLabel} ${y.year}${y.estimated ? 'e' : ''}`}
        subtitle={`Welt: ${y.worldPrefix ?? ''}${fmtNum(y.world)} ${c.production.unit}${y.estimated ? ' (Schätzung)' : ''} · China orange hervorgehoben`}
        right={c.production.years.length > 1 && (
          <select value={yi} onChange={(e) => setYi(Number(e.target.value))} aria-label="Jahr">
            {c.production.years.map((yy, i) => <option key={yy.year} value={i}>{yy.year}{yy.estimated ? 'e' : ''}</option>)}
          </select>
        )}
      >
        <CountryBars data={y.byCountry} world={y.world} unit={c.production.unit} />
        {c.production.note && <p className="xs muted mt-s">{c.production.note}</p>}
        <SourceTag ids={c.production.sourceId} />
      </Card>
      {c.reserves ? (
        <Card title="Reserven" subtitle={`Welt: ${c.reserves.worldPrefix ?? ''}${fmtNum(c.reserves.world)} ${c.reserves.unit} · Reichweite ≈ ${fmtNum(c.reserves.world / (c.production.years.at(-1)!.world || 1))} Jahre bei heutiger Förderung (statisch)`}>
          <CountryBars data={c.reserves.byCountry} world={c.reserves.world} unit={c.reserves.unit} />
          {c.reserves.note && <p className="xs muted mt-s">{c.reserves.note}</p>}
          <SourceTag ids={c.reserves.sourceId} />
        </Card>
      ) : (
        <Card title="Reserven"><div className="empty">USGS weist für {c.name} keine länderspezifischen Reserven aus (Nebenprodukt anderer Erze).</div><SourceTag ids={c.production.sourceId} /></Card>
      )}
      {c.refinery && (
        <Card title={`Raffinadeproduktion ${c.refinery.years.at(-1)!.year}e`} subtitle={`Welt: ${fmtNum(c.refinery.years.at(-1)!.world)} ${c.refinery.unit}`}>
          <CountryBars data={c.refinery.years.at(-1)!.byCountry} world={c.refinery.years.at(-1)!.world} unit={c.refinery.unit} />
          {c.refinery.note && <p className="xs muted mt-s">{c.refinery.note}</p>}
          <SourceTag ids={c.refinery.sourceId} />
        </Card>
      )}
      <Card title="Verarbeitung: der eigentliche Flaschenhals" subtitle="Anteil des größten Raffinadelandes 2025 (IEA)">
        {c.topRefiner ? (
          <>
            <div className="stat-value">{refinerLabel(c)}</div>
            <div className="secondary">{countryName(c.topRefiner.iso2)} · {c.topRefiner.year}{c.topRefiner.refersTo ? ` · ${c.topRefiner.refersTo}` : ''}</div>
            <p className="small secondary mt-s">
              Laut IEA lieferten die jeweils führenden Raffinadeländer (Indonesien bei Nickel, China bei den übrigen Schlüsselmineralen) über drei Viertel des Angebotswachstums 2023–2025. Investitionskosten für Raffinerien außerhalb des dominanten Anbieters liegen 20 % bis über 150 % höher, Betriebskosten im Schnitt ≈ 50 % höher.
            </p>
            <SourceTag ids={[c.topRefiner.sourceId, 'iea-gcmo26-es']} />
          </>
        ) : <div className="empty">Keine Angabe.</div>}
      </Card>
    </div>
  );
}

function Demand({ id }: { id: string }) {
  const c = commodity(id)!;
  const inds = industriesForCommodity(c.id);
  return (
    <div className="grid g2">
      <Card title="Endverwendung" subtitle={c.endUses?.scope}>
        {c.endUses && c.endUses.items.length > 0 ? <ShareBars items={c.endUses.items} /> : null}
        {c.endUses?.note && <p className="small secondary mt-s">{c.endUses.note}</p>}
        {c.endUses && <SourceTag ids={c.endUses.sourceId} />}
      </Card>
      <IeaSection id={c.id} />
      <Card title="Prognose & zukünftiger Bedarf" subtitle="Aussagen aus den Quellen – keine eigenen Schätzungen">
        <ul style={{ margin: 0, paddingLeft: 18 }} className="stack">
          {c.outlook.statements.map((s) => <li key={s.text} className="small">{s.text} <SrcInline id={s.sourceId} /></li>)}
        </ul>
      </Card>
      {c.outlook.balance && (
        <Card title={c.outlook.balance.rows.some((r) => r.production != null) ? 'Angebot vs. Verbrauch' : 'Marktbilanz'} subtitle={c.outlook.balance.unit}>
          <BalanceChart rows={c.outlook.balance.rows} unit={c.outlook.balance.unit.split(' (')[0]} />
          {c.outlook.balance.note && <p className="xs muted">{c.outlook.balance.note}</p>}
          <SourceTag ids={c.outlook.balance.sourceId} />
        </Card>
      )}
      <Card title="Nachfragende Industrien" subtitle="Intensität: qualitative Einordnung (●●● = Schlüsselrohstoff)">
        <table>
          <thead><tr><th>Industrie</th><th>Intensität</th><th>Wofür?</th></tr></thead>
          <tbody>
            {inds.map((x) => (
              <tr key={x.industry.id}>
                <td><Link to={`/industrie/${x.industry.id}`}>{x.industry.icon} {x.industry.name}</Link></td>
                <td><Level n={x.intensity} /></td>
                <td className="small secondary">{x.mechanism}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function Market({ id }: { id: string }) {
  const c = commodity(id)!;
  const [range, setRange] = useState<'6mo' | '1y' | '5y'>('1y');
  const { quotes } = useQuotes(c.priceProxies.map((p) => p.symbol), range);
  const [sel, setSel] = useState(c.priceProxies[0].symbol);
  const q = quotes[sel];
  return (
    <div className="grid g2">
      <Card title="Historische Jahresdurchschnittspreise" subtitle="USGS; e = Schätzung, hohler Marker">
        <PriceHistory series={c.prices} />
        <SourceTag ids={c.prices[0].sourceId} />
      </Card>
      <Card
        title="Live-Preis"
        subtitle={<>{c.priceProxies.find((p) => p.symbol === sel)?.kind} · {c.priceProxies.find((p) => p.symbol === sel)?.label}</>}
        right={
          <div className="row">
            <select value={sel} onChange={(e) => setSel(e.target.value)} aria-label="Instrument">
              {c.priceProxies.map((p) => <option key={p.symbol} value={p.symbol}>{p.label.split(' (')[0]}</option>)}
            </select>
            <select value={range} onChange={(e) => setRange(e.target.value as typeof range)} aria-label="Zeitraum">
              <option value="6mo">6 Monate</option><option value="1y">1 Jahr</option><option value="5y">5 Jahre</option>
            </select>
          </div>
        }
      >
        <div className="row between"><QuoteLine q={q} /><WatchButton symbol={sel} label={c.priceProxies.find((p) => p.symbol === sel)?.label ?? sel} /></div>
        {q?.series && q.series.length > 1 ? <LiveLine series={q.series} name={sel} currency={q.unit ?? q.currency} height={240} /> : <div className="empty">{q?.error ? `Keine Daten: ${q.error}` : q?.note ?? 'lädt …'}</div>}
        <div className="xs muted">Stand: {q?.asOf ? new Date(q.asOf).toLocaleString('de-DE') : '–'} · {q?.exchange}{q?.unit ? ` · ${q.unit}` : ''}</div>
        {(c.priceProxies.find((p) => p.symbol === sel)?.note ?? q?.note) && <div className="xs muted">{c.priceProxies.find((p) => p.symbol === sel)?.note ?? q?.note}</div>}
        <SourceTag ids={sourcesForProxies([sel])} />
      </Card>
      <Card title="Markteinordnung" className="span2">
        <ul style={{ margin: 0, paddingLeft: 18 }} className="small stack">
          {c.keyFacts.filter((f) => /preis|markt|investition|überschuss|preisauf/i.test(f.label)).map((f) => (
            <li key={f.label}><strong>{f.label}:</strong> {f.value} <SrcInline id={f.sourceId} /></li>
          ))}
          <li>Die IEA beobachtet seit den Exportkontrollen eine deutliche <strong>Preisspaltung zwischen chinesischem Inlandsmarkt und dem Rest der Welt</strong> (Gallium und Dy/Tb in Europa ≈ 5×, Germanium ≈ 3× teurer). <SrcInline id="iea-gcmo26-es" /></li>
        </ul>
      </Card>
    </div>
  );
}

function Links({ id }: { id: string }) {
  const c = commodity(id)!;
  const drivers = driversForCommodity(c.id);
  const comps = companiesForCommodity(c.id);
  const { quotes } = useQuotes(comps.map((x) => x.company.ticker), '1y');
  const events = EVENTS.filter((e) => e.commodities.includes(c.id)).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="grid g2">
      <Card title="Einflussfaktoren & Wirkung" subtitle="Ursache → Kanal → Preisdruck. Stärke 1–3 = Modellannahme." right={<Link to={`/netzwerk?fokus=commodity:${c.id}`} className="small">Im Netzwerk zeigen →</Link>}>
        <table>
          <thead><tr><th>Faktor</th><th>Kanal</th><th className="num">Preisdruck</th></tr></thead>
          <tbody>
            {drivers.map(({ driver, effect, pressure }) => (
              <tr key={driver.id}>
                <td>
                  <Link to={`/einflussfaktoren#${driver.id}`}>{driver.name}</Link>
                  <div className="xs muted">{effect.explanation}</div>
                </td>
                <td className="small">{effect.channel} {effect.direction > 0 ? '↑' : '↓'}</td>
                <td className={`num ${pressure > 0 ? 'down' : 'up'}`} title={pressure > 0 ? 'Preisdruck nach oben' : 'Preisdruck nach unten'}>
                  {pressure > 0 ? '▲'.repeat(Math.ceil(Math.abs(pressure))) : '▼'.repeat(Math.ceil(Math.abs(pressure)))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="xs muted mt-s">▲ rot = Preisdruck nach oben (Knappheit, Kosten, Nachfrage) · ▼ grün = Preisdruck nach unten.</p>
      </Card>
      <Card title="Unternehmen entlang der Wertschöpfung" subtitle="Produzenten profitieren tendenziell von höheren Preisen; Abnehmer tragen Kosten- und Versorgungsrisiken.">
        <table>
          <thead><tr><th>Unternehmen</th><th>Rolle</th><th className="num">Kurs 1 J</th></tr></thead>
          <tbody>
            {comps.map(({ company, side, weight }) => {
              const q = quotes[company.ticker];
              return (
                <tr key={company.id}>
                  <td><Link to={`/unternehmen/${company.id}`}>{company.name}</Link> <span className="xs muted">{company.ticker}</span></td>
                  <td className="small">{side === 'Angebot' ? 'Produzent' : 'Abnehmer'} <Level n={weight} /></td>
                  <td className="num small">{q && !q.error ? <span className={q.perfRange! >= 0 ? 'up' : 'down'}>{fmtPct(q.perfRange, 0, true)}</span> : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <SourceTag ids="yahoo" prefix="Kurse" />
      </Card>
      <Card title="Geopolitische Ereignisse" className="span2">
        {!events.length && <div className="empty">Keine kuratierten Ereignisse – siehe Newsfeed.</div>}
        <div className="timeline">
          {events.map((e) => (
            <div key={e.title} className={`tl-item ${e.type}`}>
              <div className="tl-date">{fmtEventDate(e.date)} · {e.type} {e.status && <span className="badge new">{e.status}</span>}</div>
              <div className="tl-title">{e.title}</div>
              <div className="small secondary">{e.description} <EventSources e={e} /></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

const KIND_DIRECT = new Set(['Future', 'Börsenpreis', 'Händlerpreis']);

function sourcesForProxies(symbols: string[]) {
  const ids = new Set<string>();
  for (const s of symbols) ids.add(s.startsWith('EM:') ? 'eastmoney' : s.startsWith('SMI:') ? 'smi' : 'yahoo');
  return [...ids];
}

function IeaSection({ id }: { id: string }) {
  const o = IEA_OUTLOOK[id];
  const [scenario, setScenario] = useState<IeaScenario>('STEPS');
  if (!o) return null;
  const name = commodity(id)?.name ?? id;
  return (
    <>
      <Card
        title={o.totalDemand ? 'IEA-Projektion: Gesamtnachfrage bis 2050' : 'IEA-Projektion: Nachfrage aus Energietechnologien'}
        subtitle={o.totalDemand
          ? `Drei Szenarien der IEA in ${o.unit}; 2021 und 2025 sind Ist-Werte (Anhang S. ${o.demandPage})`
          : `Für ${name} veröffentlicht die IEA nur die Nachfrage aus sauberen Energietechnologien, nicht die Gesamtnachfrage (${o.unit})`}
      >
        <IeaDemandChart o={o} />
        <p className="xs muted">CPS = Fortschreibung heutiger Politik · STEPS = angekündigte Politik (Basisszenario der IEA) · HDS = höhere Nachfrage, etwa bei Umsetzung angekündigter Klimaziele.</p>
        <SourceTag ids={o.totalDemand ? ['iea-gcmo26-report', 'iea-cmde'] : 'iea-cmde'} />
      </Card>
      <Card
        title="IEA: Nachfrage nach Verwendung"
        subtitle={`Fünfjahresschritte, ${o.unit}`}
        right={<select value={scenario} onChange={(e) => setScenario(e.target.value as IeaScenario)} aria-label="Szenario">{(['CPS', 'STEPS', 'HDS'] as IeaScenario[]).map((sc) => <option key={sc} value={sc}>{IEA_SCENARIO_LABEL[sc]}</option>)}</select>}
      >
        <IeaSectorChart o={o} scenario={scenario} />
        <SourceTag ids="iea-cmde" />
      </Card>
      {o.supply && (
        <Card title="IEA: erwartetes Angebot und Konzentration" subtitle={`${o.supply.case}; P = Projektion; Anhang S. ${o.supply.page}`} className="span2">
          <div className="grid g2">
            {[o.supply.mining, o.supply.refining].filter((x): x is IeaSupplyStage => Boolean(x)).map((st) => <SupplyStage key={st.label} st={st} unit={o.unit} />)}
          </div>
          {o.coverage2035Pct != null && (
            <div className={`callout mt ${o.coverage2035Pct < 100 ? 'warn' : ''}`}>
              <strong>Versorgungsdeckung 2035:</strong> Das erwartete Bergbauangebot deckt laut IEA {o.coverage2035Pct} % des Primärbedarfs im STEPS
              {o.coverage2035Pct < 100 ? ` – eine Lücke von rund ${100 - o.coverage2035Pct} %.` : ' – rechnerisch ein Überschuss.'} (S. 111)
            </div>
          )}
          <SourceTag ids="iea-gcmo26-report" />
        </Card>
      )}
    </>
  );
}

function SupplyStage({ st, unit }: { st: IeaSupplyStage; unit: string }) {
  const years = st.world.map((p) => p.year);
  const top = [...st.byCountry].filter((c) => c.iso2 !== 'XX')
    .sort((a, b) => (b.points.find((p) => p.year === 2025)?.value ?? 0) - (a.points.find((p) => p.year === 2025)?.value ?? 0)).slice(0, 4);
  return (
    <div className="table-wrap">
      <h3>{st.label}</h3>
      <table className="mt-s">
        <thead><tr><th>{unit}</th>{years.map((y) => <th key={y} className="num">{y}{y > 2025 ? ' P' : ''}</th>)}</tr></thead>
        <tbody>
          <tr><td><strong>Welt</strong></td>{st.world.map((p) => <td key={p.year} className="num"><strong>{fmtNum(p.value)}</strong></td>)}</tr>
          {top.map((c) => (
            <tr key={c.iso2}><td>{countryName(c.iso2)}</td>{years.map((y) => <td key={y} className="num small">{fmtNum(c.points.find((p) => p.year === y)?.value)}</td>)}</tr>
          ))}
          <tr><td className="small">Anteil der drei größten Länder</td>{st.top3SharePct.map((p) => <td key={p.year} className="num small">{p.value} %</td>)}</tr>
        </tbody>
      </table>
    </div>
  );
}
