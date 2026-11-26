import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

type Props = {
  option: echarts.EChartsCoreOption;
  height?: number | string;
  onEvents?: Record<string, (params: any) => void>;
  ariaLabel?: string;
};

/** Schlanker ECharts-Wrapper mit ResizeObserver und Event-Bindung */
export function EChart({ option, height = 300, onEvents, ariaLabel }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.ECharts | null>(null);
  const handlers = useRef(onEvents);
  handlers.current = onEvents;

  useEffect(() => {
    if (!ref.current) return;
    const c = echarts.init(ref.current, undefined, { renderer: 'canvas' });
    chart.current = c;
    const ro = new ResizeObserver(() => c.resize());
    ro.observe(ref.current);
    return () => { ro.disconnect(); c.dispose(); chart.current = null; };
  }, []);

  useEffect(() => {
    chart.current?.setOption(option, { notMerge: true });
  }, [option]);

  useEffect(() => {
    const c = chart.current;
    if (!c) return;
    const names = Object.keys(onEvents ?? {});
    for (const n of names) c.on(n, (p: any) => handlers.current?.[n]?.(p));
    return () => { for (const n of names) c.off(n); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Object.keys(onEvents ?? {}).join(',')]);

  return <div ref={ref} style={{ width: '100%', height }} role="img" aria-label={ariaLabel} />;
}
