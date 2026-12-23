"""Calories. It recalled Cal AI (kit/models/calories.html was measured against it): black on off-white, a week of ringed dates, a white card with
one big number and a black ring round a flame, three smaller ring cards for protein, carbs and fat, a flame with a count in the corner and a round
black plus at the bottom right. All of those go. Ours is a loaf: the whole loaf is the day, what you eat is cut off its end, what stands on the
board is what is left."""

LOAF = r"""
""" + r"""__LOAF__"""

EDITS = [
    ("IDEA: Snap, say or search what you eat, and see what's left for today.", "IDEA: Your day as a loaf of bread. Snap, say or search what you eat, and see what's left on the board."),
    ('PALETTE: #f6f6f3, #111111, #ffffff, #111111, #e5484d', 'PALETTE: #f6f2f5, #8a2250, #ffffff, #2b1620, #d0893c'),
    ('data-seed="#111111" data-mood="light"', 'data-seed="#8a2250" data-mood="light"'),
    ('data-pin="bg:#f6f6f3;surface:#ffffff;surface2:#ffffff;ink:#111111;ink2:#6b6b6f;ink3:#a1a1a6;line:#e6e6e2;fill:#efefeb;fill2:#e2e2dd;accent:#111111;accent-soft:#ececea;accent-ink:#ffffff"',
     'data-pin="bg:#f6f2f5;surface:#ffffff;surface2:#ffffff;ink:#2b1620"'),
    ('<meta name="theme-color" content="#f6f6f3">', '<meta name="theme-color" content="#f6f2f5">'),
    ('"say": "What is left of each, as three rings under your calories"', '"say": "What is left of each, in ten crumbs under your calories"'),
    # the top: the day itself is the title, and the days before it are small and plain
    ("""          <h1 class="cl-brand ui-largetitle"><span data-appname>Calories</span></h1>
          <div class="cl-topacts">
""", """          <div class="cl-dayrow"><h1 class="cl-name"><span data-appname>Calories</span></h1><h2 class="ui-largetitle"><button type="button" id="day-pick"><span id="day-name">Today</span><span data-i="down"></span></button></h2></div>
          <div class="cl-topacts">
            <button class="ui-navbtn" type="button" id="to-today" hidden>Today</button>
"""),
    ("""        <div id="week"></div>
        <div class="cl-dayrow"><h2><button type="button" id="day-pick"><span id="day-name">Today</span><span data-i="down"></span></button></h2><button class="ui-navbtn" type="button" id="to-today" hidden>Today</button></div>
        <div id="hero"></div>
        <div class="cl-trio ui-trio" id="trio"></div>
""", """        <div id="hero"></div>
        <div class="cl-trio ui-trio" id="trio"></div>
        <div id="week"></div>
"""),
    ("$('#day-name').textContent = name;", "$('#day-name').textContent = isT || name === 'Yesterday' ? name : nice(k, { weekday: 'short', day: 'numeric', month: 'long' });"),
    # the loaf
    ("""        '<div class="ui-ring" id="hero-ring"><div>' + icon('flame', 'lg cl-ringic') + '</div></div></div>';""", """        '<span class="cl-board" id="hero-loaf"></span></div>';"""),
    ("""      UI.ring($('#hero-ring'), b ? t.k / b : 0, 96, 10, over ? 'var(--warn)' : null);""", """      cutTo(b ? left / b : 0);"""),
    ("""<span class="cl-dash">' + icon('fork') + '</span></div>';""", """<span class="cl-board">' + loaf(1) + '</span></div>';"""),
    ("""  function flipShow() {""", LOAF + """
  var stood = null, cutting = 0; // how much of the loaf stands on the screen now
  function cutTo(left) {
    left = Math.max(0, Math.min(1, left)); cancelAnimationFrame(cutting);
    var from = stood, t0 = 0, put = function (v) { stood = v; var el = $('#hero-loaf'); if (el) el.innerHTML = loaf(v); };
    if (from == null || Math.abs(from - left) < .004 || matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('ui-still')) { put(left); return; }
    put(from);
    cutting = requestAnimationFrame(function step(now) { t0 = t0 || now; var k = Math.min(1, (now - t0) / 620); put(from + (left - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) cutting = requestAnimationFrame(step); });
  }
  function flipShow() {"""),
    # protein, carbs and fat: ten crumbs each, as many as are left
    ("""<div class="ui-ring cl-mring" data-ring="' + m[0] + '"><div>' + m[3] + '</div></div></div>';""", """' + crumbs(g ? (eaten ? e / g : (g - e) / g) : 0, m[2]) + '</div>';"""),
    ("""    M.forEach(function (m) { var g = S.goal ? num(S.goal[m[0]]) : 0; UI.ring($('#trio [data-ring="' + m[0] + '"]'), g ? t[m[0]] / g : 0, 58, 6, 'var(--' + m[2] + ')'); });
""", ''),
    ("""  function macroChips(v) {""", """  function crumbs(part, key) {
    var n = Math.max(0, Math.min(10, part > 0 ? Math.max(1, Math.round(part * 10)) : 0)), o = '';
    for (var i = 0; i < 10; i++) o += '<i' + (i < n ? ' class="on"' : '') + '></i>';
    return '<span class="cl-crumbs" style="--k:var(--' + key + ')" aria-hidden="true">' + o + '</span>';
  }
  function macroChips(v) {"""),
    # the week keeps how much of each day was eaten, as a line under its date
    ("    var name = isT ? 'Today' : k === add(today(), -1)", """    $$('#week [data-d]').forEach(function (d) { var s = sums(d.getAttribute('data-d')), part = !s.n ? 0 : S.goal ? s.k / Math.max(1, budget(s)) : 1; d.style.setProperty('--part', Math.round(Math.min(1, part) * 100) + '%'); if (part > 1) d.style.setProperty('--line-c', 'var(--warn)'); });
    var name = isT ? 'Today' : k === add(today(), -1)"""),
    # first open: the whole loaf
    ("$('#ob-art').innerHTML = obArt();", "$('#ob-art').innerHTML = loaf(1);"),
    # days in a row: words, not a flame
    ("""    $('#streak').innerHTML = ART.flame + '<span>' + r.n + '</span>';""", """    $('#streak').innerHTML = '<span>' + r.n + (r.n === 1 ? ' day' : ' days') + '</span>';"""),
    # the button that logs food says so
    ("""  $('#fab').innerHTML = icon('add');""", """  $('#fab').innerHTML = icon('add') + '<span>Food</span>';"""),
    ("""b.innerHTML = icon('add'); b.onclick = function () { V.day = today(); openLog(null); }; });""", """b.innerHTML = icon('add') + '<span>Food</span>'; b.onclick = function () { V.day = today(); openLog(null); }; });"""),
]

