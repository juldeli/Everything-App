// An app from a description (22 December 2026; which way new apps are made is DESIGN in config.ts). The AI writes data (what is
// kept, how it adds up, which screens show it, how it looks: kit/plan/FORMAT.md), and code that is already inside
// Everything draws it: kit/plan/core.js and engine.js, on the design kit. This file is the door between the two. It trusts
// nothing: every name, number, colour, formula and drawing is read, checked and copied out afresh, so what reaches the
// page is only what is known here. A part that makes no sense is left out and said so in `notes`; a description that
// would not make a whole app is refused with a reason that can be sent straight back to the AI.
//
// Before any of that it is read by kit/plan/closed.js (22 December 2026, row 7.7 of tests/launch.md): in the App Store version a
// description is only settings for parts that are here already. One that repeats something, feeds one calculation into another, says "if
// this, do that", changes what is saved or carries words to be run is refused as a whole. What the rest of this file reads are the words
// closed.js writes for the engine, and never the description's own.
import { closed } from '../../kit/plan/closed.js';
import { PlanCore as C, type Field, type Kind, type PlanData, type Scope } from '../../kit/plan/core.js';
import core from '../../kit/plan/core.js?raw';
import engine from '../../kit/plan/engine.js?raw';
import css from '../../kit/plan/plan.css?raw';
import dcss from '../../kit/plan/designs.css?raw';
import sceneJs from '../../kit/plan/scene/scene.js?raw';
import sceneCss from '../../kit/plan/scene/scene.css?raw';
import { NATIVE, TESTER, STORE } from '../config';
import { type Design, fill, isDesign, rampsOf } from './designs';
import { fontById, type AppFont } from './fonts';
import { contrast, readable } from './make';

type Json = Record<string, unknown>;
type Block = Json & { kind: string };
export type PlanMade =
  /** json: the description as the AI wrote it, on one line, which is what is kept and sent; plan: what was read out of it. */
  | { ok: true; html: string; font: AppFont | null; notes: string[]; plan: PlanData; json: string }
  | { ok: false; why: string; notes: string[] };

/** The words a description may use for the kit's drawings (the same names as in kit/v1/kit.js; tests/plan.py checks). */
export const PLAN_ICONS =
  'settings add lock close back forward down home calendar chart done delete edit search bell profile more share star starfill speaker shuffle undo cards learn test match flame import play timer check x list book sliders copy clock drop leaf moon sun dumbbell heart walk nosmoke glass phone target bed pill pen camera barcode scan mic scale fork minus bolt chat barbell kettlebell machine pulley person trophy medal repeat pause history people game tv music briefcase cloud snow cup luggage cart umbrella tree fir wallet receipt car gift shirt swap flag'.split(
    ' ',
  );
/** Fonts a description may ask for: free ones served by the app. None of them is on the list of fonts that look AI-made. */
export const PLAN_FONTS = ['system', 'onest', 'plex', 'archivo', 'familjen', 'newsreader', 'sourceserif', 'ebgaramond', 'youngserif', 'plexmono', 'commit', 'nunito', 'fredoka'];
const LOOK: Record<string, string[]> = {
  frame: ['page', 'band', 'sheet', 'scene', 'dock', 'label', 'ledger', 'index', 'board'],
  nav: ['tabs', 'float', 'top', 'icons', 'links', 'none'],
  rows: ['lines', 'cards', 'group', 'tiles', 'index', 'table'],
  heads: ['big', 'small', 'rule'],
  charts: ['soft', 'square', 'thin', 'sharp'],
  corners: ['soft', 'round', 'sharp', 'cut'],
  edge: ['flat', 'scallop', 'zigzag', 'wave'],
  pattern: ['none', 'gingham', 'stripe', 'grid', 'rules'],
  align: ['left', 'middle'],
  weight: ['bold', 'heavy', 'regular', 'light'],
  density: ['regular', 'airy', 'compact'],
};

const ID = /^[a-zA-Z][a-zA-Z0-9_]{0,23}$/;
const BARRED = new Set(['constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', 'toLocaleString', '__proto__', ...C.RESERVED]);
const goodId = (id: string): boolean => ID.test(id) && !BARRED.has(id);
const isObj = C.isObj as (v: unknown) => v is Json;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const bad = (why: string): never => C.bad(why);
const said = (e: unknown): string => (e instanceof C.Bad ? e.message : 'it could not be read');

/**
 * JSON as an AI writes it, made JSON (22 December 2026), so that the one try at putting a description right is kept for real faults: a comma
 * too many, a line break inside words, a comment, words after the end, and one or two brackets forgotten at the end. Words are never
 * touched. Something cut off half way is given back as it is: closing it would open an app with half of it gone, and nobody told.
 */
export function mendJson(text: string): string {
  const s = text.slice(Math.max(0, text.indexOf('{')));
  const open: string[] = [];
  let out = '';
  let comma = -1; // where the last comma stands, while nothing but spaces has come after it
  const add = (t: string): void => {
    if (t === ',') comma = out.length;
    else if (t.trim()) comma = -1;
    out += t;
  };
  const dropComma = (): void => {
    if (comma >= 0) out = out.slice(0, comma);
    comma = -1;
  };
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i];
    if (c === '"') {
      let j = i + 1;
      while (j < s.length && s[j] !== '"') j += s[j] === '\\' ? 2 : 1;
      // eslint-disable-next-line no-control-regex
      add(s.slice(i, j + 1).replace(/[\u0000-\u001f]+/g, ' '));
      i = j;
    } else if (c === '/' && s[i + 1] === '*') i = s.indexOf('*/', i) < 0 ? s.length : s.indexOf('*/', i) + 1;
    else if (c === '/' && s[i + 1] === '/') i = s.indexOf('\n', i) < 0 ? s.length : s.indexOf('\n', i);
    else if (c === '{' || c === '[') {
      open.push(c === '{' ? '}' : ']');
      add(c);
    } else if (c === '}' || c === ']') {
      dropComma();
      if (open.pop() !== c) return text; // the brackets do not match: no guess is safe
      add(c);
      if (!open.length) return out;
    } else add(c);
  }
  dropComma();
  return open.length <= 2 && /[}\]"]\s*$/.test(out) ? out + open.reverse().join('') : text;
}

/** What the AI sent, as data: its words before and after the braces are ignored, and nothing in it is ever run. */
function readJson(src: unknown): Json {
  if (isObj(src)) return src;
  if (typeof src !== 'string') bad('there is no description');
  // Our server can put a note in front of it (<!--say {...}-->, lib/pass.ts), with braces of its own.
  const s = (src as string).replace(/^\s*(?:<!--[\s\S]*?-->\s*)+/, '');
  if (s.length > 80000) bad('the description is far too long');
  const a = s.indexOf('{');
  const b = s.lastIndexOf('}');
  if (a < 0 || b <= a) bad('the description is not JSON');
  let v: unknown = null;
  try {
    v = JSON.parse(s.slice(a, b + 1));
  } catch (e) {
    try {
      v = JSON.parse(mendJson(s.slice(a)));
    } catch {
      bad('the description is not JSON (' + String((e as Error).message || e).slice(0, 90) + ')');
    }
  }
  return isObj(v) ? v : bad('the description is not JSON');
}

