import { useMemo } from 'react';
import { EChart } from './EChart';
import { axisStyle, baseChart, useTokens } from '../lib/theme';
import { countryName } from '../data/countries';
import type { CountryValue, IeaOutlook, IeaScenario, IeaSector, PriceSeries, ShareItem } from '../data/types';
import { fmtCompact, fmtDate, fmtNum, fmtPct } from '../lib/format';

/** Horizontale Balken je Land; China hervorgehoben (Orange), Rest Blau, "Andere" grau */
export function CountryBars({ data, world, unit, height, highlight = 'CN', maxBars = 10 }: {
  data: CountryValue[]; world: number; unit: string; height?: number; highlight?: string; maxBars?: number;
}) {
  const t = useTokens();
  world = Math.max(world, data.reduce((s, d) => s + d.value, 0));
  const option = useMemo(() => {
    const named = data.filter((d) => d.iso2 !== 'XX').sort((a, b) => b.value - a.value);
    const shown = named.slice(0, maxBars);
    const rest = named.slice(maxBars).reduce((s, d) => s + d.value, 0) + (data.find((d) => d.iso2 === 'XX')?.value ?? 0);
    const rows = [...shown.map((d) => ({ name: countryName(d.iso2), iso2: d.iso2, value: d.value })), ...(rest > 0 ? [{ name: 'Andere', iso2: 'XX', value: rest }] : [])].reverse();
    return {
      ...baseChart(t),
      grid: { left: 8, right: 64, top: 4, bottom: 4, containLabel: true },
      tooltip: {
        ...baseChart(t).tooltip, trigger: 'item',
        formatter: (p: any) => `<b>${p.name}</b><br/>${fmtNum(p.value)} ${unit}<br/>${fmtPct((p.value / world) * 100)} vom Welttotal`,
      },
      xAxis: { type: 'value', ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: (v: number) => fmtCompact(v) } },
      yAxis: { type: 'category', data: rows.map((r) => r.name), ...axisStyle(t), axisLabel: { color: t.text2, fontSize: 12 } },
      series: [{
        type: 'bar', barMaxWidth: 16,
        data: rows.map((r) => ({
          value: r.value, name: r.name,
          itemStyle: { color: r.iso2 === highlight ? t.series[1] : r.iso2 === 'XX' ? t.neutral : t.series[0], borderRadius: [0, 4, 4, 0] },
        })),
        label: { show: true, position: 'right', color: t.text2, fontSize: 11, formatter: (p: any) => fmtPct((p.value / world) * 100, 0) },
      }],
    };
  }, [data, world, unit, t, highlight, maxBars]);
  const h = height ?? Math.max(160, Math.min(data.length, maxBars + 1) * 28 + 16);
  return <EChart option={option} height={h} ariaLabel="Balkendiagramm nach Ländern" />;
}

export function ShareBars({ items, height }: { items: ShareItem[]; height?: number }) {
  const t = useTokens();
  const option = useMemo(() => {
    const rows = [...items].sort((a, b) => a.pct - b.pct);
    return {
      ...baseChart(t),
      grid: { left: 8, right: 48, top: 4, bottom: 4, containLabel: true },
      tooltip: { ...baseChart(t).tooltip, trigger: 'item', formatter: (p: any) => `<b>${p.name}</b>: ${p.value} %` },
      xAxis: { type: 'value', max: 100, ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: '{value} %' } },
      yAxis: { type: 'category', data: rows.map((r) => r.label), ...axisStyle(t), axisLabel: { color: t.text2, fontSize: 12, width: 180, overflow: 'truncate' } },
      series: [{
        type: 'bar', barMaxWidth: 16, data: rows.map((r) => ({ value: r.pct, name: r.label })),
        itemStyle: { color: t.series[0], borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: 'right', color: t.text2, fontSize: 11, formatter: '{c} %' },
      }],
    };
  }, [items, t]);
  return <EChart option={option} height={height ?? items.length * 30 + 20} ariaLabel="Anteile in Prozent" />;
}

