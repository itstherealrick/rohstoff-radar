import { Link, useParams } from 'react-router-dom';
import { INDUSTRIES, INDUSTRY_BY_ID } from '../data/industries';
import { COMMODITY_BY_ID } from '../data/commodities';
import { COMPANIES } from '../data/companies';
import { DRIVERS } from '../data/drivers';
import { Card, CommodityChip, Level, QuoteLine } from '../components/ui';
import { useQuotes } from '../lib/api';

export function IndustriesPage() {
  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Industrien</h1>
          <p className="sub">Welche Branchen treiben die Nachfrage nach welchen Rohstoffen? Klicken Sie auf eine Industrie für Rohstoffbedarf, Trends und Unternehmen.</p>
        </div>
      </div>
      <div className="grid g3">
        {INDUSTRIES.map((ind) => (
          <Link key={ind.id} to={`/industrie/${ind.id}`} className="card link-card">
            <h2>{ind.icon} {ind.name}</h2>
            <p className="small secondary mt-s">{ind.description}</p>
            <div className="row mt-s" style={{ gap: 6 }}>
              {ind.demand.filter((d) => d.intensity >= 2).map((d) => (
                <span key={d.commodityId} className="chip">{COMMODITY_BY_ID[d.commodityId].name} <Level n={d.intensity} /></span>
              ))}
            </div>
          </Link>
        ))}
      </div>
      <Card title="Matrix: Industrie × Rohstoff" subtitle="Nachfrageintensität (●●● = Schlüsselrohstoff). Qualitative Einordnung.">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Industrie</th>{Object.values(COMMODITY_BY_ID).map((c) => <th key={c.id} className="num" title={c.name}>{c.name}</th>)}</tr>
            </thead>
            <tbody>
              {INDUSTRIES.map((ind) => (
                <tr key={ind.id}>
                  <td><Link to={`/industrie/${ind.id}`}>{ind.icon} {ind.name}</Link></td>
                  {Object.values(COMMODITY_BY_ID).map((c) => {
                    const d = ind.demand.find((x) => x.commodityId === c.id);
                    return <td key={c.id} className="num" title={d?.mechanism}>{d ? <Level n={d.intensity} /> : <span className="muted">·</span>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export function IndustryPage() {
  const { id = '' } = useParams();
  const ind = INDUSTRY_BY_ID[id];
  const companies = COMPANIES.filter((c) => c.industries.includes(id));
  const { quotes } = useQuotes(companies.map((c) => c.ticker), '1y');
  if (!ind) return <div className="empty">Industrie nicht gefunden.</div>;
  const drivers = DRIVERS.filter((d) => d.industries?.includes(id) || d.effects.some((e) => ind.demand.some((x) => x.commodityId === e.commodityId && x.intensity === 3)));
  return (
    <div className="stack">
      <div>
        <div className="crumbs"><Link to="/industrien">Industrien</Link> / {ind.name}</div>
        <div className="page-head">
          <div>
            <h1>{ind.icon} {ind.name}</h1>
            <p className="sub">{ind.description}</p>
          </div>
          <Link className="btn" to={`/netzwerk?fokus=industry:${ind.id}`}>Im Netzwerk zeigen →</Link>
        </div>
      </div>
      <div className="grid g2">
        <Card title="Rohstoffbedarf" subtitle="Was wird wofür gebraucht?">
          <table>
            <thead><tr><th>Rohstoff</th><th>Intensität</th><th>Verwendung</th></tr></thead>
            <tbody>
              {[...ind.demand].sort((a, b) => b.intensity - a.intensity).map((d) => (
                <tr key={d.commodityId}>
                  <td><CommodityChip c={COMMODITY_BY_ID[d.commodityId]} /></td>
                  <td><Level n={d.intensity} /></td>
                  <td className="small secondary">{d.mechanism}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card title="Trends & Entwicklungen">
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
            {ind.trends.map((tr) => <li key={tr}>{tr}</li>)}
          </ul>
          <h3 className="mt">Relevante Einflussfaktoren</h3>
          <div className="row mt-s" style={{ gap: 6 }}>
            {drivers.map((d) => <Link key={d.id} className="chip" to={`/einflussfaktoren#${d.id}`}>{d.name}</Link>)}
          </div>
        </Card>
      </div>
      <Card title="Unternehmen dieser Industrie">
        <div className="grid g3">
          {companies.map((co) => (
            <Link key={co.id} to={`/unternehmen/${co.id}`} className="card link-card" style={{ boxShadow: 'none' }}>
              <div className="row between"><strong>{co.name}</strong><span className="xs muted">{co.ticker}</span></div>
              <div className="xs muted">{co.roles.join(' · ')}</div>
              <div className="mt-s"><QuoteLine q={quotes[co.ticker]} /></div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