/* ------------------------------------------------------------------ colours */
const HEX = /^#[0-9a-f]{6}$/i;
const hex = (v: unknown): string => {
  const s = typeof v === 'string' ? v.trim().toLowerCase() : '';
  return HEX.test(s) ? s : /^#[0-9a-f]{3}$/.test(s) ? '#' + s.slice(1).replace(/./g, (c) => c + c) : '';
};
const mix = (a: string, b: string, t: number): string =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const reads = (from: string, to: string, on: string[], min: number): string => {
  let x = from;
  for (let t = 0; t <= 1.001; t += 0.05) {
    x = mix(from, to, Math.min(1, t));
    if (on.every((b) => contrast(x, b) >= min)) return x;
  }
  return x;
};
/** Every colour a surface needs, worked out from a few: quieter words, lines, fills, and an accent that reads on it. */
function tones(page: string, ink0: string, accent0: string, card0: string, min = 7): Record<string, string> {
  const ink = contrast(ink0, page) >= min ? ink0 : reads(ink0, contrast(page, '#000000') >= contrast(page, '#ffffff') ? '#000000' : '#ffffff', [page], min);
  const light = contrast(ink, '#ffffff') > contrast(ink, '#000000'); // dark words: a light surface
  const surface = card0 || (light ? mix(page, '#ffffff', 0.72) : mix(page, '#ffffff', 0.075));
  const fill = mix(page, ink, light ? 0.075 : 0.11);
  const fill2 = mix(page, ink, light ? 0.145 : 0.19);
  const accent = readable(accent0, page, 3.1);
  const dark = mix(accent, '#000000', 0.86);
  const paper = contrast('#ffffff', accent) >= 4.55 ? '#ffffff' : contrast(dark, accent) >= 4.55 ? dark : contrast('#ffffff', accent) > contrast(dark, accent) ? '#ffffff' : dark;
  const acc = contrast(paper, accent) >= 4.55 ? accent : reads(accent, paper === '#ffffff' ? '#000000' : '#ffffff', [paper], 4.6);
  const on = [page, surface, fill];
  const tone = (c: string) => readable(c, page, 3.2);
  const [good, warn, wrong] = [tone(light ? '#23864a' : '#5fc48a'), tone(light ? '#b8680a' : '#e8a94f'), tone(light ? '#c4362c' : '#f0776a')];
  return {
    bg: page,
    surface,
    surface2: light ? mix(surface, '#ffffff', 0.5) : surface,
    ink,
    ink2: reads(mix(ink, page, 0.4), ink, on, 4.7),
    ink3: reads(mix(ink, page, 0.46), ink, on, 4.6),
    line: mix(page, ink, light ? 0.16 : 0.2),
    fill,
    fill2,
    accent: acc,
    'accent-ink': paper,
    'accent-soft': mix(page, acc, light ? 0.16 : 0.26),
    at: reads(acc, ink, on, 4.7),
    good,
    warn,
    bad: wrong,
    'good-soft': mix(page, good, 0.18),
    'warn-soft': mix(page, warn, 0.18),
    'bad-soft': mix(page, wrong, 0.18),
  };
}

/* ------------------------------------------------------------------ the checker */
class Reader {
  P: PlanData = { name: '', short: '', idea: '', look: {}, colors: {}, art: {}, set: [], setMap: {}, ask: null, keep: {}, lists: {}, nums: {}, screens: [], cheer: '', foot: '' };
  notes: string[] = [];
  /** What makes it no app, each in a line. The reading goes on after one: a description may go back to the AI once, so it has to be told
   *  everything it got wrong, and not the first of it alone (22 December 2026). */
  faults: string[] = [];
  /** The names that could not be read. Whatever is wrong with a sum that uses one follows from that, and is not a fault of its own. */
  private lame = new Set<string>();
  total = 0;
  lost = 0;
  fault(s: string): void {
    if (!this.faults.includes(s)) this.faults.push(s);
  }
  /** Reads one thing. When it cannot be read, that is noted with the name it would have had, and the reading goes on. */
  each(name: string, fn: () => void): void {
    try {
      fn();
    } catch (e) {
      this.fault(said(e));
      if (name) this.lame.add(name);
    }
  }
  /** The same, with what it is about said in front of what is wrong with it. */
  named(what: string, fn: () => void): void {
    try {
      fn();
    } catch (e) {
      bad(what + ': ' + said(e));
    }
  }
  /** Whether words or a formula use a name that could not be read. */
  hangs(...src: unknown[]): boolean {
    return src.some((x) => typeof x === 'string' && [...this.lame].some((n) => x.split(/[^A-Za-z0-9_]+/).includes(n)));
  }
  note(s: string): void {
    if (this.notes.length < 60) this.notes.push(s.slice(0, 220));
  }

  /* ---------- words, formulas, names */
  words(v: unknown, max: number): string {
    return C.tidy(v, max);
  }
  /** Words with formulas in them, every formula checked against what is there to be used. */
  tpl(v: unknown, sc: Scope, max = 220): string {
    const s = C.tidy(typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '', max + 160);
    if (!s) bad('there are no words');
    const r = C.readTpl(s);
    if (r.e) bad(r.e);
    let said1 = 0;
    r.parts.forEach((p) => {
      if (typeof p === 'string') said1 += p.length;
      else if (C.kindOf(p[0], this.P, sc, []).t === 'days') bad('days( ) cannot be written out; count or sum it');
    });
    if (said1 > max) bad('there are too many words in "' + s.slice(0, 40) + '"');
    return s;
  }
  fx(v: unknown, sc: Scope, want: 'num' | 'list' | 'any' = 'any'): string {
    if (typeof v === 'boolean') return v ? 'yes' : 'no';
    if (typeof v === 'number') {
      if (!isFinite(v)) bad('a number is not a number');
      return String(v);
    }
    if (typeof v !== 'string') bad('a formula must be words');
    let s = (v as string).trim();
    if (/^\{[^{}]*\}$/.test(s)) s = s.slice(1, -1).trim(); // written the way it is inside words: the braces are not needed
    const t = C.treeOf(s);
    if (t.e) bad(t.e);
    const k = C.kindOf(t.a, this.P, sc, []);
    if (want === 'list' && k.t !== 'list') bad('"' + s.slice(0, 60) + '" is not a list');
    if (want === 'num' && !/^(num|yes|any|none)$/.test(k.t)) bad('"' + s.slice(0, 60) + '" is not a number');
    return s;
  }
  listOf(v: unknown, sc: Scope): { s: string; c: string } {
    const s = this.fx(v, sc, 'list');
    const k = C.kindOf(C.treeOf(s).a, this.P, sc, []);
    return { s, c: k.c || '' };
  }
  /** One thing about a block that it can do without: left out, and said, when it makes no sense. */
  maybe<T>(where: string, v: unknown, fn: () => T): T | undefined {
    if (v === undefined || v === null || v === '') return undefined;
    try {
      return fn();
    } catch (e) {
      this.note(where + ': ' + said(e));
      return undefined;
    }
  }

