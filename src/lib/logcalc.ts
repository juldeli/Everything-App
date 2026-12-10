// The sums behind a log's blocks. Pure functions, so they are easy to check.
import type { LogCfg } from '../recipe/types';
import { dayKey, dayLabel, dow, addDays, dayLetter, daysBetween, fmt, monthKey, parseDay, weekStart } from './util';

export type Val = string | number | boolean;
export type Entry = { id: string; t: number; day: string; v: Record<string, Val> };
export type Field = LogCfg['fields'][number];
export type View = LogCfg['views'][number];
export type Calc = Extract<View, { v: 'big' }>['calc'];
export type Only = NonNullable<Calc['only']>;
export type Span = 'day' | 'week' | 'month' | 'year' | 'all';

export const inSpan = (day: string, span: Span, today: string): boolean =>
  span === 'all' ? true : span === 'day' ? day === today : span === 'week' ? weekStart(day) === weekStart(today) : span === 'year' ? day.slice(0, 4) === today.slice(0, 4) : monthKey(day) === monthKey(today);

/** An answer as the words a table row or a narrowed block knows it by. Nothing answered is ''. */
export const answerOf = (raw: Val | undefined): string => (raw === undefined || raw === '' ? '' : typeof raw === 'boolean' ? (raw ? 'Yes' : 'No') : String(raw));
/** Is this one of the entries a narrowed block reads ("only the wins")? */
export const matches = (e: Entry, only?: Only): boolean => !only || answerOf(e.v[only.f]) === only.is;

const numsOf = (es: Entry[], f?: string): number[] => (f ? es.map((e) => e.v[f]).filter((x): x is number => typeof x === 'number' && Number.isFinite(x)) : []);
const total = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

/** Work a number out from a set of entries that are already narrowed to the right time. */
function reduce(all: Entry[], c: Calc, perHours = false): number | null {
  if (c.fn === 'pct') {
    // The share of the entries that answered the question at all: a skipped answer is not a loss.
    if (!c.only) return null;
    const answered = all.filter((e) => answerOf(e.v[c.only!.f]) !== '');
    return answered.length ? (100 * answered.filter((e) => matches(e, c.only)).length) / answered.length : null;
  }
  const es = c.only ? all.filter((e) => matches(e, c.only)) : all;
  if (c.fn === 'count') return es.length;
  if (c.fn === 'days') return new Set(es.map((e) => e.day)).size;
  if (c.fn === 'last') {
    // The latest by the day it happened, then by when it was logged: an entry can be moved to an earlier day.
    const withIt = es.filter((e) => typeof e.v[c.f || ''] === 'number').sort((a, b) => (a.day === b.day ? b.t - a.t : a.day < b.day ? 1 : -1));
    return withIt.length ? (withIt[0].v[c.f || ''] as number) : null;
  }
  const xs = numsOf(es, c.f);
  if (c.fn === 'sum') {
    const sum = total(xs) - (c.minus ? total(numsOf(es, c.minus)) : 0);
    if (c.of) {
      // One total as a share of another: shots on target out of shots taken.
      const whole = total(numsOf(es, c.of));
      return whole > 0 ? (100 * sum) / whole : null;
    }
    if (!c.per) return sum;
    // One total over another: miles per litre, pounds per hour. `hours` says the second one is a time,
    // which is kept in minutes, and "per" a time always means per hour.
    const under = total(numsOf(es, c.per)) / (perHours ? 60 : 1);
    return under > 0 ? sum / under : null;
  }
  if (!xs.length) return null;
  if (c.fn === 'avg') return total(xs) / xs.length;
  if (c.fn === 'max') return Math.max(...xs);
  if (c.fn === 'min') return Math.min(...xs);
  return null;
}

