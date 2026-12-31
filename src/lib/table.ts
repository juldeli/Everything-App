// Reading rows that a person brings in from elsewhere: text pasted from Quizlet or a spreadsheet, a CSV file, an
// Excel sheet (see xlsx.ts), a statement saved as a web page. Then matching its columns to the fields an app asked
// for, and cleaning the values: numbers as numbers, dates as dates. Everything here runs on the phone; nothing is sent.
// Used by pieces/ImportSheet.tsx for host.importRows, the one way a written app can be given data from outside.

import { statesHere } from './units';

export type FieldType = 'text' | 'number' | 'date';
export type Field = { id: string; label: string; type: FieldType; need: boolean; hints: string[] };
export type Table = { head: string[] | null; rows: string[][] };
export type Kind = { num: number; date: number; filled: number };

const MAX_ROWS = 20000;
const MAX_COLS = 60;
const MAX_CELL = 2000;

/** The fields an app asked for, cleaned: at most eight, each with an id, a label and a type. */
export function cleanFields(raw: unknown): Field[] {
  const list = Array.isArray(raw) ? raw : [];
  const seen = new Set<string>();
  const out: Field[] = [];
  for (const x of list) {
    if (!x || typeof x !== 'object' || out.length >= 8) continue;
    const o = x as Record<string, unknown>;
    const id = String(o.id ?? '')
      .replace(/[^\w-]/g, '')
      .slice(0, 30);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const type: FieldType = o.type === 'number' || o.type === 'date' ? o.type : 'text';
    const hints = (Array.isArray(o.hints) ? o.hints : [])
      .map((h) => String(h).slice(0, 40))
      .filter(Boolean)
      .slice(0, 16);
    out.push({ id, label: String(o.label ?? id).slice(0, 40) || id, type, need: o.need === true, hints });
  }
  return out;
}

/** Splits CSV-style text with the given separator, honouring quotes ("a, b" and "" inside quotes). */
function splitQuoted(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else q = false;
      } else cell += c;
    } else if (c === '"' && cell.trim() === '') {
      q = true;
      cell = '';
    } else if (c === sep) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      if (rows.length > MAX_ROWS + 1) break;
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

const tidy = (rows: string[][]): string[][] =>
  rows
    .map((r) => r.slice(0, MAX_COLS).map((c) => c.replace(/ /g, ' ').trim().slice(0, MAX_CELL)))
    .filter((r) => r.some((c) => c !== ''))
    .slice(0, MAX_ROWS + 1);

/**
 * Reads text into rows. A tab anywhere means tab-separated (what Quizlet's Export and every spreadsheet copy).
 * Otherwise the separator that gives the steadiest number of columns: comma, semicolon or bar. Failing all of those,
 * two columns split at " - ", " – ", " = " or ": " on each line ("bonjour - hello").
 */
export function readText(text: string): string[][] {
  const t = text.replace(/^﻿/, '');
  if (t.includes('\t')) return tidy(splitQuoted(t, '\t'));
  const lines = t.split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return [];
  let best: { sep: string; score: number } | null = null;
  for (const sep of [',', ';', '|']) {
    const counts = splitQuoted(lines.slice(0, 60).join('\n'), sep).map((r) => r.length);
    const multi = counts.filter((n) => n > 1);
    if (multi.length < Math.ceil(counts.length * 0.8)) continue;
    const mode = [...multi].sort((a, b) => multi.filter((n) => n === b).length - multi.filter((n) => n === a).length)[0];
    const steady = counts.filter((n) => n === mode).length / counts.length;
    const score = steady * 10 + Math.min(mode, 10) / 10;
    if (steady >= 0.7 && (!best || score > best.score)) best = { sep, score };
  }
  if (best) return tidy(splitQuoted(t, best.sep));
  return tidy(
    lines.map((l) => {
      const m = l.match(/^(.*?)\s+[-–—=]\s+(.*)$/) || l.match(/^(.*?):\s+(.*)$/);
      return m ? [m[1], m[2]] : [l];
    }),
  );
}

/* ---------- numbers ---------- */