  /* ---------- what is kept, the built-in lists, settings and sums */
  fields(src: unknown, where: string, max: number): Field[] {
    const out: Field[] = [];
    if (!isObj(src)) return out;
    for (const id of Object.keys(src).slice(0, max))
      this.each(id, () => {
        if (!goodId(id)) bad('"' + id.slice(0, 24) + '" cannot be the name of a field in ' + where + (BARRED.has(id) ? ' (formulas already use it)' : ''));
        const f = C.readField(id, src[id]);
        out.push(f);
        if (f.opts?.length === 1 && !f.more && /,/.test(f.opts[0])) this.note(where + '.' + id + ': "' + f.opts[0].slice(0, 40) + '" is one long answer; answers have | between them');
      });
    return out;
  }
  data(d: Json): void {
    const { P } = this;
    const names = new Set<string>();
    const claim = (id: string, what: string) => {
      if (!goodId(id)) bad('"' + id.slice(0, 24) + '" cannot be the name of ' + what + (BARRED.has(id) ? ' (formulas already use it)' : ''));
      if (names.has(id)) bad('two things are called "' + id + '"');
      names.add(id);
    };
    const lists = isObj(d.lists) ? d.lists : {};
    let rows = 0;
    Object.keys(lists)
      .slice(0, 8)
      .forEach((id) => this.each(id, () => {
        claim(id, 'a list');
        const src = isObj(lists[id]) ? (lists[id] as Json) : { rows: lists[id] };
        const cols = list(src.cols)
          .flatMap((x) => (typeof x === 'string' ? x.split(/[\s,|]+/) : []))
          .filter(Boolean)
          .slice(0, 8);
        if (!cols.length) cols.push('name');
        cols.forEach((x) => {
          if (!goodId(x) || x === 'group' || x === 'star') bad('"' + x.slice(0, 24) + '" cannot be a column of ' + id);
        });
        if (new Set(cols).size !== cols.length) bad('two columns of ' + id + ' have one name');
        const groups: [string, unknown][] = isObj(src.rows) ? Object.entries(src.rows) : [['', src.rows]];
        const seen = new Set<string>();
        const cells: string[][] = [];
        const out: Json[] = [];
        groups.slice(0, 40).forEach(([g, v]) => {
          const lines = typeof v === 'string' ? v.split(cols.length > 1 ? /\n/ : /\s*[,;\n]\s*/) : list(v);
          lines.forEach((line) => {
            if (typeof line !== 'string' || rows >= 1400 || out.length >= 500) return;
            const parts = (cols.length > 1 ? line.split('|') : [line]).map((x) => C.tidy(x, 700));
            const star = /!$/.test(parts[0] || '');
            if (star) parts[0] = parts[0].slice(0, -1).trim();
            const key = (parts[0] || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
            if (!key || seen.has(key)) return;
            seen.add(key);
            rows++;
            cells.push(parts);
            const r: Json = { id: id + ':' + key, group: C.tidy(g, 40), star };
            cols.forEach((c, i) => (r[c] = parts[i] || ''));
            out.push(r);
          });
        });
        if (!out.length) bad('the list "' + id + '" is empty');
        // a column of nothing but numbers is a column of numbers, so it can be added up
        cols.forEach((c, i) => {
          if (i && cells.every((x) => !x[i] || /^-?\d+(\.\d+)?$/.test(x[i]))) out.forEach((r) => (r[c] = r[c] === '' ? null : Number(r[c])));
        });
        P.lists[id] = { cols, rows: out as PlanData['lists'][string]['rows'], one: C.tidy(src.one, 24) };
      }));

    const keep = isObj(d.keep) ? d.keep : {};
    const all = Object.keys(keep).slice(0, 9);
    if (!all.length) bad('nothing is kept: "keep" is empty');
    all.forEach((id) => this.each(id, () => {
      claim(id, 'something kept');
      const src = isObj(keep[id]) ? (keep[id] as Json) : {};
      const had = this.faults.length;
      const fields = this.fields(isObj(src.has) ? src.has : src.fields, id, 18);
      if (!fields.some((f) => f.k !== 'calc') && this.faults.length === had) bad('"' + id + '" keeps nothing: "has" is empty');
      const map: Record<string, Field> = {};
      fields.forEach((f) => (map[f.id] = f));
      if (fields.filter((f) => f.k === 'start').length > 1 || fields.filter((f) => f.k === 'stop').length > 1) bad('"' + id + '" has two starts or two stops');
      if (fields.some((f) => f.k === 'stop') && !fields.some((f) => f.k === 'start')) bad('"' + id + '" has a stop and no start');
      const one = C.tidy(src.one, 24).toLowerCase() || id.replace(/s$/, '').toLowerCase();
      P.keep[id] = { one, many: C.tidy(src.many, 28).toLowerCase() || (id.toLowerCase() !== one ? C.spaced(id).toLowerCase() : C.manyOf(one)), name: null, day: null, ahead: src.ahead === true, icon: this.icon(src.icon), fields, map };
    }));
    const ids = all.filter((id) => C.own(P.keep, id)); // those that could be read

    const set = isObj(d.set) ? d.set : {};
    P.set = this.fields(set, 'the settings', 16).filter((f) => {
      const had = this.faults.length;
      this.each(f.id, () => {
        claim(f.id, 'a setting');
        if (!/^(pick|picks|num|money|mins|yes|date|time|text|rate)$/.test(f.k)) bad('the setting "' + f.id + '" is a ' + f.k + ', which a setting cannot be');
      });
      return this.faults.length === had;
    });
    P.set.forEach((f) => {
      f.usual = this.usual(f);
      P.setMap[f.id] = f;
    });

    const nums = isObj(d.nums) ? d.nums : {};
    Object.keys(nums)
      .slice(0, 80)
      .forEach((id) => this.each(id, () => {
        claim(id, 'a sum');
        const s = typeof nums[id] === 'number' ? String(nums[id]) : nums[id];
        if (typeof s !== 'string' || !s.trim()) bad('the sum "' + id + '" says nothing');
        P.nums[id] = (s as string).trim().replace(/^=\s*/, '');
      }));

    // now that every name is known: what points at what, and that each sum can be worked out somewhere
    ids.forEach((id) => {
      const K = P.keep[id];
      const src = (isObj(keep[id]) ? keep[id] : {}) as Json;
      K.fields.forEach((f) => {
        if (this.hangs(f.to, f.from, f.when, f.f, f.is)) return;
        this.each(f.id, () => {
          if (f.k === 'calc') return void this.named('"' + f.id + '" in ' + id, () => C.fieldKind(f, P, id, []));
          if ((f.k === 'of' || f.k === 'many') && !C.own(P.keep, f.to || '') && !C.own(P.lists, f.to || '')) bad('"' + f.id + '" in ' + id + ' is one of "' + f.to + '", and there is no such thing');
          if (f.from && !C.own(P.lists, f.from)) bad('"' + f.id + '" in ' + id + ' picks from "' + f.from + '", and there is no such list');
          if (f.when) this.named('"' + f.id + '" in ' + id, () => C.kindOf(C.treeOf(f.when as string).a, P, { c: id, up: null }, []));
          if (f.is && /^= ?/.test(f.is)) {
            const t = C.treeOf(f.is.replace(/^= ?/, ''));
            if (t.e) bad(t.e);
            C.kindOf(t.a, P, { c: null, up: null }, []);
          }
          if (f.k === 'pick' && f.is && f.opts && !/^(last|=)/.test(f.is) && !f.opts.includes(f.is) && !f.more) {
            this.note(id + '.' + f.id + ': "' + f.is.slice(0, 20) + '" is not one of its answers');
            delete f.is;
          }
        });
      });
      const has = (v: unknown): v is string => typeof v === 'string' && C.own(K.map, v);
      const link = K.fields.find((f) => f.k === 'of');
      const text = K.fields.find((f) => f.k === 'text' && !f.opt);
      K.name = has(src.name) ? src.name : text ? text.id : link ? null : K.fields.find((f) => f.k === 'text' || f.k === 'pick')?.id || null;
      const days = K.fields.filter((f) => /^(at|date|start|stop)$/.test(f.k));
      K.day = has(src.day) && /^(at|date|start|stop|calc)$/.test(K.map[src.day].k) ? src.day : (days.find((f) => f.k === 'start') || days.find((f) => f.k === 'at') || days.find((f) => !f.opt) || null)?.id || null;
      if (src.day === false || src.day === 'none') K.day = null;
      K.from = typeof src.from === 'string' && C.own(P.lists, src.from) ? src.from : undefined;
      K.import = this.words(src.import, 90) || undefined;
    });
    const wrong = new Map<string, string>(); // each sum that cannot be worked out anywhere, and why
    Object.keys(P.nums).forEach((id) => {
      let why = '';
      if (/(?:^|[^\w'-])20\d\d-\d\d-\d\d(?!')/.test(P.nums[id])) this.note('the sum "' + id + '" has a date written in it, which is read as one number less another: make it a setting of the kind date');
      for (const c of [null, ...ids, ...Object.keys(P.lists)]) {
        try {
          const t = C.treeOf(P.nums[id]);
          if (t.e) bad(t.e);
          C.kindOf(t.a, P, { c, up: null }, []);
          return;
        } catch (e) {
          why = why || said(e);
        }
      }
      wrong.set(id, why);
    });
    // A sum that only uses another one that is wrong is right again once that is: only the ones it starts with are said.
    const starts = [...wrong].filter(([id]) => !P.nums[id].split(/[^A-Za-z0-9_]+/).some((w) => w !== id && wrong.has(w)));
    (starts.length ? starts : [...wrong]).forEach(([id, why]) => this.hangs(P.nums[id]) || this.fault('the sum "' + id + '" cannot be worked out: ' + why));
    wrong.forEach((_why, id) => this.lame.add(id));

    // how each thing reads in a list, and its own page (read later, once every block can be checked)
    [...ids.map((id) => [id, P.keep[id], keep[id]] as const), ...Object.keys(P.lists).map((id) => [id, P.lists[id], lists[id]] as const)].forEach(([id, K, raw]) => {
      const src = (isObj(raw) ? raw : {}) as Json;
      const sc: Scope = { c: id, up: null };
      K.row = this.row(src.row, sc, id);
      K.mark = this.mark(src.mark, sc, id);
      K.under = this.maybe(id + '.under', src.under, () => this.tpl(src.under, sc, 120));
    });
    [...ids.map((id) => [id, P.keep[id], keep[id]] as const), ...Object.keys(P.lists).map((id) => [id, P.lists[id], lists[id]] as const)].forEach(([id, K, raw]) => {
      const src = (isObj(raw) ? raw : {}) as Json;
      if (src.page) K.page = this.blocks(src.page, { c: id, up: null }, id + ' page', 10);
      if (K.page && !K.page.length) delete K.page;
    });
  }
  /** A setting's usual answer, in the shape it is saved in. */
  usual(f: Field): unknown {
    const v = f.is;
    if (v === undefined) return f.k === 'pick' ? null : f.k === 'yes' ? false : null;
    delete f.is;
    if (f.k === 'yes') return /^(yes|on|true)$/i.test(v);
    if (f.k === 'pick') return f.opts?.includes(v) ? v : null;
    if (f.k === 'picks') return v.split(/\s*,\s*/).filter((x) => f.opts?.includes(x));
    if (f.k === 'date') return C.isDay(v) ? v : null;
    if (f.k === 'time') {
      const m = /^(\d{1,2}):(\d\d)$/.exec(v);
      return m ? Math.min(1439, +m[1] * 60 + +m[2]) : null;
    }
    if (f.k === 'text') return this.words(v, 60);
    const n = parseFloat(v.replace(/[^\d.-]/g, ''));
    return isFinite(n) ? n : null;
  }
  icon(v: unknown): string {
    return typeof v === 'string' && PLAN_ICONS.includes(v) ? v : '';
  }
  row(v: unknown, sc: Scope, where: string): string[] | undefined {
    const l = list(v).slice(0, 3);
    if (!l.length) return undefined;
    const out = l.map((x, i) => (x ? this.maybe(where + ' row', x, () => this.tpl(x, sc, 90)) || '' : i ? '' : ''));
    return out[0] ? out : undefined;
  }
  mark(v: unknown, sc: Scope, where: string): string | undefined {
    return this.maybe(where + ' mark', v, () => {
      const m = /^([a-z]+)(?:\s+([\s\S]+))?$/.exec(typeof v === 'string' ? v.trim() : '') || [];
      const [, k, a] = m;
      if (k === 'letter' || k === 'none') return k;
      if (k === 'icon') return this.icon(a) ? 'icon ' + a : bad('"' + String(a).slice(0, 20) + '" is not an icon');
      if (k === 'dot' || k === 'number' || k === 'ring') return k + ' ' + this.fx(a, sc);
      if (k === 'photo') return C.fieldOf(this.P, sc.c || '', a || '')?.k === 'photo' ? 'photo ' + a : bad('"' + a + '" is not a photo');
      return bad('"' + String(v).slice(0, 24) + '" is not a mark (letter, dot, icon, number, ring, photo)');
    });
  }

  /* ---------- buttons, and what they do */
  given(c: string, w: unknown, sc: Scope): Json | undefined {
    if (!isObj(w)) return undefined;
    const out: Json = {};
    for (const id of Object.keys(w).slice(0, 12)) {
      const f = C.own(this.P.keep, c) && C.own(this.P.keep[c].map, id) ? this.P.keep[c].map[id] : null;
      if (!f || f.k === 'calc') bad('a ' + c + ' has no "' + id + '" to fill in');
      const v = w[id];
      if (typeof v === 'string' && /^=/.test(v)) out[id] = '=' + this.fx(v.slice(1), sc);
      else if (typeof v === 'number' || typeof v === 'boolean') out[id] = v;
      else if (typeof v === 'string') out[id] = this.words(v, 120);
    }
    return out;
  }
  kept(v: unknown): string {
    return typeof v === 'string' && C.own(this.P.keep, v) ? v : bad('nothing kept is called "' + String(v).slice(0, 24) + '"');
  }
  act(v: unknown, sc: Scope, deep = 0): Json {
    if (!isObj(v) || deep > 2) bad('a button does nothing');
    const a = v as Json;
    const { P } = this;
    const out: Json = {};
    const w = 'a button';
    const does = ['log', 'add', 'start', 'stop', 'edit', 'go', 'import', 'gather', 'calm', 'timer', 'set', 'show'].find((k) => a[k] !== undefined);
    if (!does) bad('a button does nothing it can do (log, add, start, stop, edit, go, import, gather, calm, timer, set, show)');
    const k = does as string;
    if (k === 'log' || k === 'add' || k === 'start' || k === 'stop' || k === 'import') {
      const c = this.kept(a[k]);
      out[k] = c;
      if ((k === 'start' || k === 'stop') && !P.keep[c].fields.some((f) => f.k === 'stop')) bad(c + ' has no start and stop');
      if (a.with !== undefined) out.with = this.given(c, a.with, sc);
      if (a.ask === false) out.ask = false;
    } else if (k === 'edit') {
      const s = this.fx(a.edit, sc);
      const kind = C.kindOf(C.treeOf(s).a, P, sc, []);
      if (kind.t !== 'thing' || !C.own(P.keep, kind.c || '')) bad('"' + s.slice(0, 40) + '" is not something kept, so it cannot be changed');
      out.edit = s;
      if (a.with !== undefined) out.with = this.given(kind.c as string, a.with, sc);
      if (a.ask === true) out.ask = true;
    } else if (k === 'go') {
      out.go = this.words(a.go, 24); // checked once every screen is known
    } else if (k === 'show') {
      out.show = true;
    } else if (k === 'timer' || k === 'calm') {
      out[k] = this.fx(a[k], sc, 'num');
      out.title = this.words(a.title, 30);
      if (k === 'calm') {
        out.lines = list(a.lines).slice(0, 8).map((x) => this.words(x, 120)).filter(Boolean);
        if (a.why !== undefined) out.why = this.maybe(w, a.why, () => this.kept(a.why));
        if (a.done) out.done = this.maybe(w, a.done, () => this.act(a.done, sc, deep + 1));
        if (a.else) out.else = this.maybe(w, a.else, () => this.act(a.else, sc, deep + 1));
      } else if (a.then) out.then = this.maybe(w, a.then, () => this.act(a.then, sc, deep + 1));
    } else if (k === 'set') {
      if (!isObj(a.set)) bad('"set" does not say which setting');
      const o: Json = {};
      for (const id of Object.keys(a.set as Json).slice(0, 6)) {
        if (!C.own(P.setMap, id)) bad('there is no setting called "' + id.slice(0, 24) + '"');
        const x = (a.set as Json)[id];
        o[id] = typeof x === 'string' && x[0] === '=' ? '=' + this.fx(x.slice(1), sc) : typeof x === 'string' ? this.words(x, 60) : typeof x === 'number' || typeof x === 'boolean' ? x : null;
      }
      out.set = o;
    } else {
      const g = (isObj(a.gather) ? a.gather : {}) as Json;
      const from = this.listOf(g.from, sc);
      const of = g.of === undefined ? '' : this.fx(g.of, { c: from.c, up: null });
      const src = of ? C.kindOf(C.treeOf(of).a, P, { c: from.c, up: null }, []).c || '' : from.c;
      const to = this.kept(g.to);
      if (!P.keep[to].name) bad(to + ' has no name to put the lines in');
      out.gather = { from: from.s, of, lines: this.fx(g.lines, { c: src, up: null }), to, by: typeof g.by === 'string' && C.own(P.keep[to].map, g.by) ? g.by : undefined, done: typeof g.done === 'string' && C.own(P.keep[to].map, g.done) ? g.done : undefined, none: this.words(g.none, 60) || undefined };
    }
    out.label = this.maybe(w, a.label, () => this.tpl(a.label, sc, 40));
    out.hint = this.maybe(w, a.hint, () => this.tpl(a.hint, sc, 60));
    out.toast = this.maybe(w, a.toast, () => this.tpl(a.toast, sc, 60));
    out.after = this.words(a.after, 40) || undefined;
    out.none = this.words(a.none, 60) || undefined;
    out.icon = this.icon(a.icon) || undefined;
    if (a.if !== undefined) out.if = this.fx(a.if, sc);
    if (a.hot !== undefined) out.hot = this.maybe(w, a.hot, () => this.fx(a.hot, sc));
    return out;
  }

  /* ---------- blocks: each kind says what it needs, and copies out only that */
  blocks(v: unknown, sc: Scope, where: string, max: number): Block[] {
    const out: Block[] = [];
    if (list(v).length > max) this.note(where + ': only the first ' + max + ' blocks are used');
    list(v)
      .slice(0, max)
      .forEach((b, i) => {
        this.total++;
        try {
          out.push(this.block(b, sc, where));
        } catch (e) {
          this.lost++;
          const k = isObj(b) ? Object.keys(b)[0] : typeof b;
          this.note(where + ', block ' + (i + 1) + ' (' + String(k).slice(0, 20) + ') was left out: ' + said(e));
        }
      });
    return out;
  }
  block(v: unknown, sc: Scope, where: string): Block {
    if (!isObj(v)) bad('it is not a block');
    const b = v as Json;
    const kind = Object.keys(b).find((k) => C.own(BLOCK, k)) || '';
    if (!kind) bad('it starts with nothing known ("' + Object.keys(b).slice(0, 3).join('", "').slice(0, 60) + '")');
    const o: Block = { kind };
    const w = where + ' ' + kind;
    BLOCK[kind](this, b, o, sc, w);
    if (b.if !== undefined) o.if = this.fx(b.if, sc);
    o.title = this.maybe(w, b.title, () => this.tpl(b.title, sc, 60));
    if (kind !== 'big' && kind !== 'ring' && kind !== 'marks' && kind !== 'meter') o.right = this.maybe(w, b.right, () => this.tpl(b.right, sc, 40));
    if (b.more !== undefined) o.more = this.words(b.more, 24);
    o.moreword = this.words(b.moreword, 24) || undefined;
    if (b.wide === true) o.wide = true;
    for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];
    return o;
  }

  /* ---------- drawings */
  art(d: unknown): void {
    if (!isObj(d)) return;
    Object.keys(d)
      .slice(0, 8)
      .forEach((id) => {
        const a = isObj(d[id]) ? (d[id] as Json) : {};
        if (!/^[a-z][a-z0-9]{0,15}$/i.test(id)) return this.note('a drawing has no proper name');
        const m = String(a.view ?? '').match(/\d+(\.\d+)?/g)?.map(Number) || [];
        const [w, h] = m.length === 4 ? [m[2], m[3]] : m;
        if (!(w >= 20 && w <= 2000 && h >= 20 && h <= 2000)) return this.note('the drawing "' + id + '" has no size ("view": "390 260")');
        const shapes: unknown[] = [];
        const clips = new Set<string>();
        list(a.draw)
          .slice(0, 90)
          .forEach((s, i) => {
            const got = this.maybe('drawing ' + id + ', shape ' + (i + 1), s, () => {
              const q = C.readShape(s);
              const nums = [...q.n, q.r, q.size, q.a.op, q.a.lit, q.a.show, q.a.sw, ...(q.a.move || []), ...(q.a.turn || []), ...(q.a.grow || [])];
              nums.forEach((x) => {
                if (x && typeof x === 'object') C.kindOf(C.treeOf(x.f).a, this.P, { c: null, up: null }, []);
              });
              if (q.words) this.tpl(q.words, { c: null, up: null }, 60);
              if (q.a.clip && !clips.has(q.a.clip)) bad('it is drawn inside "' + q.a.clip + '", which is not there yet');
              if (q.clip && q.name) clips.add(q.name);
              return q;
            });
            if (got) shapes.push(got);
          });
        if (!shapes.some((s) => !(s as { clip?: boolean }).clip)) return this.note('the drawing "' + id + '" has nothing in it');
        this.P.art[id] = { w, h, at: ['behind', 'top', 'right', 'under', 'centre'].includes(String(a.at)) ? String(a.at) : '', shapes };
      });
  }

  /* ---------- the look, the screens, and the rest */
  look(d: unknown): void {
    const s = isObj(d) ? d : {};
    const L: Json = {};
    for (const k in LOOK) L[k] = LOOK[k].includes(String(s[k])) ? s[k] : LOOK[k][0];
    L.font = PLAN_FONTS.includes(String(s.font)) ? s.font : 'system';
    L.mood = s.mood === 'dark' || s.mood === 'light' ? s.mood : '';
    for (const k of ['seed', 'page', 'card', 'ink', 'second', 'band', 'bandink']) L[k] = hex(s[k]);
    this.P.look = L;
    const col = isObj(s.colors) ? s.colors : {};
    Object.keys(col)
      .slice(0, 40)
      .forEach((k) => {
        const h = hex(col[k]);
        const w = this.words(k, 40).toLowerCase();
        if (h && w && !BARRED.has(w)) this.P.colors[w] = h;
      });
  }
  screens(d: unknown): void {
    const { P } = this;
    const src = list(d).filter(isObj).slice(0, 8);
    if (!src.length) bad('there are no screens');
    const sc: Scope = { c: null, up: null };
    const ids = new Set<string>();
    src.forEach((s, i) => {
      const id = typeof s.id === 'string' && /^[a-z][a-z0-9]{0,15}$/i.test(s.id) && s.id !== 'set' && !ids.has(s.id) ? s.id : 'screen' + (i + 1);
      ids.add(id);
      const where = 'screen ' + id;
      const lead = this.blocks(s.lead, sc, where, 6);
      if (i === 0 && list(s.lead).length && !lead.length) bad('the first screen lost everything at its top: ' + (this.notes[this.notes.length - 1] || ''));
      const blocks = this.blocks(s.blocks, sc, where, 14);
      const dock = this.blocks(s.dock, sc, where + ' dock', 4);
      if (!lead.length && !blocks.length) {
        if (i === 0) bad('the first screen is empty');
        return this.note(where + ' was left out: there is nothing on it');
      }
      const add = this.maybe(where + ' add', s.add, () => this.act(s.add, sc));
      P.screens.push({
        id,
        title: this.maybe(where, s.title, () => this.tpl(s.title, sc, 40)) || '',
        tab: this.words(s.tab, 14) || undefined,
        under: this.maybe(where, s.under, () => this.tpl(s.under, sc, 80)),
        icon: this.icon(s.icon) || 'list',
        art: typeof s.art === 'string' && C.own(P.art, s.art) ? s.art : undefined,
        frame: LOOK.frame.includes(String(s.frame)) ? String(s.frame) : undefined,
        off: s.off === true || undefined,
        lead,
        blocks,
        dock: dock.length ? dock : undefined,
        add,
      });
    });
    // a way to a screen that is not there is taken off, wherever it was
    const real = new Set(P.screens.map((s) => s.id));
    const walk = (x: unknown): void => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (!isObj(x)) return;
      for (const k of Object.keys(x)) {
        const v = x[k];
        if ((k === 'more' || k === 'go') && typeof v === 'string' && v !== 'set' && !real.has(v)) {
          this.note('there is no screen called "' + v + '"');
          if (k === 'more') delete x[k];
          else x.go = P.screens[0].id;
        } else if (k === 'links' && Array.isArray(v)) x.links = v.filter((q) => real.has(String(q)));
        else if (v && typeof v === 'object') walk(v);
      }
    };
    walk(P.screens);
    walk(Object.values(P.keep).map((K) => K.page));
    walk(Object.values(P.lists).map((K) => K.page));
    // A screen that no tab, button or link opens is one that nobody will ever see.
    const said1 = JSON.stringify([P.screens, Object.values(P.keep).map((K) => K.page), Object.values(P.lists).map((K) => K.page)]);
    P.screens.slice(1).forEach((s) => {
      if (!P.design && (s.off || (P.look as Json).nav === 'none') && !new RegExp('"(?:go|more)":"' + s.id + '"').test(said1) && !new RegExp('"links":\\[[^\\]]*"' + s.id + '"').test(said1)) this.note('nothing opens the screen "' + s.id + '": give it a button that goes there, or a tab');
    });
    if (!P.screens[0].title && !P.screens[0].lead.length) bad('the first screen has nothing at its top');
  }
  ask(d: unknown): void {
    if (!isObj(d)) return;
    const { P } = this;
    const rows = list(d.rows)
      .slice(0, 6)
      .map((r) => {
        if (typeof r === 'string') return C.own(P.setMap, r) ? { set: r } : null;
        if (!isObj(r)) return null;
        if (typeof r.set === 'string') return C.own(P.setMap, r.set) ? { set: r.set } : null;
        if (typeof r.add === 'string' && C.own(P.keep, r.add)) return { add: r.add, label: this.words(r.label, 60) || undefined, button: this.words(r.button, 30) || undefined };
        return null;
      })
      .filter(Boolean) as Json[];
    if (rows.length) P.ask = { title: this.words(d.title, 50) || undefined, say: this.words(d.say, 160) || undefined, button: this.words(d.button, 24) || undefined, rows };
  }

