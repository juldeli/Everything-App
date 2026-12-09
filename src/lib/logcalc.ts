// The sums behind a log's blocks. Pure functions, so they are easy to check.
import type { LogCfg } from '../recipe/types';
import { addDays, dayLetter, daysBetween, fmt, monthKey, parseDay, weekStart } from './util';

export type Val = string | number | boolean;
export type Entry = { id: string; t: number; day: string; v: Record<string, Val> };
export type Field = LogCfg['fields'][number];
export type View = LogCfg['views'][number];
export type Calc = Extract<View, { v: 'big' }>['calc'];
export type Span = 'day' | 'week' | 'month' | 'year' | 'all';

export const inSpan = (day: string, span: Span, today: string): boolean =>
  span === 'all' ? true : span === 'day' ? day === today : span === 'week' ? weekStart(day) === weekStart(today) : span === 'year' ? day.slice(0, 4) === today.slice(0, 4) : monthKey(day) === monthKey(today);

const numsOf = (es: Entry[], f?: string): number[] => (f ? es.map((e) => e.v[f]).filter((x): x is number => typeof x === 'number' && Number.isFinite(x)) : []);

/** Work a number out from a set of entries that are already narrowed to the right time. */
function reduce(es: Entry[], c: Calc): number | null {
  if (c.fn === 'count') return es.length;
  if (c.fn === 'days') return new Set(es.map((e) => e.day)).size;
  if (c.fn === 'last') {
    const withIt = es.filter((e) => typeof e.v[c.f || ''] === 'number').sort((a, b) => b.t - a.t);
    return withIt.length ? (withIt[0].v[c.f || ''] as number) : null;
  }
  const xs = numsOf(es, c.f);
  if (!xs.length) return c.fn === 'sum' ? 0 : null;
  if (c.fn === 'sum') return xs.reduce((a, b) => a + b, 0);
  if (c.fn === 'avg') return xs.reduce((a, b) => a + b, 0) / xs.length;
  if (c.fn === 'max') return Math.max(...xs);
  if (c.fn === 'min') return Math.min(...xs);
  return null;
}

/** A block's number, or null when there is nothing to show yet. */
export function calc(entries: Entry[], c: Calc, span: Span, today: string): number | null {
  if (c.fn === 'since') {
    if (!entries.length) return null;
    const last = entries.reduce((a, e) => (e.day > a ? e.day : a), '');
    return Math.max(0, daysBetween(last, today));
  }
  if (c.fn === 'streak') {
    const days = new Set(entries.map((e) => e.day));
    // Today not logged yet does not break a streak: count back from yesterday.
    let d = days.has(today) ? today : addDays(today, -1);
    let n = 0;
    while (days.has(d)) {
      n += 1;
      d = addDays(d, -1);
    }
    return n;
  }
  return reduce(entries.filter((e) => inSpan(e.day, span, today)), c);
}

/** A number field's figure. Money always shows its pence: £45.00, £210.50. */
const numText = (value: number, field: Extract<Field, { t: 'num' }>, dp = field.dp): string =>
  field.pre && field.dp === 2 ? value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : fmt(value, dp);

const hm = (mins: number): string => {
  const m = Math.round(mins);
  if (m < 60) return `${m}`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
};

/** A number as words for the screen: the figure, and the unit that goes with it. */
export function show(value: number | null, c: Calc, field?: Field): { n: string; unit: string; pre?: boolean } {
  if (value === null) return { n: '–', unit: '' };
  if (c.fn === 'since' || c.fn === 'streak' || c.fn === 'days') return { n: fmt(value), unit: value === 1 ? 'day' : 'days' };
  if (c.fn === 'count') return { n: fmt(value), unit: '' };
  if (!field) return { n: fmt(value, 1), unit: '' };
  if (field.t === 'mins') return { n: hm(value), unit: value < 60 ? 'min' : '' };
  if (field.t === 'rate') return { n: fmt(value, c.fn === 'avg' ? 1 : 0), unit: `/ ${field.max}` };
  if (field.t === 'num') return { n: numText(value, field, c.fn === 'avg' ? Math.max(1, field.dp) : field.dp), unit: field.unit, pre: field.pre };
  return { n: fmt(value, 1), unit: '' };
}

/** One value of one field, as it reads in a list. */
export function showVal(v: Val | undefined, field: Field): string {
  if (v === undefined || v === '') return '';
  if (field.t === 'yes') return v ? 'Yes' : 'No';
  if (field.t === 'mins' && typeof v === 'number') return v < 60 ? `${Math.round(v)} min` : hm(v);
  if (field.t === 'rate' && typeof v === 'number') return `${fmt(v)}/${field.max}`;
  if (field.t === 'num' && typeof v === 'number') return field.pre ? `${field.unit}${numText(v, field)}` : `${numText(v, field)}${field.unit ? ' ' + field.unit : ''}`;
  return String(v);
}

/** Which answers come up most. */
export function topBy(entries: Entry[], fieldId: string, span: Span, today: string, sumOf?: string): { key: string; n: number }[] {
  const counts = new Map<string, number>();
  for (const e of entries) {
    if (!inSpan(e.day, span, today)) continue;
    const raw = e.v[fieldId];
    if (raw === undefined || raw === '') continue;
    const key = typeof raw === 'boolean' ? (raw ? 'Yes' : 'No') : String(raw);
    // With `sumOf`, each answer gets the total of that number (hours by client), not a count.
    const add = sumOf ? (typeof e.v[sumOf] === 'number' ? (e.v[sumOf] as number) : 0) : 1;
    counts.set(key, (counts.get(key) || 0) + add);
  }
  return Array.from(counts, ([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n || a.key.localeCompare(b.key));
}

/** Bars for the last 7 days or the last 8 weeks. */
export function series(entries: Entry[], c: Calc, by: 'day' | 'week', today: string): { key: string; label: string; value: number; now: boolean }[] {
  if (by === 'day')
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i - 6);
      return { key: d, label: dayLetter(d), value: reduce(entries.filter((e) => e.day === d), c) || 0, now: d === today };
    });
  const thisWeek = weekStart(today);
  return Array.from({ length: 8 }, (_, i) => {
    const w = addDays(thisWeek, (i - 7) * 7);
    return { key: w, label: String(parseDay(w).getDate()), value: reduce(entries.filter((e) => weekStart(e.day) === w), c) || 0, now: w === thisWeek };
  });
}

/** The days of this month that have an entry, laid out Monday to Sunday. */
export function monthDots(entries: Entry[], today: string): { key: string; day: number; on: boolean; out: boolean; today: boolean }[] {
  const first = monthKey(today) + '-01';
  const start = weekStart(first);
  const has = new Set(entries.map((e) => e.day));
  const cells: { key: string; day: number; on: boolean; out: boolean; today: boolean }[] = [];
  for (let d = start; cells.length < 42; d = addDays(d, 1)) {
    const out = monthKey(d) !== monthKey(today);
    if (out && cells.length >= 28 && cells.length % 7 === 0) break;
    cells.push({ key: d, day: parseDay(d).getDate(), on: has.has(d), out, today: d === today });
  }
  return cells;
}

/** An entry as one line: the first two answers as a title, the rest underneath. */
export function summary(e: Entry, fields: Field[]): { title: string; rest: string } {
  const parts = fields.map((f) => showVal(e.v[f.id], f)).filter(Boolean);
  return { title: parts.slice(0, 2).join(' · ') || 'Logged', rest: parts.slice(2).join(' · ') };
}
