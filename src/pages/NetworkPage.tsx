import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Card } from '../components/ui';
import { EChart } from '../components/EChart';
import { buildGraph, KIND_LABEL, nodeLink, type GNode, type NodeKind } from '../lib/graph';
import { baseChart, useTokens } from '../lib/theme';
import { COMMODITIES } from '../data/commodities';

const KINDS: NodeKind[] = ['commodity', 'industry', 'company', 'country', 'driver'];
const SYMBOL: Record<NodeKind, string> = { commodity: 'circle', industry: 'roundRect', company: 'circle', country: 'diamond', driver: 'triangle' };
const SLOT: Record<NodeKind, number> = { commodity: 0, industry: 1, company: 2, country: 3, driver: 4 };

export function NetworkPage() {
  const t = useTokens();
  const nav = useNavigate();
  const [params, setParams] = useSearchParams();
  const focus = params.get('fokus') ?? '';
  const [kinds, setKinds] = useState<Set<NodeKind>>(new Set(['commodity', 'industry', 'country', 'driver', 'company']));
  const [depth, setDepth] = useState(focus.startsWith('driver:') ? 2 : 1);
  const [selected, setSelected] = useState<string | null>(focus || null);
  const [layout, setLayout] = useState<'force' | 'circular'>('force');
  const graph = useMemo(() => buildGraph(), []);

  const view = useMemo(() => {
    let nodeIds = new Set(graph.nodes.filter((n) => kinds.has(n.kind)).map((n) => n.id));
    if (focus) {
      const keep = new Set([focus]);
      let frontier = new Set([focus]);
      for (let d = 0; d < depth; d++) {
        const next = new Set<string>();
        for (const e of graph.edges) {
          if (frontier.has(e.source) && nodeIds.has(e.target)) next.add(e.target);
          if (frontier.has(e.target) && nodeIds.has(e.source)) next.add(e.source);
        }
        next.forEach((x) => keep.add(x));
        frontier = next;
      }
      nodeIds = new Set([...keep].filter((id) => nodeIds.has(id) || id === focus));
    }
    const nodes = graph.nodes.filter((n) => nodeIds.has(n.id));
    const edges = graph.edges.filter((e) => nodeIds.has(e.source) && nodeIds.has(e.target));
    const degree = new Map<string, number>();
    edges.forEach((e) => { degree.set(e.source, (degree.get(e.source) ?? 0) + 1); degree.set(e.target, (degree.get(e.target) ?? 0) + 1); });
    return { nodes, edges, degree };
  }, [graph, kinds, focus, depth]);

  const option = useMemo(() => ({
    ...baseChart(t),
    tooltip: {
      ...baseChart(t).tooltip,
      formatter: (p: any) => p.dataType === 'edge'
        ? `${p.data.sourceLabel} → ${p.data.targetLabel}<br/><span style="color:${t.muted}">${p.data.kindLabel}</span><br/>${p.data.label}`
        : `<b>${p.data.name}</b><br/><span style="color:${t.muted}">${KIND_LABEL[p.data.kind as NodeKind]}</span>`,
      extraCssText: 'max-width: 360px; white-space: normal; box-shadow: 0 4px 16px rgba(0,0,0,.12); border-radius: 8px;',
    },
    legend: [{ data: KINDS.map((k) => KIND_LABEL[k]), textStyle: { color: t.text2 }, top: 0, left: 0, selectedMode: false }],
    animationDurationUpdate: 400,
    series: [{
      type: 'graph',
      layout,
      roam: true,
      draggable: true,
      categories: KINDS.map((k) => ({ name: KIND_LABEL[k], itemStyle: { color: t.series[SLOT[k]] }, symbol: SYMBOL[k] })),
      data: view.nodes.map((n) => {
        const deg = view.degree.get(n.id) ?? 0;
        const base = n.kind === 'commodity' ? 26 : n.kind === 'industry' ? 20 : n.kind === 'driver' ? 16 : n.kind === 'country' ? 16 : 10;
        return {
          id: n.id, name: n.label, kind: n.kind, category: KINDS.indexOf(n.kind), symbol: SYMBOL[n.kind],
          symbolSize: Math.min(56, base + Math.sqrt(deg) * 3),
          itemStyle: { borderColor: n.id === selected || n.id === focus ? t.text : t.surface, borderWidth: n.id === selected || n.id === focus ? 3 : 2 },
          label: { show: n.kind !== 'company' || view.nodes.length < 70, color: t.text, fontSize: n.kind === 'commodity' ? 13 : 11, fontWeight: n.kind === 'commodity' ? 600 : 400 },
        };
      }),
      links: view.edges.map((e) => {
        const sl = graph.nodes.find((n) => n.id === e.source)?.label;
        const tl = graph.nodes.find((n) => n.id === e.target)?.label;
        const color = e.kind === 'wirkt' && e.sign != null ? (e.sign > 0 ? t.divNeg : t.divPos) : t.axis;
        return {
          source: e.source, target: e.target, label: e.label, sourceLabel: sl, targetLabel: tl,
          kindLabel: { nachfrage: 'Nachfrage durch Industrie', liefert: 'Förderland', raffiniert: 'Raffinadeland', produziert: 'Produzent', verbraucht: 'Abnehmer', wirkt: 'Wirkung', 'aktiv in': 'Branche' }[e.kind],
          lineStyle: { color, width: 0.6 + e.weight * 0.7, opacity: 0.7, curveness: 0.08, type: e.kind === 'aktiv in' ? 'dashed' : 'solid' },
          symbol: ['none', e.kind === 'wirkt' || e.kind === 'nachfrage' || e.kind === 'liefert' || e.kind === 'produziert' || e.kind === 'verbraucht' ? 'arrow' : 'none'],
          symbolSize: 6,
        };
      }),
      force: { repulsion: view.nodes.length > 80 ? 160 : 260, edgeLength: [50, 140], gravity: 0.08, friction: 0.2 },
      circular: { rotateLabel: true },
      emphasis: { focus: 'adjacency', lineStyle: { width: 3, opacity: 1 }, label: { show: true } },
      blur: { itemStyle: { opacity: 0.15 }, lineStyle: { opacity: 0.05 }, label: { opacity: 0.2 } },
      lineStyle: { opacity: 0.6 },
      scaleLimit: { min: 0.3, max: 4 },
    }],
  }), [view, t, layout, selected, focus, graph.nodes]);

  const selNode: GNode | undefined = graph.nodes.find((n) => n.id === selected);
  const selEdges = selected ? graph.edges.filter((e) => e.source === selected || e.target === selected) : [];

  const toggleKind = (k: NodeKind) => {
    const s = new Set(kinds);
    if (s.has(k)) s.delete(k); else s.add(k);
    setKinds(s);
  };

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Zusammenhänge</h1>
          <p className="sub">Interaktive Netzwerkkarte: Einflussfaktoren → Rohstoffe → Industrien → Unternehmen, dazu Förder- und Raffinadeländer. Rote Pfeile = Preisdruck ↑, blaue = Preisdruck ↓. Knoten anklicken für Details, ziehen zum Anordnen, Mausrad zum Zoomen.</p>
        </div>
      </div>
      <Card>
        <div className="row">
          <span className="small secondary">Fokus:</span>
          <select value={focus} onChange={(e) => { const v = e.target.value; setParams(v ? { fokus: v } : {}); setSelected(v || null); }} aria-label="Fokus">
            <option value="">Gesamtnetz</option>
            <optgroup label="Rohstoffe">{COMMODITIES.map((c) => <option key={c.id} value={`commodity:${c.id}`}>{c.name}</option>)}</optgroup>
            <optgroup label="Industrien">{graph.nodes.filter((n) => n.kind === 'industry').map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</optgroup>
            <optgroup label="Einflussfaktoren">{graph.nodes.filter((n) => n.kind === 'driver').map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</optgroup>
            <optgroup label="Länder">{graph.nodes.filter((n) => n.kind === 'country').map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</optgroup>
            <optgroup label="Unternehmen">{graph.nodes.filter((n) => n.kind === 'company').sort((a, b) => a.label.localeCompare(b.label)).map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</optgroup>
          </select>
          {focus && (
            <select value={depth} onChange={(e) => setDepth(Number(e.target.value))} aria-label="Tiefe">
              <option value={1}>direkte Verbindungen</option>
              <option value={2}>2 Schritte (Wirkungsketten)</option>
              <option value={3}>3 Schritte</option>
            </select>
          )}
          <span className="small secondary" style={{ marginLeft: 12 }}>Ebenen:</span>
          {KINDS.map((k) => (
            <button key={k} className={`chip ${kinds.has(k) ? 'on' : ''}`} onClick={() => toggleKind(k)} aria-pressed={kinds.has(k)}>
              <span className="dot" style={{ background: t.series[SLOT[k]] }} />{KIND_LABEL[k]}
            </button>
          ))}
          <select value={layout} onChange={(e) => setLayout(e.target.value as 'force' | 'circular')} aria-label="Layout" style={{ marginLeft: 'auto' }}>
            <option value="force">Kräfte-Layout</option><option value="circular">Kreis-Layout</option>
          </select>
        </div>
      </Card>
      <div className="net-wrap">
        <Card>
          <EChart option={option} height={720} ariaLabel="Netzwerk der Zusammenhänge"
            onEvents={{ click: (p) => { if (p.dataType === 'node') setSelected(p.data.id); }, dblclick: (p) => { if (p.dataType === 'node') { setParams({ fokus: p.data.id }); setSelected(p.data.id); } } }} />
          <div className="xs muted">{view.nodes.length} Knoten · {view.edges.length} Verbindungen · Doppelklick = auf Knoten fokussieren. Symbole: ● Rohstoff/Unternehmen (klein), ▢ Industrie, ◆ Land, ▲ Einflussfaktor.</div>
        </Card>
        <Card className="net-panel" title={selNode ? selNode.label : 'Details'} subtitle={selNode ? KIND_LABEL[selNode.kind] : 'Knoten anklicken'}>
          {selNode ? (
            <div className="stack" style={{ gap: 10 }}>
              {selNode.detail && <p className="small secondary">{selNode.detail}</p>}
              <div className="row">
                {nodeLink(selNode) && <button className="btn primary" onClick={() => nav(nodeLink(selNode)!)}>Detailseite öffnen</button>}
                <button className="btn" onClick={() => { setParams({ fokus: selNode.id }); }}>Fokussieren</button>
              </div>
              <h3>Verbindungen ({selEdges.length})</h3>
              <div className="stack" style={{ gap: 6 }}>
                {selEdges.map((e, i) => {
                  const otherId = e.source === selected ? e.target : e.source;
                  const other = graph.nodes.find((n) => n.id === otherId)!;
                  const arrow = e.source === selected ? '→' : '←';
                  return (
                    <div key={i} className="small" style={{ borderLeft: `3px solid ${e.kind === 'wirkt' && e.sign != null ? (e.sign > 0 ? t.divNeg : t.divPos) : t.axis}`, paddingLeft: 8 }}>
                      <button className="chip" onClick={() => setSelected(other.id)}>{arrow} {other.label}</button>{' '}
                      <span className="xs muted">{KIND_LABEL[other.kind]}</span>
                      <div className="xs secondary">{e.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="small secondary">
              <p>Beispiele für Wirkungsketten:</p>
              <ul style={{ paddingLeft: 18 }}>
                <li><Link to="/netzwerk?fokus=driver:china-export-controls">Chinesische Exportkontrollen</Link> → Seltene Erden → E-Mobilität → Volkswagen</li>
                <li><Link to="/netzwerk?fokus=driver:defense-spending">Aufrüstung</Link> → Antimon/Wolfram → Rheinmetall</li>
                <li><Link to="/netzwerk?fokus=driver:lfp-shift">LFP-Verschiebung</Link> → Kobalt ↓ → CMOC</li>
                <li><Link to="/netzwerk?fokus=company:nio">NIO</Link> ← Lithium, Nickel ← Australien, Indonesien</li>
              </ul>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