/** Jahresdurchschnittspreise (USGS). Schätzjahre mit hohlem Marker + "e". */
export function PriceHistory({ series, height = 260 }: { series: PriceSeries[]; height?: number }) {
  const t = useTokens();
  const option = useMemo(() => {
    const years = [...new Set(series.flatMap((s) => s.points.map((p) => p.year)))].sort();
    const unit = series[0]?.unit ?? '';
    return {
      ...baseChart(t),
      grid: { left: 8, right: 24, top: series.length > 1 ? 36 : 16, bottom: 8, containLabel: true },
      legend: series.length > 1 ? { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 4 } : undefined,
      tooltip: {
        ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: t.axis } },
        valueFormatter: (v: number) => `${fmtNum(v, v < 100 ? 2 : 0)} ${unit}`,
      },
      xAxis: { type: 'category', data: years.map((y) => `${y}${series[0].points.find((p) => p.year === y)?.estimated ? 'e' : ''}`), boundaryGap: false, ...axisStyle(t), splitLine: { show: false } },
      yAxis: { type: 'value', name: unit, ...axisStyle(t), scale: false },
      series: series.map((s, i) => ({
        type: 'line', name: s.label,
        data: years.map((y) => {
          const p = s.points.find((x) => x.year === y);
          return p ? { value: p.value, symbol: p.estimated ? 'emptyCircle' : 'circle' } : null;
        }),
        lineStyle: { width: 2, color: t.series[i] }, itemStyle: { color: t.series[i] }, symbolSize: 8,
        endLabel: series.length <= 4 ? { show: false } : undefined,
      })),
    };
  }, [series, t]);
  return <EChart option={option} height={height} ariaLabel="Preisentwicklung" />;
}

/** Live-Kursverlauf (Yahoo) mit Fadenkreuz */
export function LiveLine({ series, name, currency, height = 240, compact = false }: { series: [number, number][]; name: string; currency?: string | null; height?: number; compact?: boolean }) {
  const t = useTokens();
  const option = useMemo(() => {
    const first = series[0]?.[1];
    const last = series.at(-1)?.[1];
    const color = last != null && first != null && last >= first ? t.series[0] : t.series[7];
    return {
      ...baseChart(t),
      grid: compact ? { left: 0, right: 0, top: 2, bottom: 2 } : { left: 8, right: 16, top: 16, bottom: 8, containLabel: true },
      tooltip: compact ? { show: false } : {
        ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'cross', lineStyle: { color: t.axis }, label: { backgroundColor: t.text2 } },
        formatter: (ps: any[]) => `${fmtDate(new Date(ps[0].value[0]).toISOString())}<br/><b>${fmtNum(ps[0].value[1], ps[0].value[1] < 10 ? 3 : 2)} ${currency ?? ''}</b>`,
      },
      xAxis: { type: 'time', show: !compact, ...axisStyle(t), splitLine: { show: false } },
      yAxis: { type: 'value', show: !compact, scale: true, ...axisStyle(t) },
      series: [{
        type: 'line', name, data: series, showSymbol: false, lineStyle: { width: compact ? 1.5 : 2, color },
        areaStyle: compact ? undefined : { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: color + '33' }, { offset: 1, color: color + '00' }] } },
      }],
    };
  }, [series, name, currency, t, compact]);
  return <EChart option={option} height={height} ariaLabel={`Kursverlauf ${name}`} />;
}

export function BalanceChart({ rows, unit }: { rows: { year: number; production?: number; consumption?: number; surplus?: number }[]; unit: string }) {
  const t = useTokens();
  const option = useMemo(() => {
    const hasPC = rows.some((r) => r.production != null);
    const series = hasPC
      ? [
          { type: 'bar', name: 'Produktion', data: rows.map((r) => r.production ?? null), itemStyle: { color: t.series[0], borderRadius: [4, 4, 0, 0] }, barMaxWidth: 28, barGap: '10%' },
          { type: 'bar', name: 'Verbrauch', data: rows.map((r) => r.consumption ?? null), itemStyle: { color: t.series[1], borderRadius: [4, 4, 0, 0] }, barMaxWidth: 28 },
        ]
      : [{ type: 'bar', name: 'Marktüberschuss', data: rows.map((r) => r.surplus ?? null), itemStyle: { color: t.series[0], borderRadius: [4, 4, 0, 0] }, barMaxWidth: 36,
          label: { show: true, position: 'top', color: t.text2, fontSize: 11, formatter: (p: any) => fmtCompact(p.value) } }];
    return {
      ...baseChart(t),
      grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 8 },
      tooltip: { ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.grid + '66' } }, valueFormatter: (v: number) => `${fmtNum(v)} ${unit}` },
      xAxis: { type: 'category', data: rows.map((r) => String(r.year)), ...axisStyle(t), splitLine: { show: false } },
      yAxis: { type: 'value', ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: (v: number) => fmtCompact(v) } },
      series,
    };
  }, [rows, unit, t]);
  return <EChart option={option} height={240} ariaLabel="Marktbilanz" />;
}

// ---------------------------------------------------------------- IEA-Projektionen

