import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { dataAge, useDataStatus, useNews, useWatchlist } from '../lib/api';
import { applyTheme, getStoredTheme, type ThemeMode } from '../lib/theme';
import { fmtDate } from '../lib/format';
import { COMMODITIES } from '../data/commodities';

const NAV: { to: string; label: string; ico: string; end?: boolean; badge?: boolean; alarms?: boolean }[] = [
  { to: '/', label: 'Dashboard', ico: '◎', end: true },
  { to: '/news', label: 'Nachrichten', ico: '📰', badge: true },
  { to: '/netzwerk', label: 'Zusammenhänge', ico: '🕸️' },
  { to: '/investment', label: 'Investment & Szenarien', ico: '📈' },
  { to: '/watchlist', label: 'Watchlist & Alarme', ico: '🔔', alarms: true },
  { to: '/geopolitik', label: 'Geopolitik & Chronik', ico: '🌍' },
  { to: '/einflussfaktoren', label: 'Einflussfaktoren', ico: '⚙️' },
  { to: '/industrien', label: 'Industrien', ico: '🏭' },
  { to: '/unternehmen', label: 'Unternehmen', ico: '🏢' },
];

export function Layout() {
  const { newCount, error } = useNews();
  const { status } = useDataStatus();
  const age = dataAge(status);
  const wl = useWatchlist();
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme());
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);

  const choose = (m: ThemeMode) => { setTheme(m); applyTheme(m); };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden />
          <div>
            <div className="brand-name">Rohstoff-Radar</div>
            <div className="brand-sub">Kritische Rohstoffe · Analyse</div>
          </div>
        </div>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="ico" aria-hidden>{n.ico}</span>{n.label}
            {n.badge && newCount > 0 && <span className="nav-badge" title="neue Meldungen seit Ihrem letzten Besuch">{newCount}</span>}
            {n.alarms && wl.unseen > 0 && <span className="nav-badge" title="ausgelöste Preisalarme">{wl.unseen}</span>}
          </NavLink>
        ))}
        <div className="nav-section">Rohstoffe</div>
        {COMMODITIES.map((c) => (
          <NavLink key={c.id} to={`/rohstoff/${c.id}`} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="ico xs" aria-hidden>{c.symbol.split(' ')[0]}</span>{c.name}
          </NavLink>
        ))}
        <div className="nav-section">Info</div>
        <NavLink to="/quellen" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><span className="ico">📚</span>Quellen & Methodik</NavLink>
        <div className="sidebar-footer">
          <div className="theme-switch" role="group" aria-label="Farbschema">
            {(['system', 'light', 'dark'] as ThemeMode[]).map((m) => (
              <button key={m} className={theme === m ? 'on' : ''} onClick={() => choose(m)}>{m === 'system' ? 'Auto' : m === 'light' ? 'Hell' : 'Dunkel'}</button>
            ))}
          </div>
          <div className="hide-m">
            {error
              ? <span style={{ color: 'var(--critical-text)' }}>⚠ Daten nicht ladbar</span>
              : age.overdue
                ? <NavLink to="/quellen" style={{ color: 'var(--critical-text)' }}>⚠ Daten seit {fmtDate(status?.generatedAt, true)} nicht aktualisiert</NavLink>
                : <>Daten aktualisiert: {fmtDate(status?.generatedAt, true)}</>}
          </div>
          <div className="hide-m">Keine Anlageberatung. Daten ohne Gewähr.</div>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
