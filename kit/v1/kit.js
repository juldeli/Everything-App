/* Everything kit, version 1: the moves that go with kit.css. A full palette from one seed colour, one family of
   line icons, screens that slide and swipe back, sheets that pull down, messages with Undo, rows that swipe to
   delete, a flash card that flips and swipes, rings and rolling numbers, and saving that works anywhere.
   An app uses it through window.UI. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  // Drawings keep still in automated tests, so every check measures a steady page (life in the drawing, kit.css).
  try { if (navigator.webdriver) root.classList.add('ui-still'); } catch (e) { /* keep moving */ }

  /* ---------------- parts that can be switched on and off (0.49) ----------------
     A hand-made app lists its optional parts in <script type="application/json" id="ui-features"> as
     [{ id, label, say, icon, hide }], hide being the CSS selectors of everything that belongs to that part. The phone
     switches parts off with <html data-off="id id">: their places are hidden before anything is drawn, and the app's
     own script asks UI.on(id). Someone who asked for "a flashcards app" starts with the plain one and picks what goes
     in; someone who named Quizlet gets everything (Julian, 16 December). */
  var FEATS = [], OFF = {};
  try { var fx = doc.getElementById('ui-features'); FEATS = fx ? JSON.parse(fx.textContent || '[]') : []; if (!Array.isArray(FEATS)) FEATS = []; } catch (e) { FEATS = []; }
  String(root.getAttribute('data-off') || '').split(/\s+/).forEach(function (id) { if (id) OFF[id] = true; });
  (function () {
    var css = '';
    FEATS.forEach(function (f) { if (!f || !OFF[f.id]) return; var sel = '[data-f~="' + String(f.id).replace(/[^a-z0-9_-]/gi, '') + '"]' + (f.hide ? ', ' + String(f.hide) : ''); css += sel + ' { display: none !important; }\n'; });
    if (!css) return;
    var st = doc.createElement('style'); st.id = 'ui-off'; st.textContent = css;
    (doc.head || root).appendChild(st);
  })();
  function featOn(id) { return !OFF[id]; }
  // A tab bar left with one tab (the others switched off) is no tab bar: it goes, and its page takes the room back.
  function tabFit() {
    if (!FEATS.length) return;
    var bars = doc.querySelectorAll('.ui-tabbar');
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i], tabs = b.querySelectorAll('.ui-tab'), n = 0;
      for (var j = 0; j < tabs.length; j++) if (getComputedStyle(tabs[j]).display !== 'none') n++;
      var scr = b.closest('.ui-screen'), lone = n <= 1;
      b.classList.toggle('ui-tabbar-lone', lone);
      if (scr) scr.classList.toggle('no-tabs', lone);
    }
  }

  /* ---------------- colour: OKLCH from a seed ---------------- */
  function toLin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function toSrgb(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
  function hexRgb(h) {
    h = String(h || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) h = '3a5bdc';
    return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; });
  }
  function rgbHex(rgb) { return '#' + rgb.map(function (c) { return ('0' + Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16)).slice(-2); }).join(''); }
  function toOklch(hex) {
    var c = hexRgb(hex).map(toLin), r = c[0], g = c[1], b = c[2];
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    return [L, Math.sqrt(A * A + B * B), Math.atan2(B, A)];
  }
  function lchRgb(L, C, H) {
    var a = C * Math.cos(H), b = C * Math.sin(H);
    var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
    var m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
    var s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  }
  function lch(L, C, H) {
    // keep the hue and lightness, give up chroma until the colour fits on a screen
    var lo = 0, hi = C, rgb = lchRgb(L, C, H);
    var fits = function (x) { return x.every(function (v) { return v >= -0.0005 && v <= 1.0005; }); };
    if (!fits(rgb)) { for (var i = 0; i < 18; i++) { var mid = (lo + hi) / 2; if (fits(lchRgb(L, mid, H))) lo = mid; else hi = mid; } rgb = lchRgb(L, lo, H); }
    return rgbHex(rgb.map(toSrgb));
  }
  function lum(hex) { var c = hexRgb(hex).map(toLin); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function palette(seed, dark) {
    var o = toOklch(seed), L0 = o[0], C0 = o[1], H = o[2];
    var t = function (k, max) { return Math.min(C0 * k, max); };
    var p = {};
    if (!dark) {
      p.bg = lch(0.972, t(0.1, 0.011), H); p.surface = '#ffffff'; p.surface2 = '#ffffff';
      p.fill = lch(0.942, t(0.12, 0.013), H); p.fill2 = lch(0.9, t(0.12, 0.015), H); p.line = lch(0.892, t(0.1, 0.012), H);
      p.ink = lch(0.2, t(0.12, 0.022), H); p.ink2 = lch(0.44, t(0.1, 0.02), H); p.ink3 = lch(0.5, t(0.08, 0.016), H);
      var aL = Math.min(L0, 0.72), acc = lch(aL, C0, H);
      while (contrast(acc, '#ffffff') < 4.6 && aL > 0.25) { aL -= 0.015; acc = lch(aL, C0, H); }
      p.accent = acc; p.accentSoft = lch(0.945, t(0.32, 0.05), H);
      p.good = lch(0.56, 0.15, 2.6); p.goodSoft = lch(0.955, 0.04, 2.6);
      p.warn = lch(0.63, 0.15, 1.05); p.warnSoft = lch(0.955, 0.045, 1.15);
      p.bad = lch(0.56, 0.19, 0.47); p.badSoft = lch(0.955, 0.035, 0.47);
    } else {
      p.bg = lch(0.155, t(0.12, 0.014), H); p.surface = lch(0.215, t(0.12, 0.016), H); p.surface2 = lch(0.24, t(0.12, 0.016), H);
      p.fill = lch(0.275, t(0.12, 0.016), H); p.fill2 = lch(0.34, t(0.12, 0.018), H); p.line = lch(0.315, t(0.1, 0.014), H);
      p.ink = lch(0.97, 0.004, H); p.ink2 = lch(0.76, t(0.08, 0.014), H); p.ink3 = lch(0.64, t(0.08, 0.012), H);
      var dL = Math.max(L0, 0.55), dacc = lch(dL, C0, H);
      while (contrast(dacc, p.bg) < 4.6 && dL < 0.93) { dL += 0.015; dacc = lch(dL, C0, H); }
      p.accent = dacc; p.accentSoft = lch(0.3, t(0.45, 0.07), H);
      p.good = lch(0.74, 0.15, 2.6); p.goodSoft = lch(0.3, 0.06, 2.6);
      p.warn = lch(0.78, 0.14, 1.1); p.warnSoft = lch(0.31, 0.06, 1.1);
      p.bad = lch(0.7, 0.17, 0.47); p.badSoft = lch(0.3, 0.07, 0.47);
    }
    p.accentInk = contrast(p.accent, '#ffffff') >= 4.5 ? '#ffffff' : lch(0.18, t(0.2, 0.03), H);
    return p;
  }
  var VARS = { bg: 'bg', surface: 'surface', surface2: 'surface2', fill: 'fill', fill2: 'fill2', line: 'line', ink: 'ink', ink2: 'ink2', ink3: 'ink3', accent: 'accent', accentInk: 'accent-ink', accentSoft: 'accent-soft', good: 'good', goodSoft: 'good-soft', warn: 'warn', warnSoft: 'warn-soft', bad: 'bad', badSoft: 'bad-soft' };
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var mc = window.matchMedia ? window.matchMedia('(prefers-contrast: more)') : null; // the phone's Increase Contrast setting
  function theme() {
    var mood = root.getAttribute('data-mood') || 'auto';
    var dark = mood === 'dark' || (mood === 'auto' && !!(mq && mq.matches));
    if (dark) root.setAttribute('data-dark', ''); else root.removeAttribute('data-dark');
    var p = palette(root.getAttribute('data-seed') || '#3a5bdc', dark);
    for (var k in VARS) root.style.setProperty('--' + VARS[k], p[k]);
    // a look that copies a known app's own colours pins them exactly: data-pin="ink:#282e3e;bg:#f6f7fb" (data-pin-dark for dark)
    String(root.getAttribute(dark ? 'data-pin-dark' : 'data-pin') || '').split(';').forEach(function (kv) {
      var m = kv.match(/^\s*([a-z0-9-]+)\s*:\s*(#[0-9a-f]{3,8})\s*$/i);
      if (m) { root.style.setProperty('--' + m[1], m[2]); if (m[1] === 'bg') p.bg = m[2]; else if (VARS[m[1]] === m[1] || m[1] === 'ink2' || m[1] === 'ink3' || m[1] === 'surface' || m[1] === 'ink') p[m[1]] = m[2]; }
    });
    // The law of contrast holds for pinned colours too: quiet text (ink2, ink3) is moved towards the ink until it reads at
    // 4.6 to 1 on the page and on cards (Apple's and the web's 4.5), or 7 to 1 for someone who asked their phone for more.
    var least = mc && mc.matches ? 7 : 4.6;
    ['ink2', 'ink3'].forEach(function (k) {
      var c = root.style.getPropertyValue('--' + k).trim(), ink = (root.style.getPropertyValue('--ink').trim() || p.ink);
      if (!/^#[0-9a-f]{6}$/i.test(c) || !/^#[0-9a-f]{6}$/i.test(ink)) return;
      var bgs = [p.bg, root.style.getPropertyValue('--surface').trim() || p.surface].filter(function (x) { return /^#[0-9a-f]{6}$/i.test(x || ''); });
      var worst = function (x) { return Math.min.apply(null, bgs.map(function (b) { return contrast(x, b); })); };
      var a = hexRgb(c), b = hexRgb(ink), t = 0, x = c;
      while (worst(x) < least && t < 1) { t += 0.05; x = rgbHex([0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * t; })); }
      if (x !== c) root.style.setProperty('--' + k, x);
    });
    if (least > 5) root.style.setProperty('--line', 'color-mix(in srgb, var(--ink) 40%, var(--bg))');
    // the band's shade goes away from the words on it, so they read at its darkest and at its lightest ("raised" in kit.css)
    root.style.setProperty('--band-deep', contrast(root.style.getPropertyValue('--accent-ink').trim() || '#ffffff', '#000000') > 10 ? '#000000' : '#ffffff');
    // and words on the accent (a chosen chip, the main button) read at 4.5 to 1: a pinned accent too pale for its words is
    // deepened (or, under dark words, lightened) just enough
    (function () {
      var ac = root.style.getPropertyValue('--accent').trim() || p.accent, ai = root.style.getPropertyValue('--accent-ink').trim() || p.accentInk;
      if (!/^#[0-9a-f]{6}$/i.test(ac || '') || !/^#[0-9a-f]{6}$/i.test(ai || '') || contrast(ac, ai) >= 4.5) return;
      var a = hexRgb(ac), to = contrast(ai, '#000000') > contrast(ai, '#ffffff') ? [0, 0, 0] : [1, 1, 1], x = ac, t = 0;
      while (contrast(x, ai) < 4.6 && t < 0.6) { t += 0.03; x = rgbHex([0, 1, 2].map(function (i) { return a[i] + (to[i] - a[i]) * t; })); }
      root.style.setProperty('--accent', x);
    })();
    // The accent as words on its own tint (a quiet button): as it is where it reads at 4.5 to 1, else moved towards the ink until it does
    // (24 December 2026: a pale green one read at 4.2, a dark pink one at 3.4).
    (function () {
      var g = function (n, d) { return root.style.getPropertyValue(n).trim() || d; }, a = g('--accent', p.accent), s = g('--accent-soft', p.accentSoft), k = g('--ink', p.ink), t = 0, x = a;
      if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(s) || !/^#[0-9a-f]{6}$/i.test(k)) return root.style.removeProperty('--accent-read');
      var c = hexRgb(a), i = hexRgb(k);
      while (contrast(x, s) < 4.6 && t < 1) { t += 0.05; x = rgbHex([0, 1, 2].map(function (n) { return c[n] + (i[n] - c[n]) * t; })); }
      root.style.setProperty('--accent-read', x);
    })();
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', p.bg);
    return p;
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', theme);
  if (mc && mc.addEventListener) mc.addEventListener('change', theme);

  /* ---------------- icons: one family, 24 grid, 1.8 line ---------------- */
  var ICONS = {
    settings: '<path d="M9.9 4.6 10.1 2.0 13.9 2.0 14.1 4.6 15.8 5.3 17.8 3.6 20.4 6.2 18.7 8.2 19.4 9.9 22.0 10.1 22.0 13.9 19.4 14.1 18.7 15.8 20.4 17.8 17.8 20.4 15.8 18.7 14.1 19.4 13.9 22.0 10.1 22.0 9.9 19.4 8.2 18.7 6.2 20.4 3.6 17.8 5.3 15.8 4.6 14.1 2.0 13.9 2.0 10.1 4.6 9.9 5.3 8.2 3.6 6.2 6.2 3.6 8.2 5.3Z"/><circle cx="12" cy="12" r="3.2"/>',
    add: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    forward: '<path d="M9 5l7 7-7 7"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    home: '<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6.5H9V21H4.5a1 1 0 0 1-1-1z"/>',
    calendar: '<path d="M6 5h12a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 18 21H6a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 6 5zM3.5 10h17M8 3v4M16 3v4"/>',
    chart: '<path d="M5 20v-7M10 20V5M15 20v-9M20 20V8"/>',
    done: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    delete: '<path d="M4 7h16M10 3.5h4M6.5 7l1 13a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-13M10 11v6M14 11v6"/>',
    edit: '<path d="M14.5 4.5l5 5L9 20H4v-5zM12.5 6.5l5 5"/>',
    search: '<path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5 20 20"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
    profile: '<path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4.5 20.5c1.2-3.6 4.1-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
    share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    star: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/>',
    starfill: '<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z" fill="currentColor"/>',
    speaker: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    shuffle: '<path d="M3.5 7H7c4 0 6 10 10 10h3.5M17.5 14l3 3-3 3M3.5 17H7c1.6 0 2.8-1.6 3.8-3.6M13.2 9.6C14.2 8.1 15.4 7 17 7h3.5M17.5 4l3 3-3 3"/>',
    undo: '<path d="M9 14 4.5 9.5 9 5M5 9.5h9.5a5 5 0 0 1 0 10H11"/>',
    cards: '<path d="M7.5 6.5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2zM4.5 16V5.5a2 2 0 0 1 2-2H15"/>',
    learn: '<path d="M12 4.5 2.5 9 12 13.5 21.5 9zM6.5 11v4.5c1.6 1.6 3.4 2.5 5.5 2.5s3.9-.9 5.5-2.5V11M21.5 9v5"/>',
    test: '<path d="M8 4.5h8M9 3h6v3H9zM6.5 4.5H5.5a1.5 1.5 0 0 0-1.5 1.5v13.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5h-1M8 12.5l2.5 2.5 5-5"/>',
    match: '<path d="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z"/>',
    flame: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-3.5-2.3-5.6-3.6-8.4-.4 1.9-1.4 3.2-2.7 3.9.2-2.7-.9-5.2-3.4-7C9.2 6.9 5.5 9.4 5.5 14.5A6.5 6.5 0 0 0 12 21zM12 21c-1.7 0-3-1.3-3-3 0-1.9 1.6-3 3-4.8 1.4 1.8 3 2.9 3 4.8 0 1.7-1.3 3-3 3z"/>',
    import: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 15.5v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-2.5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    timer: '<path d="M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM12 9.5V13.5l2.5 1.5M9.5 2.5h5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />',
    book: '<path d="M4.5 5.5a2 2 0 0 1 2-2H19.5v15H6.5a2 2 0 0 0-2 2zM4.5 20.5a2 2 0 0 0 2 2h13v-4"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5c4-2 7 2 13 .3v8.7c-6 1.7-9-2.3-13-.3"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4.5v5M8 14.5v5"/>',
    copy: '<path d="M9 9h10.5v11.5H9zM15 9V4.5H4.5V15H9"/>',
    clock: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2"/>',
    drop: '<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z"/>',
    leaf: '<path d="M5.5 18.5C5 10.5 10 5 19.5 4.5c.5 9.5-5 14.5-13 14.5zM5.5 18.5 13 11"/>',
    moon: '<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>',
    sun: '<path d="M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.5 2.3C19.5 15.4 12 20 12 20z"/>',
    walk: '<path d="M13.5 5.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zM10 21l2.5-6 2.5 2.5V21M8 12.5 10.5 8l3.5 1 2 3 2.5 1M10.5 8 9 14.5"/>',
    nosmoke: '<path d="M3.5 14.5h11v4h-11zM18 14.5v4M20.5 14.5v4M18.5 11.5c0-2-1.5-2.5-1.5-4.5S18.5 4.5 18.5 4.5M4 4l16 16"/>',
    glass: '<path d="M7 3.5h10l-1 8a4 4 0 0 1-8 0zM12 15.5v5M8.5 20.5h7"/>',
    phone: '<path d="M8 2.5h8A1.5 1.5 0 0 1 17.5 4v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5zM11 18.5h2"/>',
    target: '<path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01"/>',
    bed: '<path d="M3 18.5V6M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7v5.5M7 11.5a1.75 1.75 0 1 0 0-.01"/>',
    pill: '<path d="M10.2 20.3a5.2 5.2 0 0 1-7.4-7.4l6.1-6.1a5.2 5.2 0 0 1 7.4 7.4zM5.8 9.8l8.4 8.4"/>',
    pen: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17zM13.5 8.5l2 2"/>',
    camera: '<path d="M4.5 8h3l1.5-2.5h6L16.5 8h3A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-9A1.5 1.5 0 0 1 4.5 8zM12 16.75a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5z"/>',
    barcode: '<path d="M4 6v12M7 6v12M9.5 6v9M12.5 6v12M15 6v9M17.5 6v12M20 6v12"/>',
    scan: '<path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5M7.5 12h9"/>',
    mic: '<path d="M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11.5a6 6 0 0 0 12 0M12 17.5v3"/>',
    scale: '<path d="M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5zM8 10a4 4 0 0 1 8 0zM12 10l1.6-2.2"/>',
    fork: '<path d="M7 3v6a2 2 0 0 0 4 0V3M9 9v12M17 21V3c-2 1.5-3 4-3 7v3h3"/>',
    minus: '<path d="M5 12h14"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H12l-1 8 8.5-11H12z"/>',
    chat: '<path d="M4.5 5h15A1.5 1.5 0 0 1 21 6.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17h-1A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5zM7.5 9.5h9M7.5 13h6"/>',
    barbell: '<path d="M2.5 12h19M5.5 8.5v7M8 6.5v11M16 6.5v11M18.5 8.5v7"/>',
    kettlebell: '<path d="M9 10.3V8.2a3 3 0 0 1 6 0v2.1M12 21a5.8 5.8 0 1 0 0-11.6A5.8 5.8 0 0 0 12 21z"/>',
    machine: '<path d="M7 9.5h10a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-9.5a1 1 0 0 1 1-1zM6 13.3h12M6 17.1h12M12 9.5v-7"/>',
    pulley: '<path d="M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 7.5v9M8 16.5h8v2.2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/>',
    person: '<path d="M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 9v6M6.5 10.5h11M12 15l-3 6M12 15l3 6"/>',
    trophy: '<path d="M7.5 3.5h9V9a4.5 4.5 0 0 1-9 0zM7.5 5.5h-3V7a3 3 0 0 0 3 3M16.5 5.5h3V7a3 3 0 0 1-3 3M12 13.5V17M9.5 17h5v3.5h-5zM8 20.5h8"/>',
    medal: '<path d="M8 2.5l3 6.5M16 2.5l-3 6.5M12 21.5a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 13l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>',
    repeat: '<path d="M17 2.5l3 3-3 3M20 5.5H8a4 4 0 0 0-4 4V11M7 21.5l-3-3 3-3M4 18.5h12a4 4 0 0 0 4-4V13"/>',
    pause: '<path d="M8.5 5v14M15.5 5v14"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 3.5V8H8M12 7.5V12l3 2"/>',
    people: '<path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.5 19.5c.8-3 2.9-4.8 5.5-4.8s4.7 1.8 5.5 4.8M16 10.6a2.6 2.6 0 1 0-.6-5.1M17.4 14.7c1.6.6 2.7 2.1 3.1 4.3"/>',
    game: '<path d="M7.6 7.5h8.8a4.6 4.6 0 0 1 4.4 5.9l-1 3.3a2.2 2.2 0 0 1-3.8.8L14.6 16H9.4L8 17.5a2.2 2.2 0 0 1-3.8-.8l-1-3.3a4.6 4.6 0 0 1 4.4-5.9zM8.2 10.5v3.2M6.6 12.1h3.2M15.6 11.2h.01M17.4 13h.01"/>',
    tv: '<path d="M4.5 7h15A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-9A1.5 1.5 0 0 1 4.5 7zM8.5 3l3.5 4 3.5-4"/>',
    music: '<path d="M9 18V5.6l11-2.1V16M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM9 9.6l11-2.1"/>',
    briefcase: '<path d="M4.5 7.5h15A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V9a1.5 1.5 0 0 1 1.5-1.5zM8.5 7.5V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5v2M3 12.5h18"/>',
    cloud: '<path d="M7 18.5a4 4 0 0 1-.6-8 5.6 5.6 0 0 1 10.7-1.4A4.3 4.3 0 0 1 17 18.5z"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.6 4.6 12 7l2.4-2.4M9.6 19.4 12 17l2.4 2.4"/>',
    cup: '<path d="M5 9.5h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.6.8-.6 1.7 0 2.5M11.5 3.5c-.6.8-.6 1.7 0 2.5"/>',
    luggage: '<path d="M7 7.5h10a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2zM9.5 7.5V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2.5M9.5 11v5.5M14.5 11v5.5M8 20v1.5M16 20v1.5"/>',
    cart: '<path d="M3 4h2.2l2.3 11h10.8l2-8H6.3M9 20a1.2 1.2 0 1 0 0-2.4A1.2 1.2 0 0 0 9 20zM17 20a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z"/>',
    umbrella: '<path d="M3 12.5a9 9 0 0 1 18 0zM12 12.5v6a2 2 0 0 1-4 0M12 2.5v1"/>',
    tree: '<path d="M12 21.5V14M12 14c3.6 0 6-2.4 6-5.5S15.3 2.5 12 2.5 6 5 6 8.5 8.4 14 12 14zM9 17.5l3 2 3-2"/>',
    fir: '<path d="M12 2.5l4.5 6h-2l4 5.5h-3l4.5 4.5H4l4.5-4.5h-3l4-5.5h-2zM12 18.5v3"/>',
    wallet: '<path d="M6 7h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM6 7l9.2-2.7a1.5 1.5 0 0 1 1.8 1.4V7M20 11h-3.5a2 2 0 0 0 0 4H20M16.5 13h.01"/>',
    receipt: '<path d="M6.5 3.5h11v17l-1.85-1.2-1.85 1.2-1.85-1.2-1.85 1.2-1.85-1.2-1.75 1.2zM9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
    car: '<path d="M6.5 11l1.3-4a2 2 0 0 1 1.9-1.4h4.6a2 2 0 0 1 1.9 1.4l1.3 4M4.5 11h15a1 1 0 0 1 1 1v4.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V12a1 1 0 0 1 1-1zM6.5 17.5V20M17.5 17.5V20M7 14.2h1.5M15.5 14.2H17"/>',
    gift: '<path d="M4 8.5h16V12H4zM5.5 12v7.5h13V12M12 8.5v11M12 8.5C10.8 6 9.5 4.5 8 4.5a2 2 0 0 0 0 4zM12 8.5c1.2-2.5 2.5-4 4-4a2 2 0 0 1 0 4z"/>',
    shirt: '<path d="M9 4.5 4.5 7l1.6 3.6 2.4-1.1v10h7v-10l2.4 1.1L19.5 7 15 4.5c-.4 1.3-1.6 2.1-3 2.1S9.4 5.8 9 4.5z"/>',
    swap: '<path d="M7.5 4.5 4.5 7.5l3 3M4.5 7.5h13M16.5 13.5l3 3-3 3M19.5 16.5h-13"/>'
  };
  function icon(name, cls) { return '<svg class="ui-i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><use href="#ui-' + name + '"/></svg>'; }
  function sprite() {
    if (doc.getElementById('ui-sprite')) return;
    var s = '<svg id="ui-sprite" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    for (var k in ICONS) s += '<symbol id="ui-' + k + '" viewBox="0 0 24 24">' + ICONS[k] + '</symbol>';
    doc.body.insertAdjacentHTML('afterbegin', s + '</defs></svg>');
  }

  /* ---------------- saving: through the phone when inside Everything, else this browser ---------------- */
  var mem = {};
  var store = {
    get: async function (k) {
      try { if (window.host && host.get) return await host.get(k); } catch (e) { /* fall through */ }
      try { var v = localStorage.getItem('ui:' + k); return v == null ? (k in mem ? mem[k] : null) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : null; }
    },
    set: async function (k, v) {
      mem[k] = v;
      try { if (window.host && host.set) return await host.set(k, v); } catch (e) { /* fall through */ }
      try { localStorage.setItem('ui:' + k, JSON.stringify(v)); } catch (e) { /* memory only */ }
    }
  };

  /* ---------------- screens ---------------- */
  var stack = [];
  function $(id) { return typeof id === 'string' ? doc.getElementById(id) : id; }
  function after(el, ms, fn) {
    var done = false, finish = function () { if (done) return; done = true; el.removeEventListener('transitionend', onEnd); fn(); };
    var onEnd = function (e) { if (e.target === el) finish(); };
    el.addEventListener('transitionend', onEnd); setTimeout(finish, ms + 60);
  }
  function msOf(name) { var v = getComputedStyle(root).getPropertyValue(name).trim(); return parseFloat(v) * (v.endsWith('ms') ? 1 : 1000) || 400; }
  // An app that leaves its first screen showing in its markup, without UI.show at start, still has a screen on top:
  // without it a pushed screen could never go back, and a toast covered the tab bar (an AI app, 17 December 2026).
  function seed() {
    if (stack.length) return;
    var s = doc.querySelector('.ui-app > .ui-screen:not([hidden])') || doc.querySelector('.ui-screen:not([hidden])');
    if (s && s.id) { stack = [s.id]; watchNav(s); }
  }
  function show(id) {
    var was = stack[stack.length - 1];
    stack.forEach(function (s) { var e = $(s); if (e) { e.hidden = true; e.inert = false; e.classList.remove('is-under', 'is-in'); } });
    stack = [id]; var el = $(id); el.hidden = false; el.inert = false; watchNav(el); told();
    // another tab: the new screen fades in rather than snapping (first open and the same tab again stay still)
    if (was && was !== id && el) { el.classList.remove('ui-enter'); void el.offsetWidth; el.classList.add('ui-enter'); clearTimeout(el._enter); el._enter = setTimeout(function () { el.classList.remove('ui-enter'); }, 260); }
    return el;
  }
  // How deep in the app they are, for the phone's own swipe from the edge: it goes home only from the first screen.
  function told() { if (window.host && window.parent !== window) window.parent.postMessage({ __host: 1, op: 'depth', v: stack.length }, '*'); }
  // panes(wrap, i): shows the i-th pane of wrap (its children, or its .ui-pane children), sliding in from the side it was
  // chosen on. A segmented control with data-panes="id" does this by itself and then fires 'change' with {index}.
  function panes(wrap, i) {
    wrap = $(wrap); if (!wrap) return null;
    var list = Array.prototype.filter.call(wrap.children, function (c) { return c.nodeType === 1; });
    if (list.some(function (c) { return c.classList.contains('ui-pane'); })) list = list.filter(function (c) { return c.classList.contains('ui-pane'); });
    if (!list.length) return null;
    i = Math.max(0, Math.min(list.length - 1, i | 0));
    var cur = typeof wrap._pane === 'number' ? wrap._pane : list.findIndex(function (c) { return !c.hidden; });
    list.forEach(function (c, j) { c.classList.add('ui-pane'); c.hidden = j !== i; c.classList.remove('from-r', 'from-l'); });
    var el = list[i];
    if (cur >= 0 && cur !== i) { void el.offsetWidth; el.classList.add(i > cur ? 'from-r' : 'from-l'); }
    wrap._pane = i;
    return el;
  }
  // A tap on a picker of two or three (ui-seg): the kit lights the choice and tells the app ("change", with e.detail.index); with data-panes its pane
  // slides in too. Until 24 December 2026 it did so only with data-panes, though our rules read as if it always did: an app that waited to hear, or
  // looked at which one was lit when it saved, kept the old choice, and 1,500 pounds taken out went in as put in. A picker whose taps the app hears
  // itself is left to the app, which may turn a choice down; that is why it is noted who listens.
  var listen = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type) {
    try { if ((type === 'click' || type === 'pointerup' || type === 'touchend') && this.closest && this.closest('.ui-seg')) this._hears = true; } catch (x) { /* fine */ }
    return listen.apply(this, arguments);
  };
  var segWas = null, hears = function (el) { return !!(el._hears || el.onclick || el.onpointerup || el.ontouchend); };
  doc.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('.ui-seg > button') : null;
    segWas = b ? { b: b, seg: b.parentElement, on: b.parentElement.querySelector(':scope > button.on') } : null;
  }, true);
  doc.addEventListener('click', function () {
    var was = segWas; segWas = null; if (!was) return;
    var b = was.b, seg = was.seg, box = seg.getAttribute('data-panes'), asked = false;
    if (!seg.isConnected || b.parentElement !== seg || b.disabled) return; // the app has drawn it afresh by itself
    if (!box && was.on === b) return;
    var bs = Array.prototype.slice.call(seg.querySelectorAll(':scope > button')), i = bs.indexOf(b);
    var light = function () { bs.forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-selected', j === i ? 'true' : 'false'); }); };
    var old = function () { return seg.isConnected && seg.querySelector(':scope > button.on') === was.on; };
    if (box) { light(); panes(box, i); } else if (old() && !hears(b) && !hears(seg)) light();
    try { seg.dispatchEvent(new CustomEvent('change', { detail: { get index() { asked = true; return i; } } })); } catch (x) { /* old browser */ }
    if (asked && old() && was.on !== b) light();
  });
  // push(id): slide a screen in from the right. push(id, {quiet: true}) puts it in place at once (to open a set and then a mode)
  function push(id, opts) {
    seed();
    var prev = $(stack[stack.length - 1]), el = $(id);
    if (!el || el === prev) return el;
    var quiet = opts && opts.quiet;
    if (quiet) { el.style.transition = 'none'; if (prev) prev.style.transition = 'none'; }
    el.hidden = false; el.classList.add('is-in'); el.style.transform = ''; watchNav(el);
    var sc = el.querySelector('.ui-scroll'); if (sc) sc.scrollTop = 0;
    void el.offsetWidth;
    el.classList.remove('is-in');
    if (prev) { prev.classList.add('is-under'); prev.inert = true; }
    el.inert = false; stack.push(id); told();
    if (quiet) { void el.offsetWidth; el.style.transition = ''; if (prev) prev.style.transition = ''; }
    return el;
  }
  function pop() {
    seed();
    if (stack.length < 2) return;
    var id = stack.pop(), el = $(id), prev = $(stack[stack.length - 1]);
    el.style.transform = ''; prev.style.transform = ''; prev.inert = false; told();
    el.classList.add('is-in'); prev.classList.remove('is-under');
    // hide it once it has slid away, unless it was opened again meanwhile
    after(el, msOf('--t-screen'), function () { if (stack.indexOf(id) < 0) { el.hidden = true; el.classList.remove('is-in'); } });
  }
  function top() { seed(); return stack[stack.length - 1]; }
  function watchNav(el) {
    if (el._watched) return; el._watched = true;
    var sc = el.querySelector('.ui-scroll'), nav = el.querySelector('.ui-nav');
    if (!sc || !nav) return;
    var big = el.querySelector('.ui-largetitle');
    sc.addEventListener('scroll', function () {
      var edge = big ? big.offsetTop + big.offsetHeight - 6 : 4;
      nav.classList.toggle('is-scrolled', sc.scrollTop > edge);
    }, { passive: true });
  }
  // swipe from the left edge to go back, following the finger
  (function () {
    var sx = 0, sy = 0, el = null, prev = null, w = 0, on = false, t0 = 0, lastX = 0;
    doc.addEventListener('touchstart', function (e) {
      if (stack.length < 2 || e.touches.length !== 1 || doc.querySelector('.ui-sheet.is-open')) return;
      var x = e.touches[0].clientX; if (x > 24) return;
      el = $(stack[stack.length - 1]); prev = $(stack[stack.length - 2]); w = el.offsetWidth;
      sx = x; sy = e.touches[0].clientY; lastX = x; t0 = Date.now(); on = false;
    }, { passive: true });
    doc.addEventListener('touchmove', function (e) {
      if (!el) return;
      var dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
      if (!on) { if (Math.abs(dy) > Math.abs(dx) || dx < 6) { if (Math.abs(dy) > 10) el = null; return; } on = true; el.style.transition = prev.style.transition = 'none'; }
      lastX = e.touches[0].clientX; var f = Math.max(0, Math.min(1, dx / w));
      el.style.transform = 'translateX(' + (f * 100) + '%)'; prev.style.transform = 'translateX(' + (-28 + 28 * f) + '%)';
    }, { passive: true });
    var end = function () {
      if (!el) return; var cur = el, pr = prev; el = null;
      if (!on) return;
      cur.style.transition = pr.style.transition = '';
      var dx = lastX - sx, v = dx / Math.max(1, Date.now() - t0);
      if (dx > w * 0.35 || v > 0.6) { requestAnimationFrame(function () { pop(); }); }
      else { cur.style.transform = ''; pr.style.transform = ''; }
    };
    doc.addEventListener('touchend', end); doc.addEventListener('touchcancel', end);
    window.addEventListener('blur', end);
  })();

  /* ---------------- sheets ---------------- */
  var openSheets = [];
  // For VoiceOver and a keyboard: an open sheet is where they are, what is under it cannot be wandered into, and closing it
  // puts them back on the button that opened it (the last one tapped: an iPhone does not focus a button when it is tapped).
  var tapped = null, veiled = null;
  doc.addEventListener('click', function (e) { tapped = e.target && e.target.closest ? e.target.closest('button, a, [role="button"]') : null; }, true);
  function into(el) {
    el.setAttribute('aria-modal', 'true'); if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
    if (!el._from) el._from = tapped;
    if (!el.contains(doc.activeElement)) el.focus({ preventScroll: true });
    var un = $(stack[stack.length - 1]);
    if (!veiled && un && !un.contains(el)) { veiled = un; un.setAttribute('aria-hidden', 'true'); }
  }
  function outOf(el) {
    var from = el._from; el._from = null;
    if (!openSheets.length && veiled) { veiled.removeAttribute('aria-hidden'); veiled = null; }
    if (from && from.isConnected && (!doc.activeElement || doc.activeElement === doc.body)) from.focus({ preventScroll: true });
  }
  function backdrop() {
    var b = doc.querySelector('.ui-backdrop');
    if (!b) { b = doc.createElement('div'); b.className = 'ui-backdrop'; b.hidden = true; doc.body.appendChild(b); b.addEventListener('click', function () { closeSheet(); }); }
    return b;
  }
  function openSheet(id, opts) {
    var el = $(id); if (!el) return;
    // Inside ui-app, which is a layer of its own, a sheet lay under the dark cover and every tap in it only closed it (22 December 2026)
    if (el.closest('.ui-app')) doc.body.appendChild(el);
    var b = backdrop(); b.hidden = false; el.hidden = false; el.style.transform = '';
    // a sheet opened over another sits on top of it, whatever their order in the page
    openSheets = openSheets.filter(function (x) { return x !== el; });
    el.style.zIndex = String(41 + openSheets.length * 2); b.style.zIndex = String(40 + openSheets.length * 2);
    el._onclose = opts && opts.onClose;
    void el.offsetWidth; b.classList.add('is-open'); el.classList.add('is-open');
    openSheets.push(el); dragSheet(el); into(el); bigFit();
    var body = el.querySelector('.ui-sheet-body'); if (body && !(opts && opts.keepScroll)) body.scrollTop = 0;
    // a toast about what happened before the sheet would sit over its buttons: let it go; one just shown moves above the sheet
    if (toastEl && toastEl.classList.contains('is-open')) { if (Date.now() - toastAt > 400) hideToast(); else placeToast(); }
    return el;
  }
  function closeSheet(id) {
    var el = id ? $(id) : openSheets[openSheets.length - 1]; if (!el || !el.classList.contains('is-open')) return;
    openSheets = openSheets.filter(function (x) { return x !== el; });
    el.classList.remove('is-open'); el.style.transform = '';
    var b = backdrop(); if (!openSheets.length) b.classList.remove('is-open'); else b.style.zIndex = String(40 + (openSheets.length - 1) * 2);
    var a = doc.activeElement; if (a && (a === el || el.contains(a))) a.blur();
    outOf(el);
    if (toastEl && toastEl.classList.contains('is-open')) placeToast();
    // hidden once it has slid away, unless it was opened again meanwhile (a sheet closed and opened again quickly vanished)
    after(el, msOf('--t-screen'), function () { if (!openSheets.length) b.hidden = true; if (el.classList.contains('is-open')) return; el.hidden = true; if (el._onclose) { var f = el._onclose; el._onclose = null; f(); } });
  }
  function dragSheet(el) {
    if (el._drag) return; el._drag = true;
    var y0 = 0, dy = 0, t0 = 0, on = false;
    var start = function (e) { if (e.target.closest('button, input, textarea')) return; on = true; y0 = e.clientY; dy = 0; t0 = Date.now(); el.classList.add('is-drag'); try { e.target.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } };
    var move = function (e) { if (!on) return; dy = Math.max(0, e.clientY - y0); el.style.transform = 'translateY(' + dy + 'px)'; };
    var end = function () { if (!on) return; on = false; el.classList.remove('is-drag'); var v = dy / Math.max(1, Date.now() - t0); if (dy > el.offsetHeight * 0.3 || v > 0.7) closeSheet(el); else el.style.transform = ''; };
    el.querySelectorAll('.ui-sheet-grab, .ui-sheet-head').forEach(function (h) {
      h.addEventListener('pointerdown', start); h.addEventListener('pointermove', move);
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); h.addEventListener('lostpointercapture', end);
    });
  }
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

  /* ---------------- the screen stays on while something runs by itself ---------------- */
  // A focus session, a guided run, a meditation: UI.awake(true) while it runs, UI.awake(false) after. In Everything the
  // phone does it (src/lib/seal.ts hands it over); in a plain browser, the browser.
  var WL = null, wlOn = false;
  function awake(on) {
    on = !!on; if (on === wlOn) return; wlOn = on;
    try {
      if (on) navigator.wakeLock.request('screen').then(function (l) { if (wlOn && !WL) WL = l; else l.release(); }, function () { /* not here */ });
      else if (WL) { WL.release(); WL = null; }
    } catch (e) { /* not here */ }
  }

  /* ---------------- toast with Undo ---------------- */
  var toastEl = null, toastTimer = 0, toastAt = 0;
  // Where the toast sits: above a tab bar, above a short open sheet (never over its buttons), and a floating button moves up out of its way.
  function placeToast() {
    if (!toastEl) return;
    seed();
    var on = toastEl.classList.contains('is-open'), sh = openSheets[openSheets.length - 1], onTop = $(stack[stack.length - 1]);
    if (!on) toastEl.style.transition = 'none'; // a hidden toast is moved at once, so it never glides into place as it appears
    toastEl.classList.toggle('up', !!(onTop && onTop.classList.contains('has-tabbar') && !onTop.classList.contains('no-tabs')) && !sh);
    toastEl.classList.toggle('over-float', !!(onTop && onTop.querySelector('.ui-tabbar.float')));
    var top = sh ? window.innerHeight - sh.offsetHeight : 0;
    toastEl.style.bottom = sh && top > 110 ? (window.innerHeight - top + 10) + 'px' : '';
    if (!on) { void toastEl.offsetWidth; toastEl.style.transition = ''; }
    var fab = on && !sh && onTop ? onTop.querySelector('.ui-fab:not(.in-bar)') : null, lift = fab ? toastEl.offsetHeight + 10 : 0;
    doc.querySelectorAll('.ui-fab').forEach(function (f) { f.style.translate = f === fab && lift ? '0 -' + lift + 'px' : ''; });
  }
  function hideToast() {
    if (!toastEl) return;
    clearTimeout(toastTimer); toastEl.classList.remove('is-open');
    doc.querySelectorAll('.ui-fab').forEach(function (f) { f.style.translate = ''; });
  }
  // A toast can be swiped away, down or to either side, instead of waiting for it to go (Julian, 16 December).
  function swipeToast(el) {
    var x0 = 0, y0 = 0, dx = 0, dy = 0, on = false, axis = '';
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button') || !el.classList.contains('is-open')) return;
      on = true; axis = ''; dx = dy = 0; x0 = e.clientX; y0 = e.clientY; clearTimeout(toastTimer);
    });
    el.addEventListener('pointermove', function (e) {
      if (!on) return; var mx = e.clientX - x0, my = e.clientY - y0;
      if (!axis) { if (Math.abs(mx) < 6 && Math.abs(my) < 6) return; axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; el.style.transition = 'none'; try { el.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } }
      dx = axis === 'x' ? mx : 0; dy = axis === 'y' ? (my > 0 ? my : my / 4) : 0;
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; el.style.opacity = String(Math.max(0.2, 1 - Math.abs(dx) / (el.offsetWidth * 1.2) - Math.max(0, dy) / 160));
    });
    var end = function () {
      if (!on) return; on = false; el.style.transition = '';
      if (!axis) { toastTimer = setTimeout(hideToast, 2200); return; }
      var gone = Math.abs(dx) > Math.min(90, el.offsetWidth * 0.3) || dy > 28;
      if (!gone) { el.style.transform = ''; el.style.opacity = ''; toastTimer = setTimeout(hideToast, 2200); return; }
      el.style.transform = axis === 'x' ? 'translate(' + (dx > 0 ? 120 : -120) + '%,0)' : 'translateY(140%)'; el.style.opacity = '0';
      setTimeout(function () { hideToast(); el.style.transition = 'none'; el.style.transform = ''; el.style.opacity = ''; void el.offsetWidth; el.style.transition = ''; }, 260);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  }
  function toast(text, opts) {
    opts = opts || {};
    if (!toastEl) { toastEl = doc.createElement('div'); toastEl.className = 'ui-toast'; toastEl.setAttribute('role', 'status'); doc.body.appendChild(toastEl); swipeToast(toastEl); }
    toastEl.innerHTML = '<span></span>' + (opts.undo ? '<button type="button">Undo</button>' : '');
    toastEl.firstChild.textContent = text;
    var btn = toastEl.querySelector('button');
    if (btn) btn.addEventListener('click', function () { hideToast(); opts.undo(); });
    clearTimeout(toastTimer); toastAt = Date.now();
    placeToast(); void toastEl.offsetWidth; toastEl.classList.add('is-open'); placeToast();
    toastTimer = setTimeout(hideToast, opts.ms || 3800);
  }

  // copy(text, said): puts text on the clipboard and says so only once it is there (five apps said "Copied" whatever happened).
  function copy(text, said) {
    var ok = function () { toast(said || 'Copied'); return true; }, no = function () { toast('Couldn\u2019t copy here'); return false; };
    var old = function () { var a = doc.createElement('textarea'), r = false; a.value = text; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px'; doc.body.appendChild(a); a.select(); try { r = doc.execCommand('copy'); } catch (e) { r = false; } a.remove(); return r ? ok() : no(); };
    try { return navigator.clipboard.writeText(text).then(ok, old); } catch (e) { return Promise.resolve(old()); }
  }

  /* ---------------- rows that swipe left to delete ---------------- */
  function swipeRow(wrap, onDelete) {
    var row = wrap.querySelector('.ui-swipe-row'), act = wrap.querySelector('.ui-swipe-act');
    var x0 = 0, y0 = 0, dx = 0, base = 0, on = false, axis = '';
    var shut = function () { setTimeout(function () { if (!row._open && !on) wrap.classList.remove('is-sw'); }, 320); };
    row.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; on = true; axis = ''; base = row._open ? -96 : 0; });
    row.addEventListener('pointermove', function (e) {
      if (!on) return; var mx = e.clientX - x0, my = e.clientY - y0;
      if (!axis) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; axis = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; if (axis === 'x') { row.style.transition = 'none'; wrap.classList.add('is-sw'); try { row.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } } }
      if (axis !== 'x') return; dx = Math.min(0, base + mx); row.style.transform = 'translateX(' + dx + 'px)';
    });
    var end = function () {
      if (!on) return; on = false; row.style.transition = '';
      if (axis !== 'x') return;
      if (dx < -wrap.offsetWidth * 0.55) { row.style.transform = 'translateX(-100%)'; setTimeout(function () { onDelete(); }, 180); return; }
      row._open = dx < -48; row.style.transform = row._open ? 'translateX(-96px)' : '';
      row._swiped = Date.now(); if (!row._open) shut();
    };
    row.addEventListener('pointerup', end); row.addEventListener('pointercancel', end);
    row.addEventListener('click', function (e) { if (row._swiped && Date.now() - row._swiped < 300) { e.stopPropagation(); e.preventDefault(); } else if (row._open) { e.stopPropagation(); e.preventDefault(); row._open = false; row.style.transform = ''; shut(); } }, true);
    act.addEventListener('click', function () { onDelete(); });
  }

  /* ---------------- a flash card: tap to flip, swipe right for know, left for still learning ---------------- */
  function deck(wrap, opts) {
    var card = wrap.querySelector('.ui-face-card');
    var tints = wrap.querySelectorAll('.tint');
    var x0 = 0, y0 = 0, dx = 0, t0 = 0, id = null, axis = '', busy = false;
    var set = function (x, r, anim) {
      wrap.style.transition = anim ? 'transform 380ms var(--ease-sheet)' : 'none';
      wrap.style.transform = x ? 'translateX(' + x + 'px) rotate(' + r + 'deg)' : '';
      var f = Math.min(1, Math.abs(x) / (wrap.offsetWidth * 0.3));
      tints.forEach(function (t) { var know = t.classList.contains('know'); t.style.opacity = (x > 0) === know && x !== 0 ? f : 0; });
    };
    var reset = function () { id = null; axis = ''; set(0, 0, true); };
    wrap.addEventListener('pointerdown', function (e) {
      if (busy) return; id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = Date.now(); axis = '';
      try { wrap.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    });
    wrap.addEventListener('pointermove', function (e) {
      if (id !== e.pointerId || busy) return;
      var mx = e.clientX - x0, my = e.clientY - y0;
      if (!axis) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; axis = Math.abs(mx) >= Math.abs(my) ? 'x' : 'y'; }
      if (axis !== 'x') return; dx = mx; set(dx, dx / 22, false);
    });
    var up = function (e) {
      if (id === null || (e && e.pointerId !== id)) return; id = null;
      if (!axis) { opts.onTap && opts.onTap(); return; }
      if (axis !== 'x') { reset(); return; }
      var v = dx / Math.max(1, Date.now() - t0), w = wrap.offsetWidth;
      if (Math.abs(dx) > w * 0.28 || Math.abs(v) > 0.65) fly(dx > 0 ? 1 : -1); else reset();
      axis = '';
    };
    var fly = function (dir) {
      busy = true; set(dir * wrap.offsetWidth * 1.5, dir * 18, true);
      setTimeout(function () { wrap.style.transition = 'none'; wrap.style.transform = ''; tints.forEach(function (t) { t.style.opacity = 0; }); busy = false; opts.onSwipe && opts.onSwipe(dir > 0 ? 'know' : 'learn'); }, 300);
    };
    wrap.addEventListener('pointerup', up);
    wrap.addEventListener('pointercancel', function () { id = null; reset(); });
    wrap.addEventListener('lostpointercapture', function () { if (id !== null) { id = null; if (axis === 'x') { axis = ''; reset(); } } });
    window.addEventListener('blur', function () { if (id !== null) { id = null; reset(); } });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && id !== null) { id = null; reset(); } });
    var reset0 = function () { card.style.transition = 'none'; card.classList.remove('is-flipped'); void card.offsetWidth; card.style.transition = ''; };
    return { fly: fly, reset: reset0, flip: function (on) { card.classList.toggle('is-flipped', on == null ? !card.classList.contains('is-flipped') : on); }, flipped: function () { return card.classList.contains('is-flipped'); } };
  }

  /* ---------------- a month: days marked 'on', 'part' or 'miss'; tap a day; never past today ---------------- */
  function ymd(d) { d = d instanceof Date ? d : d ? toDate(d) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  // Days may come as a Date, as 'YYYY-MM-DD' (or 'YYYY-MM') text or as a time in ms: the helpers take any of them
  // (17 December 2026: an AI app passed text where a Date was expected and its calendar threw).
  function toDate(v) {
    if (v instanceof Date) return v;
    if (typeof v === 'number' && isFinite(v)) return new Date(v);
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(String(v || ''));
    return m ? new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1) : new Date();
  }
  function dayKey(v) { return v == null || v === '' ? '' : typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : ymd(toDate(v)); }
  // o: {month: Date, mark(key) -> class names, onTap(key), future: true to show months to come (their days are marked but not
  //     dimmed), tapFuture: true to let days to come be tapped too, sel: a key to ring}
  function calendar(el, o) {
    var mo = toDate(o.month), m = new Date(mo.getFullYear(), mo.getMonth(), 1), now = new Date(), today = ymd(now);
    if (o.sel != null) o.sel = dayKey(o.sel);
    var atNow = !o.future && m.getFullYear() === now.getFullYear() && m.getMonth() === now.getMonth();
    var lead = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), cells = '';
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var key = ymd(new Date(m.getFullYear(), m.getMonth(), d)), st = o.mark ? o.mark(key) : '', fut = key > today, off = !o.onTap || (fut && !o.tapFuture);
      cells += '<button type="button" class="ui-cal-d' + (st ? ' ' + st : '') + (key === today ? ' today' : '') + (fut && !o.future ? ' fut' : '') + (o.sel === key ? ' sel' : '') + '" data-d="' + key + '"' + (off ? ' disabled' : '') + '><span>' + d + '</span></button>';
    }
    el.innerHTML = '<div class="ui-cal-head"><button type="button" class="ui-iconbtn bare" data-cal="-1" aria-label="Previous month">' + icon('back') + '</button><b>' +
      m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button type="button" class="ui-iconbtn bare" data-cal="1" aria-label="Next month"' + (atNow ? ' disabled style="opacity:.3"' : '') + '>' + icon('forward') + '</button></div>' +
      '<div class="ui-cal-grid">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (w) { return '<i>' + w + '</i>'; }).join('') + cells + '</div>';
    el.querySelectorAll('[data-cal]').forEach(function (b) { b.onclick = function () { o.month = new Date(m.getFullYear(), m.getMonth() + Number(b.getAttribute('data-cal')), 1); calendar(el, o); }; });
    el.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { if (o.onTap) o.onTap(b.getAttribute('data-d')); }; });
  }

  /* ---------------- rings and rolling numbers ---------------- */
  function ring(el, frac, size, width, color) {
    size = size || 120; width = width || 10; var r = (size - width) / 2, c = 2 * Math.PI * r;
    var inner = el.querySelector(':scope > div');
    var label = inner ? inner.outerHTML : '';
    el.style.width = el.style.height = size + 'px';
    el.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '"><circle class="track" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + width + '"/><circle class="bar" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + width + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + c + '"' + (color ? ' style="stroke:' + color + '"' : '') + '/></svg>' + label;
    var bar = el.querySelector('.bar');
    requestAnimationFrame(function () { requestAnimationFrame(function () { bar.style.strokeDashoffset = c * (1 - Math.max(0, Math.min(1, frac))); }); });
  }
  function count(el, to, ms, fmt) {
    var show = fmt || function (v) { return Math.round(v); };
    var from = parseFloat(el.getAttribute('data-n')); if (isNaN(from)) from = parseFloat(el.textContent) || 0; to = Number(to) || 0; el.setAttribute('data-n', to);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || from === to) { el.textContent = show(to); return; }
    var t0 = performance.now(), d = ms || 620;
    var step = function (now) { var k = Math.max(0, Math.min(1, (now - t0) / d)) /* a frame may be stamped before t0: 0 to 40 showed -303 (24 December 2026) */, e = 1 - Math.pow(1 - k, 3); el.textContent = show(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------------- the week along the top: seven days, each with a ring of how much of it, today marked ---------------- */
  // o: {sel: 'YYYY-MM-DD', end: 'YYYY-MM-DD' (optional: the seven days ending that day, else Monday to Sunday of sel's week),
  //     frac(key) -> 0..1 or null, color(key, frac) -> css colour, onTap(key), onWeek(-1 | 1), run: from UI.streak, so a missed
  //     day its freeze covered shows a snowflake}. Days still to come cannot be tapped.
  function week(el, o) {
    var sel = dayKey(o.sel) || ymd(), p = (dayKey(o.end) || sel).split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), today = ymd();
    var mon = new Date(d); if (o.end) mon.setDate(d.getDate() - 6); else mon.setDate(d.getDate() - (d.getDay() + 6) % 7);
    var W = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], html = '', r = 17, c = 2 * Math.PI * r;
    for (var i = 0; i < 7; i++) {
      var day = new Date(mon); day.setDate(mon.getDate() + i);
      var k = ymd(day), fut = k > today, f = !fut && o.frac ? o.frac(k) : null;
      f = f == null ? null : Math.max(0, Math.min(1, f));
      var ice = !!(o.run && o.run.state(k) === 'freeze');
      html += '<button type="button" class="ui-wday' + (k === sel ? ' sel' : '') + (k === today ? ' today' : '') + (fut ? ' fut' : '') + (f == null ? ' none' : '') + (ice ? ' frz' : '') + '" data-d="' + k + '"' + (fut ? ' disabled' : '') +
        ' aria-label="' + day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (ice ? ', a freeze' : '') + '"><b>' + W[day.getDay()] + '</b><span class="ui-wring"><svg viewBox="0 0 38 38"><circle class="t" cx="19" cy="19" r="' + r + '"/>' +
        (f ? '<circle class="b" cx="19" cy="19" r="' + r + '" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - f)).toFixed(2) + '"' + (o.color ? ' style="stroke:' + o.color(k, f) + '"' : '') + '/>' : '') +
        '</svg><i>' + (ice ? icon('snow') : day.getDate()) + '</i></span></button>';
    }
    el.classList.add('ui-week'); el.innerHTML = html;
    el.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { if (o.onTap) o.onTap(b.getAttribute('data-d')); }; });
    if (o.onWeek && !el._wk) {
      el._wk = 1; var x0 = null, y0 = 0;
      el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      el.addEventListener('touchend', function (e) {
        if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) el._onWeek(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    el._onWeek = o.onWeek;
  }

  /* ---------------- days in a row, with one freeze a week (22 December 2026, Julian's picks from the streak deck) ----------------
     Only for a kind of app whose row in src/lib/brings.ts says it may have a streak: the thing is truly done every day.
     Whole days are counted by number (day 0 is Thursday 1 January 1970), so the clocks changing never moves one. */
  function dayNo(k) { var p = String(k).split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
  function noDay(n) { return new Date(n * 864e5).toISOString().slice(0, 10); }
  function weekNo(n) { return Math.floor((n + 3) / 7); } // Monday to Sunday
  function dayName(n) { return new Date(n * 864e5).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' }); }
  // UI.streak(days, o) works out the run from the days something was logged. days: a list ('YYYY-MM-DD', a Date or a time;
  // any order, repeats are fine) or an object keyed by day. Any entry counts. Each week, Monday to Sunday, one freeze covers
  // one missed day; a second missed day in the same week ends the run. Today is not missed until it is over. o.off(key) ->
  // true for a day it is not meant for (a habit for weekdays): it neither counts nor breaks. Nothing is saved: it is read
  // afresh from the app's own entries, so the history, the best run and the total are never lost.
  // -> { n: days in the run now, best: the longest run, total: days with an entry, first: the first of them or '', today: is
  //      there one today, spare: is this week's freeze still there, frozen: the day it kept in this run this week or '',
  //      note: one line about it, state(key): 'done' | 'freeze' | 'missed' | 'today' (nothing yet) | 'next' (to come) |
  //      'off' | '' (before the first) }
  function streak(days, o) {
    o = o || {};
    var t = dayNo(ymd()), wk = weekNo(t), on = {}, mark = {}, used = {}, first = null, from = 0, total = 0, n = 0, best = 0;
    (Array.isArray(days) ? days : Object.keys(days || {}).filter(function (k) { return days[k]; })).forEach(function (d) {
      var x = dayNo(typeof d === 'string' ? d.slice(0, 10) : d == null ? '' : ymd(toDate(d))); if (!(x <= t) || on[x]) return; // a day to come never counts
      on[x] = true; total++; if (first == null || x < first) first = x;
    });
    if (first != null) for (var d = first; d <= t; d++) {
      if (on[d]) { mark[d] = 'done'; if (!n) from = d; n++; if (n > best) best = n; continue; }
      if (d === t) break;
      if (o.off && o.off(noDay(d))) { mark[d] = 'off'; continue; }
      if (n && used[weekNo(d)] == null) { used[weekNo(d)] = d; mark[d] = 'freeze'; continue; }
      mark[d] = 'missed'; n = 0;
    }
    var ice = used[wk], r = { n: n, best: best, total: total, first: first == null ? '' : noDay(first), today: !!on[t], spare: ice == null, frozen: n && ice > from ? noDay(ice) : '',
      state: function (k) { var x = dayNo(dayKey(k)); return x > t ? 'next' : mark[x] || (x !== t ? '' : o.off && o.off(noDay(t)) ? 'off' : 'today'); } };
    r.note = !n ? (best > 1 ? 'Your best run is ' + best + ' days' : '') : r.frozen ? 'Your freeze covered ' + (ice === t - 1 ? 'yesterday' : dayName(ice)) :
      !r.spare ? 'This week\u2019s freeze is used, and a new one comes on Monday' : 'Miss a day ' + (weekNo(t + 1) === wk ? 'this' : 'next') + ' week and your freeze keeps the run going';
    return r;
  }
  // UI.dots(el, run, o) draws this week, Monday to Sunday, as seven dots: done, a freeze, missed, today (a ring until there
  // is an entry) and to come. In the app's accent, or its own streak colour as --dots on the element (words on it --dots-ink).
  // A tap on them says the run's note, so the snowflake is never a puzzle, unless they sit in a button of the app's own.
  // o: {icon: what a done day shows, 'check' unless the app already has a flame, bare: true for no letters under them}.
  var DOTSAY = { done: 'done', freeze: 'a freeze', missed: 'missed', today: 'nothing yet', next: 'to come', off: 'a day off', '': 'before you started' };
  function dots(el, run, o) {
    el = $(el); if (!el) return; o = o || {};
    var t = dayNo(ymd()), mon = t - (t + 3) % 7, html = '', say = [], was = el._now;
    for (var i = 0; i < 7; i++) {
      var st = run.state(noDay(mon + i)), now = mon + i === t;
      html += '<span class="' + (st || 'before') + (now ? ' now' : '') + (now && was === 'today' && st === 'done' ? ' new' : '') + '"><i>' + (st === 'done' ? icon(o.icon || 'check') : st === 'freeze' ? icon('snow') : '') + '</i>' + (o.bare ? '' : '<b>' + 'MTWTFSS'.charAt(i) + '</b>') + '</span>';
      say.push(dayName(mon + i) + ' ' + DOTSAY[st]); if (now) el._now = st;
    }
    if (!el.classList.contains('ui-dots')) el.classList.add('ui-dots');
    el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'This week: ' + say.join(', ') + (run.note ? '. ' + run.note : '')); el.innerHTML = html;
    el._note = run.note;
    if (!el._tap) { el._tap = 1; el.addEventListener('click', function () { if (el._note && !el.closest('button, a, [role=button]')) toast(el._note); }); }
  }
  // UI.milestone(was, run, o) goes straight after an entry: was is the run worked out just before it, run the one after. When
  // that entry takes the longest run to 3, 7, 30 or 100 days for the first time, a small sheet slides up, once ever for each.
  // Never call it when the app opens. A run reached before this version is already in was.best, so it never sets one off.
  // o: {icon: as in UI.dots}. Only for an app whose row allows it and that has no milestones of its own.
  var MILES = [[3, 'Three days in a row'], [7, 'A week in a row'], [30, 'A month in a row'], [100, 'A hundred days in a row']], mileEl = null;
  function milestone(was, run, o) {
    var hit = null; MILES.forEach(function (m) { if (run.n >= m[0] && was.best < m[0]) hit = m; });
    if (!hit) return;
    store.get('miles:v1').then(function (seen) {
      seen = seen && typeof seen === 'object' ? seen : {};
      if (seen[hit[0]] && ymd(new Date(seen[hit[0]])) >= was.first) return; // seen before everything was deleted and begun again: it counts afresh
      MILES.forEach(function (m) { if (m[0] <= hit[0]) seen[m[0]] = Date.now(); }); store.set('miles:v1', seen);
      var tries = 0, open = function () {
        if (openSheets.length && tries++ < 40) { setTimeout(open, 300); return; } // the sheet the entry was made in closes first
        if (!mileEl) {
          mileEl = doc.createElement('div'); mileEl.className = 'ui-sheet ui-mile'; mileEl.id = 'ui-mile'; mileEl.hidden = true; mileEl.setAttribute('role', 'dialog'); mileEl.setAttribute('aria-labelledby', 'ui-mile-n');
          mileEl.innerHTML = '<div class="ui-sheet-grab"></div><div class="ui-sheet-body"><div class="ui-pad"><div class="ui-mile-ic"></div><h2 class="ui-mile-n" id="ui-mile-n"></h2><p class="ui-mile-t"></p><p class="ui-mile-p"></p><button class="ui-btn block" type="button">Keep going</button></div></div>';
          doc.body.appendChild(mileEl); mileEl.querySelector('.ui-btn').onclick = function () { closeSheet(mileEl); };
        }
        mileEl.querySelector('.ui-mile-ic').innerHTML = icon((o && o.icon) || 'check');
        mileEl.querySelector('.ui-mile-n').textContent = hit[0] + ' days'; mileEl.querySelector('.ui-mile-t').textContent = hit[1];
        mileEl.querySelector('.ui-mile-p').textContent = run.spare ? run.note + '.' : 'This week\u2019s freeze is used. You get a new one on Monday.';
        openSheet(mileEl);
      };
      setTimeout(open, 700);
    });
  }

  /* ---------------- bars by day, with a goal line; a bar may be made of parts ---------------- */
  // o: {items: [{label, v, parts: [{v, color}], cls}], goal, goalLabel, fmt(v), height}. Labels are left out where there are too many to read.
  function bars(el, o) {
    var items = o.items || [], fmt = o.fmt || function (v) { return Math.round(v); };
    var top = Math.max(o.goal || 0, Math.max.apply(null, items.map(function (x) { return x.v || 0; }).concat([0]))) * 1.12 || 1;
    var every = o.every || (items.length > 14 ? Math.ceil(items.length / 7) : 1);
    // and as many as have room beside each other: thirteen weeks named "14 Sept" lay on top of one another (22 December 2026)
    if (!o.every && items.length > 1) every = Math.max(every, Math.ceil((Math.max.apply(null, items.map(function (x) { return String(x.label || '').length; })) * 5.8 + 5) * items.length / (el.clientWidth || 320)));
    var shown = function (i) { var end = items.length - 1; return every === 1 || i === end || (i % every === 0 && end - i >= every); };
    var html = '<div class="ui-bars-plot" style="height:' + (o.height || 140) + 'px;--bar-gap:' + (items.length > 14 ? 3 : items.length > 9 ? 6 : 10) + 'px">';
    if (o.goal) html += '<i class="ui-bars-goal" style="bottom:' + (o.goal / top * 100).toFixed(2) + '%"><span>' + esc(o.goalLabel || fmt(o.goal)) + '</span></i>';
    items.forEach(function (x) {
      var h = (x.v || 0) / top * 100, inner = '';
      if (x.parts && x.parts.length && x.v) inner = x.parts.map(function (pt) { return '<em style="flex:' + Math.max(0, pt.v) * 1000 + ';background:' + (pt.color || pt.c || 'var(--accent)') + '"></em>'; }).join('');
      html += '<span class="ui-bars-col' + (x.cls ? ' ' + x.cls : '') + '" title="' + esc(x.label + ': ' + fmt(x.v || 0)) + '"><i style="--h:' + h.toFixed(2) + '%"' + (x.v ? '' : ' class="nil"') + '>' + inner + '</i></span>';
    });
    html += '</div><div class="ui-bars-x" style="--bar-gap:' + (items.length > 14 ? 3 : items.length > 9 ? 6 : 10) + 'px">' + items.map(function (x, i) { return '<span>' + (shown(i) ? esc(x.label) : '') + '</span>'; }).join('') + '</div>';
    el.classList.add('ui-bars'); el.innerHTML = html;
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-in'); }); });
  }

  /* ---------------- a line over time, with a dashed goal and the latest point marked ---------------- */
  // round figures for the axis, in the units shown (per: how many of them one v is, 2.2 for kilos shown in pounds): steps of
  // 1, 2 or 5 and their tens, two to four of them, far enough apart to read and never the same twice (22 December 2026: a
  // weight chart read 72.4, 69.3 and 66.2)
  function ticks(lo, hi, per, room, fmt) {
    var a = lo * per, span = (hi - lo) * per, e = Math.pow(10, Math.floor(Math.log(span) / Math.LN10) - 1), one = null;
    for (var k = 0; k < 9; k++) {
      var step = e * [1, 2, 5][k % 3] * Math.pow(10, Math.floor(k / 3)), list = [], said = {}, twice = false;
      if (step / span * room < 28) continue;
      for (var i = Math.ceil((a + span * 0.05) / step); i * step <= a + span * 0.95; i++) { var v = Math.round(i * step * 1e6) / 1e6 / per, w = String(fmt(v)); if (said[w]) twice = true; said[w] = 1; list.unshift(v); }
      if (list.length >= 2 && !twice) return list;
      if (list.length === 1 && !one) one = list;
    }
    return one || [hi - (hi - lo) * 0.12, (hi + lo) / 2, lo + (hi - lo) * 0.12];
  }
  // o: {points: [{t: ms, v}], goal, goalLabel, fmt(v), height, from: ms, to: ms, per}. Points are joined in time order.
  function line(el, o) {
    var tm = function (t) { return typeof t === 'number' ? t : toDate(t).getTime(); };
    var pts = (o.points || []).filter(function (p) { return p.v != null && isFinite(p.v); }).map(function (p) { return { t: tm(p.t), v: +p.v }; }).sort(function (a, b) { return a.t - b.t; });
    if (o.from != null) o.from = tm(o.from); if (o.to != null) o.to = tm(o.to);
    var W = Math.max(240, Math.round(el.clientWidth || 320)), H = o.height || 170, padT = 14, padB = 24, padR = 44, fmt = o.fmt || function (v) { return Math.round(v * 10) / 10; };
    if (!pts.length) { el.classList.add('ui-line'); el.innerHTML = ''; return; }
    var vs = pts.map(function (p) { return p.v; }); if (o.goal != null) vs.push(o.goal);
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs), span = hi - lo || Math.max(1, Math.abs(hi) * 0.05);
    lo -= span * 0.12; hi += span * 0.12;
    // room on the right for the longest label, so a long figure (£3,103) never runs out of the chart
    var axis = ticks(lo, hi, o.per || 1, H - padT - padB, fmt), labN = Math.max.apply(null, axis.map(function (v) { return String(fmt(v)).length; }));
    padR = Math.max(44, Math.ceil(labN * 7) + 14);
    var t0 = o.from != null ? o.from : pts[0].t, t1 = o.to != null ? o.to : pts[pts.length - 1].t; if (t1 <= t0) { t0 -= 864e5; t1 += 864e5; }
    var X = function (t) { return (t - t0) / (t1 - t0) * (W - padR - 6) + 6; }, Y = function (v) { return padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB); };
    var xy = pts.map(function (p) { return [X(p.t), Y(p.v)]; }), d = 'M' + xy[0][0].toFixed(1) + ' ' + xy[0][1].toFixed(1);
    for (var i = 1; i < xy.length; i++) {
      var a = xy[i - 2] || xy[i - 1], b = xy[i - 1], c2 = xy[i], e = xy[i + 1] || c2;
      d += ' C' + (b[0] + (c2[0] - a[0]) / 6).toFixed(1) + ' ' + (b[1] + (c2[1] - a[1]) / 6).toFixed(1) + ' ' + (c2[0] - (e[0] - b[0]) / 6).toFixed(1) + ' ' + (c2[1] - (e[1] - b[1]) / 6).toFixed(1) + ' ' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1);
    }
    var last = xy[xy.length - 1], gid = 'ui-lg' + Math.random().toString(36).slice(2, 7), grid = '';
    axis.forEach(function (v) { grid += (o.goal != null && Math.abs(Y(v) - Y(o.goal)) < 4 ? '' : '<line class="g" x1="0" x2="' + (W - padR + 4) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '"/>') + '<text x="' + (W - padR + 10) + '" y="' + (Y(v) + 4).toFixed(1) + '">' + esc(fmt(v)) + '</text>'; });
    var goal = o.goal != null ? '<line class="goal" x1="0" x2="' + (W - padR + 4) + '" y1="' + Y(o.goal).toFixed(1) + '" y2="' + Y(o.goal).toFixed(1) + '"/><text class="goal" x="6" y="' + (Y(o.goal) - 6).toFixed(1) + '">' + esc(o.goalLabel || ('Goal ' + fmt(o.goal))) + '</text>' : '';
    var day = function (t) { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
    el.classList.add('ui-line');
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="' + H + '" role="img"><defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".13"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>' +
      grid + goal + (xy.length > 1 ? '<path class="area" fill="url(#' + gid + ')" d="' + d + ' L' + last[0].toFixed(1) + ' ' + (H - padB) + ' L' + xy[0][0].toFixed(1) + ' ' + (H - padB) + 'Z"/>' : '') +
      '<path class="ln" d="' + d + '"/>' + (xy.length < 40 ? xy.map(function (q) { return '<circle class="pt" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6"/>'; }).join('') : '') +
      '<circle class="halo" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="9"/><circle class="end" cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="4.5"/>' +
      '<text class="x" x="6" y="' + (H - 6) + '">' + day(t0) + '</text><text class="x" text-anchor="end" x="' + (W - padR) + '" y="' + (H - 6) + '">' + day(t1) + '</text></svg>';
    var ln = el.querySelector('.ln');
    if (ln && ln.getTotalLength && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var L = ln.getTotalLength(); ln.style.strokeDasharray = L; ln.style.strokeDashoffset = L;
      requestAnimationFrame(function () { requestAnimationFrame(function () { ln.style.transition = 'stroke-dashoffset 900ms cubic-bezier(.2,.8,.2,1)'; ln.style.strokeDashoffset = 0; }); });
    }
  }

  /* ---------------- small helpers ---------------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function say(text, lang) {
    try { if (!window.speechSynthesis) return false; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(String(text)); if (lang) u.lang = lang; u.rate = 0.95; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }
  function canSay() { return !!window.speechSynthesis; }
  function sw(btn, on) { btn.setAttribute('aria-checked', on ? 'true' : 'false'); }
  doc.addEventListener('touchstart', function () { }, { passive: true }); // lets :active show on iPhone

  // A field that still needs filling: it shakes, takes the focus, and says what is missing. Never a silent Save.
  function need(el, text) {
    if (typeof el === 'string') el = doc.querySelector(el);
    if (el) { el.classList.remove('ui-shake'); void el.offsetWidth; el.classList.add('ui-shake'); try { el.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
    if (text) toast(text);
  }
  // A page either fits or scrolls by a real amount (Julian, 15 December: a page that gives by a few points when dragged
  // feels broken). A scroll area whose content would only move a little because of its bottom padding loses that much
  // padding, down to what the tab bar needs, so it fits instead.
  function snug() {
    snugQ = 0;
    var all = doc.querySelectorAll('.ui-scroll, .ui-sheet-body');
    for (var i = 0; i < all.length; i++) {
      var sc = all[i]; if (!sc.offsetParent && sc !== doc.body) continue;
      var at = sc.scrollTop; // measured without the padding given below, a page scrolled to its end moves up: it goes back where it was
      sc.style.paddingBottom = '';
      var gaps = sc.querySelectorAll('[data-snug]');
      for (var g = 0; g < gaps.length; g++) { gaps[g].style.height = gaps[g].getAttribute('data-snug'); gaps[g].removeAttribute('data-snug'); }
      var extra = sc.scrollHeight - sc.clientHeight; if (extra <= 0 || extra >= 60) continue;
      var pad = parseFloat(getComputedStyle(sc).paddingBottom) || 0;
      var scr = sc.closest('.ui-screen, .ui-sheet') || doc, least = 12, sr = sc.getBoundingClientRect(), sb = sr.bottom;
      // the page ends above whatever floats over its bottom: the tab bar, a floating +, a dock (19 December: the countdown
      // app's dock covered its last tiles on a phone 720 high, where the page was trimmed to clear a tab bar it has not got)
      var flo = [].slice.call(scr.querySelectorAll('.ui-tabbar')).concat([].slice.call(scr.children || []));
      for (var f = 0; f < flo.length; f++) {
        var fe = flo[f]; if (fe === sc || fe.contains(sc) || sc.contains(fe)) continue;
        if (!fe.classList.contains('ui-tabbar') && !/absolute|fixed|sticky/.test(getComputedStyle(fe).position)) continue;
        // a round + in the corner sits beside the page's last line, not over it; a bar or dock across the page does
        if (!fe.classList.contains('ui-tabbar') && fe.getBoundingClientRect().width < sr.width * 0.4) continue;
        var fr = fe.getBoundingClientRect(); if (fr.width < 30 || fr.height < 20 || fr.top >= sb || fr.bottom < sb - 160) continue;
        // only what is drawn over the page counts (a full-screen picture behind it does not)
        var hx = (Math.max(fr.left, sr.left) + Math.min(fr.right, sr.right)) / 2, hy = (Math.max(fr.top, sr.top) + Math.min(fr.bottom, sb)) / 2;
        var hit = hx > 0 && hy > 0 && hx < innerWidth && hy < innerHeight ? doc.elementFromPoint(hx, hy) : null;
        if (hit && !fe.contains(hit) && (sc === hit || sc.contains(hit))) continue;
        least = Math.max(least, sb - fr.top + 10);
      }
      var to = Math.max(least, pad - extra);
      if (to < pad) { sc.style.paddingBottom = to + 'px'; extra -= pad - to; }
      // still a little over: an empty spacer at the very end gives the rest
      if (extra > 0) {
        var sp = sc.querySelectorAll('div[style*="height"]'), last = null;
        for (var j2 = sp.length - 1; j2 >= 0 && !last; j2--) if (!sp[j2].children.length && !sp[j2].textContent.trim() && !sp[j2].nextElementSibling) last = sp[j2];
        if (last) { var hh = last.offsetHeight, keep = Math.max(0, least - Math.min(to, pad)); if (hh - keep >= extra) { last.setAttribute('data-snug', last.style.height); last.style.height = Math.max(keep, hh - extra) + 'px'; extra = 0; } }
        // It cannot be made to fit: then it scrolls by a real amount, never by a few points that only feel loose (22 December 2026: the
        // to-do app on an iPhone SE, once its + stood in the tab bar and the page no longer kept room for it).
        if (extra > 1 && sc.classList.contains('ui-scroll')) { sc.style.paddingBottom = Math.min(to, pad) + 60 - extra + 'px'; if (sc.scrollTop < at) sc.scrollTop = at; }
      }
    }
  }
  // Settings with depth: see kit.css. Rows get a coloured tile picked from their words; the page gets a card at the top.
  var TILES = [
    [/^\s*report this/, 'flag', '#ff9500'],
    [/^\s*(breakfast|lunch|dinner|snacks?)\b/, 'fork', '#34c759'],
    [/delete|erase|wipe|start again|reset|remove all/, 'delete', '#ff3b30'],
    [/^\s*(add|new|quit something|another)|something else/, 'add', '#34c759'],
    [/copy|export|csv|spreadsheet|share/, 'copy', '#30b0c7'],
    [/bring in|import|statement/, 'import', '#007aff'],
    [/remind|notif|alert|nudge/, 'bell', '#ff3b30'],
    [/\block|\bpin\b|passcode|private/, 'lock', '#34c759'],
    [/in a row|streak|best run/, 'flame', '#ff9500'],
    [/question|prompt/, 'chat', '#007aff'],
    [/sound|chime|read aloud|voice|speak/, 'speaker', '#ff2d55'],
    [/goal|target|aim|pace/, 'target', '#34c759'],
    [/week start|starts on|monday|sunday|calendar/, 'calendar', '#ff3b30'],
    [/temperature|°c|°f/, 'sun', '#ff9500'],
    [/wake|bed|sleep|night/, 'moon', '#5856d6'],
    [/calorie|energy/, 'flame', '#ff9500'],
    [/protein|carb|fat|macro/, 'chart', '#af52de'],
    [/kg|lb|stone|unit|ml\b|fl oz|kj|kcal|km|mile|height|weight|bar weight|plates/, 'scale', '#5856d6'],
    [/break|focus|round|session/, 'timer', '#ff9500'],
    [/time|hour|rest|minute|timer|length|how long|cycle|period/, 'clock', '#ff9500'],
    [/name|born|birthday|about you|profile|baby/, 'profile', '#007aff'],
    [/currency|pounds|money|cost|budget|£|\$|€/, 'wallet', '#34c759'],
    [/water|drink|cup|glass/, 'drop', '#007aff'],
    [/fast|plan|calorie|energy|streak/, 'flame', '#ff9500'],
    [/diet|eat|meal|allerg|leave out|food|recipe/, 'fork', '#34c759'],
    [/people|serving|family/, 'people', '#af52de'],
    [/^\s*sources?\b|book|read/, 'book', '#a2845e'],
    [/habit|tag|list|categor|group/, 'list', '#5856d6'],
    [/entr(y|ies)|pages|journal|writ/, 'pen', '#a2845e'],
    [/\bsince\b|started|joined/, 'calendar', '#ff3b30'],
    [/show|hide|finished|completed|view|look/, 'sliders', '#8e8e93']
  ];
  function tileFor(words) { words = words.toLowerCase(); for (var i = 0; i < TILES.length; i++) if (TILES[i][0].test(words)) return TILES[i]; return [null, 'sliders', '#8e8e93']; }
  function dressSettings() {
    var scr = doc.querySelectorAll('section.ui-screen#set, .ui-settings');
    for (var i = 0; i < scr.length; i++) {
      var s = scr[i]; if (!s.classList.contains('ui-settings')) s.classList.add('ui-settings');
      if (!root.getAttribute('data-setlook')) { var st = ['band', 'soft', 'mono', 'cards'], h = 0, nm = String(doc.title || ''); for (var c0 = 0; c0 < nm.length; c0++) h = (h * 31 + nm.charCodeAt(c0)) % 997; root.setAttribute('data-setlook', st[h % 4]); }
      var sc = s.querySelector('.ui-scroll'); if (!sc) continue;
      if (!s.querySelector('.ui-sethead') && sc.querySelector('.ui-section, .ui-list')) {
        var name = String(doc.title || '').trim() || 'This app', head = doc.createElement('div');
        head.className = 'ui-sethead';
        var sub = s.getAttribute('data-sub') || 'Kept on this phone';
        head.innerHTML = '<div class="ui-sethead-ic" aria-hidden="true"><span>' + esc(name.charAt(0).toUpperCase()) + '<i></i></span></div><div class="ui-sethead-tx"><p class="ui-sethead-t">' + esc(name) + '</p><p class="ui-sethead-s">' + icon('check') + esc(sub) + '</p></div>';
        // just before the first group of settings, so it sits under the large title wherever the app put that
        var big = sc.querySelector('.ui-largetitle, h1'), cands = sc.querySelectorAll('.ui-section, .ui-list'), first = null;
        for (var c = 0; c < cands.length && !first; c++) if (!big || (!cands[c].contains(big) && (big.compareDocumentPosition(cands[c]) & 4))) first = cands[c];
        if (!first) first = cands[0] || null;
        if (big && first && (big.compareDocumentPosition(first) & 4) && !first.contains(big)) {
          var t = big; while (t.parentElement && !t.parentElement.contains(first)) t = t.parentElement;
          t.parentElement.insertBefore(head, t.nextSibling);
        } else {
          var box = first ? first.parentElement : sc, at = first;
          while (at && at.parentElement !== box) at = at.parentElement;
          box.insertBefore(head, at || box.firstChild);
        }
      }
      var rows = s.querySelectorAll('.ui-list .ui-row');
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j]; if (r.getAttribute('data-tiled')) continue; r.setAttribute('data-tiled', '1');
        var have = r.querySelector('.ui-row-icon');
        var words = (r.textContent || '') + ' ' + (r.id || '');
        var t = tileFor(r.classList.contains('danger') || /var\(--bad\)/.test(r.innerHTML) ? 'delete' : words);
        if (have) { have.classList.add('ui-tile'); have.style.setProperty('--tile', t[0] ? t[2] : 'var(--accent)'); continue; }
        var lead = r.firstElementChild; if (lead && !lead.classList.contains('ui-row-main') && lead.querySelector && lead.querySelector('svg,img')) continue; // its own picture already
        if (r.querySelector('input[type=text], input[type=search], input[type=email], input:not([type]), textarea')) continue; // a field to type in keeps its room
        var el = doc.createElement('span'); el.className = 'ui-row-icon ui-tile'; el.setAttribute('aria-hidden', 'true');
        el.style.setProperty('--tile', t[2]); el.innerHTML = icon(t[1]); if (t[1] === 'delete') el.classList.add('is-bad');
        r.insertBefore(el, r.firstChild); r.classList.add('has-icon');
      }
    }
  }
  // A big number to type is as wide as what is in it, so it and its unit stand in the middle: the box was five digits wide with its
  // number pushed to the right (22 December 2026). Measured with a copy of the words, never by counting letters.
  var bigCopy = null;
  function bigFit() {
    var all = doc.querySelectorAll('.ui-bigfield input');
    for (var i = 0; i < all.length; i++) {
      var e = all[i]; if (!e.offsetWidth) continue;
      var st = getComputedStyle(e); if (!/right|end/.test(st.textAlign)) continue; // one that fills its row keeps its place
      var words = e.value || e.placeholder || '0', key = words + '|' + st.fontSize + st.fontWeight + st.fontFamily + st.letterSpacing; if (e._big === key) continue; e._big = key;
      if (!bigCopy) { bigCopy = doc.createElement('span'); bigCopy.setAttribute('aria-hidden', 'true'); bigCopy.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:pre;pointer-events:none'; }
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'fontVariantNumeric'].forEach(function (p) { bigCopy.style[p] = st[p]; }); // one by one: "font" reads as nothing once the digits are set to one width
      bigCopy.textContent = words;
      root.appendChild(bigCopy); var w = bigCopy.getBoundingClientRect().width; bigCopy.remove();
      e.style.boxSizing = 'border-box'; e.style.paddingRight = '4px'; e.style.width = Math.ceil(w + 7) + 'px'; // the last digit is drawn a little past its own width
    }
  }
  doc.addEventListener('input', function (e) { if (e.target && e.target.closest && e.target.closest('.ui-bigfield')) bigFit(); });
  doc.addEventListener('click', function () { setTimeout(bigFit, 0); }); // a plus or a minus writes in the box without a word
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { [].forEach.call(doc.querySelectorAll('.ui-bigfield input'), function (e) { e._big = ''; }); bigFit(); }, function () { /* fine */ });
  var snugQ = 0;
  // A screen opened from another always says what it is (18 December: two of the pregnancy app's screens opened on a Back
  // button and a list, their names waiting in a bar that only shows them once scrolled). When the page has no big words
  // near its top, the bar shows its title from the start.
  // A row of chips that scrolls sideways runs edge to edge, but its first chip starts on the page's side margin, wherever
  // the row sits (the law of the side margin; the habit tracker's "All" chip once sat at the screen's edge).
  function chipsFit() {
    var side = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--side')) || 20;
    [].forEach.call(document.querySelectorAll('.ui-chips.scroll'), function (r) {
      if (!r.offsetWidth || r.scrollLeft > 0) return;
      var left = r.getBoundingClientRect().left, want = Math.max(16, side) - left;
      var cur = parseFloat(r.style.paddingLeft) || null, now = parseFloat(getComputedStyle(r).paddingLeft) || 0;
      if (Math.abs(now - want) < 0.5 || want < 0) return;
      if (cur === want) return;
      r.style.paddingLeft = want + 'px'; r.style.paddingRight = want + 'px'; r.style.scrollPaddingLeft = want + 'px';
    });
  }
  // Words always read (the law of contrast: 4.5 to 1, or 3 to 1 for large words). After each change of the page, any words
  // whose own colour is too close to what is behind them are given a deeper (or lighter) shade of a colour that reads:
  // their own colour pushed towards black or white, or, where light words sit on a light fill, a deep shade of the fill.
  // Words over a picture, a gradient or a drawing are left alone, and so is fading done with opacity. The shade is worked
  // out afresh on every pass, so a chip that becomes chosen, or a change to dark mode, is never left with an old colour.
  var rdCv = null;
  function rdRgba(s) {
    if (!s || s === 'transparent') return null;
    var m = /^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?\)$/.exec(s);
    if (m) { var a = m[4] == null ? 1 : (/%$/.test(m[4]) ? parseFloat(m[4]) / 100 : +m[4]); return { r: +m[1], g: +m[2], b: +m[3], a: a }; }
    try {
      if (!rdCv) { rdCv = document.createElement('canvas'); rdCv.width = rdCv.height = 1; rdCv = rdCv.getContext('2d', { willReadFrequently: true }); }
      rdCv.clearRect(0, 0, 1, 1); rdCv.fillStyle = 'rgba(0,0,0,0)'; rdCv.fillStyle = s; rdCv.fillRect(0, 0, 1, 1);
      var d = rdCv.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
    } catch (e) { return null; }
  }
  function rdOnto(t, u) { return { r: t.r * t.a + u.r * (1 - t.a), g: t.g * t.a + u.g * (1 - t.a), b: t.b * t.a + u.b * (1 - t.a), a: 1 }; }
  function rdLum(c) { function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); } return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); }
  function rdCr(a, b) { var x = rdLum(a), y = rdLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function rdPseudoFill(b, el) {
    var r = el.getClientRects()[0]; if (!r) return null;
    for (var q = 0; q < 2; q++) {
      var ps = getComputedStyle(b, q ? '::after' : '::before'); if (!ps || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') continue;
      var pc = rdRgba(ps.backgroundColor); if (!pc || pc.a < 0.5) continue;
      var pw = parseFloat(ps.width), ph = parseFloat(ps.height); if (!(pw >= r.width * 0.8 && ph >= r.height * 0.8)) continue;
      return pc;
    }
    return null;
  }
  function readable() {
    // our own changes never animate (a colour fading in would be measured half way and undone), so each element we touch
    // has its transitions held off until its style has settled
    var held = [];
    function hold(e) { if (e._rdHeld) return; e._rdHeld = e.style.transition || ' '; e.style.transition = 'none'; held.push(e); }
    var done = doc.querySelectorAll('[data-rd]');
    for (var i = 0; i < done.length; i++) { hold(done[i]); done[i].style.removeProperty('color'); if (done[i].getAttribute('data-rd') === 'o') done[i].style.removeProperty('opacity'); done[i].removeAttribute('data-rd'); }
    var w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT), seen = new Set(), n;
    while ((n = w.nextNode())) {
      if (!/[\p{L}\p{N}]/u.test(n.nodeValue)) continue;
      var el = n.parentElement; if (!el || seen.has(el)) continue; seen.add(el);
      if (el.closest('svg, script, style, [disabled], [aria-disabled="true"], [data-rd-off]') || !el.getClientRects().length) continue;
      var st = getComputedStyle(el); if (st.visibility === 'hidden') continue;
      // the small title waits out of sight until the big one has gone under the bar: faded out, not badly written. Brought back
      // here, "Settings" stood on the screen twice (found by looking at a described app's settings, 22 December 2026)
      if (el.classList.contains('ui-nav-title') && !el.closest('.is-scrolled, .show-title')) continue;
      var lay = [], pic = false, up = 1;
      for (var b = el; b && b.nodeType === 1; b = b.parentElement) {
        var s2 = getComputedStyle(b); if (s2.backgroundImage && s2.backgroundImage !== 'none') { pic = true; break; }
        if (b !== el) { var ob = parseFloat(s2.opacity); if (ob >= 0 && ob < 1) up *= ob; }
        // a fill drawn by a ::before or ::after behind the words counts too (the chosen day's disc in the week rings was
        // missed, so white on green was "fixed" to dark grey: fresh-eyes review, 21 Dec)
        var pf = rdPseudoFill(b, el); if (pf) { lay.push(pf); if (pf.a >= 0.95) break; }
        var c = rdRgba(s2.backgroundColor); if (c && c.a > 0) { lay.push(c); if (c.a >= 0.95) break; }
      }
      if (pic) continue;
      var bg = { r: 255, g: 255, b: 255, a: 1 }; for (var k = lay.length - 1; k >= 0; k--) bg = rdOnto(lay[k], bg);
      var fc = rdRgba(st.color); if (!fc) continue; var op = parseFloat(st.opacity); if (!(op >= 0)) op = 1; if (up < 0.3) continue; var fa = fc.a; fc.a = fa * op * up; var fg = rdOnto(fc, bg);
      var fs = parseFloat(st.fontSize), wt = parseInt(st.fontWeight, 10) || 400, need = (fs >= 24 || (fs >= 18.66 && wt >= 700)) ? 3 : 4.5;
      if (rdCr(fg, bg) >= need) continue;
      // something drawn behind the words (not their own box) is a picture: leave it to the eye
      var r = el.getClientRects()[0], x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, drawn = false;
      if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) {
        var under = doc.elementsFromPoint(x, y);
        for (var u = 0; u < under.length && !drawn; u++) { var q = under[u], pic2 = q.closest('svg') || (/^(IMG|CANVAS|VIDEO)$/.test(q.tagName) ? q : null); if (pic2 && !q.contains(el) && !el.contains(q)) { var pr = pic2.getBoundingClientRect(); if (pr.width >= 64 && pr.height >= 64) drawn = true; } }
      }
      if (drawn) continue;
      var dark = { r: 0, g: 0, b: 0, a: 1 }, light = { r: 255, g: 255, b: 255, a: 1 };
      var to = rdCr(dark, bg) >= rdCr(light, bg) ? dark : light;
      var base = (rdLum(fg) > rdLum(bg)) === (to === light) ? fg : bg, pick = null;
      for (var t = 0.08; t <= 1.0001 && !pick; t += 0.04) {
        var m = { r: base.r + (to.r - base.r) * t, g: base.g + (to.g - base.g) * t, b: base.b + (to.b - base.b) * t, a: 1 };
        if (rdCr(rdOnto({ r: m.r, g: m.g, b: m.b, a: up }, bg), bg) >= need + 0.15) pick = m;
      }
      if (!pick) pick = to;
      hold(el);
      el.style.setProperty('color', 'rgb(' + Math.round(pick.r) + ',' + Math.round(pick.g) + ',' + Math.round(pick.b) + ')');
      if (op < 1) el.style.setProperty('opacity', '1');
      el.setAttribute('data-rd', op < 1 ? 'o' : '');
    }
    held.forEach(function (e) { void getComputedStyle(e).color; });
    held.forEach(function (e) { e.style.transition = e._rdHeld === ' ' ? '' : e._rdHeld; e._rdHeld = null; });
  }
  // a colour or fill the app animates is measured again once it has arrived
  doc.addEventListener('transitionend', function (e) { if (/color|opacity|background/.test(e.propertyName || '')) snugSoon(); }, true);
  doc.addEventListener('animationend', function () { snugSoon(); }, true);
  // Words show in full (the law: nothing ends in "…"). Words set to cut short that would be cut are first set a little
  // smaller (down to 86%), then allowed onto a second line; a clamp of lines that would hide words is lifted. Worked out
  // afresh on every pass, so a shorter name later goes back to its own size.
  // Whether words are wider than their box. scrollWidth is a whole number: words of 196.3 points in a box of 196 ended in "…" and
  // looked as if they fitted (22 December 2026), so the words themselves are measured.
  function wide(e, st) {
    if (/^(vertical|sideways)/.test(st.writingMode)) return false; // a book's spine: its words run down, and how wide they are is not how long
    if (e.scrollWidth > e.clientWidth) return true;
    if (st.whiteSpace !== 'nowrap' && st.whiteSpace !== 'pre') return false;
    var g = doc.createRange(); g.selectNodeContents(e);
    return g.getBoundingClientRect().width > e.getBoundingClientRect().width - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) - parseFloat(st.borderLeftWidth) - parseFloat(st.borderRightWidth) + 0.05;
  }
  function fitWords() {
    var done = doc.querySelectorAll('[data-fit]');
    for (var i = 0; i < done.length; i++) { var d = done[i]; ['font-size', 'white-space', 'text-overflow', 'overflow', '-webkit-line-clamp', 'display', 'height', 'max-height', 'line-height'].forEach(function (p) { d.style.removeProperty(p); }); d.removeAttribute('data-fit'); }
    var all = doc.body.getElementsByTagName('*'), list = [];
    for (var j = 0; j < all.length; j++) {
      var e = all[j]; if (!e.firstChild || e.closest('svg, [data-fit-off], [data-rd-off]')) continue;
      var st = getComputedStyle(e), clamp = st.webkitLineClamp && st.webkitLineClamp !== 'none';
      if (st.textOverflow !== 'ellipsis' && !clamp) continue;
      if (!e.getClientRects().length) continue;
      list.push([e, st, clamp]);
    }
    list.forEach(function (x) {
      var e = x[0], st = x[1], clamp = x[2];
      if (clamp) {
        if (e.scrollHeight <= e.clientHeight) return;
        e.style.setProperty('-webkit-line-clamp', 'unset'); e.style.setProperty('display', 'block'); e.style.setProperty('overflow', 'visible'); e.style.setProperty('max-height', 'none');
        e.setAttribute('data-fit', ''); return;
      }
      if (!wide(e, st)) return;
      var fs = parseFloat(st.fontSize), lh = st.lineHeight;
      for (var k = 0.96; k >= 0.855 && fs * k >= 10.5; k -= 0.02) {
        e.style.setProperty('font-size', (fs * k).toFixed(2) + 'px'); e.setAttribute('data-fit', '');
        if (!wide(e, st)) return;
      }
      e.style.setProperty('font-size', Math.max(Math.min(fs, 10.5), fs * 0.92).toFixed(2) + 'px');
      e.style.setProperty('white-space', 'normal'); e.style.setProperty('text-overflow', 'clip'); e.style.setProperty('overflow', 'visible');
      if (lh !== 'normal' && parseFloat(lh) > fs * 1.5) e.style.setProperty('line-height', '1.25');
      if (parseFloat(st.height) && st.display !== 'inline') e.style.setProperty('height', 'auto');
    });
  }
  // Every control gives a finger room (the law of tap targets: 44 points, Apple's minimum). A small control with nothing
  // drawn round it (a "See all", an "Add" written as words) is given padding up to 44 points and the same negative
  // margin, so the page does not move and nothing new is drawn; only the place a finger can land grows.
  function tapFit() {
    var done = doc.querySelectorAll('[data-tapfit]');
    for (var i = 0; i < done.length; i++) { var d = done[i]; ['padding-top', 'padding-bottom', 'padding-left', 'padding-right', 'margin-top', 'margin-bottom', 'margin-left', 'margin-right', 'display'].concat(d.tagName === 'INPUT' ? ['height'] : []).forEach(function (p) { d.style.removeProperty(p); }); d.removeAttribute('data-tapfit'); }
    // a text box with no box drawn round it (a big title field in a sheet) counts as a control too (21 Dec)
    var ts = doc.querySelectorAll('button, a[href], [role="button"], input:not([type]), input[type=text], input[type=search], input[type=email], input[type=number], input[type=tel], input[type=url]'), todo = [];
    for (var j = 0; j < ts.length; j++) {
      var e = ts[j]; if (e.closest('svg, [data-tapfit-off], [data-rd-off], .ui-swipe-act') || (e.parentElement && e.parentElement.closest('button, a[href], [role="button"]'))) continue;
      var st = getComputedStyle(e); if (st.display === 'none' || st.position === 'absolute' || st.position === 'fixed') continue;
      var r = e.getBoundingClientRect(); if (!r.width || !r.height || (r.width >= 44 && r.height >= 44)) continue;
      var pbg = e.parentElement ? rdRgba(getComputedStyle(e.parentElement).backgroundColor) : null; if (pbg && pbg.a > 0.05 && e.parentElement.getBoundingClientRect().height < 50 && e.parentElement.children.length > 1 && [].every.call(e.parentElement.children, function (k) { return k.tagName === 'BUTTON'; })) continue; // a segment of a filled control
      if (e.parentElement && e.parentElement.closest('.ui-stepper, .ui-seg')) continue; // a stepper's minus and plus are its own 44-wide halves (21 Dec)
      var bg = rdRgba(st.backgroundColor);
      if ((bg && bg.a > 0.05) || st.backgroundImage !== 'none' || parseFloat(st.borderTopWidth) > 0.4 || parseFloat(st.borderLeftWidth) > 0.4 || (st.boxShadow && st.boxShadow !== 'none')) continue;
      todo.push([e, st, r]);
    }
    var all = [];
    for (var a = 0; a < ts.length; a++) { var ra = ts[a].getBoundingClientRect(); if (ra.width && ra.height) all.push([ts[a], ra]); }
    todo.forEach(function (x) {
      var e = x[0], st = x[1], r = x[2], dy = Math.max(0, (44 - r.height) / 2), dx = Math.max(0, (44 - r.width) / 2);
      // never grow into another control: stop half way to the nearest one
      all.forEach(function (o) {
        var q = o[1]; if (o[0] === e || o[0].contains(e) || e.contains(o[0])) return;
        if (q.right > r.left && q.left < r.right) { if (q.bottom <= r.top) dy = Math.min(dy, Math.max(0, (r.top - q.bottom) / 2 - 0.5)); else if (q.top >= r.bottom) dy = Math.min(dy, Math.max(0, (q.top - r.bottom) / 2 - 0.5)); }
        if (q.bottom > r.top && q.top < r.bottom) { if (q.right <= r.left) dx = Math.min(dx, Math.max(0, (r.left - q.right) / 2 - 0.5)); else if (q.left >= r.right) dx = Math.min(dx, Math.max(0, (q.left - r.right) / 2 - 0.5)); }
      });
      if (dy < 0.5 && dx < 0.5) return;
      if (st.display === 'inline') e.style.setProperty('display', 'inline-block');
      if (dy && e.tagName === 'INPUT') e.style.setProperty('height', (r.height + 2 * dy) + 'px');
      if (dy) { e.style.setProperty('padding-top', (parseFloat(st.paddingTop) + dy) + 'px'); e.style.setProperty('padding-bottom', (parseFloat(st.paddingBottom) + dy) + 'px'); e.style.setProperty('margin-top', (parseFloat(st.marginTop) - dy) + 'px'); e.style.setProperty('margin-bottom', (parseFloat(st.marginBottom) - dy) + 'px'); }
      if (dx) { e.style.setProperty('padding-left', (parseFloat(st.paddingLeft) + dx) + 'px'); e.style.setProperty('padding-right', (parseFloat(st.paddingRight) + dx) + 'px'); e.style.setProperty('margin-left', (parseFloat(st.marginLeft) - dx) + 'px'); e.style.setProperty('margin-right', (parseFloat(st.marginRight) - dx) + 'px'); }
      e.setAttribute('data-tapfit', '');
    });
  }
  function titleFit() {
    var scs = doc.querySelectorAll('section.ui-screen');
    for (var i = 0; i < scs.length; i++) {
      var sc = scs[i], nav = sc.querySelector('.ui-nav'), nt = nav && nav.querySelector('.ui-nav-title');
      if (!nav || !nt || !nt.textContent.trim() || sc.hidden || !nav.querySelector('.ui-navbtn.back, [data-back]')) continue;
      if (nav.classList.contains('show-title') && !nav.hasAttribute('data-auto-title')) continue;
      var page = sc.querySelector('.ui-scroll') || sc, top = page.getBoundingClientRect().top, big = false;
      var hs = page.querySelectorAll('h1, h2, .ui-largetitle, .ui-title1, .ui-title2, [class*="title"], b, strong');
      for (var j = 0; j < hs.length && !big; j++) { var h = hs[j]; if (h.closest('.ui-nav, button')) continue; var r = h.getBoundingClientRect(); if (r.height && r.top - top + page.scrollTop < 240 && parseFloat(getComputedStyle(h).fontSize) >= 20 && /[a-z]{3}/i.test(h.textContent)) big = true; }
      if (!big) { if (!nav.classList.contains('show-title')) nav.classList.add('show-title'); if (!nav.hasAttribute('data-auto-title')) nav.setAttribute('data-auto-title', ''); }
      else if (nav.hasAttribute('data-auto-title')) { nav.classList.remove('show-title'); nav.removeAttribute('data-auto-title'); }
    }
  }
  function snugSoon() { if (!snugQ) snugQ = setTimeout(function () { try { bigFit(); } catch (e) { /* fine */ } try { tabFit(); } catch (e) { /* fine */ } try { dressSettings(); } catch (e) { /* fine */ } snug(); try { hostFit(); } catch (e) { /* fine */ } try { stripFit(); } catch (e) { /* fine */ } try { titleFit(); } catch (e) { /* fine */ } try { chipsFit(); } catch (e) { /* fine */ } try { fitWords(); } catch (e) { /* fine */ } try { tapFit(); } catch (e) { /* fine */ } try { readable(); } catch (e) { /* fine */ } try { snug(); } catch (e) { /* fine */ } }, 60); }  // snug again last: fitted words can wrap and add a few points (21 Dec)
  // What the return key says, it does (22 December 2026): "done" and "search" on a one-line box close the keyboard, unless the app did
  // something with it (the box was emptied for the next thing, or another box has the cursor by now).
  doc.addEventListener('keydown', function (e) {
    var t = e.target, was; if (e.key !== 'Enter' || e.isComposing || !t || t.tagName !== 'INPUT' || !/^(?:done|search|go)$/.test(t.getAttribute('enterkeyhint') || '')) return;
    was = t.value; setTimeout(function () { if (doc.activeElement === t && t.value === was) t.blur(); }, 0);
  });
  function snugWatch() {
    try { new MutationObserver(snugSoon).observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] }); } catch (e) { /* old browser: the padding stays */ }
    window.addEventListener('resize', snugSoon); snugSoon();
  }

  // The home bar (0.43). Inside Everything a capsule of glass floats at the top right of the app (Change, the menu,
  // home). Everything says where (--host-top, --host-cap) and puts in-host on <html>. Nothing of the app may sit under
  // it: a Settings button there moves into the capsule's menu (one tap away, as a phone's mini programs have it), and
  // anything else there moves left, its row padded or itself shifted, measured as if nothing were scrolled.
  var hostN = 0, hostSent = '';
  function hostVar(n) { return parseFloat(getComputedStyle(root).getPropertyValue(n)) || 0; }
  function hostShown(el) {
    if (el.closest('[hidden]')) return false;
    var scr = el.closest('.ui-screen'); if (scr && getComputedStyle(scr).display === 'none') return false;
    var sh = el.closest('.ui-sheet'); if (sh && !sh.classList.contains('is-open')) return false;
    return true;
  }
  function hostRect(el) {
    var r = el.getBoundingClientRect(), dy = 0, p = el.parentElement;
    while (p && p !== doc.body) { if (p.scrollTop && p.scrollHeight > p.clientHeight) dy += p.scrollTop; p = p.parentElement; }
    return { left: r.left, right: r.right, top: r.top + dy, bottom: r.bottom + dy, width: r.width, height: r.height };
  }
  function hostHits(x0, top, W) {
    var out = [], all = doc.querySelectorAll('button,a,[role=button],input,select,.ui-nav-title,h1,h2,[data-act],[data-tab],[class*="streak"],[class*="pill"],.ui-tag');
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.classList.contains('ui-host-hide') || el.closest('.ui-nav.float') || !hostShown(el)) continue;
      if (el.parentElement && el.parentElement.closest('button,a,[role=button]')) continue;
      var r = hostRect(el);
      if (el.matches('h1,h2,.ui-largetitle,.ui-nav-title') && el.firstChild) { try { var rg = doc.createRange(); rg.selectNodeContents(el); var tr = rg.getBoundingClientRect(); if (tr.width) { r.right = tr.right; r.left = tr.left; r.width = tr.width; } } catch (e) { /* fine */ } }
      if (r.width < 4 || r.height < 4 || r.width > W * 0.8) continue;
      if (r.right <= x0 + 1 || r.left >= W || r.bottom <= 1 || r.top >= top - 1) continue;
      var st = getComputedStyle(el); if (st.visibility === 'hidden' || +st.opacity < 0.05) continue;
      out.push({ el: el, r: r });
    }
    return out;
  }
  function hostFree(self, x1, y1, x2, y2) {
    var xs = [x1 + 3, (x1 + x2) / 2, x2 - 3], ys = [y1 + 3, (y1 + y2) / 2, y2 - 3];
    if (y2 > innerHeight) return false;
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var e = doc.elementFromPoint(xs[i], ys[j]); if (!e || self.contains(e)) continue;
      if (e.matches('button,a,input,select,textarea,img,svg,canvas,[role=button]') || e.closest('button,a,svg,[role=button]')) return false;
      for (var k = 0; k < e.childNodes.length; k++) { var c = e.childNodes[k]; if (c.nodeType === 3 && c.textContent.trim()) return false; }
    }
    return true;
  }
  function hostTitleOf(row) {
    var h = row.querySelector('h1, .ui-largetitle'); return h && !h.closest('.ui-hosttitle') ? h : (row.querySelector('.ui-hosttitle') ? null : h);
  }
  function hostJoin(el) {
    var g = el.parentElement, only = g && g.children.length > 0;
    if (g) for (var i = 0; i < g.children.length; i++) if (!g.children[i].matches('button,a,[role=button],[data-act],.ui-host-hide')) only = false;
    if (!only) g = el;
    var row = g.parentElement; while (row && row !== doc.body && row.getBoundingClientRect().width < innerWidth * 0.6) row = row.parentElement;
    if (!row || row === doc.body) return false;
    var h = row.querySelector('h1, .ui-largetitle'); if (!h || h.contains(g) || g.contains(h)) return false;
    if (!(h.compareDocumentPosition(g) & Node.DOCUMENT_POSITION_FOLLOWING)) return false;
    var w = h.parentElement && h.parentElement.classList.contains('ui-hosttitle') ? h.parentElement : null;
    if (!w) { w = doc.createElement('div'); w.className = 'ui-hosttitle'; h.parentNode.insertBefore(w, h); w.appendChild(h); }
    g.classList.add('ui-hostjoined'); w.appendChild(g);
    return true;
  }
  function hostFit() {
    if (!root.classList.contains('in-host')) return;
    var cap = hostVar('--host-cap'), top = hostVar('--host-top'), W = innerWidth, x0 = W - cap;
    if (!cap || !top) return;
    for (var pass = 0; pass < 3; pass++) {
      var hits = hostHits(x0, top, W); if (!hits.length) break;
      hits.forEach(function (h) {
        var el = h.el, label = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
        if (/^(settings|options)$/i.test(label) && el.matches('button,a,[role=button]')) { el.classList.add('ui-host-hide'); if (!el.dataset.hostid) el.dataset.hostid = 'h' + (++hostN); el.dataset.hostlabel = 'Settings'; return; }
        var need = h.r.right - (x0 - 6); if (need <= 0) return;
        // A big title that runs under it gets a little smaller, never below 24 points.
        var fs = parseFloat(getComputedStyle(el).fontSize) || 0;
        if (fs >= 22 && !el.matches('input,select') && h.r.width > 90) {
          var ext = function () { var rr = hostRect(el); return rr.right; }, f = fs; while (f > 22 && hostHits(x0, top, W).some(function (q) { return q.el === el; })) { f -= 1; el.style.fontSize = f + 'px'; }
          if (!hostHits(x0, top, W).some(function (q) { return q.el === el; })) return;
        }
        // A button beside the title moves in right after the title's words ("Books +", "Today" with its chart), so the
        // top row is full on the left, never squeezed and never empty.
        if (!el.matches('h1,h2,.ui-largetitle,.ui-nav-title,input,select') && !el.closest('.ui-hostjoined') && hostJoin(el)) return;
        if (el.classList.contains('ui-hostjoined') || (el.parentElement && el.parentElement.classList.contains('ui-hostjoined'))) {
          // Still under the bar: the title gets a little smaller (never below 24 points); then a button that is not the
          // app's main action (add, new, log) moves into the bar's menu, by its own name.
          var w = el.closest('.ui-hosttitle'), t = w && w.querySelector('h1, .ui-largetitle'), still = function () { return hostHits(x0, top, W).some(function (q) { return q.el === el; }); };
          var shrink = function (min) { if (!t) return; var f2 = parseFloat(getComputedStyle(t).fontSize) || 0; while (f2 > min && still()) { f2 -= 1; t.style.fontSize = f2 + 'px'; } };
          shrink(28); if (!still()) return;
          if (!/\b(add|new|log|start)\b|\d/i.test(label) && label.length <= 24) { el.classList.add('ui-host-hide'); if (!el.dataset.hostid) el.dataset.hostid = 'h' + (++hostN); el.dataset.hostlabel = label.charAt(0).toUpperCase() + label.slice(1); if (t) { var keep = t.style.fontSize; t.style.fontSize = ''; if (hostHits(x0, top, W).some(function (q) { return q.el === t || (q.el.closest && q.el.closest('.ui-hosttitle') === w); })) t.style.fontSize = keep; } return; }
          shrink(22);
          return;
        }
        // Anything else there is the app's own to place; tests/apps.py fails anything left under the bar.
      });
    }
    var items = [], seen = {}, hid = doc.querySelectorAll('.ui-host-hide[data-hostid]');
    for (var i = 0; i < hid.length; i++) { var e = hid[i], l = e.dataset.hostlabel || 'Settings'; if (!hostShownIgnoringHide(e)) continue; if (seen[l]) continue; var scr = e.closest('.ui-screen'); if (scr && scr !== top_() && !scr.contains(top_())) continue; seen[l] = 1; items.push({ id: e.dataset.hostid, label: l }); }
    items.sort(function (a, b) { return (a.label === 'Settings') - (b.label === 'Settings'); });
    var msg = JSON.stringify(items);
    if (msg !== hostSent) { hostSent = msg; try { parent.postMessage({ __host: 1, op: 'menu', v: items }, '*'); } catch (e2) { /* fine */ } }
  }
  // The strip above the app (0.45, Julian, 16 December). Everything shows the app's name on the left of the strip and a
  // settings button on its right, so inside the app: a heading that only repeats the app's name goes, a Settings button
  // in a corner hands itself to the strip's button (a Settings tab stays where it is, and the strip's button opens it),
  // and the app's settings end with Report and Remove, which Everything does.
  var stripSent = '';
  function isGear(b) {
    var u = b.querySelector('use'), h = u && (u.getAttribute('href') || u.getAttribute('xlink:href') || '');
    if (h && /gear|cog|setting/i.test(h)) return true;
    var p = b.querySelector('svg path'); return !!(p && /^M9\.9 4\.6/.test(String(p.getAttribute('d') || '').trim()));
  }
  function stripFit() {
    if (!root.classList.contains('in-strip')) return;
    var name = String(doc.title || '').trim().toLowerCase();
    if (name) {
      var hs = doc.querySelectorAll('.ui-largetitle, h1');
      for (var i = 0; i < hs.length; i++) {
        var h = hs[i]; if (h.closest('.ui-settings, .ui-sheet, .ui-sethead')) continue;
        var same = String(h.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase() === name;
        // A title that was the app's name for a moment and says something else since is a title again (22 December 2026: "Running" became
        // "First 5K" after the first look, and in a quicker browser the page had no title at all).
        if (!same && h.classList.contains('ui-host-named')) { h.classList.remove('ui-host-named'); if (h.parentElement) h.parentElement.classList.remove('ui-host-namedrow'); }
        if (!h.classList.contains('ui-host-named') && same) { h.classList.add('ui-host-named'); var pr = h.parentElement, ps = pr && getComputedStyle(pr); if (ps && /flex/.test(ps.display) && /^row/.test(ps.flexDirection)) pr.classList.add('ui-host-namedrow'); }
      }
    }
    var bs = doc.querySelectorAll('button, a, [role=button], [role=tab]'), first = null, firstTop = null;
    for (var j = 0; j < bs.length; j++) {
      var b = bs[j], l = String(b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim();
      if (!(/^(app )?settings$|^options$|^preferences$/i.test(l) || (!l && isGear(b))) || b.closest('.ui-settings, .ui-sheet, .ui-row, .ui-list')) continue;
      if (!b.dataset.hostid) b.dataset.hostid = 'h' + (++hostN);
      if (!b.closest('.ui-tabbar, nav[role=tablist], [role=tablist]') && !b.classList.contains('ui-host-hide')) b.classList.add('ui-host-hide');
      if (!first) first = b;
      var sc = b.closest('.ui-screen'); if (!firstTop && (!sc || sc === top_() || sc.contains(top_()))) firstTop = b;
    }
    // A bar at the top of a screen that is not opened from another (no back button) only repeats what the strip above
    // already says (Julian, 17 December: a light band under the strip, and "Today" sliding under it when scrolled). A
    // floating one goes; a fixed one goes when nothing is left in it to tap, and otherwise keeps its buttons but not its title.
    var navs = doc.querySelectorAll('.ui-nav');
    for (var v = 0; v < navs.length; v++) {
      var nv = navs[v]; if (nv.closest('.ui-sheet') || nv.querySelector('.back, [data-back], [aria-label="Back"], [aria-label="back"]')) continue;
      var live = Array.prototype.some.call(nv.querySelectorAll('button, a, [role=button]'), function (x) { return !x.classList.contains('ui-host-hide') && getComputedStyle(x).display !== 'none'; });
      var want = nv.classList.contains('float') || !live ? 'ui-host-navoff' : 'ui-host-notitle'; if (!nv.classList.contains(want)) nv.classList.add(want);
    }
    // The strip's button goes straight to the app's settings only when they are a settings screen the kit can end with
    // Report and Remove; otherwise Everything's own sheet opens with the app's settings as its first row.
    var pick = firstTop || first, msg = pick ? JSON.stringify([{ id: pick.dataset.hostid, label: doc.querySelector('.ui-settings .ui-scroll') ? 'Settings' : 'App settings' }]) : '[]';
    if (msg !== stripSent) { stripSent = msg; try { parent.postMessage({ __host: 1, op: 'menu', v: JSON.parse(msg) }, '*'); } catch (e) { /* fine */ } }
    var sets = doc.querySelectorAll('.ui-settings');
    for (var k = 0; k < sets.length; k++) {
      var scroll = sets[k].querySelector('.ui-scroll'); if (!scroll || scroll.querySelector('.ui-hostrows')) continue;
      var g = doc.createElement('div'); g.className = 'ui-section ui-hostrows';
      g.innerHTML = '<div class="ui-list">' +
        (root.classList.contains('can-remind') ? '<button class="ui-row" type="button" data-hostop="remind"><span class="ui-row-main"><span class="ui-row-title">Daily reminder</span></span></button>' : '') +
        '<button class="ui-row" type="button" data-hostop="report"><span class="ui-row-main"><span class="ui-row-title">Report this app</span></span></button>' +
        '<button class="ui-row danger" type="button" data-hostop="remove"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Remove this app</span></span></button></div>';
      var last = scroll.lastElementChild; scroll.appendChild(g);
      g.addEventListener('click', function (e) { var r = e.target.closest('[data-hostop]'); if (r) try { parent.postMessage({ __host: 1, op: r.getAttribute('data-hostop') }, '*'); } catch (x) { /* fine */ } });
    }
  }
  function hostShownIgnoringHide(e) { var scr = e.closest('.ui-screen'); return !(scr && (scr.hidden || scr.closest('[hidden]'))) && !e.closest('.ui-sheet:not(.is-open)'); }
  function top_() { var all = doc.querySelectorAll('.ui-screen'), best = null; for (var i = 0; i < all.length; i++) if (getComputedStyle(all[i]).display !== 'none' && !all[i].hidden) best = all[i]; return best || doc.body; }
  window.addEventListener('host-inset', function () { hostSent = ''; snugSoon(); });
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.__host !== 1 || d.op !== 'tap') return;
    var el = doc.querySelector('[data-hostid="' + String(d.v).replace(/[^a-z0-9]/gi, '') + '"]'); if (el) el.click();
  });
  if (doc.body) snugWatch(); else doc.addEventListener('DOMContentLoaded', snugWatch);

  // Asking before anything that wipes their data (Julian, 15 December: "Delete everything" went at the first tap). A control
  // with data-confirm="What will go" asks in a sheet first; Undo still follows.
  var confirmEl = null, confirmGo = null;
  function confirmSheet(o, onOk) {
    if (!confirmEl) {
      confirmEl = doc.createElement('div'); confirmEl.className = 'ui-sheet ui-confirm'; confirmEl.hidden = true; confirmEl.setAttribute('role', 'dialog');
      confirmEl.innerHTML = '<div class="ui-sheet-grab"></div><div class="ui-sheet-body"><div class="ui-pad"><div class="ui-confirm-ic">' + icon('delete') + '</div><h2 class="ui-confirm-t"></h2><p class="ui-confirm-p"></p><button class="ui-btn block ui-confirm-ok" type="button"></button><button class="ui-btn gray block ui-confirm-no" type="button">Cancel</button></div></div>';
      doc.body.appendChild(confirmEl);
      confirmEl.querySelector('.ui-confirm-no').onclick = function () { closeSheet(); };
      confirmEl.querySelector('.ui-confirm-ok').onclick = function () { var go = confirmGo; confirmGo = null; closeSheet(); if (go) setTimeout(go, 220); };
    }
    confirmEl.querySelector('.ui-confirm-t').textContent = o.title || 'Delete everything?';
    confirmEl.querySelector('.ui-confirm-p').textContent = o.text || 'This clears everything in this app on this phone. You can undo it straight after.';
    confirmEl.querySelector('.ui-confirm-ok').textContent = o.ok || 'Delete everything';
    confirmGo = onOk; openSheet(confirmEl);
  }
  doc.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('[data-confirm]'); if (!el) return;
    if (el._confirmed) { el._confirmed = false; return; }
    e.preventDefault(); e.stopImmediatePropagation();
    // The question and its button say what was tapped: deleting one habit asked "Delete everything?" (22 December 2026)
    var own = (((el.querySelector('.ui-row-title') || el).textContent || '').trim() || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').replace(/[.?]+$/, ''); if (own.length > 28) own = '';
    confirmSheet({ title: el.getAttribute('data-confirm-title') || (own ? own + '?' : 'Delete this?'), text: el.getAttribute('data-confirm'), ok: el.getAttribute('data-confirm-ok') || own || 'Delete' }, function () { el._confirmed = true; el.click(); });
  }, true);

  // Motion: a segmented control's choice slides to where it is tapped, and a number that changes rolls to its new value
  // (anything with class ui-roll or ui-bignum, or data-roll).
  function segThumbs() {
    var segs = doc.querySelectorAll('.ui-seg');
    for (var i = 0; i < segs.length; i++) {
      var sg = segs[i], on = sg.querySelector('button.on'); if (!sg.offsetParent) continue;
      var th = sg.querySelector(':scope > .ui-seg-thumb');
      if (!on) { if (th) th.style.opacity = '0'; continue; }
      if (!th) { th = doc.createElement('span'); th.className = 'ui-seg-thumb'; th.setAttribute('aria-hidden', 'true'); sg.appendChild(th); sg.classList.add('has-thumb'); /* last, so that the first child stays the first choice for an app that counts them */ th.style.transition = 'none'; }
      var x = on.offsetLeft, w = on.offsetWidth;
      if (th._x !== x || th._w !== w) { th.style.transform = 'translateX(' + x + 'px)'; th.style.width = w + 'px'; th.style.opacity = '1'; th._x = x; th._w = w; if (th.style.transition === 'none') { void th.offsetWidth; th.style.transition = ''; } }
    }
  }
  // One side margin in an app the AI wrote (24 December 2026, Sweet Stock on the live link: its search box stood at 32 points and its rows at 48, under a
  // title at 16). A list or a search box brings the side margin with it; where the box round it has that margin already, it is not given twice.
  function sides() {
    if (root.getAttribute('data-ai') !== '1') return;
    $$all('.ui-list, .ui-search').forEach(function (el) {
      var p = el.parentElement, sc = el.closest('.ui-screen, .ui-sheet'); if (!p || !sc || !el.offsetParent || el.hasAttribute('data-in')) return;
      var c = getComputedStyle(p), side = parseFloat(getComputedStyle(el).marginLeft) || 0, at = p.getBoundingClientRect().left - sc.getBoundingClientRect().left + parseFloat(c.borderLeftWidth) + parseFloat(c.paddingLeft);
      if (at >= 14 && at <= 26 && (side >= 14 || el.classList.contains('ui-plain')) && side <= 26) el.setAttribute('data-in', '');
    });
  }
  var rollWas = typeof WeakMap === 'function' ? new WeakMap() : null;
  function rolls(muts) {
    if (!rollWas || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var seen = [];
    for (var i = 0; i < muts.length; i++) {
      var n = muts[i].target, el = n.nodeType === 1 ? n : n.parentElement;
      el = el && el.closest ? el.closest('.ui-roll, .ui-bignum, [data-roll]') : null;
      if (!el || seen.indexOf(el) >= 0) continue; seen.push(el);
      var txt = el.textContent, was = rollWas.get(el), now = Date.now(), last = el._rollAt || 0; rollWas.set(el, txt);
      if (was === undefined || was === txt) continue;
      el._rollAt = now; if (now - last < 1500) continue; // a clock ticking: no roll every second
      var a = parseFloat(String(was).replace(/[^\d.\-]/g, '')), b = parseFloat(String(txt).replace(/[^\d.\-]/g, ''));
      var cls = isFinite(a) && isFinite(b) && b < a ? 'ui-rolled-down' : 'ui-rolled-up';
      el.classList.remove('ui-rolled-up', 'ui-rolled-down'); void el.offsetWidth; el.classList.add(cls);
    }
  }
  function motionWatch() {
    try {
      new MutationObserver(function (m) { rolls(m); requestAnimationFrame(function () { sides(); segThumbs(); }); }).observe(doc.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    } catch (e) { /* old browser: no motion */ }
    window.addEventListener('resize', segThumbs); setTimeout(function () { sides(); segThumbs(); }, 50);
    $$all('.ui-roll, .ui-bignum, [data-roll]').forEach(function (el) { if (rollWas) rollWas.set(el, el.textContent); });
  }
  function $$all(q) { return Array.prototype.slice.call(doc.querySelectorAll(q)); }
  if (doc.body) motionWatch(); else doc.addEventListener('DOMContentLoaded', motionWatch);

  /* ---------- parts that draw from data (22 December 2026, orders E, step 6) ----------
     What the AI writes most often by hand in an app of its own: a sheet with a form (its boxes, filling them in, reading them, Save,
     Cancel, Delete with Undo: about 3,000 letters each), rows from a list, and chips to choose from. Here the app says what it has, and
     the kit draws it with the parts there are. The words in every one of them are plain text: nothing they typed is ever markup.

     UI.rows('foods', S.food, f => ({title: f.n, sub: f.who, value: gbp(f.p), icon: 'cup'}), {tap: openFood, from: S.food, done: draw, gone: 'Dish removed', empty: 'No dishes yet.'})
     UI.chips('flt', [['all', 'All'], ['buy', 'Still to buy']], flt, v => { flt = v; draw(); })
     UI.form({words: ['Add a dish', 'Edit dish', 'Delete dish', 'Dish removed'], of: f, fresh: {id: nid(), m: 'Pudding'}, into: S.food, done: draw,
       boxes: [['n', 'Dish', {hint: 'Roast potatoes', need: 'Add a dish first'}], ['m', 'Which meal', {pick: MEALS}], ['p', 'Price', {type: 'number'}]]})
     UI.drop(S.food, f, draw, 'Dish removed')  takes one thing out of its list, and puts it back on Undo */
  function drop(from, thing, done, said) {
    var i = from.indexOf(thing); if (i < 0) return;
    from.splice(i, 1); done();
    toast(said || 'Deleted', { undo: function () { from.splice(Math.min(i, from.length), 0, thing); done(); } });
  }

  /* things: what to show, already in order. row(thing): {title, sub, value, icon, tick, cls}. tick: true or false, a round box to tick in
     the place of an icon. o.tap(thing): the row was tapped. o.lead(thing): its icon or its box was, which then is a button of its own. o.group(thing): words that stand above the first of each group.
     o.from: the list the things live in, and with it each row swipes to delete, with Undo; o.done(): save and draw again; o.gone: what is
     said then. o.empty: words for when there is nothing. */
  function rows(id, things, row, o) {
    var el = $(id), was, open = '<div class="ui-list ui-rows' + (o && o.plain ? ' ui-plain' : '') + '">'; o = o || {};
    el.innerHTML = !things.length ? (o.empty ? '<p class="ui-subhead ui-pad">' + esc(o.empty) + '</p>' : '') : things.map(function (t, i) {
      var r = row(t), n = ' type="button" data-i="' + i + '"', all = o.tap && !o.lead, g = o.group ? o.group(t) : '', head = i && g === was ? '' : (i ? '</div>' : '') + (g ? '<h3 class="ui-footnote ui-rows-head">' + esc(g) + '</h3>' : '') + open;
      was = g;
      var box = r.tick != null, pic = box ? '<span class="ui-tick' + (r.tick ? ' on' : '') + '">' + icon('check') + '</span>' : r.icon ? icon(r.icon) : '', aria = box ? ' role="checkbox" aria-checked="' + !!r.tick + '"' : '';
      var words = '<span class="ui-row-title">' + esc(r.title) + '</span>' + (r.sub ? '<span class="ui-row-sub">' + esc(r.sub) + '</span>' : '');
      var h = (all ? '<button data-tap' + n + aria : '<div') + ' class="ui-row' + (pic ? ' has-icon' : '') + (r.tick ? ' is-done' : '') + (r.cls ? ' ' + r.cls : '') + '">'
        + (!pic ? '' : o.lead ? '<button data-lead' + n + aria + ' class="ui-row-icon" aria-label="' + esc(o.leadSay || r.title) + '">' + pic + '</button>' : '<span class="ui-row-icon">' + pic + '</span>')
        + (all || !o.tap ? '<span class="ui-row-main">' + words + '</span>' : '<button data-tap' + n + ' class="ui-row-main">' + words + '</button>')
        + (r.value == null || r.value === '' ? '' : '<span class="ui-row-value">' + esc(r.value) + '</span>') + (all ? '</button>' : '</div>');
      return head + (o.from ? '<div class="ui-swipe"><button type="button" class="ui-swipe-act">Delete</button><div class="ui-swipe-row">' + h + '</div></div>' : h);
    }).join('') + '</div>';
    [].forEach.call(el.querySelectorAll('.ui-swipe'), function (w, i) { swipeRow(w, function () { drop(o.from, things[i], o.done, o.gone); }); });
    el.onclick = function (e) {
      var b = e.target.closest('[data-tap], [data-lead]'); if (!b) return;
      (b.hasAttribute('data-tap') ? o.tap : o.lead)(things[+b.getAttribute('data-i')]);
    };
  }

  /* options: [value, words], or words alone. chosen: one value, or a list of them when several count. pick(chosen): after each tap. */
  function chips(id, options, chosen, pick) {
    var el = $(id), many = Array.isArray(chosen), val = function (x) { return Array.isArray(x) ? x[0] : x; };
    el.classList.add('ui-chips');
    el.innerHTML = options.map(function (x) { return '<button type="button" class="ui-chip">' + esc(Array.isArray(x) ? x[1] : x) + '</button>'; }).join('');
    var paint = function () { [].forEach.call(el.children, function (b, i) { var v = val(options[i]), on = many ? chosen.indexOf(v) >= 0 : chosen === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
    [].forEach.call(el.children, function (b, i) {
      b.onclick = function () {
        var v = val(options[i]), k = many ? chosen.indexOf(v) : 0;
        if (!many) chosen = v; else if (k < 0) chosen.push(v); else chosen.splice(k, 1);
        paint(); if (pick) pick(chosen);
      };
    });
    paint();
  }

  /* A sheet that asks for one thing. words: [title when new, title when not, the delete button, what is said after it]. of: the thing being
     changed, or nothing. fresh: what a new one starts with. start: what the boxes start with, when that is not the thing itself. into: the list it goes in. done(thing, isNew): save and draw again. say: a line at
     the top. check(v): words when it cannot be saved yet, or [key, words] to point at a box. save(v, of): instead of into, to put it away yourself.
     boxes: [key, label, {hint, need: words when left empty, type: 'text' (also number, money, date, time, datetime-local) or 'note',
     pick: options (one), picks: options (several), step: [least, most, by]}]. Numbers are saved as numbers. */
  var formEl = null;
  function form(o) {
    if (!formEl) {
      formEl = doc.createElement('div'); formEl.className = 'ui-sheet'; formEl.id = 'ui-form'; formEl.hidden = true; formEl.setAttribute('role', 'dialog');
      formEl.innerHTML = '<div class="ui-sheet-grab"></div><div class="ui-sheet-head"><button type="button" class="ui-navbtn">Cancel</button><h2></h2><button type="button" class="ui-navbtn strong">Save</button></div><div class="ui-sheet-body"><div class="ui-pad"></div></div>';
      doc.body.appendChild(formEl); formEl.querySelector('.ui-navbtn').onclick = function () { closeSheet(formEl); };
    }
    var w = o.words, start = o.start || o.of || o.fresh || {}, v = {}, box = formEl.querySelector('.ui-pad'), at = {};
    for (var k in start) v[k] = Array.isArray(start[k]) ? start[k].slice() : start[k];
    formEl.querySelector('h2').textContent = o.of ? w[1] : w[0];
    box.innerHTML = o.say ? '<p class="ui-subhead">' + esc(o.say) + '</p>' : '';
    o.boxes.forEach(function (b) {
      var key = b[0], q = b[2] || {}, num = q.type === 'number' || q.type === 'money', el;
      var lab = doc.createElement('label'); lab.className = 'ui-footnote ui-form-lab'; lab.textContent = b[1]; lab.htmlFor = 'ui-form-' + key; box.appendChild(lab);
      if (q.pick || q.picks) {
        el = doc.createElement('div'); box.appendChild(el);
        chips(el, q.pick || q.picks, q.picks ? (v[key] = v[key] || []) : v[key], function (x) { v[key] = x; });
      } else if (q.step) {
        if (v[key] == null) v[key] = q.step[0];
        el = doc.createElement('div'); el.className = 'ui-stepper'; el.innerHTML = '<button type="button" aria-label="Less">\u2212</button><span></span><button type="button" aria-label="More">+</button>'; box.appendChild(el);
        var show = function () { el.children[1].textContent = v[key]; }, by = function (d) { return function () { v[key] = Math.min(q.step[1], Math.max(q.step[0], +(+v[key] + d * (q.step[2] || 1)).toFixed(4))); show(); }; };
        el.children[0].onclick = by(-1); el.children[2].onclick = by(1); show();
      } else {
        el = doc.createElement(q.type === 'note' ? 'textarea' : 'input'); el.className = 'ui-input'; el.autocomplete = 'off';
        if (q.type === 'note') { el.rows = 4; el.style.cssText = 'height:auto;padding-top:12px'; } else el.type = num ? 'text' : q.type || 'text';
        if (num) el.inputMode = 'decimal';
        el.placeholder = q.hint || ''; el.value = v[key] == null || (num && !v[key]) ? '' : v[key];
        el.oninput = function () { v[key] = num ? parseFloat(el.value.replace(/[^\d.-]/g, '')) || 0 : el.value.trim(); }; box.appendChild(el);
      }
      el.id = 'ui-form-' + key; at[key] = el;
    });
    formEl.querySelector('.strong').onclick = function () {
      for (var i = 0; i < o.boxes.length; i++) { var q = o.boxes[i][2] || {}, x = v[o.boxes[i][0]]; if (q.need && (x == null || x === '' || x === 0 || x.length === 0)) return need(at[o.boxes[i][0]], q.need); }
      var bad = o.check && o.check(v); if (bad) return need(Array.isArray(bad) ? at[bad[0]] : null, Array.isArray(bad) ? bad[1] : bad);
      closeSheet(formEl);
      if (o.save) return o.save(v, o.of);
      if (o.of) Object.assign(o.of, v); else o.into.push(v);
      o.done(o.of || v, !o.of);
    };
    if (o.of && o.into && w[2]) {
      var del = doc.createElement('button'); del.type = 'button'; del.className = 'ui-btn danger block'; del.style.marginTop = '32px'; del.textContent = w[2]; box.appendChild(del);
      del.onclick = function () { closeSheet(formEl); drop(o.into, o.of, o.done, w[3]); };
    }
    openSheet(formEl);
  }

  window.UI = { rows: rows, chips: chips, form: form, drop: drop, on: featOn, features: function () { return FEATS.map(function (f) { return { id: f.id, label: f.label, on: !OFF[f.id] }; }); }, confirm: confirmSheet, need: need, ymd: ymd, calendar: calendar, week: week, streak: streak, dots: dots, milestone: milestone, bars: bars, line: line, theme: theme, palette: palette, contrast: contrast, icon: icon, store: store, show: show, panes: panes, push: push, pop: pop, top: top, sheet: openSheet, close: closeSheet, awake: awake, copy: copy, toast: toast, swipeRow: swipeRow, deck: deck, ring: ring, count: count, esc: esc, say: say, canSay: canSay, sw: sw, stack: function () { return stack.slice(); } };
  theme();
  if (doc.body) sprite(); else doc.addEventListener('DOMContentLoaded', sprite);
  doc.addEventListener('DOMContentLoaded', function () { setTimeout(seed, 0); });
})();
