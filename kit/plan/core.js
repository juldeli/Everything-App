// The plan core (22 December 2026): reads a description of an app and nothing else. No screens here.
//
// A description is data the AI writes: what is kept, how it adds up, which screens show it, how it looks. This file
//   1. reads the small formula language ("sum(feeds[day], ml)") with its own reader: never eval, never new Function;
//   2. reads the short words a field, a drawing and a format are written in;
//   3. says what kind of answer a formula gives, so a wrong one is found before anything runs;
//   4. works formulas out over what the person has saved, with a limit on how much work one drawing of a screen may do.
// src/lib/planapp.ts checks a whole description with it, kit/plan/engine.js draws with it on the phone, and tests/plan.py
// throws broken and hostile descriptions at both. FORMAT.md is what the AI is told.
const PlanCore = (function () {
  'use strict';

  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  class Bad extends Error {}
  const bad = (why) => { throw new Bad(why); };

  /* ------------------------------------------------------------------ days and times */
  // Moments are saved in milliseconds and read in formulas as minutes, so the time between two of them is in minutes.
  const MIN = 6e4;
  const p2 = (n) => ('0' + n).slice(-2);
  const ymd = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const isDay = (v) => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v);
  const dayDate = (k) => { const p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  const dayNum = (k) => { const p = k.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); };
  const addDays = (k, n) => { const d = dayDate(k); d.setDate(d.getDate() + Math.round(n)); return ymd(d); };
  const weekOf = (k) => addDays(k, -((dayDate(k).getDay() + 6) % 7)); // the Monday
  const minsOfDay = (at) => { const d = new Date(at * MIN); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
  const clockOf = (v) => (typeof v !== 'number' ? null : v > 1e5 ? minsOfDay(v) : ((v % 1440) + 1440) % 1440);

  /* ------------------------------------------------------------------ formulas: reading */
  // What can be written: numbers, 'words', names, + - * / %, = != < > <= >=, and or not, a ? b : c, a ?? b, name(...),
  // thing.field, list[test]. A tree of small arrays comes out; nothing is ever run as code.
  const MAX_LEN = 320, MAX_NODES = 110, MAX_DEEP = 24;
  const JOIN = { and: 'and', or: 'or', not: 'not' };
  function lex(src) {
    if (typeof src !== 'string') bad('a formula must be words');
    if (src.length > MAX_LEN) bad('a formula is too long (over ' + MAX_LEN + ' letters)');
    const out = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        const m = /^(\d+(\.\d+)?|\.\d+)/.exec(src.slice(i));
        out.push(['n', parseFloat(m[0])]); i += m[0].length; continue;
      }
      if (c === "'") {
        let s = '', j = i + 1, shut = false;
        for (; j < src.length; j++) {
          if (src[j] === '\\' && j + 1 < src.length) { s += src[++j]; continue; }
          if (src[j] === "'") { shut = true; break; }
          s += src[j];
        }
        if (!shut) bad('words in quotes are not closed in "' + src.slice(0, 60) + '"');
        out.push(['s', s]); i = j + 1; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))[0], low = m.toLowerCase();
        out.push(own(JOIN, low) ? ['o', JOIN[low]] : ['v', m]); i += m.length; continue;
      }
      const two = src.slice(i, i + 2);
      if (two === '??' || two === '<=' || two === '>=' || two === '!=') { out.push(['o', two]); i += 2; continue; }
      if (two === '==') { out.push(['o', '=']); i += 2; continue; }
      if (two === '&&') { out.push(['o', 'and']); i += 2; continue; }
      if (two === '||') { out.push(['o', 'or']); i += 2; continue; }
      if (c === '!') { out.push(['o', 'not']); i++; continue; }
      if (c === '\u2212') { out.push(['o', '-']); i++; continue; }
      if (c === '\u00d7') { out.push(['o', '*']); i++; continue; }
      if ('+-*/%<>=()[],.?:'.includes(c)) { out.push(['o', c]); i++; continue; }
      bad('"' + c + '" cannot be used in a formula ("' + src.slice(0, 60) + '")');
    }
    return out;
  }
  function parse(src) {
    const t = lex(src);
    let i = 0, nodes = 0, deep = 0;
    const node = (...a) => { if (++nodes > MAX_NODES) bad('a formula does too much at once ("' + src.slice(0, 40) + '")'); return a; };
    const is = (v) => i < t.length && t[i][0] === 'o' && t[i][1] === v;
    const take = (v) => { if (is(v)) { i++; return true; } return false; };
    const need = (v) => { if (!take(v)) bad('"' + v + '" is missing in "' + src.slice(0, 60) + '"'); };
    const down = (f) => { if (++deep > MAX_DEEP) bad('a formula is nested too deep'); const r = f(); deep--; return r; };
    const expr = () => down(() => {
      const c = orr();
      if (take('?')) { const a = expr(); need(':'); const b = expr(); return node('if', c, a, b); }
      return c;
    });
    const orr = () => { let a = and(); while (take('or')) a = node('op', 'or', a, and()); return a; };
    const and = () => { let a = nott(); while (take('and')) a = node('op', 'and', a, nott()); return a; };
    const nott = () => (take('not') ? node('not', down(nott)) : cmp());
    const cmp = () => {
      const a = els();
      for (const o of ['<=', '>=', '!=', '=', '<', '>']) if (take(o)) return node('op', o, a, els());
      return a;
    };
    const els = () => { let a = add(); while (take('??')) a = node('op', '??', a, add()); return a; };
    const add = () => { let a = mul(); for (;;) { if (take('+')) a = node('op', '+', a, mul()); else if (take('-')) a = node('op', '-', a, mul()); else return a; } };
    const mul = () => { let a = un(); for (;;) { if (take('*')) a = node('op', '*', a, un()); else if (take('/')) a = node('op', '/', a, un()); else if (take('%')) a = node('op', '%', a, un()); else return a; } };
    const un = () => (take('-') ? node('neg', down(un)) : post());
    const post = () => {
      let a = prim();
      for (;;) {
        if (take('.')) { const n = t[i++]; if (!n || n[0] !== 'v') bad('a name is missing after "." in "' + src.slice(0, 60) + '"'); a = node('.', a, n[1]); }
        else if (take('[')) { const f = expr(); need(']'); a = node('[', a, f); }
        else return a;
      }
    };
    const prim = () => {
      const x = t[i++];
      if (!x) bad('"' + src.slice(0, 60) + '" stops too early');
      if (x[0] === 'n') return node('n', x[1]);
      if (x[0] === 's') return node('s', x[1]);
      if (x[0] === 'v') {
        if (x[1] === 'past' && t[i] && t[i][0] === 'n') return node('call', 'past', [node('n', t[i++][1])]);
        if (take('(')) {
          const args = [];
          if (!take(')')) { do args.push(expr()); while (take(',')); need(')'); }
          return node('call', x[1], args);
        }
        return node('v', x[1]);
      }
      if (x[1] === '(') { const e = expr(); need(')'); return e; }
      bad('"' + x[1] + '" is out of place in "' + src.slice(0, 60) + '"');
    };
    if (!t.length) bad('a formula is empty');
    const tree = expr();
    if (i < t.length) bad('"' + src.slice(0, 60) + '" goes on after it should have ended');
    return tree;
  }
  const keepIn = (m, k, v) => { if (m.size > 5000) m.clear(); m.set(k, v); return v; };
  const trees = new Map();
  const treeOf = (src) => {
    const r = trees.get(src); if (r) return r;
    try { return keepIn(trees, src, { a: parse(src) }); } catch (e) { return keepIn(trees, src, { e: e instanceof Bad ? e.message : 'not a formula' }); }
  };

  // Words with formulas in them: "Fed {since(at)|hm} ago". Read into pieces: words, or [formula, format].
  const splitBar = (s) => { // the last | that is not inside quotes and not ||
    let q = false, bar = -1;
    for (let k = 0; k < s.length; k++) { if (s[k] === '\\' && q) { k++; continue; } if (s[k] === "'") q = !q; else if (s[k] === '|' && !q) { if (s[k + 1] === '|') { k++; continue; } bar = k; } }
    return bar < 0 ? [s.trim(), ''] : [s.slice(0, bar).trim(), s.slice(bar + 1).trim()];
  };
  const tpls = new Map();
  function readTpl(src) {
    const had = tpls.get(src); if (had) return had;
    const r = { parts: [], e: '' };
    let i = 0, word = '';
    while (i < src.length) {
      if (src[i] !== '{') { word += src[i++]; continue; }
      let j = i + 1, q = false;
      for (; j < src.length; j++) { if (src[j] === '\\' && q) { j++; continue; } if (src[j] === "'") q = !q; else if (src[j] === '}' && !q) break; }
      if (j >= src.length) { r.e = 'a { is not closed in "' + src.slice(0, 60) + '"'; break; }
      const [f, fmt] = splitBar(src.slice(i + 1, j));
      if (word) { r.parts.push(word); word = ''; }
      const tr = treeOf(f);
      if (tr.e) { r.e = tr.e; break; }
      if (!goodFmt(fmt)) { r.e = '"' + fmt.slice(0, 20) + '" is not a way to write a number'; break; }
      r.parts.push([tr.a, fmt]);
      i = j + 1;
    }
    if (word && !r.e) r.parts.push(word);
    return keepIn(tpls, src, r);
  }

  /* ------------------------------------------------------------------ fields, written in a few words */
  // "Which side: pick Left | Right | Bottle"   "num? ml 10..300 step 10 quick 60 90 120 if side = 'Bottle'"
  // "= water / flour * 100 | 0%" (worked out, never typed). A ? after the kind means it may be left empty.
  const KINDS = ['text', 'note', 'pick', 'picks', 'num', 'money', 'mins', 'rate', 'yes', 'at', 'date', 'time', 'of', 'many', 'lines', 'photo', 'start', 'stop'];
  const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const spaced = (id) => capital(id.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, (m, a, b) => a + ' ' + b.toLowerCase()));
  // Words for the screen: one line, no hidden characters, and no web addresses (a description holds none).
  const ADDRESS = /\b(?:https?|ftp|wss?):\/\/\S*|\bwww\.\S+|\b(?:javascript|vbscript)\s*:|\bdata:[a-z]+\/\S*/gi;
  function tidy(v, max) {
    let s = typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '';
    s = s.slice(0, 2000).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(ADDRESS, '').replace(/\s+/g, ' ').trim();
    if (s.length > max) { s = s.slice(0, max); const c = s.charCodeAt(s.length - 1); if (c >= 0xd800 && c <= 0xdbff) s = s.slice(0, -1); s = s.trim(); }
    return s;
  }
  const unquote = (s) => s.replace(/^'([\s\S]*)'$/, '$1');
  const startsKind = (x) => /^=/.test(x) || (KINDS.includes((/^[a-z]+/.exec(x) || [''])[0]) && /^[a-z]+(\?|\s|$)/.test(x));
  function readField(id, src) {
    if (typeof src !== 'string' || !src.trim()) bad('the field "' + id + '" says nothing');
    if (src.length > 900) bad('the field "' + id + '" is too long');
    let s = src.trim(), label = '';
    if (!startsKind(s)) {
      const m = /^([^:|=]{1,48}):\s*([\s\S]+)$/.exec(s);
      if (m && startsKind(m[2].trim())) { label = tidy(m[1], 40); s = m[2].trim(); }
    }
    if (!startsKind(s)) bad('the field "' + id + '" has no kind (such as text, pick, num, money, date): "' + src.slice(0, 40) + '"');
    const f = { id: id, label: label || spaced(id), k: '', opt: false };
    if (s[0] === '=') {
      f.k = 'calc'; [f.f, f.fmt] = splitBar(s.slice(1));
      const tr = treeOf(f.f); if (tr.e) bad(tr.e);
      if (!goodFmt(f.fmt)) bad('"' + f.fmt.slice(0, 20) + '" is not a way to write a number');
      return f;
    }
    f.k = /^[a-z]+/.exec(s)[0]; s = s.slice(f.k.length);
    if (s[0] === '?') { f.opt = true; s = s.slice(1); }
    s = ' ' + s.trim();
    // the parts that may end any field, read from the end: "if <test>", "is <usual answer>", "from <list>"
    const cut = (re, fn) => { const m = re.exec(s); if (m) { s = s.slice(0, m.index); fn(m[1].trim()); } };
    cut(/\sif\s([\s\S]+)$/, (x) => {
      let tr = treeOf(x); const m = tr.e && /^([\s\S]+?)\sis\s+([^|]+)$/.exec(x); // "if side = 'Bottle' is last": either way round will do
      if (m && !treeOf(m[1]).e) { f.is = unquote(m[2].trim()); x = m[1].trim(); tr = treeOf(x); }
      if (tr.e) bad(tr.e); f.when = x;
    });
    cut(/\sis\s+([^|]+)$/, (x) => { f.is = unquote(x); });
    cut(/\sfrom\s+([A-Za-z_][A-Za-z0-9_]*)\s*$/, (x) => { f.from = x; });
    s = s.trim();
    if (f.k === 'pick' || f.k === 'picks') {
      f.opts = [];
      s.split('|').forEach((o) => { o = tidy(o, 40); if (o === '+') f.more = true; else if (o && !f.opts.includes(o)) f.opts.push(o); });
      f.opts = f.opts.slice(0, 24);
      if (!f.opts.length && !f.more && !f.from) bad('"' + id + '" has nothing to pick from');
      if (!f.opts.length) f.more = true;
    } else if (f.k === 'num' || f.k === 'money' || f.k === 'mins') {
      const m = /(-?\d+(?:\.\d+)?)\s*\.\.\s*(-?\d+(?:\.\d+)?)/.exec(s);
      if (m) { f.lo = +m[1]; f.hi = +m[2]; if (f.hi <= f.lo) bad('"' + id + '" goes from ' + f.lo + ' to ' + f.hi); s = s.replace(m[0], ' '); }
      const q = /\bquick((?:\s+-?\d+(?:\.\d+)?)+)/.exec(s);
      if (q) { f.quick = q[1].trim().split(/\s+/).map(Number).slice(0, 6); s = s.replace(q[0], ' '); }
      const st = /\bstep\s+(\d+(?:\.\d+)?)/.exec(s);
      if (st) { f.step = Math.max(0.01, +st[1]); s = s.replace(st[0], ' '); }
      if (/\bsigned\b/.test(s)) { f.signed = true; s = s.replace(/\bsigned\b/, ' '); }
      const u = tidy(s, 14);
      if (f.k === 'money') f.unit = /^[£$€]$/.test(u) ? u : '£'; else if (f.k === 'num' && u) f.unit = u;
    } else if (f.k === 'rate') {
      const m = /^(\d+)?\s*([\s\S]*)$/.exec(s); f.max = Math.max(3, Math.min(10, +(m[1] || 5)));
      f.ends = (m[2] || '').split('|').map((x) => tidy(x, 14)).filter(Boolean).slice(0, 2);
    } else if (f.k === 'of' || f.k === 'many') {
      const m = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(s); if (!m) bad('"' + id + '" does not say what it is one of'); f.to = m[1];
    } else if (f.k === 'text' || f.k === 'note' || f.k === 'lines') { const h = tidy(unquote(s), 60); if (h) f.hint = h; }
    return f;
  }

  /* ------------------------------------------------------------------ formats */
  // hm 2h 14m · timer 12:04 · clock 22:45 · day Tue 15 Dec · date 15 December · in "in 12 days" · ago · days · % · £ · 0.0 kg · +£0
  const FMT = /^([+]?)([£$€]?)(0(?:\.0{1,2})?)?\s*(%|[^\d%+£$€{}|<>][^{}|<>]{0,14})?$/;
  const goodFmt = (s) => !s || /^(hm|timer|clock|day|date|in|ago|days)$/.test(s) || (FMT.test(s) && s.length < 20);
  const commas = (n, dp) => n.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  const hm = (m) => { const neg = m < 0 ? '\u2212' : ''; m = Math.round(Math.abs(m)); const h = Math.floor(m / 60), r = m % 60; return h ? [[neg + h, 0], ['h', 1]].concat(r ? [[' ' + r, 0], ['m', 1]] : []) : [[neg + r, 0], ['m', 1]]; };
  function dayWords(k, today, long) {
    const n = dayNum(k) - dayNum(today);
    if (!long && n === 0) return 'Today'; if (!long && n === -1) return 'Yesterday'; if (!long && n === 1) return 'Tomorrow';
    const o = long ? { day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' };
    if (k.slice(0, 4) !== today.slice(0, 4) && Math.abs(n) > 200) o.year = 'numeric';
    return dayDate(k).toLocaleDateString('en-GB', o).replace(',', '');
  }
  const inWords = (n) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : n > 0 ? 'in ' + commas(n, 0) + ' days' : commas(-n, 0) + ' days ago');
  const agoWords = (m) => (m < 1 ? 'just now' : m < 60 ? Math.floor(m) + ' min ago' : m < 1440 ? hm(m).map((x) => x[0]).join('') + ' ago' : m < 2880 ? 'yesterday' : Math.floor(m / 1440) + ' days ago');
  const plural = (n, w) => {
    n = Math.round(n * 10) / 10; w = String(w || '');
    if (n === 1) return '1 ' + w;
    return commas(n, n % 1 ? 1 : 0) + ' ' + manyOf(w);
  };
  const manyOf = (w) => (/^(sheep|fish|species|series)$/i.test(w) ? w : /(s|x|z|ch|sh)$/i.test(w) ? w + 'es' : /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
  const tidyDp = (a) => (a % 1 ? (Math.abs((a * 10) % 1) < 0.001 || Math.abs((a * 10) % 1) > 0.999 || a >= 10 ? 1 : 2) : 0);
  // The pieces of a value for the screen: [words, is a unit]. Units are set smaller beside a big number.
  function show(v, fmt, cx, f) {
    if (v === null || v === undefined || (typeof v === 'number' && !isFinite(v))) return [];
    fmt = fmt || (f && f.fmt) || '';
    if (isThing(v)) return [[titleOf(v, cx), 0]];
    if (Array.isArray(v)) { const w = v.map((x) => (isThing(x) ? titleOf(x, cx) : typeof x === 'object' ? '' : String(x))).filter(Boolean); return w.length ? [[w.slice(0, 12).join(', '), 0]] : []; }
    if (typeof v === 'boolean') return [[v ? 'Yes' : 'No', 0]];
    if (typeof v === 'string') {
      if (!isDay(v)) return v ? [[v, 0]] : [];
      const n = dayNum(v) - dayNum(cx.today);
      if (fmt === 'date') return [[dayWords(v, cx.today, true), 0]];
      if (fmt === 'in') return [[inWords(n), 0]];
      if (fmt === 'ago') return [[inWords(n), 0]];
      return [[dayWords(v, cx.today), 0]];
    }
    if (!fmt && f) {
      if (f.k === 'money') fmt = (f.signed ? '+' : '') + f.unit;
      else if (f.k === 'mins') fmt = 'hm';
      else if (f.k === 'at' || f.k === 'start' || f.k === 'stop' || f.k === 'time' || f.k === 'now') fmt = 'clock';
      else if (f.k === 'rate') return [[commas(v, v % 1 ? 1 : 0), 0], ['/' + f.max, 1]];
      else if (f.k === 'num' && f.unit) { const a = Math.abs(v); return [[(v < 0 ? '\u2212' : f.signed && v > 0 ? '+' : '') + commas(a, tidyDp(a)), 0], [(f.unit === '%' ? '' : ' ') + f.unit, 1]]; }
    }
    if (fmt === 'hm') return hm(v);
    if (fmt === 'timer') { const s = Math.max(0, Math.floor(v * 60)), h = Math.floor(s / 3600); return [[(h ? h + ':' + p2(Math.floor((s % 3600) / 60)) : Math.floor(s / 60)) + ':' + p2(s % 60), 0]]; }
    if (fmt === 'clock') { const c = Math.round(clockOf(v)) % 1440; return [[p2(Math.floor(c / 60)) + ':' + p2(c % 60), 0]]; }
    if (fmt === 'day' || fmt === 'date') return v > 1e5 ? [[dayWords(ymd(new Date(v * MIN)), cx.today, fmt === 'date'), 0]] : [[commas(v, 0), 0]];
    if (fmt === 'in') return [[inWords(v > 1e5 ? dayNum(ymd(new Date(v * MIN))) - dayNum(cx.today) : Math.round(v)), 0]];
    if (fmt === 'days') return [[plural(Math.round(v), 'day'), 0]];
    if (fmt === 'ago') return [[agoWords(v > 1e5 ? cx.now / MIN - v : v), 0]];
    const m = FMT.exec(fmt) || ['', '', '', '', ''], a = Math.abs(v);
    const dp = m[3] ? (m[3].split('.')[1] || '').length : m[2] ? (Math.abs(a - Math.round(a)) < 0.005 ? 0 : 2) : m[4] === '%' ? 0 : tidyDp(a);
    const n = commas(+a.toFixed(dp), dp), nil = +a.toFixed(dp) === 0, sign = nil ? '' : v < 0 ? '\u2212' : m[1] ? '+' : '';
    const out = m[2] ? [[sign + m[2], 1], [n, 0]] : [[sign + n, 0]];
    if (m[4]) out.push([m[4] === '%' ? '%' : ' ' + m[4].trim(), 1]);
    return out;
  }

  // "saved / target" written with % is a share of one, so it is shown out of a hundred; pct(a, b) is out of a hundred already.
  // Without this a half read as "1%", which is the kind of wrong number nobody notices.
  const hundred = (t) => (t[0] === 'n' && t[1] === 100) || (t[0] === 'op' && t[1] === '*' && (hundred(t[2]) || hundred(t[3])));
  function ofOne(t, P, deep) {
    if (deep > 6) return false; const in1 = (x) => ofOne(x, P, deep + 1);
    if (t[0] === 'v' && own(P.nums, t[1])) { const q = treeOf(P.nums[t[1]]); return !q.e && in1(q.a); }
    if (t[0] === 'op') return t[1] === '/' ? !hundred(t[2]) && !hundred(t[3]) : t[1] === '??' && in1(t[2]);
    if (t[0] === 'if') return in1(t[2]) || in1(t[3]);
    return t[0] === 'call' && /^(avg|min|max|clamp|round)$/.test(t[1]) && t[2].some(in1);
  }
  const outOf = (v, tree, fmt, P) => (typeof v === 'number' && /%$/.test(fmt || '') && tree && ofOne(tree, P, 0) ? v * 100 : v);

  /* ------------------------------------------------------------------ drawings, as shapes in words */
  // "circle 120 80 20 accent breathe"   "path M0 160 Q90 130 190 150 V200 H0Z ink/.2"   "rect 0 {200-120*full} 90 200 #e9c98f in jar"
  const PATHY = /^[MmLlHhVvCcSsQqTtAaZz0-9.,-]+$/;
  const PAINTS = ['accent', 'ink', 'quiet', 'page', 'card', 'soft', 'second', 'line', 'good', 'warn', 'bad', 'white', 'black', 'band', 'none'];
  const LIFE = ['sway', 'swing', 'bob', 'twinkle', 'breathe', 'blink', 'heave', 'wave', 'orbit'];
  const NEEDS = { rect: 4, circle: 3, oval: 4, line: 4, text: 2, path: 0, beads: 2 };
  function bits(s) { // split at spaces, keeping {formulas} and 'words' whole
    const out = []; let w = '', q = false, b = 0;
    for (const c of s) {
      if (c === "'" && !b) q = !q;
      if (!q && c === '{') b++;
      if (!q && c === '}') b--;
      if (/\s/.test(c) && !q && b <= 0) { if (w) out.push(w); w = ''; } else w += c;
    }
    if (w) out.push(w);
    return out;
  }
  function paint(x) {
    const m = /^(#[0-9a-f]{3}(?:[0-9a-f]{3})?|[a-z]+)(?:\/(\d*\.?\d+))?$/i.exec(x || ''); if (!m) return null;
    const c = m[1].toLowerCase(); if (c[0] !== '#' && !PAINTS.includes(c)) return null;
    return [c, m[2] ? Math.max(0, Math.min(1, +m[2])) : 1];
  }
  function readShape(src) {
    if (typeof src !== 'string' || src.length > 1400) bad('a shape is not words, or is too long');
    const w = bits(src.trim()); let i = 0;
    const s = { k: w[i++], n: [], a: {} };
    if (s.k === 'clip') { s.name = w[i++]; if (!/^[a-z][a-z0-9]{0,12}$/.test(s.name || '')) bad('a clip has no name'); s.clip = true; s.k = w[i++]; }
    if (!own(NEEDS, s.k)) bad('"' + String(s.k).slice(0, 20) + '" is not a shape (rect, circle, oval, line, path, beads, text, clip)');
    const num = (x) => {
      if (/^-?(\d+\.?\d*|\.\d+)$/.test(x || '')) return Math.max(-5000, Math.min(5000, +x));
      const m = /^\{([\s\S]+)\}$/.exec(x || ''); if (m) { const tr = treeOf(m[1]); if (tr.e) bad(tr.e); return { f: m[1] }; }
      return bad('a number is missing in the shape "' + src.slice(0, 40) + '"');
    };
    for (let k = 0; k < NEEDS[s.k]; k++) s.n.push(num(w[i++]));
    if (s.k === 'text') { const m = /^'([\s\S]*)'$/.exec(w[i++] || ''); if (!m) bad('a text shape has no words in quotes'); const r = readTpl(m[1]); if (r.e) bad(r.e); s.words = m[1].slice(0, 120); s.size = num(w[i++]); }
    if (s.k === 'rect' && /^(\d|\{|\.)/.test(w[i] || '')) s.r = num(w[i++]);
    if (s.k === 'path' || s.k === 'beads') { let d = ''; while (i < w.length && PATHY.test(w[i])) d += (d ? ' ' : '') + w[i++]; if (!/^[Mm]/.test(d)) bad('a path must start with M in "' + src.slice(0, 40) + '"'); s.d = d; }
    if (s.clip) return s;
    s.fill = paint(w[i]); if (s.fill) i++; else if (s.k === 'line') s.fill = ['none', 1]; else bad('a shape has no colour in "' + src.slice(0, 40) + '"');
    while (i < w.length) {
      const a = w[i++];
      if (a === 'stroke') { const p = paint(w[i++]); if (!p) bad('stroke needs a colour'); s.a.stroke = p; s.a.sw = num(w[i++]); }
      else if (a === 'move') s.a.move = [num(w[i++]), num(w[i++])];
      else if (a === 'turn') s.a.turn = [num(w[i++]), num(w[i++]), num(w[i++])];
      else if (a === 'grow') s.a.grow = [num(w[i++]), num(w[i++]), num(w[i++])];
      else if (a === 'op') s.a.op = num(w[i++]);
      else if (a === 'if') s.a.show = num(w[i++]);
      else if (a === 'lit') { s.a.lit = num(w[i++]); const p = paint(w[i]); if (p) { s.a.off = p; i++; } }
      else if (a === 'in') { s.a.clip = w[i++]; if (!/^[a-z][a-z0-9]{0,12}$/.test(s.a.clip || '')) bad('"in" needs the name of a clip'); }
      else if (a === 'mid' || a === 'end') s.a.anchor = a === 'mid' ? 'middle' : 'end';
      else if (a === 'bold') s.a.bold = true;
      else if (LIFE.includes(a)) s.a.life = a;
      else bad('"' + a.slice(0, 20) + '" is not something a shape can do');
    }
    return s;
  }

  /* ------------------------------------------------------------------ what kind of answer a formula gives (checked before anything runs) */
  // P is a cleaned description: keep {id: {one, map, fields, day, name}}, lists {id: {cols, rows}}, nums {id: formula}, setMap {id: field}.
  const FN = { // what a formula can do, with the fewest and most things in its brackets
    count: [1, 1], sum: [2, 2], avg: [2, 2], max: [1, 6], min: [1, 6], last: [1, 1], first: [1, 1], best: [2, 2], least: [2, 2], distinct: [2, 2], rank: [2, 2],
    run: [1, 2], longest: [1, 2], days: [1, 1], past: [1, 1], mine: [1, 1], open: [1, 1],
    since: [1, 1], until: [1, 1], ago: [1, 1], day: [1, 1], clock: [1, 1], weekday: [1, 1], month: [1, 1], usual: [2, 2], steady: [2, 2],
    round: [1, 2], floor: [1, 1], ceil: [1, 1], abs: [1, 1], sqrt: [1, 1], sin: [1, 1], clamp: [3, 3], if: [2, 3], pct: [2, 2],
    nth: [2, 2], len: [1, 1], has: [2, 2], plural: [2, 2], group: [2, 2], lower: [1, 1],
  };
  const PERIODS = ['day', 'week', 'month', 'year', 'sofar', 'all'];
  const RESERVED = PERIODS.concat(['now', 'today', 'shown', 'none', 'true', 'false', 'yes', 'no', 'me', 'these', 'and', 'or', 'not', 'past', 'n', 'it']);
  const N = (f) => ({ t: 'num', f: f || null });
  const MINS = { k: 'mins' }, isAt = (z) => !!z.f && /^(at|start|stop)$/.test(z.f.k), isNow = (z) => !!z.f && z.f.k === 'now';
  const either = (x, y) => (x.t === y.t ? (x.f ? x : y.f ? y : x) : x.t === 'none' ? y : y.t === 'none' ? x : { t: 'any' });
  function fieldOf(P, c, id) {
    if (own(P.keep, c)) return own(P.keep[c].map, id) ? P.keep[c].map[id] : null;
    if (own(P.lists, c)) return id === 'group' ? { id: id, k: 'text' } : id === 'star' ? { id: id, k: 'yes' } : P.lists[c].cols.includes(id) ? { id: id, k: 'any' } : null;
    return null;
  }
  // What each sum and worked-out field gives is kept once found: a sum made of a sum made of a sum, seventy deep and used
  // twice each time, would otherwise be read more times than there are seconds in a year.
  const known = new WeakMap();
  const once = (P, key, fn) => { let m = known.get(P); if (!m) known.set(P, (m = new Map())); if (!m.has(key)) m.set(key, fn()); return m.get(key); };
  const nameOf = (P, c) => (own(P.keep, c) ? P.keep[c].one : c);
  // sc: {c: the kind of thing in hand, up: the scope outside it, box: inside [ ], vars: extra names}
  function kindOf(a, P, sc, seen) {
    const go = (x) => kindOf(x, P, sc, seen);
    switch (a[0]) {
      case 'n': return N();
      case 's': return { t: 'text' };
      case 'neg': return go(a[1]);
      case 'not': go(a[1]); return { t: 'yes' };
      case 'if': go(a[1]); return either(go(a[2]), go(a[3]));
      case 'op': {
        const x = go(a[2]), y = go(a[3]), o = a[1];
        if (o === 'and' || o === 'or') return { t: 'yes' };
        if (o === '=' || o === '!=' || o === '<' || o === '>' || o === '<=' || o === '>=') { if (x.t === 'list' || x.t === 'days' || y.t === 'list' || y.t === 'days') bad('a whole list is compared; count or sum it first'); return { t: 'yes' }; }
        if (o === '??') return x.t === 'none' ? y : x;
        for (const z of [x, y]) if (z.t === 'list' || z.t === 'days' || z.t === 'lines') bad('a whole list is used as a number; count or sum it first');
        if (o === '+' && (x.t === 'text' || y.t === 'text')) return { t: 'text' };
        for (const z of [x, y]) if (z.t === 'thing') bad('a whole ' + nameOf(P, z.c) + ' is used as a number; ask for one of its parts, as in x.part');
        for (const z of [x, y]) if (z.t === 'text') bad('words are used as a number');
        if (x.t === 'date' && y.t === 'date') return N();
        if (x.t === 'date' || y.t === 'date') return { t: 'date', f: null };
        if (o === '+' || o === '-') {
          if ((isAt(x) || isNow(x)) && (isAt(y) || isNow(y))) return N(MINS);
          if (isAt(x) || isNow(x) || isAt(y) || isNow(y)) return N({ k: 'at' });
          return N(x.f || y.f);
        }
        return N();
      }
      case 'v': return nameKind(a[1], P, sc, seen);
      case '.': {
        const x = go(a[1]);
        if (x.t === 'any' || x.t === 'none') return { t: 'any' };
        if (x.t !== 'thing') bad('".' + a[2] + '" is asked of something that has no parts');
        const f = fieldOf(P, x.c, a[2]); if (!f) bad('a ' + nameOf(P, x.c) + ' has no "' + a[2] + '"');
        return fieldKind(f, P, x.c, seen);
      }
      case '[': {
        const x = go(a[1]);
        if (x.t === 'days') { kindOf(a[2], P, { c: null, up: sc }, seen); return x; }
        if (x.t !== 'list') bad('[ ] comes after a list, as in ' + (Object.keys(P.keep)[0] || 'things') + '[day]');
        if (a[2][0] === 'n') bad('[ ] holds a test, not a place in the list; use nth, last or first');
        kindOf(a[2], P, { c: x.c, up: sc, box: true }, seen);
        return x;
      }
      case 'call': return callKind(a, P, sc, seen);
    }
    return { t: 'any' };
  }
  function fieldKind(f, P, c, seen) {
    if (f.k === 'calc') {
      const key = c + '.' + f.id; seen = seen || [];
      if (seen.includes(key)) bad('"' + f.id + '" is worked out from itself');
      return once(P, '.' + key, () => { const r = kindOf(treeOf(f.f).a, P, { c: c, up: null }, seen.concat(key)); return f.fmt ? { t: r.t, f: { k: 'calc', fmt: f.fmt }, c: r.c } : r; });
    }
    if (/^(num|money|mins|rate|at|start|stop|time)$/.test(f.k)) return N(f);
    if (f.k === 'date') return { t: 'date', f: f };
    if (f.k === 'yes') return { t: 'yes' };
    if (f.k === 'of') return { t: 'thing', c: f.to };
    if (f.k === 'many') return { t: 'list', c: f.to, many: true };
    if (f.k === 'lines' || f.k === 'picks') return { t: 'lines' };
    return { t: f.k === 'any' ? 'any' : 'text' };
  }
  // A sum with a name ("what this child has had spent on them") is about the nearest thing in hand that it says something
  // about: inside max(subjects, tot) that is each subject in turn, not the one whose row is being drawn. (22 December: every
  // bar in the revision app read as full, because each subject was held against itself.) What it says something about is
  // found by reading it once with that kind of thing in hand and noting whether the thing was used.
  let touch = false;
  function leans(P, id, c, seen) {
    return once(P, '~' + id + '|' + c, () => { const was = touch; touch = false; let r = false; try { const t = treeOf(P.nums[id]); if (!t.e) { kindOf(t.a, P, { c: c, up: null, root: true }, (seen || []).concat(id)); r = touch; } } catch (e) { r = false; } touch = was; return r; });
  }
  function nameKind(id, P, sc, seen) {
    for (let s = sc; s; s = s.up) {
      if (s.vars && own(s.vars, id)) return s.vars[id];
      if (s.c) { const f = fieldOf(P, s.c, id); if (f || id === 'n') { if (s.root) touch = true; return f ? fieldKind(f, P, s.c, seen) : N(); } }
    }
    if (id === 'me') { let c = null; for (let s = sc; s; s = s.up) if (s.c) { c = s.c; if (s.root) touch = true; } if (!c) bad('"me" is used where there is no thing in hand'); return { t: 'thing', c: c }; }
    if (id === 'now') return N({ k: 'now' });
    if (id === 'today' || id === 'shown') return { t: 'date' };
    if (id === 'none') return { t: 'none' };
    if (id === 'true' || id === 'false' || id === 'yes' || id === 'no') return { t: 'yes' };
    if (PERIODS.includes(id)) { let s = sc; while (s && !s.box) s = s.up; if (!s) bad('"' + id + '" is only used inside [ ], as in ' + (Object.keys(P.keep)[0] || 'things') + '[' + id + ']'); return { t: 'yes' }; }
    if (own(P.nums, id)) {
      seen = seen || []; if (seen.includes(id)) bad('"' + id + '" is worked out from itself');
      let c = null, vars; for (let s = sc; s; s = s.up) { if (!c && s.c && leans(P, id, s.c, seen)) { c = s.c; if (s.root) touch = true; } if (s.vars) vars = Object.assign({}, s.vars, vars); }
      const tr = treeOf(P.nums[id]); if (tr.e) bad(tr.e);
      return once(P, id + '|' + (c || '') + '|' + (vars ? JSON.stringify(vars) : ''), () => kindOf(tr.a, P, { c: c, up: null, vars: vars }, seen.concat(id)));
    }
    if (own(P.setMap, id)) return fieldKind(P.setMap[id], P, null, seen);
    if (own(P.keep, id) || own(P.lists, id)) return { t: 'list', c: id };
    return bad('nothing is called "' + id + '"');
  }
  function callKind(a, P, sc, seen) {
    const f = a[1], g = a[2], go = (x) => kindOf(x, P, sc, seen);
    if (!own(FN, f)) bad('"' + f + '( )" is not something a formula can do');
    if (g.length < FN[f][0] || g.length > FN[f][1]) bad('"' + f + '( )" was given ' + g.length + (g.length === 1 ? ' thing' : ' things') + ', and takes ' + FN[f][0] + (FN[f][1] > FN[f][0] ? ' to ' + FN[f][1] : ''));
    const list = (x) => { const k = go(x); if (k.t !== 'list' && k.t !== 'days' && k.t !== 'lines') bad('"' + f + '( )" needs a list first'); return k; };
    const inside = (k, x) => kindOf(x, P, k.t === 'list' ? { c: k.c, up: sc } : { c: null, up: sc, vars: k.t === 'lines' ? { it: { t: 'text' } } : undefined }, seen);
    const perDay = (x) => kindOf(x, P, { c: null, up: sc }, seen);
    const isSpan = (x) => x[0] === 'v' && /^(week|month|year)$/.test(x[1]);
    switch (f) {
      case 'count': list(g[0]); return N();
      case 'len': go(g[0]); return N();
      case 'sum': case 'avg': { const v = inside(list(g[0]), g[1]); if (!/^(num|any|yes|none)$/.test(v.t)) bad('"' + f + '( )" needs a number to add up'); return N(v.f && !isAt(v) && !isNow(v) ? v.f : null); }
      case 'max': case 'min': {
        const k = go(g[0]);
        if ((k.t === 'list' || k.t === 'days') && g.length === 2) return inside(k, g[1]);
        let out = k; g.forEach((x) => { const y = go(x); if (y.t === 'list' || y.t === 'days') bad('"' + f + '( )" of a list needs the number to look at: ' + f + '(' + (Object.keys(P.keep)[0] || 'list') + ', number)'); if (!out.f && y.f) out = y; });
        return out;
      }
      case 'last': case 'first': case 'best': case 'least': { const k = list(g[0]); if (g[1]) inside(k, g[1]); return k.t === 'list' ? { t: 'thing', c: k.c } : k.t === 'lines' ? { t: 'text' } : { t: 'any' }; }
      case 'distinct': case 'rank': inside(list(g[0]), g[1]); return N();
      case 'run': case 'longest': perDay(g[0]); if (g[1]) go(g[1]); return N();
      case 'days': if (!isSpan(g[0])) { const k = go(g[0]); if (k.t !== 'num' && k.t !== 'any') bad('days( ) takes a number, week, month or year'); } return { t: 'days' };
      case 'past': go(g[0]); return { t: 'yes' };
      case 'mine': case 'open': {
        const c = g[0][0] === 'v' ? g[0][1] : ''; if (!own(P.keep, c)) bad(f + '( ) takes the name of something kept');
        if (f === 'open') { if (!P.keep[c].fields.some((x) => x.k === 'stop')) bad('open( ) is for things with a start and a stop, and ' + c + ' has none'); return { t: 'thing', c: c }; }
        let ok = false; for (let s = sc; s && !ok; s = s.up) if (s.c) { ok = P.keep[c].fields.some((x) => (x.k === 'of' || x.k === 'many') && x.to === s.c); if (ok && s.root) touch = true; }
        if (!ok) bad('mine(' + c + ') is used where nothing in hand has ' + c + ' of its own');
        return { t: 'list', c: c };
      }
      case 'since': go(g[0]); return N(MINS);
      case 'until': case 'ago': go(g[0]); return N();
      case 'day': go(g[0]); return { t: 'date' };
      case 'clock': go(g[0]); return N({ k: 'time' });
      case 'usual': inside(list(g[0]), g[1]); return N({ k: 'time' });
      case 'steady': inside(list(g[0]), g[1]); return N(MINS);
      case 'weekday': case 'month': case 'plural': case 'lower': g.forEach(go); return { t: 'text' };
      case 'group': go(g[0]); if (g[1][0] !== 'v' || !own(P.lists, g[1][1])) bad('group( ) takes a word and the name of a built-in list'); return { t: 'text' };
      case 'round': case 'floor': case 'ceil': case 'abs': case 'clamp': { const k = go(g[0]); g.slice(1).forEach(go); if (k.t === 'list' || k.t === 'thing') bad('"' + f + '( )" needs a number'); return k.t === 'num' ? k : N(); }
      case 'pct': g.forEach(go); return N({ k: 'calc', fmt: '0%' });
      case 'sqrt': case 'sin': go(g[0]); return N();
      case 'nth': { const k = list(g[0]); go(g[1]); return k.t === 'lines' ? { t: 'text' } : k.t === 'list' ? { t: 'thing', c: k.c } : { t: 'any' }; }
      case 'has': g.forEach(go); return { t: 'yes' };
      case 'if': go(g[0]); return either(go(g[1]), g[2] ? go(g[2]) : { t: 'none' });
    }
    return { t: 'any' };
  }

  /* ------------------------------------------------------------------ working a formula out */
  // A thing on the screen: {c: what kind, id, r: what is saved for it, n: how many (in a "many" field)}.
  class Thing { constructor(c, id, r, n) { this.c = c; this.id = id; this.r = r; if (n !== undefined) this.n = n; } }
  const isThing = (v) => v instanceof Thing;
  // Steps one drawing of the screen may take: far more than years of entries need, and a stop for a formula that never ends.
  const WORK = 4e6;
  class Cx {
    constructor(P, S, now) { this.P = P; this.S = S; this.now = now || Date.now(); this.today = ymd(new Date(this.now)); this.day = this.today; this.left = WORK; this.memo = new Map(); this.cols = new Map(); this.idx = new Map(); this.ids = new Map(); }
    all(c) {
      let out = this.cols.get(c); if (out) return out; out = [];
      if (own(this.P.keep, c)) out = (Array.isArray(this.S.e[c]) ? this.S.e[c] : []).map((r) => new Thing(c, r.id, r));
      else if (own(this.P.lists, c)) out = this.P.lists[c].rows.map((r) => new Thing(c, r.id, r));
      this.cols.set(c, out); return out;
    }
    byDay(c) {
      let m = this.idx.get(c); if (m) return m; m = new Map();
      this.all(c).forEach((x) => { const d = dayOf(x, this); if (d) { const l = m.get(d); if (l) l.push(x); else m.set(d, [x]); } });
      this.idx.set(c, m); return m;
    }
    find(c, id) { let m = this.ids.get(c); if (!m) { m = new Map(); this.all(c).forEach((x) => m.set(x.id, x)); this.ids.set(c, m); } return m.get(id) || null; }
  }
  const dayField = (P, c) => (own(P.keep, c) && P.keep[c].day ? P.keep[c].map[P.keep[c].day] : null);
  function dayOf(x, cx) {
    const f = dayField(cx.P, x.c); if (!f) return null;
    const v = f.k === 'calc' ? get(x, f.id, cx) : x.r[f.id];
    if (isDay(v)) return v;
    return typeof v === 'number' && isFinite(v) ? ymd(new Date(f.k === 'calc' ? v * MIN : v)) : null;
  }
  function whenOf(x, cx) { // a number to put things in order by: the moment or the day, then when it was written down
    const f = dayField(cx.P, x.c), t = +(x.r.t || 0) / 1e14; if (!f) return t;
    const v = f.k === 'calc' ? get(x, f.id, cx) : x.r[f.id];
    if (isDay(v)) return dayNum(v) * 1440 + t;
    if (typeof v === 'number') return (f.k === 'calc' ? v : v / MIN) + t;
    const o = cx.P.keep[x.c].fields.find((q) => q.k === 'start'); // still running: placed by when it started
    return o && typeof x.r[o.id] === 'number' ? x.r[o.id] / MIN + t : t;
  }
  function get(x, id, cx) {
    if (id === 'n' && x.n !== undefined) return x.n;
    if (own(cx.P.lists, x.c)) { const v = own(x.r, id) ? x.r[id] : null; return v === '' ? null : v; }
    const f = fieldOf(cx.P, x.c, id); if (!f) return null;
    if (f.k === 'calc') {
      const key = '.' + x.c + '.' + x.id + '.' + id + '|' + cx.day; if (cx.memo.has(key)) return cx.memo.get(key);
      cx.memo.set(key, null); const v = work(treeOf(f.f).a, cx, { it: x, up: null, day: cx.day }); cx.memo.set(key, v); return v;
    }
    const v = own(x.r, id) ? x.r[id] : null;
    if (v === undefined || v === null || v === '') return null;
    if (f.k === 'at' || f.k === 'start' || f.k === 'stop') return typeof v === 'number' && isFinite(v) ? v / MIN : null;
    if (f.k === 'of') return typeof v === 'string' ? cx.find(f.to, v) : null;
    if (f.k === 'many') return (Array.isArray(v) ? v : []).map((q) => { const y = q && cx.find(f.to, q.id); return y ? new Thing(y.c, y.id, y.r, +q.n || 1) : null; }).filter(Boolean);
    if (f.k === 'photo') return v ? 'photo' : null;
    return v;
  }
  function titleOf(x, cx) {
    if (own(cx.P.lists, x.c)) return String(x.r[cx.P.lists[x.c].cols[0]] || '');
    const K = cx.P.keep[x.c]; if (!K) return '';
    const t = K.name && x.r[K.name]; if (typeof t === 'string' && t) return t;
    const l = K.fields.find((f) => f.k === 'of'); if (l) { const y = get(x, l.id, cx); if (isThing(y)) return titleOf(y, cx); }
    return capital(K.one);
  }
  function same(a, b, cx) {
    if (a === null || a === undefined) return b === null || b === undefined;
    if (b === null || b === undefined) return false;
    if (isThing(a) && isThing(b)) return a.id === b.id && a.c === b.c;
    if (isThing(a)) return same(titleOf(a, cx), b, cx);
    if (isThing(b)) return same(a, titleOf(b, cx), cx);
    if (Array.isArray(a)) return a.some((x) => same(x, b, cx));
    if (typeof a === 'boolean' || typeof b === 'boolean') return truthy(a) === truthy(b);
    if (typeof a === 'string' && typeof b === 'string') return a.trim().toLowerCase() === b.trim().toLowerCase();
    return a === b;
  }
  const truthy = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v !== '' && v !== 'No' : !!v);
  const num = (v) => (typeof v === 'number' ? (isFinite(v) ? v : null) : typeof v === 'boolean' ? (v ? 1 : 0) : null);
  // The first and last day a period word covers, round the day being shown.
  function span(p, day) {
    if (p === 'week') { const a = weekOf(day); return [a, addDays(a, 6)]; }
    if (p === 'month') return [day.slice(0, 8) + '01', day.slice(0, 8) + '31'];
    if (p === 'year') return [day.slice(0, 5) + '01-01', day.slice(0, 5) + '12-31'];
    if (p === 'sofar') return ['0000-00-00', day]; // everything up to the day shown, for a running total
    return [day, day];
  }
  function inPeriod(x, p, day, cx) { if (p === 'all') return true; const d = dayOf(x, cx); if (!d) return false; const s = span(p, day); return d >= s[0] && d <= s[1]; }
  function dayList(what, cx, day) { // days(7): the seven days up to the one shown; days(month): the month's days so far
    const out = []; let from, to = day;
    if (typeof what === 'string') { const s = span(what, day); from = s[0]; to = s[1] < cx.today ? s[1] : cx.today < from ? s[1] : cx.today; if (!isDay(to) || dayNum(to) - dayNum(from) > 366) to = day; if (what === 'month') { const last = addDays(addDays(from, 31).slice(0, 8) + '01', -1); if (to > last) to = last; } }
    else from = addDays(day, 1 - Math.max(0, Math.min(400, Math.round(what || 0))));
    for (let d = from, i = 0; d <= to && i < 400; i++, d = addDays(d, 1)) out.push({ _day: d });
    out.days = true; return out;
  }
  // [week and side = 'Left']: the period comes from an index of days, so years of entries stay quick
  function pickPeriod(a) {
    if (a[0] === 'v' && PERIODS.includes(a[1])) return [a[1], null];
    if (a[0] === 'op' && a[1] === 'and') {
      const l = pickPeriod(a[2]); if (l) return [l[0], l[1] ? ['op', 'and', l[1], a[3]] : a[3]];
      const r = pickPeriod(a[3]); if (r) return [r[0], r[1] ? ['op', 'and', a[2], r[1]] : a[2]];
    }
    return null;
  }
  const shadowed = (id, cx, sc) => { for (let s = sc; s; s = s.up) if (s.it && s.it.c && fieldOf(cx.P, s.it.c, id)) return true; return false; };
  // sc: {it: the thing in hand, up: the scope outside it, day: the day being shown, box: inside [ ], vars: extra names}
  function work(a, cx, sc) {
    if (--cx.left < 0) return null;
    switch (a[0]) {
      case 'n': case 's': return a[1];
      case 'neg': { const v = num(work(a[1], cx, sc)); return v === null ? null : -v; }
      case 'not': return !truthy(work(a[1], cx, sc));
      case 'if': return truthy(work(a[1], cx, sc)) ? work(a[2], cx, sc) : work(a[3], cx, sc);
      case 'op': return op(a, cx, sc);
      case 'v': return named(a[1], cx, sc);
      case '.': { const x = work(a[1], cx, sc); return isThing(x) ? get(x, a[2], cx) : null; }
      case '[': {
        const src = a[1], per = src[0] === 'v' && own(cx.P.keep, src[1]) && !shadowed(src[1], cx, sc) ? pickPeriod(a[2]) : null;
        let list, rest = a[2];
        if (per && per[0] !== 'all') {
          const ix = cx.byDay(src[1]); rest = per[1]; list = [];
          if (per[0] === 'day') list = ix.get(sc.day) || [];
          else { const s = span(per[0], sc.day); ix.forEach((l, d) => { if (d >= s[0] && d <= s[1]) for (const x of l) list.push(x); }); }
        } else list = work(src, cx, sc);
        if (!Array.isArray(list) || !rest) return Array.isArray(list) ? list : null;
        const out = list.filter((x) => truthy(x && x._day ? work(rest, cx, { it: null, up: sc, day: x._day }) : work(rest, cx, { it: x, up: sc, day: sc.day, box: true })));
        if (list.days) out.days = true;
        return out;
      }
      case 'call': return call(a, cx, sc);
    }
    return null;
  }
  function op(a, cx, sc) {
    const o = a[1];
    if (o === 'and') return truthy(work(a[2], cx, sc)) && truthy(work(a[3], cx, sc));
    if (o === 'or') return truthy(work(a[2], cx, sc)) || truthy(work(a[3], cx, sc));
    const x = work(a[2], cx, sc);
    if (o === '??') return x === null || x === undefined || x === '' ? work(a[3], cx, sc) : x;
    const y = work(a[3], cx, sc);
    if (o === '=') return same(x, y, cx);
    if (o === '!=') return !same(x, y, cx);
    if (o === '<' || o === '>' || o === '<=' || o === '>=') {
      const both = typeof x === 'string' && typeof y === 'string', p = both ? x : num(x), q = both ? y : num(y);
      if (p === null || q === null) return false;
      return o === '<' ? p < q : o === '>' ? p > q : o === '<=' ? p <= q : p >= q;
    }
    if (isDay(x) || isDay(y)) {
      if (isDay(x) && isDay(y)) return o === '-' ? dayNum(x) - dayNum(y) : null;
      const n = num(isDay(x) ? y : x); if (n !== null && (o === '+' || o === '-')) return addDays(isDay(x) ? x : y, Math.max(-40000, Math.min(40000, o === '-' ? -n : n)));
    }
    if (o === '+' && (typeof x === 'string' || typeof y === 'string')) { const s = (v) => (v === null || v === undefined ? '' : isThing(v) ? titleOf(v, cx) : String(v)); return s(x) + s(y); }
    const p = num(x), q = num(y); if (p === null || q === null) return null;
    const r = o === '+' ? p + q : o === '-' ? p - q : o === '*' ? p * q : !q ? null : o === '/' ? p / q : ((p % q) + q) % q;
    return r === null || !isFinite(r) ? null : r;
  }
  function named(id, cx, sc) {
    for (let s = sc; s; s = s.up) {
      if (s.vars && own(s.vars, id)) return s.vars[id];
      if (s.it && s.it.c) { if (id === 'n' && s.it.n !== undefined) return s.it.n; if (fieldOf(cx.P, s.it.c, id)) return get(s.it, id, cx); }
    }
    if (id === 'now') return cx.now / MIN;
    if (id === 'today') return cx.today;
    if (id === 'shown') return sc.day;
    if (id === 'none') return null;
    if (id === 'true' || id === 'yes') return true;
    if (id === 'false' || id === 'no') return false;
    if (id === 'me') { let me = null; for (let s = sc; s; s = s.up) if (s.it) me = s.it; return me; }
    if (PERIODS.includes(id)) { for (let s = sc; s; s = s.up) if (s.box && s.it) return inPeriod(s.it, id, s.day, cx); return null; }
    if (own(cx.P.nums, id)) {
      let me = null, vars; for (let s = sc; s; s = s.up) { if (!me && s.it && s.it.c && leans(cx.P, id, s.it.c)) me = s.it; if (s.vars) vars = Object.assign({}, s.vars, vars); }
      const key = vars ? '' : id + '|' + sc.day + '|' + (me ? me.c + '.' + me.id : '');
      if (key && cx.memo.has(key)) return cx.memo.get(key);
      if (key) cx.memo.set(key, null); // a number that leads back to itself reads as nothing rather than going round for ever
      const v = work(treeOf(cx.P.nums[id]).a, cx, { it: me, up: null, day: sc.day, vars: vars });
      if (key) cx.memo.set(key, v);
      return v;
    }
    if (own(cx.P.setMap, id)) return setting(id, cx);
    if (own(cx.P.keep, id) || own(cx.P.lists, id)) return cx.all(id);
    return null;
  }
  function setting(id, cx) {
    const f = cx.P.setMap[id], v = own(cx.S.set, id) ? cx.S.set[id] : null;
    if (v !== undefined && v !== null && v !== '') return f.k === 'at' ? v / MIN : f.k === 'of' ? cx.find(f.to, v) : v;
    return f.usual === undefined ? null : f.usual;
  }
  function each(L, cx, sc, a, fn) {
    for (const x of L) {
      if (cx.left < 0) return;
      fn(x && x._day ? work(a, cx, { it: null, up: sc, day: x._day }) : work(a, cx, isThing(x) ? { it: x, up: sc, day: sc.day } : { it: null, up: sc, day: sc.day, vars: { it: x } }), x);
    }
  }
  function call(a, cx, sc) {
    const f = a[1], g = a[2], v = (i) => work(g[i], cx, sc), n = (i) => num(v(i)), L = (i) => { const x = v(i); return Array.isArray(x) ? x : []; };
    const toDay = (x) => (isDay(x) ? x : typeof x === 'number' ? ymd(new Date(x * MIN)) : null);
    switch (f) {
      case 'count': return L(0).length;
      case 'len': { const x = v(0); return x === null ? 0 : x.length || 0; }
      case 'sum': { let t = 0; each(L(0), cx, sc, g[1], (x) => { x = num(x); if (x !== null) t += x; }); return t; }
      case 'avg': { let t = 0, k = 0; each(L(0), cx, sc, g[1], (x) => { x = num(x); if (x !== null) { t += x; k++; } }); return k ? t / k : null; }
      case 'max': case 'min': {
        let b = null; const see = (x) => { if (x === null || x === undefined || typeof x === 'object' || typeof x === 'boolean') return; if (b === null || (f === 'max' ? x > b : x < b)) b = x; };
        const x0 = v(0); if (Array.isArray(x0)) { if (g[1]) each(x0, cx, sc, g[1], see); return b; }
        see(x0); for (let i = 1; i < g.length; i++) see(v(i)); return b;
      }
      case 'last': case 'first': { const l = L(0); if (!l.length) return null; if (!isThing(l[0])) return f === 'last' ? l[l.length - 1] : l[0]; let b = null, bw = 0; for (const x of l) { const w = whenOf(x, cx); if (b === null || (f === 'last' ? w >= bw : w < bw)) { b = x; bw = w; } } return b; }
      case 'best': case 'least': { let b = null, bw = 0; each(L(0), cx, sc, g[1], (y, x) => { y = num(y); if (y !== null && (b === null || (f === 'best' ? y > bw : y < bw))) { b = x; bw = y; } }); return b; }
      case 'distinct': { const s = new Set(); each(L(0), cx, sc, g[1], (y) => { if (y !== null && y !== undefined && y !== '') s.add(isThing(y) ? y.c + ':' + y.id : String(y).toLowerCase()); }); return s.size; }
      case 'rank': { let me = null; for (let s = sc; s && !me; s = s.up) me = s.it; if (!me) return null; let my = null; const all = []; each(L(0), cx, sc, g[1], (y, x) => { y = num(y) || 0; all.push(y); if (isThing(x) && x.id === me.id) my = y; }); return my === null ? null : 1 + all.filter((y) => y > my).length; }
      case 'run': return runs(g[0], g[1] ? n(1) || 0 : 0, cx, sc, sc.day).n;
      case 'longest': return runs(g[0], g[1] ? n(1) || 0 : 0, cx, sc, cx.today).best;
      case 'days': return dayList(g[0][0] === 'v' && /^(week|month|year)$/.test(g[0][1]) ? g[0][1] : n(0), cx, sc.day);
      case 'past': { const k = n(0) || 0; for (let s = sc; s; s = s.up) if (s.box && s.it) { const d = dayOf(s.it, cx); return !!d && d <= s.day && d > addDays(s.day, -k); } return null; }
      case 'mine': return mine(g[0][1], cx, sc);
      case 'open': return openOne(g[0][1], cx);
      case 'since': { const x = v(0); return isDay(x) ? (dayNum(cx.today) - dayNum(x)) * 1440 : typeof x === 'number' ? cx.now / MIN - x : null; }
      case 'until': { const d = toDay(v(0)); return d ? dayNum(d) - dayNum(cx.today) : null; }
      case 'ago': { const d = toDay(v(0)); return d ? dayNum(cx.today) - dayNum(d) : null; }
      case 'day': return toDay(v(0));
      case 'clock': return clockOf(v(0));
      case 'weekday': { const d = toDay(v(0)); return d ? dayDate(d).toLocaleDateString('en-GB', { weekday: 'long' }) : null; }
      case 'month': { const d = toDay(v(0)); return d ? dayDate(d).toLocaleDateString('en-GB', { month: 'long' }) : null; }
      case 'usual': case 'steady': { // the middle of some times of day, going round midnight, and how far from it they usually are
        const xs = []; each(L(0), cx, sc, g[1], (y) => { const c = clockOf(y); if (c !== null) xs.push(c); }); if (!xs.length) return null;
        let s = 0, c = 0; xs.forEach((m) => { s += Math.sin((m / 1440) * 2 * Math.PI); c += Math.cos((m / 1440) * 2 * Math.PI); });
        const u = ((Math.atan2(s, c) / (2 * Math.PI)) * 1440 + 1440) % 1440; if (f === 'usual') return u;
        return xs.reduce((t, m) => { const d = Math.abs(m - u); return t + Math.min(d, 1440 - d); }, 0) / xs.length;
      }
      case 'round': { const x = n(0), d = g[1] ? n(1) || 0 : 0; if (x === null) return null; if (d > 3) return Math.round(x / d) * d; const p = Math.pow(10, Math.max(0, d)); return Math.round(x * p) / p; }
      case 'floor': { const x = n(0); return x === null ? null : Math.floor(x + 1e-9); }
      case 'ceil': { const x = n(0); return x === null ? null : Math.ceil(x - 1e-9); }
      case 'abs': { const x = n(0); return x === null ? null : Math.abs(x); }
      case 'sqrt': { const x = n(0); return x === null || x < 0 ? null : Math.sqrt(x); }
      case 'sin': { const x = n(0); return x === null ? null : Math.sin(x); }
      case 'clamp': { const x = n(0), l = n(1), h = n(2); return x === null ? null : Math.max(l === null ? x : l, Math.min(h === null ? x : h, x)); }
      case 'if': return truthy(v(0)) ? v(1) : g[2] ? v(2) : null;
      case 'pct': { const x = n(0), y = n(1); return x === null || !y ? 0 : (x / y) * 100; }
      case 'nth': { const l = L(0), i = n(1); return l.length && i !== null ? l[((Math.floor(i) % l.length) + l.length) % l.length] : null; }
      case 'has': { const l = v(0), x = v(1); if (Array.isArray(l)) return l.some((y) => same(y, x, cx)); return typeof l === 'string' && typeof x === 'string' ? l.toLowerCase().includes(x.toLowerCase()) : false; }
      case 'plural': { const x = n(0); return x === null ? null : plural(x, v(1)); }
      case 'lower': { const x = v(0); return x === null ? null : (isThing(x) ? titleOf(x, cx) : String(x)).toLowerCase(); }
      case 'group': return groupOf(v(0), g[1][1], cx);
    }
    return null;
  }
  // Days in a row that pass a test, up to a day: { n: the run then, best: the longest one }. Today not done yet never breaks it.
  // "forgive" lets that many days of each week, Monday to Sunday, be missed: they add nothing and break nothing. It counts from
  // the first day on, just as UI.streak in kit/v1/kit.js does, so one of our own apps and a described one never give two
  // answers for the same days (kit/plan/sums.mjs holds the two against each other).
  function runs(a, forgive, cx, sc, to) {
    const r = { n: 0, best: 0 }, used = new Map(); let d = firstDay(cx); if (!d) return r;
    for (let i = 0; d <= to && i < 1500 && cx.left > 0; i++, d = addDays(d, 1)) {
      if (truthy(work(a, cx, { it: null, up: sc, day: d }))) { if (++r.n > r.best) r.best = r.n; continue; }
      if (d === cx.today) break;
      const w = weekOf(d), had = used.get(w) || 0;
      if (r.n && had < forgive) used.set(w, had + 1); else r.n = 0;
    }
    return r;
  }
  function firstDay(cx) { // the day the app was first used, or the earliest thing written down since
    if (cx._first !== undefined) return cx._first;
    let m = isDay(cx.S.born) ? cx.S.born : null;
    for (const c in cx.P.keep) cx.byDay(c).forEach((l, d) => { if (d <= cx.today && (!m || d < m)) m = d; });
    const far = addDays(cx.today, -1499); return (cx._first = m && m < far ? far : m);
  }
  function mine(c, cx, sc) { // the presents of this child, the sessions of this subject
    for (let s = sc; s; s = s.up) {
      if (!s.it || !s.it.c) continue;
      const l = cx.P.keep[c].fields.filter((f) => (f.k === 'of' || f.k === 'many') && f.to === s.it.c); if (!l.length) continue;
      const key = '*' + c + '|' + s.it.c + '.' + s.it.id; if (cx.memo.has(key)) return cx.memo.get(key);
      const id = s.it.id, out = cx.all(c).filter((x) => l.some((f) => { const v = own(x.r, f.id) ? x.r[f.id] : null; return f.k === 'of' ? v === id : Array.isArray(v) && v.some((q) => q && q.id === id); }));
      cx.memo.set(key, out); return out;
    }
    return [];
  }
  function openOne(c, cx) { // the one that has started and not stopped (a feed, a night)
    const K = cx.P.keep[c], a = K.fields.find((f) => f.k === 'start'), b = K.fields.find((f) => f.k === 'stop'); if (!a || !b) return null;
    const l = cx.all(c); for (let i = l.length - 1; i >= 0; i--) if (typeof l[i].r[a.id] === 'number' && !l[i].r[b.id]) return l[i];
    return null;
  }
  function groupOf(w, list, cx) { // which part of a built-in list a word belongs to: "2 red onions" is Fruit and veg
    if (isThing(w)) w = titleOf(w, cx); if (typeof w !== 'string') return null;
    const l = cx.P.lists[list], s = ' ' + w.toLowerCase().replace(/[^a-z]+/g, ' ') + ' '; let hit = null, len = 0;
    for (const r of l.rows) { const k = String(r[l.cols[0]] || '').toLowerCase(); if (k.length > len && (s.includes(' ' + k + ' ') || s.includes(' ' + k + 's ') || s.includes(' ' + k + 'es '))) { hit = r.group; len = k.length; } }
    return hit;
  }

  /* ------------------------------------------------------------------ what a screen asks for: a value, and words with values in them */
  const value = (src, cx, it, vars, day) => { const t = treeOf(src); return t.e ? null : work(t.a, cx, { it: it || null, up: null, day: day || cx.day, vars: vars }); };
  const kindsOf = (vars) => { const o = {}; for (const k in vars) { const v = vars[k]; o[k] = isThing(v) ? { t: 'thing', c: v.c } : Array.isArray(v) ? (isThing(v[0]) ? { t: 'list', c: v[0].c } : { t: 'lines' }) : typeof v === 'number' ? N() : isDay(v) ? { t: 'date' } : { t: 'text' }; } return o; };
  const kinds = new Map();
  const kindOfTree = (tree, src, P, c, vars) => { // cached: the same words are drawn again and again
    const key = src + '\u0001' + (c || '') + '\u0001' + (vars ? JSON.stringify(kindsOf(vars)) : ''); if (kinds.has(key)) return kinds.get(key);
    let k = null; try { k = kindOf(tree, P, { c: c || null, up: null, vars: vars ? kindsOf(vars) : undefined }, []); } catch (e) { k = null; }
    return keepIn(kinds, key, k);
  };
  const kindFor = (src, P, c, vars) => { const t = treeOf(src); return t.e ? null : kindOfTree(t.a, src, P, c, vars); };
  // The words, in pieces [words, is a unit]. When every formula in them comes out empty there is nothing to say: [].
  // Words given as a list (closed.js joins it with \ue000) are read one by one, and one with nothing to show in it is left out: "Left, 90 ml".
  function pieces(src, cx, it, vars, day) {
    src = String(src == null ? '' : src);
    if (src.includes('\ue000')) { const out = []; src.split('\ue000').forEach((s) => { const p = pieces1(s, cx, it, vars, day, true); if (p.length) out.push(...(out.length ? [[', ', 0]] : []), ...p); }); return out; }
    return pieces1(src, cx, it, vars, day, false);
  }
  function pieces1(src, cx, it, vars, day, whole) {
    const t = readTpl(src); if (t.e) return [];
    const out = []; let asked = 0, got = 0;
    t.parts.forEach((p, i) => {
      if (typeof p === 'string') { out.push([p, 0]); return; }
      asked++;
      const v = outOf(work(p[0], cx, { it: it || null, up: null, day: day || cx.day, vars: vars }), p[0], p[1], cx.P);
      const k = p[1] ? null : kindOfTree(p[0], src + '\u0002' + i, cx.P, it ? it.c : null, vars);
      const s = show(v, p[1], cx, k && k.f); if (s.length) got++; else if (p[0][0] !== 'if' && ((k && (k.t === 'num' || k.t === 'date')) || p[1])) s.push(['\u2013', 0]); // a number that is not there yet reads as a dash; "a ? b : none" chose to say nothing
      out.push(...s);
    });
    return asked && (whole ? got < asked : !got) ? [] : out;
  }
  const words = (src, cx, it, vars, day) => pieces(src, cx, it, vars, day).map((p) => p[0]).join('').replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').trim();

  return { Bad, bad, own, isObj, ymd, isDay, dayDate, dayNum, addDays, weekOf, span, clockOf, MIN, parse, treeOf, readTpl, readField, goodFmt, show, outOf, plural, manyOf, readShape, paint, PAINTS, KINDS, RESERVED, FN, kindOf, kindFor, fieldOf, fieldKind, Thing, isThing, Cx, work, get, dayOf, whenOf, titleOf, same, truthy, num, value, words, pieces, openOne, mine, groupOf, setting, tidy, spaced, capital, hm, dayWords, inWords, p2 };
})();
export { PlanCore };
