// The bots' eyes (23 December 2026, tests/bots.py): put into every page and every mini app before anything of theirs runs. It only
// watches: when each frame was drawn, what moved without being touched, and what a tap did. Python asks it with window.__eyes.
(() => {
  if (window.__eyes) return;
  const TOP = window === top, raf = window.requestAnimationFrame.bind(window), later = window.setTimeout.bind(window), every = window.setInterval.bind(window);
  const now = () => performance.now(), MO = window.MutationObserver, CS = window.getComputedStyle.bind(window);
  const E = { gaps: [], jumps: [], rolls: [], fx: [], errs: [], doubles: [], muts: new Map(), touched: -1e9, scrolled: -1e9, turned: -1e9, slept: 0, tapEl: null };
  Object.defineProperty(window, '__eyes', { value: E, enumerable: false });
  E.now = now;
  const ANY = 'button,a[href],[role=button],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=option],[role=menuitem],[role=link],input:not([type=hidden]),select,textarea,summary,.ui-chip,[onclick]';
  const text = (e) => String((e && (e.getAttribute && e.getAttribute('aria-label') || e.placeholder || e.innerText || e.textContent)) || '').replace(/\s+/g, ' ').trim();
  const cls = (e) => (typeof e.className === 'string' ? e.className : (e.className && e.className.baseVal) || '').split(/\s+/).filter((c) => c && !/^(is-|on$|active)/.test(c))[0] || '';
  const name = (e) => text(e).slice(0, 34) || (cls(e) ? '.' + cls(e) : e.tagName.toLowerCase());
  E.name = name;

  /* ---- the way it was hidden, turned and cut off, as the phone would say it (tests/native.py has its own in the iPhone build) ---- */
  if (TOP && !window.Capacitor) {
    let hid = false;
    Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => hid });
    Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (hid ? 'hidden' : 'visible') });
    E.hide = (away) => { hid = away; document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event(away ? 'pagehide' : 'pageshow')); };
  } else if (TOP) E.hide = (away) => { window.__put(away); if (window.__fire) { __fire('App.appStateChange', { isActive: !away }); __fire(away ? 'App.pause' : 'App.resume', {}); } };

  /* ---- frames ---- */
  let last = 0;
  if (TOP) { const f = (t) => { if (last && t - last > 0) E.gaps.push([t, t - last]); last = t; if (E.gaps.length > 40000) E.gaps.splice(0, 20000); raf(f); }; raf(f); }
  else { const f = (t) => { if (last && t - last > 120) E.gaps.push([t, t - last]); last = t; raf(f); }; raf(f); }
  /** The frames between two moments: how many, how many later than 1/60 (a frame missed) and than 1/20, and the longest wait. */
  E.frames = (a, z) => { let n = 0, s60 = 0, s20 = 0, most = 0; for (const [t, g] of E.gaps) if (t > a && t <= z) { n++; if (g > 25) s60++; if (g > 50) s20++; if (g > most) most = g; } return { n, s60, s20, most: Math.round(most), ms: Math.round(z - a) }; };

  // How long the page was busy in one go (Chrome only): this is the app's own work, where a late frame may be this machine drawing slowly.
  E.tasks = []; try { new PerformanceObserver((l) => { for (const x of l.getEntries()) E.tasks.push([x.startTime, x.duration]); }).observe({ type: 'longtask', buffered: true }); } catch {}
  E.work = (a, z) => Math.round(Math.max(0, ...E.tasks.filter((x) => x[0] + x[1] > a && x[0] <= z).map((x) => x[1])));

  /* ---- what a tap did ---- */
  const fx = (what, el) => { if (E.fx.length < 4000) E.fx.push([now(), what, el || null]); };
  const own = (el) => E.tapEl && el && el.nodeType === 1 && (el === E.tapEl || E.tapEl.contains(el));
  const mo = new MO((list) => { const t = now(); for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      // Something that changes by itself all the time (a clock, a game, a glow) says nothing about a tap.
      // By itself means long after the last touch: a row that the tap before this one changed is not such a thing.
      const was = E.muts.get(m.target); if (t - E.touched > 700) E.muts.set(m.target, t);
      if (was && t - was < 2500 && was < (E.armed || 0)) continue;
      if (m.type === 'attributes' && (/^data-(quiet|vt)$|^inert$|^tabindex$/.test(m.attributeName) || (own(el) && /^(class|style)$/.test(m.attributeName) && /press|down|touch|is-hit/.test(el.getAttribute('class') || '')))) continue;
      fx('change', el);
    } if (E.muts.size > 5000) E.muts.clear(); });
  mo.observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  // A button that only has the focus has done nothing anybody can see.
  document.addEventListener('focusin', (e) => { if (e.target.matches && e.target.matches('input,textarea,select,[contenteditable]')) fx('focusin', e.target); }, true);
  for (const k of ['change', 'input', 'toggle']) document.addEventListener(k, (e) => fx(k, e.target), true);
  for (const k of ['hashchange', 'popstate']) addEventListener(k, () => fx(k), true);
  document.addEventListener('transitionrun', (e) => { if (!own(e.target)) fx('moves', e.target); }, true);
  document.addEventListener('animationstart', (e) => { if (!own(e.target)) fx('moves', e.target); }, true);
  document.addEventListener('scroll', (e) => { E.scrolled = now(); fx('scroll', e.target); }, true);
  addEventListener('resize', () => { E.turned = now(); });
  for (const k of ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'keydown', 'click']) document.addEventListener(k, () => { E.touched = now(); }, { capture: true, passive: true });
  const ops = new Map();
  if (TOP) addEventListener('message', (e) => { const d = e.data; if (!d || typeof d !== 'object' || !d.__host) return; const t = now(), was = ops.get(d.op); ops.set(d.op, t); if (was && t - was < 1500) return; fx('asks ' + d.op); }, true);
  const wrap = (o, k, what) => { try { const f = o && o[k]; if (typeof f === 'function') o[k] = function () { fx(what); return f.apply(this, arguments); }; } catch {} };
  wrap(window, 'open', 'opens'); wrap(HTMLMediaElement.prototype, 'play', 'sound'); wrap(window.AudioNode && window.AudioScheduledSourceNode && AudioScheduledSourceNode.prototype, 'start', 'sound');
  if (window.navigator.clipboard) wrap(Clipboard.prototype, 'writeText', 'copies');
  let drew = -1e9; const C2 = CanvasRenderingContext2D.prototype;
  for (const k of ['clearRect', 'fillRect', 'drawImage']) { const f = C2[k]; C2[k] = function () { const t = now(); if (t - drew > 900) fx('draws'); drew = t; return f.apply(this, arguments); }; }
  // The same screen opened twice by one double tap: Back then seems to do nothing.
  if (TOP) { const bare = () => location.hash.replace(/([?&])k=[^&]*/, '$1'); let was = null, len = 0; later(() => { was = bare(); len = history.length; }); addEventListener('hashchange', () => { const h = bare(); if (h === was && history.length > len && len < 49) E.doubles.push([now(), h]); was = h; len = history.length; }); }

  /** What is under a point, and whether a person would think it can be tapped. */
  E.at = (x, y) => {
    let el = document.elementFromPoint(x, y); if (!el) return null;
    const lab = el.closest('label'); let t = el.closest(ANY);
    if (!t && lab && (lab.control || lab.querySelector('input,select,textarea'))) t = lab;
    const looks = !!t || CS(el).cursor === 'pointer'; t = t || el;
    const off = !!t.closest('[disabled],[aria-disabled=true],[inert]');
    const inp = t.matches('input,select,textarea') ? t : null;
    const already = t === document.activeElement && !!inp || ['aria-selected', 'aria-current', 'aria-checked', 'aria-pressed'].some((a) => { const v = t.getAttribute(a); return v && v !== 'false'; }) || /(^|\s)(is-(on|active|picked|sel|selected|cur|now)|on|active|sel|selected|current)(\s|$)/.test(t.getAttribute('class') || '') || !!(t.control || inp || {}).checked;
    const r = t.getBoundingClientRect();
    return { looks, off, already, el: t, name: name(t), cls: cls(t), tag: t.tagName.toLowerCase(), type: inp ? inp.type : '', frame: el.tagName === 'IFRAME', r: [r.left, r.top, r.width, r.height], file: !!(inp && inp.type === 'file') };
  };
  E.arm = (x, y) => { const a = E.at(x, y); E.armed = now(); E.fx.length = 0; E.tapEl = a && a.el; if (a) delete a.el; return a; };
  /** What has happened since it was armed: the first thing, and how long it took. */
  E.did = () => { const f = E.fx.find((x) => x[0] >= E.armed + 1); return f ? { ms: Math.round(f[0] - E.armed), what: f[1], on: f[2] && f[2].nodeType === 1 ? name(f[2]) : '' } : null; };

  /* ---- what is there to tap ---- */
  const inView = (r) => r.width > 5 && r.height > 5 && r.bottom > 2 && r.top < innerHeight - 2 && r.right > 2 && r.left < innerWidth - 2;
  E.controls = () => {
    const out = [], n = {};
    for (const e of document.querySelectorAll(ANY)) {
      const r = e.getBoundingClientRect(); if (!inView(r)) continue;
      const x = Math.min(innerWidth - 3, Math.max(3, (Math.max(r.left, 0) + Math.min(r.right, innerWidth)) / 2)), y = Math.min(innerHeight - 3, Math.max(3, (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2));
      const h = document.elementFromPoint(x, y); if (!h || !(h === e || e.contains(h) || (h.closest('label') && h.closest('label').contains(e)))) continue;
      if (e.closest('[disabled],[aria-disabled=true],[inert]')) continue;
      const k = e.tagName.toLowerCase() + '|' + name(e) + '|' + cls(e), i = (n[k] = (n[k] || 0) + 1) - 1;
      out.push({ k, i, x: Math.round(x), y: Math.round(y), type: e.matches('input') ? e.type : e.tagName === 'TEXTAREA' ? 'area' : e.tagName === 'SELECT' ? 'select' : '', mode: e.inputMode || '', out: e.tagName === 'A' && e.target === '_blank' });
    }
    return out;
  };
  const sheets = () => [...document.querySelectorAll('.k-sheet-wrap:not(.is-out) .k-sheet, .ui-sheet.is-open, .h-hold-acts')].filter((e) => inView(e.getBoundingClientRect()));
  /** The sheet on top, if one is open: its name, where its handle, its close button and the dark round it are. */
  E.sheet = () => { const s = sheets().sort((a, b) => (+CS(a).zIndex || 0) - (+CS(b).zIndex || 0)).pop(); if (!s) return null; const r = s.getBoundingClientRect(), g = s.querySelector('.ui-sheet-grab, .ui-sheet-head');
    const c = [...s.querySelectorAll('button,[role=button]')].filter((b) => /^(close|cancel|not now|done|no,? thanks?|keep it|ok|got it|skip|later|back)$/i.test(text(b)) && inView(b.getBoundingClientRect()))[0], p = (e) => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; };
    return { name: (s.getAttribute('aria-label') || text(s.querySelector('h1,h2,h3')) || cls(s)).slice(0, 40), id: s.id || '', cls: cls(s), r: [r.left, r.top, r.width, r.height], grab: g && inView(g.getBoundingClientRect()) ? p(g) : null, close: c ? p(c) : null, closeName: c ? text(c) : '', dark: r.top > 60 ? [innerWidth / 2, r.top / 2] : null }; };
  /** The layer on top, for the laws of layout: what lies under an open sheet is not looked at. */
  E.layer = () => sheets().sort((a, b) => (+CS(a).zIndex || 0) - (+CS(b).zIndex || 0)).pop() || null;
  const stable = (s) => s.replace(/\d+/g, '#').slice(0, 28);
  /** The name of the screen, the same on every visit. */
  E.where = () => {
    let s, t = '';
    if (TOP) { const r = location.hash.replace(/^#\/?/, '').split('?')[0].split('/'); s = { '': 'library', t: 'app' }[r[0]] || r[0]; if (r[0] === 'page') s += ' ' + (r[1] || '');
      if (s === 'library' && !document.querySelector('.h-lib2')) s = document.querySelector('.h-v2') ? 'start' : 'first';
      const h = document.querySelector('.jn-ask, .fl-board, .kp, .pv-h, .mk-h, .scr h1, .scr h2'); if (s !== 'app' && h) t = h.matches('.fl-board,.kp') ? 'the wait' : stable(text(h)); if (document.querySelector('.ap-reveal')) t = 'the reveal'; }
    else { const v = [...document.querySelectorAll('.ui-screen')].filter((e) => !e.hidden && inView(e.getBoundingClientRect())).pop() || document.body, h = v && [...v.querySelectorAll('h1,h2,.ui-largetitle,.ui-title')].find((e) => inView(e.getBoundingClientRect())); s = ''; t = h ? stable(text(h)) : v && v.id || ''; }
    const sh = E.sheet(); return (s + (s && t ? ': ' : '') + t + (sh ? ' + sheet "' + stable(sh.name) + '"' : '')).trim();
  };
  const words = () => { let s = '', n = 0; const w = document.createTreeWalker(document.body || document, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode()) && n < 400) { const p = x.parentElement; if (!x.nodeValue.trim() || !p || /^(SCRIPT|STYLE)$/.test(p.tagName)) continue; const r = p.getBoundingClientRect(); if (!inView(r)) continue; n++; s += x.nodeValue.trim() + '|'; } return s; };
  /** Everything a person could tell apart: used to see that nothing at all is changing. */
  E.look = () => { const f = [...document.querySelectorAll('input,textarea,select')].map((e) => e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value).join(); return location.hash + '#' + words() + '#' + f + '#' + [...document.querySelectorAll('*')].filter((e) => e.scrollTop > 0).map((e) => Math.round(e.scrollTop)).join() + '#' + (E.sheet() || {}).name + '#' + document.querySelectorAll('[class*=is-],[aria-selected=true],[aria-checked=true]').length; };
  /** How much there is to see: words, and pictures of any kind. */
  E.sees = () => { const pics = [...document.querySelectorAll('svg,img,canvas,iframe,video')].filter((e) => { const r = e.getBoundingClientRect(); if (!inView(r)) return false; for (let a = e; a && a.nodeType === 1; a = a.parentElement) if (+CS(a).opacity < 0.05 || CS(a).visibility === 'hidden') return false; return true; }).length; return { words: words().length, pics }; };
  E.busy = () => !!document.documentElement.dataset.vt || document.getAnimations().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().endTime !== Infinity);

  /** All that is asked after every step, in one go: each question by itself waits for the page to be drawn. */
  let ids = 0;
  E.all = (a, more) => {
    const o = { now: now(), where: E.where(), sees: E.sees(), busy: E.busy(), sheet: E.sheet(), look: E.look(), jumps: E.jumps.splice(0), rolls: E.rolls.splice(0), controls: more ? E.controls() : null }; if (TOP) o.work = E.work(a, o.now); else { o.work = E.work(E.asked || 0, o.now); E.asked = o.now; }
    if (!TOP) return o;
    o.frames = E.frames(a, o.now); o.hash = location.hash; o.half = o.hash.startsWith('#/t/') && !!document.querySelector('.ap-frame:not(.is-loaded)');
    const f = [...document.querySelectorAll('.ap-frame.is-loaded')].pop(); if (f) { const r = f.getBoundingClientRect(); if (r.width > 40) o.app = { id: f.__bot || (f.__bot = ++ids), x: r.left, y: r.top }; }
    return o;
  };

  /* ---- what moves without being touched ---- */
  let seen = [], fresh = 0, hist = [];
  const gather = () => { seen = []; for (const e of document.querySelectorAll('button,h1,h2,h3,p,li,input,textarea,a,.ui-row,.ui-card,[role]')) { if (seen.length >= 70) break; const r = e.getBoundingClientRect(); if (inView(r) && r.width < innerWidth * 1.2) seen.push(e); } hist = []; };
  const rolls = new Map();
  every(() => {
    const t = now(); if (!document.body || document.hidden) { hist = []; return; }
    if (t - fresh > 1500) { fresh = t; gather(); }
    const p = seen.map((e) => { if (!e.isConnected) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top] : null; });
    hist.push([t, p]); if (hist.length > 5) hist.shift();
    // Still, still, somewhere else, still, still: it went in one go, so it is not an animation.
    if (hist.length === 5 && t - E.touched > 1300 && t - E.scrolled > 1100 && t - E.turned > 1600 && t - E.slept > 1600 && hist[4][0] - hist[0][0] < 900) {
      const [a, b, c, d, e] = hist.map((h) => h[1]), far = (u, v) => (u && v ? Math.max(Math.abs(u[0] - v[0]), Math.abs(u[1] - v[1])) : -1), went = [];
      for (let i = 0; i < seen.length; i++) if (far(a[i], b[i]) >= 0 && far(a[i], b[i]) < 0.6 && far(b[i], c[i]) >= 12 && far(c[i], d[i]) < 0.6 && far(c[i], d[i]) >= 0 && far(d[i], e[i]) < 0.6 && far(d[i], e[i]) >= 0) went.push([name(seen[i]), Math.round(c[i][0] - b[i][0]), Math.round(c[i][1] - b[i][1])]);
      if (went.length && !(E.jumps.length && t - E.jumps[E.jumps.length - 1].t < 700)) E.jumps.push({ t, n: went.length, went: went.slice(0, 4) });
    }
  }, 100);
  // A page that scrolls up or down with no finger on it, long after the last one.
  document.addEventListener('scroll', (e) => { const el = e.target === document ? document.scrollingElement : e.target, t = now(), was = rolls.get(el) || 0; rolls.set(el, el.scrollTop); if ( t - E.touched > 1800 && t - E.turned > 1600 && t - E.slept > 1600 && Math.abs(el.scrollTop - was) > 24) E.rolls.push({ t, by: Math.round(el.scrollTop - was), on: name(el).slice(0, 24) }); }, true);

  /* ---- a finger, in the iPhone's engine, where nothing can put a real one on the glass and drag it ---- */
  const cap = Element.prototype.setPointerCapture, rel = Element.prototype.releasePointerCapture, has = Element.prototype.hasPointerCapture; let held = null;
  Element.prototype.setPointerCapture = function (id) { if (id === 77) { held = this; return; } return cap.call(this, id); };
  Element.prototype.releasePointerCapture = function (id) { if (id === 77) { if (held) { const h = held; held = null; h.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 77, bubbles: true })); } return; } return rel.call(this, id); };
  Element.prototype.hasPointerCapture = function (id) { return id === 77 ? held === this : has.call(this, id); };
  const scroller = (el, up) => { for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const s = CS(a); const v = up ? s.overflowY : s.overflowX; if ((/auto|scroll/.test(v) || (a === document.scrollingElement && v !== 'hidden')) && (up ? a.scrollHeight > a.clientHeight + 1 : a.scrollWidth > a.clientWidth + 1)) return a; } return null; };
  const may = (el, up) => { for (let a = el; a && a.nodeType === 1; a = a.parentElement) { const s = CS(a), t = s.touchAction; if (t === 'none' || (up && /pan-x/.test(t) && !/pan-y/.test(t)) || (!up && /pan-y/.test(t) && !/pan-x/.test(t))) return false; if (/auto|scroll/.test(up ? s.overflowY : s.overflowX)) break; } return true; };
  E.room = (x, y) => { const el = document.elementFromPoint(x, y), s = el && scroller(el, true); return s ? { top: s.scrollTop, more: s.scrollHeight - s.clientHeight - s.scrollTop, may: may(el, true), on: name(s).slice(0, 24) } : null; };
  E.mark = (x, y) => { const el = document.elementFromPoint(x, y); E.marked = el && scroller(el, true); return E.room(x, y); };
  E.marks = () => (E.marked ? E.marked.scrollTop : null);
  /** pts: [[x, y]...]; ms: how long the finger is down; hold: how long it rests before it moves. */
  E.finger = (pts, ms, hold = 0) => new Promise((done) => {
    const el = document.elementFromPoint(...pts[0]) || document.body; let was = pts[0], rolling = null, dead = false, v = 0, dir = null;
    const send = (kind, [x, y], can = true) => { const p = [{ identifier: 7, target: el, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, force: 1, radiusX: 9, radiusY: 9 }], e = new Event(kind, { bubbles: true, cancelable: can, composed: true }), up = kind === 'touchend' || kind === 'touchcancel';
      for (const [k, w] of [['touches', up ? [] : p], ['targetTouches', up ? [] : p], ['changedTouches', p]]) Object.defineProperty(e, k, { value: w }); el.dispatchEvent(e); return e.defaultPrevented; };
    const point = (kind, [x, y]) => { const to = held && held.isConnected ? held : el; to.dispatchEvent(new PointerEvent(kind, { pointerId: 77, pointerType: 'touch', isPrimary: true, bubbles: kind !== 'pointerleave', cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, button: kind === 'pointermove' ? -1 : 0, buttons: /up|cancel/.test(kind) ? 0 : 1, width: 18, height: 18 })); };
    point('pointerdown', pts[0]); send('touchstart', pts[0]);
    const t0 = now() + hold;
    const step = () => {
      const f = Math.min(1, Math.max(0, (now() - t0) / ms)), at = f * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(at)), a = pts[i], b = pts[i + 1] || a, p = [a[0] + (b[0] - a[0]) * (at - i), a[1] + (b[1] - a[1]) * (at - i)];
      if (f > 0 || hold) { if (!rolling && f > 0) point('pointermove', p);
        const stop = f > 0 && send('touchmove', p, !rolling), dx = p[0] - pts[0][0], dy = p[1] - pts[0][1];
        if (stop && !rolling) dead = true;
        if (!rolling && !dead && Math.hypot(dx, dy) > 9) { const up = Math.abs(dy) > Math.abs(dx), s = scroller(el, up); if (s && may(el, up)) { rolling = s; dir = up; if (held) held = null; el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 77, pointerType: 'touch', bubbles: true })); } }
        if (rolling) { const d = dir ? was[1] - p[1] : was[0] - p[0]; v = d; if (dir) rolling.scrollTop += d; else rolling.scrollLeft += d; }
        was = p; }
      if (f < 1) return raf(step);
      send('touchend', p); if (!rolling) point('pointerup', p); if (held) { const h = held; held = null; h.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 77, bubbles: true })); }
      if (rolling) { const s = rolling; let k = Math.max(-40, Math.min(40, v)); const fling = () => { k *= 0.93; if (Math.abs(k) < 0.8) return done({ rolled: true, dead }); E.touched = now(); if (dir) s.scrollTop += k; else s.scrollLeft += k; raf(fling); }; raf(fling); } else done({ rolled: false, dead });
    };
    raf(step);
  });

  /* ---- what is kept ---- */
  const count = (v) => (Array.isArray(v) ? v.length + v.reduce((a, x) => a + count(x), 0) : v && typeof v === 'object' ? Object.values(v).reduce((a, x) => a + count(x), 0) : typeof v === 'string' && /^[[{]/.test(v) ? (() => { try { return count(JSON.parse(v)); } catch { return 0; } })() : 0);
  E.kept = async (marks) => {
    const all = {};
    await new Promise((ok) => { const q = indexedDB.open('keyval-store'); q.onerror = ok; q.onupgradeneeded = () => q.result.createObjectStore('keyval'); q.onsuccess = () => { const c = q.result.transaction('keyval').objectStore('keyval').openCursor(); c.onerror = ok; c.onsuccess = () => { const r = c.result; if (!r) { q.result.close(); return ok(); } if (/^(d:|tools$)/.test(String(r.key))) all[r.key] = r.value; r.continue(); }; }; });
    try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem('__files') || '{}'))) { const n = decodeURIComponent(k).replace(/\.json$/, ''); if (/^(d:|tools$)/.test(n)) all[n] = JSON.parse(v); } } catch {}
    const out = { tools: (all.tools || []).map((t) => t.id), d: {}, marks: [] }, whole = {};
    for (const [k, v] of Object.entries(all)) if (k !== 'tools') { whole[k] = JSON.stringify(v); out.d[k.slice(2)] = { n: count(v), len: whole[k].length }; }
    for (const m of marks) for (const [k, s] of Object.entries(whole)) if (s.toLowerCase().includes(m.toLowerCase())) { out.marks.push([m, k.slice(2)]); break; }
    return out;
  };
})();
