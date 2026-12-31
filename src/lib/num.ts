/** Digits as an Arabic, Persian, Hindi or Japanese keyboard types them, with the marks that go with them (30 December 2026: ١٢٥٫٥٠ was refused). */
const westernDigits = (s: string): string =>
  s
    .replace(/[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\uff10-\uff19]/g, (c) => String((c.charCodeAt(0) >> 4 === 0x96 ? c.charCodeAt(0) - 6 : c.charCodeAt(0)) & 15))
    .replace(/\u066b/g, '.')
    .replace(/\u066c/g, '');

/**
 * A number as people write it: 12.50, 12,50, 1,250, 1.250,00, 1 250,50, £9.99, (3.20). Null when there is none. Much of Europe writes 12,50, and
 * its phones' number pads have a comma and no point; it was read as 1,250 (29 December 2026, row F1 of the launch checklists). The last mark is the
 * decimal one. One comma before exactly three digits is a thousand, as in 1,250, unless this is something measured (3,250 kg) or it starts with 0.
 * One point is always decimal, because that is how the apps write a number into a box. The same few lines are in the kit as UI.num
 * (kit/v1/kit.js); scripts/ours-check.mjs holds the two to the same answers.
 */
export function numOf(v: unknown, measured?: boolean): number | null {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  const s = westernDigits(String(v ?? '')).replace(/[\u2212\u2013]/g, '-');
  const m = /(?:\d|[.,](?=\d))(?:[\d.,]|['\u2019\s](?=\d{3}(?!\d)))*/.exec(s);
  if (!m) return null;
  let t = m[0].replace(/['\u2019\s]/g, '').replace(/[.,]+$/, '');
  const c = t.split(',').length - 1;
  const p = t.split('.').length - 1;
  if (c && p) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '');
  else if (c > 1 && !/^\d{1,3}(,\d{2,3})*,\d{3}$/.test(t)) return null; // 86,8540,00 is a slip, not a number (30 December 2026)
  else if (c > 1 || (c && !measured && /^[1-9]\d{0,2},\d{3}$/.test(t))) t = t.replace(/,/g, '');
  else if (c) t = t.replace(',', '.');
  else if (p > 1 && !/^\d{1,3}(\.\d{3})+$/.test(t)) return null; // 86.8540.00 was read as 86 million
  else if (p > 1) t = t.replace(/\./g, '');
  const n = parseFloat(t);
  return isFinite(n) ? (/[-(][^\d\w]*$/.test(s.slice(0, m.index)) ? -n : n) : null;
}
