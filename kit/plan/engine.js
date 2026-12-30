// The plan engine (22 December 2026): draws and runs an app from a checked description (src/lib/planapp.ts puts it in the page
// as data, in <script type="application/json" id="plan">). Everything here is ours and ships inside Everything; the
// description only says what to keep, what adds up to what, which blocks to show and how it looks. Built on kit/v1.
//
// How it works: every block turns the saved things into words of HTML (all escaped here), a screen is drawn again after
// every change, and only what is different is touched on the page (morph), so numbers, bars and drawings move to their new
// place instead of the screen blinking. Taps go through one listener and a list of named actions.
(async function () {
  'use strict';
  const C = PlanCore, UI = window.UI, doc = document, root = doc.documentElement, host = window.host || {};
  const $ = (id) => doc.getElementById(id);
  const esc = UI.esc, icon = (n, c) => UI.icon(n, c);
  const uid = () => Math.random().toString(36).slice(2, 10);
  const P = JSON.parse($('plan').textContent);
  P.setMap = {}; P.set.forEach((f) => { P.setMap[f.id] = f; });
  for (const c in P.keep) { const K = P.keep[c]; K.map = {}; K.fields.forEach((f) => { K.map[f.id] = f; }); }
  const L = P.look, KEY = 'plan';

  /* ================================================================== what is saved */
  let S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  const fresh = !C.isObj(S);
  const sound = (s) => { // whatever was saved, made safe to read: lists of things with an id each
    const o = C.isObj(s) ? s : {}, out = { v: 1, born: C.isDay(o.born) ? o.born : C.ymd(new Date()), set: C.isObj(o.set) ? o.set : {}, e: {}, picks: C.isObj(o.picks) ? o.picks : {}, own: C.isObj(o.own) ? o.own : {}, asked: o.asked === true };
    for (const c in P.keep) out.e[c] = (C.isObj(o.e) && Array.isArray(o.e[c]) ? o.e[c] : []).filter((x) => C.isObj(x) && typeof x.id === 'string');
    for (const c in (C.isObj(o.e) ? o.e : {})) if (!out.e[c] && Array.isArray(o.e[c])) out.e[c] = o.e[c]; // kept for later: a part a change took out may come back
    return out;
  };
  S = sound(S);
  const save = () => UI.store.set(KEY, S);
  // Example content, for a design review only (as data-demo is for the hand-made apps). "@-2 07:15" is a moment two days ago.
  if (fresh && $('demo')) {
    try {
      const d = JSON.parse($('demo').textContent), base = C.ymd(new Date());
      const at = (v) => { const m = typeof v === 'string' && /^@(-?\d+)(?: (\d\d):(\d\d))?$/.exec(v); if (!m) return v; const k = C.addDays(base, +m[1]); return m[2] ? C.dayDate(k).getTime() + (+m[2] * 60 + +m[3]) * 6e4 : k; };
      Object.assign(S.set, d.set || {}); for (const k in S.set) S.set[k] = at(S.set[k]);
      for (const c in d.e || {}) if (P.keep[c]) S.e[c] = d.e[c].map((x, i) => { const o = { id: x.id || c + i, t: Date.now() - (d.e[c].length - i) * 1000 }; for (const k in x) o[k] = Array.isArray(x[k]) ? x[k].map((y) => (C.isObj(y) ? y : at(y))) : at(x[k]); return o; });
      S.asked = true; S.born = d.born ? at(d.born) : S.born; if (d.picks) S.picks = d.picks;
    } catch (e) { /* no example */ }
  }
  if (fresh) save();

  /* ================================================================== the numbers on the screen now */
  const U = { day: null, week: 0, month: 0, chip: {}, find: {}, seg: {}, all: {}, stack: [] }; // where they are looking: never saved
  let cx = new C.Cx(P, S);
  const newCx = () => { cx = new C.Cx(P, S); cx.day = U.day && U.day !== cx.today ? U.day : cx.today; };
  const V = (src, it, vars, day) => (src === undefined || src === null || src === '' ? null : typeof src === 'number' ? src : C.value(String(src), cx, it, vars, day));
  const num = (src, it, vars, day) => C.num(V(src, it, vars, day));
  const yes = (src, it, vars) => src === undefined || C.truthy(V(src, it, vars));
  const html = (ps) => ps.map((p) => (p[1] ? '<small>' + esc(p[0].trim()) + '</small>' : esc(p[0]))).join('');
  const pcs = (src, it, vars, day) => C.pieces(src, cx, it, vars, day);
  const H = (src, it, vars, day) => html(pcs(src, it, vars, day));
  const W = (src, it, vars, day) => esc(C.words(src, cx, it, vars, day));
  const plain = (ps) => ps.map((p) => p[0]).join('').trim();
  const say = (v, fmt, f) => plain(C.show(v, fmt, cx, f));
  const sayOf = (src, v, fmt, f) => say(C.outOf(v, C.treeOf(String(src)).a, fmt, P), fmt, f); // a share of one, written with %, is shown out of a hundred
  const cls = (...a) => a.filter(Boolean).join(' ');
  const kindF = (src, c, vars) => { const k = C.kindFor(String(src), P, c, vars); return k && k.f; };

  /* ================================================================== colours of their words */
  const dark = root.hasAttribute('data-dark');
  function hsl(h, s, l) { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map((x) => ('0' + x.toString(16)).slice(-2)).join(''); }
  function hueOf(hex) { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex) || [0, '50', '70', 'c0'], r = parseInt(m[1], 16) / 255, g = parseInt(m[2], 16) / 255, b = parseInt(m[3], 16) / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n; if (!d) return [0, 0]; return [(x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, d / (1 - Math.abs(x + n - 1) || 1)]; }
  const seed = root.getAttribute('data-seed') || '#3a5bdc', base = hueOf(seed), vivid = Math.max(0.26, Math.min(0.46, base[1] || 0.4));
  // A set of colours that belong together: the seed's own first, then others round the wheel at the same strength.
  const WHEEL = [0, 200, 40, 150, 285, 95, 330, 235, 120, 20].map((o) => hsl((base[0] + o) % 360, vivid, dark ? 0.66 : 0.46));
  const wordHue = new Map();
  function hue(word, i) {
    const w = String(word == null ? '' : word), k = w.toLowerCase(); if (P.colors[k]) return P.colors[k];
    if (i === undefined) { if (!wordHue.has(k)) { let n = 0; for (const f of allPicks) { const j = f.opts.findIndex((o) => o.toLowerCase() === k); if (j >= 0) { n = j; wordHue.set(k, WHEEL[n % 10]); break; } } if (!wordHue.has(k)) { for (let q = 0; q < k.length; q++) n = (n * 31 + k.charCodeAt(q)) % 997; wordHue.set(k, WHEEL[n % 10]); } } return wordHue.get(k); }
    return WHEEL[i % 10];
  }
  const allPicks = []; for (const c in P.keep) P.keep[c].fields.forEach((f) => { if (f.opts) allPicks.push(f); });
  const hueFor = (x) => { // one colour for a thing: its own pick field's colour, else its place in the list
    if (C.isThing(x) && P.keep[x.c]) { const i = S.e[x.c].findIndex((r) => r.id === x.id); return P.colors[C.titleOf(x, cx).toLowerCase()] || WHEEL[(i < 0 ? 0 : i) % 10]; }
    return hue(C.isThing(x) ? C.titleOf(x, cx) : x);
  };

  /* ================================================================== changing only what is different */
  const tpl = (s) => { const t = doc.createElement('template'); t.innerHTML = s; return t.content; };
  function morph(real, was, now) { // was and now are the words of HTML before and after, as trees; real is what is on the page
    if (was.nodeType !== now.nodeType || was.nodeName !== now.nodeName) { real.replaceWith(now.cloneNode(true)); return; }
    if (now.nodeType === 3) { if (was.data !== now.data) real.data = now.data; return; }
    if (now.nodeType === 1) {
      for (const a of now.attributes) if (was.getAttribute(a.name) !== a.value) { real.setAttribute(a.name, a.value); if (a.name === 'value' && 'value' in real && doc.activeElement !== real) real.value = a.value; if (a.name === 'class' && real._cls) real.className += ' ' + real._cls; }
      for (const a of Array.from(was.attributes)) if (!now.hasAttribute(a.name)) real.removeAttribute(a.name);
    }
    kids(real, was, now);
  }
  function kids(real, was, now) {
    const a = Array.from(was.childNodes), b = Array.from(now.childNodes), r = Array.from(real.childNodes).filter((x) => !(x.classList && x.classList.contains('ui-seg-thumb')));
    if (a.length === r.length) {
      const key = (n) => (n.nodeType === 1 ? n.getAttribute('data-k') : null);
      if (a.length === b.length && a.every((x, i) => key(x) === key(b[i]))) { a.forEach((x, i) => { if (!x.isEqualNode(b[i])) morph(r[i], x, b[i]); }); return; }
      if (b.length && b.every(key)) { // a list of things: keep the ones that stay, bring in the new, let the rest go
        const old = new Map(); a.forEach((x, i) => { if (key(x)) old.set(key(x), [r[i], x]); else r[i].remove(); });
        b.forEach((n) => { const h = old.get(key(n)); if (h) { old.delete(key(n)); if (!h[1].isEqualNode(n)) { const at = h[0]; morph(at, h[1], n); } real.appendChild(h[0].isConnected ? h[0] : real.querySelector('[data-k="' + CSS.escape(key(n)) + '"]') || n.cloneNode(true)); } else { const c = n.cloneNode(true); c.classList.add('pl-new'); real.appendChild(c); } });
        old.forEach((h) => h[0].remove()); return;
      }
    }
    real.replaceChildren(...b.map((n) => n.cloneNode(true)));
  }
  function put(el, s) { if (!el || el._h === s) return false; const now = tpl(s); if (el._v) kids(el, el._v, now); else el.replaceChildren(now.cloneNode(true)); el._v = now; el._h = s; return true; }

  /* ================================================================== taps */
  const ACTS = new Map();
  const on = (key, fn) => { ACTS.set(key, fn); return ' data-a="' + esc(key) + '"'; };
  doc.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = ACTS.get(b.getAttribute('data-a')); if (f) { f(b, e); } });
  // rows that swipe to delete are given their swipe the moment a finger lands on one
  doc.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('.ui-swipe[data-del]'); if (w && !w._sw) { w._sw = 1; UI.swipeRow(w, () => { const p = w.getAttribute('data-del').split('/'); remove(p[0], p[1]); }); } }, true);
  const note = (w) => UI.toast(w, { ms: 1400 + w.length * 40 }); // a word with nothing to undo is gone as soon as it has been read, so it never sits over the next button
  const buzz = () => { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) { /* no buzz */ } };

  /* ================================================================== changing what is saved, always with Undo */
  function change(words, fn, quiet) {
    const was = JSON.stringify(S); fn(); newCx(); save(); paint();
    if (!quiet && words) UI.toast(words, { undo: () => { S = sound(JSON.parse(was)); newCx(); save(); paint(); } });
    return was;
  }
  const rawOf = (f, v) => { // a worked-out value, the way it is saved
    if (v === null || v === undefined || v === '') return null;
    if (f.k === 'at' || f.k === 'start' || f.k === 'stop') return typeof v === 'number' ? (v > 1e5 ? Math.round(v * C.MIN) : null) : C.isDay(v) ? C.dayDate(v).getTime() + 432e5 : null;
    if (f.k === 'date') return C.isDay(v) ? v : typeof v === 'number' && v > 1e5 ? C.ymd(new Date(v * C.MIN)) : null;
    if (f.k === 'of') { if (C.isThing(v)) return v.id; const s = String(v).trim().toLowerCase(), h = cx.all(f.to).find((x) => x.id === v || C.titleOf(x, cx).toLowerCase() === s); return h ? h.id : null; }
    if (f.k === 'yes') return C.truthy(v);
    if (f.k === 'num' || f.k === 'money' || f.k === 'mins' || f.k === 'rate' || f.k === 'time') { return UI.num(v); }
    if (f.k === 'lines' || f.k === 'picks') return Array.isArray(v) ? v.map(String) : String(v).split(/\s*[;\n]\s*/).filter(Boolean);
    if (f.k === 'many') return Array.isArray(v) ? v.map((x) => ({ id: x.id, n: x.n || 1 })) : null;
    return C.isThing(v) ? C.titleOf(v, cx) : String(v);
  };
  const given = (c, w, it) => { const o = {}; for (const k in w || {}) { const f = P.keep[c].map[k]; if (!f) continue; const v = w[k]; o[k] = rawOf(f, typeof v === 'string' && v[0] === '=' ? V(v.slice(1), it) : v); } return o; };
  const lastRaw = (c) => { const l = S.e[c]; return l.length ? l[l.length - 1] : null; };
  function blank(c, preset, it) { // a new thing with what can be known already: now, today, the usual answer, or the last one
    const K = P.keep[c], o = Object.assign({}, preset), prev = lastRaw(c), day = cx.day;
    K.fields.forEach((f) => {
      if (o[f.id] !== undefined && o[f.id] !== null) return;
      if (f.is !== undefined) { if (f.is === 'last') { if (prev && prev[f.id] !== undefined) o[f.id] = prev[f.id]; } else if (f.is === 'now' && f.k === 'time') { const d = new Date(); o[f.id] = d.getHours() * 60 + d.getMinutes(); } else if (/^= ?/.test(f.is)) o[f.id] = rawOf(f, C.value(f.is.replace(/^= ?/, ''), cx, it)); else if (f.is === 'today') o[f.id] = cx.today; else o[f.id] = rawOf(f, /^(num|money|mins|rate|time)$/.test(f.k) ? parseFloat(f.is) : f.is); }
      else if (f.k === 'at' && !f.opt) o[f.id] = day === cx.today ? Date.now() : C.dayDate(day).getTime() + 432e5;
      else if (f.k === 'date' && f.id === K.day && !f.opt && !K.ahead) o[f.id] = day;
    });
    return o;
  }
  const lacking = (c, o) => P.keep[c].fields.filter((f) => !f.opt && !/^(calc|at|start|stop|yes|note|photo|lines|picks|many)$/.test(f.k) && (o[f.id] === undefined || o[f.id] === null || o[f.id] === '') && (!f.when || C.truthy(C.value(f.when, cx, new C.Thing(c, '_', o)))));
  function add(c, o, words, then) { // written down at once, or, when something still has to be said, asked for first
    if (lacking(c, o).length) return form(c, null, o, then);
    const r = Object.assign({ id: uid(), t: Date.now() }, o); buzz();
    change(words || C.capital(P.keep[c].one) + ' added', () => { S.e[c].push(r); });
    cheer(); if (then) then(r); return r;
  }
  function remove(c, id) { const r = S.e[c].find((x) => x.id === id); if (!r) return; change(C.capital(P.keep[c].one) + ' deleted', () => { S.e[c] = S.e[c].filter((x) => x.id !== id); }); }
  function patch(c, id, o, words, quiet) { const r = S.e[c].find((x) => x.id === id); if (!r) return; change(words, () => { Object.assign(r, o); r.u = Date.now(); }, quiet); }

  /* ================================================================== what a button can do */
  // act: {log|add|start|stop|edit|go|import|gather|calm|timer|set|show|share: …, with, label, icon, hint, if, toast}
  function run(a, it) {
    if (!a) return;
    if (a.log) { const o = given(a.log, a.with, it); return add(a.log, blank(a.log, o, it), a.toast ? C.words(a.toast, cx, it) : a.label ? C.words(a.label, cx, it) : ''); }
    if (a.add) return P.keep[a.add].from && !a.with ? choose(a.add, it) : form(a.add, null, blank(a.add, given(a.add, a.with, it), it));
    if (a.start) {
      const c = a.start, K = P.keep[c], st = K.fields.find((f) => f.k === 'start').id, open = C.openOne(c, cx), o = blank(c, given(c, a.with, it), it); o[st] = Date.now(); buzz();
      return change(a.toast ? C.words(a.toast, cx, it) : C.capital(K.one) + ' started', () => { if (open) finish(open); S.e[c].push(Object.assign({ id: uid(), t: Date.now() }, o)); });
    }
    if (a.stop) {
      const c = a.stop, K = P.keep[c], open = C.openOne(c, cx); if (!open) return note('Nothing is running'); buzz();
      const o = given(c, a.with, it); change('', () => { finish(open); Object.assign(open.r, o); }, true);
      const ask = K.fields.some((f) => f.k !== 'calc' && f.k !== 'start' && f.k !== 'stop' && (open.r[f.id] === undefined || open.r[f.id] === null) && f.k !== 'photo' && (!f.when || C.truthy(C.value(f.when, cx, open))));
      if (ask && a.ask !== false) return form(c, open.id, null, null, a.after || 'How was it?');
      return note(a.toast ? C.words(a.toast, cx, it) : C.capital(K.one) + ' saved');
    }
    if (a.edit) { const x = V(a.edit, it); if (!C.isThing(x) || !P.keep[x.c]) return note(a.none || 'Nothing to change yet'); if (a.with) { const o = given(x.c, a.with, x); if (a.ask) return form(x.c, x.id, o); return patch(x.c, x.id, o, a.toast ? C.words(a.toast, cx, x) : 'Saved'); } return form(x.c, x.id); }
    if (a.go) return open(a.go);
    if (a.import) return bring(a.import);
    if (a.gather) return gather(a.gather, it);
    if (a.calm) return calm(a, it);
    if (a.timer) return timer(a, it);
    if (a.show) return telly(a.show);
    if (a.set) return change(a.toast ? C.words(a.toast, cx, it) : 'Saved', () => { for (const k in a.set) { const f = P.setMap[k]; if (f) S.set[k] = rawOf(f, typeof a.set[k] === 'string' && a.set[k][0] === '=' ? V(a.set[k].slice(1), it) : a.set[k]); } });
  }
  function finish(x) { const K = P.keep[x.c]; x.r[K.fields.find((f) => f.k === 'stop').id] = Date.now(); }
  const running = (c) => C.openOne(c, cx);

  /* ================================================================== drawings made of shapes */
  const NS = 'http://www.w3.org/2000/svg';
  const PAINT = { accent: 'var(--accent)', ink: 'var(--ink)', quiet: 'var(--ink2)', page: 'var(--bg)', card: 'var(--surface)', soft: 'var(--accent-soft)', second: 'var(--second)', line: 'var(--line)', good: 'var(--good)', warn: 'var(--warn)', bad: 'var(--bad)', white: '#fff', black: '#000', band: 'var(--band)', none: 'none' };
  const nn = (v, it) => { const n = typeof v === 'number' ? v : v && v.f ? num(v.f, it) : 0; return n === null || n === undefined || !isFinite(n) ? 0 : Math.round(n * 100) / 100; };
  const pathLen = new Map();
  function along(d, n) { const k = d + n; if (pathLen.has(k)) return pathLen.get(k); const p = doc.createElementNS(NS, 'path'); p.setAttribute('d', d); let out = []; try { const len = p.getTotalLength(); for (let i = 0; i < n; i++) { const q = p.getPointAtLength(n > 1 ? (len * i) / (n - 1) : 0); out.push([Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10]); } } catch (e) { out = []; } pathLen.set(k, out); return out; }
  function art(id, it, extra) {
    const A = P.art[id]; if (!A) return '';
    let defs = '', out = '';
    const col = (p, at) => at + '="' + (p[0][0] === '#' ? p[0] : PAINT[p[0]]) + '"' + (p[1] < 1 ? ' ' + at + '-opacity="' + p[1] + '"' : '');
    A.shapes.forEach((s, i) => {
      const a = s.a, n = s.n.map((v) => nn(v, it));
      const geo = s.k === 'rect' ? '<rect x="' + n[0] + '" y="' + n[1] + '" width="' + Math.max(0, n[2]) + '" height="' + Math.max(0, n[3]) + '"' + (s.r ? ' rx="' + nn(s.r, it) + '"' : '') : s.k === 'circle' ? '<circle cx="' + n[0] + '" cy="' + n[1] + '" r="' + Math.max(0, n[2]) + '"' : s.k === 'oval' ? '<ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="' + Math.max(0, n[2]) + '" ry="' + Math.max(0, n[3]) + '"' : s.k === 'line' ? '<line x1="' + n[0] + '" y1="' + n[1] + '" x2="' + n[2] + '" y2="' + n[3] + '"' : s.k === 'path' ? '<path d="' + s.d + '"' : '';
      if (s.clip) { defs += '<clipPath id="pc-' + id + '-' + s.name + '">' + geo + '/></clipPath>'; return; }
      if (a.show !== undefined && !(a.show && a.show.f ? C.truthy(V(a.show.f, it)) : a.show)) return;
      const st = (a.stroke ? ' ' + col(a.stroke, 'stroke') + ' stroke-width="' + nn(a.sw, it) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (a.op !== undefined ? ' opacity="' + nn(a.op, it) + '"' : '');
      const life = a.life ? ' class="ui-' + a.life + '"' : '';
      let g = '';
      if (s.k === 'beads') { const pts = along(s.d, Math.max(1, Math.min(120, Math.round(n[0])))), lit = a.lit === undefined ? 1 : nn(a.lit, it), off = a.off || ['line', 1]; g = pts.map((q, j) => { const l = (j + 0.999) / pts.length <= lit + 0.001; return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + n[1] + '" ' + col(l ? s.fill : off, 'fill') + (l && a.life ? ' class="ui-' + a.life + '" style="animation-delay:-' + ((j * 7) % 40) / 10 + 's"' : '') + '/>'; }).join(''); g = '<g' + st + '>' + g + '</g>'; }
      else if (s.k === 'text') g = '<text x="' + n[0] + '" y="' + n[1] + '" font-size="' + nn(s.size, it) + '"' + (a.anchor ? ' text-anchor="' + a.anchor + '"' : '') + (a.bold ? ' font-weight="700"' : '') + ' ' + col(s.fill, 'fill') + st + life + '>' + W(s.words, it) + '</text>';
      else g = geo + ' ' + col(s.fill, 'fill') + st + life + '/>';
      const t = []; if (a.move) t.push('translate(' + nn(a.move[0], it) + 'px,' + nn(a.move[1], it) + 'px)'); if (a.turn) t.push('translate(' + nn(a.turn[1], it) + 'px,' + nn(a.turn[2], it) + 'px) rotate(' + nn(a.turn[0], it) + 'deg) translate(' + -nn(a.turn[1], it) + 'px,' + -nn(a.turn[2], it) + 'px)'); if (a.grow) t.push('translate(' + nn(a.grow[1], it) + 'px,' + nn(a.grow[2], it) + 'px) scale(' + Math.max(0, nn(a.grow[0], it)) + ') translate(' + -nn(a.grow[1], it) + 'px,' + -nn(a.grow[2], it) + 'px)');
      if (t.length) g = '<g class="pl-mv" style="transform:' + t.join(' ') + '">' + g + '</g>';
      if (a.clip) g = '<g clip-path="url(#pc-' + id + '-' + a.clip + ')">' + g + '</g>';
      out += g;
    });
    return '<svg class="pl-art' + (extra ? ' ' + extra : '') + '" viewBox="0 0 ' + A.w + ' ' + A.h + '" preserveAspectRatio="' + (A.at === 'behind' ? 'xMidYMid slice' : 'xMidYMid meet') + '" aria-hidden="true" data-art>' + (defs ? '<defs>' + defs + '</defs>' : '') + out + '</svg>';
  }

  /* ================================================================== the blocks */
  const B = {};
  const lab = (b, it) => (b.label ? '<p class="pl-lab">' + W(b.label, it) + '</p>' : '');
  const sub = (b, it) => { const s = b.sub ? W(b.sub, it) : ''; return s ? '<p class="pl-sub">' + s + '</p>' : ''; };
  const sizeOf = (n) => (n <= 5 ? '' : n <= 8 ? ' l2' : n <= 12 ? ' l3' : n <= 20 ? ' l4' : ' l5');
  const tone = (b, it) => { if (!b.tone) return ''; const t = V(b.tone, it); return typeof t === 'string' && /^(good|warn|bad|quiet)$/.test(t) ? ' t-' + t : ''; };
  const bar = (f, t) => { const v = Math.max(0, Math.min(1, f || 0)); return '<div class="pl-meter' + (t || '') + (f > 1.0001 ? ' over' : '') + '"><i style="width:' + (v * 100).toFixed(1) + '%"></i></div>'; };
  function button(a, key, it, extra) {
    if (a.if !== undefined && !yes(a.if, it)) return '';
    const l = a.label ? W(a.label, it) : 'Go', h = a.hint ? W(a.hint, it) : '', hot = a.hot === undefined ? '' : yes(a.hot, it) ? ' is-hot' : ' is-cool';
    return '<button type="button" class="' + cls('pl-btn', extra, hot.trim()) + '"' + on(key, () => run(a, it)) + '>' + (a.icon ? icon(a.icon) : '') + '<span class="pl-btl">' + l + '</span>' + (h ? '<small>' + h + '</small>' : '') + '</button>';
  }

  // Nobody starts at nought (Julian, 22 December; here since the 24th): while nothing has been put in at all, no big 0, £0 or 0%.
  const nought = (w) => /^[^\d]{0,2}0([.,]0+)?\s*(%|[a-z]{0,8})?$/i.test(w.trim()) && !Object.keys(P.keep).some((c) => cx.all(c).length);
  B.big = (b, k, it) => {
    const p = pcs(b.big, it), w = plain(p);
    if (!w || w === '\u2013' || nought(w)) return lab(b, it) && b.empty ? '<p class="pl-none">' + W(b.empty, it) + '</p>' : '<p class="pl-none">' + W(b.empty || 'Nothing here yet', it) + '</p>';
    const words = !/\d/.test(w) || (w.length > 14 && /[a-z]{4}/i.test(w)); // "Beat 40 seconds standing" is a sentence with a number in it, and may take two lines
    return '<div class="pl-big' + tone(b, it) + '">' + lab(b, it) + '<p class="pl-num' + sizeOf(w.length) + (words ? ' is-words' : '') + '"' + (words ? '' : ' data-roll') + '>' + html(p) + '</p>' + sub(b, it) + (b.meter !== undefined ? bar(num(b.meter, it), tone(b, it)) : '') + '</div>';
  };
  B.ring = (b, k, it) => {
    const f = Math.max(0, num(b.ring, it) || 0), v = Math.min(1, f), as = b.as || 'ring', p = pcs(b.in || '', it), w = plain(p); let g = '';
    const R = 88, sw = as === 'ticks' ? 0 : 15, arcs = as === 'arc' ? 0.75 : 1, len = 2 * Math.PI * R;
    if (as === 'ticks') for (let i = 0; i < 48; i++) { const a = (i / 48) * 2 * Math.PI - Math.PI / 2, x = Math.cos(a), y = Math.sin(a); g += '<line x1="' + (100 + x * 78).toFixed(1) + '" y1="' + (100 + y * 78).toFixed(1) + '" x2="' + (100 + x * 94).toFixed(1) + '" y2="' + (100 + y * 94).toFixed(1) + '" class="' + ((i + 0.5) / 48 <= v ? 'on' : '') + '"/>'; }
    else g = '<circle class="t" cx="100" cy="100" r="' + R + '" stroke-width="' + sw + '" stroke-dasharray="' + (len * arcs).toFixed(1) + ' ' + len.toFixed(1) + '"/><circle class="b" cx="100" cy="100" r="' + R + '" stroke-width="' + sw + '" stroke-dasharray="' + (v < 0.004 ? 0 : len * arcs * v).toFixed(1) + ' ' + len.toFixed(1) + '"' + (v < 0.004 ? ' style="opacity:0"' : '') + '/>';
    return '<div class="pl-ringw' + tone(b, it) + (f > 1.0001 && b.over ? ' over' : '') + '"><div class="pl-ring as-' + as + '"><svg viewBox="0 0 200 200" aria-hidden="true">' + g + '</svg><div class="pl-ringin"><p class="pl-num' + sizeOf(w.length + 2) + '" data-roll>' + (nought(w) ? '\u2013' : html(p)) + '</p>' + lab(b, it) + '</div></div>' + sub(b, it) + '</div>';
  };
  // A count shown as things: tally marks, dots, squares.
  B.marks = (b, k, it) => {
    const n = Math.max(0, Math.round(num(b.marks, it) || 0)), of = Math.max(0, Math.round(num(b.of, it) || 0)), as = b.as || 'dots', all = Math.min(60, Math.max(n, of)); let g = '';
    if (as === 'tally') {
      const groups = Math.ceil(all / 5) || 1, per = groups > 3 ? 4 : 3, rows = Math.ceil(groups / per), H1 = 84;
      for (let i = 0; i < all; i++) { const q = Math.floor(i / 5), j = i % 5, x = (q % per) * 108 + 10, y = Math.floor(q / per) * (H1 + 24) + 6, c = i < n ? (of && i >= of ? 'over' : 'on') : ''; const wob = [0, 2, -1, 1][j] || 0; g += j < 4 ? '<path class="' + c + '" d="M' + (x + j * 20 + 4) + ' ' + (y + wob + 2) + ' l' + (wob - 1) + ' ' + (H1 - 6) + '"/>' : '<path class="' + c + '" d="M' + (x - 8) + ' ' + (y + H1 - 14) + ' L' + (x + 78) + ' ' + (y + 12) + '"/>'; }
      return '<div class="pl-marks as-tally' + tone(b, it) + '">' + lab(b, it) + '<svg viewBox="0 0 ' + (Math.min(groups, per) * 108 - 6) + ' ' + (rows * (H1 + 24) - 10) + '" style="max-width:' + Math.min(groups, per) * 104 + 'px" aria-hidden="true" data-art>' + g + '</svg>' + sub(b, it) + '</div>';
    }
    for (let i = 0; i < all; i++) g += '<i class="' + (i < n ? (of && i >= of ? 'over' : 'on') : '') + '"></i>';
    return '<div class="pl-marks as-' + as + tone(b, it) + '">' + lab(b, it) + '<div class="pl-mk' + (all > 20 ? ' many' : '') + '">' + g + '</div>' + sub(b, it) + '</div>';
  };
  B.figures = (b, k, it) => {
    const cell = b.figures.map((f) => { const p0 = pcs(f[0], it), p = nought(plain(p0)) ? [] : p0, w = plain(p) || '\u2013'; return [w, '<div class="pl-fig"><b data-roll>' + (p.length ? html(p) : '\u2013') + '</b><span>' + W(f[1], it) + '</span></div>']; });
    const long = Math.max(...cell.map((c) => c[0].length)), wide = Math.max(...b.figures.map((f) => C.words(f[1], cx, it).length)) > ([0, 40, 24, 15, 11, 8][b.figures.length] || 8); // a label too long for its place under the number: the figures stand as lines instead
    return '<div class="pl-figs n' + b.figures.length + (b.as || wide ? ' as-' + (b.as || 'rows') : '') + (long > (b.figures.length > 3 ? 5 : 7) ? ' is-long' : '') + (cell.reduce((t, c) => t + c[0].length, 0) > 24 ? ' is-xlong' : '') + '">' + cell.map((c) => c[1]).join('') + '</div>';
  };
  B.meter = (b, k, it) => {
    const f = num(b.meter, it), l = b.left ? W(b.left, it) : '', r = b.right ? W(b.right, it) : '';
    return '<div class="pl-mt' + tone(b, it) + '">' + lab(b, it) + bar(f, tone(b, it)) + (l || r ? '<div class="pl-mtx"><span>' + l + '</span><span>' + r + '</span></div>' : '') + '</div>';
  };
  // What matters now: the first lines whose test holds.
  B.say = (b, k, it) => {
    const l = b.say.filter((s) => s.if === undefined || yes(s.if, it)).map((s) => [s, W(s.words, it)]).filter((s) => s[1]).slice(0, b.show || 1);
    return l.map(([s, w], i) => '<div class="pl-say' + (s.tone ? ' t-' + s.tone : '') + (s.do ? ' has-do' : '') + '">' + (s.icon ? '<span class="pl-sayi">' + icon(s.icon) + '</span>' : '') + '<p>' + w + '</p>' + (s.do ? '<button type="button" class="pl-saydo"' + on(k + '.' + i, () => run(s.do, it)) + '>' + W(s.do.label || 'Do it', it) + '</button>' : '') + '</div>').join('');
  };
  B.tip = (b) => { const l = cx.all(b.tip); if (!l.length) return ''; const c = P.lists[b.tip].cols, x = l[(C.dayNum(cx.today) + (U.seg[b.tip] || 0)) % l.length]; return '<div class="pl-tip"><p><b>' + esc(x.r[c[0]]) + '</b>' + (c[1] && x.r[c[1]] ? '<span>' + esc(x.r[c[1]]) + '</span>' : '') + '</p><button type="button" class="pl-more"' + on('tip.' + b.tip, () => { U.seg[b.tip] = (U.seg[b.tip] || 0) + 1; paint(); }) + '>Another</button></div>'; };
  B.art = (b, k, it) => '<div class="pl-artb" data-bleed>' + art(b.art, it) + '</div>';
  B.buttons = (b, k, it) => { const as = b.as || 'row', h = b.buttons.map((a, i) => button(a, k + '.' + i, it, as === 'round' ? 'rnd' : as === 'big' ? 'big' : '')).filter(Boolean); const many = as === 'row' && h.length > 1 && b.buttons.some((a) => (a.if === undefined || yes(a.if, it)) && C.words(a.label || '', cx, it).length > (h.length > 2 ? 7 : 13) - (a.icon ? 2 : 0)); return h.length ? '<div class="pl-btns as-' + as + ' n' + h.length + (many ? ' is-long' : '') + '">' + h.join('') + '</div>' : ''; };
  B.links = (b) => '<div class="pl-links">' + b.links.map((id) => { const s = P.screens.find((x) => x.id === id); return s ? '<button type="button" class="pl-link"' + on('go.' + id, () => open(id)) + '>' + icon(s.icon) + '<span><b>' + W(s.title) + '</b>' + (s.under ? '<small>' + W(s.under) + '</small>' : '') + '</span>' + icon('forward', 'ui-chev') + '</button>' : ''; }).join('') + '</div>';
  // One tap writes one down: a button for each answer of a field, with how many there have been that day.
  B.taps = (b, k, it) => {
    const c = b.taps, f = P.keep[c].map[b.by], opts = f ? f.opts : [''];
    return '<div class="pl-taps n' + opts.length + '">' + opts.map((o, i) => {
      const l = f ? cx.byDay(c).get(cx.day) || [] : cx.byDay(c).get(cx.day) || [], n = l.filter((x) => !f || C.same(x.r[f.id], o, cx)).length;
      return '<button type="button" class="pl-tap" style="--h:' + hue(o || P.keep[c].one, f ? undefined : 0) + '"' + on(k + '.' + i, () => { const w = given(c, b.with, it); if (f) w[f.id] = o; add(c, blank(c, w, it), (o || C.capital(P.keep[c].one)) + ' added'); }) + ' aria-label="Add ' + esc(o || P.keep[c].one) + '"><b data-roll>' + n + '</b><span>' + esc(o || C.capital(P.keep[c].many)) + '</span>' + icon('add') + '</button>';
    }).join('') + '</div>';
  };

  /* ---------- time: a week, a month, a chart, the hours, a day as a line */
  const pickDay = (d) => { U.day = d === cx.today || d === U.day ? null : d; newCx(); paint(); };
  B.week = (b, k, it) => {
    const as = b.as || 'rings', mon = C.weekOf(C.addDays(cx.today, (U.week || 0) * 7)), end = b.end === 'today' && !U.week, from = end ? C.addDays(cx.today, -6) : mon; let max = 0; const vals = [];
    for (let i = 0; i < 7; i++) { const d = C.addDays(from, i), v = d > cx.today && !b.ahead ? null : num(b.week, it, null, d); vals.push([d, v]); if (v !== null && v > max) max = v; }
    const goal = b.goal !== undefined ? num(b.goal, it) : as === 'bars' ? max : 1;
    return '<div class="pl-week as-' + as + '" data-swipe="week">' + vals.map(([d, v], i) => {
      const f = v === null ? null : goal ? v / goal : 0, c = 2 * Math.PI * 17, dd = C.dayDate(d), fut = d > cx.today, sel = d === cx.day, ok = f !== null && f >= 0.999 && (b.limit ? f <= 1.0001 : true), nil = f === null || (as !== 'dots' && !f);
      const w = 'SMTWTFS'[dd.getDay()], nm = dd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      const inner = as === 'rings' ? '<span class="ui-wring"><svg viewBox="0 0 38 38"><circle class="t" cx="19" cy="19" r="17"/><circle class="b" cx="19" cy="19" r="17" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - Math.max(0, Math.min(1, f || 0)))).toFixed(1) + '"' + (f ? '' : ' style="opacity:0"') + '/></svg><i>' + dd.getDate() + '</i></span>'
        : as === 'bars' ? '<span class="pl-wbar"><em style="height:' + (nil ? 0 : Math.max(6, Math.min(100, (v / (Math.max(max, goal) || 1)) * 100))).toFixed(0) + '%"></em></span><i>' + dd.getDate() + '</i>'
        : '<span class="pl-wdot' + (f === null || fut || d < S.born ? '' : b.limit ? (f > 1.0001 ? ' hi' : ' ok') : ok ? ' ok' : f > 0 ? ' some' : ' no') + '"><i>' + dd.getDate() + '</i></span>';
      return '<button type="button" class="ui-wday pl-wd' + (sel ? ' sel' : '') + (d === cx.today ? ' today' : '') + (fut ? ' fut' : '') + (f === null ? ' none' : '') + '"' + (fut && !b.ahead ? ' disabled' : '') + ' aria-label="' + nm + '"' + on(k + '.' + i, () => pickDay(d)) + '><b>' + w + '</b>' + inner + '</button>';
    }).join('') + '</div>';
  };
  const short = (v) => { const a = Math.abs(v), s = v < 0 ? '\u2212' : ''; return s + (a >= 1e4 ? Math.round(a / 1e3) + 'k' : a >= 1e3 ? (a / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(Math.round(a))); };
  const lookMonth = (n) => { U.month += n; const d = C.dayDate(cx.today); U.day = U.month ? C.ymd(new Date(d.getFullYear(), d.getMonth() + U.month + 1, 0)) : null; newCx(); paint(); };
  const lookWeek = (n) => { U.week += n; U.day = U.week ? C.addDays(C.weekOf(cx.today), U.week * 7 + 6) : null; newCx(); paint(); };
  const moDate = () => { const d = C.dayDate(cx.today); return new Date(d.getFullYear(), d.getMonth() + (U.month || 0), 1); };
  const mover = (k, words, back, forward) => '<div class="pl-mover"><button type="button" class="ui-iconbtn bare" aria-label="Before"' + on(k + '.<', () => back()) + '>' + icon('back') + '</button><b>' + words + '</b><button type="button" class="ui-iconbtn bare" aria-label="After"' + (forward ? on(k + '.>', () => forward()) : ' disabled') + '>' + icon('forward') + '</button></div>';
  B.month = (b, k, it) => {
    const m = moDate(), first = C.ymd(m), lead = (m.getDay() + 6) % 7, days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), as = b.as || 'dots', f = kindF(b.month, it && it.c), vals = []; let top = 0;
    for (let i = 0; i < days; i++) { const d = C.addDays(first, i), v = d > cx.today && !b.ahead ? null : num(b.month, it, null, d); vals.push([d, v]); if (v !== null) top = Math.max(top, Math.abs(v)); }
    const goal = b.goal !== undefined ? num(b.goal, it) : top, c = b.of && P.keep[b.of] ? b.of : null;
    let cells = ''; for (let i = 0; i < lead; i++) cells += '<span class="pl-md is-off"></span>';
    vals.forEach(([d, v]) => {
      const has = v !== null && v !== 0, q = has && goal ? Math.min(1, Math.abs(v) / goal) : 0, side = as === 'money' ? (has ? (v > 0 ? ' up' : ' down') : '') : has ? ' on' : '', n = c ? (cx.byDay(c).get(d) || []).length : 0;
      cells += '<button type="button" class="pl-md' + side + (d === cx.today ? ' today' : '') + (d > cx.today ? ' fut' : '') + '" style="--q:' + (0.16 + q * 0.6).toFixed(2) + '"' + on(k + '.' + d, () => daySheet(d, c)) + (d > cx.today && !b.ahead ? ' disabled' : '') + ' aria-label="' + C.dayWords(d, cx.today, true) + (has ? ', ' + esc(sayOf(b.month, v, b.fmt, f)) : '') + '"><i>' + C.dayDate(d).getDate() + '</i>' + (as === 'money' || as === 'number' ? '<b>' + (has ? esc(short(v)) : n ? '0' : '') + '</b>' : '') + '</button>';
    });
    if (as === 'money' || as === 'number') for (let i = lead + days; i % 7; i++) cells += '<span class="pl-md is-off"></span>';
    const name = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    return '<div class="pl-month as-' + as + '" data-swipe="month">' + mover(k, name, () => lookMonth(-1), U.month < (b.ahead ? 24 : 0) ? () => lookMonth(1) : null) + '<div class="pl-mw">' + 'MTWTFSS'.split('').map((x) => '<i>' + x + '</i>').join('') + '</div><div class="pl-mg">' + cells + '</div></div>';
  };
  // The stretches of time a chart is cut into: the last 7 days, 12 weeks, 6 months.
  function stretches(over) {
    const m = /^(\d+)\s*(day|week|month)?s?$/.exec(String(over || '7')) || [0, 7, 'day'], n = Math.max(2, Math.min(m[2] === 'month' ? 24 : m[2] === 'week' ? 26 : 92, +m[1])), out = [];
    for (let i = n - 1; i >= 0; i--) {
      if (m[2] === 'week') { const a = C.addDays(C.weekOf(cx.day), -7 * i), e = C.addDays(a, 6); out.push({ day: e > cx.today ? cx.today : e, from: a, to: e, label: C.dayDate(a).getDate() + ' ' + C.dayDate(a).toLocaleDateString('en-GB', { month: 'short' }), now: i === 0 }); }
      else if (m[2] === 'month') { const d = C.dayDate(cx.day), q = new Date(d.getFullYear(), d.getMonth() - i, 1), e = C.ymd(new Date(d.getFullYear(), d.getMonth() - i + 1, 0)); out.push({ day: e > cx.today ? cx.today : e, from: C.ymd(q), to: e, label: q.toLocaleDateString('en-GB', { month: 'short' }), now: i === 0 }); }
      else { const d = C.addDays(cx.day, -i); out.push({ day: d, from: d, to: d, long: C.dayDate(d).getDate() + ' ' + C.dayDate(d).toLocaleDateString('en-GB', { month: 'short' }), label: n <= 7 ? C.dayDate(d).toLocaleDateString('en-GB', { weekday: 'narrow' }) : String(C.dayDate(d).getDate()), now: d === cx.today }); }
    }
    return out;
  }
  const nice = (v) => { if (!(v > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), q = v / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; };
  B.chart = (b, k, it) => {
    const as = b.as || 'bars', c = b.of, f = b.fmt ? null : kindF(Array.isArray(b.chart) ? b.chart[0] : b.chart, c || (it && it.c)), T = (v) => sayOf(b.chart, v, b.fmt, f), W1 = 340, Hh = b.height || 150;
    if (as === 'range') return rangeChart(b, k, it, c);
    let pts = [];
    if (c && !b.by) { const l = (V(b.where ? c + '[' + b.where + ']' : c, it) || []).map((x) => [C.whenOf(x, cx), num(b.chart, x), x]).filter((x) => x[1] !== null).sort((x, y) => x[0] - y[0]).slice(-(+b.over || 60)); pts = l.map((x) => ({ x: x[0], v: x[1], label: C.dayOf(x[2], cx) ? C.dayWords(C.dayOf(x[2], cx), cx.today, true).replace(/ (\w{3})\w*$/, ' $1') : '' })); }
    else pts = stretches(b.over).map((s, i) => { let parts = null, v; if (c && b.by) { parts = groupsOf((V(c + (b.where ? '[' + b.where + ']' : ''), it) || []).filter((x) => { const d = C.dayOf(x, cx); return d && d >= s.from && d <= s.to; }), b.by, b.chart); v = parts.reduce((t, g) => t + g.v, 0); } else v = s.from > cx.today ? null : num(b.chart, it, null, s.day); return { x: i, v: v, label: s.label, long: s.long, now: s.now, parts: parts, day: s.day }; });
    const vs = pts.map((p) => p.v).filter((v) => v !== null), goal = b.goal !== undefined ? num(b.goal, it) : null, band = b.band ? b.band.map((x) => num(x, it)) : null;
    if (!vs.length || !vs.some((v) => v)) return '<p class="pl-nochart">' + W(b.empty || 'Your chart starts with the first one you log.', it) + '</p>';
    if (as === 'line' || as === 'area' || as === 'steps') return lineChart(pts.filter((p) => p.v !== null), goal, band, T, Hh, as, k);
    let hi = Math.max(0, goal || 0, ...vs), lo = Math.min(0, ...vs); if (hi === lo) hi = 1; const sp = hi - lo, zero = (hi / sp) * 100, every = pts.length > 14 ? Math.ceil(pts.length / 6) : pts.length > 8 ? 2 : 1;
    const cols = pts.map((p) => { const h = p.v === null ? 0 : (Math.abs(p.v) / sp) * 100; return '<span class="pl-col' + (p.now ? ' now' : '') + (p.v < 0 ? ' neg' : '') + (goal && b.limit && p.v > goal ? ' over' : '') + '"><i style="' + (p.v < 0 ? 'top:' + zero.toFixed(1) : 'bottom:' + (100 - zero).toFixed(1)) + '%;height:' + h.toFixed(1) + '%">' + (p.parts ? p.parts.map((g) => '<em style="flex:' + g.v + ';background:' + g.hue + '"></em>').join('') : '') + '</i></span>'; }).join('');
    const key = c && b.by ? legend(groupsOf(V(c + (b.where ? '[' + b.where + ']' : ''), it) || [], b.by, b.chart)) : '';
    return '<div class="pl-chart as-' + as + (lo < 0 ? ' has-neg' : '') + '"><div class="pl-plot" style="height:' + Hh + 'px;--n:' + pts.length + '">' + (goal !== null && goal > 0 ? '<i class="pl-goal" style="bottom:' + (((goal - lo) / sp) * 100).toFixed(1) + '%"><span>' + esc(T(goal)) + '</span></i>' : '<i class="pl-goal is-top" style="bottom:100%"><span>' + esc(T(hi)) + '</span></i>') + (lo < 0 ? '<i class="pl-zero" style="top:' + zero.toFixed(1) + '%"></i>' : '') + cols + '</div><div class="pl-xs">' + pts.map((p, i) => '<span>' + ((pts.length - 1 - i) % every === 0 ? esc(p.label) : '') + '</span>').join('') + '</div>' + key + '</div>';
  };
  const legend = (g) => (g.length > 1 ? '<div class="pl-legend">' + g.slice(0, 6).map((x) => '<span><i style="background:' + x.hue + '"></i>' + esc(x.name) + '</span>').join('') + '</div>' : '');
  function groupsOf(l, by, val) { // things put together by an answer, biggest first
    const m = new Map(); l.forEach((x) => { let w = V(by, x); (Array.isArray(w) ? w : [w]).forEach((y) => { if (y === null || y === undefined || y === '') return; const n = C.isThing(y) ? C.titleOf(y, cx) : typeof y === 'boolean' ? (y ? 'Yes' : 'No') : String(y), g = m.get(n); if (g) g.these.push(x); else m.set(n, { name: n, these: [x], hue: C.isThing(y) ? hueFor(y) : hue(n) }); }); });
    const out = Array.from(m.values()); out.forEach((g) => { g.v = val && /\bthese\b/.test(val) ? num(val, null, { these: g.these }) || 0 : val ? g.these.reduce((t, x) => t + (num(val, x) || 0), 0) : g.these.length; });
    return out.sort((a, b) => b.v - a.v);
  }
  function lineChart(pts, goal, band, T, Hh, as, k) {
    const W1 = 340, pr = 44, pb = 22, pt = 12, vs = pts.map((p) => p.v).concat(goal !== null ? [goal] : [], band || []); let lo = Math.min(...vs), hi = Math.max(...vs); const pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 0.14; lo -= pad; hi += pad;
    const x0 = pts[0].x, x1 = pts[pts.length - 1].x, X = (x) => (x1 === x0 ? (W1 - pr) / 2 : 4 + ((x - x0) / (x1 - x0)) * (W1 - pr - 10)), Y = (v) => pt + (1 - (v - lo) / (hi - lo)) * (Hh - pt - pb);
    const q = pts.map((p) => [X(p.x), Y(p.v)]); let d = 'M' + q[0][0].toFixed(1) + ' ' + q[0][1].toFixed(1);
    for (let i = 1; i < q.length; i++) { if (L.charts === 'sharp' || as === 'steps') d += as === 'steps' ? ' H' + q[i][0].toFixed(1) + ' V' + q[i][1].toFixed(1) : ' L' + q[i][0].toFixed(1) + ' ' + q[i][1].toFixed(1); else { const a = q[i - 2] || q[i - 1], b0 = q[i - 1], c = q[i], e = q[i + 1] || c; d += ' C' + (b0[0] + (c[0] - a[0]) / 6).toFixed(1) + ' ' + (b0[1] + (c[1] - a[1]) / 6).toFixed(1) + ' ' + (c[0] - (e[0] - b0[0]) / 6).toFixed(1) + ' ' + (c[1] - (e[1] - b0[1]) / 6).toFixed(1) + ' ' + c[0].toFixed(1) + ' ' + c[1].toFixed(1); } }
    const l = q[q.length - 1], st = nice((hi - lo) / 4), marks = []; for (let v = Math.ceil(lo / st) * st; v <= hi && marks.length < 6; v += st) marks.push(+v.toFixed(6));
    const grid = marks.map((v) => '<line class="g" x1="0" x2="' + (W1 - pr + 2) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/><text x="' + (W1 - pr + 8) + '" y="' + (Y(v) + 4).toFixed(1) + '">' + esc(T(v)) + '</text>').join('');
    return '<div class="pl-line as-' + as + '"><svg viewBox="0 0 ' + W1 + ' ' + Hh + '" role="img" aria-label="A line over time">' + (band ? '<rect class="band" x="0" width="' + (W1 - pr + 2) + '" y="' + Y(band[1]).toFixed(1) + '" height="' + Math.max(0, Y(band[0]) - Y(band[1])).toFixed(1) + '"/>' : '') + grid + (goal !== null ? '<line class="goal" x1="0" x2="' + (W1 - pr + 2) + '" y1="' + Y(goal).toFixed(1) + '" y2="' + Y(goal).toFixed(1) + '"/>' : '') + (as === 'area' && q.length > 1 ? '<path class="fill" d="' + d + ' V' + (Hh - pb) + ' H' + q[0][0].toFixed(1) + 'Z"/>' : '') + (q.length > 1 ? '<path class="ln" d="' + d + '"/>' : '') + (q.length <= 24 ? q.map((p) => '<circle class="pt" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4"/>').join('') : '') + '<circle class="end" cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="4.6"/><text class="x" x="4" y="' + (Hh - 5) + '">' + esc(pts[0].long || pts[0].label) + '</text>' + (pts.length > 1 ? '<text class="x" text-anchor="end" x="' + (W1 - pr) + '" y="' + (Hh - 5) + '">' + esc(pts[pts.length - 1].long || pts[pts.length - 1].label) + '</text>' : '') + '</svg></div>';
  }
  function rangeChart(b, k, it, c) { // from and to on a clock: bedtime at the top, getting up at the bottom, one column a day
    const n = +b.over || 7, days = []; for (let i = n - 1; i >= 0; i--) days.push(C.addDays(cx.day === cx.today ? cx.today : cx.day, -i));
    const off = (v) => ((C.clockOf(v) - 18 * 60 + 1440) % 1440) / 60, bars = []; let lo = 24, hi = 0;
    days.forEach((d, i) => (cx.byDay(c).get(d) || []).forEach((x) => { const a = num(b.chart[0], x), z = num(b.chart[1], x); if (a === null || z === null) return; const s = off(a), e = s + (z - a) / 60; bars.push([i, s, e, x]); lo = Math.min(lo, s); hi = Math.max(hi, e); }));
    if (!bars.length) return '<p class="pl-nochart">' + W(b.empty || 'Your chart starts with the first one you log.', it) + '</p>';
    lo = Math.floor(lo); hi = Math.ceil(hi); const step = hi - lo > 9 ? 3 : 2, lines = []; for (let h = Math.ceil(lo / step) * step; h <= hi; h += step) lines.push(h);
    const pc = (h) => ((h - lo) / (hi - lo)) * 100;
    return '<div class="pl-range"><div class="pl-rplot" style="height:' + (b.height || 176) + 'px;--n:' + n + '">' + lines.map((h) => '<i class="pl-rl" style="top:' + pc(h).toFixed(1) + '%"><span>' + C.p2((18 + h) % 24) + ':00</span></i>').join('') + '<div class="pl-rcols">' + days.map((d, i) => { const l = bars.filter((q) => q[0] === i), c1 = 'pl-rcol' + (d === cx.today ? ' now' : ''); return (l.length ? '<button type="button" class="' + c1 + '" aria-label="' + esc(C.dayWords(d, cx.today, true)) + '"' + on(k + '.' + d, () => (l.length > 1 ? daySheet(d, c) : tapRow(l[0][3]))) + '>' : '<span class="' + c1 + '">') + l.map((q) => '<i style="top:' + pc(q[1]).toFixed(1) + '%;height:' + (pc(q[2]) - pc(q[1])).toFixed(1) + '%"></i>').join('') + (l.length ? '</button>' : '</span>'); }).join('') + '</div></div><div class="pl-xs pl-rx" style="--n:' + n + '">' + days.map((d) => '<span>' + C.dayDate(d).toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</span>').join('') + '</div></div>';
  }
  B.hours = (b, k, it) => { // when in the day it happens
    const l = V(b.hours, it) || [], h = new Array(24).fill(0); l.forEach((x) => { const f = P.keep[x.c].fields.find((q) => q.k === 'at' || q.k === 'start'), v = f && C.get(x, f.id, cx); if (typeof v === 'number') h[Math.floor(C.clockOf(v) / 60) % 24]++; });
    const top = Math.max(...h); if (!top) return '<p class="pl-nochart">' + W(b.empty || 'This fills in as you log.', it) + '</p>';
    let best = 0, sum = 0; for (let i = 0; i < 24; i++) { const s = h[i] + h[(i + 1) % 24]; if (s > sum) { sum = s; best = i; } }
    return '<div class="pl-hours"><p class="pl-hsay">Mostly between <b>' + C.p2(best) + ':00</b> and <b>' + C.p2((best + 2) % 24) + ':00</b></p><div class="pl-hrs">' + h.map((v, i) => '<i class="' + (i === best || i === (best + 1) % 24 ? 'on' : '') + '" style="height:' + (v ? Math.max(8, (v / top) * 100) : 3).toFixed(0) + '%"></i>').join('') + '</div><div class="pl-hx"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>';
  };
  B.ribbon = (b, k, it) => { // one day as a line of 24 hours
    const now = cx.day === cx.today ? C.clockOf(cx.now / C.MIN) / 14.4 : null; let any = false;
    const rows = b.ribbon.map((c, j) => { const K = P.keep[c], sF = K.fields.find((f) => f.k === 'start') || K.fields.find((f) => f.k === 'at'), eF = K.fields.find((f) => f.k === 'stop'), pf = K.fields.find((f) => f.k === 'pick'); return '<div class="pl-rib">' + (cx.byDay(c).get(cx.day) || []).map((x) => { const s = C.get(x, sF.id, cx); if (s === null) return ''; any = true; const e = eF ? C.get(x, eF.id, cx) || cx.now / C.MIN : s, a = C.clockOf(s) / 14.4, w = Math.max(1.1, Math.min(100 - a, (e - s) / 14.4)); return '<i style="left:' + a.toFixed(2) + '%;width:' + w.toFixed(2) + '%;background:' + (pf ? hue(x.r[pf.id]) : WHEEL[j]) + '"></i>'; }).join('') + (now !== null ? '<u style="left:' + now.toFixed(2) + '%"></u>' : '') + '</div>'; }).join('');
    return any || b.always ? '<div class="pl-ribs">' + rows + '<div class="pl-hx"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div>' : '';
  };

  /* ---------- lists of things */
  let onPage = null;
  const shown = (x, b) => { // how a thing reads in a list: its name, a line under it, and something on the right
    const K = P.keep[x.c] || P.lists[x.c], r = b.row || K.row; let t, s, v;
    if (r) { t = W(r[0], x); s = r[1] ? W(r[1], x) : ''; v = r[2] ? W(r[2], x) : ''; } else if (P.keep[x.c]) { const f = K.fields.filter((q) => q.id !== K.name && !/^(photo|note|lines|calc|start|stop)$/.test(q.k)); t = ''; s = f.slice(0, 2).map((q) => plain(C.show(C.get(x, q.id, cx), '', cx, q))).filter(Boolean).map(esc).join(', '); v = ''; }
    return { t: t || esc(C.titleOf(x, cx)), s: s === onPage ? '' : s || '', v: v || '' }; // on a thing's own page a line that only says its name again is left out
  };
  function mark(x, b) { // what sits at the left of a row
    const K = P.keep[x.c] || P.lists[x.c], m = b.mark || K.mark; if (!m || m === 'none') return '';
    const [kind, arg] = m.split(' ');
    if (kind === 'letter') return '<span class="pl-mark let" style="--h:' + hueFor(x) + '">' + esc(C.capital(C.titleOf(x, cx)).slice(0, 1)) + '</span>';
    if (kind === 'icon') return '<span class="pl-mark ico">' + icon(arg) + '</span>';
    if (kind === 'dot') { const v = V(arg, x); return '<span class="pl-mark dot" style="--h:' + (C.isThing(v) ? hueFor(v) : hue(v)) + '"></span>'; }
    if (kind === 'photo') { const v = x.r[arg]; return typeof v === 'string' && /^data:image\//.test(v) ? '<span class="pl-mark pho"><img alt="" src="' + esc(v) + '"></span>' : '<span class="pl-mark let" style="--h:' + hueFor(x) + '">' + esc(C.capital(C.titleOf(x, cx)).slice(0, 1)) + '</span>'; }
    if (kind === 'number') { const v = H('{' + arg + '}', x); return '<span class="pl-mark no">' + v + '</span>'; }
    if (kind === 'ring') { const f = Math.max(0, Math.min(1, num(m.slice(5), x) || 0)), c = 2 * Math.PI * 15; return '<span class="pl-mark rng"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="t" cx="18" cy="18" r="15"/><circle class="b" cx="18" cy="18" r="15" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg></span>'; }
    return '';
  }
  // Ticked off: a yes field of its own, or one written down for it (ever, or this day, week, month or year: "checks day").
  const marks1 = (x, b) => (V('mine(' + b.tick + ')' + (b.per ? '[' + b.per + ']' : ''), x) || []);
  const ticked = (x, b) => { const t = b.tick; return !t ? false : P.keep[x.c] && P.keep[x.c].map[t] ? C.truthy(C.get(x, t, cx)) : P.keep[t] ? marks1(x, b).length > 0 : false; };
  function tick(x, b) {
    const t = b.tick; buzz();
    if (P.keep[x.c] && P.keep[x.c].map[t]) return patch(x.c, x.id, { [t]: !C.truthy(x.r[t]) }, C.truthy(x.r[t]) ? 'Not done' : 'Done');
    const had = marks1(x, b), l = P.keep[t].fields.find((f) => f.k === 'of' && f.to === x.c);
    if (had.length) return b.per === 'day' ? change('Not done', () => { S.e[t] = S.e[t].filter((r) => r.id !== had[had.length - 1].id); }) : tapRow(x);
    add(t, blank(t, { [l.id]: x.id }), C.titleOf(x, cx) + (b.per === 'day' ? ' done' : ' ticked off'));
  }
  function row(x, b, k, i) {
    const r = shown(x, b), t = b.tick, on1 = t && ticked(x, b), f = b.bar ? num(b.bar, x) : null, star = b.star && C.truthy(V(b.star, x)), nav = P.keep[x.c] ? P.keep[x.c].page : P.lists[x.c].page, del = P.keep[x.c] && b.keep !== true;
    const id = k + '.' + x.id, main = (t ? '<button type="button" class="pl-tick' + (on1 ? ' on' : '') + '" aria-pressed="' + on1 + '" aria-label="' + (on1 ? 'Done: ' : 'Tick off ') + esc(C.titleOf(x, cx)) + '"' + on(id + '.t', () => tick(x, b)) + '><span>' + icon('done') + '</span></button>' : '') +
      (opens(x, b) ? '<button type="button" class="pl-rowb' + (f !== null ? ' has-bar' : '') + '"' + on(id, () => tapRow(x, b)) + '>' : '<div class="pl-rowb' + (f !== null ? ' has-bar' : '') + '">') + mark(x, b) + '<span class="pl-rm"><span class="pl-rt">' + r.t + (star ? '<em class="pl-star">' + esc(b.starword || 'Rare') + '</em>' : '') + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + (nav ? icon('forward', 'ui-chev') : '') + (f !== null ? bar(f) : '') + (opens(x, b) ? '</button>' : '</div>');
    const c1 = 'pl-row' + (on1 ? ' is-done' : '') + (star ? ' is-star' : '');
    return del ? '<div class="ui-swipe pl-sw" data-k="' + esc(x.id) + '" data-del="' + x.c + '/' + esc(x.id) + '"><button type="button" class="ui-swipe-act" tabindex="-1">Delete</button><div class="ui-swipe-row ' + c1 + '">' + main + '</div></div>' : '<div class="' + c1 + '" data-k="' + esc(x.id) + '">' + main + '</div>';
  }
  function tapRow(x, b) { const K = P.keep[x.c] || P.lists[x.c]; if (K.page) return page(x); if (P.keep[x.c]) return form(x.c, x.id); if (K.cols.length > 1) return about(x); if (b && b.tick && P.keep[b.tick]) return tick(x, b); }
  const opens = (x, b) => !!P.keep[x.c] || !!P.lists[x.c].page || P.lists[x.c].cols.length > 1 || !!(b.tick && P.keep[b.tick]);
  function about(x) { // everything a built-in list says about one of its things
    const L1 = P.lists[x.c], sh = $('sh-more'), part1 = (c) => { const v = x.r[c]; if (v === null || v === undefined || v === '') return ''; const l = String(v).split(/;\s*/).filter(Boolean); return '<h3>' + esc(C.spaced(c)) + '</h3>' + (l.length > 1 ? '<ol class="pl-how">' + l.map((q) => '<li>' + esc(C.capital(q.trim())) + '</li>').join('') + '</ol>' : '<p>' + esc(C.capital(String(v))) + '</p>'); };
    [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; });
    put(part(sh, 'head'), '<span></span><h2>' + esc(C.titleOf(x, cx)) + '</h2><button type="button" class="ui-navbtn strong"' + on('i.x', () => UI.close('sh-more')) + '>Done</button>');
    put(part(sh, 'body'), '<div class="pl-howsh">' + (x.r.group ? '<p class="pl-lab">' + esc(x.r.group) + '</p>' : '') + L1.cols.slice(1).filter((c) => typeof x.r[c] !== 'number').map(part1).join('') + '</div>'); UI.sheet('sh-more');
  }
  const order = (l, s) => { if (!s) return l; const neg = s[0] === '-', f = neg ? s.slice(1) : s; const v = new Map(l.map((x) => [x, V(f, x)])), key = (q) => (C.isThing(q) ? C.titleOf(q, cx) : q); return l.slice().sort((a, b) => { let p = key(v.get(a)), q = key(v.get(b)); if (p === null || p === undefined) return q === null || q === undefined ? 0 : 1; if (q === null || q === undefined) return -1; if (typeof p === 'boolean') p = +p; if (typeof q === 'boolean') q = +q; const c = typeof p === 'string' ? p.localeCompare(q) : p - q; return neg ? -c : c; }); };
  B.list = (b, k, it) => {
    let l = V(b.list, it); if (!Array.isArray(l)) l = []; l = l.filter((x) => C.isThing(x)); const kk = kindFor1(b.list, it), c = kk && kk.c, K = P.keep[c] || P.lists[c] || {}, whole = l.length;
    l = b.sort ? order(l, b.sort) : P.keep[c] && K.day ? l.slice().sort((x, y) => (K.ahead ? C.whenOf(x, cx) - C.whenOf(y, cx) : C.whenOf(y, cx) - C.whenOf(x, cx))) : l;
    let top = '';
    if (b.search && (whole > 5 || U.find[k])) top += '<label class="pl-find">' + icon('search') + '<input type="search" placeholder="' + esc(b.search === true ? 'Search' : b.search) + '" data-find="' + esc(k) + '" value="' + esc(U.find[k] || '') + '" autocomplete="off"></label>';
    if (b.chips) { // narrow it to one answer, or to a test with a name
      const opts = [['All', null]].concat(b.chips.map((x) => (Array.isArray(x) ? x : null)).filter(Boolean)); const f = b.chips.length === 1 && typeof b.chips[0] === 'string' ? b.chips[0] : null;
      if (f) { const seen = []; l.forEach((x) => { const v = V(f, x), n = C.isThing(v) ? C.titleOf(v, cx) : v; if (typeof n === 'string' && n && !seen.includes(n)) seen.push(n); }); seen.forEach((n) => opts.push([n, n])); }
      const cur = U.chip[k] || 'All'; if (opts.length > 2) top += '<div class="ui-chips scroll pl-chips">' + opts.map((o, i) => '<button type="button" class="ui-chip' + (o[0] === cur ? ' on' : '') + '"' + on(k + '.c' + i, () => { U.chip[k] = o[0]; U.all[k] = false; paint(); }) + '>' + esc(o[0]) + '</button>').join('') + '</div>';
      const o = opts.find((q) => q[0] === cur); if (o && o[1]) l = l.filter((x) => (f ? C.same(V(f, x), o[1], cx) : C.truthy(V(o[1], x))));
    }
    const q = (U.find[k] || '').trim().toLowerCase(); if (q) l = l.filter((x) => { const s = tpl(shown(x, b).t + ' ' + shown(x, b).s).textContent.toLowerCase(); return s.includes(q) || String(C.titleOf(x, cx)).toLowerCase().includes(q); });
    const canAdd = b.add !== false && P.keep[c] && !b.quiet && plus !== c, addKey = k + '.add', doAdd = () => run({ add: c, with: C.isObj(b.add) ? b.add : it && P.keep[c].fields.find((f) => f.k === 'of' && f.to === it.c) ? { [P.keep[c].fields.find((f) => f.k === 'of' && f.to === it.c).id]: it } : undefined }, it);
    const adder = canAdd && (!b.title || !l.length) && !(b.add === undefined && b.noadd) ? '<button type="button" class="pl-addrow"' + on(addKey, doAdd) + '>' + icon('add') + '<span>' + esc(typeof b.add === 'string' ? b.add : 'Add ' + aAn(K.one)) + '</span></button>' : '';
    if (!l.length) return top + '<div class="pl-empty">' + (b.art && !whole ? art(b.art, it, 'sm') : '') + '<p>' + (q || (b.chips && whole) ? 'Nothing matches' : W(b.empty || 'No ' + (K.many || 'things') + ' yet', it)) + '</p></div>' + (q ? '' : adder || (first && plus === c && !whole ? firstDo() : ''));
    const max = b.first && !U.all[k] && !q ? b.first : 400, cut = l.length > max; const seenL = l.slice(0, max);
    const st = b.as || L.rows; let out = '';
    if (b.group) {
      const gs = [], m = new Map(); seenL.forEach((x) => { let g = b.group === 'day' || b.group === 'month' ? C.dayOf(x, cx) : V(b.group, x); if (b.group === 'month' && g) g = g.slice(0, 7); const n = C.isThing(g) ? C.titleOf(g, cx) : typeof g === 'boolean' ? (g ? 'Yes' : 'No') : g === null || g === undefined || g === '' ? 'Other' : String(g); if (!m.has(n)) { m.set(n, []); gs.push(n); } m.get(n).push(x); });
      if (b.order) gs.sort((x, y) => { const i = b.order.indexOf(x), j = b.order.indexOf(y); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
      out = gs.map((g) => { const xs = m.get(g), w = b.group === 'month' && /^\d{4}-\d\d$/.test(g) ? C.dayDate(g + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : C.isDay(g) ? C.dayWords(g, cx.today) : g; const right = b.gsum ? W(b.gsum, null, { these: xs }, C.isDay(g) ? g : undefined) : b.tick ? xs.filter((x) => ticked(x, b)).length + ' of ' + xs.length : ''; return '<div class="pl-group" data-k="' + esc(g) + '"><div class="pl-gh"><h3>' + esc(w) + '</h3><span>' + right + '</span></div><div class="pl-rows as-' + st + '">' + xs.map((x, i) => row(x, b, k, i)).join('') + '</div></div>'; }).join('');
    } else out = '<div class="pl-rows as-' + st + '">' + seenL.map((x, i) => row(x, b, k, i)).join('') + '</div>';
    if (cut) out += '<button type="button" class="pl-all"' + on(k + '.all', () => { U.all[k] = true; paint(); }) + '>Show all ' + l.length + '</button>';
    if (!b.title && adder) out += adder;
    return top + '<div class="pl-listw">' + out + '</div>';
  };
  const kindFor1 = (src, it, vars) => C.kindFor(String(src), P, it ? it.c : null, vars);
  const aAn = (w) => (/^(?!uni|us[aeu]|ute|uku|eu|ewe|on(?:e|ce)\b)[aeiou]|^(?:hour|honest|heir)/i.test(w || '') ? 'an ' : 'a ') + (w || 'thing'); // an urge, an hour, and a unit
  B.tops = (b, k, it) => { // which comes up most, or adds up to most
    const l = V(b.tops, it) || [], g = groupsOf(l, b.by, b.value), kk = kindFor1(b.tops, it), f = b.fmt || !b.value ? null : /\bthese\b/.test(b.value) ? (C.kindFor(b.value, P, null, { these: l }) || {}).f : kindF(b.value, kk && kk.c), top = Math.max(...g.map((x) => Math.abs(x.v)), 0), all = g.reduce((t, x) => t + Math.max(0, x.v), 0);
    if (!g.length) return '<p class="pl-nochart">' + W(b.empty || 'This fills in as you log.', it) + '</p>';
    const T = (v) => (b.value ? sayOf(b.value, v, b.fmt, f) : String(v)), max = b.first || 6;
    if (b.as === 'ring') { const R = 70, len = 2 * Math.PI * R; let at = 0; const arcs = g.slice(0, 8).map((x) => { const p = all ? Math.max(0, x.v) / all : 0, s = '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke-width="30" style="stroke:' + x.hue + '" stroke-dasharray="' + Math.max(0, len * p - 2.5).toFixed(1) + ' ' + len.toFixed(1) + '" stroke-dashoffset="' + (-len * at).toFixed(1) + '"/>'; at += p; return s; }).join(''); return '<div class="pl-pie"><svg viewBox="0 0 200 200" aria-hidden="true">' + arcs + '</svg><div>' + g.slice(0, 6).map((x) => '<p><i style="background:' + x.hue + '"></i><span>' + esc(x.name) + '</span><b>' + esc(T(x.v)) + '</b></p>').join('') + '</div></div>'; }
    return '<div class="pl-tops">' + g.slice(0, max).map((x) => '<div class="pl-top1' + (x.v < 0 ? ' neg' : '') + '" data-k="' + esc(x.name) + '"><span>' + esc(x.name) + '</span><b>' + esc(T(x.v)) + '</b><i><em style="width:' + (top ? (Math.abs(x.v) / top) * 100 : 0).toFixed(1) + '%;background:' + (x.v < 0 ? 'var(--bad)' : P.colors[x.name.toLowerCase()] || 'var(--accent)') + '"></em></i></div>').join('') + '</div>';
  };
  // A score table: a row for each, a column for each round, one column worth double, the total and the place.
  const totalOf = (b, x) => (b.total ? num(b.total, x) || 0 : b.cols.reduce((t, f) => t + (num(f, x) || 0) * (b.double && +V(b.double, x) === b.cols.indexOf(f) + 1 ? 2 : 1), 0));
  const placed = (b, it) => { const l = (V(b.table, it) || []).map((x) => ({ x: x, v: totalOf(b, x), tie: b.tie ? num(b.tie, x) : null })).sort((p, q) => q.v - p.v || (p.tie === null ? 1e9 : p.tie) - (q.tie === null ? 1e9 : q.tie)); l.forEach((r, i) => { const p = l[i - 1]; r.place = p && p.v === r.v && (p.tie === r.tie || p.tie === null || r.tie === null) ? p.place : i + 1; }); return l; };
  B.table = (b, k, it) => {
    const l = placed(b, it), kk = kindFor1(b.table, it), c = kk && kk.c, K = P.keep[c]; const heads1 = '<div class="pl-tr pl-th"><span></span><span></span>' + b.cols.map((f, i) => '<span>' + (i + 1) + '</span>').join('') + '<span>All</span></div>';
    // nobody in yet: the board is already ruled, so it looks like the board it will be
    if (!l.length) return '<div class="pl-table is-ghost" style="--n:' + b.cols.length + '" aria-hidden="true">' + heads1 + [1, 2, 3, 4, 5].map((n) => '<div class="pl-tr"><span class="pl-tp">' + n + '</span><span class="pl-tn"></span>' + b.cols.map(() => '<span class="nil">\u00b7</span>').join('') + '<b></b></div>').join('') + '</div><div class="pl-empty"><p>' + W(b.empty || 'No ' + K.many + ' yet', it) + '</p></div>';
    const any = l.some((r) => r.v);
    return '<div class="pl-table" style="--n:' + b.cols.length + '">' + heads1 + l.map((r) => '<button type="button" class="pl-tr" data-k="' + esc(r.x.id) + '"' + on(k + '.' + r.x.id, () => tapRow(r.x)) + '><span class="pl-tp">' + (any ? r.place : '') + '</span><span class="pl-tn">' + esc(C.titleOf(r.x, cx)) + '</span>' + b.cols.map((f, i) => { const v = num(f, r.x), d = b.double && +V(b.double, r.x) === i + 1; return '<span class="' + (d ? 'dbl' : '') + (v === null ? ' nil' : '') + '">' + (v === null ? (d ? '\u00d72' : '\u00b7') : esc(say(v))) + '</span>'; }).join('') + '<b>' + esc(say(r.v)) + '</b></button>').join('') + '</div>' + (b.rounds !== false ? '<div class="pl-rounds"><p class="pl-lab">' + W(b.enter || 'Put in the scores for', it) + '</p><div class="ui-chips scroll">' + b.cols.map((f, i) => { const done = l.every((r) => num(f, r.x) !== null); return '<button type="button" class="ui-chip pl-rchip' + (done ? ' is-in' : '') + '"' + on(k + '.r' + i, () => scores(b, i, it)) + '>' + esc((b.word || 'Round') + ' ' + (i + 1)) + '</button>'; }).join('') + '</div></div>' : '');
  };
  // A week of days to fill: dinners, outfits, lessons. Each day holds a link to something of theirs.
  const weekDays = () => { const m = C.addDays(C.weekOf(cx.today), 7 * U.week); return [0, 1, 2, 3, 4, 5, 6].map((i) => C.addDays(m, i)); };
  B.days = (b, k, it) => {
    const c = b.days, K = P.keep[c], lf = K.map[b.by], ds = weekDays(), nm = U.week === 0 ? 'This week' : U.week === 1 ? 'Next week' : U.week === -1 ? 'Last week' : C.dayDate(ds[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' to ' + C.dayDate(ds[6]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const filled = ds.filter((d) => (cx.byDay(c).get(d) || []).length).length;
    return '<div class="pl-days">' + mover(k, esc(nm), () => { U.week--; paint(); }, U.week < 8 ? () => { U.week++; paint(); } : null) + '<div class="pl-dl">' + ds.map((d) => {
      const dd = C.dayDate(d), xs = cx.byDay(c).get(d) || [], h = '<span class="pl-dd' + (d === cx.today ? ' today' : '') + '"><b>' + dd.toLocaleDateString('en-GB', { weekday: 'short' }) + '</b><i>' + dd.getDate() + '</i></span>';
      return '<div class="pl-dr' + (d === cx.today ? ' today' : '') + (d < cx.today ? ' past' : '') + '" data-k="' + d + '">' + (xs.length ? xs.map((x) => { const r = shown(x, b); return '<button type="button" class="pl-db"' + on(k + '.' + d + '.' + x.id, () => slot(b, d, x)) + '>' + h + '<span class="pl-rm"><span class="pl-rt">' + r.t + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + '</button>'; }).join('') : '<button type="button" class="pl-db is-empty"' + on(k + '.' + d, () => slot(b, d, null)) + '>' + h + '<span class="pl-rm"><span class="pl-rt">' + W(b.empty || 'Add ' + aAn(K.one), it) + '</span></span>' + icon('add') + '</button>') + '</div>';
    }).join('') + '</div><div class="pl-btns as-row n2">' + (filled < 7 ? '<button type="button" class="pl-btn"' + on(k + '.fill', () => fillWeek(b, ds)) + '>' + icon('shuffle') + '<span class="pl-btl">' + (filled ? 'Fill the gaps' : 'Fill the week') + '</span></button>' : '') + '<button type="button" class="pl-btn is-cool"' + on(k + '.menu', () => weekMenu(b, ds)) + '>' + icon('repeat') + '<span class="pl-btl">Repeat a week</span></button></div></div>';
  };
  // A week of jobs, each with its day and a tick. One that was missed (its day has gone and it is not ticked) is where the part's one setting
  // puts it: on the next day with the least on it, on today, or where it was. Nothing saved is changed by that: it is worked out each time
  // the screen is drawn, and only a tap ("Tick off", or a new day in its own form) writes anything down (22 December 2026).
  function planned(b) {
    const c = b.plan, K = P.keep[c], at = new Map(), late = [], put1 = (d, x, was) => { if (!at.has(d)) at.set(d, []); at.get(d).push({ x: x, was: was }); };
    cx.all(c).forEach((x) => { const d = x.r[K.day]; if (!C.isDay(d)) return; if (d < cx.today && !C.truthy(x.r[b.done]) && b.missed !== 'stay') late.push([d, x]); else put1(d, x, null); });
    late.sort((p, q) => (p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : (p[1].r.t || 0) - (q[1].r.t || 0))).forEach(([was, x]) => {
      let day = cx.today; if (b.missed === 'next') { let few = 1e9; for (let i = 0; i < 7; i++) { const d = C.addDays(cx.today, i), n = (at.get(d) || []).length; if (n < few) { few = n; day = d; } if (!n) break; } }
      put1(day, x, was);
    });
    return at;
  }
  B.plan = (b, k, it) => {
    const c = b.plan, K = P.keep[c], ds = weekDays(), at = planned(b), nm = U.week === 0 ? 'This week' : U.week === 1 ? 'Next week' : U.week === -1 ? 'Last week' : C.dayDate(ds[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' to ' + C.dayDate(ds[6]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const all = ds.reduce((n, d) => n + (at.get(d) || []).length, 0), before = ds.map((d) => (cx.byDay(c).get(C.addDays(d, -7)) || [])), had = before.reduce((n, l) => n + l.length, 0);
    const turn = (n) => { U.week += n; paint(); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; app.querySelectorAll('.pl-plan .pl-dl').forEach((e) => e.animate([{ opacity: 0, transform: 'translateX(' + n * 28 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' })); }; // the other week comes in from its own side
    const flip = (q, d) => { const yes1 = C.truthy(q.x.r[b.done]); buzz(); patch(c, q.x.id, yes1 ? { [b.done]: false } : { [b.done]: true, [K.day]: q.was ? cx.today : q.x.r[K.day] }, yes1 ? 'Not done' : 'Done'); if (!yes1) cheer(); };
    return '<div class="pl-days pl-plan">' + mover(k, esc(nm), () => turn(-1), U.week < 8 ? () => turn(1) : null) + '<div class="pl-dl">' + ds.map((d) => {
      const dd = C.dayDate(d), l = at.get(d) || [];
      return '<div class="pl-dr' + (d === cx.today ? ' today' : '') + (d < cx.today ? ' past' : '') + '" data-k="' + d + '"><span class="pl-dd' + (d === cx.today ? ' today' : '') + '"><b>' + dd.toLocaleDateString('en-GB', { weekday: 'short' }) + '</b><i>' + dd.getDate() + '</i></span><div class="pl-pjs">' + l.map((q) => {
        const r = shown(q.x, b), on1 = C.truthy(q.x.r[b.done]), id = k + '.' + q.x.id, t = C.titleOf(q.x, cx);
        return '<div class="pl-row' + (on1 ? ' is-done' : '') + '" data-k="' + esc(q.x.id) + '"><button type="button" class="pl-tick' + (on1 ? ' on' : '') + '" aria-pressed="' + on1 + '" aria-label="' + (on1 ? 'Done: ' : 'Tick off ') + esc(t) + '"' + on(id + '.t', () => flip(q, d)) + '><span>' + icon('done') + '</span></button><button type="button" class="pl-rowb"' + on(id, () => tapRow(q.x)) + '><span class="pl-rm"><span class="pl-rt">' + r.t + '</span>' + (q.was ? '<span class="pl-rs">Moved from ' + esc(C.dayDate(q.was).toLocaleDateString('en-GB', C.dayNum(cx.today) - C.dayNum(q.was) < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'long' })) + '</span>' : r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + '</button></div>';
      }).join('') + (l.length ? '' : '<p class="pl-pno">' + (d < cx.today ? 'Nothing planned' : W(b.empty || 'Free', it)) + '</p>') + '</div>' + (d < cx.today ? '' : '<button type="button" class="pl-padd" aria-label="Add on ' + dd.toLocaleDateString('en-GB', { weekday: 'long' }) + '"' + on(k + '.' + d, () => form(c, null, blank(c, { [K.day]: d }))) + '>' + icon('add') + '</button>') + '</div>';
    }).join('') + '</div>' + (!all && had && U.week >= 0 ? '<div class="pl-btns as-row n1"><button type="button" class="pl-btn"' + on(k + '.same', () => change('Week copied', () => { before.forEach((l, i) => l.forEach((x) => S.e[c].push(Object.assign({}, x.r, { id: uid(), t: Date.now(), [K.day]: ds[i], [b.done]: false })))); })) + '>' + icon('repeat') + '<span class="pl-btl">Same as the week before</span></button></div>' : '') + '</div>';
  };
  // Today's few, worked out: the ones with the highest score, chosen once in the morning so ticking one never moves the rest.
  function picksOf(b, k) {
    const key = k + '|' + cx.day, l = V(b.picks) || [], n = Math.max(1, Math.min(8, num(b.take) || 3)); let p = S.picks[key];
    if (!p || !Array.isArray(p.ids)) p = { ids: [], done: {} };
    let ids = p.ids.filter((id) => l.some((x) => x.id === id));
    if (ids.length < n) { const more = l.filter((x) => !ids.includes(x.id)).map((x) => [x, num(b.score, x) || 0]).sort((x, y) => y[1] - x[1]).map((x) => x[0].id); ids = ids.concat(more).slice(0, n); }
    if (ids.length && (ids.length !== p.ids.length || ids.some((x, i) => x !== p.ids[i]))) { p = { ids: ids, done: p.done || {} }; S.picks[key] = p; const old = Object.keys(S.picks); if (old.length > 60) old.slice(0, old.length - 60).forEach((q) => { delete S.picks[q]; }); save(); }
    return { p: p, l: ids.map((id) => l.find((x) => x.id === id)).filter(Boolean) };
  }
  B.picks = (b, k, it) => {
    const { p, l } = picksOf(b, k); if (!l.length) return '<div class="pl-empty"><p>' + W(b.empty || 'Nothing to plan from yet', it) + '</p></div>';
    const done = l.filter((x) => p.done[x.id]).length;
    return '<div class="pl-picks as-' + L.rows + '">' + l.map((x, i) => { const r = shown(x, b), d = p.done[x.id], why = b.why ? W(b.why, x) : ''; return '<div class="pl-pick' + (d ? ' is-done' : '') + '" data-k="' + esc(x.id) + '"><button type="button" class="pl-tick' + (d ? ' on' : '') + '" aria-pressed="' + !!d + '" aria-label="' + (d ? 'Done: ' : 'Tick off ') + esc(C.titleOf(x, cx)) + '"' + on(k + '.' + x.id + '.t', () => pickDone(b, k, x)) + '><span>' + icon('done') + '</span></button><span class="pl-rm">' + '<span class="pl-rt">' + r.t + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + (why && !d ? '<span class="pl-why">' + why + '</span>' : '') + '</span>' + (r.v ? '<span class="pl-rv">' + r.v + '</span>' : '') + (b.mins && !d ? '<button type="button" class="pl-play" aria-label="Start ' + esc(C.titleOf(x, cx)) + '"' + on(k + '.' + x.id + '.p', () => timer({ timer: b.mins, title: C.titleOf(x, cx), note: tpl(r.s).textContent, done: () => pickDone(b, k, x, true) }, x)) + '>' + icon('play') + '</button>' : '') + '</div>'; }).join('') + (done === l.length ? '<p class="pl-well">' + W(b.done || 'That is today done.', it) + '</p>' : '') + '</div>';
  };
  function pickDone(b, k, x, sure) {
    const key = k + '|' + cx.day, p = S.picks[key]; buzz();
    if (p.done[x.id] && !sure) return change('Not done', () => { const id = p.done[x.id]; delete p.done[x.id]; if (b.log) S.e[b.log] = S.e[b.log].filter((r) => r.id !== id); });
    if (p.done[x.id]) return;
    const o = b.log ? blank(b.log, given(b.log, b.with, x), x) : null; if (b.log) { const l = P.keep[b.log].fields.find((f) => f.k === 'of' && f.to === x.c); if (l) o[l.id] = x.id; }
    change(C.titleOf(x, cx) + ' done', () => { const id = uid(); p.done[x.id] = id; if (b.log) S.e[b.log].push(Object.assign({ id: id, t: Date.now() }, o)); }); cheer();
  }
  // A guided session: one from each part of a built-in list, turning over each time, with why and how, and what was lifted last.
  function stepsOf(b, it) {
    const n = b.log ? cx.all(b.log).length : 0, out = [], c = b.session;
    b.parts.forEach((q) => { if (q.if !== undefined && !yes(q.if, it)) return; const l = cx.all(c).filter((x) => !q.where || C.truthy(V(q.where, x))); const t = Math.max(1, Math.min(l.length, num(q.take, it) || 1)); for (let i = 0; i < t && l.length; i++) { const x = l[(n * t + i) % l.length]; if (!out.some((s) => s.x.id === x.id)) out.push({ x: x, part: q.name || '', sets: Math.max(1, Math.round(num(q.sets, x) || 1)), reps: q.reps !== undefined ? num(q.reps, x) : null, mins: q.mins !== undefined ? num(q.mins, x) : null, rest: q.rest !== undefined ? num(q.rest, x) || 0 : 0 }); } });
    return out;
  }
  B.session = (b, k, it) => {
    const l = stepsOf(b, it), R = b.row || []; if (!l.length) return '<div class="pl-empty"><p>' + W(b.empty || 'Nothing in this session yet', it) + '</p></div>';
    const done = b.log && (cx.byDay(b.log).get(cx.today) || []).length;
    const go = '<button type="button" class="pl-btn big' + (done ? ' is-cool' : '') + '"' + on(k + '.go', () => player(b, l, it)) + '>' + icon('play') + '<span class="pl-btl">' + W(done ? 'Do it again' : b.start || 'Start', it) + '</span></button>';
    return '<div class="pl-sess">' + go + '<ol class="pl-steps">' + l.map((s, i) => '<li data-k="' + esc(s.x.id) + '"><button type="button" class="pl-step"' + on(k + '.' + i, () => howSheet(s, b)) + '><span class="pl-sn">' + (i + 1) + '</span><span class="pl-rm"><span class="pl-rt">' + (R[0] ? W(R[0], s.x) : esc(C.titleOf(s.x, cx))) + '</span><span class="pl-rs">' + (R[1] ? W(R[1], s.x) : esc(s.part)) + '</span></span><span class="pl-rv">' + s.sets + (s.reps ? ' \u00d7 ' + s.reps : s.mins ? ' \u00d7 ' + say(s.mins, 'hm') : '') + '</span></button></li>').join('') + '</ol></div>';
  };
  B.goals = (b, k, it) => { // places on the way, each reached once
    const v = num(b.goals, it) || 0, at = b.at, nx = at.findIndex((x) => v < x), i = nx < 0 ? at.length : nx, prev = i ? at[i - 1] : 0, f = nx < 0 ? 1 : (v - prev) / (at[i] - prev), T = (n) => (b.unit ? C.plural(n, b.unit) : say(n, b.fmt)), from = Math.max(0, Math.min(at.length - 5, i - 2)), five = b.as === 'all' ? at : at.slice(from, from + 5);
    return '<div class="pl-goals">' + (nx < 0 ? '<p class="pl-gn">Every one reached</p>' : '<p class="pl-gn"><b>' + esc(T(Math.ceil((at[i] - v) * 10) / 10)) + '</b> to go to ' + esc(T(at[i])) + '</p>' + bar(f)) + '<div class="pl-gs">' + five.map((x) => '<span class="' + (v >= x ? 'on' : x === at[i] ? 'next' : '') + '"><i>' + (v >= x ? icon('done') : esc(x >= 1e4 ? x / 1e3 + 'k' : String(x))) + '</i><small>' + esc(T(x)) + '</small></span>').join('') + '</div></div>';
  };
  B.photos = (b, k, it) => { // then and now, and every one in between
    const c = b.photos, f = P.keep[c].fields.find((q) => q.k === 'photo').id, l = cx.all(c).filter((x) => /^data:image\//.test(x.r[f] || '')).sort((x, y) => C.whenOf(x, cx) - C.whenOf(y, cx)), one = (x, w) => '<button type="button" class="pl-ph"' + on(k + '.' + x.id, () => tapRow(x)) + '><img alt="" src="' + esc(x.r[f]) + '"><span>' + w + '</span></button>';
    const adder = host.photo ? '<button type="button" class="pl-addrow"' + on(k + '.add', () => shoot(c, f)) + '>' + icon('camera') + '<span>Add a photo</span></button>' : '';
    if (!l.length) return '<div class="pl-empty">' + (b.art ? art(b.art, it, 'sm') : '') + '<p>' + W(b.empty || 'The first photo is the one the rest are held against.', it) + '</p></div>' + adder;
    const a = l[0], z = l[l.length - 1], d = (x) => esc(C.dayWords(C.dayOf(x, cx) || cx.today, cx.today, true)); return '<div class="pl-pair">' + one(a, d(a)) + (l.length > 1 ? one(z, d(z)) : '') + '</div>' + adder;
  };
  async function shoot(c, f) { let p = null; try { p = await host.photo(); } catch (e) { p = null; } if (!p || typeof p.thumb !== 'string') return; add(c, blank(c, { [f]: p.thumb }), 'Photo added'); }

  /* ================================================================== the finished designs (25 December 2026; src/lib/designs.ts) */
  // Each part is the same for everybody who has that design; only the words, the photos and what is kept are theirs. Its sizes are measured
  // from one published app (designs.css). Nothing here is drawn or placed by an AI.
  const G = P.design, D = {};
  const ph = (n, fill) => { const p = G && G.icons[n]; return p ? '<svg class="dg-i" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="' + p[fill ? 1 : 0] + '"/></svg>' : ''; };
  const pic = (x) => { const v = x && x.r.photo; return typeof v === 'string' && /^data:image\//.test(v) ? v : ''; };
  // With no photo there is the app's own icon on its own pale colour: never a letter, never something drawn for it.
  // A thing with no photo of its own gets a 3D picture instead (25 December 2026; Microsoft Fluent Emoji 3D, MIT, public/kit3d), on the app's
  // pale colour. The app's own comes from what its things are called, then from its icon. Only in apps about everyday objects is each thing
  // matched by its own name: a dog called Pepper is not a pepper, and a record called Night Bus is not a bus. No picture known: the icon, for all.
  const B3 = document.documentElement.getAttribute('data-kit3d') || '';
  const O3 = 'alarm-clock apple avocado baby-bottle backpack bacteria bagel balloon banana bar-chart basket basketball bath battery beach beans bear bed bee beer bell bento bicycle bird birthday-cake blossom blueberries boat bone bookmark books bow box brain bread bricks broccoli broom bubbles bucket bug burger burrito bus butter butterfly cactus cake calendar camera camping candle car card carrot cat cereal chart-up cheese cherries chess chick chicken chilli chocolate city clipboard cloud clover cocktail coconut coffee coin cookie corn cricket croissant crown crystal-ball cucumber cupcake dice disc dog door doughnut dress droplet duck egg envelope feather film fir fire fish football fork-knife fox frog frying-pan game garlic gift glasses globe glowing-star gold-medal golf graduation grapes green-apple green-heart greens guitar hammer headphones heart herb honey horse hourglass house ice-cream jar key kite kiwi ladder laptop leek lemon light-bulb lipstick lock lollipop lotion luggage magnifier mango map maple-leaf meal medal memo microscope milk money-bag moon motorbike mountain mushroom music newspaper noodles notebook onion open-book orange owl paella paint pancakes panda parcel party pasta paw peach peanuts pear peas pencil penguin pepper phone piano pie pill pin pineapple pizza plane plaster popcorn potato potted-plant pound purple-heart puzzle rabbit rainbow rice ring rocket rose rugby salad salt sandwich saw scissors screwdriver seedling shirt shopping-bags smoothie snowflake soap sofa sparkling-heart spider sponge star steak stethoscope stew stopwatch strawberry sun sunflower sushi syringe taco target tea teapot teddy tennis tent thermometer thread tick ticket tin toilet tomato toolbox tooth toothbrush torch train trainer tree trolley trophy tropical-fish tulip turtle umbrella unicorn waffle wand wastebasket watch watermelon wine wrench yarn zzz'.split(' '), W3 = {}; O3.forEach((n) => (W3[n] = n)); 'fork-knife restaurant dinner lunch supper cafe dining brunch|sofa living lounge sitting snug|bath bathroom shower ensuite|toilet loo wc cloakroom|bed bedroom sheets mattress spare|frying-pan kitchen pan recipe oven hob|door hall hallway landing porch entrance cupboard|books book novel library study|disc record vinyl album cd lp|toolbox tool garage shed drill sander jigsaw|ladder stepladder steps|wrench spanner socket|saw saws handsaw|bucket mop washer|tree garden trimmer hedge oak trees|greens leek kale cabbage lettuce spinach chard beetroot|carrot parsnip vegetable allotment crop radish|beans bean|peas pea|potted-plant plant monstera pothos fern houseplant basil|cactus succulent aloe|seedling seed sprout|bee hive beehive honeybee inspection|house home flat|fire boiler fireplace barbecue bbq|car van mot tyre|bicycle bike cycle|tent camping|luggage trip travel holiday suitcase packing|map place walk route|film movie cinema series|ticket gig concert show theatre|guitar chord band|piano keyboard scales|trainer run running shoe|money-bag saving savings budget spending fund wage|coin cash|pill tablet medicine vitamin dose|plaster injury|brain migraine headache mood|thermometer temperature|tooth dentist|zzz sleep nap|dog puppy|cat kitten|paw pet|horse pony|fish aquarium|football match soccer|dress outfit clothes|shirt tshirt jumper|thread sewing|yarn knitting crochet|paint painting art|game videogame|puzzle jigsaws|gift present christmas|party birthday|wine cellar|beer pub ale|clipboard job chore task|phone charger|laptop computer|tea mug|pasta spaghetti lasagne|noodles noodle ramen|chilli curry|bread loaf sourdough|broom cleaning vacuum hoover|wastebasket bin rubbish|notebook diary note journal|bird robin sparrow'.split('|').forEach((g) => { const w = g.split(' '); w.slice(1).forEach((x) => (W3[x] = w[0])); });
  const I3 = {}; 'house:house potted-plant:potted-plant plant:seedling leaf:herb drop:droplet sun:sun scissors:scissors flower:blossom tree:tree magnifying-glass:magnifier calendar-blank:calendar list-checks:clipboard binoculars:bird bird:bird chart-bar:bar-chart book:books books:books book-open:open-book bookmark-simple:bookmark clock:alarm-clock paw-print:paw dog:dog cat:cat fish:fish bug:bug car:car bicycle:bicycle wrench:wrench hammer:hammer broom:broom washing-machine:soap cooking-pot:stew carrot:carrot coffee:coffee wine:wine shopping-bag:shopping-bags package:box gift:gift ticket:ticket airplane-tilt:plane map-pin:map mountains:mountain camera:camera pill:pill heartbeat:heart moon-stars:moon target:target timer:stopwatch piano-keys:piano footprints:trainer tooth:tooth barbell:medal music-notes:music guitar:guitar game-controller:game film-strip:film paint-brush:paint t-shirt:shirt sneaker:trainer star:star heart:heart trophy:trophy coin:coin currency-gbp:money-bag file-text:memo key:key phone:phone envelope:envelope pencil-simple:pencil bell:bell moon:moon'.split(' ').forEach((p) => { const q = p.split(':'); I3[q[0]] = q[1]; });
  const named3 = (s) => { const w = String(s || '').toLowerCase().split(/[^a-z]+/).filter(Boolean).reverse(); for (const x of w) for (const y of [x, x.replace(/s$/, ''), x.replace(/es$/, ''), x.replace(/ies$/, 'y'), x + 's']) if (C.own(W3, y)) return W3[y]; return ''; };
  const OWN3 = /^(house|potted-plant|plant|leaf|flower|tree|wrench|hammer|broom|washing-machine|cooking-pot|carrot|coffee|shopping-bag|package|gift|t-shirt)$/;
  const app3 = () => (B3 && G ? named3(G.words.one) || I3[G.icon] || '' : '');
  document.addEventListener('error', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('dg-3d')) t.outerHTML = ph(G.icon, true); }, true); // it did not load: the icon
  const obj = (x) => { const a = app3(); if (!a) return ''; return '<img class="dg-3d" alt="" draggable="false" src="' + esc(B3 + ((OWN3.test(G.icon) && named3(C.titleOf(x, cx))) || a) + '.webp') + '">'; };
  const img = (x, c) => (pic(x) ? '<img class="' + c + '" alt="" src="' + esc(pic(x)) + '">' : '<span class="' + c + ' dg-nopic">' + (obj(x) || ph(G.icon, true)) + '</span>');
  const things = () => (P.keep.things ? cx.all('things') : []), nameOf = (x) => esc(C.titleOf(x, cx));
  const by = (x) => { const s = x.r.t && C.ymd(new Date(x.r.t)); return C.isDay(s) ? s : S.born; };
  // One job of one thing: when it was done last, when it is next, and how far along that it is.
  function jobOf(x, i) {
    const j = G.jobs[i], every = Math.max(1, Math.round(+x.r['every' + (i + 1)] || j.every)); let last = 0, ago = 0;
    for (const r of S.e.done || []) if (r.thing === x.id && r.job === j.do && r.on > last) last = r.on;
    const day = last ? C.ymd(new Date(last)) : null, due = day ? C.addDays(day, every) : G.scene && i ? C.addDays(by(x), every) : by(x), left = C.dayNum(due) - C.dayNum(cx.today); if (day || (G.scene && i)) ago = C.dayNum(cx.today) - C.dayNum(day || by(x)); // a second job of something new (feeding) counts from the day it came
    return { x: x, i: i, j: j, every: every, day: day, due: due, left: left, ago: ago, share: day || (G.scene && i) ? Math.max(0, Math.min(1, ago / every)) : 1 };
  }
  const jobsOf = (x) => (G.jobs || []).map((j, i) => jobOf(x, i)), allJobs = (l) => l.flatMap(jobsOf).sort((a, b) => a.left - b.left);
  const days = (n) => n + (n === 1 ? ' day' : ' days');
  const when = (n) => (n < 0 ? days(-n) + ' late' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'in ' + days(n));
  const whenDay = (q) => (q.left < 2 ? when(q.left) : q.left < 7 ? C.dayDate(q.due).toLocaleDateString('en-GB', { weekday: 'long' }) : C.dayDate(q.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }));
  const doneNow = (q) => (S.e.done || []).filter((r) => r.thing === q.x.id && r.job === q.j.do && C.ymd(new Date(r.on)) === cx.today);
  function doJob(q) {
    const had = doneNow(q); buzz();
    if (had.length) return change('Not done', () => { S.e.done = S.e.done.filter((r) => !had.includes(r)); });
    change(C.titleOf(q.x, cx) + ': ' + q.j.done.toLowerCase(), () => { S.e.done.push({ id: uid(), t: Date.now(), thing: q.x.id, job: q.j.do, on: Date.now() }); });
  }
  const none1 = (k) => '<div class="dg-none">' + ph(G.icon) + '<b>' + esc(G.words.empty) + '</b><p>' + esc(G.words.hint) + '</p><button type="button" class="dg-go"' + on(k + '.first', () => (G.id === 'shelf' ? add('loans', blank('loans', {})) : form('things', null, blank('things', {})))) + '>' + esc(G.id === 'shelf' ? G.words.lend : 'Add ' + aAn(G.words.one)) + '</button></div>';
  const dateOf = (x) => (C.isDay(x.r.on) ? x.r.on : null), dateWords = (d) => { const n = C.dayNum(d) - C.dayNum(cx.today); return G.words.ahead ? when(n) : n === 0 ? 'Today' : n === -1 ? 'Yesterday' : C.dayDate(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
  const next = (x) => { const q = allJobs([x])[0]; return q ? q : null; };
  const lineOf = (x) => { const q = next(x), p = x.r.place, d = dateOf(x); return [p ? esc(p) : '', q ? esc(q.left > 1 ? whenDay(q) : 'every ' + (q.every === 1 ? 'day' : days(q.every))) : d ? esc(dateWords(d)) : ''].filter(Boolean).join(', '); };

  // Another view of the same screen comes in from the side it is on, as the kit's own panes do.
  const slide = (id, to) => { const b = $('s-' + id).querySelector('[data-part="body"]'); if (b && b.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) b.animate([{ transform: 'translateX(' + 28 * to + 'px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  D.gallery = (k) => {
    const l = things(); if (!l.length) return none1(k);
    const vs = G.views.map((n, i) => [n, i]).filter((v) => v[0]), v = vs.some((q) => q[1] === U.gview) ? U.gview : vs[0][1], go = (n) => { const to = n > v ? 1 : -1; U.gview = n; U.gplace = null; paint(); slide('all', to); };
    let h = '<div class="dg-seg" role="tablist">' + vs.map((q) => '<button type="button" role="tab" class="' + (q[1] === v ? 'on' : '') + '" aria-selected="' + (q[1] === v) + '"' + on(k + '.v' + q[1], () => go(q[1])) + '>' + esc(q[0]) + '</button>').join('') + '</div>';
    const m = new Map(); l.forEach((x) => { const p = x.r.place || ''; if (!m.has(p)) m.set(p, []); m.get(p).push(x); });
    const opts = P.keep.things.map.place ? P.keep.things.map.place.opts || [] : [], at = (p) => (p === '' ? 1e3 : opts.includes(p) ? opts.indexOf(p) : 500), ps = Array.from(m.keys()).sort((a, b) => at(a) - at(b));
    const count = (n) => n + ' ' + (n === 1 ? G.words.one : G.words.many);
    h = '<span class="dg-tot">' + esc(count(l.length)) + '</span>' + h;
    if (v === 0) return h + ps.map((p) => {
      const xs = m.get(p), shots = xs.slice().sort((a, b) => !!pic(b) - !!pic(a)).slice(0, 3), due = allJobs(xs).filter((q) => q.left <= 0), one = due.length && due.every((q) => q.i === due[0].i), dd = xs.map(dateOf).filter(Boolean).sort(), d = dd[dd.length - 1];
      return '<button type="button" class="dg-r" data-k="' + esc(p || '-') + '"' + on(k + '.p.' + p, () => { U.gview = 1; U.gplace = p; paint(); const s = $('s-all').querySelector('.ui-scroll'); if (s) s.scrollTop = 0; }) + '><span class="dg-m n' + shots.length + '">' + shots.map((x) => img(x, 'dg-ph')).join('') + '</span><span class="dg-t"><span><b>' + esc(p || 'Somewhere else') + '</b><small>' + esc(count(xs.length) + (d ? ', ' + (G.words.ahead ? '' : 'last ') + dateWords(d).toLowerCase().replace(/ (january|february|march|april|may|june|july|august|september|october|november|december)$/, (w) => ' ' + C.capital(w.trim())) : '')) + '</small></span>' + (due.length ? '<span class="dg-due">' + due.length + (one ? ' to ' + esc(due[0].j.do.toLowerCase()) : ' to do') + '</span>' : '') + '</span></button>';
    }).join('');
    if (v === 1) {
      const f = U.gplace, xs = f === null || f === undefined || !m.has(f) ? l : m.get(f);
      return h + (ps.length > 1 ? '<div class="ui-chips scroll dg-chips">' + [null].concat(ps).map((p, i) => '<button type="button" class="ui-chip' + ((p === null ? xs === l : f === p && xs !== l) ? ' on' : '') + '"' + on(k + '.f' + i, () => { U.gplace = p; paint(); }) + '>' + esc(p === null ? 'All' : p || 'Somewhere else') + '</button>').join('') + '</div>' : '') +
        '<div class="dg-list">' + xs.slice().sort((a, b) => C.titleOf(a, cx).localeCompare(C.titleOf(b, cx))).map((x) => { const q = next(x); return '<button type="button" class="dg-li" data-k="' + esc(x.id) + '"' + on(k + '.x.' + x.id, () => page(x)) + '>' + img(x, 'dg-th') + '<span><b>' + nameOf(x) + '</b><small>' + lineOf(x) + '</small></span>' + (q && q.left <= 0 ? '<span class="dg-due">' + esc(when(q.left)) + '</span>' : ph('caret-right')) + '</button>'; }).join('') + '</div>';
    }
    const with1 = l.filter(pic); return h + (with1.length ? '<div class="dg-pics">' + with1.map((x) => '<button type="button" data-k="' + esc(x.id) + '" aria-label="' + nameOf(x) + '"' + on(k + '.g.' + x.id, () => page(x)) + '>' + img(x, 'dg-ph') + '</button>').join('') + '</div>' : '<p class="dg-quiet">Photos you add show here.</p>');
  };
  // The one thing this screen is about: on its own page that thing, and on the first screen the one that has waited longest.
  const about1 = (it) => it || (allJobs(things())[0] || {}).x || things()[0];
  D.hero = (k, it) => {
    const x = about1(it); if (!x) return none1(k); const q = next(x), n = allJobs(things()).filter((z) => z.left <= 0).length;
    const h = '<div class="dg-hero">' + img(x, 'dg-ph') + '<div class="dg-pills">' + (x.r.place ? '<span>' + ph('map-pin') + '<q>' + esc(x.r.place) + '</q></span>' : '') + (q ? '<span>' + ph(q.j.icon, true) + '<q>' + esc(when(q.left)) + '</q></span>' : dateOf(x) ? '<span>' + ph('calendar-blank') + '<q>' + esc(dateWords(dateOf(x))) + '</q></span>' : '') + '</div></div><h1 class="dg-h1">' + nameOf(x) + '</h1>';
    return h + '<p class="dg-s">' + (it ? lineOf(x) || esc(C.capital(G.words.one)) : n ? (q && q.left <= 0 && n > 1 ? 'One of ' + n + ' things to do today' : 'One thing to do today') : 'Nothing to do today') + '</p>';
  };
  D.rings = (k, it) => {
    const x = about1(it); if (!x) return '';
    return '<div class="dg-rings">' + jobsOf(x).map((q) => { const d = doneNow(q).length > 0; return '<button type="button" class="dg-c' + (q.i + 1) + '"' + on(k + '.' + q.i, () => doJob(q)) + ' aria-label="' + esc(q.j.do + ', ' + when(q.left) + (d ? '. Take it back' : '. Mark as done')) + '"><span class="dg-rg"><svg viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="30"/><circle class="b" cx="33" cy="33" r="30" pathLength="100" stroke-dasharray="' + Math.round(q.share * 100) + ' 100"' + (q.share < 0.01 ? ' style="opacity:0"' : '') + '/></svg>' + ph(q.j.icon, true) + '</span>' + esc(q.j.do) + '<b>' + esc(when(q.left)) + '</b><small>' + (q.day ? (q.ago ? 'Last: ' + days(q.ago) + ' ago' : 'Done today') : 'Not done yet') + '</small></button>'; }).join('') + '</div>';
  };
  const taskRow = (q, k) => { const d = doneNow(q).length > 0; return '<div class="dg-k dg-c' + (q.i + 1) + (d ? ' is-done' : '') + '" data-k="' + esc(q.x.id) + q.i + '"><button type="button" class="dg-kb"' + on(k + '.o.' + q.x.id + q.i, () => { if (!U.stack.some((s) => s.id === q.x.id)) page(q.x); else doJob(q); }) + '><span class="dg-d">' + ph(q.j.icon, true) + '</span><span class="dg-kt">' + esc(q.j.do) + ' ' + nameOf(q.x) + (q.left < 0 && !d ? '<small>' + esc(when(q.left)) + '</small>' : '') + '</span></button><button type="button" class="dg-o" aria-pressed="' + d + '" aria-label="' + (d ? 'Done: ' : 'Mark as done: ') + esc(q.j.do) + ' ' + nameOf(q.x) + '"' + on(k + '.t.' + q.x.id + q.i, () => doJob(q)) + '><span>' + ph('check') + '</span></button></div>'; };
  D.jobs = (k, it) => {
    const l = allJobs(it ? [it] : things()), due = l.filter((q) => q.left <= 0), did = l.filter((q) => q.left > 0 && doneNow(q).length); if (!l.length) return it ? '' : k.indexOf('today.') === 0 && G.id === 'today' ? '' : none1(k);
    const n = due[0] ? null : l[0];
    return '<div class="dg-card"><h2>Today</h2>' + due.concat(did).map((q) => taskRow(q, k)).join('') + (due.length || did.length ? '' : '<p class="dg-quiet">Nothing today. Next: ' + esc(n.j.do.toLowerCase()) + ' ' + nameOf(n.x) + ', ' + esc(n.left < 2 ? 'tomorrow' : when(n.left)) + '.</p>') +
      (due.length > 1 ? '<button type="button" class="dg-all"' + on(k + '.all', () => { buzz(); change(due.length + ' done', () => { due.forEach((q) => S.e.done.push({ id: uid(), t: Date.now(), thing: q.x.id, job: q.j.do, on: Date.now() })); }); }) + '>Do them all</button>' : '') + '</div>';
  };
  D.soon = (k) => {
    const l = allJobs(things()).filter((q) => q.left > 0 && q.left <= 14).slice(0, 12); if (!l.length) return ''; const g = []; l.forEach((q) => { const w = whenDay(q); if (!g.length || g[g.length - 1][0] !== w) g.push([w, []]); g[g.length - 1][1].push(q); });
    return '<div class="dg-soon"><h2>Coming up</h2>' + g.map((q) => '<h3>' + esc(q[0]) + '</h3><div>' + q[1].map((z) => '<button type="button" class="dg-li" data-k="' + esc(z.x.id) + z.i + '"' + on(k + '.' + z.x.id + z.i, () => page(z.x)) + '>' + img(z.x, 'dg-th') + '<span><b>' + nameOf(z.x) + '</b><small>' + esc(z.j.do) + '</small></span>' + ph('caret-right') + '</button>').join('') + '</div>').join('') + '</div>';
  };
  D.facts = (k, it) => { // whatever else is kept about it
    const l = P.keep.things.fields.filter((f) => !/^(name|place|photo|on|every\d)$/.test(f.id)).map((f) => [f.label, plain(C.show(C.get(it, f.id, cx), f.fmt || '', cx, f))]).filter((f) => f[1] && f[1] !== '\u2013');
    return l.length ? '<div class="dg-card dg-facts">' + l.map((f) => '<p><span>' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b></p>').join('') + '</div>' : '';
  };
  D.cards = (k) => {
    const l = things(); if (!l.length) return none1(k); const key = (x) => { const q = next(x), d = dateOf(x); if (q) return q.left; if (!d) return 1e6; const n = C.dayNum(d) - C.dayNum(cx.today); return G.words.ahead ? (n < 0 ? 1e5 - n : n) : -n; };
    return l.slice().sort((a, b) => key(a) - key(b)).map((x) => { const q = next(x), d = dateOf(x), n = d ? C.dayNum(d) - C.dayNum(cx.today) : null, tag = q ? (q.left <= 0 ? when(q.left) : '') : G.words.ahead && n !== null && n >= 0 ? when(n) : ''; return '<button type="button" class="dg-cd' + (pic(x) ? '' : ' is-bare') + '" data-k="' + esc(x.id) + '"' + on(k + '.' + x.id, () => page(x)) + '>' + img(x, 'dg-ph') + (tag ? '<em>' + esc(tag) + '</em>' : '') + '<span class="dg-cw"><b>' + nameOf(x) + '</b><small>' + lineOf(x) + '</small></span></button>'; }).join('');
  };
  const outNow = () => cx.all('loans').filter((x) => !C.truthy(x.r.back)), lateBy = (x) => (C.isDay(x.r.due) ? C.dayNum(cx.today) - C.dayNum(x.r.due) : null);
  D.counts = (k) => {
    const o = outNow(), late = o.filter((x) => lateBy(x) > 0).length, back = cx.all('loans').length - o.length;
    return '<button type="button" class="dg-act"' + on(k + '.lend', () => form('loans', null, blank('loans', {}), null, G.words.lend)) + '>' + esc(G.words.lend) + '</button><h1 class="dg-h1">' + esc(G.words.title) + '</h1>' +
      [['bookmark-simple', G.words.out, o.length, () => { const e = $('s-out').querySelector('.dg-h2'); if (e) e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }], ['clock', G.words.late, late, () => open('late')], ['users', G.words.people, cx.all('people').length, () => open('people')], ['clock-counter-clockwise', G.words.returned, back, () => open('home')]].filter((r, i) => i !== 0 || r[2]).map((r) => '<button type="button" class="dg-row"' + on(k + '.' + r[0], r[3]) + '>' + ph(r[0]) + '<span>' + esc(r[1]) + '<em>' + r[2] + '</em>' + ph('caret-right') + '</span></button>').join('');
  };
  const long = (n) => { const m = Math.max(...n.split(/[\s-]+/).map((w) => w.length)); return m > 9 ? ' class="l' + (m > 12 ? 2 : 1) + '"' : ''; }; // a long word gets smaller letters, never a break in the middle
  // A cover for something with no photo of its own: its name in the app's type on two flat colours of the app's own set, always the same for a name.
  const cover = (x) => { if (pic(x)) return '<span class="dg-cv"><img alt="" src="' + esc(pic(x)) + '"></span>'; const n = C.titleOf(x, cx); let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) >>> 0; return '<span class="dg-cv v' + (h % 4) + '"><b' + long(n) + '>' + esc(n) + '</b><i>' + (obj(x) || ph(G.icon, true)) + '</i></span>'; };
  D.out = (k) => {
    const l = outNow().sort((a, b) => String(a.r.on || '').localeCompare(String(b.r.on || ''))); if (!l.length) return none1(k);
    return '<h2 class="dg-h2">' + esc(G.words.longest) + '</h2>' + l.map((x) => {
      const t = cx.find('things', x.r.thing), w = cx.find('people', x.r.who), n = C.isDay(x.r.on) ? C.dayNum(cx.today) - C.dayNum(x.r.on) : null, late = lateBy(x), nm = t ? C.titleOf(t, cx) : C.capital(G.words.one); if (!t) return '';
      return '<section class="dg-b" data-k="' + esc(x.id) + '"><p>' + (w ? nameOf(w) + ' has' : 'Out') + '</p><h3>' + esc(nm) + '</h3><div>' + '<button type="button" class="dg-cvb" aria-label="' + esc('Change ' + nm) + '"' + on(k + '.e.' + x.id, () => form('loans', x.id)) + '>' + cover(t) + '</button><div class="dg-f"><button type="button"' + on(k + '.a.' + x.id, () => UI.copy(G.words.ask.replace(/\{thing\}|\bthing\b/, () => nm), 'Message copied')) + '>Copy a reminder</button><button type="button"' + on(k + '.h.' + x.id, () => { buzz(); patch('loans', x.id, { back: true }, nm + ' is back'); }) + '>' + esc(G.words.home) + '</button>' + (n !== null ? '<span>' + (n > 0 ? days(n) : 'Since today') + '</span>' : '') + (late === null ? '' : '<span class="' + (late > 0 ? 'late' : '') + '">' + (late > 0 ? days(late) + ' late' : late === 0 ? 'Due today' : 'Due in ' + days(-late)) + '</span>') + '</div></div></section>';
    }).join('');
  };
  D.covers = (k) => { // everything they have, three across, each with where it is
    const l = things(); if (!l.length) return '<div class="dg-none">' + ph(G.icon) + '<b>' + esc('No ' + G.words.many + ' yet') + '</b><p>' + esc('Add the ones you lend.') + '</p><button type="button" class="dg-go"' + on(k + '.first', () => form('things', null, blank('things', {}))) + '>' + esc('Add ' + aAn(G.words.one)) + '</button></div>';
    const f = (U.find[k] || '').trim().toLowerCase(), o = new Map(outNow().map((x) => [x.r.thing, cx.find('people', x.r.who)])), s = l.filter((x) => !f || C.titleOf(x, cx).toLowerCase().includes(f)).sort((a, b) => C.titleOf(a, cx).localeCompare(C.titleOf(b, cx)));
    return (l.length > 5 || f ? '<label class="pl-find">' + icon('search') + '<input type="search" placeholder="' + esc('Search ' + G.words.many) + '" data-find="' + esc(k) + '" value="' + esc(U.find[k] || '') + '" autocomplete="off"></label>' : '') + (s.length ? '<div class="dg-lib">' + s.map((x) => '<button type="button" data-k="' + esc(x.id) + '"' + on(k + '.' + x.id, () => form('things', x.id)) + '>' + cover(x) + '<small>' + (o.has(x.id) ? esc('With ' + (o.get(x.id) ? C.titleOf(o.get(x.id), cx) : 'someone')) : 'At home') + '</small></button>').join('') + '</div>' : '<p class="dg-quiet">Nothing matches</p>');
  };

  /* ---------- one number, kept each day ---------- */
  const N = G && G.number, RANGES = [['1W', 7], ['1M', 30], ['6M', 6], ['1Y', 12], ['All', 0]];
  // 7h 12m, 3.4 km, £120: as the kit's own lists say it, so the big number and its row agree.
  const sayN = (v) => {
    if (v === null || !isFinite(v)) return '\u2013'; const s = v < 0 ? '\u2212' : '', a = Math.abs(v);
    if (N.k === 'mins') { const m = Math.round(a), h = Math.floor(m / 60), r = m % 60; return s + (h ? h + 'h' + (r ? ' ' + r + 'm' : '') : r + 'm'); }
    const d = N.step < 1 || (a < 10 && a % 1) ? 1 : 0, w = (Math.round(a * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('en-GB', { minimumFractionDigits: N.step < 1 ? 1 : 0, maximumFractionDigits: d });
    return s + (N.k === 'money' ? '\u00a3' + w : w + (N.unit ? ' ' + N.unit : ''));
  };
  const vals = () => cx.all('entries').filter((x) => C.num(x.r.amount) !== null && C.isDay(x.r.on)).map((x) => ({ d: x.r.on, v: +x.r.amount })).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  const perDay = (l) => { const m = new Map(); l.forEach((q) => { const w = m.get(q.d) || []; w.push(q.v); m.set(q.d, w); }); return Array.from(m, ([d, w]) => ({ d: d, v: N.how === 'total' ? w.reduce((a, b) => a + b, 0) : N.how === 'last' ? w[w.length - 1] : w.reduce((a, b) => a + b, 0) / w.length })); };
  const sum1 = (l) => (l.length ? (N.how === 'total' ? l.reduce((a, q) => a + q.v, 0) : N.how === 'last' ? l[l.length - 1].v : l.reduce((a, q) => a + q.v, 0) / l.length) : null);
  const within = (l, a, b) => l.filter((q) => q.d >= a && q.d <= b);
  const back = (n) => C.addDays(cx.today, -n), monthBack = (n) => { const d = C.dayDate(cx.today); return C.ymd(new Date(d.getFullYear(), d.getMonth() - n, 1)); };
  // Better, worse or only different: green and amber are used only where it is known which way is good.
  const way = (d) => (!d ? 'same' : !N.good ? 'plain' : (d > 0) === (N.good === 'up') ? 'good' : 'worse');
  const goDay = () => form('entries', null, blank('entries', {}));
  D.band = (k) => {
    const id = k.split('.')[0]; return '<div class="dg-hd"><button type="button" class="dg-set" aria-label="Settings"' + on('go.set', () => openSet()) + '>' + ph('gear-six') + '</button><h1>' + esc(G.words.title) + '</h1><button type="button" class="dg-plus" aria-label="' + esc('Add ' + aAn(G.words.one)) + '"' + on(k + '.add', goDay) + '>' + ph('plus') + '</button><div class="dg-tb" role="tablist" data-bleed>' + main.map((o) => '<button type="button" role="tab" class="' + (o.id === id ? 'on' : '') + '" aria-selected="' + (o.id === id) + '"' + on('go.' + o.id, () => open(o.id)) + '><span>' + W(o.title) + '</span></button>').join('') + '</div></div>';
  };
  function points(l, r) { // where the line goes: a day each for a week or a month, a month each for longer
    if (r[1] === 7 || r[1] === 30) return within(l, back(r[1] - 1), cx.today).map((q) => ({ at: r[1] - 1 - (C.dayNum(cx.today) - C.dayNum(q.d)), of: r[1] - 1, v: q.v }));
    const f = l[0].d, far = r[1] || Math.max(2, Math.min(36, (C.dayDate(cx.today).getFullYear() - C.dayDate(f).getFullYear()) * 12 + C.dayDate(cx.today).getMonth() - C.dayDate(f).getMonth() + 1)), out = [];
    for (let i = far - 1; i >= 0; i--) { const a = monthBack(i), b = i ? C.addDays(monthBack(i - 1), -1) : cx.today, w = within(l, a, b); if (w.length) out.push({ at: far - 1 - i, of: far - 1, v: sum1(w) }); }
    return out;
  }
  function scale(lo, hi) { // three lines that read well: 6 h, 7 h, 8 h
    const span = Math.max(hi - lo, N.k === 'mins' ? 10 : N.step), steps = N.k === 'mins' ? [5, 10, 15, 30, 60, 120, 180, 240, 300, 600, 1200, 1800, 3000, 6000] : []; let s = steps.find((x) => x * 2 >= span);
    if (!s) { const p = Math.pow(10, Math.floor(Math.log10(span / 2))); s = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => x * 2 >= span - 1e-9) || p * 10; if (N.step >= 1) s = Math.max(1, Math.ceil(s)); }
    let a = Math.floor(lo / s + 1e-9) * s; for (let i = 0; a + 2 * s < hi - 1e-9 && i < 20; i++) { s = N.k === 'mins' ? steps.find((x) => x > s) || s * 2 : s * 2; a = Math.floor(lo / s + 1e-9) * s; } return [a, a + s, a + 2 * s];
  }
  D.worth = (k) => {
    const l = perDay(vals());
    if (!l.length) return '<div class="dg-big is-empty"><div class="dg-n"><div><p>' + esc(G.words.title) + '</p><strong>' + esc('No ' + G.words.many + ' yet') + '</strong></div>' + ph(G.icon) + '</div><div class="dg-ch"><svg viewBox="0 0 284 91" preserveAspectRatio="none" aria-hidden="true"><path class="g d" d="M0 0H284"/><path class="g d" d="M0 45.5H284"/><path class="g" d="M0 91H284"/></svg></div><p class="dg-quiet">' + esc('Two or three, and your line starts here.') + '</p><button type="button" class="dg-rg none1"' + on(k + '.first', goDay) + '>' + esc('Add ' + aAn(G.words.one)) + '</button></div>';
    const r = RANGES.find((q) => q[0] === U.range) || (l[0].d < monthBack(1) ? RANGES[2] : RANGES[1]), n = r[1], days1 = n === 7 || n === 30, a = !n ? l[0].d : days1 ? back(n - 1) : monthBack(n - 1), now1 = within(l, a, cx.today);
    const was = !n ? [] : days1 ? within(l, back(2 * n - 1), back(n)) : within(l, monthBack(2 * n - 1), C.addDays(a, -1)), name = { '1W': 'last 7 days', '1M': 'last 30 days', '6M': 'last 6 months', '1Y': 'last 12 months', All: 'since you began' }[r[0]];
    const v = sum1(now1), then = N.how === 'last' ? (now1.length > 1 ? now1[0].v : null) : sum1(was), diff = v !== null && then !== null ? v - then : null, small = diff !== null && Math.abs(diff) < (N.k === 'mins' ? 1 : N.step / 2);
    const words = diff === null ? '' : small ? 'The same as before' : sayN(Math.abs(diff)) + (diff > 0 ? ' more ' : ' less ') + (N.how === 'last' ? 'than at the start' : 'than the ' + name.replace('last', '').trim() + ' before');
    const pts = points(l, r); let g = '';
    if (pts.length) {
      const vs = pts.map((q) => q.v), sc = scale(Math.min(...vs), Math.max(...vs)), y = (q) => 91 - ((q - sc[0]) / (sc[2] - sc[0])) * 91, x = (q) => 10 + (q.of ? q.at / q.of : 0.5) * 264, line = pts.map((q) => x(q).toFixed(1) + ',' + y(q.v).toFixed(1)).join(' ');
      g = '<div class="dg-ch">' + sc.map((q) => '<span style="top:' + y(q).toFixed(1) + 'px">' + esc(sayN(q)) + '</span>').join('') + '<svg viewBox="0 0 284 91" preserveAspectRatio="none" role="img" aria-label="' + esc(G.words.title + ', ' + name) + '">' + sc.map((q, i) => '<path class="g' + (i ? ' d' : '') + '" d="M0 ' + y(q).toFixed(1) + 'H284"/>').join('') + (pts.length > 1 ? '<polygon points="' + x(pts[0]).toFixed(1) + ',91 ' + line + ' ' + x(pts[pts.length - 1]).toFixed(1) + ',91"/><polyline points="' + line + '"/>' : '') + '</svg>' + (pts.length === 1 ? '<i style="left:calc(48px + (100% - 48px) * ' + (x(pts[0]) / 284).toFixed(3) + ');top:' + y(pts[0].v).toFixed(1) + 'px"></i>' : '') + '</div>';
    } else g = '<div class="dg-ch is-none"><p class="dg-quiet">Nothing in the ' + esc(name) + '.</p></div>';
    const lab1 = N.how === 'last' ? 'Latest, ' + C.dayWords(l[l.length - 1].d, cx.today).replace(/^(Today|Yesterday)$/, (m) => m.toLowerCase()) : (N.how === 'total' ? 'In all, ' : C.capital(aAn(G.words.one)) + ', ') + name;
    return '<div class="dg-big"><div class="dg-n"><div><p>' + esc(lab1) + '</p><strong data-roll>' + esc(sayN(N.how === 'last' ? l[l.length - 1].v : v)) + '</strong></div>' + (words ? '<div class="dg-tr w-' + (small ? 'same' : way(diff)) + '">' + ph(small ? 'equals' : diff > 0 ? 'arrow-circle-up' : 'arrow-circle-down') + '<span>' + esc(words) + '</span></div>' : '') + '</div>' + g + '<div class="dg-rg" role="tablist">' + RANGES.map((q) => '<button type="button" role="tab" class="' + (q === r ? 'on' : '') + '" aria-selected="' + (q === r) + '" aria-label="' + ({ '1W': 'One week', '1M': 'One month', '6M': 'Six months', '1Y': 'One year', All: 'All of it' }[q[0]]) + '"' + on(k + '.' + q[0], () => { U.range = q[0]; paint(); }) + '>' + q[0] + '</button>').join('') + '</div></div>';
  };
  const pct1 = (a, b) => { if (a === null || b === null || !b) return ''; const p = Math.round(((a - b) / Math.abs(b)) * 100); return p ? '<em class="w-' + way(p) + '">' + ph(p > 0 ? 'arrow-up' : 'arrow-down') + Math.min(999, Math.abs(p)) + '%</em>' : ''; };
  D.sums = (k) => {
    const l = perDay(vals());
    if (!l.length) return '<h2 class="dg-sh">' + esc(C.capital(G.words.many)) + '</h2><div class="dg-wc">' + [[G.icon, 'Latest'], ['calendar-blank', 'This week'], ['trend-up', 'Highest']].map((q) => '<div class="dg-w"><span class="dg-wd">' + ph(q[0]) + '</span><span class="dg-nm">' + q[1] + '</span><b>\u2013</b></div>').join('') + '</div>';
    const z = l[l.length - 1], w = within(l, back(6), cx.today), w0 = within(l, back(13), back(7)), hi = l.reduce((m, q) => (q.v > m.v ? q : m)), lo = l.reduce((m, q) => (q.v < m.v ? q : m)), day1 = (q) => C.dayWords(q.d, cx.today);
    const row1 = (i, n, s, p, v, d) => '<button type="button" class="dg-w"' + on(k + '.' + n, () => { U.day = null; if (d) { const r = S.e.entries.slice().reverse().find((q) => q.on === d); if (r) return form('entries', r.id); } open('list'); }) + '><span class="dg-wd">' + ph(i) + '</span><span class="dg-nm">' + esc(n) + (s ? '<small>' + esc(s) + '</small>' : '') + '</span>' + p + '<b>' + esc(sayN(v)) + '</b></button>';
    return '<h2 class="dg-sh">' + esc(C.capital(G.words.many)) + '</h2><div class="dg-wc">' + row1(G.icon, 'Latest', day1(z), l.length > 1 ? pct1(z.v, l[l.length - 2].v) : '', z.v, z.d) + (w.length ? row1('calendar-blank', 'This week', '', N.how === 'last' ? '' : pct1(sum1(w), sum1(w0)), sum1(w), null) : '') + (l.length > 2 ? row1('trend-up', 'Highest', day1(hi), '', hi.v, hi.d) + row1('trend-down', 'Lowest', day1(lo), '', lo.v, lo.d) : '') + '</div>';
  };
  D.goal = (k) => {
    const g = C.num(S.set.goal === undefined ? P.setMap.goal.usual : S.set.goal), l = perDay(vals()), z = l[l.length - 1], put1 = (v) => { S.set.goal = v; buzz(); newCx(); save(); paint(); }, base = g || (z ? Math.round(z.v / N.step) * N.step : N.step * 10), ok = (v) => (N.good === 'down' ? v <= g : v >= g), st = N.k === 'mins' ? 15 : N.step >= 1 ? N.step : N.step * 5;
    const seven = [6, 5, 4, 3, 2, 1, 0].map(back), of = new Map(l.map((q) => [q.d, q.v])), hit = seven.filter((d) => of.has(d) && ok(of.get(d))).length;
    return '<div class="dg-big dg-goal"><p>' + esc(N.how === 'last' ? 'Where you want to be' : 'Each ' + (G.words.one === 'day' ? 'day' : G.words.one)) + '</p><div class="dg-step"><button type="button" class="dg-sb" aria-label="Less"' + (g && base <= N.step ? ' disabled style="opacity:.35"' : '') + on(k + '.-', () => put1(Math.max(N.step, Math.round((base - st) * 100) / 100))) + '>\u2212</button><strong>' + (g ? esc(sayN(g)) : 'No goal') + '</strong><button type="button" class="dg-sb" aria-label="More"' + on(k + '.+', () => put1(Math.round((base + st) * 100) / 100)) + '>+</button></div>' +
      (!g || !z ? '<p class="dg-quiet">' + (g ? esc('Add ' + aAn(G.words.one) + ' to see how close you are.') : 'Tap + to set one.') + '</p>' : N.how === 'last' ? '<p class="dg-quiet">' + esc(Math.abs(z.v - g) < N.step / 2 ? 'You are there.' : sayN(Math.abs(z.v - g)) + ' from your latest.') + '</p>'
        : '<div class="dg-seven">' + seven.map((d) => { const has = of.has(d), y = has && ok(of.get(d)); return '<span class="' + (y ? 'on' : has ? 'no' : '') + '" role="img" aria-label="' + esc(C.dayWords(d, cx.today, true) + (y ? ', reached' : has ? ', not reached' : ', nothing added')) + '"><i>' + (y ? ph('check') : '') + '</i>' + C.dayDate(d).toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</span>'; }).join('') + '</div><p class="dg-quiet">Reached on ' + hit + ' of the last 7 days.</p>') + (g ? '<button type="button" class="dg-off"' + on(k + '.x', () => put1(0)) + '>Remove the goal</button>' : '') + '</div>';
  };
  B.design = (b, k, it) => (G && D[b.design] ? D[b.design](k, it) : '');

  /* ---------- the same, in front of a lit table (25 December 2026; kit/plan/scene; design.scene in src/lib/designs.ts) */
  // The table is drawn behind the page by scene.js. What stands on it, what is due and what was done are what is saved here, as in every design.
  const SC = G && G.scene && B3 && window.PlanScene, POTS = ['broad', 'bushy', 'trailing', 'spiky'], SAYS4 = ['Broad leaves', 'Bushy', 'Trailing', 'Spiky'];
  const POT = [
    ['spiky', /aloe|zebra|haworth|cact|succulent|snake|sansev|agave|yucca|drac|echeveria|jade|spider|crassula|pineapple/i],
    ['trailing', /arrowhead|pothos|ivy|philodend|syngon|money|string of|hoya|devil|tradescant|cheese/i],
    ['broad', /calathea|prayer|marant|monstera|fig|rubber|lily|paradise|alocasia|banana|palm|anthurium|aspidistra|zz/i],
    ['bushy', /geranium|fern|herb|basil|mint|rosemary|thyme|parsley|rose|lavender|begonia|violet|orchid|tomato|chilli|pepper/i],
  ];
  const ST = new Map(), HOLD = new Map(); let frontId = null; // the tables that are up; jobs just done whose water has not landed yet
  const potOf = (x) => (POTS.includes(x.r.pot) ? x.r.pot : 'broad'), dueJob = (x) => jobsOf(x).filter((q) => q.left <= 0 || HOLD.has(x.id + q.i)).sort((a, b) => a.left - b.left)[0];
  // Each stands there as the kind its name says, or else as the kind there is least of, and stays that until they pick another.
  function pots() {
    let put1 = false; const l = S.e.things || [], n = {}; POTS.forEach((q) => (n[q] = l.filter((r) => r.pot === q).length));
    l.forEach((r) => { if (POTS.includes(r.pot)) return; const w = POT.find((q) => q[1].test(String(r.name || ''))); r.pot = w ? w[0] : POTS.slice().sort((a, b) => n[a] - n[b])[0]; n[r.pot]++; put1 = true; });
    if (put1) { newCx(); save(); }
  }
  // Where a job stood this morning, so a row stays where it is when it is done.
  const was1 = (q) => { if (!doneNow(q).length) return q.left; let last = 0; const day0 = C.dayDate(cx.today).getTime(); for (const r of S.e.done || []) if (r.thing === q.x.id && r.job === q.j.do && r.on < day0 && r.on > last) last = r.on; return C.dayNum(last ? C.addDays(C.ymd(new Date(last)), q.every) : q.i ? C.addDays(by(q.x), q.every) : by(q.x)) - C.dayNum(cx.today); };
  const signOf = (x) => { const q = dueJob(x); return q ? (q.j.icon === 'drop' ? 'droplet' : I3[q.j.icon] || 'droplet') : ''; };
  const upNow = () => { const t = UI.top(); return ST.get(/^pg/.test(t) ? t : 's-' + P.screens[0].id); };
  function doIt(q, many) {
    const key = q.x.id + q.i, had = doneNow(q).length, st = upNow(), one = UI.top().slice(0, 2) !== 'pg' || (U.stack[U.stack.length - 1] || {}).id === q.x.id;
    if (had) { HOLD.delete(key); ST.forEach((t) => t.stop(q.x.id, q.i)); return doJob(q); }
    if (st && one) HOLD.set(key, { left: q.left, share: q.share }); if (!many) doJob(q); if (st && one) st.pour(q.x.id, q.i, many);
  }
  const poured = (id, i) => { if (HOLD.delete(id + i)) paint(); };
  const toFront = (id) => { if (frontId === id) return; frontId = id; paintSoon(); }; let soon1 = 0; const paintSoon = () => { if (!soon1) soon1 = requestAnimationFrame(() => { soon1 = 0; draw(P.screens[0].id); }); };
  function stages() { // after every drawing: what stands on each table is what is saved
    if (!SC) return; HOLD.forEach((v, key) => { const x = things().find((t) => key.indexOf(t.id) === 0); if (!x || !jobsOf(x).some((q) => key === x.id + q.i && doneNow(q).length)) { HOLD.delete(key); ST.forEach((t) => (S.e.things || []).forEach((r) => G.jobs.forEach((j, i) => { if (r.id + i === key) t.stop(r.id, i); }))); } });
    const say = { front: () => {}, poured: poured, open: () => {} }, l = things().map((x) => ({ x: x, at: Math.min(...jobsOf(x).map((q) => q.left)) })).sort((a, b) => a.at - b.at).map((q) => q.x), row = (x) => ({ id: x.id, pot: potOf(x), due: signOf(x) });
    const up = (id, list, solo, say1) => { const el = $(id); if (!el) return; let t = ST.get(id); if (!t) { const h = doc.createElement('div'); h.className = 'sc'; h.setAttribute('aria-hidden', 'true'); el.prepend(h); el.classList.add('has-sc'); t = SC(h, el.querySelector('.ui-scroll'), B3, say1, solo); ST.set(id, t); } t.sync(list); };
    up('s-' + P.screens[0].id, l.map(row), false, { front: toFront, poured: poured, open: (id) => { const x = cx.find('things', id); if (x) page(x); } });
    ['pg1', 'pg2', 'pg3'].forEach((id, i) => { const at = U.stack[i], x = at && at.c === 'things' && cx.find('things', at.id); if (x) up(id, [row(x)], true, say); else if (ST.has(id)) { const t = ST.get(id); ST.delete(id); $(id).classList.remove('has-sc'); setTimeout(() => t.end(), 0); } });
  }
  if (SC) {
    const pot1 = (n, c) => '<img class="' + (c || '') + '" alt="" draggable="false" src="' + esc(B3 + 'plants/' + n + '-small.webp') + '">', tile = (x) => '<span class="sc-t' + (pic(x) ? ' is-pic' : '') + '">' + (pic(x) ? '<img alt="" src="' + esc(pic(x)) + '">' : pot1(potOf(x))) + '</span>';
    const late = (n) => (n < 0 ? '<u>' + esc(when(n)) + '</u>' : esc(n < 2 ? when(n).toLowerCase() : when(n)));
    const bars = (x) => '<div class="sc-bars">' + jobsOf(x).map((q) => { const h = HOLD.get(x.id + q.i) || q, full = Math.max(0, 1 - h.share); return '<div class="sc-bar j' + (q.i + 1) + '" role="img" aria-label="' + esc(q.j.do + ', ' + when(h.left)) + '">' + ph(q.j.icon, true) + '<span><i style="width:' + Math.round(full * 100) + '%"></i></span><small>' + (h.left === q.left && doneNow(q).length ? esc(q.j.done + ' today') : h.left < 0 ? '<u>' + esc(when(h.left)) + '</u>' : esc(when(h.left).replace(/^in/, 'In'))) + '</small></div>'; }).join('') + '</div>';
    const go = (q, k) => { const d = doneNow(q).length > 0; return '<button type="button" class="sc-go j' + (q.i + 1) + (d ? ' on' : '') + '" aria-pressed="' + d + '" aria-label="' + esc((d ? 'Take back: ' : '') + q.j.do + ' ' + C.titleOf(q.x, cx)) + '"' + on(k + '.d.' + q.x.id + q.i, () => doIt(q)) + '>' + (d ? ph('check') : ph(q.j.icon, true)) + '</button>'; };
    const today = (l) => l.filter((q) => q.left <= 0 || doneNow(q).length).sort((a, b) => was1(a) - was1(b) || (C.titleOf(a.x, cx) < C.titleOf(b.x, cx) ? -1 : 1) || a.i - b.i);
    D.hero = (k, it) => {
      const x = it || cx.find('things', frontId) || about1(); if (!x) return '<div class="sc-touch"></div><div class="sc-card sc-none"><b>Room for your first ' + esc(G.words.one) + '</b><p>Add it and it stands here on the table, and says when it needs you.</p><button type="button" class="sc-big"' + on(k + '.first', () => form('things', null, blank('things', {}))) + '>' + esc('Add ' + aAn(G.words.one)) + '</button></div>';
      const inn = '<span class="sc-nm"><b>' + nameOf(x) + '</b>' + (x.r.place ? '<small>' + esc(x.r.place) + '</small>' : '') + '</span>' + bars(x);
      return '<div class="sc-touch" role="img" aria-label="' + esc((it ? 'Your ' + G.words.one : 'Your ' + G.words.many) + ' on a table. Drag to turn ' + (it ? 'it' : 'the one in front') + '.') + '"></div>' + (it ? '<div class="sc-card sc-now">' + inn + '</div>' : '<button type="button" class="sc-card sc-now"' + on(k + '.now', () => page(x)) + '>' + inn + '</button>');
    };
    D.rings = () => '';
    D.jobs = (k, it) => {
      if (it) {
        const p = potOf(it); return '<div class="sc-rows">' + jobsOf(it).map((q) => '<div class="sc-card sc-row" data-k="' + q.i + '"><div class="sc-x"><b>' + esc(q.j.do) + ' every ' + esc(q.every === 1 ? 'day' : days(q.every)) + '</b><small>' + (doneNow(q).length ? 'Done today' : q.day ? 'Last: ' + esc(C.dayWords(q.day, cx.today).replace(/^(Today|Yesterday)$/, (m) => m.toLowerCase())) : 'Not done yet') + '</small></div>' + go(q, k) + '</div>').join('') + '</div>' +
          (pic(it) ? '<img class="sc-photo" alt="" src="' + esc(pic(it)) + '">' : '') +
          '<h2 class="sc-h"><span>Looks most like</span></h2><div class="sc-pots">' + POTS.map((n, i) => '<button type="button" class="' + (n === p ? 'on' : '') + '" aria-pressed="' + (n === p) + '" aria-label="' + SAYS4[i] + '"' + on(k + '.p' + i, () => { buzz(); change('', () => { S.e.things.find((r) => r.id === it.id).pot = n; }, true); }) + '>' + pot1(n) + '</button>').join('') + '</div>';
      }
      const l = today(allJobs(things())), due = l.filter((q) => q.left <= 0), one = due.length && due.every((q) => q.i === due[0].i) ? due[0].j.do : ''; if (!things().length) return '';
      return '<h2 class="sc-h"><span>' + (due.length ? due.length + ' to ' + (one ? esc(one.toLowerCase()) : 'do') + ' today' : l.length ? 'All done today' : 'Nothing to do today') + '</span>' + (due.length > 1 ? '<button type="button"' + on(k + '.all', () => { buzz(); due.forEach((q) => HOLD.set(q.x.id + q.i, { left: q.left, share: q.share })); change(due.length + ' done', () => { due.forEach((q) => S.e.done.push({ id: uid(), t: Date.now(), thing: q.x.id, job: q.j.do, on: Date.now() })); }); const st = upNow(); due.forEach((q) => (st ? st.pour(q.x.id, q.i, true) : poured(q.x.id, q.i))); }) + '>' + esc(one ? one + ' all' : 'Do them all') + '</button>' : '') + '</h2><div class="sc-rows">' +
        l.map((q) => { const d = doneNow(q).length > 0; return '<div class="sc-card sc-row' + (d ? ' is-done' : '') + '" data-k="' + esc(q.x.id) + q.i + '"><button type="button" class="sc-o"' + on(k + '.o.' + q.x.id + q.i, () => page(q.x)) + '>' + tile(q.x) + '<span class="sc-x"><b>' + nameOf(q.x) + '</b><small>' + (d ? esc(q.j.done) + ' today' : esc(q.j.do) + (q.left < 0 ? ', ' : ' ') + late(q.left)) + '</small></span></button>' + go(q, k) + '</div>'; }).join('') + '</div>';
    };
    const flat = (x, k, small, day, red) => '<button type="button" class="sc-card sc-row sc-flat" data-k="' + esc(x.id) + small.length + '"' + on(k, () => page(x)) + '>' + tile(x) + '<span class="sc-x"><b>' + nameOf(x) + '</b><small>' + small + '</small></span><span class="sc-day">' + (red ? '<u>' + esc(day) + '</u>' : esc(day)) + '</span></button>';
    D.soon = (k) => {
      const l = allJobs(things()).filter((q) => q.left > 0 && q.left <= 14 && !doneNow(q).length).slice(0, 8); if (!l.length) return '';
      return '<h2 class="sc-h"><span>Coming up</span></h2><div class="sc-rows">' + l.map((q) => flat(q.x, k + '.' + q.x.id + q.i, [q.j.do, q.x.r.place].filter(Boolean).map(esc).join(', '), when(q.left).replace(/^in/, 'In')).replace(/data-k="[^"]*"/, 'data-k="' + esc(q.x.id) + q.i + '"')).join('') + '</div>';
    };
    D.gallery = (k) => { // every one of them, by the room it stands in
      const l = things(); if (!l.length) return none1(k); const m = new Map(); l.forEach((x) => { const p = x.r.place || ''; if (!m.has(p)) m.set(p, []); m.get(p).push(x); });
      const opts = P.keep.things.map.place ? P.keep.things.map.place.opts || [] : [], at = (p) => (p === '' ? 1e3 : opts.includes(p) ? opts.indexOf(p) : 500);
      return Array.from(m.keys()).sort((a, b) => at(a) - at(b)).map((p) => '<h2 class="sc-h"><span>' + esc(p || (m.size > 1 ? 'Somewhere else' : 'All of them')) + '</span></h2><div class="sc-rows">' + m.get(p).slice().sort((a, b) => C.titleOf(a, cx).localeCompare(C.titleOf(b, cx))).map((x) => { const q = next(x); return flat(x, k + '.x.' + x.id, q ? esc(q.j.do) + ' next' : '', q ? when(q.left).replace(/^in/, 'In') : '', q && q.left < 0).replace(/data-k="[^"]*"/, 'data-k="' + esc(x.id) + '"'); }).join('') + '</div>').join('');
    };
  }

  /* ---------- things done every day (after Habit Tracker) ---------- */
  const target = (x) => Math.max(1, +x.r.amount || 1), onDay = (x, d) => (S.e.done || []).filter((r) => r.thing === x.id && r.on && C.ymd(new Date(r.on)) === d), didOn = (x, d) => onDay(x, d).reduce((a, r) => a + (+r.much || 1), 0), fullOn = (x, d) => didOn(x, d) >= target(x);
  const runOf = (x) => { let n = 0, d = fullOn(x, cx.today) ? cx.today : C.addDays(cx.today, -1); while (n < 3650 && fullOn(x, d)) { n++; d = C.addDays(d, -1); } return n; };
  const nth = (x) => Math.max(0, (S.e.things || []).findIndex((r) => r.id === x.id)) % 5;
  D.week = (k) => {
    const l = things(); if (!l.length) return '';
    return '<div class="dg-wk" aria-hidden="true">' + [6, 5, 4, 3, 2, 1, 0].map((n) => { const d = C.addDays(cx.today, -n), had = l.filter((x) => by(x) <= d || didOn(x, d)), f = had.length ? had.filter((x) => fullOn(x, d)).length / had.length : 0, t = C.dayDate(d); return '<span class="' + (n ? '' : 'on') + '">' + esc(t.toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 3)) + '<i><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/>' + (f ? '<circle class="b" cx="18" cy="18" r="16" pathLength="100" stroke-dasharray="' + Math.round(f * 100) + ' 100"/>' : '') + '</svg>' + t.getDate() + '</i></span>'; }).join('') + '</div>';
  };
  // One tap is one time. An amount of more than twelve (thirty pages) is asked for, as nobody taps thirty times. A full one tapped again takes the last back.
  function doHabit(x) {
    const l = onDay(x, cx.today), n = target(x), nm = C.titleOf(x, cx);
    if (fullOn(x, cx.today)) { buzz(); return change(nm + ': taken back', () => { const r = l[l.length - 1]; S.e.done = S.e.done.filter((q) => q !== r); }); }
    if (n > 12) return form('done', null, blank('done', { thing: x.id, much: Math.max(1, n - didOn(x, cx.today)) }), null, nm);
    buzz(); change(nm + (didOn(x, cx.today) + 1 >= n ? ': done' : ': ' + (didOn(x, cx.today) + 1) + ' of ' + n), () => { S.e.done.push({ id: uid(), t: Date.now(), thing: x.id, much: 1, on: Date.now() }); });
  }
  const soFar = (x) => { const n = target(x), v = didOn(x, cx.today), u = x.r.unit ? ' ' + x.r.unit : ''; if (n > 1) return Math.min(v, 99999) + ' of ' + n + u; const r = runOf(x); return r > 1 ? r + ' days in a row' : v ? 'Done today' : 'Once a day'; };
  const h3 = (x) => { const n = B3 && named3(C.titleOf(x, cx)); return n ? '<img class="dg-3d" alt="" draggable="false" src="' + esc(B3 + n + '.webp') + '">' : ph(G.icon, true); };
  const habitRow = (x, k) => { const v = didOn(x, cx.today), n = target(x), f = Math.min(1, v / n), full = v >= n, nm = nameOf(x); return '<div class="dg-hb h' + nth(x) + (full ? ' is-full' : '') + '" data-k="' + esc(x.id) + '" style="--f:' + Math.round(f * 100) + '%"><button type="button" class="dg-hbm"' + on(k + '.o.' + x.id, () => page(x)) + '><span class="dg-hi">' + h3(x) + '</span><span class="dg-ht"><b>' + nm + '</b><small>' + esc(soFar(x)) + '</small></span></button><button type="button" class="dg-hp" aria-pressed="' + full + '" aria-label="' + esc(full ? 'Done. Take it back: ' : n > 12 ? 'Say how many: ' : 'One more: ') + nm + '"' + on(k + '.d.' + x.id, () => doHabit(x)) + '><span>' + ph(full ? 'check' : 'plus') + '</span></button></div>'; };
  D.habits = (k) => { const l = things(); if (!l.length) return none1(k); return '<div class="dg-hbs">' + l.map((x) => habitRow(x, k)).join('') + '</div>'; };
  D.habit = (k, it) => {
    const r = runOf(it), m = new Set((S.e.done || []).filter((q) => q.thing === it.id && q.on).map((q) => C.ymd(new Date(q.on)))), l30 = Array.from({ length: 30 }, (q, i) => C.addDays(cx.today, -i)).filter((d) => m.has(d)).length;
    return '<h1 class="dg-h1">' + nameOf(it) + '</h1><div class="dg-hbs">' + habitRow(it, k) + '</div><div class="dg-3n"><p><b>' + r + '</b>' + (r === 1 ? 'day' : 'days') + ' in a row</p><p><b>' + l30 + '</b>of the last 30</p><p><b>' + m.size + '</b>' + (m.size === 1 ? 'day' : 'days') + ' in all</p></div>';
  };

  /* ---------- a list to tick (after Microsoft To Do) ---------- */
  D.ticks = (k) => {
    const l = things(), todo = l.filter((x) => !C.truthy(x.r.done)).sort((a, b) => C.truthy(b.r.flag) - C.truthy(a.r.flag)), done = l.filter((x) => C.truthy(x.r.done)), key = P.keep.things.map.done.label.toLowerCase();
    const row = (x) => { const d = C.truthy(x.r.done), f = C.truthy(x.r.flag), n = nameOf(x); return '<div class="dg-tk' + (d ? ' is-done' : '') + '" data-k="' + esc(x.id) + '"><button type="button" class="dg-o" aria-pressed="' + d + '" aria-label="' + (d ? 'Untick ' : 'Tick ') + n + '"' + on(k + '.t.' + x.id, () => { buzz(); patch('things', x.id, { done: !d }, C.titleOf(x, cx) + (d ? ': back on the list' : ': ' + key)); }) + '><span>' + ph('check') + '</span></button><button type="button" class="dg-tn"' + on(k + '.e.' + x.id, () => form('things', x.id)) + '><span>' + n + '</span>' + (x.r.note ? '<small>' + esc(x.r.note) + '</small>' : '') + '</button><button type="button" class="dg-fl" aria-pressed="' + f + '" aria-label="' + (f ? 'Comes first: ' : 'Put first: ') + n + '"' + on(k + '.f.' + x.id, () => patch('things', x.id, { flag: !f }, '', true)) + '>' + ph('flag', f) + '</button></div>'; };
    if (!l.length) return none1(k);
    return '<p class="dg-ls">' + (todo.length ? done.length + ' of ' + l.length + ' ' + esc(key) : 'All ' + l.length + ' ' + esc(key)) + '</p>' + todo.map(row).join('') + (done.length ? '<h2 class="dg-lh"><span>' + esc(C.capital(key)) + '</span><button type="button"' + on(k + '.again', () => { buzz(); change('All back on the list', () => { S.e.things.forEach((r) => { r.done = false; }); }); }) + '>Start again</button></h2>' + done.map(row).join('') : '');
  };
  D.adder = (k) => (things().length ? '<button type="button" class="dg-addb"' + on(k + '.add', () => form('things', null, blank('things', {}))) + '>' + ph('plus') + '<span>' + esc('Add ' + aAn(G.words.one)) + '</span></button>' : '');

  /* ---------- how it was, one card for each time (after Daylio) ---------- */
  const FACES = ['smiley-sticker', 'smiley', 'smiley-meh', 'smiley-sad', 'smiley-x-eyes'], moodOf = (x) => { const i = G.scale.indexOf(x.r.mood); return i < 0 ? 2 : i; };
  D.diary = (k) => {
    const l = things().slice().sort((a, b) => (b.r.at || 0) - (a.r.at || 0)); if (!l.length) return none1(k); const n = U.more || 40; let m = '';
    return l.slice(0, n).map((x) => { const t = new Date(x.r.at || x.r.t), d = C.ymd(t), i = moodOf(x), did = Array.isArray(x.r.did) ? x.r.did : [], mm = t.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), head = mm !== m && (m = mm) ? '<h2 class="dg-mh">' + esc(mm) + '</h2>' : '', dw = C.dayNum(cx.today) - C.dayNum(d), day = (dw === 0 ? 'Today, ' : dw === 1 ? 'Yesterday, ' : '') + t.toLocaleDateString('en-GB', { weekday: 'long' }) + ' ' + t.getDate();
      return head + '<button type="button" class="dg-en m' + i + '" data-k="' + esc(x.id) + '"' + on(k + '.' + x.id, () => form('things', x.id)) + '><span class="dg-fc">' + ph(FACES[i], true) + '</span><span class="dg-ec"><small><span>' + esc(day) + '</span><span>' + C.p2(t.getHours()) + ':' + C.p2(t.getMinutes()) + '</span></small><b>' + esc(x.r.mood || '') + '</b>' + (did.length ? '<span class="dg-dd">' + did.map((w) => '<i>' + esc(w) + '</i>').join('') + '</span>' : '') + (x.r.note ? '<span class="dg-nt">' + esc(x.r.note) + '</span>' : '') + '</span></button>'; }).join('') + (l.length > n ? '<button type="button" class="dg-all"' + on(k + '.more', () => { U.more = n + 60; paint(); }) + '>Show older ones</button>' : '');
  };
  D.moods = () => { const a = Date.now() - 30 * 864e5, l = things().filter((x) => (x.r.at || 0) > a), c = G.scale.map((q, i) => l.filter((x) => moodOf(x) === i).length); return '<div class="dg-md"><h2>The last 30 days</h2><div>' + c.map((n, i) => '<span class="m' + i + '">' + ph(FACES[i], true) + '<b>' + n + '</b><small>' + esc(G.scale[i]) + '</small></span>').join('') + '</div></div>'; };

  /* ---------- games and their scores (after GameChanger) ---------- */
  const scored = (x) => C.num(x.r.us) !== null && C.num(x.r.them) !== null, wld = (x) => { const d = (x.r.us - x.r.them) * (G.low ? -1 : 1); return d > 0 ? 'W' : d < 0 ? 'L' : 'D'; }, tally = (l) => { const c = { W: 0, D: 0, L: 0 }; l.filter(scored).forEach((x) => c[wld(x)]++); return c; };
  D.team = () => { const l = things().filter(scored), c = tally(l), a = app3(); return '<div class="dg-tm"><span>' + (a ? '<img class="dg-3d" alt="" draggable="false" src="' + esc(B3 + a + '.webp') + '">' : ph(G.icon, true)) + '</span><h1>' + esc(G.words.title) + '</h1><p>' + (l.length ? 'Won ' + c.W + ' of ' + l.length : esc('No scores yet')) + '</p></div>'; };
  D.games = (k) => {
    const l = things(); if (!l.length) return none1(k); const at = (x) => (x.r.on || '') + C.p2(Math.floor((x.r.time || 0) / 60)) + C.p2((x.r.time || 0) % 60), nxt = l.filter((x) => !scored(x) && (x.r.on || '') >= cx.today).sort((a, b) => at(a).localeCompare(at(b))), rest = l.filter((x) => !nxt.includes(x)).sort((a, b) => at(b).localeCompare(at(a))); let m = '';
    const row = (x, i) => { const d = C.isDay(x.r.on) ? C.dayDate(x.r.on) : null, w = scored(x) ? wld(x) : '', t = C.num(x.r.time); return '<button type="button" class="dg-gm" data-k="' + esc(x.id) + '"' + on(k + '.' + x.id, () => form('things', x.id)) + '><span class="dg-gd">' + (d ? esc(d.toLocaleDateString('en-GB', { weekday: 'short' })) + '<b>' + d.getDate() + '</b>' : '') + '</span><span class="dg-gt">' + (i === 0 ? '<em>Next</em>' : '') + '<b>v ' + nameOf(x) + '</b>' + (x.r.place ? '<small>' + esc(x.r.place) + '</small>' : '') + '</span>' + (w ? '<strong>' + x.r.us + ' : ' + x.r.them + '</strong><i class="' + w + '" aria-label="' + { W: 'Won', L: 'Lost', D: 'Drawn' }[w] + '">' + w + '</i>' : '<span class="dg-gw">' + (t !== null && nxt.includes(x) ? C.p2(Math.floor(t / 60)) + ':' + C.p2(t % 60) : nxt.includes(x) ? '' : 'Add the score') + '</span>') + '</button>'; };
    return (nxt.length ? '<h2 class="dg-gh">Coming up</h2>' + nxt.map(row).join('') : '') + rest.map((x) => { const mm = C.isDay(x.r.on) ? C.dayDate(x.r.on).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : 'No day yet'; return (mm !== m && (m = mm) ? '<h2 class="dg-gh">' + esc(mm) + '</h2>' : '') + row(x, -1); }).join('');
  };
  D.totals = () => {
    const l = things().filter(scored), c = tally(l); if (!l.length) return '<p class="dg-quiet">Add a score and your totals start here.</p>'; const f = l.reduce((a, x) => a + +x.r.us, 0), g = l.reduce((a, x) => a + +x.r.them, 0), m = new Map(); l.forEach((x) => { const n = C.titleOf(x, cx); if (!m.has(n)) m.set(n, []); m.get(n).push(x); });
    return '<div class="dg-3n"><p><b>' + c.W + '</b>won</p><p><b>' + c.D + '</b>drawn</p><p><b>' + c.L + '</b>lost</p></div><div class="dg-card dg-facts"><p><span>' + esc(P.keep.things.map.us.label) + '</span><b>' + Math.round(f * 100) / 100 + '</b></p><p><span>' + esc(P.keep.things.map.them.label) + '</span><b>' + Math.round(g * 100) / 100 + '</b></p></div><h2 class="dg-sh">Against each</h2><div class="dg-card dg-facts">' + Array.from(m).sort((a, b) => b[1].length - a[1].length).slice(0, 30).map((q) => { const t = tally(q[1]); return '<p><span>' + esc(q[0]) + '</span><b>won ' + t.W + ' of ' + q[1].length + '</b></p>'; }).join('') + '</div>';
  };

  /* ---------- one number that is the whole app (after StepsApp) ---------- */
  D.ring = (k) => {
    const l = perDay(vals()), t = l.find((q) => q.d === cx.today), v = t ? t.v : 0, goal = C.num(S.set.goal === undefined ? P.setMap.goal.usual : S.set.goal), f = goal ? Math.max(0, Math.min(1, v / goal)) : v ? 1 : 0, ok = (q) => (goal ? q.v >= goal : true), days7 = [6, 5, 4, 3, 2, 1, 0].map((n) => { const d = C.addDays(cx.today, -n), q = l.find((z) => z.d === d); return { d: d, v: q ? q.v : 0 }; }), hi = Math.max(1e-9, ...days7.map((q) => q.v)), avg = days7.reduce((a, q) => a + q.v, 0) / 7, best = l.reduce((m, q) => Math.max(m, q.v), 0), R = 2 * Math.PI * 138; let run = 0, d = t && ok(t) ? cx.today : C.addDays(cx.today, -1); for (const m = new Map(l.map((q) => [q.d, q])); m.has(d) && ok(m.get(d)) && run < 3650; d = C.addDays(d, -1)) run++;
    const none = !l.length, big = v ? sayN(v) : none ? (goal ? sayN(goal).replace('.0', '') : '\u2013') : sayN(0).replace('0.0', '0'), x = (i) => 25 + i * 50, y = (q) => 90 - (q.v / hi) * 78, pts = days7.map((q, i) => x(i) + ',' + y(q).toFixed(1)).join(' ');
    return '<div class="dg-rh"><button type="button" aria-label="Settings"' + on('go.set', () => openSet()) + '>' + ph('gear-six') + '</button><h1>' + esc(G.words.title) + '</h1><button type="button" aria-label="Every day"' + on(k + '.all', () => open('list')) + '>' + ph('calendar-blank') + '</button></div>' +
      '<div class="dg-rn"><svg viewBox="0 0 287 287" aria-hidden="true"><circle cx="143.5" cy="143.5" r="138"/>' + (f ? '<circle class="b" cx="143.5" cy="143.5" r="138" stroke-dasharray="' + (R * f).toFixed(1) + ' 9999"/>' : '') + '</svg><div><strong data-roll' + (big.length > 9 ? ' class="s"' : big.length > 6 ? ' class="m"' : '') + '>' + esc(big) + '</strong><p>' + (none ? (goal ? 'to reach each day' : 'Nothing yet') : goal ? (v >= goal ? 'Goal reached' : 'of ' + esc(sayN(goal).replace('.0', ''))) : 'today') + '</p></div></div>' +
      '<div class="dg-r3">' + [['fire', run, run === 1 ? 'day in a row' : 'days in a row'], ['chart-bar', l.length ? sayN(Math.round(avg * 10) / 10) : '\u2013', 'a day, this week'], ['trophy', l.length ? sayN(best) : '\u2013', 'best day']].map((q) => '<div><i>' + ph(q[0], true) + '</i><b>' + esc(String(q[1])) + '</b><small>' + q[2] + '</small></div>').join('') + '</div>' +
      '<div class="dg-rc"><svg viewBox="0 0 350 96" preserveAspectRatio="none" role="img" aria-label="The last seven days"><polygon points="25,96 ' + pts + ' 325,96"/><polyline points="' + pts + '"/></svg><div>' + days7.map((q, i) => '<span class="' + (i === 6 ? 'on' : '') + '">' + esc(C.dayDate(q.d).toLocaleDateString('en-GB', { weekday: 'short' }).slice(0, 3)) + '</span>').join('') + '</div></div><button type="button" class="dg-radd"' + on(k + '.add', goDay) + '>' + esc('Add ' + aAn(G.words.one)) + '</button>';
  };

  const dueNow = () => (G && G.jobs.length ? allJobs(things()).filter((q) => q.left <= 0).length : 0);

  /* ================================================================== screens */
  let plus = ''; // what the + button of the screen being drawn adds
  // What the first screen is for, as a button as well, for as long as there is nothing there yet: under the words that say so, or at the
  // end of the screen. A small + in the corner is not enough to go on (22 December 2026: one grey line, and nothing to do).
  let first = null;
  const firstDo = () => { const a = first, c = a.add || a.log || a.start || a.import; first = null; return '<div class="pl-btns as-row n1 is-first"><button type="button" class="pl-btn"' + on('first', () => run(a)) + '>' + icon(a.icon || 'add') + '<span class="pl-btl">' + W(a.label || (a.import ? 'Bring them in' : P.keep[c] ? (a.start ? 'Start ' : 'Add ') + aAn(P.keep[c].one) : 'Start')) + '</span></button></div>'; };
  const asked = (l) => (l || []).some((b) => (b.kind === 'buttons' || b.kind === 'taps' || b.kind === 'photos' || b.kind === 'plan') && (b.if === undefined || yes(b.if))); // the screen has buttons of its own
  const app = $('app'), block = (b, k, it) => { const f = B[b.kind]; if (!f || (b.if !== undefined && !yes(b.if, it))) return ''; let h = ''; try { h = f(b, k, it); } catch (e) { h = ''; report(e); } return h; };
  let told = false; const report = (e) => { if (!told) { told = true; setTimeout(() => { throw e; }, 0); } }; // one fault is passed on, and never stops the rest of the screen
  function head(b, k, it) {
    if (!b.title) return ''; let r = '';
    if (b.kind === 'list') { const kk = kindFor1(b.list, it), c = kk && kk.c; if (b.more) r = '<button type="button" class="pl-hb"' + on(k + '.more', () => open(b.more)) + '>' + esc(b.moreword || 'See all') + '</button>'; else if (P.keep[c] && b.add !== false && !b.quiet && plus !== c) { const v = V(b.list, it); if (Array.isArray(v) && v.length) { const link = it && P.keep[c].fields.find((f) => f.k === 'of' && f.to === it.c); r = '<button type="button" class="pl-hb"' + on(k + '.hadd', () => run({ add: c, with: C.isObj(b.add) ? b.add : link ? { [link.id]: it } : undefined }, it)) + '>' + icon('add', 'sm') + 'Add</button>'; } } }
    else if (b.more) r = '<button type="button" class="pl-hb"' + on(k + '.more', () => open(b.more)) + '>' + esc(b.moreword || 'See all') + '</button>';
    if (!r && b.right) { const w = W(b.right, it); if (w) r = '<span class="pl-hr">' + w + '</span>'; }
    return '<div class="pl-h"><h2>' + W(b.title, it) + '</h2>' + r + '</div>';
  }
  const blocks = (l, k, it) => (l || []).map((b, i) => { const key = k + '.' + i, h = block(b, key, it); return h ? '<section class="pl-b pl-b-' + b.kind + (b.wide ? ' is-wide' : '') + '" data-k="' + key + '">' + head(b, key, it) + h + '</section>' : ''; }).join('');
  const tabbed = L.nav === 'tabs' || L.nav === 'float', main = P.screens.filter((s) => !s.off);
  const isTab = (s) => (tabbed || L.nav === 'top') && main.includes(s);
  function topRow(s, first) {
    const top = L.nav === 'top' && isTab(s), t = s.title && !top ? W(s.title) : '', u = s.under ? W(s.under) : '', others = L.nav === 'icons' && first ? main.slice(1) : [];
    const acts = others.map((o) => '<button type="button" class="ui-roundbtn" aria-label="' + W(o.title) + '"' + on('go.' + o.id, () => open(o.id)) + '>' + icon(o.icon) + '</button>').join('') + (first || isTab(s) ? '<button type="button" class="ui-roundbtn pl-gear" aria-label="Settings"' + on('go.set', () => openSet()) + '>' + icon('settings') + '</button>' : '');
    const seg = L.nav === 'top' && isTab(s) ? '<div class="pl-topnav"><div class="ui-seg" role="tablist">' + main.map((o) => '<button type="button" role="tab" class="' + (o === s ? 'on' : '') + '" aria-selected="' + (o === s) + '"' + on('go.' + o.id, () => open(o.id)) + '>' + W(o.tab || o.title) + '</button>').join('') + '</div></div>' : '';
    if (!t && !u && !seg && !acts) return '';
    return '<header class="pl-top' + (!t && !u ? ' no-title' : '') + (!others.length ? ' gear-only' : '') + '"><div class="pl-tt">' + (t ? '<h1 class="ui-largetitle">' + t + '</h1>' : '') + (u ? '<p class="pl-date">' + u + '</p>' : '') + '</div><div class="pl-acts">' + acts + '</div></header>' + seg;
  }
  const backTo = () => (cx.day !== cx.today ? '<div class="pl-back"><button type="button" class="ui-chip on"' + on('today', () => { U.day = null; U.week = 0; U.month = 0; newCx(); paint(); }) + '>' + esc(C.dayWords(cx.day, cx.today, true)) + ', back to today</button></div>' : '');
  function shell() {
    let h = '';
    P.screens.forEach((s, i) => {
      const first = i === 0, tab = isTab(s) || first, push = !tab;
      h += '<section class="ui-screen pl-scr' + (tabbed && isTab(s) ? ' has-tabbar' : '') + (s.dock ? ' has-dock' : '') + '" id="s-' + s.id + '" data-frame="' + (first || s.frame || s.lead.length || (isTab(s) && (L.frame === 'band' || L.frame === 'sheet')) ? s.frame || L.frame : 'page') + '"' + (first ? '' : ' hidden') + '>' + (push ? navBar(s.id) : '') + '<div class="ui-scroll"><div class="pl-in"><div data-part="corner" class="pl-corner"></div><div data-part="ask"></div><div data-part="lead"></div><div data-part="body" class="pl-body"></div></div></div>' + (s.dock ? '<div class="pl-dock" data-part="dock"></div>' : '') +
        (s.add && !s.dock ? (L.nav === 'float' && isTab(s) ? '<button type="button" class="ui-tabadd fill"' : '<button type="button" class="ui-fab"') + ' aria-label="' + esc(s.add.label || 'Add') + '"' + on('fab.' + s.id, () => run(s.add)) + '>' + icon(s.add.icon || 'add') + '</button>' : '') +
        (tabbed && isTab(s) ? '<nav class="ui-tabbar' + (L.nav === 'float' ? ' float' + (s.add ? ' with-add' : '') : '') + '" role="tablist">' + (G ? G.tabs.map((t) => main.find((o) => o.id === t[0])).filter(Boolean) : main).map((o) => '<button type="button" class="ui-tab' + (o === s ? ' on' : '') + '" role="tab" aria-selected="' + (o === s) + '"' + (G ? ' aria-label="' + esc(C.words(o.tab || o.title, cx)) + '"' : '') + on('go.' + o.id, () => open(o.id)) + '>' + (G ? '<u>' + ph(G.tabs.find((t) => t[0] === o.id)[1], o === s) + '</u>' + (o.id === 'today' ? '<em data-due></em>' : '') : icon(o.icon)) + '<span>' + esc(G && o.id === 'all' ? C.capital(G.words.many) : G && o.id === 'out' ? 'Out' : C.words(o.tab || o.title, cx)) + '</span></button>').join('') + '</nav>' : '') + '</section>';
    });
    ['pg1', 'pg2', 'pg3'].forEach((id) => { h += '<section class="ui-screen pl-scr" id="' + id + '" data-frame="page" hidden>' + navBar(id, true) + '<div class="ui-scroll"><div class="pl-in"><div data-part="lead"></div><div data-part="body" class="pl-body"></div></div></div></section>'; });
    h += '<section class="ui-screen pl-scr" id="play" data-frame="page" hidden>' + navBar('play') + '<div class="ui-scroll"><div class="pl-in" data-part="body"></div></div><div class="pl-dock" data-part="dock"></div></section>';
    h += '<section class="ui-screen ui-settings pl-scr" id="set" data-sub="Kept on this phone" hidden>' + navBar('set') + '<div class="ui-scroll"><div class="pl-in"><h1 class="ui-largetitle pl-seth">Settings</h1><div data-part="body"></div></div></div></section>';
    app.innerHTML = h;
    const sheet = (id, l) => '<div class="ui-sheet" id="' + id + '" role="dialog" aria-label="' + l + '" hidden><div class="ui-sheet-grab"></div><div class="ui-sheet-head" data-part="head"></div><div class="ui-sheet-body"><div class="ui-pad" data-part="body"></div></div></div>';
    doc.body.insertAdjacentHTML('beforeend', sheet('sh-form', 'Details') + sheet('sh-pick', 'Choose') + sheet('sh-day', 'A day') + sheet('sh-more', 'More'));
  }
  // data-rd-off: the small title is out of sight until the large one has scrolled away, and the kit took it for words nobody can read and
  // showed it, so both stood there (22 December 2026).
  const navBar = (id, edit) => '<header class="ui-nav"><div class="ui-nav-l"><button type="button" class="ui-navbtn back" aria-label="Back"' + on('back', () => goBack()) + '>' + icon('back') + '</button></div><div class="ui-nav-title" data-rd-off data-part="title"></div><div class="ui-nav-r" data-part="acts"></div></header>';
  const part = (el, n) => el.querySelector('[data-part="' + n + '"]');
  // The screen that slides in has to be the last one on the page, or the one it covers is painted over it: from a child's own
  // page to Money in, say, which was made before it.
  const rise = (id) => { app.appendChild($(id)); UI.push(id); };
  function goBack() { const t = UI.top(); if (t === 'play') stopPlay(); if (/^pg/.test(t)) U.stack.pop(); UI.pop(); paint(); }
  function open(id) {
    if (id === 'set') return openSet(); const s = P.screens.find((x) => x.id === id); if (!s) return; U.day = null; U.week = 0; U.month = 0; newCx();
    if (isTab(s) || s === P.screens[0]) { U.stack = []; draw(id); UI.show('s-' + id); } else { draw(id); rise('s-' + id); } fit();
  }
  function draw(id) {
    const s = P.screens.find((x) => x.id === id), el = $('s-' + id), home = s === P.screens[0], top = isTab(s) || home; if (!el) return;
    plus = (s.add && (s.add.add || s.add.log)) || ''; const none = home && !Object.keys(P.keep).some((c) => S.e[c].length);
    first = !G && home && s.add && !(S.e[plus] || []).length && !asked([...s.lead, ...s.blocks, ...(s.dock || [])]) ? s.add : null;
    const A = s.art && P.art[s.art], lead = blocks(s.lead, id + '.L'), a = A ? art(s.art, null) : ''; let head1 = top ? topRow(s, home) : '';
    // where the lead hangs in the middle of the screen, the buttons still belong in the screen's own corners
    const corner = el.getAttribute('data-frame') === 'dock' && /class="pl-top no-title"/.test(head1); put(part(el, 'corner'), corner ? head1 : ''); if (corner) head1 = '';
    put(part(el, 'ask'), home ? askCard() : '');
    const at = A ? A.at : '';
    put(part(el, 'lead'), head1 || lead || a ? '<div class="pl-lead' + (lead || a ? '' : ' only-top') + (at ? ' at-' + at : '') + '"' + (A && at !== 'right' ? ' style="--ar:' + (A.w / A.h).toFixed(3) + '"' : '') + '>' + (at === 'behind' || at === 'top' ? a : '') + '<div class="pl-leadin">' + head1 + (at === 'centre' ? a : '') + (at === 'right' ? '<div class="pl-two"><div>' + lead + '</div>' + a + '</div>' : lead) + '</div>' + (at === 'under' ? a : '') + '</div>' : '');
    put(part(el, 'body'), backTo() + blocks(s.blocks, id + '.B') + (L.nav === 'links' && home && main.length > 1 ? '<section class="pl-b" data-k="links">' + B.links({ links: main.slice(1).map((x) => x.id) }) + '</section>' : '') + (first && none ? '<section class="pl-b" data-k="first">' + firstDo() + '</section>' : '')); first = null;
    if (s.dock) put(part(el, 'dock'), blocks(s.dock, id + '.D'));
    if (!top) put(part(el, 'title'), W(s.title));
  }
  // A number or a sentence is set as big as its count of letters allows (sizeOf), and that is a guess: in another type, beside a drawing
  // or in one of the frames the same letters are wider, and they ran off the edge of a small phone (22 December 2026). So each is
  // measured where it stands and made smaller until it fits, with the words beside it. One on a screen that is not showing waits.
  function fit() {
    app.querySelectorAll('.pl-big > .pl-num').forEach((n) => {
      n.style.fontSize = ''; n.style.overflowWrap = ''; const box = n.parentNode.getBoundingClientRect(); if (!box.width) return; const r = doc.createRange(); r.selectNodeContents(n);
      for (let i = 0; i < 4; i++) {
        const t = r.getBoundingClientRect(), edge = Math.max(t.right, ...Array.from(n.parentNode.children).map((e) => e.getBoundingClientRect().right)), over = Math.max(edge - box.right, box.left - t.left); if (over <= 0.5 || !t.width) return;
        n.style.fontSize = Math.max(18, Math.floor((parseFloat(getComputedStyle(n).fontSize) * Math.max(30, t.width - over)) / t.width)) + 'px';
      }
      n.style.overflowWrap = 'anywhere';
    });
    // A screen a few points too long gives a little when it is dragged, which feels broken. A drawing over or under the lead then stands
    // a little smaller, by a third at most (22 December 2026: a sentence that ran to two lines in the evening made one 24 too long).
    app.querySelectorAll('.pl-lead.at-top > .pl-art, .pl-lead.at-under > .pl-art').forEach((a) => {
      a.style.height = ''; const sc = a.closest('.ui-scroll'); if (!sc || !sc.clientHeight) return;
      const over = sc.scrollHeight - sc.clientHeight, h = a.getBoundingClientRect().height; if (over > 0 && over < 60 && over <= h / 3) a.style.height = h - over + 'px';
    });
  }
  // A swipe from the left edge goes back by itself (the kit does it), so what is open is read from the kit, never remembered.
  const pages = () => { U.stack.length = Math.min(U.stack.length, UI.stack().filter((id) => /^pg/.test(id)).length); if (PL && !UI.stack().includes('play')) stopPlay(); };
  function page(x) { // a thing's own page: a child with their presents, a bird with its sightings
    pages(); const n = U.stack.length + 1; if (n > 3) return; U.stack.push({ c: x.c, id: x.id }); drawPage(n - 1); stages(); rise('pg' + n); fit();
  }
  function drawPage(i) {
    const at = U.stack[i], el = $('pg' + (i + 1)), x = cx.find(at.c, at.id), K = P.keep[at.c] || P.lists[at.c]; if (!x) { if (UI.top() === 'pg' + (i + 1)) { U.stack.length = i; UI.pop(); } return; }
    put(part(el, 'title'), esc(C.titleOf(x, cx)));
    put(part(el, 'acts'), P.keep[at.c] ? '<button type="button" class="ui-navbtn"' + on('edit.' + i, () => form(at.c, at.id)) + '>Edit</button>' : '');
    const u = K.under ? W(K.under, x) : ''; plus = '';
    put(part(el, 'lead'), '<div class="pl-lead is-page"><div class="pl-leadin"><header class="pl-top gear-only"><div class="pl-tt"><h1 class="ui-largetitle">' + esc(C.titleOf(x, cx)) + '</h1>' + (u ? '<p class="pl-date">' + u + '</p>' : '') + '</div></header></div></div>');
    onPage = esc(C.titleOf(x, cx)); put(part(el, 'body'), blocks(K.page, 'pg' + i + '.' + at.id, x)); onPage = null;
  }
  const badge = () => { const n = dueNow(); app.querySelectorAll('[data-due]').forEach((e) => { e.textContent = n ? String(n) : ''; e.hidden = !n; }); };
  function paint() { // everything on the stack of screens, so the one behind is right when they come back to it
    if (!C.isDay(U.day) || U.day > C.addDays(C.ymd(new Date()), 800)) U.day = null; newCx(); if (SC) pots(); pages();
    UI.stack().forEach((id) => { if (id.slice(0, 2) === 's-') draw(id.slice(2)); else if (id === 'set') drawSet(); }); U.stack.forEach((q, i) => drawPage(i));
    if (G) badge(); stages(); if (F) drawForm(); const sd = $('sh-day'); if (sd && sd.classList.contains('is-open') && U.sheetDay) drawDay();
    fit();
  }

  /* ================================================================== a few things first */
  function askCard() {
    if (S.asked || !P.ask) return '';
    const a = P.ask, rows = a.rows.map((r, i) => (r.set ? '<div class="pl-f">' + '<span class="pl-fl">' + esc(P.setMap[r.set].label) + '</span>' + setCtl(P.setMap[r.set], 'ask.' + i) + '</div>' : r.add ? '<div class="pl-f"><span class="pl-fl">' + W(r.label || C.capital(P.keep[r.add].many)) + '</span>' + (S.e[r.add].length ? '<div class="pl-had">' + cx.all(r.add).map((x) => '<span>' + esc(C.titleOf(x, cx)) + '</span>').join('') + '</div>' : '') + '<button type="button" class="pl-btn is-cool"' + on('ask.' + i, () => run({ add: r.add })) + '>' + icon('add') + '<span class="pl-btl">' + W(r.button || 'Add ' + aAn(P.keep[r.add].one)) + '</span></button></div>' : '')).join('');
    return '<div class="pl-ask"><h2>' + W(a.title || 'A few things first') + '</h2>' + (a.say ? '<p>' + W(a.say) + '</p>' : '') + rows + '<button type="button" class="pl-btn"' + on('ask.go', () => shut()) + '><span class="pl-btl">' + W(a.button || 'Done') + '</span></button></div>';
  }
  function shut() { // the card of first questions folds away, then the screen is drawn without it
    const el = doc.querySelector('.pl-ask'), done = () => { if (!S.asked) change('', () => { S.asked = true; }, true); };
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    el.style.height = el.offsetHeight + 'px'; void el.offsetWidth; el.classList.add('is-going'); el.style.height = el.style.opacity = el.style.marginTop = el.style.marginBottom = el.style.paddingTop = el.style.paddingBottom = '0'; setTimeout(done, 290);
  }
  // A setting's own control: taps where there is a choice, a box where there is not.
  function setCtl(f, k) {
    const v = C.setting(f.id, cx), put1 = (x) => change('', () => { S.set[f.id] = x; }, true);
    if (f.k === 'pick') return '<div class="' + (f.opts.length <= 3 && f.opts.join('').length < 34 ? 'ui-seg' : 'ui-chips') + '">' + f.opts.map((o, i) => '<button type="button" class="' + (f.opts.length <= 3 && f.opts.join('').length < 34 ? '' : 'ui-chip') + (C.same(v, o, cx) ? ' on' : '') + '"' + on(k + '.' + i, () => put1(o)) + '>' + esc(o) + '</button>').join('') + '</div>';
    if (f.k === 'picks') { const l = Array.isArray(v) ? v : []; return '<div class="ui-chips">' + f.opts.map((o, i) => '<button type="button" class="ui-chip' + (l.includes(o) ? ' on' : '') + '" aria-pressed="' + l.includes(o) + '"' + on(k + '.' + i, () => put1(l.includes(o) ? l.filter((x) => x !== o) : l.concat(o))) + '>' + esc(o) + '</button>').join('') + '</div>'; }
    if (f.k === 'yes') return '<button type="button" class="ui-switch" role="switch" aria-checked="' + C.truthy(v) + '" aria-label="' + esc(f.label) + '"' + on(k, () => put1(!C.truthy(v))) + '></button>';
    if (f.k === 'num' || f.k === 'mins' || f.k === 'money' || f.k === 'rate') { const st = f.step || (f.k === 'mins' ? 15 : 1), go = (d) => { const n = Math.round(((C.num(v) === null ? (f.lo || 0) - (d > 0 ? d : 0) : v) + d) * 100) / 100; put1(Math.max(f.lo === undefined ? 0 : f.lo, Math.min(f.hi === undefined ? 1e7 : f.hi, n))); }; return '<div class="pl-step2"><button type="button" class="ui-iconbtn" aria-label="Less"' + (C.num(v) !== null && C.num(v) <= (f.lo || 0) ? ' disabled style="opacity:.35"' : '') + on(k + '.-', () => go(-st)) + '>' + icon('minus') + '</button><label>' + (f.k === 'mins' ? '<b>' + esc(say(v, 'hm') || '\u2013') + '</b>' : (f.k === 'money' ? '<span>' + esc(f.unit) + '</span>' : '') + '<input inputmode="decimal" data-set="' + f.id + '" value="' + (v === null ? '' : v) + '" aria-label="' + esc(f.label) + '" placeholder="\u2013" style="width:' + (Math.max(1, String(v === null ? '' : v).length) * 0.66 + 0.5).toFixed(2) + 'em">' + (f.unit && f.k !== 'money' ? '<span>' + esc(f.unit) + '</span>' : '')) + '</label><button type="button" class="ui-iconbtn" aria-label="More"' + on(k + '.+', () => go(st)) + '>' + icon('add') + '</button></div>'; }
    if (f.k === 'date') return '<input class="ui-input" type="date" data-set="' + f.id + '" value="' + (C.isDay(v) ? v : '') + '" aria-label="' + esc(f.label) + '">';
    if (f.k === 'time') return '<input class="ui-input" type="time" data-set="' + f.id + '" value="' + (typeof v === 'number' ? C.p2(Math.floor(v / 60)) + ':' + C.p2(Math.round(v % 60)) : '') + '" aria-label="' + esc(f.label) + '">';
    return '<input class="ui-input" type="text" data-set="' + f.id + '" value="' + esc(v === null ? '' : v) + '" placeholder="' + esc(f.hint || '') + '" aria-label="' + esc(f.label) + '" autocomplete="off">';
  }
  doc.addEventListener('change', (e) => {
    const t = e.target, id = t.getAttribute && t.getAttribute('data-set'); if (!id) return; const f = P.setMap[id]; let v = t.value;
    if (f.k === 'time') v = /^\d\d:\d\d/.test(v) ? +v.slice(0, 2) * 60 + +v.slice(3, 5) : null; else if (f.k === 'num' || f.k === 'money') { v = UI.num(v); if (v !== null) v = Math.max(f.lo === undefined ? -1e9 : f.lo, Math.min(f.hi === undefined ? 1e9 : f.hi, v)); } else if (f.k === 'date') v = C.isDay(v) ? v : null; else v = C.tidy(v, 200);
    change('', () => { S.set[id] = v; }, true);
  });
  doc.addEventListener('input', (e) => { const k = e.target.getAttribute && e.target.getAttribute('data-find'); if (k) { U.find[k] = e.target.value; clearTimeout(findT); findT = setTimeout(paint, 120); } }); let findT = 0;

  /* ================================================================== writing one down, or changing it */
  let F = null; const Fs = [];
  function form(c, id, preset, then, title) {
    const r = id ? S.e[c].find((x) => x.id === id) : null; if (id && !r) return;
    if (F) Fs.push(F); F = { c: c, id: id || null, d: Object.assign({}, r || {}, preset || {}), then: then, title: title, more: false }; delete F.d.id;
    const sh = $('sh-form'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; e.replaceChildren(); }); drawForm(); UI.sheet('sh-form', { onClose: () => { if (!$('sh-form').classList.contains('is-open')) { F = null; Fs.length = 0; } } });
  }
  const draft = () => new C.Thing(F.c, F.id || '_new', Object.assign({ id: F.id || '_new' }, F.d));
  function drawForm() {
    const K = P.keep[F.c], sh = $('sh-form'), x = draft(), save1 = cx; cx = new C.Cx(P, S); cx.day = U.day || cx.today;
    const vis = K.fields.filter((f) => f.k !== 'calc' && (!f.when || C.truthy(C.value(f.when, cx, x)))), calc = K.fields.filter((f) => f.k === 'calc');
    const lead = vis.find((f) => (f.k === 'num' || f.k === 'money') && !f.opt), small = vis.filter((f) => f.opt && !(F.d[f.id] !== undefined && F.d[f.id] !== null && F.d[f.id] !== '')).slice(2), hide = !F.more && !F.title && small.length > 1 && vis.length > 5; // the first two that may be left empty are shown, the rest wait behind "Add more"
    put(part(sh, 'head'), '<button type="button" class="ui-navbtn"' + on('f.x', () => closeForm()) + '>Cancel</button><h2>' + esc(F.title || (F.id ? C.capital(K.one) : 'Add ' + aAn(K.one))) + '</h2><button type="button" class="ui-navbtn strong"' + on('f.ok', () => saveForm()) + '>Save</button>');
    const show1 = vis.filter((f) => !hide || !small.includes(f)).map((f) => fieldCtl(f, x, f === lead)).join('');
    const worked = calc.map((f) => [f, C.show(C.get(x, f.id, cx), f.fmt, cx, (C.fieldKind(f, P, F.c, []) || {}).f)]).filter((w) => w[1].length && plain(w[1]) !== '\u2013').map((w) => '<p><span>' + esc(w[0].label) + '</span><b>' + html(w[1]) + '</b></p>').join('');
    put(part(sh, 'body'), '<div class="pl-form">' + show1 + (worked ? '<div class="pl-worked">' + worked + '</div>' : '') + (hide ? '<button type="button" class="pl-all"' + on('f.more', () => { F.more = true; drawForm(); }) + '>Add more</button>' : '') + (F.id ? '<button type="button" class="ui-btn danger block pl-del"' + on('f.del', () => { const f = F; closeForm(); const at = U.stack[U.stack.length - 1]; if (at && at.id === f.id) goBack(); remove(f.c, f.id); }) + '>Delete</button>' : '') + '</div>');
    cx = save1;
  }
  function closeForm() { if (Fs.length) { F = Fs.pop(); const sh = $('sh-form'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); drawForm(); return; } F = null; UI.close('sh-form'); }
  const setF = (f, v) => { F.d[f.id] = v; drawForm(); };
  const learned = (f) => { const k = F.c + '.' + f.id, l = Array.isArray(S.own[k]) ? S.own[k] : [], used = S.e[F.c].map((r) => r[f.id]).filter((v) => typeof v === 'string' && v && !f.opts.includes(v)); return Array.from(new Set(l.concat(used))).slice(0, 24); };
  function fieldCtl(f, x, big) {
    const v = F.d[f.id], k = 'f.' + f.id, wrap = (inner, side) => '<div class="pl-f' + (side ? ' is-side' : '') + '" data-k="' + f.id + '" data-field="' + f.id + '"><span class="pl-fl">' + esc(f.label) + (f.opt && !side ? '<i>if you like</i>' : '') + '</span>' + inner + '</div>';
    if (f.k === 'pick' || f.k === 'picks') {
      const opts = (f.from ? cx.all(f.from).map((r) => C.titleOf(r, cx)) : f.opts).concat(f.more ? learned(f) : []), many = f.k === 'picks', l = many ? (Array.isArray(v) ? v : []) : null, is = (o) => (many ? l.includes(o) : v === o), tap = (o) => setF(f, many ? (is(o) ? l.filter((q) => q !== o) : l.concat(o)) : is(o) && f.opt ? null : o), seg = !many && !f.more && !f.opt && opts.length <= 4 && opts.join('').length < 30;
      return wrap('<div class="' + (seg ? 'ui-seg' : 'ui-chips') + '">' + opts.map((o, i) => '<button type="button" class="' + (seg ? '' : 'ui-chip') + (is(o) ? ' on' : '') + '" aria-pressed="' + is(o) + '"' + on(k + '.' + i, () => tap(o)) + '>' + esc(o) + '</button>').join('') + (f.more ? '<button type="button" class="ui-chip pl-own"' + on(k + '.+', () => { F.typing = f.id; drawForm(); const i = doc.querySelector('[data-own="' + f.id + '"]'); if (i) i.focus(); }) + '>' + icon('add', 'sm') + 'Your own</button>' : '') + '</div>' + (F.typing === f.id ? '<div class="pl-ownr"><input class="ui-input" type="text" data-own="' + f.id + '" placeholder="Type it, then Add" maxlength="40" autocomplete="off"><button type="button" class="ui-btn md"' + on(k + '.own', () => { const i = doc.querySelector('[data-own="' + f.id + '"]'), w = C.tidy(i && i.value, 40); if (!w) return UI.need(i, 'Type it first'); const q = F.c + '.' + f.id; S.own[q] = Array.from(new Set((Array.isArray(S.own[q]) ? S.own[q] : []).concat(w))).slice(-24); save(); F.typing = null; tap(w); }) + '>Add</button></div>' : ''));
    }
    if (f.k === 'num' || f.k === 'money' || f.k === 'mins') {
      const st = f.step || (f.k === 'mins' ? 5 : f.k === 'money' ? 1 : 1), go = (d) => { let n = (C.num(v) === null ? (f.lo !== undefined && d > 0 ? f.lo - d : 0) : v) + d; n = Math.round(n * 100) / 100; setF(f, Math.max(f.lo === undefined ? (f.signed ? -1e9 : 0) : f.lo, Math.min(f.hi === undefined ? 1e9 : f.hi, n))); }, unit = f.k === 'mins' ? 'min' : f.k === 'money' ? '' : f.unit || '', pre = f.k === 'money' ? f.unit : '';
      return wrap('<div class="pl-nf' + (big ? ' is-big' : '') + '"><button type="button" class="ui-iconbtn" aria-label="Less"' + (C.num(v) !== null && C.num(v) <= (f.lo === undefined ? (f.signed ? -1e9 : 0) : f.lo) ? ' disabled style="opacity:.35"' : '') + on(k + '.-', () => go(-st)) + '>' + icon('minus') + '</button><label>' + (pre ? '<span>' + esc(pre) + '</span>' : '') + '<input type="text" inputmode="decimal" data-num="' + f.id + '" value="' + (C.num(v) === null ? '' : v) + '" placeholder="0" aria-label="' + esc(f.label) + '" autocomplete="off" style="width:' + Math.max(1.4, String(C.num(v) === null ? '0' : v).length * 0.62 + 0.3) + 'em">' + (unit ? '<span>' + esc(unit) + '</span>' : '') + '</label><button type="button" class="ui-iconbtn" aria-label="More"' + on(k + '.+', () => go(st)) + '>' + icon('add') + '</button></div>' + (f.quick ? '<div class="ui-chips pl-quick">' + f.quick.map((q, i) => '<button type="button" class="ui-chip' + (v === q ? ' on' : '') + '"' + on(k + '.q' + i, () => setF(f, q)) + '>' + esc(say(q, f.k === 'mins' ? 'hm' : '', f)) + '</button>').join('') + '</div>' : ''));
    }
    if (f.k === 'rate') { const n = f.max <= 5 ? f.max : 0; return wrap((n ? '<div class="pl-rate">' + Array.from({ length: n }, (q, i) => '<button type="button" class="' + (v === i + 1 ? 'on' : '') + '" aria-pressed="' + (v === i + 1) + '" aria-label="' + (i + 1) + ' of ' + n + '"' + on(k + '.' + i, () => setF(f, i + 1)) + '>' + (i + 1) + '</button>').join('') + '</div>' : '<div class="pl-slide"><input type="range" min="1" max="' + f.max + '" step="1" data-range="' + f.id + '" value="' + (v || Math.round(f.max / 2)) + '" aria-label="' + esc(f.label) + '"><b>' + (v || '\u2013') + '</b></div>') + (f.ends && f.ends.length === 2 ? '<div class="pl-ends"><span>' + esc(f.ends[0]) + '</span><span>' + esc(f.ends[1]) + '</span></div>' : '')); }
    if (f.k === 'yes') return wrap('<button type="button" class="ui-switch" role="switch" aria-checked="' + C.truthy(v) + '" aria-label="' + esc(f.label) + '"' + on(k, () => setF(f, !C.truthy(v))) + '></button>', true);
    if (f.k === 'at' || f.k === 'start' || f.k === 'stop') { const d = typeof v === 'number' ? new Date(v) : null; return wrap('<input class="pl-when" type="datetime-local" data-at="' + f.id + '" value="' + (d ? C.ymd(d) + 'T' + C.p2(d.getHours()) + ':' + C.p2(d.getMinutes()) : '') + '" aria-label="' + esc(f.label) + '">', true); }
    if (f.k === 'date') { const q = P.keep[F.c].ahead || f.id !== P.keep[F.c].day ? [['Today', 0], ['Tomorrow', 1], ['In a week', 7]] : [['Today', 0], ['Yesterday', -1]]; return wrap('<div class="ui-chips pl-dates">' + q.map((o, i) => '<button type="button" class="ui-chip' + (v === C.addDays(cx.today, o[1]) ? ' on' : '') + '"' + on(k + '.' + i, () => setF(f, C.addDays(cx.today, o[1]))) + '>' + o[0] + '</button>').join('') + '</div><input class="ui-input" type="date" data-date="' + f.id + '" value="' + (C.isDay(v) ? v : '') + '" aria-label="' + esc(f.label) + '">'); }
    if (f.k === 'time') return wrap('<input class="pl-when" type="time" data-time="' + f.id + '" value="' + (typeof v === 'number' ? C.p2(Math.floor(v / 60)) + ':' + C.p2(Math.round(v % 60)) : '') + '" aria-label="' + esc(f.label) + '">', true);
    if (f.k === 'of') {
      const l = cx.all(f.to), cur = l.find((r) => r.id === v), T = P.keep[f.to], few = l.length <= 8;
      if (few) return wrap('<div class="ui-chips">' + l.map((r) => '<button type="button" class="ui-chip' + (r.id === v ? ' on' : '') + '" aria-pressed="' + (r.id === v) + '"' + on(k + '.' + r.id, () => setF(f, r.id === v && f.opt ? null : r.id)) + '>' + esc(C.titleOf(r, cx)) + '</button>').join('') + (T ? '<button type="button" class="ui-chip pl-own"' + on(k + '.+', () => { const back = F; form(f.to, null, blank(f.to, {}), (r) => { back.d[f.id] = r.id; }); }) + '>' + icon('add', 'sm') + esc('New ' + T.one) + '</button>' : '') + '</div>');
      return wrap('<button type="button" class="pl-choose"' + on(k + '.go', () => pickOne({ title: f.label, list: f.to, pick: (r) => { UI.close('sh-pick'); setF(f, r.id); } })) + '><span>' + (cur ? esc(C.titleOf(cur, cx)) : 'Choose') + '</span>' + icon('forward', 'ui-chev') + '</button>');
    }
    if (f.k === 'many') { const l = Array.isArray(v) ? v : [], T = P.keep[f.to] || P.lists[f.to], step = (id, d) => { const o = l.map((q) => (q.id === id ? { id: id, n: (q.n || 1) + d } : q)).filter((q) => q.n > 0); setF(f, o); }; return wrap('<div class="pl-many">' + l.map((q) => { const r = cx.find(f.to, q.id); return r ? '<div class="pl-mr" data-k="' + esc(q.id) + '"><span>' + esc(C.titleOf(r, cx)) + '</span><div class="pl-qs"><button type="button" class="ui-iconbtn" aria-label="One fewer"' + on(k + '.' + q.id + '-', () => step(q.id, -1)) + '>' + icon('minus') + '</button><b>' + (q.n || 1) + '</b><button type="button" class="ui-iconbtn" aria-label="One more"' + on(k + '.' + q.id + '+', () => step(q.id, 1)) + '>' + icon('add') + '</button></div></div>' : ''; }).join('') + '<button type="button" class="pl-addrow"' + on(k + '.add', () => pickOne({ title: f.label, list: f.to, stay: true, has: (r) => (F.d[f.id] || []).some((q) => q.id === r.id), fresh: P.keep[f.to] ? () => { UI.close('sh-pick'); const back = F; form(f.to, null, blank(f.to, {}), (r) => { back.d[f.id] = (back.d[f.id] || []).concat({ id: r.id, n: 1 }); }); } : null, pick: (r) => { const o = F.d[f.id] || [], h = o.find((q) => q.id === r.id); setF(f, h ? o.filter((q) => q.id !== r.id) : o.concat({ id: r.id, n: 1 })); } })) + '>' + icon('add') + '<span>' + esc('Add ' + (T.many || f.to)) + '</span></button></div>'); }
    if (f.k === 'lines') return wrap('<textarea class="ui-input" data-lines="' + f.id + '" rows="' + Math.max(3, Math.min(8, (Array.isArray(v) ? v.length : 0) + 1)) + '" placeholder="' + esc(f.hint || 'One on each line') + '" aria-label="' + esc(f.label) + '">' + esc((Array.isArray(v) ? v : []).join('\n')) + '</textarea>');
    if (f.k === 'photo') return host.photo || v ? wrap('<div class="pl-phf">' + (typeof v === 'string' && /^data:image\//.test(v) ? '<img alt="" src="' + esc(v) + '">' : '') + (host.photo ? '<button type="button" class="ui-btn gray md"' + on(k, async () => { let p = null; const f0 = F; try { p = await host.photo(); } catch (e) { p = null; } if (p && typeof p.thumb === 'string' && F === f0) setF(f, p.thumb); }) + '>' + icon('camera') + (v ? 'Change it' : 'Take or choose one') + '</button>' : '') + (v ? '<button type="button" class="ui-btn plain md"' + on(k + '.x', () => setF(f, null)) + '>Remove</button>' : '') + '</div>') : '';
    if (f.k === 'note') return wrap('<textarea class="ui-input" data-text="' + f.id + '" rows="3" placeholder="' + esc(f.hint || 'Anything worth remembering') + '" aria-label="' + esc(f.label) + '">' + esc(v || '') + '</textarea>');
    return wrap('<input class="ui-input" type="text" data-text="' + f.id + '" value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(f.hint || '') + '" aria-label="' + esc(f.label) + '" autocomplete="off" maxlength="120">');
  }
  doc.addEventListener('input', (e) => { // typing goes into the draft; what is worked out from it follows at once
    if (!F || !e.target.getAttribute) return; const t = e.target, A = (n) => t.getAttribute('data-' + n); let id;
    if ((id = A('num'))) { const f = P.keep[F.c].map[id]; F.d[id] = UI.num(t.value); t.style.width = Math.max(1.4, t.value.length * 0.62 + 0.3) + 'em'; }
    else if ((id = A('text'))) F.d[id] = t.value; else if ((id = A('lines'))) F.d[id] = t.value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 80);
    else if ((id = A('range'))) F.d[id] = +t.value; else return;
    clearTimeout(typeT); typeT = setTimeout(() => { if (F) drawForm(); }, 250);
  }); let typeT = 0;
  doc.addEventListener('change', (e) => { if (!F || !e.target.getAttribute) return; const t = e.target, A = (n) => t.getAttribute('data-' + n); let id; if ((id = A('at'))) { const n = Date.parse(t.value); F.d[id] = isFinite(n) ? n : null; } else if ((id = A('date'))) F.d[id] = C.isDay(t.value) ? t.value : null; else if ((id = A('time'))) F.d[id] = /^\d\d:\d\d/.test(t.value) ? +t.value.slice(0, 2) * 60 + +t.value.slice(3, 5) : null; else return; drawForm(); });
  function saveForm() {
    const f0 = F, K = P.keep[F.c], miss = lacking(F.c, F.d)[0];
    if (miss) { const w = doc.querySelector('#sh-form [data-field="' + miss.id + '"]'); return UI.need(w && w.querySelector('input:not([type=range]), textarea') || w, miss.label + ' is still empty'); }
    const d = {}; K.fields.forEach((f) => { let v = F.d[f.id]; if (v === undefined || f.k === 'calc') return; if (typeof v === 'string' && f.k !== 'photo') v = C.tidy(v, f.k === 'note' ? 2000 : 200); d[f.id] = v === '' ? null : v; });
    let r; const nested = Fs.length > 0;
    if (F.id) { const id = F.id; closeForm(); patch(f0.c, id, d, 'Saved'); r = S.e[f0.c].find((x) => x.id === id); }
    else { r = Object.assign({ id: uid(), t: Date.now() }, d); closeForm(); change(C.capital(K.one) + ' added', () => { S.e[f0.c].push(r); }, nested); }
    if (f0.then) { f0.then(r); if (F) drawForm(); } cheer();
  }

  /* ---------- choosing from a list, with search */
  let Q = null;
  function pickOne(o) { Q = Object.assign({ find: '' }, o); const sh = $('sh-pick'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; e.replaceChildren(); }); drawPick(); UI.sheet('sh-pick', { onClose: () => { Q = null; } }); }
  function drawPick() {
    if (!Q) return; const sh = $('sh-pick'), T = P.keep[Q.list] || P.lists[Q.list], q = Q.find.trim().toLowerCase(), l = (Q.items || cx.all(Q.list)).filter((x) => !q || C.titleOf(x, cx).toLowerCase().includes(q)), gs = new Map(); l.forEach((x) => { const g = P.lists[x.c] ? x.r.group || '' : ''; if (!gs.has(g)) gs.set(g, []); gs.get(g).push(x); });
    put(part(sh, 'head'), '<button type="button" class="ui-navbtn"' + on('q.x', () => UI.close('sh-pick')) + '>' + (Q.stay ? '' : 'Cancel') + '</button><h2>' + esc(Q.title) + '</h2>' + (Q.stay ? '<button type="button" class="ui-navbtn strong"' + on('q.ok', () => UI.close('sh-pick')) + '>Done</button>' : '<span></span>'));
    const all = Q.items || cx.all(Q.list), one = (x) => { const r = shown(x, { row: P.lists[x.c] ? P.lists[x.c].row : P.keep[x.c].row }), h = Q.has && Q.has(x); return '<button type="button" class="pl-prow' + (h ? ' on' : '') + '" data-k="' + esc(x.id) + '"' + on('q.' + x.c + '.' + x.id, () => { Q.pick(x); drawPick(); }) + '><span class="pl-rm"><span class="pl-rt">' + r.t + '</span>' + (r.s ? '<span class="pl-rs">' + r.s + '</span>' : '') + '</span>' + icon(h ? 'done' : 'add') + '</button>'; };
    put(part(sh, 'body'), (all.length > 7 ? '<label class="pl-find">' + icon('search') + '<input type="search" data-pickfind="1" placeholder="Search" value="' + esc(Q.find) + '" autocomplete="off"></label>' : '') + (Q.fresh ? '<button type="button" class="pl-addrow"' + on('q.new', () => Q.fresh()) + '>' + icon('add') + '<span>' + esc(Q.freshword || 'Something else') + '</span></button>' : '') + (l.length ? Array.from(gs).map(([g, xs]) => (g ? '<div class="pl-gh"><h3>' + esc(g) + '</h3></div>' : '') + '<div class="pl-prows">' + xs.slice(0, 200).map(one).join('') + '</div>').join('') : '<div class="pl-empty"><p>' + (q ? 'Nothing matches' : 'Nothing here yet') + '</p></div>'));
  }
  doc.addEventListener('input', (e) => { if (Q && e.target.getAttribute && e.target.getAttribute('data-pickfind')) { Q.find = e.target.value; drawPick(); } });
  function fromRow(c, x, extra) { const K = P.keep[c], o = Object.assign({}, extra); K.fields.forEach((f) => { if (f.k === 'of' && f.to === x.c) o[f.id] = x.id; else if (f.id === K.name && f.k === 'text') o[f.id] = C.titleOf(x, cx); else if (C.own(x.r, f.id) && f.k !== 'calc') o[f.id] = rawOf(f, x.r[f.id]); else if (f.id === 'group' && x.r.group) o[f.id] = x.r.group; }); return o; }
  function choose(c, it, extra, then) { // adding something we have a list for: pick from it, or type your own
    const K = P.keep[c]; pickOne({ title: 'Add ' + aAn(K.one), list: K.from, freshword: 'Type my own', fresh: () => { UI.close('sh-pick'); form(c, null, blank(c, extra || {}, it), then); }, pick: (x) => { UI.close('sh-pick'); add(c, blank(c, fromRow(c, x, extra), it), C.titleOf(x, cx) + ' added', then); } });
  }

  /* ---------- a day's things */
  function daySheet(d, c) { U.sheetDay = { d: d, c: c }; const sh = $('sh-day'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); drawDay(); UI.sheet('sh-day'); }
  function drawDay() {
    const { d, c } = U.sheetDay, sh = $('sh-day'), cs = c ? [c] : Object.keys(P.keep).filter((q) => P.keep[q].day);
    put(part(sh, 'head'), '<span></span><h2>' + esc(C.dayWords(d, cx.today)) + '</h2><button type="button" class="ui-navbtn strong"' + on('d.x', () => UI.close('sh-day')) + '>Done</button>');
    put(part(sh, 'body'), cs.map((q) => { const l = cx.byDay(q).get(d) || []; return '<div class="pl-dgroup" data-k="' + q + '">' + (cs.length > 1 ? '<div class="pl-gh"><h3>' + esc(C.capital(P.keep[q].many)) + '</h3></div>' : '') + (l.length ? '<div class="pl-rows as-lines">' + l.map((x, i) => row(x, {}, 'day.' + q, i)).join('') + '</div>' : '<div class="pl-empty"><p>No ' + esc(P.keep[q].many) + ' this day</p></div>') + '<button type="button" class="pl-addrow"' + on('d.add.' + q, () => { const was = cx.day; cx.day = d; const o = blank(q, {}); cx.day = was; form(q, null, o); }) + '>' + icon('add') + '<span>Add ' + esc(aAn(P.keep[q].one)) + '</span></button></div>'; }).join(''));
  }

  /* ---------- a week to plan */
  function slot(b, d, x) {
    const c = b.days, K = P.keep[c], lf = K.map[b.by], T = P.keep[lf.to], put1 = (r) => { const o = { [K.day]: d, [lf.id]: r.id }; change(C.titleOf(new C.Thing(lf.to, r.id, r.r || r), cx) + (x ? ' instead' : ' added'), () => { if (x) Object.assign(S.e[c].find((q) => q.id === x.id), o); else S.e[c].push(Object.assign({ id: uid(), t: Date.now() }, blank(c, o))); }); };
    if (x) return more(C.titleOf(x, cx), [['Swap it for another', 'swap', () => slotPick(b, d, x, put1)], ['Open it', 'forward', () => { const y = C.get(x, lf.id, cx); if (y) tapRow(y); }], ['Move to the day before', 'back', () => patch(c, x.id, { [K.day]: C.addDays(d, -1) }, 'Moved')], ['Move to the day after', 'forward', () => patch(c, x.id, { [K.day]: C.addDays(d, 1) }, 'Moved')], ['Take it off', 'delete', () => remove(c, x.id)]]);
    slotPick(b, d, null, put1);
  }
  function slotPick(b, d, x, put1) {
    const lf = P.keep[b.days].map[b.by], T = P.keep[lf.to], have = new Set(cx.all(lf.to).map((q) => C.titleOf(q, cx).toLowerCase())), ideas = T.from ? cx.all(T.from).filter((q) => !have.has(C.titleOf(q, cx).toLowerCase())) : [], mine = order(cx.all(lf.to), b.score ? '-' + b.score : null);
    pickOne({ title: C.dayWords(d, cx.today), list: lf.to, items: mine.concat(ideas), freshword: 'Type my own', fresh: () => { UI.close('sh-pick'); form(lf.to, null, blank(lf.to, {}), (r) => put1(r)); }, pick: (r) => { UI.close('sh-pick'); if (r.c === lf.to) return put1(r); const n = Object.assign({ id: uid(), t: Date.now() }, blank(lf.to, fromRow(lf.to, r))); S.e[lf.to].push(n); newCx(); put1(n); } });
  }
  function fillWeek(b, ds) { // the empty days, from their own first and then our ideas, the ones not had for longest first
    const c = b.days, K = P.keep[c], lf = K.map[b.by], T = P.keep[lf.to], week = new Set(); ds.forEach((d) => (cx.byDay(c).get(d) || []).forEach((x) => week.add(x.r[lf.id])));
    let own1 = cx.all(lf.to).filter((x) => !week.has(x.id) && (!b.only || C.truthy(V(b.only, x)))); own1 = b.score ? order(own1, '-' + b.score) : own1.slice().sort((x, y) => lastUse(c, lf, x) - lastUse(c, lf, y));
    const have = new Set(cx.all(lf.to).map((q) => C.titleOf(q, cx).toLowerCase())), ideas = T.from ? cx.all(T.from).filter((q) => !have.has(C.titleOf(q, cx).toLowerCase()) && (!b.only || C.truthy(V(b.only, q)))) : [], pool = own1.concat(ideas); if (!pool.length) return note('Add a few ' + T.many + ' first'); let i = 0, n = 0;
    change('', () => { ds.forEach((d) => { if (d < cx.today || (cx.byDay(c).get(d) || []).length || i >= pool.length) return; let r = pool[i++], id = r.id; if (r.c !== lf.to) { const o = Object.assign({ id: uid(), t: Date.now() }, blank(lf.to, fromRow(lf.to, r))); S.e[lf.to].push(o); id = o.id; } S.e[c].push(Object.assign({ id: uid(), t: Date.now() }, blank(c, { [K.day]: d, [lf.id]: id }))); n++; }); }, true);
    note(n ? C.plural(n, 'day') + ' filled' : 'Every day to come is full already');
  }
  const lastUse = (c, lf, x) => cx.all(c).reduce((m, r) => (r.r[lf.id] === x.id ? Math.max(m, C.whenOf(r, cx)) : m), 0);
  function weekMenu(b, ds) {
    const c = b.days, K = P.keep[c], lf = K.map[b.by], weeks = []; for (let i = 1; i <= 12; i++) { const m = C.addDays(ds[0], -7 * i), l = [0, 1, 2, 3, 4, 5, 6].map((j) => (cx.byDay(c).get(C.addDays(m, j)) || [])[0]); if (l.filter(Boolean).length > 2) weeks.push([m, l]); }
    if (!weeks.length) return note('Once a week is planned you can repeat it here');
    more('Repeat a week', weeks.slice(0, 6).map(([m, l]) => [C.dayDate(m).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), 'repeat', () => change('Week copied', () => { l.forEach((x, j) => { if (!x) return; const d = C.addDays(ds[0], j); S.e[c] = S.e[c].filter((r) => r[K.day] !== d); S.e[c].push(Object.assign({}, x.r, { id: uid(), t: Date.now(), [K.day]: d })); }); }), l.filter(Boolean).map((x) => C.titleOf(x, cx)).slice(0, 4).join(', ')]));
  }
  function more(title, l) { const sh = $('sh-more'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); put(part(sh, 'head'), '<span></span><h2>' + esc(title) + '</h2><button type="button" class="ui-navbtn"' + on('m.x', () => UI.close('sh-more')) + '>Close</button>'); put(part(sh, 'body'), '<div class="pl-menu">' + l.map((m, i) => '<button type="button" class="pl-mi' + (m[1] === 'delete' ? ' bad' : '') + '"' + on('m.' + i, () => { UI.close('sh-more'); setTimeout(m[2], 60); }) + '>' + icon(m[1]) + '<span><b>' + esc(m[0]) + '</b>' + (m[3] ? '<small>' + esc(m[3]) + '</small>' : '') + '</span></button>').join('') + '</div>'); UI.sheet('sh-more'); }
  // Put what is planned onto a list: every line of every dinner this week, the same thing once, with how many need it.
  function gather(g, it) {
    const src = V(g.from, it) || [], K = P.keep[g.to], add1 = new Map(); src.forEach((x) => { const y = g.of ? V(g.of, x) : x; if (!C.isThing(y)) return; const l = V(g.lines, y); (Array.isArray(l) ? l : []).forEach((w) => { w = C.isThing(w) ? C.titleOf(w, cx) : String(w).trim(); if (!w) return; const m = /^(\d+(?:\.\d+)?)\s*(kg|g|ml|l)?\s+(.+)$/i.exec(w), big = m && /^(kg|l)$/i.test(m[2] || ''), u = m && m[2] ? (/g$/i.test(m[2]) ? 'g' : 'ml') : '', k = (m ? u + ' ' + m[3] : w).toLowerCase(), q = m ? +m[1] * (big ? 1000 : 1) : 0, h = add1.get(k), who = C.titleOf(y, cx); if (h) { h.q += q; h.n++; if (!h.who.includes(who)) h.who.push(who); } else add1.set(k, { w: m ? m[3] : w, u: u, q: q, n: 1, who: [who] }); }); });
    add1.forEach((x) => { x.w = !x.q ? x.w : (x.u && x.q >= 1000 ? Math.round(x.q / 10) / 100 + (x.u === 'g' ? 'kg' : 'l') : Math.round(x.q * 100) / 100 + x.u) + ' ' + x.w; x.who = x.who.length > 2 ? x.who.length + ' ' + P.keep[g.from.split(/[^A-Za-z0-9_]/)[0]].many.split(' ')[0] : x.who.join(' and '); });
    const have = new Set(cx.all(g.to).filter((x) => !g.done || !C.truthy(x.r[g.done])).map((x) => C.titleOf(x, cx).toLowerCase())), nw = Array.from(add1.values()).filter((x) => !have.has(x.w.toLowerCase()));
    if (!add1.size) return note(g.none || 'Plan something first'); if (!nw.length) return note('It is all on the list already');
    change(C.plural(nw.length, 'thing') + ' put on the list', () => { nw.forEach((x) => { const o = blank(g.to, {}); o[K.name] = x.w; if (g.by && K.map[g.by]) o[g.by] = x.who; S.e[g.to].push(Object.assign({ id: uid(), t: Date.now() }, o)); }); });
  }

  /* ---------- scores for a round, and the board for the big telly */
  function scores(b, i, it) {
    const f = b.cols[i], kk = kindFor1(b.table, it), c = kk.c, F1 = P.keep[c].map[f], step = F1.step || 1, sh = $('sh-more'), go = () => { newCx(); const l = V(b.table, it); put(part(sh, 'body'), '<div class="pl-scores">' + l.map((x) => { const v = num(f, x), d = b.double && +V(b.double, x) === i + 1; return '<div class="pl-sc" data-k="' + esc(x.id) + '"><span>' + esc(C.titleOf(x, cx)) + (d ? '<em>Counts double</em>' : '') + '</span><div class="pl-qs"><button type="button" class="ui-iconbtn" aria-label="Less"' + on('sc.' + x.id + '-', () => set1(x, Math.max(F1.lo || 0, (v === null ? 1 : v) - step))) + '>' + icon('minus') + '</button><b>' + (v === null ? '\u2013' : esc(say(v))) + '</b><button type="button" class="ui-iconbtn" aria-label="More"' + on('sc.' + x.id + '+', () => set1(x, Math.min(F1.hi === undefined ? 999 : F1.hi, (v === null ? (F1.lo || 0) - step + (F1.lo ? 0 : 1) * step : v) + step))) + '>' + icon('add') + '</button></div></div>'; }).join('') + '</div>'); }, set1 = (x, v) => { change('', () => { S.e[c].find((r) => r.id === x.id)[f] = v; }, true); go(); };
    [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); put(part(sh, 'head'), '<span></span><h2>' + esc((b.word || 'Round') + ' ' + (i + 1)) + '</h2><button type="button" class="ui-navbtn strong"' + on('sc.x', () => UI.close('sh-more')) + '>Done</button>'); go(); UI.sheet('sh-more');
  }
  function telly(id) { // the table alone, as big as the screen: turned on its side, or on a television
    let b = null; P.screens.forEach((s) => [].concat(s.lead || [], s.blocks || []).forEach((q) => { if (q.kind === 'table' && !b) b = q; })); if (!b) return; const l = placed(b), el = doc.createElement('div'); el.className = 'pl-telly'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Leaderboard');
    el.innerHTML = '<div class="pl-tvh"><b>' + esc(C.words(P.screens[0].title || P.name, cx)) + '</b><button type="button" class="ui-iconbtn" aria-label="Close">' + icon('close') + '</button></div><div class="pl-tvl" style="--n:' + Math.max(4, l.length) + '">' + l.map((r) => '<div class="' + (r.place === 1 && r.v ? 'first' : '') + '"><i>' + (r.v ? r.place : '') + '</i><span>' + esc(C.titleOf(r.x, cx)) + '</span><b>' + esc(say(r.v)) + '</b></div>').join('') + '</div>';
    el.querySelector('button').onclick = () => { el.classList.remove('is-in'); setTimeout(() => el.remove(), 240); }; doc.body.appendChild(el); void el.offsetWidth; el.classList.add('is-in'); try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* the screen may sleep */ }
  }

  /* ================================================================== things that run: a countdown, a calm minute, a session */
  let PL = null, plT = 0; const chime = () => { try { const A = window.AudioContext || window.webkitAudioContext, a = new A(), t = a.currentTime; [660, 880].forEach((h, i) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = h; g.gain.setValueAtTime(0.0001, t + i * 0.22); g.gain.exponentialRampToValueAtTime(0.18, t + i * 0.22 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.5); o.connect(g); g.connect(a.destination); o.start(t + i * 0.22); o.stop(t + i * 0.22 + 0.55); }); } catch (e) { /* no sound */ } };
  function startPlay(p) { PL = p; const el = $('play'); ['body', 'dock', 'title', 'acts'].forEach((n) => { const e = part(el, n); e._h = null; e._v = null; }); el.setAttribute('data-mode', p.mode); drawPlay(); rise('play'); clearInterval(plT); plT = setInterval(drawPlay, 250); }
  function stopPlay() { clearInterval(plT); PL = null; }
  const leave = () => { stopPlay(); UI.pop(); paint(); };
  function timer(a, it) { const m = num(a.timer, it) || 25; startPlay({ mode: 'timer', end: Date.now() + m * 6e4, total: m * 6e4, title: a.title || (a.label ? C.words(a.label, cx, it) : 'Timer'), note: a.note || '', done: a.done || (() => { if (a.then) run(a.then, it); }) }); }
  function calm(a, it) { const m = num(a.calm, it) || 10, why = a.why && P.keep[a.why] ? cx.all(a.why) : []; startPlay({ mode: 'calm', end: Date.now() + m * 6e4, total: m * 6e4, t0: Date.now(), title: a.title || 'Ride it out', lines: a.lines || [], why: why.length ? C.titleOf(why[Math.floor(Math.random() * why.length)], cx) : '', a: a, it: it }); }
  function drawPlay() {
    if (!PL) return; const el = $('play'), p = PL, now = Date.now(), B1 = part(el, 'body'), D = part(el, 'dock');
    if (p.mode === 'timer') {
      const left = p.paused ? p.left : Math.max(0, p.end - now), f = 1 - left / p.total, c = 2 * Math.PI * 92; put(part(el, 'title'), esc(p.title));
      if (!left && !p.over) { p.over = true; chime(); }
      put(B1, '<div class="pl-play1"><p class="pl-lab">' + esc(p.note) + '</p><div class="pl-ring as-ring pl-tring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="t" cx="100" cy="100" r="92" stroke-width="9"/><circle class="b" cx="100" cy="100" r="92" stroke-width="9" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg><div class="pl-ringin"><p class="pl-num l2">' + esc(say(left / 6e4 + 0.0083, 'timer')) + '</p><p class="pl-lab">' + (p.over ? 'Time is up' : p.paused ? 'Paused' : 'left') + '</p></div></div></div>');
      put(D, '<div class="pl-btns as-row n2">' + (p.over ? '' : '<button type="button" class="pl-btn is-cool"' + on('pl.p', () => { if (PL.paused) { PL.end = Date.now() + PL.left; PL.paused = false; } else { PL.left = Math.max(0, PL.end - Date.now()); PL.paused = true; } drawPlay(); }) + '>' + icon(p.paused ? 'play' : 'pause') + '<span class="pl-btl">' + (p.paused ? 'Carry on' : 'Pause') + '</span></button>') + '<button type="button" class="pl-btn"' + on('pl.ok', () => { const d = PL.done; leave(); d(); }) + '>' + icon('done') + '<span class="pl-btl">Done</span></button></div>');
    } else if (p.mode === 'calm') {
      const s = (now - p.t0) / 1000, cyc = s % 10, inn = cyc < 4, left = Math.max(0, p.end - now); put(part(el, 'title'), esc(p.title));
      put(B1, '<div class="pl-calm"><p class="pl-calmw">' + (inn ? 'Breathe in' : 'And slowly out') + '</p><div class="pl-breath" data-glow><i class="' + (inn ? 'in' : '') + '"></i></div><p class="pl-num l3">' + esc(say(left / 6e4, 'timer')) + '</p><p class="pl-calms">' + esc(p.lines.length ? p.lines[Math.floor(s / 20) % p.lines.length] : 'It passes, usually in a few minutes.') + '</p>' + (p.why ? '<p class="pl-calmy">' + esc(p.why) + '</p>' : '') + '</div>');
      put(D, '<div class="pl-btns as-stack n2"><button type="button" class="pl-btn"' + on('pl.ok', () => { const q = PL; leave(); if (q.a.done) run(q.a.done, q.it); }) + '>' + icon('done') + '<span class="pl-btl">' + esc(p.a.done && p.a.done.label ? C.words(p.a.done.label, cx) : 'It passed') + '</span></button>' + (p.a.else ? '<button type="button" class="pl-btn is-cool"' + on('pl.no', () => { const q = PL; leave(); run(q.a.else, q.it); }) + '><span class="pl-btl">' + esc(C.words(p.a.else.label || 'It got me', cx)) + '</span></button>' : '') + '</div>');
    } else drawSession(el, p, now, B1, D);
  }
  /* a session, step by step: what, how many, how, what was lifted last time, and the rest between sets */
  const hisW = (b, x) => { if (!b.lifts) return null; const K = P.keep[b.lifts], l = C.mine(b.lifts, cx, { it: x, up: null, day: cx.day }), n = K.fields.find((f) => f.k === 'num'); const q = l.filter((y) => typeof y.r[n.id] === 'number').sort((y, z) => C.whenOf(z, cx) - C.whenOf(y, cx))[0]; return q ? q.r[n.id] : null; };
  function player(b, steps, it) { startPlay({ mode: 'session', b: b, it: it, steps: steps.map((s) => Object.assign({ kg: b.lifts ? hisW(b, s.x) : null, last: b.lifts ? hisW(b, s.x) : null, done: 0 }, s)), i: 0, t0: Date.now(), rest: 0 }); }
  function drawSession(el, p, now, B1, D) {
    const s = p.steps[p.i], n = p.steps.length, cols = P.lists[p.b.session].cols, how = p.b.how && cols.includes(p.b.how) ? String(s.x.r[p.b.how] || '') : '', why = p.b.why && cols.includes(p.b.why) ? String(s.x.r[p.b.why] || '') : '', rest = p.rest > now ? Math.ceil((p.rest - now) / 1000) : 0, F1 = p.b.lifts ? P.keep[p.b.lifts].fields.find((f) => f.k === 'num') : null; if (p.rest && !rest) { p.rest = 0; chime(); buzz(); }
    put(part(el, 'title'), (p.i + 1) + ' of ' + n);
    put(B1, '<div class="pl-pl"><div class="pl-dots">' + p.steps.map((q, i) => '<i class="' + (i < p.i ? 'on' : i === p.i ? 'now' : '') + '"></i>').join('') + '</div><h1 class="ui-title1">' + esc(C.titleOf(s.x, cx)) + '</h1>' + (why ? '<p class="pl-plwhy">' + esc(why) + '</p>' : '') + '<div class="pl-sets">' + Array.from({ length: s.sets }, (q, i) => '<span class="' + (i < s.done ? 'on' : i === s.done ? 'now' : '') + '"><b>' + (s.reps ? s.reps : s.mins ? say(s.mins, 'hm') : i + 1) + '</b><small>Set ' + (i + 1) + '</small></span>').join('') + '</div>' + (F1 ? '<div class="pl-nf"><button type="button" class="ui-iconbtn" aria-label="Less"' + on('pl.k-', () => { s.kg = Math.max(0, (s.kg || 0) - (F1.step || 2.5)); drawPlay(); }) + '>' + icon('minus') + '</button><label><b>' + (s.kg === null ? '\u2013' : esc(say(s.kg))) + (F1.unit ? '<span>' + esc(F1.unit) + '</span>' : '') + '</b></label><button type="button" class="ui-iconbtn" aria-label="More"' + on('pl.k+', () => { s.kg = (s.kg || 0) + (F1.step || 2.5); drawPlay(); }) + '>' + icon('add') + '</button></div><p class="pl-pllast">' + (s.last === null ? 'Start light: the last two should feel hard' : 'Last time ' + esc(say(s.last, '', F1))) + '</p>' : '') + (how ? '<ol class="pl-how">' + how.split(/;\s*/).map((h) => '<li>' + esc(C.capital(h.trim())) + '</li>').join('') + '</ol>' : '') + '</div>');
    const doneAll = s.done >= s.sets, lastStep = p.i === n - 1;
    put(D, (rest ? '<div class="pl-rest"><span>Rest</span><b>' + esc(say(rest / 60, 'timer')) + '</b><button type="button" class="pl-more"' + on('pl.skip', () => { p.rest = 0; drawPlay(); }) + '>Skip</button></div>' : '') + '<button type="button" class="pl-btn big"' + on('pl.next', () => { buzz(); if (s.done < s.sets) { s.done++; if (s.done < s.sets || !lastStep) p.rest = s.rest ? Date.now() + s.rest * 1000 : 0; } if (s.done >= s.sets) { if (lastStep) return endSession(); p.i++; $('play').querySelector('.ui-scroll').scrollTop = 0; } drawPlay(); }) + '>' + icon('done') + '<span class="pl-btl">' + (doneAll ? 'Next' : s.done === s.sets - 1 && lastStep ? 'Finish' : 'Set ' + (s.done + 1) + ' done') + '</span></button>');
  }
  function endSession() {
    const p = PL, b = p.b; leave(); change(b.finish ? C.words(b.finish, cx) : 'Session saved', () => {
      if (b.log) { const o = blank(b.log, given(b.log, b.with, p.it)), K = P.keep[b.log], m = K.fields.find((f) => f.k === 'mins'); if (m) o[m.id] = Math.max(1, Math.round((Date.now() - p.t0) / 6e4)); S.e[b.log].push(Object.assign({ id: uid(), t: Date.now() }, o)); }
      if (b.lifts) { const K = P.keep[b.lifts], l = K.fields.find((f) => f.k === 'of'), n = K.fields.find((f) => f.k === 'num'), r = K.fields.find((f) => f.k === 'num' && f !== n); p.steps.forEach((s) => { if (s.kg === null || !s.done) return; const o = blank(b.lifts, { [l.id]: s.x.id, [n.id]: s.kg }); if (r && s.reps) o[r.id] = s.reps; S.e[b.lifts].push(Object.assign({ id: uid(), t: Date.now() }, o)); }); }
    }); cheer(true);
  }
  function howSheet(s, b) { const cols = P.lists[b.session].cols, g = (c) => (c && cols.includes(c) ? String(s.x.r[c] || '') : ''), sh = $('sh-more'); [part(sh, 'head'), part(sh, 'body')].forEach((e) => { e._h = null; e._v = null; }); put(part(sh, 'head'), '<span></span><h2>' + esc(C.titleOf(s.x, cx)) + '</h2><button type="button" class="ui-navbtn strong"' + on('h.x', () => UI.close('sh-more')) + '>Done</button>'); put(part(sh, 'body'), '<div class="pl-howsh">' + (g(b.why) ? '<h3>Why it is here</h3><p>' + esc(g(b.why)) + '</p>' : '') + (g(b.how) ? '<h3>How to do it</h3><ol class="pl-how">' + g(b.how).split(/;\s*/).map((h) => '<li>' + esc(C.capital(h.trim())) + '</li>').join('') + '</ol>' : '') + '</div>'); UI.sheet('sh-more'); }

  /* ---------- a moment when something is reached: small paper squares, once */
  function cheer(sure) {
    if (!P.cheer && !sure) return; let hit = !!sure;
    if (P.cheer && !hit) { const v = num(P.cheer), was = S.top || 0; if (v !== null && v >= 1 && was < 1) hit = true; S.top = v || 0; save(); } else if (P.cheer) S.top = num(P.cheer) || 0;
    if (!hit || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = doc.createElement('div'); el.className = 'pl-cheer'; el.setAttribute('aria-hidden', 'true'); let h = ''; for (let i = 0; i < 36; i++) h += '<i style="left:' + (4 + Math.random() * 92).toFixed(0) + '%;background:' + WHEEL[i % 5] + ';animation-delay:' + (Math.random() * 0.35).toFixed(2) + 's;--x:' + (Math.random() * 80 - 40).toFixed(0) + 'px;--r:' + (Math.random() * 720 - 360).toFixed(0) + 'deg"></i>'; el.innerHTML = h; doc.body.appendChild(el); setTimeout(() => el.remove(), 2200);
  }

  /* ================================================================== settings, and their things in and out */
  function openSet() { drawSet(); rise('set'); }
  function drawSet() {
    const el = part($('set'), 'body'), rows = P.set.filter((f) => !f.hidden), imp = Object.keys(P.keep).filter((c) => P.keep[c].import && typeof host.importRows === 'function'), any = Object.keys(P.keep).some((c) => S.e[c].length);
    const side = (f) => f.k === 'yes';
    put(part($('set'), 'title'), 'Settings');
    put(el, (rows.length ? '<div class="ui-section pl-setl">' + rows.map((f) => '<div class="pl-f' + (side(f) ? ' is-side' : '') + '" data-k="' + f.id + '"><span class="pl-fl">' + esc(f.label) + '</span>' + setCtl(f, 'set.' + f.id) + '</div>').join('') + '</div>' : '') + '<div class="ui-section"><div class="ui-list">' + imp.map((c) => '<button type="button" class="ui-row"' + on('imp.' + c, () => bring(c)) + '><span class="ui-row-main"><span class="ui-row-title">Bring in ' + esc(P.keep[c].many) + '</span><span class="ui-row-sub">' + W(P.keep[c].import) + '</span></span></button>').join('') + '<button type="button" class="ui-row"' + on('copy', () => copyAll()) + '><span class="ui-row-main"><span class="ui-row-title">Copy everything as a spreadsheet</span></span></button>' + '<button type="button" class="ui-row danger"' + (any ? ' data-confirm="Everything you have written down here. You can undo it straight after."' : '') + on('wipe', () => { if (!any) return note('There is nothing to delete yet'); change('Everything deleted', () => { for (const c in P.keep) S.e[c] = []; S.picks = {}; }); }) + '><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button></div></div>' + (P.foot ? '<p class="ui-footnote pl-foot">' + W(P.foot) + '</p>' : ''));
  }
  const IMPORT = { num: 'number', money: 'number', mins: 'number', rate: 'number', at: 'date', date: 'date' };
  async function bring(c) {
    const K = P.keep[c], fs = K.fields.filter((f) => !/^(calc|photo|note|many|of|yes|lines|start|stop)$/.test(f.k)).slice(0, 8); if (typeof host.importRows !== 'function') return note('Open this in Everything to bring rows in');
    let r = null; try { r = await host.importRows({ what: 'your ' + K.many, from: C.words(K.import || '', cx), fields: fs.map((f) => ({ id: f.id, label: f.label, type: IMPORT[f.k] || 'text', need: !f.opt })) }); } catch (e) { r = null; }
    if (r && Array.isArray(r.rows)) take(c, r.rows, true);
  }
  function take(c, rows, tell) { // rows from outside: the ones already here are left out
    const K = P.keep[c], key = (o) => K.fields.filter((f) => f.k !== 'calc').map((f) => (o[f.id] === undefined || o[f.id] === null ? '' : f.k === 'at' ? Math.round(o[f.id] / 6e4) : JSON.stringify(o[f.id]))).join('|'), have = new Set(S.e[c].map(key)), nw = [];
    rows.slice(0, 20000).forEach((r) => { if (!C.isObj(r)) return; const o = {}; K.fields.forEach((f) => { let v = C.own(r, f.id) ? r[f.id] : null; if (v === null || v === undefined || v === '') return; if (f.k === 'at') { const n = Date.parse(String(v).length <= 10 ? v + 'T12:00' : v); v = isFinite(n) ? n : null; } else if (f.k === 'date') v = String(v).slice(0, 10); else v = rawOf(f, v); if (f.k === 'date' && !C.isDay(v)) return; if (v !== null) o[f.id] = v; }); if (!Object.keys(o).length) return; const full = blank(c, o), k = key(full); if (have.has(k)) return; have.add(k); nw.push(Object.assign({ id: uid(), t: Date.now() + nw.length }, full)); });
    if (!nw.length) { if (tell) note('Nothing new in that'); return; }
    change(tell ? C.plural(nw.length, K.one) + ' brought in' : '', () => { S.e[c] = S.e[c].concat(nw); }, !tell);
  }
  function copyAll() {
    const out = []; for (const c in P.keep) { const l = cx.all(c); if (!l.length) continue; const fs = P.keep[c].fields.filter((f) => f.k !== 'photo'); out.push(C.capital(P.keep[c].many), fs.map((f) => f.label).join('\t')); l.forEach((x) => out.push(fs.map((f) => plain(C.show(C.get(x, f.id, cx), f.k === 'at' || f.k === 'start' || f.k === 'stop' ? 'day' : '', cx, (C.fieldKind(f, P, c, []) || {}).f)).replace(/\s+/g, ' ')).join('\t'))); out.push(''); }
    if (!out.length) return note('There is nothing to copy yet'); const text = out.join('\n'); let ok = false; const ta = doc.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; doc.body.appendChild(ta); ta.select(); try { ok = doc.execCommand('copy'); } catch (e) { ok = false; } ta.remove();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => note('Copied'), () => note(ok ? 'Copied' : 'It could not be copied here')); else note(ok ? 'Copied' : 'It could not be copied here');
  }

  /* ================================================================== start */
  let sx = null, sy = 0, sk = ''; // a swipe across a week or a month goes to the one before or after
  doc.addEventListener('touchstart', (e) => { const w = e.target.closest && e.target.closest('[data-swipe]'); sx = null; if (w) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; sk = w.getAttribute('data-swipe'); } }, { passive: true });
  doc.addEventListener('touchend', (e) => { if (sx === null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.5) return; const n = dx < 0 ? 1 : -1; if (U[sk] + n > 0) return; if (sk === 'month') lookMonth(n); else lookWeek(n); }, { passive: true });
  shell(); newCx();
  // What they typed in or pasted while it was made says which list it is for (placeRows in src/lib/plans.ts). Without that it went to the
  // first one there is, and what did not fit there was gone (22 December 2026).
  if (Array.isArray(host.imported)) { const c = Object.keys(P.keep).find((q) => P.keep[q].import) || Object.keys(P.keep)[0]; if (fresh) host.imported.forEach((r) => { if (r && Array.isArray(r.rows)) take(typeof r.to === 'string' && C.own(P.keep, r.to) ? r.to : c, r.rows, false); }); }
  // Its settings are drawn at the start too: the kit puts the app's own card before the first group it finds there, and with none yet that
  // was Report and Remove, at the foot (22 December 2026).
  if (SC) pots(); P.screens.forEach((s) => draw(s.id)); drawSet(); if (G) badge(); UI.show('s-' + P.screens[0].id); stages(); fit();
  addEventListener('resize', fit); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(fit); // its own type can arrive a moment after the first drawing
  // Clocks: every second while something is being timed, else three times a minute; and a new day starts by itself.
  let beat = 0; setInterval(() => { if (doc.hidden) return; if (PL) return pages(); beat++; const live = Object.keys(P.keep).some((c) => P.keep[c].fields.some((f) => f.k === 'stop') && running(c)); if (live || beat % 20 === 0) paint(); }, 1000);
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden) paint(); });
  window.PLAN = { state: () => JSON.parse(JSON.stringify(S)), open: open }; // for the tests: what is saved, and a way to a screen
})();
