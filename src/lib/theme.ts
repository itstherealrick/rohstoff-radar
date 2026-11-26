import { useEffect, useState } from 'react';
import type { Commodity } from '../data/types';

export type ThemeMode = 'system' | 'light' | 'dark';

const KEY = 'rr.theme';

export function getStoredTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch { return 'system'; }
}

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
  try { localStorage.setItem(KEY, mode); } catch { /* ignorieren */ }
  window.dispatchEvent(new Event('rr-theme'));
}

export interface Tokens {
  surface: string; text: string; text2: string; muted: string; grid: string; axis: string;
  series: string[]; neutral: string; good: string; critical: string; warning: string; serious: string;
  divPos: string; divNeg: string; accent: string; dark: boolean;
}

function readTokens(): Tokens {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    surface: v('--surface-1'), text: v('--text-primary'), text2: v('--text-secondary'), muted: v('--text-muted'),
    grid: v('--grid'), axis: v('--axis'),
    series: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => v(`--series-${i}`)),
    neutral: v('--neutral-series'), good: v('--good'), critical: v('--critical'), warning: v('--warning'), serious: v('--serious'),
    divPos: v('--div-pos'), divNeg: v('--div-neg'), accent: v('--accent'),
    dark: cs.colorScheme === 'dark' || v('--surface-1').toLowerCase() === '#1a1a19',
  };
}

/** Liefert die aktuellen Design-Tokens und reagiert auf Theme-Wechsel */
export function useTokens(): Tokens {
  const [t, setT] = useState<Tokens>(readTokens);
  useEffect(() => {
    const update = () => setT(readTokens());
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', update);
    window.addEventListener('rr-theme', update);
    return () => { mq.removeEventListener('change', update); window.removeEventListener('rr-theme', update); };
  }, []);
  return t;
}

/** Feste Farbzuordnung je Rohstoffgruppe (Farbe folgt der Entität, nie dem Rang) */
// Geprüft mit dem Palette-Validator (alle Paare, hell): blau, gelb, aqua, rot → bestanden (mit Beschriftung als Zweitkodierung).
export const GROUP_SLOT: Record<Commodity['group'], number> = {
  Basismetall: 0,
  Batteriemetall: 3,
  'Magnet-/Seltene Erden': 2,
  'Strategisches Nebenmetall': 7,
  Edelmetall: 4,
  Energierohstoff: 5,
};

export function groupColor(t: Tokens, g: Commodity['group']) {
  return t.series[GROUP_SLOT[g]];
}

/** Schriftfarbe auf einer Gruppenfläche (dunkel auf Gelb) */
export function groupInk(g: Commodity['group']) {
  return GROUP_SLOT[g] === 3 || GROUP_SLOT[g] === 4 ? '#0b0b0b' : '#ffffff';
}

/** Standard-Achsen/Tooltip-Stil für ECharts */
export function baseChart(t: Tokens) {
  return {
    backgroundColor: 'transparent',
    textStyle: { fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', color: t.text2 },
    tooltip: {
      backgroundColor: t.surface, borderColor: t.grid, textStyle: { color: t.text, fontSize: 12 },
      extraCssText: 'box-shadow: 0 4px 16px rgba(0,0,0,.12); border-radius: 8px;',
    },
    grid: { left: 8, right: 16, top: 28, bottom: 8, containLabel: true },
  };
}

export function axisStyle(t: Tokens) {
  return {
    axisLine: { lineStyle: { color: t.axis } },
    axisTick: { show: false },
    axisLabel: { color: t.muted, fontSize: 11 },
    splitLine: { lineStyle: { color: t.grid, width: 1 } },
    nameTextStyle: { color: t.muted, fontSize: 11 },
  };
}