/** Reads a number as people and statements write it: "1,234.50", "1.234,50", "(12.30)", "−£12.30", "12.30-", "45%". */
export function readNumber(raw: string, comma: boolean): number | null {
  let s = String(raw ?? '').trim();
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) {
    neg = true;
    s = s.slice(1, -1);
  }
  s = s.replace(/[−–—]/g, '-');
  if (/-\s*$/.test(s) && !/^-/.test(s)) {
    neg = true;
    s = s.replace(/-\s*$/, '');
  }
  s = s.replace(/[£$€¥₹%]|[A-Z]{3}\b|\s/g, '');
  if (s.startsWith('+')) s = s.slice(1);
  if (s.startsWith('-')) {
    neg = !neg;
    s = s.slice(1);
  }
  if (!s || /[^\d.,]/.test(s)) return null;
  if (comma) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(/,/g, '');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return neg ? -n : n;
}
/** Whether a column writes a decimal comma ("12,50") rather than a decimal point. */
export function commaColumn(cells: string[]): boolean {
  let comma = 0;
  let point = 0;
  for (const c of cells) {
    const s = c.replace(/[^\d.,]/g, '');
    const lc = s.lastIndexOf(',');
    const lp = s.lastIndexOf('.');
    if (lc > lp) {
      if (/,\d{3}$/.test(s) && lp < 0 && !/,\d{3},/.test(s) && s.indexOf(',') === lc) continue; // "1,234": could be either
      if (/,\d{1,2}$/.test(s) || lp >= 0) comma += 1;
    } else if (lp > lc) point += 1;
  }
  return comma > point;
}

