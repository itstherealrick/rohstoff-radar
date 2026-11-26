import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { COMMODITIES } from '../data/commodities';
import { EVENTS } from '../data/events';
import { countryName } from '../data/countries';
import { Card, CommodityBadge, Change, RiskStatus, SourceTag, Stat, SrcInline, EventSources } from '../components/ui';
import { EChart } from '../components/EChart';
import { LiveLine } from '../components/charts';
import { NewsEntry } from '../components/News';
import { useNews, useQuotes } from '../lib/api';
import { supplyRisk, topProducer, chinaProductionShare, refinerLabel } from '../lib/analysis';
import { axisStyle, baseChart, useTokens } from '../lib/theme';
import { fmtEventDate, fmtPct, fmtPrice } from '../lib/format';
import { analyzeNews } from '../lib/impact';

export function Dashboard() {
  const t = useTokens();
  const nav = useNavigate();
  const proxySymbols = COMMODITIES.flatMap((c) => c.priceProxies.map((p) => p.symbol));
  const { quotes, fetchedAt } = useQuotes(proxySymbols, '1y');
  const news = useNews();

  const concentration = useMemo(() => {
    const rows = COMMODITIES.map((c) => ({
      c,
      top: c.id === 'germanium' ? null : topProducer(c),
      ref: c.topRefiner,
    })).reverse();
    return {
      ...baseChart(t),
      grid: { left: 8, right: 40, top: 36, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 8 },
      tooltip: {
        ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.grid + '66' } },
        formatter: (ps: any[]) => {
          const r = rows[ps[0].dataIndex];
          const a = r.top ? `${countryName(r.top.iso2)}: ${fmtPct(r.top.pct, 0)}` : 'keine globalen Daten';
          const b = r.ref ? `${countryName(r.ref.iso2)}: ${refinerLabel(r.c)}${r.ref.refersTo ? ` (${r.ref.refersTo})` : ''}` : '–';
          return `<b>${r.c.name}</b><br/>Größtes Förderland – ${a}<br/>Größtes Raffinadeland – ${b}`;
        },
      },
      xAxis: { type: 'value', max: 100, ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: '{value} %' } },
      yAxis: { type: 'category', data: rows.map((r) => r.c.name), ...axisStyle(t), axisLabel: { color: t.text2, fontSize: 12 } },
      series: [
        { type: 'bar', name: 'Anteil größtes Förderland', data: rows.map((r) => (r.top ? Math.round(r.top.pct) : null)), itemStyle: { color: t.series[0], borderRadius: [0, 4, 4, 0] }, barMaxWidth: 10, barGap: '20%' },
        { type: 'bar', name: 'Anteil größtes Raffinadeland (IEA)', data: rows.map((r) => r.ref?.pct ?? null), itemStyle: { color: t.series[1], borderRadius: [0, 4, 4, 0] }, barMaxWidth: 10,
          label: { show: true, position: 'right', color: t.text2, fontSize: 10, formatter: (p: any) => { const iso = rows[p.dataIndex].ref?.iso2; return iso && iso !== 'CN' ? iso : ''; } } },
      ],
    };
  }, [t]);

  const priceChange = useMemo(() => {
    const rows = COMMODITIES.map((c) => {
      const s = c.prices[0];
      const a = s.points.find((p) => p.year === 2023)?.value;
      const b = s.points.find((p) => p.year === 2025)?.value;
      return { c, label: s.label, pct: a && b ? ((b - a) / a) * 100 : 0 };
    }).sort((x, y) => x.pct - y.pct);
    return {
      ...baseChart(t),
      grid: { left: 8, right: 56, top: 8, bottom: 8, containLabel: true },
      tooltip: { ...baseChart(t).tooltip, trigger: 'item', formatter: (p: any) => `<b>${rows[p.dataIndex].c.name}</b><br/>${rows[p.dataIndex].label}<br/>2023 → 2025e: ${fmtPct(p.value, 0, true)}` },
      xAxis: { type: 'value', ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: '{value} %' } },
      yAxis: { type: 'category', data: rows.map((r) => r.c.name), ...axisStyle(t), axisLabel: { color: t.text2, fontSize: 12 } },
      series: [{
        type: 'bar', barMaxWidth: 14,
        data: rows.map((r) => ({ value: Math.round(r.pct), itemStyle: { color: r.pct >= 0 ? t.divNeg : t.divPos, borderRadius: r.pct >= 0 ? [0, 4, 4, 0] : [4, 0, 0, 4] } })),
        label: { show: true, position: 'right', color: t.text2, fontSize: 11, formatter: (p: any) => fmtPct(p.value, 0, true) },
      }],
    };
  }, [t]);

  const recentNews = news.items.slice(0, 6);
  const eventsDesc = [...EVENTS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const exportControlled = new Set(EVENTS.filter((e) => e.type === 'Exportkontrolle' && e.countries.includes('CN')).flatMap((e) => e.commodities));
  const bullish = news.items.slice(0, 80).map(analyzeNews).filter((a) => a.direction !== 0);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Rohstoff-Radar</h1>
          <p className="sub">Seltene Erden, Batteriemetalle und strategische Nebenmetalle: Angebot, Nachfrage, Abhängigkeiten und Marktentwicklung – mit Quellen und Live-Daten.</p>
        </div>
        <div className="small muted">Kurse: {fetchedAt ? new Date(fetchedAt).toLocaleTimeString('de-DE') : '…'} · News: {news.lastRefresh ? new Date(news.lastRefresh).toLocaleTimeString('de-DE') : '…'}</div>
      </div>

      <div className="grid g4">
        <Card><Stat label="Ø Anteil des größten Raffinadelandes" value="70 %" note={<>2025, Schlüsselminerale; 2020: 68 % <SrcInline id="iea-gcmo26-market" /></>} /></Card>
        <Card><Stat label="Rohstoffe unter chinesischen Exportkontrollen" value={`${exportControlled.size} von ${COMMODITIES.length}`} note="seit 2023 (siehe Chronik)" /></Card>
        <Card><Stat label="Gefährdete Wertschöpfung außerhalb Chinas" value="6,5 Bio. $" note={<>pro Jahr bei voller Umsetzung der SE-Kontrollen <SrcInline id="iea-gcmo26-es" /></>} /></Card>
        <Card>
          <Stat label="Neue Meldungen seit letztem Besuch" value={<Link to="/news">{news.newCount}</Link>}
            note={`${bullish.filter((a) => a.direction === 1).length}× Preisdruck ↑ · ${bullish.filter((a) => a.direction === -1).length}× ↓ (letzte 80)`} />
        </Card>
      </div>

      <Card title="Rohstoffe im Überblick" subtitle="Live-Preis: Börsen- oder Händlerpreis des Rohstoffs, wo frei verfügbar, sonst Leitaktie bzw. ETF (verzögert). Risiko-Index: siehe Methodik.">
        <div className="grid g-auto">
          {COMMODITIES.map((c) => {
            // erstes Instrument mit Kursverlauf (wenig gehandelte Futures liefern oft nur einen Stand)
            const proxy = c.priceProxies.find((p) => (quotes[p.symbol]?.series?.length ?? 0) > 2) ?? c.priceProxies[0];
            const q = quotes[proxy.symbol];
            const risk = supplyRisk(c);
            const top = c.id === 'germanium' ? null : topProducer(c);
            const cn = chinaProductionShare(c);
            return (
              <Link key={c.id} to={`/rohstoff/${c.id}`} className="card link-card cm-card" style={{ boxShadow: 'none' }}>
                <div className="cm-top">
                  <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
                    <CommodityBadge c={c} />
                    <div>
                      <div className="cm-name">{c.name}</div>
                      <div className="xs muted">{c.group}</div>
                    </div>
                  </div>
                  <RiskStatus score={risk.score} />
                </div>
                <div className="cm-tag">{c.tagline}</div>
                <dl className="kv">
                  <dt>Größtes Förderland</dt><dd>{top ? `${countryName(top.iso2)} ${fmtPct(top.pct, 0)}` : 'k. A.'}</dd>
                  <dt>Größtes Raffinadeland</dt><dd>{c.topRefiner ? `${countryName(c.topRefiner.iso2)} ${refinerLabel(c)}` : '–'}</dd>
                  <dt>China-Anteil Förderung</dt><dd>{cn == null ? 'führend' : fmtPct(cn, 0)}</dd>
                </dl>
                <div>
                  <div className="row between xs">
                    <span className="muted" title={proxy.label}>{proxy.kind}: {proxy.label.split(' (')[0].split(',')[0]}</span>
                    {q && !q.error && <span style={{ whiteSpace: 'nowrap' }}><strong className="tabular">{fmtPrice(q.price, q.unit ?? q.currency)}</strong> <Change v={q.perfRange ?? q.perfYtd} digits={0} /></span>}
                  </div>
                  {q?.series && q.series.length > 2 ? <LiveLine series={q.series} name={proxy.symbol} height={44} compact /> : <div style={{ height: 44 }} className="xs muted">{q?.error ? 'keine Kursdaten' : q ? 'Verlauf wird aufgebaut' : 'lädt …'}</div>}
                </div>
              </Link>
            );
          })}
        </div>
      </Card>

      <div className="grid g2">
        <Card title="Wo liegt der Engpass? Förderung vs. Raffination" subtitle="Anteil des jeweils größten Landes (USGS 2025e bzw. IEA 2025). Die Verarbeitung ist meist stärker konzentriert als der Bergbau – fast immer in China, bei Nickel in Indonesien (ID), bei der Uran-Anreicherung in Russland (RU).">
          <EChart option={concentration} height={380} onEvents={{ click: (p) => nav(`/rohstoff/${COMMODITIES[COMMODITIES.length - 1 - p.dataIndex].id}`) }} ariaLabel="Konzentration Förderung vs. Raffination" />
          <SourceTag ids={['usgs-copper', 'iea-gcmo26-es']} />
        </Card>
        <Card title="Preisentwicklung 2023 → 2025e" subtitle="Jahresdurchschnittspreise laut USGS (jeweils erste Preisreihe der Detailseite). Rot = Anstieg, Blau = Rückgang. Exportkontrollen trieben die Nebenmetalle, Überangebot drückte Lithium und Nickel.">
          <EChart option={priceChange} height={380} onEvents={{ click: (p) => nav(`/rohstoff/${COMMODITIES.find((c) => c.name === p.name)?.id ?? ''}`) }} ariaLabel="Preisänderung 2023 bis 2025" />
          <SourceTag ids="usgs-antimony" prefix="Quelle: USGS MCS 2026 (je Rohstoff), z. B." />
        </Card>
      </div>

      <div className="grid g2">
        <Card title="Neueste Nachrichten" right={<Link to="/news" className="small">Alle Meldungen →</Link>}>
          {news.error && <div className="callout warn">{news.error}</div>}
          {!recentNews.length && !news.error && <div className="empty">Nachrichten werden geladen …</div>}
          <div className="news-list">
            {recentNews.map((it) => <NewsEntry key={it.id} item={it} isNew={news.isNew(it)} showImpact={false} />)}
          </div>
        </Card>
        <Card title="Geopolitische Chronik" subtitle="Kuratierte Schlüsselereignisse mit Quelle" right={<Link to="/geopolitik" className="small">Ganze Chronik →</Link>}>
          <div className="timeline">
            {eventsDesc.map((e) => (
              <div key={e.title} className={`tl-item ${e.type}`}>
                <div className="tl-date">{fmtEventDate(e.date)} · {e.type}</div>
                <div className="tl-title">{e.title}</div>
                <div className="small secondary">{e.description} <EventSources e={e} /></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
