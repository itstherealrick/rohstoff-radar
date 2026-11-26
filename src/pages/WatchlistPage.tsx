import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { COMPANIES, INDICATORS } from '../data/companies';
import { Card, Change, SourceTag } from '../components/ui';
import { LiveLine } from '../components/charts';
import { useDataStatus, useQuotes, useWatchlist, type AlertType, type Quote } from '../lib/api';
import { fmtDate, fmtNum, fmtPrice } from '../lib/format';

const TYPE_LABEL: Record<AlertType, string> = {
  above: 'Kurs steigt auf oder über',
  below: 'Kurs fällt auf oder unter',
  changeUp: 'Tagesplus mindestens (%)',
  changeDown: 'Tagesminus mindestens (%)',
};

/** Alle Instrumente, die die App kennt – als Auswahl beim Hinzufügen */
function useCatalog() {
  const { status } = useDataStatus();
  return useMemo(() => {
    const m = new Map<string, { symbol: string; label: string; group: string }>();
    for (const c of COMMODITIES) for (const p of c.priceProxies) if (!m.has(p.symbol)) m.set(p.symbol, { symbol: p.symbol, label: p.label, group: `Rohstoffpreise & Indikatoren · ${c.name}` });
    for (const i of INDICATORS) if (!m.has(i.symbol)) m.set(i.symbol, { symbol: i.symbol, label: i.label, group: `Rohstoffpreise & Indikatoren · ${COMMODITY_BY_ID[i.commodityId]?.name ?? ''}` });
    for (const c of COMPANIES) if (!m.has(c.ticker)) m.set(c.ticker, { symbol: c.ticker, label: c.name, group: 'Unternehmen' });
    // Zusätzliche Kürzel aus shared/extraSymbols.json (von der Pipeline mit abgerufen)
    for (const s of status?.symbols ?? []) if (!m.has(s.symbol)) m.set(s.symbol, { symbol: s.symbol, label: s.label, group: 'Weitere Kürzel (extraSymbols.json)' });
    return [...m.values()];
  }, [status]);
}

function priceUnit(q?: Quote) {
  return q?.unit || q?.currency || '';
}

