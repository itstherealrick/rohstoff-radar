import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DRIVERS } from '../data/drivers';
import { COMMODITY_BY_ID } from '../data/commodities';
import { INDUSTRY_BY_ID } from '../data/industries';
import { countryName } from '../data/countries';
import { Card, Level, SourceTag } from '../components/ui';
import { effectPressure } from '../lib/analysis';

export function DriversPage() {
  const loc = useLocation();
  useEffect(() => {
    if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [loc.hash]);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Einflussfaktoren</h1>
          <p className="sub">Technologische, wirtschaftliche und geopolitische Ursachen – und über welchen Kanal (Nachfrage, Angebot, Kosten) sie auf welche Rohstoffe wirken. Diese Faktoren speisen den Szenario-Rechner und das Netzwerk. Die Stärke von Nachfragewirkungen wird, wo die IEA Daten veröffentlicht, aus deren Projektionen berechnet; die übrigen Stärken sind begründete Einschätzungen und im Szenario-Rechner anpassbar.</p>
        </div>
        <Link to="/investment" className="btn primary">Im Szenario-Rechner ausprobieren →</Link>
      </div>
      <div className="grid g2">
        {DRIVERS.map((d) => (
          <div id={d.id} key={d.id} style={{ scrollMarginTop: 16 }}>
            <Card title={d.name} subtitle={d.category} right={<Link to={`/netzwerk?fokus=driver:${d.id}`} className="small">Netzwerk →</Link>}>
              <p className="small secondary">{d.description}</p>
              <table className="mt-s">
                <thead><tr><th>Rohstoff</th><th>Kanal</th><th>Stärke</th><th>Preisdruck</th></tr></thead>
                <tbody>
                  {d.effects.map((e) => {
                    const p = effectPressure(e);
                    return (
                      <tr key={e.commodityId + e.channel}>
                        <td><Link to={`/rohstoff/${e.commodityId}`}>{COMMODITY_BY_ID[e.commodityId].name}</Link><div className="xs muted">{e.explanation}</div>{e.basisNote && <div className="xs muted">{e.basisNote}</div>}</td>
                        <td className="small">{e.channel} {e.direction > 0 ? '↑' : '↓'}</td>
                        <td>
                          <Level n={e.strength} />
                          <div className="xs muted" title={e.basisNote}>{e.basis === 'IEA' ? 'aus IEA-Daten' : 'Einschätzung'}</div>
                        </td>
                        <td className={p > 0 ? 'down' : 'up'}>{p > 0 ? '▲ steigend' : '▼ fallend'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="row mt-s" style={{ gap: 6 }}>
                {d.industries?.map((i) => <Link key={i} className="chip" to={`/industrie/${i}`}>{INDUSTRY_BY_ID[i].icon} {INDUSTRY_BY_ID[i].name}</Link>)}
                {d.countries?.map((c) => <span key={c} className="chip">{countryName(c)}</span>)}
              </div>
              {d.sourceId && <div className="mt-s"><SourceTag ids={d.sourceId} prefix="Faktenbasis" /></div>}
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}