export const IEA_SECTOR_LABEL: Record<IeaSector, string> = {
  electricVehicles: 'Elektrofahrzeuge',
  gridBatteryStorage: 'Netzspeicher',
  electricityNetworks: 'Stromnetze',
  solarPV: 'Photovoltaik',
  wind: 'Windkraft',
  hydrogenTechnologies: 'Wasserstoff',
  otherLowEmissionsPowerGeneration: 'Andere CO₂-arme Kraftwerke',
  otherUses: 'Übrige Verwendungen',
};
export const IEA_SCENARIO_LABEL: Record<IeaScenario, string> = {
  CPS: 'Current Policies (CPS)',
  STEPS: 'Stated Policies (STEPS)',
  HDS: 'High Demand (HDS)',
};

/** Gesamtnachfrage je Szenario (bzw. Nachfrage aus Energietechnologien, falls nur diese veröffentlicht ist) */
export function IeaDemandChart({ o, height = 260 }: { o: IeaOutlook; height?: number }) {
  const t = useTokens();
  const option = useMemo(() => {
    const series = o.totalDemand
      ? o.totalDemand.map((d) => ({ name: IEA_SCENARIO_LABEL[d.scenario], data: d.points.map((p) => [String(p.year), p.value]) }))
      : o.sectors.map((s) => ({ name: IEA_SCENARIO_LABEL[s.scenario], data: s.rows.map((r) => [String(r.year), Number(Object.values(r.values).reduce((a, b) => a + (b ?? 0), 0).toFixed(3))]) }));
    const years = [...new Set(series.flatMap((s) => s.data.map((d) => d[0] as string)))].sort();
    const colors = [t.neutral, t.series[0], t.series[1]];
    return {
      ...baseChart(t),
      grid: { left: 8, right: 16, top: 36, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 4 },
      tooltip: { ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: t.axis } }, valueFormatter: (v: number) => `${fmtNum(v, v < 10 ? 2 : 0)} ${o.unit}` },
      xAxis: { type: 'category', data: years, boundaryGap: false, ...axisStyle(t), splitLine: { show: false } },
      yAxis: { type: 'value', ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: (v: number) => fmtCompact(v) } },
      series: series.map((s, i) => ({
        type: 'line', name: s.name, data: s.data.map((d) => d[1]), symbolSize: 6,
        lineStyle: { width: s.name.includes('STEPS') ? 3 : 2, color: colors[i], type: s.name.includes('CPS') ? 'dashed' : 'solid' },
        itemStyle: { color: colors[i] },
      })),
    };
  }, [o, t]);
  return <EChart option={option} height={height} ariaLabel="IEA-Nachfrageprojektion je Szenario" />;
}

/** Nachfrage nach Sektor (gestapelt) für ein Szenario */
export function IeaSectorChart({ o, scenario = 'STEPS', height = 280 }: { o: IeaOutlook; scenario?: IeaScenario; height?: number }) {
  const t = useTokens();
  const option = useMemo(() => {
    const rows = o.sectors.find((s) => s.scenario === scenario)?.rows ?? [];
    const keys = (Object.keys(IEA_SECTOR_LABEL) as IeaSector[]).filter((k) => rows.some((r) => (r.values[k] ?? 0) > 0));
    const color = (k: IeaSector) => k === 'otherUses' ? t.neutral : t.series[['electricVehicles', 'gridBatteryStorage', 'electricityNetworks', 'solarPV', 'wind', 'hydrogenTechnologies', 'otherLowEmissionsPowerGeneration'].indexOf(k)];
    return {
      ...baseChart(t),
      grid: { left: 8, right: 16, top: 56, bottom: 8, containLabel: true },
      legend: { top: 0, left: 0, textStyle: { color: t.text2, fontSize: 12 }, icon: 'roundRect', itemWidth: 12, itemHeight: 8 },
      tooltip: { ...baseChart(t).tooltip, trigger: 'axis', axisPointer: { type: 'shadow', shadowStyle: { color: t.grid + '66' } }, valueFormatter: (v: number) => `${fmtNum(v, v < 10 ? 2 : 0)} ${o.unit}` },
      xAxis: { type: 'category', data: rows.map((r) => String(r.year)), ...axisStyle(t), splitLine: { show: false } },
      yAxis: { type: 'value', ...axisStyle(t), axisLabel: { ...axisStyle(t).axisLabel, formatter: (v: number) => fmtCompact(v) } },
      series: keys.map((k) => ({
        type: 'bar', stack: 'd', name: IEA_SECTOR_LABEL[k], data: rows.map((r) => r.values[k] ?? 0), barMaxWidth: 36,
        itemStyle: { color: color(k), borderColor: t.surface, borderWidth: 1 },
      })),
    };
  }, [o, scenario, t]);
  return <EChart option={option} height={height} ariaLabel="IEA-Nachfrage nach Sektor" />;
}