export function WatchlistPage() {
  const wl = useWatchlist();
  const catalog = useCatalog();
  const symbols = wl.items.map((i) => i.symbol);
  const { quotes, fetchedAt } = useQuotes(symbols, '6mo');
  const [pick, setPick] = useState('');
  const [custom, setCustom] = useState('');
  const [notifyState, setNotifyState] = useState(() => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission));

  const addPicked = () => {
    const sym = pick || custom.trim().toUpperCase();
    if (!sym) return;
    const known = catalog.find((c) => c.symbol === sym);
    wl.add({ symbol: sym, label: known?.label ?? sym });
    setPick(''); setCustom('');
  };
  const askNotify = async () => {
    try { setNotifyState(await Notification.requestPermission()); } catch { /* nicht unterstützt */ }
  };
  const groups = [...new Set(catalog.map((c) => c.group))];
  const unseen = wl.events.filter((e) => !e.seen);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Watchlist & Preisalarme</h1>
          <p className="sub">Eigene Auswahl an Rohstoffpreisen, Indikatoren und Aktien mit Schwellenwerten. Watchlist und Alarme werden in diesem Browser gespeichert. Geprüft wird beim Öffnen der App und danach alle 5 Minuten – dabei zählen auch die Tagesschlusskurse seit der letzten Prüfung, sodass kein Überschreiten verloren geht, während die App geschlossen ist. Ausgelöste Alarme erscheinen hier, als Hinweis in der Seitenleiste und auf Wunsch als Browser-Benachrichtigung.</p>
        </div>
        <div className="row">
          {notifyState === 'default' && <button className="btn" onClick={askNotify}>🔔 Browser-Benachrichtigungen erlauben</button>}
          {notifyState === 'granted' && <span className="small muted">🔔 Benachrichtigungen aktiv</span>}
          {notifyState === 'denied' && <span className="small muted">Benachrichtigungen im Browser blockiert</span>}
          <button className="btn" onClick={() => wl.checkNow()}>Jetzt prüfen</button>
        </div>
      </div>
      {wl.error && <div className="callout warn">{wl.error}</div>}

      {unseen.length > 0 && (
        <div className="alert-banner">
          <div>
            <strong>{unseen.length} neue{unseen.length === 1 ? 'r' : ''} Alarm{unseen.length === 1 ? '' : 'e'}:</strong>{' '}
            {unseen.slice(0, 3).map((e) => e.message).join(' · ')}{unseen.length > 3 ? ' …' : ''}
          </div>
          <button className="btn small" onClick={() => wl.ack()}>Als gelesen markieren</button>
        </div>
      )}

      <Card title="Instrument hinzufügen" subtitle={<>Aus den Rohstoffpreisen und Unternehmen der App wählen. Ein anderes Yahoo-Finance-Kürzel (z. B. RIO, 7203.T) erst in <code>shared/extraSymbols.json</code> eintragen – die Pipeline ruft es dann beim nächsten Lauf mit ab.</>}>
        <div className="form-row">
          <select value={pick} onChange={(e) => { setPick(e.target.value); setCustom(''); }} aria-label="Instrument auswählen" style={{ maxWidth: 420 }}>
            <option value="">– aus der App wählen –</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {catalog.filter((c) => c.group === g && !wl.has(c.symbol)).map((c) => <option key={c.symbol} value={c.symbol}>{c.label} ({c.symbol})</option>)}
              </optgroup>
            ))}
          </select>
          <span className="small muted">oder</span>
          <input type="text" placeholder="Kürzel, z. B. GC=F" value={custom} onChange={(e) => { setCustom(e.target.value); setPick(''); }} aria-label="Eigenes Kürzel" style={{ width: 160 }} list="rr-symbols" />
          <datalist id="rr-symbols">{catalog.map((c) => <option key={c.symbol} value={c.symbol}>{c.label}</option>)}</datalist>
          <button className="btn primary" onClick={addPicked} disabled={!pick && !custom.trim()}>Hinzufügen</button>
        </div>
        {custom.trim() && !catalog.some((c) => c.symbol === custom.trim().toUpperCase()) && (
          <div className="xs muted mt-s">„{custom.trim().toUpperCase()}“ ist noch nicht in den Daten. Hinzufügen geht, Kurse erscheinen aber erst, wenn das Kürzel in <code>shared/extraSymbols.json</code> steht.</div>
        )}
      </Card>

      {!wl.items.length && wl.loaded && (
        <div className="empty">Noch keine Einträge. Fügen Sie oben ein Instrument hinzu – oder auf einer Rohstoff- oder Unternehmensseite mit „☆ Watchlist“.</div>
      )}

      <div className="grid g2">
        {wl.items.map((item) => (
          <WatchCard key={item.symbol} symbol={item.symbol} label={item.label} q={quotes[item.symbol]} wl={wl} />
        ))}
      </div>

      <Card title="Alarm-Verlauf" subtitle={`Letzte Prüfung: ${fmtDate(wl.lastCheck, true)} · Kursdaten vom ${fmtDate(fetchedAt, true)}`}>
        {!wl.events.length && <div className="empty">Noch keine ausgelösten Alarme.</div>}
        {wl.events.slice(0, 50).map((e) => (
          <div key={e.id} className="alert-row">
            <span>{!e.seen && <span className="badge new">NEU</span>} {e.message}</span>
            <span className="xs muted">{fmtDate(e.at, true)}{e.quoteAsOf ? ` · Kursstand ${fmtDate(e.quoteAsOf, true)}` : ''}</span>
          </div>
        ))}
        <div className="mt-s"><SourceTag ids={['yahoo', 'eastmoney', 'smi']} prefix="Kurse" /></div>
      </Card>
    </div>
  );
}