/** A block's number, or null when there is nothing to show yet. */
export function calc(all: Entry[], c: Calc, span: Span, today: string, perHours = false, first?: string): number | null {
  if (c.fn === 'run') {
    // How many of the latest entries in a row have the answer: "4 wins in a row". An entry that
    // skipped the question neither adds to the run nor ends it.
    const only = c.only;
    if (!only) return null;
    const latest = all.filter((e) => answerOf(e.v[only.f]) !== '').sort((a, b) => (a.day === b.day ? b.t - a.t : a.day < b.day ? 1 : -1));
    let n = 0;
    while (n < latest.length && matches(latest[n], only)) n += 1;
    return n;
  }
  if (c.fn === 'until') {
    // Days until the nearest day, from today on, in a date field: "12 days until the next exam".
    // Today counts as 0. Nothing coming up gives no number.
    const f = c.f;
    if (!f) return null;
    const coming = (c.only ? all.filter((e) => matches(e, c.only)) : all).map((e) => e.v[f]).filter((d): d is string => isDay(d) && d >= today);
    return coming.length ? daysBetween(today, coming.reduce((a, d) => (d < a ? d : a))) : null;
  }
  if (c.fn === 'gap') {
    // How far apart they come, on average: the days from the first to the latest, shared out
    // between the gaps. Two on the same day count as one.
    const days = [...new Set((c.only ? all.filter((e) => matches(e, c.only)) : all).map((e) => e.day))].sort();
    return days.length < 2 ? null : daysBetween(days[0], days[days.length - 1]) / (days.length - 1);
  }
  if (c.fn === 'since' || c.fn === 'streak') {
    const entries = c.only ? all.filter((e) => matches(e, c.only)) : all;
    if (c.fn === 'since') {
      // Nothing logged yet: count from the day the tool was made, so someone giving something up
      // sees their days add up from the start, not only after the first slip.
      if (!entries.length) return first ? Math.max(0, daysBetween(first, today)) : null;
      const last = entries.reduce((a, e) => (e.day > a ? e.day : a), '');
      return Math.max(0, daysBetween(last, today));
    }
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
  return reduce(all.filter((e) => inSpan(e.day, span, today)), c, perHours);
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

/** An exact time as a clock reads it: 24:37, or 1:02:15 past the hour. Kept in minutes like any other time. */
export function clock(mins: number): string {
  const s = Math.max(0, Math.round(mins * 60));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const two = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

/** "1 goal", not "1 goals": a unit as it reads after exactly one. Units are whatever the recipe
 *  says, so only plain English plurals are touched, and anything unsure is left alone. */
export function oneOf(unit: string): string {
  const u = unit.trim();
  if (/^(hrs|lbs|pts|kms|yds|mls|cms)$/i.test(u)) return u.slice(0, -1);
  if (!/^[a-z]{4,}$/i.test(u) || !/s$/i.test(u) || /(ss|us|is)$/i.test(u) || /^(series|species|news|maths)$/i.test(u)) return unit;
  if (/(ches|shes|sses|xes|zes)$/i.test(u)) return u.slice(0, -2);
  if (/ies$/i.test(u)) return /^(calor|mov|cook|smooth|self|brown)ies$/i.test(u) ? u.slice(0, -1) : u.slice(0, -3) + 'y';
  return u.slice(0, -1);
}

/** A number as words for the screen: the figure, and the unit that goes with it. A number below zero leads with a minus sign. */
export function show(value: number | null, c: Calc, field?: Field): { n: string; unit: string; pre?: boolean } {
  if (value === null) return { n: '–', unit: '' };
  if (c.fn === 'gap') return { n: fmt(value, 1), unit: value === 1 ? 'day' : 'days' };
  if (c.fn === 'since' || c.fn === 'streak' || c.fn === 'days' || c.fn === 'until') return { n: fmt(value), unit: value === 1 ? 'day' : 'days' };
  if (c.fn === 'count' || c.fn === 'run') return { n: fmt(value), unit: '' };
  if (c.fn === 'pct' || c.of) return { n: fmt(value), unit: '%' };
  if (!field) return { n: fmt(value, 1), unit: '' };
  if (field.t === 'mins') return field.exact ? { n: clock(value), unit: '' } : { n: hm(value), unit: value < 60 ? 'min' : '' };
  if (field.t === 'rate') return { n: fmt(value, c.fn === 'avg' ? 1 : 0), unit: `/ ${field.max}` };
  if (field.t === 'num') {
    const n = numText(Math.abs(value), field, c.per ? 2 : c.fn === 'avg' ? Math.max(1, field.dp) : field.dp);
    const minus = value < 0 ? '−' : '';
    return field.pre ? { n, unit: minus + field.unit, pre: true } : { n: minus + n, unit: n === '1' ? oneOf(field.unit) : field.unit };
  }
  return { n: fmt(value, 1), unit: '' };
}

/** One value of one field, as it reads in a list. */
/** A day in a date field, as it is stored. */
export const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** How far off a day is, in words: "today", "tomorrow", "in 12 days", "yesterday", "3 days ago". */
export function away(day: string, today: string): string {
  const n = daysBetween(today, day);
  return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? `in ${n} days` : `${-n} days ago`;
}

/** Entries in the order of a date field: what is coming first, soonest at the top, then what has passed
 *  (latest first), then the ones with no day. */
export function byDate(list: Entry[], fieldId: string, today: string): Entry[] {
  const day = (e: Entry) => (isDay(e.v[fieldId]) ? (e.v[fieldId] as string) : '');
  const coming = list.filter((e) => day(e) >= today && day(e) !== '').sort((a, b) => (day(a) < day(b) ? -1 : day(a) > day(b) ? 1 : b.t - a.t));
  const past = list.filter((e) => day(e) !== '' && day(e) < today).sort((a, b) => (day(a) > day(b) ? -1 : day(a) < day(b) ? 1 : b.t - a.t));
  return [...coming, ...past, ...list.filter((e) => day(e) === '')];
}

export function showVal(v: Val | undefined, field: Field, today: string = dayKey()): string {
  if (v === undefined || v === '') return '';
  if (field.t === 'yes') return v ? 'Yes' : 'No';
  // A day reads as how far off it is and which day: "in 12 days, Mon 5 Jan". Close days say it once: "tomorrow".
  if (field.t === 'date') return !isDay(v) ? '' : Math.abs(daysBetween(today, v)) <= 1 ? away(v, today) : `${away(v, today)}, ${dayLabel(v, today)}${v.slice(0, 4) !== today.slice(0, 4) ? ' ' + v.slice(0, 4) : ''}`;
  if (field.t === 'mins' && typeof v === 'number') return field.exact ? clock(v) : v < 60 ? `${Math.round(v)} min` : hm(v);
  if (field.t === 'rate' && typeof v === 'number') return `${fmt(v)}/${field.max}`;
  if (field.t === 'num' && typeof v === 'number') {
    const n = numText(Math.abs(v), field);
    const minus = v < 0 ? '−' : '';
    return field.pre ? `${minus}${field.unit}${n}` : `${minus}${n}${field.unit ? ' ' + (n === '1' ? oneOf(field.unit) : field.unit) : ''}`;
  }
  return String(v);
}

/** A row for each answer: how often it comes up, or one number's total, average, best or lowest for it,
 *  or (pct) the share of its entries that have one answer of another field. `only` narrows what is read. */
export function topBy(all: Entry[], fieldId: string, span: Span, today: string, numberOf?: string, fn: 'sum' | 'avg' | 'max' | 'min' | 'pct' | 'since' | 'last' = 'sum', only?: Only): { key: string; n: number }[] {
  const groups = new Map<string, Entry[]>();
  for (const e of all) {
    if (!inSpan(e.day, span, today)) continue;
    const key = answerOf(e.v[fieldId]);
    if (!key) continue;
    // A percentage is worked out over every entry that answered; anything else reads only the narrowed ones.
    if (fn === 'pct' ? only && answerOf(e.v[only.f]) === '' : !matches(e, only)) continue;
    groups.set(key, [...(groups.get(key) || []), e]);
  }
  const rows: { key: string; n: number }[] = [];
  for (const [key, es] of groups) {
    if (fn === 'pct') {
      rows.push({ key, n: (100 * es.filter((e) => matches(e, only)).length) / es.length });
      continue;
    }
    if (fn === 'since') {
      // How long ago each answer last came up: the friend not seen for longest comes first.
      const last = es.reduce((a, e) => (e.day > a ? e.day : a), '');
      rows.push({ key, n: Math.max(0, daysBetween(last, today)) });
      continue;
    }
    if (!numberOf) {
      rows.push({ key, n: es.length });
      continue;
    }
    if (fn === 'last') {
      // The latest number for each answer: episodes left for each show, the last lift for each exercise.
      const withIt = es.filter((e) => typeof e.v[numberOf] === 'number').sort((a, b) => (a.day === b.day ? b.t - a.t : a.day < b.day ? 1 : -1));
      if (withIt.length) rows.push({ key, n: withIt[0].v[numberOf] as number });
      continue;
    }
    const xs = numsOf(es, numberOf);
    // A total treats a missing number as nothing. An average, a best or a lowest needs at least one.
    if (fn === 'sum') rows.push({ key, n: total(xs) });
    else if (xs.length) rows.push({ key, n: fn === 'avg' ? total(xs) / xs.length : fn === 'max' ? Math.max(...xs) : Math.min(...xs) });
  }
  // The lowest first when that is what the table is for (the fastest lap), the highest first otherwise.
  return rows.sort((a, b) => (fn === 'min' ? a.n - b.n : b.n - a.n) || a.key.localeCompare(b.key));
}

/** Bars for the last 7 days or the last 8 weeks. */
export function series(entries: Entry[], c: Calc, by: 'day' | 'week' | 'weekday', today: string, perHours = false): { key: string; label: string; value: number; now: boolean }[] {
  // Monday to Sunday over everything logged: which day of the week it happens on, or goes best on.
  if (by === 'weekday')
    return Array.from({ length: 7 }, (_, i) => ({ key: 'wd' + i, label: 'MTWTFSS'[i], value: reduce(entries.filter((e) => dow(e.day) === i), c, perHours) || 0, now: dow(today) === i }));
  if (by === 'day')
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, i - 6);
      return { key: d, label: dayLetter(d), value: reduce(entries.filter((e) => e.day === d), c, perHours) || 0, now: d === today };
    });
  const thisWeek = weekStart(today);
  return Array.from({ length: 8 }, (_, i) => {
    const w = addDays(thisWeek, (i - 7) * 7);
    return { key: w, label: String(parseDay(w).getDate()), value: reduce(entries.filter((e) => weekStart(e.day) === w), c, perHours) || 0, now: w === thisWeek };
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
