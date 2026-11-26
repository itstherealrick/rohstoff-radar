import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { COMPANIES, COMPANY_BY_ID } from '../data/companies';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { INDUSTRY_BY_ID } from '../data/industries';
import { countryName } from '../data/countries';
import { Card, Change, CommodityChip, Level, QuoteLine, RefList, SourceTag } from '../components/ui';
import { WatchButton } from './WatchlistPage';
import { LiveLine } from '../components/charts';
import { NewsEntry } from '../components/News';
import { useNews, useQuotes } from '../lib/api';
import { analyzeNews } from '../lib/impact';
import { driversForCommodity, supplyRisk } from '../lib/analysis';
import { fmtPrice } from '../lib/format';

export function CompaniesPage() {
  const nav = useNavigate();
  const [filter, setFilter] = useState('');
  const [role, setRole] = useState('');
  const { quotes } = useQuotes(COMPANIES.map((c) => c.ticker), '1y');
  const rows = COMPANIES.filter((c) => (!filter || c.exposures.some((e) => e.commodityId === filter)) && (!role || c.roles.includes(role as never)));
  const roles = [...new Set(COMPANIES.flatMap((c) => c.roles))];
  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Unternehmen</h1>
          <p className="sub">{COMPANIES.length} börsennotierte Unternehmen entlang der Wertschöpfungskette – vom Bergbau über Raffination und Batterien bis zu Autoherstellern, Rüstung und Energietechnik.</p>
        </div>
        <div className="row">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Rohstoff">
            <option value="">Alle Rohstoffe</option>
            {COMMODITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Rolle">
            <option value="">Alle Rollen</option>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
      </div>
      <Card>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Unternehmen</th><th>Land</th><th>Rolle</th><th>Rohstoff-Exposure</th><th className="num">Kurs</th><th className="num">1 T</th><th className="num">1 J</th></tr></thead>
            <tbody>
              {rows.map((c) => {
                const q = quotes[c.ticker];
                return (
                  <tr key={c.id} className="clickable" onClick={() => nav(`/unternehmen/${c.id}`)}>
                    <td><strong>{c.name}</strong> <span className="xs muted">{c.ticker}</span></td>
                    <td className="small">{countryName(c.country)}</td>
                    <td className="xs">{c.roles.join(', ')}</td>
                    <td className="xs secondary">{c.exposures.map((e) => `${COMMODITY_BY_ID[e.commodityId].name} (${e.side === 'Angebot' ? 'P' : 'A'})`).join(', ')}</td>
                    <td className="num small">{q && !q.error ? fmtPrice(q.price, q.currency) : '–'}</td>
                    <td className="num small"><Change v={q?.changePct1d} /></td>
                    <td className="num small"><Change v={q?.perfRange} digits={0} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="xs muted mt-s">P = Produzent/Verarbeiter (profitiert tendenziell von höheren Preisen), A = Abnehmer.</div>
        <SourceTag ids="yahoo" prefix="Kurse" />
      </Card>
    </div>
  );
}

export function CompanyPage() {
  const { id = '' } = useParams();
  const co = COMPANY_BY_ID[id];
  const [range, setRange] = useState<'1mo' | '6mo' | '1y' | '5y'>('1y');
  const { quotes } = useQuotes(co ? [co.ticker] : [], range);
  const news = useNews();
  const related = useMemo(() => news.items.filter((it) => analyzeNews(it).companies.includes(id)), [news.items, id]);
  if (!co) return <div className="empty">Unternehmen nicht gefunden.</div>;
  const q = quotes[co.ticker];
  const peers = COMPANIES.filter((c) => c.id !== co.id && c.exposures.some((e) => co.exposures.some((x) => x.commodityId === e.commodityId))).slice(0, 10);

  return (
    <div className="stack">
      <div>
        <div className="crumbs"><Link to="/unternehmen">Unternehmen</Link> / {co.name}</div>
        <div className="page-head">
          <div>
            <h1>{co.name} <span className="muted" style={{ fontSize: 16, fontWeight: 400 }}>{co.ticker}</span></h1>
            <p className="sub">{countryName(co.country)} · {co.roles.join(' · ')}</p>
          </div>
          <div className="row">
            <WatchButton symbol={co.ticker} label={co.name} />
            <Link className="btn" to={`/netzwerk?fokus=company:${co.id}`}>Im Netzwerk zeigen →</Link>
          </div>
        </div>
      </div>
      <div className="grid g3">
        <Card title="Kursverlauf" className="span2" right={
          <select value={range} onChange={(e) => setRange(e.target.value as typeof range)} aria-label="Zeitraum">
            <option value="1mo">1 Monat</option><option value="6mo">6 Monate</option><option value="1y">1 Jahr</option><option value="5y">5 Jahre</option>
          </select>
        }>
          <QuoteLine q={q} />
          {q?.series && q.series.length > 1 ? <LiveLine series={q.series} name={co.ticker} currency={q.currency} height={280} /> : <div className="empty">{q?.error ?? 'lädt …'}</div>}
          <div className="xs muted">{q?.exchange} · Stand {q?.asOf ? new Date(q.asOf).toLocaleString('de-DE') : '–'} {q?.high52 != null && `· 52 W: ${fmtPrice(q.low52, null)} – ${fmtPrice(q.high52, null)}`}</div>
          <SourceTag ids="yahoo" />
        </Card>
        <Card title="Profil">
          <p className="small secondary">{co.description}</p>
          {co.sources?.length ? <div className="mt-s"><RefList refs={co.sources} title={`Geprüft ${co.verified === '2026-11' ? 'im November 2026' : co.verified ?? ''} anhand`} /></div> : null}
          <h3 className="mt">Industrien</h3>
          <div className="row mt-s" style={{ gap: 6 }}>{co.industries.map((i) => <Link key={i} className="chip" to={`/industrie/${i}`}>{INDUSTRY_BY_ID[i].icon} {INDUSTRY_BY_ID[i].name}</Link>)}</div>
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Rohstoff-Exposure & Wirkungsketten" subtitle="Welche Faktoren treffen das Unternehmen über seine Rohstoffe?">
          <div className="stack">
            {co.exposures.map((e) => {
              const c = COMMODITY_BY_ID[e.commodityId];
              const top = driversForCommodity(c.id).slice(0, 4);
              return (
                <div key={e.commodityId} className="card" style={{ boxShadow: 'none' }}>
                  <div className="row between">
                    <CommodityChip c={c} />
                    <span className="small">{e.side === 'Angebot' ? 'Produzent/Verarbeiter' : 'Abnehmer'} · Bedeutung <Level n={e.weight} /></span>
                  </div>
                  {e.note && <div className="xs muted mt-s">{e.note}</div>}
                  <div className="xs secondary mt-s">Versorgungsrisiko {c.name}: {supplyRisk(c).score}/100</div>
                  <ul className="xs" style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                    {top.map(({ driver, pressure }) => {
                      const good = (pressure > 0) === (e.side === 'Angebot');
                      return (
                        <li key={driver.id}>
                          <Link to={`/einflussfaktoren#${driver.id}`}>{driver.name}</Link> → {c.name} {pressure > 0 ? '▲' : '▼'} → für {co.name}{' '}
                          <span className={good ? 'up' : 'down'}>{good ? 'tendenziell positiv' : 'tendenziell negativ'}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </Card>
        <Card title={`Nachrichten (${related.length})`} subtitle="Meldungen, in denen das Unternehmen genannt wird">
          {!related.length && <div className="empty">Keine aktuellen Meldungen mit Namensnennung.</div>}
          <div className="news-list">{related.slice(0, 15).map((it) => <NewsEntry key={it.id} item={it} isNew={news.isNew(it)} />)}</div>
        </Card>
      </div>
      <Card title="Vergleichbare Unternehmen" subtitle="Gleiche Rohstoffe im Fokus">
        <div className="row" style={{ gap: 6 }}>
          {peers.map((p) => <Link key={p.id} className="chip" to={`/unternehmen/${p.id}`}>{p.name}</Link>)}
        </div>
      </Card>
    </div>
  );
}