  read(d: Json): PlanData {
    const { P } = this;
    P.name = this.words(d.name, 28);
    if (!P.name) this.fault('the app has no name');
    P.short = this.words(d.short, 30);
    P.idea = this.words(d.idea, 120) || P.short;
    this.look(d.look);
    this.each('', () => this.data(d));
    const had = this.faults.length;
    this.each('', () => {
      this.art(d.art);
      this.screens(d.screens);
      this.ask(d.ask);
      if (d.cheer !== undefined) P.cheer = this.maybe('cheer', d.cheer, () => this.fx(d.cheer, { c: null, up: null }, 'num')) || '';
      P.foot = this.words(d.foot, 260);
      if (this.lost > 1 && this.lost > this.total / 4) bad(this.lost + ' of its ' + this.total + ' blocks made no sense: ' + this.notes.slice(0, 3).join('; '));
    });
    // What is wrong with the screens of an app whose data could not be read may only follow from that.
    if (had) this.faults.length = had;
    if (this.faults.length) bad(this.reason());
    return P;
  }
  /** Everything that is wrong, in one line for the AI: up to five faults, then the parts that would be left out as well. */
  reason(): string {
    const more = this.faults.length > 5 ? [this.faults.length - 5 + ' more like these'] : [];
    const empty = this.lame.size ? /: there (?:is nothing|are no)\b/ : /^$/; // left with nothing in it by a name that could not be read
    const also = this.notes.filter((n) => !this.hangs(n) && !empty.test(n) && !this.faults.some((f) => f.includes(n))).slice(0, 3);
    const all = [...this.faults.slice(0, 5), ...more, ...also];
    return all.length > 1 ? all.map((x, i) => i + 1 + ') ' + x).join('; ') : all[0];
  }
}

