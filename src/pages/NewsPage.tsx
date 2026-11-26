import { useEffect, useMemo, useState } from 'react';
import { COMMODITIES, COMMODITY_BY_ID } from '../data/commodities';
import { Card, SourceTag } from '../components/ui';
import { NewsEntry } from '../components/News';
import { EChart } from '../components/EChart';
import { useDataStatus, useNews, type NewsItem } from '../lib/api';
import { buildBriefing } from '../lib/briefing';
import { analyzeNews, type NewsCategory } from '../lib/impact';
import { axisStyle, baseChart, useTokens } from '../lib/theme';
import { fmtDate } from '../lib/format';

export function NewsPage() {
  const news = useNews();
  const t = useTokens();
  const [commodity, setCommodity] = useState('');
  const [category, setCategory] = useState('');
  const [dir, setDir] = useState('');
  const [lang, setLang] = useState('');
  const [onlyNew, setOnlyNew] = useState(false);
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(60);

  // Beim Verlassen der Seite gelten alle Meldungen als gesehen
  useEffect(() => {
    const t0 = Date.now();
    return () => { if (Date.now() - t0 > 1500) news.markAllSeen(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const analyzed = useMemo(() => news.items.map((it) => ({ it, a: analyzeNews(it) })), [news.items]);
  const filtered = analyzed.filter(({ it, a }) =>
    (!commodity || a.commodities.includes(commodity) || it.topicCommodities.includes(commodity)) &&
    (!category || a.category === category) &&
    (!dir || String(a.direction) === dir) &&
    (!lang || it.lang === lang) &&
    (!onlyNew || news.isNew(it)) &&
    (!q || `${it.title} ${it.snippet ?? ''}`.toLowerCase().includes(q.toLowerCase())),
  );
  const categories = [...new Set(analyzed.map((x) => x.a.category))].sort() as NewsCategory[];
  const conf = { hoch: 0, mittel: 0, niedrig: 0 };
  analyzed.forEach((x) => { conf[x.a.confidence]++; });
  const { status } = useDataStatus();

  const sentiment = useMemo(() => {
    const rows = COMMODITIES.map((c) => {
      const items = analyzed.filter((x) => x.a.commodities.includes(c.id));
      return { c, up: items.filter((x) => x.a.direction === 1).length, down: items.filter((x) => x.a.direction === -1).length, flat: items.filter((x) => x.a.direction === 0).length };
    }).reverse();
    return {
      ...baseChart(t),
      grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 8 },
      tooltip: { ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.grid + '66' } } },
      xAxis: { type: 'value', ...axisStyle(t) },
      yAxis: { type: 'category', data: rows.map((r) => r.c.name), ...axisStyle(t), axisLabel: { color: t.text2, fontSize: 12 } },
      series: [
        { type: 'bar', stack: 's', name: 'Preisdruck ↑', data: rows.map((r) => r.up), itemStyle: { color: t.divNeg, borderColor: t.surface, borderWidth: 1 }, barMaxWidth: 16 },
        { type: 'bar', stack: 's', name: 'Preisdruck ↓', data: rows.map((r) => r.down), itemStyle: { color: t.divPos, borderColor: t.surface, borderWidth: 1 }, barMaxWidth: 16 },
        { type: 'bar', stack: 's', name: 'neutral/unklar', data: rows.map((r) => r.flat), itemStyle: { color: t.neutral, borderColor: t.surface, borderWidth: 1, borderRadius: [0, 4, 4, 0] }, barMaxWidth: 16 },
      ],
    };
  }, [analyzed, t]);

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Nachrichten & Entwicklungen</h1>
          <p className="sub">Aktuelle Meldungen zu Rohstoffen, Unternehmen, Technologien und Geopolitik – automatisch zugeordnet und mit möglicher Marktwirkung eingeordnet. Die Daten werden {status ? `alle ${status.intervalMin} Minuten` : 'regelmäßig'} automatisch abgerufen, diese Seite lädt alle 5 Minuten nach.</p>
        </div>
        <div className="row">
          <span className="small muted">Stand: {fmtDate(news.lastRefresh, true)}</span>
          <button className="btn" onClick={() => news.refresh()} disabled={news.loading}>{news.loading ? 'Lädt …' : '↻ Neu laden'}</button>
          <button className="btn" onClick={() => news.markAllSeen()} disabled={!news.newCount}>Alle als gelesen ({news.newCount})</button>
        </div>
      </div>
      {news.error && <div className="callout warn">{news.error}</div>}

      <BriefingCard items={news.items} onCommodity={setCommodity} />

      <div className="grid g3">
        <Card title="Meldungen" className="span2" subtitle={`${filtered.length} von ${news.items.length} Meldungen (letzte 21 Tage)`}>
          <div className="row" style={{ marginBottom: 8 }}>
            <input type="search" placeholder="Suche in Titel und Text …" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Suche" />
            <select value={commodity} onChange={(e) => setCommodity(e.target.value)} aria-label="Rohstoff">
              <option value="">Alle Rohstoffe</option>
              {COMMODITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategorie">
              <option value="">Alle Kategorien</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={dir} onChange={(e) => setDir(e.target.value)} aria-label="Wirkung">
              <option value="">Jede Wirkung</option>
              <option value="1">Preisdruck ↑</option>
              <option value="-1">Preisdruck ↓</option>
              <option value="0">neutral/unklar</option>
            </select>
            <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Sprache">
              <option value="">DE + EN</option><option value="de">Deutsch</option><option value="en">Englisch</option>
            </select>
            <label className="row small"><input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} /> nur neue</label>
          </div>
          <div className="news-list">
            {filtered.slice(0, limit).map(({ it }) => <NewsEntry key={it.id} item={it} isNew={news.isNew(it)} />)}
          </div>
          {filtered.length > limit && <div className="mt"><button className="btn" onClick={() => setLimit(limit + 60)}>Mehr anzeigen</button></div>}
          {!filtered.length && <div className="empty">Keine Meldungen für diese Filter.</div>}
          <div className="mt-s"><SourceTag ids="gnews" /></div>
        </Card>
        <div className="stack">
          <Card title="Nachrichtenlage je Rohstoff" subtitle="Anzahl Meldungen nach erkannter Preiswirkung (regelbasierte Einordnung)">
            <EChart option={sentiment} height={380} onEvents={{ click: (p) => setCommodity(COMMODITIES.find((c) => c.name === p.name)?.id ?? '') }} />
          </Card>
          <Card title="So funktioniert die Einordnung">
            <ul className="small secondary" style={{ margin: 0, paddingLeft: 18 }}>
              <li><strong>Regeln statt KI (kostenlos):</strong> gewichtete Schlagwörter auf Deutsch und Englisch in Überschrift und Textauszug, Treffer in der Überschrift zählen doppelt. Beispiel: „export ban“ → Exportkontrolle → Preisdruck ↑; „lifts ban“ → Lockerung → Preisdruck ↓. Die erkannten Begriffe stehen an jeder Meldung.</li>
              <li><strong>Sicherheit:</strong> hoch {conf.hoch} · mittel {conf.mittel} · niedrig {conf.niedrig}. „Hoch“ heißt: Rohstoff in der Überschrift und eindeutige Kategorie.</li>
              <li><strong>Wirkungskette:</strong> betroffene Industrien und Unternehmen aus dem Abhängigkeitsmodell der App.</li>
              <li>Einordnungen zeigen mögliche Wirkungen, keine Prognosen – im Zweifel die Originalmeldung lesen.</li>
            </ul>
          </Card>
          {commodity && (
            <Card title={`Filter: ${COMMODITY_BY_ID[commodity]?.name}`}>
              <button className="btn" onClick={() => setCommodity('')}>Filter zurücksetzen</button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function BriefingCard({ items, onCommodity }: { items: NewsItem[]; onCommodity: (id: string) => void }) {
  const br = useMemo(() => buildBriefing(items), [items]);
  if (!items.length) return null;
  return (
    <Card
      title="Lagebild der Woche"
      subtitle={`Automatisch berechnet aus ${br.itemCount} Meldungen der letzten 7 Tage (Vergleich: Vorwoche) · ohne KI`}
    >
      <p className="secondary">{br.overall}</p>
      <div className="grid g3 mt">
        {br.commodities.map((c) => {
          const cm = COMMODITY_BY_ID[c.id];
          if (!cm) return null;
          return (
            <div key={c.id} className="card" style={{ boxShadow: 'none', padding: '10px 12px' }}>
              <div className="row between">
                <button className="chip" onClick={() => onCommodity(c.id)} title="Meldungen filtern">{cm.name}</button>
                <span className={`small ${c.direction === 1 ? 'down' : c.direction === -1 ? 'up' : 'muted'}`}>
                  {c.direction === 1 ? '▲ Preisdruck ↑' : c.direction === -1 ? '▼ Preisdruck ↓' : '■ gemischt'}
                </span>
              </div>
              <p className="small secondary mt-s">{c.summary}</p>
              {c.keyItems.length > 0 && (
                <ul className="xs" style={{ margin: '6px 0 0', paddingLeft: 16 }}>
                  {c.keyItems.map((it) => (
                    <li key={it.id}><a href={it.url || it.link} target="_blank" rel="noreferrer">{it.title}</a></li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-s xs muted">Richtung = gewichtete Mehrheit der Meldungen (Sicherheit hoch ×3, mittel ×2, niedrig ×1), erst ab deutlichem Übergewicht. Zeigt die Nachrichtenlage, keine Prognose.</div>
    </Card>
  );
}
