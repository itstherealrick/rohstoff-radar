const nf = (d = 0) => new Intl.NumberFormat('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });

export function fmtNum(v: number | null | undefined, digits = 0): string {
  if (v == null || Number.isNaN(v)) return '–';
  return nf(digits).format(v);
}

/** Kompakte Darstellung großer Zahlen mit deutschen Einheiten */
export function fmtCompact(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return '–';
  const a = Math.abs(v);
  if (a >= 1e9) return `${nf(1).format(v / 1e9)} Mrd.`;
  if (a >= 1e6) return `${nf(1).format(v / 1e6)} Mio.`;
  if (a >= 1e4) return `${nf(0).format(v / 1e3)} Tsd.`;
  return nf(a < 10 ? 2 : 0).format(v);
}

export function fmtPct(v: number | null | undefined, digits = 1, signed = false): string {
  if (v == null || Number.isNaN(v)) return '–';
  const s = nf(digits).format(v);
  return `${signed && v > 0 ? '+' : ''}${s} %`;
}

export function fmtPrice(v: number | null | undefined, currency?: string | null): string {
  if (v == null) return '–';
  const digits = v < 10 ? 3 : v < 1000 ? 2 : 0;
  return `${nf(digits).format(v)}${currency ? ` ${currency}` : ''}`;
}

export function fmtDate(iso: string | null | undefined, withTime = false): string {
  if (!iso) return '–';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('de-DE', withTime
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function fmtEventDate(d: string): string {
  const [y, m] = d.split('-');
  if (!m) return y;
  const months = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'];
  return `${months[Number(m) - 1]} ${y}`;
}

export function timeAgo(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 60000;
  if (diff < 1) return 'gerade eben';
  if (diff < 60) return `vor ${Math.round(diff)} Min.`;
  if (diff < 60 * 24) return `vor ${Math.round(diff / 60)} Std.`;
  const days = Math.round(diff / 1440);
  return days === 1 ? 'vor 1 Tag' : `vor ${days} Tagen`;
}