/* ------------------------------------------------------------------ what each kind of block may say */
type Make = (R: Reader, b: Json, o: Block, sc: Scope, w: string) => void;
const one = (v: unknown, of: string[]): string | undefined => (of.includes(String(v)) ? String(v) : undefined);
const some = (v: unknown, lo: number, hi: number): number | undefined => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : undefined);
const fmtOf = (v: unknown): string | undefined => (typeof v === 'string' && C.goodFmt(v.trim()) ? v.trim() : undefined);
const common = (R: Reader, b: Json, o: Block, sc: Scope, w: string): void => {
  o.label = R.maybe(w, b.label, () => R.tpl(b.label, sc, 60));
  o.sub = R.maybe(w, b.sub, () => R.tpl(b.sub, sc, 160));
  o.empty = R.words(b.empty, 140) || undefined;
  o.tone = R.maybe(w, b.tone, () => R.fx(b.tone, sc));
};
const PARTS = ['gallery', 'hero', 'rings', 'jobs', 'soon', 'facts', 'cards', 'counts', 'out', 'covers', 'band', 'worth', 'sums', 'goal', 'week', 'habits', 'habit', 'ticks', 'adder', 'diary', 'moods', 'team', 'games', 'totals', 'ring'];
const BLOCK: Record<string, Make> = {
  // A part of a finished design (designs.ts). Only designs.ts writes one: in a description of the older kind it is left out.
  design: (R, b, o) => {
    if (!R.P.design) bad('there is no such part');
    o.design = PARTS.includes(String(b.design)) ? b.design : bad('it is no part of a design');
  },
  big: (R, b, o, sc, w) => {
    o.big = R.tpl(b.big, sc, 60);
    common(R, b, o, sc, w);
    o.meter = R.maybe(w, b.meter, () => R.fx(b.meter, sc, 'num'));
  },
  ring: (R, b, o, sc, w) => {
    o.ring = R.fx(b.ring, sc, 'num');
    o.in = R.maybe(w, b.in, () => R.tpl(b.in, sc, 24)) || '';
    o.as = one(b.as, ['ring', 'arc', 'ticks']);
    o.over = b.over === true || undefined;
    common(R, b, o, sc, w);
  },
  marks: (R, b, o, sc, w) => {
    o.marks = R.fx(b.marks, sc, 'num');
    o.of = R.maybe(w, b.of, () => R.fx(b.of, sc, 'num')) || '0';
    o.as = one(b.as, ['dots', 'tally', 'squares']);
    common(R, b, o, sc, w);
  },
  figures: (R, b, o, sc, w) => {
    const l = list(b.figures).slice(0, 5).map((f) => (Array.isArray(f) && f.length > 1 ? R.maybe(w, f, () => [R.tpl(f[0], sc, 24), R.tpl(f[1], sc, 40)]) : undefined)).filter(Boolean);
    if (!l.length) bad('there are no figures');
    o.figures = l;
    o.as = one(b.as, ['rows']);
  },
  meter: (R, b, o, sc, w) => {
    o.meter = R.fx(b.meter, sc, 'num');
    o.left = R.maybe(w, b.left, () => R.tpl(b.left, sc, 40));
    o.right = R.maybe(w, b.right, () => R.tpl(b.right, sc, 40));
    common(R, b, o, sc, w);
  },
  say: (R, b, o, sc, w) => {
    o.say = list(b.say)
      .slice(0, 12)
      .map((x) => (typeof x === 'string' ? { words: x } : x))
      .map((x) => (isObj(x) ? R.maybe(w, x, () => ({ if: x.if === undefined ? undefined : R.fx(x.if, sc), words: R.tpl(x.words, sc, 160), tone: one(x.tone, ['good', 'warn', 'bad']), icon: R.icon(x.icon) || undefined, do: R.maybe(w, x.do, () => R.act(x.do, sc)) })) : undefined))
      .filter(Boolean);
    if (!(o.say as unknown[]).length) bad('there is nothing to say');
    o.show = some(b.show, 1, 5);
  },
  tip: (R, b, o) => {
    o.tip = typeof b.tip === 'string' && C.own(R.P.lists, b.tip) ? b.tip : bad('there is no list called "' + String(b.tip).slice(0, 24) + '"');
  },
  art: (R, b, o) => {
    o.art = typeof b.art === 'string' ? b.art.slice(0, 16) : bad('it names no drawing');
  },
  buttons: (R, b, o, sc, w) => {
    o.buttons = list(b.buttons).slice(0, 4).map((x) => R.maybe(w, x, () => R.act(x, sc))).filter(Boolean);
    if (!(o.buttons as unknown[]).length) bad('there are no buttons');
    o.as = one(b.as, ['row', 'stack', 'big', 'round']);
  },
  links: (R, b, o) => {
    o.links = list(b.links).map(String).slice(0, 8);
  },
  taps: (R, b, o, sc) => {
    const c = R.kept(b.taps);
    o.taps = c;
    if (b.by !== undefined) o.by = C.own(R.P.keep[c].map, String(b.by)) && R.P.keep[c].map[String(b.by)].k === 'pick' ? b.by : bad('"' + String(b.by) + '" is not a pick field of ' + c);
    if (b.with !== undefined) o.with = R.given(c, b.with, sc);
  },
  week: (R, b, o, sc, w) => {
    o.week = R.fx(b.week, sc, 'num');
    o.goal = R.maybe(w, b.goal, () => R.fx(b.goal, sc, 'num'));
    o.as = one(b.as, ['rings', 'bars', 'dots']);
    o.limit = b.limit === true || undefined;
    o.ahead = b.ahead === true || undefined;
    o.end = one(b.end, ['today']);
  },
  month: (R, b, o, sc, w) => {
    o.month = R.fx(b.month, sc, 'num');
    o.goal = R.maybe(w, b.goal, () => R.fx(b.goal, sc, 'num'));
    o.as = one(b.as, ['dots', 'heat', 'money', 'number']);
    o.of = b.of === undefined ? undefined : R.maybe(w, b.of, () => R.kept(b.of));
    o.fmt = fmtOf(b.fmt);
    o.ahead = b.ahead === true || undefined;
  },
  chart: (R, b, o, sc, w) => {
    const c = b.of === undefined ? null : R.kept(b.of);
    const inner: Scope = c ? { c, up: null } : sc;
    o.as = one(b.as, ['bars', 'line', 'area', 'steps', 'range']);
    if (Array.isArray(b.chart)) {
      if (!c || b.chart.length !== 2) bad('a chart from one time to another needs "of" and two times');
      o.chart = b.chart.map((x) => R.fx(x, inner, 'num'));
      o.as = 'range';
    } else o.chart = R.fx(b.chart, inner, 'num');
    if (o.as === 'range' && !Array.isArray(o.chart)) bad('a range chart needs two times');
    o.of = c || undefined;
    o.over = typeof b.over === 'number' ? String(b.over) : /^\d{1,3}(\s*(day|week|month)s?)?$/.test(String(b.over ?? '')) ? String(b.over) : undefined;
    const bars = /(week|month)/.exec(String(o.over ?? ''))?.[1];
    if (bars && /\[\s*day\s*\]/.test(String(o.chart))) R.note(w + ': each bar is a ' + bars + ', and it counts [day], one day of it: write [' + bars + ']');
    if (c && b.by !== undefined) {
      o.by = R.fx(b.by, inner);
      // split by an answer, the sum is of each one: "count(nappies[day])" there would count the whole day once for every nappy
      if (new RegExp('^count\\(\\s*' + c + '\\b').test(String(o.chart))) o.chart = '1';
    }
    if (c && b.where !== undefined) o.where = R.fx(b.where, { c, up: null, box: true });
    o.goal = R.maybe(w, b.goal, () => R.fx(b.goal, sc, 'num'));
    if (Array.isArray(b.band) && b.band.length === 2) o.band = R.maybe(w, b.band, () => (b.band as unknown[]).map((x) => R.fx(x, sc, 'num')));
    o.limit = b.limit === true || undefined;
    o.fmt = fmtOf(b.fmt);
    o.height = some(b.height, 90, 260);
    o.empty = R.words(b.empty, 140) || undefined;
  },
  hours: (R, b, o, sc) => {
    const l = R.listOf(b.hours, sc);
    if (!C.own(R.P.keep, l.c) || !R.P.keep[l.c].fields.some((f) => f.k === 'at' || f.k === 'start')) bad(l.c + ' has no time of day');
    o.hours = l.s;
    o.empty = R.words(b.empty, 140) || undefined;
  },
  ribbon: (R, b, o) => {
    o.ribbon = list(b.ribbon).slice(0, 3).map((x) => {
      const c = R.kept(x);
      return R.P.keep[c].fields.some((f) => f.k === 'at' || f.k === 'start') ? c : bad(c + ' has no time of day');
    });
    if (!(o.ribbon as string[]).length) bad('it shows nothing');
    o.always = b.always === true || undefined;
  },
  list: (R, b, o, sc, w) => {
    const l = R.listOf(b.list, sc);
    const inner: Scope = { c: l.c, up: null };
    o.list = l.s;
    if (b.sort !== undefined) o.sort = R.maybe(w + ' sort', b.sort, () => (/^-/.test(String(b.sort)) ? '-' : '') + R.fx(String(b.sort).replace(/^-/, ''), inner));
    if (b.group !== undefined) o.group = b.group === 'day' || b.group === 'month' ? b.group : R.maybe(w + ' group', b.group, () => R.fx(b.group, inner));
    if (Array.isArray(b.order)) o.order = b.order.map((x) => R.words(x, 40)).slice(0, 40);
    o.gsum = R.maybe(w + ' gsum', b.gsum, () => R.tpl(b.gsum, { c: null, up: null, vars: { these: { t: 'list', c: l.c } } }, 40));
    if (b.chips !== undefined)
      o.chips = R.maybe(w + ' chips', b.chips, () =>
        list(b.chips)
          .slice(0, 8)
          .map((x) => (Array.isArray(x) ? [R.words(x[0], 24) || bad('a chip has no name'), R.fx(x[1], inner)] : R.fx(x, inner))),
      );
    if (b.search) o.search = typeof b.search === 'string' ? R.words(b.search, 40) : true;
    if (b.tick !== undefined) {
      const [t, per] = String(b.tick).trim().split(/\s+/); // "got", "sightings", "checks day"
      const f = C.fieldOf(R.P, l.c, t);
      const into = C.own(R.P.keep, t) && R.P.keep[t].fields.some((q) => q.k === 'of' && q.to === l.c);
      if ((f && f.k === 'yes') || into) {
        o.tick = t;
        o.per = into && !f ? one(per, ['day', 'week', 'month', 'year']) : undefined;
        // A tick fills nothing in, so what it writes down can have no answer that is always there.
        const asks = into && !f ? R.P.keep[t].fields.find((q) => !q.opt && q.is === undefined && /^(text|pick|picks|num|money|mins|rate|time)$/.test(q.k)) : undefined;
        if (asks) R.note(w + ': a tick writes down one of "' + t + '" without its "' + asks.id + '": give that a usual answer, or let it be left out');
      } else R.note(w + ': "' + t.slice(0, 24) + '" cannot be ticked');
    }
    o.row = R.row(b.row, inner, w);
    o.mark = R.mark(b.mark, inner, w);
    o.bar = R.maybe(w + ' bar', b.bar, () => R.fx(b.bar, inner, 'num'));
    o.star = R.maybe(w + ' star', b.star, () => R.fx(b.star, inner));
    o.starword = R.words(b.starword, 14) || undefined;
    if (b.add === false) o.add = false;
    else if (isObj(b.add) && C.own(R.P.keep, l.c)) o.add = R.maybe(w + ' add', b.add, () => R.given(l.c, b.add, sc));
    else if (typeof b.add === 'string') o.add = R.words(b.add, 40);
    o.first = some(b.first, 1, 60);
    o.empty = R.words(b.empty, 160) || undefined;
    o.art = typeof b.art === 'string' ? b.art.slice(0, 16) : undefined;
    o.as = one(b.as, LOOK.rows);
    o.quiet = b.quiet === true || undefined;
    o.keep = b.keep === true || undefined;
  },
  tops: (R, b, o, sc) => {
    const l = R.listOf(b.tops, sc);
    const inner: Scope = { c: l.c, up: null };
    o.tops = l.s;
    o.by = R.fx(b.by, inner);
    if (b.value !== undefined) {
      const s = String(b.value);
      o.value = /\bthese\b/.test(s) ? R.fx(s, { c: null, up: null, vars: { these: { t: 'list', c: l.c } } }, 'num') : R.fx(s, inner, 'num');
    }
    o.fmt = fmtOf(b.fmt);
    o.as = one(b.as, ['bars', 'ring']);
    o.plain = b.plain === true || undefined;
    o.first = some(b.first, 1, 20);
    o.empty = R.words(b.empty, 140) || undefined;
  },
  table: (R, b, o, sc, w) => {
    const l = R.listOf(b.table, sc);
    const inner: Scope = { c: l.c, up: null };
    const cols = list(b.cols).map(String).slice(0, 8);
    if (!C.own(R.P.keep, l.c)) bad('a score table is of things that are kept');
    if (!cols.length || !cols.every((f) => C.own(R.P.keep[l.c].map, f) && /^(num|rate|money)$/.test(R.P.keep[l.c].map[f].k))) bad('its columns are not all numbers of ' + l.c);
    o.table = l.s;
    o.cols = cols;
    o.double = R.maybe(w + ' double', b.double, () => R.fx(b.double, inner));
    o.total = R.maybe(w + ' total', b.total, () => R.fx(b.total, inner, 'num'));
    o.tie = R.maybe(w + ' tie', b.tie, () => R.fx(b.tie, inner, 'num'));
    o.word = R.words(b.word, 14) || undefined;
    o.enter = R.words(b.enter, 50) || undefined;
    o.empty = R.words(b.empty, 140) || undefined;
    if (b.rounds === false) o.rounds = false;
  },
  days: (R, b, o, sc, w) => {
    const c = R.kept(b.days);
    const K = R.P.keep[c];
    const by = String(b.by ?? K.fields.find((f) => f.k === 'of')?.id ?? '');
    if (!C.own(K.map, by) || K.map[by].k !== 'of' || !C.own(R.P.keep, K.map[by].to || '')) bad('its days are not filled from anything kept');
    if (!K.day || K.map[K.day].k !== 'date') bad(c + ' has no day');
    const inner: Scope = { c: K.map[by].to as string, up: null };
    o.days = c;
    o.by = by;
    o.row = R.row(b.row, { c, up: null }, w);
    o.score = R.maybe(w + ' score', b.score, () => R.fx(b.score, inner, 'num'));
    o.only = R.maybe(w + ' only', b.only, () => R.fx(b.only, inner));
    o.empty = R.words(b.empty, 40) || undefined;
  },
  plan: (R, b, o, _sc, w) => {
    const c = R.kept(b.plan);
    const K = R.P.keep[c];
    const f = C.own(K.map, String(b.done)) ? K.map[String(b.done)] : null;
    if (!K.day || K.map[K.day].k !== 'date') bad(c + ' has no day');
    if (!f || f.k !== 'yes') bad(c + ' has nothing to tick');
    o.plan = c;
    o.done = b.done;
    o.missed = one(b.missed, ['next', 'today', 'stay']) || 'next';
    o.row = R.row(b.row, { c, up: null }, w);
    o.empty = R.words(b.empty, 40) || undefined;
  },
  picks: (R, b, o, sc, w) => {
    const l = R.listOf(b.picks, sc);
    const inner: Scope = { c: l.c, up: null };
    o.picks = l.s;
    o.take = R.maybe(w + ' take', b.take, () => R.fx(b.take, sc, 'num')) || '3';
    o.score = R.fx(b.score, inner, 'num');
    o.why = R.maybe(w + ' why', b.why, () => R.tpl(b.why, inner, 90));
    o.row = R.row(b.row, inner, w);
    o.mins = R.maybe(w + ' mins', b.mins, () => R.fx(b.mins, inner, 'num'));
    if (b.log !== undefined) o.log = R.kept(b.log);
    if (o.log && b.with !== undefined) o.with = R.given(o.log as string, b.with, inner);
    o.empty = R.words(b.empty, 140) || undefined;
    o.done = R.words(b.done, 80) || undefined;
  },
  session: (R, b, o, sc, w) => {
    const c = typeof b.session === 'string' && C.own(R.P.lists, b.session) ? b.session : bad('a session is made from a built-in list');
    const inner: Scope = { c, up: null };
    o.session = c;
    o.parts = list(b.parts)
      .slice(0, 10)
      .map((p) =>
        isObj(p)
          ? R.maybe(w, p, () => ({
              name: R.words(p.name, 40),
              if: p.if === undefined ? undefined : R.fx(p.if, sc),
              where: p.where === undefined ? undefined : R.fx(p.where, inner),
              take: p.take === undefined ? '1' : R.fx(p.take, sc, 'num'),
              sets: p.sets === undefined ? '1' : R.fx(p.sets, inner, 'num'),
              reps: p.reps === undefined ? undefined : R.fx(p.reps, inner, 'num'),
              mins: p.mins === undefined ? undefined : R.fx(p.mins, inner, 'num'),
              rest: p.rest === undefined ? undefined : R.fx(p.rest, inner, 'num'),
            }))
          : undefined,
      )
      .filter(Boolean);
    if (!(o.parts as unknown[]).length) bad('a session has no parts');
    if (b.log !== undefined) o.log = R.kept(b.log);
    if (o.log && b.with !== undefined) o.with = R.given(o.log as string, b.with, sc);
    if (b.lifts !== undefined) {
      const K = R.P.keep[R.kept(b.lifts)];
      if (!K.fields.some((f) => f.k === 'of' && f.to === c) || !K.fields.some((f) => f.k === 'num')) bad(String(b.lifts) + ' needs one of ' + c + ' and a number');
      o.lifts = b.lifts;
    }
    const cols = R.P.lists[c].cols;
    o.how = cols.includes(String(b.how)) ? b.how : undefined;
    o.why = cols.includes(String(b.why)) ? b.why : undefined;
    o.row = R.row(b.row, inner, w);
    o.start = R.words(b.start, 30) || undefined;
    o.finish = R.words(b.finish, 50) || undefined;
    o.empty = R.words(b.empty, 140) || undefined;
  },
  goals: (R, b, o, sc) => {
    o.goals = R.fx(b.goals, sc, 'num');
    const at = list(b.at).filter((x): x is number => typeof x === 'number' && isFinite(x) && x > 0).sort((x, y) => x - y).slice(0, 14);
    if (at.length < 2) bad('it has no places to reach ("at": [5, 10, 20])');
    o.at = at.filter((x, i) => !i || x > at[i - 1]);
    o.unit = R.words(b.unit, 16) || undefined;
    o.fmt = fmtOf(b.fmt);
    o.as = one(b.as, ['all']);
  },
  photos: (R, b, o) => {
    const c = R.kept(b.photos);
    if (!R.P.keep[c].fields.some((f) => f.k === 'photo')) bad(c + ' has no photo');
    o.photos = c;
    o.empty = R.words(b.empty, 140) || undefined;
    o.art = typeof b.art === 'string' ? b.art.slice(0, 16) : undefined;
  },
};

