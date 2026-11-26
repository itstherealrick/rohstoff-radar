import { Link } from 'react-router-dom';
import type { NewsItem } from '../lib/api';
import { analyzeNews } from '../lib/impact';
import { COMMODITY_BY_ID } from '../data/commodities';
import { COMPANY_BY_ID } from '../data/companies';
import { fmtDate, timeAgo } from '../lib/format';

export function NewsEntry({ item, isNew, showImpact = true }: { item: NewsItem; isNew: boolean; showImpact?: boolean }) {
  const a = analyzeNews(item);
  const dirCls = a.direction === 1 ? 'up' : a.direction === -1 ? 'down' : '';
  return (
    <article className={`news-item ${isNew ? 'is-new' : ''}`}>
      <div className="news-meta">
        {isNew && <span className="badge new">NEU</span>}
        <span title={fmtDate(item.published, true)}>{timeAgo(item.published)}</span>
        {item.source && <span>· {item.source}</span>}
        <span>· {item.lang === 'de' ? 'DE' : 'EN'}</span>
        <span className="chip" style={{ padding: '0 8px' }}>{a.category}</span>
        <span
          className="chip method"
          style={{ padding: '0 8px' }}
          title={`Regelbasiert eingeordnet auf Basis: ${a.basis}. Sicherheit: ${a.confidence}.${a.reasoning ? ` ${a.reasoning}` : ''}`}
        >
          Sicherheit: {a.confidence}
        </span>
      </div>
      <a className="news-title" href={item.url || item.link} target="_blank" rel="noreferrer">{item.title}</a>
      {item.snippet && showImpact && item.snippet !== item.title && <p className="news-summary muted">{item.snippet}</p>}
      {(a.commodities.length > 0 || a.companies.length > 0) && (
        <div className="row" style={{ gap: 6 }}>
          {a.commodities.map((id) => COMMODITY_BY_ID[id] && (
            <Link key={id} to={`/rohstoff/${id}`} className="chip">{COMMODITY_BY_ID[id].name}</Link>
          ))}
          {a.companies.map((id) => COMPANY_BY_ID[id] && (
            <Link key={id} to={`/unternehmen/${id}`} className="chip">🏢 {COMPANY_BY_ID[id].name}</Link>
          ))}
        </div>
      )}
      {showImpact && a.commodities.length > 0 && (
        <div className={`impact ${dirCls}`}>
          <div><strong>Mögliche Wirkung:</strong> {a.explanation}<span className="muted"> · Sicherheit: {a.confidence}</span></div>
          {a.reasoning && <div className="chain muted">🔎 {a.reasoning}</div>}
          {a.chain.filter((_, i) => i !== 1).map((c) => <div key={c} className="chain">→ {c}</div>)}
        </div>
      )}
    </article>
  );
}
