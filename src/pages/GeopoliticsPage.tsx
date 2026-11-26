import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { EVENTS } from '../data/events';
import { countryName } from '../data/countries';
import type { EventType } from '../data/types';
import { Card, SourceTag, SrcInline, EventSources } from '../components/ui';
import { EChart } from '../components/EChart';
import { productionShares } from '../lib/analysis';
import { CHINA_CONTROLS_STATUS } from '../data/chinaStatus';
import { Collapsible } from '../components/ui';
import { axisStyle, baseChart, useTokens } from '../lib/theme';
import { fmtEventDate, fmtPct, timeAgo } from '../lib/format';
import { useNews } from '../lib/api';
import { analyzeNews } from '../lib/impact';

export function GeopoliticsPage() {
  const t = useTokens();
  const nav = useNavigate();
  const [country, setCountry] = useState('CN');
  const [type, setType] = useState<EventType | ''>('');
  const [cm, setCm] = useState('');

  const countries = useMemo(() => {
    const s = new Map<string, number>();
    for (const c of COMMODITIES) for (const p of productionShares(c)) if (p.pct >= 5) s.set(p.iso2, (s.get(p.iso2) ?? 0) + p.pct);
    return [...s.entries()].sort((a, b) => b[1] - a[1]).map(([iso]) => iso);
  }, []);

  const countryChart = useMemo(() => {
    const rows = COMMODITIES.filter((c) => c.id !== 'germanium').map((c) => {
      const p = productionShares(c).find((x) => x.iso2 === country)?.pct ?? 0;
      const r = c.topRefiner?.iso2 === country ? c.topRefiner.pct : null;
      return { c, p, r };
    }).sort((a, b) => a.p - b.p);
    return {
      ...baseChart(t),
      grid: { left: 8, right: 40, top: 36, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 8 },
      tooltip: { ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.grid + '66' } }, valueFormatter: (v: number | null) => (v == null ? '–' : fmtPct(v, 0)) },
      xAxis: { type: 'value', max: 100, ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: '{value} %' } },
      yAxis: { type: 'category', data: rows.map((r) => r.c.name), ...axisStyle(t), axisLabel: { color: t.text2, fontSize: 12 } },
      series: [
        { type: 'bar', name: 'Anteil Bergwerksförderung (USGS 2025e)', data: rows.map((r) => Math.round(r.p)), itemStyle: { color: t.series[0], borderRadius: [0, 4, 4, 0] }, barMaxWidth: 10, barGap: '20%',
          label: { show: true, position: 'right', color: t.text2, fontSize: 10, formatter: (p: any) => (p.value ? `${p.value} %` : '') } },
        { type: 'bar', name: 'Anteil Raffination, falls führend (IEA 2025)', data: rows.map((r) => r.r), itemStyle: { color: t.series[1], borderRadius: [0, 4, 4, 0] }, barMaxWidth: 10,
          label: { show: true, position: 'right', color: t.text2, fontSize: 10, formatter: (p: any) => (p.value ? `${p.value} %` : '') } },
      ],
    };
  }, [country, t]);

  const timeline = EVENTS.filter((e) => (!type || e.type === type) && (!cm || e.commodities.includes(cm))).sort((a, b) => b.date.localeCompare(a.date));
  const controls = COMMODITIES.map((c) => {
    const ev = EVENTS.filter((e) => e.commodities.includes(c.id) && e.type === 'Exportkontrolle').sort((a, b) => a.date.localeCompare(b.date));
    return { c, first: ev[0], last: ev.at(-1), count: ev.length };
  }).filter((x) => x.count > 0);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Geopolitik & Abhängigkeiten</h1>
          <p className="sub">Wie abhängig ist die Welt von einzelnen Ländern? Seit 2023 hat sich die Zahl der Zolltarifnummern unter chinesischen Exportkontrollen verdreifacht; daneben setzen die DR Kongo (Kobalt), Indonesien (Nickel), Simbabwe (Lithium) und Mosambik (Graphit) Handelsbeschränkungen ein. <SrcInline id="iea-gcmo26-es" /></p>
        </div>
      </div>

      <Card title="Stand der chinesischen Exportkontrollen" subtitle={`Recherchiert am ${fmtDateDe(CHINA_CONTROLS_STATUS.asOf)} anhand der Bekanntmachungen von Handelsministerium (MOFCOM) und Zollverwaltung sowie Fachpresse`}>
        <ExportNewsSince asOf={CHINA_CONTROLS_STATUS.asOf} />
        <p className="secondary">{CHINA_CONTROLS_STATUS.summary}</p>
        <div className="mt-s">
          <Collapsible title={`Maßnahmen im Einzelnen (${CHINA_CONTROLS_STATUS.details.length})`}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Maßnahme</th><th>Status</th><th>Seit / bis</th></tr></thead>
                <tbody>
                  {CHINA_CONTROLS_STATUS.details.map((d) => (
                    <tr key={d.measure}>
                      <td className="small">{d.measure}</td>
                      <td className="small secondary">{d.status} <span className="src-inline">[{d.sources.map((u, i) => <span key={u}>{i > 0 && ', '}<a href={u} target="_blank" rel="noreferrer">{hostOf(u)}</a></span>)}]</span></td>
                      <td className="xs">{d.since}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Collapsible>
        </div>
        {CHINA_CONTROLS_STATUS.openQuestions.length > 0 && (
          <div className="callout warn mt-s">
            <strong>Noch offen (neue Bekanntmachungen erscheinen im Newsfeed):</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{CHINA_CONTROLS_STATUS.openQuestions.map((q) => <li key={q}>{q}</li>)}</ul>
          </div>
        )}
      </Card>

      <div className="grid g2">
        <Card title="Länderprofil: Marktanteile" subtitle="Anteil eines Landes an Förderung bzw. – falls größter Raffinadeur – an der Verarbeitung"
          right={<select value={country} onChange={(e) => setCountry(e.target.value)} aria-label="Land">{countries.map((iso) => <option key={iso} value={iso}>{countryName(iso)}</option>)}</select>}>
          <EChart option={countryChart} height={380} onEvents={{ click: (p) => nav(`/rohstoff/${COMMODITIES.find((c) => c.name === p.name)?.id}`) }} />
          <SourceTag ids={['usgs-ree', 'iea-gcmo26-es']} prefix="Quellen (u. a.)" />
        </Card>
        <Card title="Exportkontrollen & Handelsbeschränkungen" subtitle="Kuratiert – aktueller Stand im Newsfeed">
          <table>
            <thead><tr><th>Rohstoff</th><th>Erste Maßnahme</th><th>Letzte Änderung</th></tr></thead>
            <tbody>
              {controls.map(({ c, first, last }) => (
                <tr key={c.id}>
                  <td><Link to={`/rohstoff/${c.id}`}>{c.name}</Link></td>
                  <td className="small">{first && fmtEventDate(first.date)}<div className="xs muted">{first?.title}</div></td>
                  <td className="small">{last && fmtEventDate(last.date)}<div className="xs muted">{last?.title}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="callout mt">
            <strong>Warum die Weiterverarbeitung entscheidend ist:</strong> Bis 2035 könnten Projekte außerhalb Chinas knapp 50 kt Seltene Erden fördern, aber nur &lt; 40 kt raffinieren und ≈ 18 kt zu Metallen/Magneten verarbeiten. Bei Batterien entspricht die geplante Kathodenproduktion nur ≈ ⅓ der Lithium-Bergbaukapazität. <SrcInline id="iea-gcmo26-outlook" />
          </div>
        </Card>
      </div>

      <Card title="Chronik" subtitle={`${timeline.length} Ereignisse`}
        right={
          <div className="row">
            <select value={type} onChange={(e) => setType(e.target.value as EventType | '')} aria-label="Typ">
              <option value="">Alle Typen</option>
              {['Exportkontrolle', 'Angebotsstörung', 'Handelspolitik', 'Industriepolitik', 'Markt', 'Technologie'].map((x) => <option key={x}>{x}</option>)}
            </select>
            <select value={cm} onChange={(e) => setCm(e.target.value)} aria-label="Rohstoff">
              <option value="">Alle Rohstoffe</option>
              {COMMODITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        }>
        <div className="legend" style={{ marginBottom: 12 }}>
          <span><span className="sw" style={{ background: t.series[7] }} />Exportkontrolle</span>
          <span><span className="sw" style={{ background: t.series[1] }} />Angebotsstörung</span>
          <span><span className="sw" style={{ background: t.series[6] }} />Handelspolitik</span>
          <span><span className="sw" style={{ background: t.series[2] }} />Industriepolitik</span>
          <span><span className="sw" style={{ background: t.accent }} />Markt</span>
        </div>
        <div className="timeline">
          {timeline.map((e) => (
            <div key={e.title} className={`tl-item ${e.type}`}>
              <div className="tl-date">{fmtEventDate(e.date)} · {e.type} · {e.countries.map(countryName).join(', ')} {e.status && <span className="badge new">{e.status}</span>}</div>
              <div className="tl-title">{e.title}</div>
              <div className="small secondary">{e.description} <EventSources e={e} /></div>
              <div className="row mt-s" style={{ gap: 6 }}>
                {e.commodities.map((id) => <Link key={id} className="chip" to={`/rohstoff/${id}`}>{COMMODITY_BY_ID[id].name}</Link>)}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function hostOf(u: string) {
  try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; }
}

function fmtDateDe(iso: string) {
  const [y, m, d] = iso.split('-');
  return d ? `${d}.${m}.${y}` : iso;
}

/** Neue Meldungen zu Exportkontrollen seit dem Recherchestand – zeigt, ob der kuratierte Stand nachgetragen werden sollte. */
function ExportNewsSince({ asOf }: { asOf: string }) {
  const news = useNews();
  const since = new Date(`${asOf}T00:00:00Z`).getTime();
  const items = useMemo(() => news.items
    .filter((it) => new Date(it.published).getTime() >= since)
    .filter((it) => { const a = analyzeNews(it); return a.category === 'Exportkontrolle' && a.confidence !== 'niedrig'; })
    .sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime()), [news.items, since]);
  const ageDays = Math.floor((Date.now() - since) / 86_400_000);
  if (!items.length && ageDays < 30) return null;
  return (
    <div className="callout warn" style={{ marginBottom: 10 }}>
      {items.length > 0
        ? <><strong>{items.length} neue Meldung{items.length === 1 ? '' : 'en'} zu Exportkontrollen</strong> seit dem Recherchestand ({fmtDateDe(asOf)}). Der Stand unten ist kuratiert und wird nicht automatisch aktualisiert – bitte mit den Meldungen abgleichen:</>
        : <>Der Recherchestand ist {ageDays} Tage alt. Er wird nicht automatisch aktualisiert; neue Entwicklungen zeigt der Newsfeed.</>}
      {items.length > 0 && (
        <ul className="small" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
          {items.slice(0, 4).map((it) => (
            <li key={it.id}><a href={it.url || it.link} target="_blank" rel="noreferrer">{it.title}</a> <span className="muted">· {it.source ?? ''} · {timeAgo(it.published)}</span></li>
          ))}
          {items.length > 4 && <li><Link to="/news">alle im Newsfeed (Kategorie Exportkontrolle) …</Link></li>}
        </ul>
      )}
    </div>
  );
}
