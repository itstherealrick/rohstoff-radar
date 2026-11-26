import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { source } from '../data/sources';
import type { Commodity, GeoEvent, SourceRef } from '../data/types';
import { fmtPct, fmtPrice } from '../lib/format';
import { groupColor, groupInk, useTokens } from '../lib/theme';
import type { Quote } from '../lib/api';
import { riskLevel } from '../lib/analysis';

export function Card({ title, subtitle, right, children, className = '' }: { title?: ReactNode; subtitle?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {(title || right) && (
        <div className="card-head">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

/** Quellenangabe mit Link und Veröffentlichungsdatum */
export function SourceTag({ ids, prefix = 'Quelle' }: { ids: string | string[]; prefix?: string }) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter((v, i, a) => a.indexOf(v) === i);
  return (
    <div className="src">
      {prefix}:{' '}
      {list.map((id, i) => {
        const s = source(id);
        if (!s) return <span key={id}>{id}</span>;
        return (
          <span key={id}>
            {i > 0 && ' · '}
            <a href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noreferrer" title={s.note}>
              {s.publisher}, {s.title.replace('Mineral Commodity Summaries', 'MCS')}
            </a>{' '}
            ({s.published === 'live' ? 'live' : `Stand ${s.published}`})
          </span>
        );
      })}
    </div>
  );
}

export function SrcInline({ id }: { id: string }) {
  const s = source(id);
  if (!s) return null;
  const acronym = s.publisher.match(/\(([A-Z][A-Za-z-]{1,8})\)/)?.[1];
  const short = s.publisher.includes('USGS') ? 'USGS 2026' : s.publisher.includes('IEA') ? 'IEA 2026' : acronym ?? s.publisher.split(' (')[0];
  return (
    <span className="src-inline">
      [<a href={s.url} target="_blank" rel="noreferrer" title={`${s.publisher}: ${s.title} (${s.published})`}>{short}</a>]
    </span>
  );
}

/** Inline-Belege (z. B. Unternehmensprofile, Ereignisse) */
export function RefLinks({ refs }: { refs?: SourceRef[] }) {
  if (!refs?.length) return null;
  return (
    <span className="src-inline">
      [{refs.map((r, i) => (
        <span key={r.url}>
          {i > 0 && ', '}
          <a href={r.url} target="_blank" rel="noreferrer" title={`${r.title} (${r.published})`}>{shortPublisher(r.publisher)}</a>
        </span>
      ))}]
    </span>
  );
}

function shortPublisher(p: string) {
  const s = p.split('(')[0].trim() || p;
  return s.length > 34 ? `${s.slice(0, 32)}…` : s;
}

/** Belege eines Ereignisses: Quelle aus sources.ts und/oder Inline-Belege */
export function EventSources({ e }: { e: GeoEvent }) {
  return <>{e.sourceId && <SrcInline id={e.sourceId} />} <RefLinks refs={e.sources} /></>;
}

/** Ausführliche Quellenliste (Titel, Herausgeber, Datum) */
export function RefList({ refs, title = 'Belege' }: { refs?: SourceRef[]; title?: string }) {
  if (!refs?.length) return null;
  return (
    <div className="src">
      {title}:{' '}
      {refs.map((r, i) => (
        <span key={r.url}>
          {i > 0 && ' · '}
          <a href={r.url} target="_blank" rel="noreferrer">{r.publisher}: {r.title}</a> ({r.published})
        </span>
      ))}
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {note && <div className="stat-note">{note}</div>}
    </div>
  );
}

export function Change({ v, digits = 1 }: { v: number | null | undefined; digits?: number }) {
  if (v == null) return <span className="flat">–</span>;
  const cls = v > 0.05 ? 'up' : v < -0.05 ? 'down' : 'flat';
  const arrow = v > 0.05 ? '▲' : v < -0.05 ? '▼' : '■';
  return <span className={`${cls} tabular`}>{arrow} {fmtPct(v, digits, true)}</span>;
}

export function QuoteLine({ q, label }: { q?: Quote; label?: string }) {
  if (!q) return <span className="muted small">lädt …</span>;
  if (q.error) return <span className="muted small">keine Kursdaten ({q.error})</span>;
  return (
    <span className="row small" style={{ gap: 10 }}>
      {label && <span className="secondary">{label}</span>}
      <strong className="tabular">{fmtPrice(q.price, q.unit ?? q.currency)}</strong>
      <span title="Veränderung zum Vortag"><Change v={q.changePct1d} /></span>
      {q.perfRange != null || q.perfYtd == null
        ? <span className="muted" title="Veränderung über den gewählten Zeitraum">Zeitraum: <Change v={q.perfRange} digits={0} /></span>
        : <span className="muted" title="Veränderung seit Jahresbeginn laut Quelle">lfd. Jahr: <Change v={q.perfYtd} digits={0} /></span>}
    </span>
  );
}

export function CommodityBadge({ c, size = 40 }: { c: Commodity; size?: number }) {
  const t = useTokens();
  const sym = c.symbol.split(' ')[0];
  return (
    <span className="cm-symbol" style={{ background: groupColor(t, c.group), color: groupInk(c.group), width: size, height: size, fontSize: size < 32 ? 11 : 14 }}>
      {sym}
    </span>
  );
}

export function CommodityChip({ c }: { c: Commodity }) {
  const t = useTokens();
  return (
    <Link to={`/rohstoff/${c.id}`} className="chip">
      <span className="dot" style={{ background: groupColor(t, c.group) }} />
      {c.name}
    </Link>
  );
}

export function RiskStatus({ score }: { score: number }) {
  const r = riskLevel(score);
  const icon = { good: '●', warning: '▲', serious: '◆', critical: '✖' }[r.status];
  return (
    <span className={`status ${r.status}`} title={`Versorgungsrisiko-Index ${score}/100`}>
      <span className="sdot" aria-hidden /> <span aria-hidden className="xs">{icon}</span> {r.label} ({score})
    </span>
  );
}

export function Meter({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="meter" aria-hidden>
      <span style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }} />
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={`tab ${value === t.id ? 'on' : ''}`} onClick={() => onChange(t.id)}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Level({ n, max = 3 }: { n: number; max?: number }) {
  return <span className="tabular" title={`${n} von ${max}`} aria-label={`Stufe ${n} von ${max}`}>{'●'.repeat(n)}<span className="muted">{'○'.repeat(max - n)}</span></span>;
}

export function Collapsible({ title, children, defaultOpen = false }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button className="btn" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? '▾' : '▸'} {title}</button>
      {open && <div className="mt-s">{children}</div>}
    </div>
  );
}