/* ------------------------------------------------------------------ the page */
const asText = (v: unknown): string => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
const plainNote = (s: string): string => s.replace(/--+|[<>]/g, ' ').replace(/\s+/g, ' ').trim();
const attr = (s: unknown): string => String(s ?? '').replace(/[&"<>]/g, (c) => ({ '&': '&amp;', '"': '&quot;', '<': '&lt;', '>': '&gt;' })[c] as string);

function pageFor(P: PlanData, demo: unknown): string {
  const L = P.look as Record<string, string>;
  const seed = L.seed || '#3a5bdc';
  const dark = L.mood ? L.mood === 'dark' : L.page ? contrast(L.page, '#ffffff') > contrast(L.page, '#000000') : false;
  const page = L.page || (dark ? '#121214' : '#ffffff');
  const t = tones(page, L.ink || (dark ? '#f4f4f2' : '#16161a'), seed, L.card);
  t.second = L.second ? readable(L.second, page, 3) : t.accent;
  const band = L.band || (L.frame === 'band' || L.frame === 'sheet' ? t.accent : page);
  if (P.design) Object.assign(t, rampsOf((P.design as Design).colour, (P.design as Design).id));
  const on = L.bandink || (contrast(band, '#ffffff') >= 4.5 ? '#ffffff' : mix(band, '#000000', 0.88));
  const b = tones(band, on, L.band ? L.second || seed : on, '', 5); // big words on a block of colour read at less than small ones on a page
  t.band = band;
  for (const k of ['ink', 'ink2', 'line', 'fill', 'fill2', 'accent', 'accent-ink', 'good', 'warn', 'bad']) t['b-' + k] = b[k];
  t['b-weave'] = mix(band, contrast(t['b-ink'], '#000000') > 6 ? '#000000' : '#ffffff', 0.13); // away from the words, so they read on every square
  const pins = Object.entries(t).map(([k, v]) => k + ':' + v).join(';');
  const mono = L.font === 'plexmono' || L.font === 'commit';
  const on1 = (k: string, v: string, usual: string) => (v && v !== usual ? ` data-${k}="${attr(v)}"` : '');
  const scene = (TESTER || !NATIVE) && !!(P.design as Design | undefined)?.scene; // web only until Julian has seen it: the iPhone app holds nothing that is not on
  const open =
    `<html lang="en-GB" data-kit="1" data-plan="1" data-seed="${attr(t.accent)}" data-mood="${dark ? 'dark' : 'light'}" data-corners="${L.corners === 'cut' ? 'sharp' : attr(L.corners)}" data-density="${attr(L.density)}" data-setlook="mono" ` +
    `${dark ? 'data-pin-dark' : 'data-pin'}="${pins}" data-heads="${attr(L.heads)}" data-charts="${attr(L.charts)}" data-frame-is="${attr(L.frame)}" data-nav="${attr(L.nav)}"` +
    (P.design ? ` data-design="${(P.design as Design).id}"${scene ? ' data-scene' : ''}` : '') +
    on1('edge', L.edge, 'flat') + on1('pattern', L.pattern, 'none') + on1('align', L.align, 'left') + on1('weight', L.weight, 'bold') + (L.corners === 'cut' ? ' data-cut' : '') + (mono ? ' data-mono' : '') + '>';
  const note = [`NAME: ${plainNote(P.name)}`, `IDEA: ${plainNote(P.idea)}`, P.short ? `SHORT: ${plainNote(P.short)}` : '', `PALETTE: ${[t.bg, t.accent, t.surface, t.ink, t.second].join(' ')}`].filter(Boolean).join('\n');
  const { setMap: _s, ...rest } = P;
  void _s;
  const data = { ...rest, keep: Object.fromEntries(Object.entries(P.keep).map(([k, v]) => { const { map: _m, ...x } = v; void _m; return [k, x]; })) };
  const plain = core.replace(/\nexport \{[^}]*\};\s*$/, '\n');
  return (
    `<!doctype html>\n<!--\n${note}\n-->\n${open}\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>${attr(P.name)}</title>\n<!--KIT-->\n<style>\n${css}${P.design ? '\n' + dcss : ''}${scene ? '\n' + sceneCss : ''}\n</style>\n</head>\n<body>\n<div class="ui-app" id="app"></div>\n` +
    `<script type="application/json" id="plan">${asText(data)}</script>\n` +
    (demo ? `<script type="application/json" id="demo">${asText(demo)}</script>\n` : '') +
    (scene ? `<script>\n${sceneJs}</script>\n` : '') +
    `<script>\n${plain}\n${engine}\n</script>\n</body>\n</html>\n`
  );
}

/**
 * A description turned into a page for the sealed frame (frameDoc), with its font, or a reason why not. `demo` is example
 * content for a design review; it is never made up by the engine. `strict` is how the App Store version reads: only what
 * kit/plan/closed.js allows. The web link, where a description is on trial (?design=b), also still opens one written before that rule,
 * with its sums as formulas; the iPhone app has no such way in it.
 */
export function planApp(src: unknown, opts: { demo?: unknown; strict?: boolean } = {}): PlanMade {
  const read = (d: Json, given: Json, notes: string[], design?: Design): PlanMade => {
    const R = new Reader();
    if (design) R.P.design = design as unknown as Json;
    try {
      const P = R.read(given);
      return { ok: true, html: pageFor(P, opts.demo), font: fontById(P.look.font), notes: [...notes, ...R.notes], plan: P, json: JSON.stringify(d) };
    } catch (e) {
      const also = notes.filter((n) => !said(e).includes(n)).slice(0, 3); // what was left out is often why the rest makes no sense
      return { ok: false, why: [said(e), ...also].join('; '), notes: [...notes, ...R.notes] };
    }
  };
  try {
    const d = readJson(src);
    if (isDesign(d)) {
      const f = fill(d); // content for a finished design: the description it stands for is ours, and never the AI's
      return read(d, f.d, [], f.design);
    }
    const c = closed(d);
    if (!c.faults.length) {
      const made = read(d, c.d, c.notes);
      if (made.ok || STORE || opts.strict) return made;
      const before = read(d, d, []);
      return before.ok ? before : made;
    }
    if (!STORE && !opts.strict) {
      const before = read(d, d, []);
      if (before.ok || !Object.values(isObj(d.nums) ? d.nums : {}).some(isObj)) return before;
    }
    const all = c.faults.map((f) => f.say);
    return { ok: false, why: (all.length > 1 ? all.slice(0, 5).map((x, i) => `${i + 1}) ${x}`).join('; ') : all[0]) + '. A description holds only settings: names, words, numbers, and calculations from the list', notes: c.notes };
  } catch (e) {
    return { ok: false, why: e instanceof C.Bad ? e.message : 'it could not be read', notes: [] };
  }
}
export type { Kind };
