import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { COMPANIES, INDICATORS } from '../data/companies';
import { DRIVERS, DRIVER_BY_ID } from '../data/drivers';
import { countryName } from '../data/countries';
import { Card, Change, SourceTag } from '../components/ui';
import { EChart } from '../components/EChart';
import { useQuotes } from '../lib/api';
import { commodityPressure, companyImpact, effectKey, PRESETS, supplyRisk, type Scenario, type WeightOverrides } from '../lib/analysis';
import { axisStyle, baseChart, groupColor, useTokens } from '../lib/theme';
import { fmtNum, fmtPrice } from '../lib/format';

const LEVELS = ['deutlich schwächer', 'schwächer', 'wie heute', 'stärker', 'deutlich stärker'];
const WEIGHTS_KEY = 'rr.weights';

function readWeights(): WeightOverrides {
  try { return JSON.parse(localStorage.getItem(WEIGHTS_KEY) || '{}'); } catch { return {}; }
}
function writeWeights(w: WeightOverrides) {
  try { localStorage.setItem(WEIGHTS_KEY, JSON.stringify(w)); } catch { /* Speicher nicht verfügbar */ }
}

export function InvestmentPage() {
  const t = useTokens();
  const nav = useNavigate();
  const [scenario, setScenario] = useState<Scenario>(PRESETS[1].scenario);
  const [preset, setPreset] = useState(PRESETS[1].id);
  const [selC, setSelC] = useState<string | null>(null);
  const [weights, setWeights] = useState<WeightOverrides>(readWeights);
  const setWeight = (k: string, v: number | null) => {
    const next = { ...weights };
    if (v == null) delete next[k]; else next[k] = v;
    setWeights(next); writeWeights(next);
  };
  const pressure = useMemo(() => commodityPressure(scenario, weights), [scenario, weights]);
  const impacts = useMemo(() => companyImpact(pressure), [pressure]);
  const maxP = Math.max(1, ...pressure.map((p) => Math.abs(p.total)));
  const allSymbols = useMemo(() => [...COMPANIES.map((c) => c.ticker), ...INDICATORS.map((i) => i.symbol)], []);
  const { quotes, fetchedAt } = useQuotes(allSymbols, '1y');

  const matrix = useMemo(() => {
    const pts = COMMODITIES.map((c) => ({ c, x: supplyRisk(c).score, y: pressure.find((p) => p.commodityId === c.id)!.total }));
    return {
      ...baseChart(t),
      grid: { left: 8, right: 72, top: 16, bottom: 28, containLabel: true },
      tooltip: { ...baseChart(t).tooltip, trigger: 'item', formatter: (p: any) => `<b>${p.data.name}</b><br/>Versorgungsrisiko: ${p.data.value[0]}<br/>Szenario-Preisdruck: ${fmtNum(p.data.value[1], 1)}` },
      xAxis: { type: 'value', name: 'Versorgungsrisiko-Index →', nameLocation: 'middle', nameGap: 24, min: 30, max: 100, ...axisStyle(t) },
      yAxis: { type: 'value', ...axisStyle(t) },
      series: [{
        type: 'scatter', symbolSize: 16,
        data: pts.map((p) => ({ name: p.c.name, id: p.c.id, value: [p.x, Number(p.y.toFixed(2))], itemStyle: { color: groupColor(t, p.c.group), borderColor: t.surface, borderWidth: 2 } })),
        label: { show: true, position: 'right', color: t.text, fontSize: 11, formatter: '{b}' },
        markLine: { silent: true, symbol: 'none', lineStyle: { color: t.axis, type: 'dashed' }, data: [{ yAxis: 0 }], label: { show: false } },
      }],
    };
  }, [pressure, t]);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!;
    setPreset(id);
    setScenario({ ...p.scenario });
  };

  const byCategory = DRIVERS.reduce<Record<string, typeof DRIVERS>>((acc, d) => { (acc[d.category] ||= []).push(d); return acc; }, {});
  const winners = impacts.filter((i) => i.total > 0.01).slice(0, 8);
  const losers = impacts.filter((i) => i.total < -0.01).slice(-8).reverse();
  const sel = selC ? pressure.find((p) => p.commodityId === selC) : null;

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Investment & Szenarien</h1>
          <p className="sub">Wie wirken sich Entwicklungen auf Rohstoffpreise und Unternehmen aus? Stellen Sie Einflussfaktoren ein – das transparente Wirkungsmodell berechnet den Preisdruck je Rohstoff und die Betroffenheit von Unternehmen entlang der Wertschöpfung.</p>
        </div>
      </div>
      <div className="callout warn">⚠️ Qualitatives Analysewerkzeug, <strong>keine Anlageberatung und keine Kursprognose</strong>. Die Stärken (1–3) der Nachfragewirkungen sind, wo möglich, aus IEA-Projektionen berechnet; die übrigen sind begründete Einschätzungen – alle lassen sich unten unter „Stärken anpassen“ ändern. Kurse verzögert, ohne Gewähr.</div>

      <Card title="1 · Szenario wählen oder einstellen">
        <div className="row" style={{ marginBottom: 12 }}>
          {PRESETS.map((p) => (
            <button key={p.id} className={`chip ${preset === p.id ? 'on' : ''}`} onClick={() => applyPreset(p.id)} title={p.description}>{p.name}</button>
          ))}
        </div>
        <p className="small secondary" style={{ marginBottom: 12 }}>{PRESETS.find((p) => p.id === preset)?.description ?? 'Eigenes Szenario'}</p>
        <div className="grid g3">
          {Object.entries(byCategory).map(([cat, ds]) => (
            <div key={cat} className="stack" style={{ gap: 10 }}>
              <div className="xs muted" style={{ textTransform: 'uppercase', letterSpacing: '.05em' }}>{cat}</div>
              {ds.map((d) => {
                const v = scenario[d.id] ?? 0;
                return (
                  <div key={d.id}>
                    <div className="row between small">
                      <Link to={`/einflussfaktoren#${d.id}`} title={d.description}>{d.name}</Link>
                      <span className={v > 0 ? 'down' : v < 0 ? 'up' : 'muted'}>{LEVELS[v + 2]}</span>
                    </div>
                    <input type="range" min={-2} max={2} step={1} value={v} aria-label={d.name}
                      onChange={(e) => { setPreset('custom'); setScenario({ ...scenario, [d.id]: Number(e.target.value) }); }} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </Card>

      <WeightsCard weights={weights} setWeight={setWeight} reset={() => { setWeights({}); writeWeights({}); }} />

      <div className="grid g2">
        <Card title="2 · Preisdruck je Rohstoff" subtitle="Summe aus Faktor-Intensität × Wirkungsstärke (Nachfrage +, Angebot −, Kosten ×0,5). Klick für Aufschlüsselung.">
          {pressure.slice().sort((a, b) => b.total - a.total).map((p) => {
            const c = COMMODITY_BY_ID[p.commodityId];
            const w = (Math.abs(p.total) / maxP) * 50;
            return (
              <div key={p.commodityId} className="bar-row" style={{ cursor: 'pointer' }} onClick={() => setSelC(p.commodityId)}>
                <span style={{ fontWeight: selC === p.commodityId ? 700 : 400 }}>{c.name}</span>
                <div className="bar-track" style={{ background: 'transparent' }}>
                  <div className="bar-center" />
                  <div className="bar-fill" style={{ left: p.total >= 0 ? '50%' : `${50 - w}%`, width: `${w}%`, background: p.total >= 0 ? t.divNeg : t.divPos }} />
                </div>
                <span className="num tabular small" style={{ textAlign: 'right' }}>{p.total > 0 ? '+' : ''}{fmtNum(p.total, 1)}</span>
              </div>
            );
          })}
          <div className="legend mt-s"><span><span className="sw" style={{ background: t.divNeg }} />Preisdruck ↑ (Knappheit/Nachfrage)</span><span><span className="sw" style={{ background: t.divPos }} />Preisdruck ↓ (Angebot/Substitution)</span></div>
          {sel && (
            <div className="callout mt">
              <strong>{COMMODITY_BY_ID[sel.commodityId].name}</strong> – Beiträge:
              {sel.contributions.length === 0 && <div>Keine aktiven Faktoren.</div>}
              {sel.contributions.sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).map((x) => (
                <div key={x.driverId} className="row between"><span>{DRIVER_BY_ID[x.driverId].name}</span><span className={x.value > 0 ? 'down' : 'up'}>{x.value > 0 ? '+' : ''}{fmtNum(x.value, 1)}</span></div>
              ))}
            </div>
          )}
        </Card>
        <Card title="3 · Chancen-Risiko-Matrix" subtitle="x: struktureller Versorgungsrisiko-Index · y: Preisdruck im Szenario. Oben rechts: knappe, konzentrierte Märkte unter Aufwärtsdruck – Chancen für Produzenten außerhalb des dominanten Landes, Risiken für Abnehmer.">
          <EChart option={matrix} height={360} onEvents={{ click: (p) => nav(`/rohstoff/${p.data.id}`) }} ariaLabel="Chancen-Risiko-Matrix" />
          <div className="legend">
            {[...new Set(COMMODITIES.map((c) => c.group))].map((g) => (
              <span key={g}><span className="sw" style={{ background: groupColor(t, g) }} />{g}</span>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid g2">
        <Card title="4a · Potenziell begünstigte Unternehmen" subtitle="Produzenten der Rohstoffe mit Preisdruck ↑ bzw. Abnehmer von Rohstoffen mit Preisdruck ↓">
          <ImpactTable rows={winners} quotes={quotes} positive />
        </Card>
        <Card title="4b · Potenziell belastete Unternehmen" subtitle="Abnehmer unter Kosten-/Versorgungsdruck bzw. Produzenten mit fallenden Preisen">
          <ImpactTable rows={losers} quotes={quotes} />
        </Card>
      </div>

      <Card title="5 · Marktübersicht: Unternehmen & Indikatoren" subtitle={<>Live-Kurse (verzögert) · abgerufen {fetchedAt ? new Date(fetchedAt).toLocaleTimeString('de-DE') : '…'} · eigene Auswahl mit Preisalarmen: <Link to="/watchlist">Watchlist</Link></>}>
        <Watchlist quotes={quotes} />
        <SourceTag ids={['yahoo', 'eastmoney']} />
      </Card>
    </div>
  );
}

function WeightsCard({ weights, setWeight, reset }: { weights: WeightOverrides; setWeight: (k: string, v: number | null) => void; reset: () => void }) {
  const [open, setOpen] = useState(false);
  const changed = Object.keys(weights).length;
  return (
    <Card
      title="Stärken anpassen"
      subtitle={changed ? `${changed} Stärke(n) gegenüber dem Standard geändert – im Browser gespeichert` : 'Standard: Nachfragewirkungen mit IEA-Bezug aus Daten berechnet, übrige als begründete Einschätzung'}
      right={<div className="row">{changed > 0 && <button className="btn small" onClick={reset}>Auf Standard zurücksetzen</button>}<button className="btn small" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? '▾ Ausblenden' : '▸ Anzeigen'}</button></div>}
    >
      {open && (
        <div className="table-wrap" style={{ maxHeight: 520, overflowY: 'auto' }}>
          <table>
            <thead><tr><th>Faktor</th><th>Rohstoff</th><th>Kanal</th><th>Grundlage</th><th>Stärke</th></tr></thead>
            <tbody>
              {DRIVERS.flatMap((d) => d.effects.map((e) => {
                const k = effectKey(d.id, e);
                const v = weights[k] ?? e.strength;
                return (
                  <tr key={k}>
                    <td className="small">{d.name}</td>
                    <td className="small">{COMMODITY_BY_ID[e.commodityId].name}</td>
                    <td className="xs">{e.channel} {e.direction > 0 ? '↑' : '↓'}</td>
                    <td className="xs muted" title={e.basisNote ?? e.explanation}>{e.basis === 'IEA' ? 'IEA-Daten' : 'Einschätzung'}{weights[k] != null ? ' · geändert' : ''}</td>
                    <td>
                      <select className="weight-select" value={v} onChange={(ev) => setWeight(k, Number(ev.target.value) === e.strength ? null : Number(ev.target.value))} aria-label={`Stärke ${d.name} – ${COMMODITY_BY_ID[e.commodityId].name}`}>
                        <option value={0}>0 – keine Wirkung</option><option value={1}>1 – gering</option><option value={2}>2 – mittel</option><option value={3}>3 – stark</option>
                      </select>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function ImpactTable({ rows, quotes, positive = false }: { rows: ReturnType<typeof companyImpact>; quotes: Record<string, any>; positive?: boolean }) {
  if (!rows.length) return <div className="empty">Im aktuellen Szenario keine nennenswerte Wirkung.</div>;
  return (
    <table>
      <thead><tr><th>Unternehmen</th><th>Wirkung über</th><th className="num">Score</th><th className="num">1 J</th></tr></thead>
      <tbody>
        {rows.map((r) => {
          const q = quotes[r.company.ticker];
          return (
            <tr key={r.company.id}>
              <td><Link to={`/unternehmen/${r.company.id}`}>{r.company.name}</Link> <div className="xs muted">{r.company.ticker} · {countryName(r.company.country)}</div></td>
              <td className="xs secondary">
                {r.parts.filter((p) => Math.abs(p.value) > 0.01).map((p) => `${COMMODITY_BY_ID[p.commodityId].name} (${p.side === 'Angebot' ? 'Produzent' : 'Abnehmer'})`).join(', ')}
              </td>
              <td className={`num ${positive ? 'up' : 'down'}`}>{r.total > 0 ? '+' : ''}{fmtNum(r.total, 1)}</td>
              <td className="num small">{q && !q.error ? <Change v={q.perfRange} digits={0} /> : '–'}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

type SortKey = 'name' | 'perf1d' | 'perf1m' | 'perf1y' | 'pos52';

function Watchlist({ quotes }: { quotes: Record<string, any> }) {
  const [sort, setSort] = useState<SortKey>('perf1y');
  const [filter, setFilter] = useState('');
  const nav = useNavigate();
  const rows = [
    ...INDICATORS.map((i) => ({ id: null as string | null, name: i.label, ticker: i.symbol, kind: 'Indikator', commodities: [i.commodityId] })),
    ...COMPANIES.map((c) => ({ id: c.id, name: c.name, ticker: c.ticker, kind: c.roles[0], commodities: c.exposures.map((e) => e.commodityId) })),
  ].filter((r) => !filter || r.commodities.includes(filter)).map((r) => {
    const q = quotes[r.ticker];
    const pos52 = q?.high52 && q?.low52 && q.high52 > q.low52 ? ((q.price - q.low52) / (q.high52 - q.low52)) * 100 : null;
    return { ...r, q, pos52 };
  });
  const val = (r: (typeof rows)[number]) =>
    sort === 'name' ? 0 : sort === 'perf1d' ? r.q?.changePct1d : sort === 'perf1m' ? r.q?.perf1m : sort === 'perf1y' ? r.q?.perfRange : r.pos52;
  rows.sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : (val(b) ?? -1e9) - (val(a) ?? -1e9)));
  const th = (k: SortKey, label: string, num = true) => (
    <th className={num ? 'num' : ''} style={{ cursor: 'pointer' }} onClick={() => setSort(k)} aria-sort={sort === k ? 'descending' : 'none'}>{label}{sort === k ? ' ▾' : ''}</th>
  );
  return (
    <>
      <div className="row" style={{ marginBottom: 8 }}>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Rohstoff-Filter">
          <option value="">Alle Rohstoffe</option>
          {COMMODITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <span className="xs muted">Spalten anklicken zum Sortieren</span>
      </div>
      <div className="table-wrap" style={{ maxHeight: 560, overflowY: 'auto' }}>
        <table>
          <thead><tr>{th('name', 'Name', false)}<th>Rolle</th><th>Rohstoffe</th><th className="num">Kurs</th>{th('perf1d', '1 T')}{th('perf1m', '1 M')}{th('perf1y', '1 J')}{th('pos52', '52-W-Spanne')}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.ticker} className={r.id ? 'clickable' : ''} onClick={() => r.id && nav(`/unternehmen/${r.id}`)}>
                <td><strong>{r.name}</strong> <span className="xs muted">{r.ticker}</span></td>
                <td className="xs">{r.kind}</td>
                <td className="xs secondary">{r.commodities.map((id) => COMMODITY_BY_ID[id].name).join(', ')}</td>
                <td className="num small">{r.q && !r.q.error ? fmtPrice(r.q.price, r.q.currency) : '–'}</td>
                <td className="num small"><Change v={r.q?.changePct1d} /></td>
                <td className="num small"><Change v={r.q?.perf1m} digits={0} /></td>
                <td className="num small"><Change v={r.q?.perfRange} digits={0} /></td>
                <td className="num small" style={{ minWidth: 110 }}>
                  {r.pos52 != null ? (
                    <div title={`${fmtNum(r.pos52, 0)} % zwischen 52-W-Tief und -Hoch`} style={{ position: 'relative', height: 8, background: 'var(--surface-3)', borderRadius: 99 }}>
                      <span style={{ position: 'absolute', left: `calc(${r.pos52}% - 4px)`, top: 0, width: 8, height: 8, borderRadius: 99, background: 'var(--accent)' }} />
                    </div>
                  ) : '–'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