CSS = """
:root { --pro: #b3324a; --carb: #c98a1b; --fat: #4c7a5d; --lift: none; --flame: #c2661c; --bd: #cfab84; }
:root[data-dark] { --pro: #e56a80; --carb: #e0a63e; --fat: #7fb294; --bd: #6d4d31; }
.cl-top { padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.cl-name { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); } /* the bar above the app says its name; here the day is the title */
.cl-dayrow { padding: 0; min-width: 0; }
.cl-dayrow h2 { font: 800 34px/41px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; }
.cl-top:has(#to-today:not([hidden])) h2 { font-size: 24px; letter-spacing: -0.025em; }
.cl-top:has(#to-today:not([hidden])) .cl-streak { display: none; }
.cl-topacts .ui-navbtn { font-size: 16px; font-weight: 600; padding: 0 4px; }
.cl-streak { background: none; padding: 0 4px; font: 600 15px/1 var(--ui-font); color: var(--ink2); }
.cl-gear { background: none; }
/* the number, and the loaf on its board across the page */
#hero .ui-hero { display: block; background: none; box-shadow: none; padding: 14px 0 0; border-radius: 0; }
.cl-heromain { display: block; }
.cl-heromain .ui-hero-num { display: inline; font: 800 60px/1 var(--ui-display); letter-spacing: -0.045em; color: var(--accent); }
.cl-heromain .ui-hero-lab { display: inline; margin: 0 0 0 9px; font: 600 17px/22px var(--ui-font); color: var(--ink); }
.cl-herosub { gap: 18px; margin-top: 8px; font: 500 15px/20px var(--ui-font); }
.cl-herosub > span { flex-direction: row; gap: 5px; }
.cl-herosub b { font: 600 15px/20px var(--ui-font); }
.cl-board { display: block; margin-top: 10px; }
.cl-loaf { display: block; width: 100%; height: auto; overflow: visible; }
.cl-loaf .bd { fill: var(--bd); }
.cl-goalset { max-width: 330px; }
/* protein, carbs and fat, on the page itself */
.cl-trio { margin-top: 18px; gap: 18px; }
.cl-trio .ui-mini, :root[data-dark] .cl-trio .ui-mini { background: none; box-shadow: none; padding: 0; gap: 2px; border-radius: 0; }
.cl-crumbs { display: grid; grid-template-columns: repeat(5, 9px); gap: 5px 6px; margin-top: 8px; }
.cl-crumbs i { width: 9px; height: 9px; border-radius: 50%; background: var(--fill2); }
.cl-crumbs i:nth-child(3n) { border-radius: 46% 54% 58% 42%; }
.cl-crumbs i.on { background: var(--k); }
/* the last seven days, each a small slice with as much of it as was eaten */
#week { margin: 26px var(--side) 0; padding: 10px 6px 8px; background: var(--surface); border-radius: var(--r-card); }
.ui-wring { width: 34px; height: 40px; place-items: start center; }
.ui-wring i { height: 32px; display: grid; place-items: center; }
.ui-wday .ui-wring::before { inset: 0 1px auto; height: 32px; }
.ui-wday.sel .ui-wring::before { content: none; }
.ui-wday.sel .ui-wring i { width: 32px; border-radius: 50%; background: var(--accent); }
.ui-wring::after { content: ""; position: absolute; left: 5px; right: 5px; bottom: 0; height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--line-c, var(--accent)) var(--part, 0%), var(--fill2) var(--part, 0%)); }
.ui-wday .ui-wring svg:not(.ui-i) { display: none; }
.ui-wday.none .ui-wring::after { opacity: .5; }
.cl-ob { gap: 12px; }
.cl-ob-art { width: min(360px, 90vw); aspect-ratio: auto; margin-bottom: 26px; }
.cl-ob-how { gap: 20px; margin-top: 30px; }
@media (max-height: 700px) { .cl-ob-art { width: min(270px, 70vw); margin-bottom: 14px; } .cl-ob-how { gap: 14px; margin-top: 16px; } }
/* the button at the foot is a word, not a round plus */
.ui-screen .ui-fab.in-bar { width: auto; height: 44px; padding: 0 17px 0 12px; display: flex; align-items: center; gap: 5px; border-radius: 22px; font: 600 16px/1 var(--ui-font); bottom: calc(9px + var(--safe-bottom)); }
html .ui-screen .ui-fab.in-bar { box-shadow: none; }
.ui-fab.in-bar svg.ui-i { width: 20px; height: 20px; }
.ui-screen:has(> .ui-fab.in-bar) > .ui-tabbar { padding-right: 124px; }
"""
import os as _os
_loaf = open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'loaf.js'), encoding='utf-8').read().rstrip()
EDITS = [tuple(x.replace('__LOAF__', _loaf) if isinstance(x, str) else x for x in e) for e in EDITS]