/* ---------- dates ---------- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (n: number) => String(n).padStart(2, '0');
const okDate = (y: number, m: number, d: number) => y >= 1900 && y <= 2200 && m >= 1 && m <= 12 && d >= 1 && d <= new Date(y, m, 0).getDate();
type Parts = { y: number; m: number; d: number; t: string } | null;

/** The parts of a date as written, with day and month left in the order the text gives them when it is ambiguous. */
function dateParts(raw: string, dayFirst: boolean): Parts {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  const time = (rest: string) => {
    const m = rest.match(/(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*(am|pm)?/i);
    if (!m) return '';
    let h = Number(m[1]);
    if (m[3]) h = (h % 12) + (/pm/i.test(m[3]) ? 12 : 0);
    return h < 24 ? `${pad(h)}:${m[2]}` : '';
  };
  let m = s.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})(.*)$/);
  if (m) return { y: +m[1], m: +m[2], d: +m[3], t: time(m[4]) };
  m = s.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{2,4})(.*)$/);
  if (m) {
    const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    const [a, b] = [Number(m[1]), Number(m[2])];
    return dayFirst ? { y, m: b, d: a, t: time(m[4]) } : { y, m: a, d: b, t: time(m[4]) };
  }
  m = s.match(/^(?:[a-z]+,?\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3,})\.?,?\s+(\d{4})(.*)$/i);
  if (m && MONTHS.includes(m[2].slice(0, 3).toLowerCase())) return { y: +m[3], m: MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, d: +m[1], t: time(m[4]) };
  m = s.match(/^(?:[a-z]+,?\s+)?([a-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(.*)$/i);
  if (m && MONTHS.includes(m[1].slice(0, 3).toLowerCase())) return { y: +m[3], m: MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, d: +m[2], t: time(m[4]) };
  return null;
}
/**
 * Whether a column writes the day before the month ("12/03/2024" is 12 March). Decided from the whole column: a first
 * number over 12 means day first, a second over 12 means month first. If nothing settles it, it is read the way this phone writes a day: month
 * first in the United States (30 December 2026: a card's file from the first days of a month went into May and August), unless it has points in
 * it (12.05.2026), which nobody writes that way round.
 */
export function dayFirstColumn(cells: string[]): boolean {
  let day = 0;
  let month = 0;
  let points = false;
  for (const c of cells) {
    const m = String(c)
      .trim()
      .match(/^(\d{1,2})[-./](\d{1,2})[-./]\d{2,4}/);
    if (!m) continue;
    points ||= /^\d+\./.test(m[0]);
    if (Number(m[1]) > 12) day += 1;
    if (Number(m[2]) > 12) month += 1;
  }
  return month === day ? points || !statesHere() : day > month;
}
/** A date as 'YYYY-MM-DD', or 'YYYY-MM-DDTHH:MM' when it has a time and `withTime` is on. Null if it is not a date. */
export function readDate(raw: string, dayFirst: boolean, withTime: boolean): string | null {
  const p = dateParts(raw, dayFirst);
  if (!p || !okDate(p.y, p.m, p.d)) return null;
  const day = `${p.y}-${pad(p.m)}-${pad(p.d)}`;
  return withTime && p.t ? `${day}T${p.t}` : day;
}

/* ---------- columns ---------- */

/** What share of a column's filled cells read as numbers and as dates. */
export function kindOf(cells: string[]): Kind {
  const filled = cells.filter((c) => c !== '');
  if (!filled.length) return { num: 0, date: 0, filled: 0 };
  const comma = commaColumn(filled);
  const dayFirst = dayFirstColumn(filled);
  return {
    num: filled.filter((c) => readNumber(c, comma) !== null).length / filled.length,
    date: filled.filter((c) => readDate(c, dayFirst, false) !== null).length / filled.length,
    filled: filled.length / cells.length,
  };
}

const words = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(/p\s*[&/]\s*l/g, 'pnl')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/**
 * Splits rows into a header and data. The first row is a header when its cells name the fields (by label or hint),
 * or when it reads as text where the rows under it read as numbers or dates.
 */
export function headed(rows: string[][], fields: Field[]): Table {
  if (rows.length < 2) return { head: null, rows };
  const first = rows[0];
  const names = new Set(fields.flatMap((f) => [...words(f.label), ...f.hints.flatMap(words), ...words(f.id)]));
  const named = first.filter((c) => words(c).some((w) => names.has(w))).length;
  const rest = rows.slice(1, 60);
  let typed = 0;
  first.forEach((c, i) => {
    const k = kindOf(rest.map((r) => r[i] ?? ''));
    const mine = kindOf([c]);
    if ((k.num >= 0.8 && mine.num === 0) || (k.date >= 0.8 && mine.date === 0)) typed += 1;
  });
  const isHead = first.every((c) => c !== '') && (named > 0 || typed > 0);
  return isHead ? { head: first.map((c, i) => c || `Column ${i + 1}`), rows: rows.slice(1) } : { head: null, rows };
}

/** The columns of a table, each with a name to show and a sample of what it holds. */
export function columnsOf(t: Table): { i: number; name: string; sample: string }[] {
  const n = Math.min(MAX_COLS, Math.max(t.head?.length || 0, ...t.rows.slice(0, 200).map((r) => r.length)));
  return Array.from({ length: n }, (_, i) => ({
    i,
    name: t.head?.[i] || `Column ${i + 1}`,
    sample: (t.rows.find((r) => (r[i] ?? '') !== '')?.[i] ?? '').slice(0, 30),
  }));
}

/**
 * Which column goes to which field: by name first (the header against the field's label and hints), then by kind
 * (a number field wants a column of numbers). A column is used once. With no header, text fields take the text
 * columns in order, which is right for a pasted list of terms and definitions.
 */
export function guessMap(t: Table, fields: Field[]): Record<string, number> {
  const cols = columnsOf(t);
  const kinds = cols.map((c) => kindOf(t.rows.slice(0, 300).map((r) => r[c.i] ?? '')));
  const scores: { f: string; c: number; s: number }[] = [];
  fields.forEach((f, fi) => {
    const want = new Set([...words(f.label), ...f.hints.flatMap(words), ...words(f.id)]);
    const phrases = [f.label, ...f.hints].map((h) => h.toLowerCase().trim()).filter(Boolean);
    cols.forEach((c, ci) => {
      const k = kinds[ci];
      if (k.filled === 0) return;
      let s = 0;
      if (t.head) {
        const h = c.name.toLowerCase().trim();
        if (phrases.includes(h)) s += 6;
        else if (phrases.some((p) => p.length > 2 && (h.includes(p) || p.includes(h)))) s += 3;
        s += words(c.name).filter((w) => want.has(w)).length * 2;
      }
      if (f.type === 'number') s += k.num >= 0.8 ? 2 : -8;
      else if (f.type === 'date') s += k.date >= 0.8 ? 2 : -8;
      else s += k.num >= 0.9 || k.date >= 0.9 ? -1 : 0.5;
      if (!t.head) s += 0.3 - Math.abs(ci - fi) * 0.05;
      if (s > 0) scores.push({ f: f.id, c: c.i, s });
    });
  });
  scores.sort((a, b) => b.s - a.s);
  const map: Record<string, number> = {};
  const used = new Set<number>();
  for (const x of scores) {
    if (x.f in map || used.has(x.c)) continue;
    map[x.f] = x.c;
    used.add(x.c);
  }
  return map;
}

/**
 * Words brought in are words, whatever they look like (22 December 2026, Apple's "nothing comes in"): a mini app may put them
 * straight into its page, so a mark that would start a tag there is swapped for its look-alike. "<b>" arrives as "‹b›" and
 * reads the same; a sum ("x < 5") is left alone, because a browser takes a "<" with a space after it as a "<".
 */
export const plainText = (v: string): string => v.replace(/<([a-z/!?][^<>]*)>/gi, '‹$1›').replace(/<(?=[a-z/!?])/gi, '‹');

/** The rows, as the app asked for them: one object per row with each field cleaned to its type. */
export function applyMap(t: Table, fields: Field[], map: Record<string, number>): Record<string, string | number | null>[] {
  const how = fields.map((f) => {
    const col = map[f.id];
    const cells = col === undefined ? [] : t.rows.map((r) => r[col] ?? '');
    const filled = cells.filter(Boolean);
    return {
      f,
      col,
      comma: f.type === 'number' ? commaColumn(filled) : false,
      dayFirst: f.type === 'date' ? dayFirstColumn(filled) : true,
      withTime: f.type === 'date' && filled.some((c) => /\d{1,2}:\d{2}/.test(c)),
    };
  });
  const out: Record<string, string | number | null>[] = [];
  for (const r of t.rows.slice(0, MAX_ROWS)) {
    const o: Record<string, string | number | null> = {};
    let empty = true;
    for (const h of how) {
      const raw = h.col === undefined ? '' : (r[h.col] ?? '');
      const v = h.f.type === 'number' ? readNumber(raw, h.comma) : h.f.type === 'date' ? readDate(raw, h.dayFirst, h.withTime) : plainText(raw) || null;
      o[h.f.id] = v;
      if (v !== null && v !== '') empty = false;
    }
    if (empty) continue;
    if (how.some((h) => h.f.need && (o[h.f.id] === null || o[h.f.id] === ''))) continue;
    out.push(o);
  }
  return out;
}

/** Rows from a web page saved from a statement or report: the biggest table on it. */
export function readHtmlTable(html: string): string[][] {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  let best: HTMLTableElement | null = null;
  doc.querySelectorAll('table').forEach((t) => {
    if (!best || t.rows.length > best.rows.length) best = t;
  });
  if (!best) return [];
  const rows: string[][] = [];
  for (const tr of Array.from((best as HTMLTableElement).rows).slice(0, MAX_ROWS + 1)) rows.push(Array.from(tr.cells).map((c) => (c.textContent || '').replace(/\s+/g, ' ')));
  return tidy(rows);
}

/** Rows from JSON: a list of objects (their keys become the header) or a list of lists. */
export function readJsonRows(text: string): string[][] {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return [];
  }
  if (v && typeof v === 'object' && !Array.isArray(v)) v = Object.values(v as object).find(Array.isArray) ?? [];
  if (!Array.isArray(v) || !v.length) return [];
  const cell = (x: unknown) => (x === null || x === undefined ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x));
  if (Array.isArray(v[0])) return tidy((v as unknown[][]).map((r) => r.map(cell)));
  const keys = [...new Set((v as Record<string, unknown>[]).slice(0, 50).flatMap((o) => (o && typeof o === 'object' ? Object.keys(o) : [])))].slice(0, MAX_COLS);
  return tidy([keys, ...(v as Record<string, unknown>[]).map((o) => keys.map((k) => cell(o?.[k])))]);
}