function WatchCard({ symbol, label, q, wl }: { symbol: string; label: string; q?: Quote; wl: ReturnType<typeof useWatchlist> }) {
  const [type, setType] = useState<AlertType>('above');
  const [value, setValue] = useState('');
  const alerts = wl.alerts.filter((a) => a.symbol === symbol);
  const commodity = COMMODITIES.find((c) => c.priceProxies.some((p) => p.symbol === symbol));
  const company = COMPANIES.find((c) => c.ticker === symbol);
  const num = Number(value.replace(',', '.'));
  const add = () => {
    if (!Number.isFinite(num) || num <= 0) return;
    wl.addAlert({ symbol, type, value: num, active: true });
    setValue('');
  };
  return (
    <Card
      title={<>{label} <span className="xs muted">{symbol}</span></>}
      subtitle={<>
        {commodity && <Link to={`/rohstoff/${commodity.id}?tab=market`}>{commodity.name}</Link>}
        {company && <Link to={`/unternehmen/${company.id}`}>{company.name}</Link>}
        {q?.exchange && <span> · {q.exchange}</span>}
      </>}
      right={<button className="btn small danger" onClick={() => wl.remove(symbol)} title="Aus der Watchlist entfernen">Entfernen</button>}
    >
      {q && !q.error ? (
        <>
          <div className="row" style={{ gap: 12 }}>
            <strong className="tabular" style={{ fontSize: 20 }}>{fmtPrice(q.price, null)} <span className="small muted">{priceUnit(q)}</span></strong>
            <span title="Veränderung zum Vortag"><Change v={q.changePct1d} /></span>
            <span className="small muted">6 M: <Change v={q.perfRange} digits={0} /></span>
          </div>
          {q.series && q.series.length > 2 && <LiveLine series={q.series} name={symbol} currency={priceUnit(q)} height={110} />}
          <div className="xs muted">Stand {q.asOf ? fmtDate(q.asOf, true) : '–'}{q.stale ? ' · veraltet' : ''}{q.note ? ` · ${q.note}` : ''}</div>
        </>
      ) : <div className="small muted">{q?.error ? `Keine Kursdaten: ${q.error}` : 'lädt …'}</div>}

      <h3 className="mt">Alarme</h3>
      {!alerts.length && <div className="xs muted mt-s">Noch kein Alarm.</div>}
      {alerts.map((a) => (
        <div key={a.id} className="alert-row">
          <span>
            {TYPE_LABEL[a.type]} <strong className="tabular">{fmtNum(a.value, 3)}</strong>{a.type === 'above' || a.type === 'below' ? ` ${priceUnit(q)}` : ''}{' '}
            {a.active ? <span className="pill on">aktiv</span> : <span className="pill fired" title={a.triggeredPrice != null ? `bei ${fmtNum(a.triggeredPrice, 3)}` : ''}>ausgelöst {a.triggeredAt ? fmtDate(a.triggeredAt, true) : ''}</span>}
          </span>
          <span className="row" style={{ gap: 4 }}>
            {!a.active && <button className="btn small" onClick={() => wl.updateAlert(a.id!, { active: true })}>Wieder scharf</button>}
            <button className="btn small danger" onClick={() => wl.removeAlert(a.id!)} aria-label="Alarm löschen">✕</button>
          </span>
        </div>
      ))}
      <div className="form-row mt-s">
        <select value={type} onChange={(e) => setType(e.target.value as AlertType)} aria-label="Alarmart">
          {(Object.keys(TYPE_LABEL) as AlertType[]).map((t) => <option key={t} value={t}>{TYPE_LABEL[t]}</option>)}
        </select>
        <input type="number" inputMode="decimal" min={0} step="any" placeholder={type.startsWith('change') ? 'z. B. 5' : q?.price ? fmtNum(q.price, 2) : 'Wert'} value={value} onChange={(e) => setValue(e.target.value)} aria-label="Schwellenwert" onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn" onClick={add} disabled={!Number.isFinite(num) || num <= 0}>Alarm anlegen</button>
      </div>
    </Card>
  );
}

/** Kleiner Schalter „☆ Watchlist“ für andere Seiten */
export function WatchButton({ symbol, label }: { symbol: string; label: string }) {
  const wl = useWatchlist();
  const on = wl.has(symbol);
  return (
    <button
      className={`btn small ${on ? 'primary' : ''}`}
      onClick={() => (on ? wl.remove(symbol) : wl.add({ symbol, label }))}
      title={on ? 'Aus der Watchlist entfernen (löscht auch zugehörige Alarme)' : 'Zur Watchlist hinzufügen – dort lassen sich Preisalarme anlegen'}
    >
      {on ? '★ in Watchlist' : '☆ Watchlist'}
    </button>
  );
}
