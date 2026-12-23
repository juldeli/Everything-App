"""Focus. It recalled Forest: a green page, a plant in a pot inside a ring that fills as the time runs, a plant that dies when you leave, and a garden of
square turf on a floating block of earth with one plant for each session. All of those go; how it works stays (something is made while you focus, and
lost if you leave). Ours is a potter's wheel: a lump of clay is drawn up into a cup, a jug, a teapot, the pots stand on your shelves, and a pot left
alone falls in. (Knitting was the first idea: Focus Friend has it.)"""
import os
_here = os.path.dirname(os.path.abspath(__file__))
_read = lambda f: open(os.path.join(_here, f), encoding='utf-8').read().rstrip('\n')
_src = open(os.path.join(_here, '..', 'models', 'focus.html'), encoding='utf-8').read()


def _cut(a, b):  # the piece of the app from one line up to another, as it is there now
    i = _src.index(a)
    return _src[i:_src.index(b, i)]


SHELF = """  // the pots on their shelves: one for each session, in the order they were made
  function island(list) {
    var k = list.length, n = k <= 8 ? 4 : k <= 15 ? 5 : k <= 24 ? 6 : 7, cap = n * 4, shown = list.slice(-cap), more = k > cap, rows = Math.max(2, Math.ceil(shown.length / n));
    var W = 340, cell = (W - 28) / n, sc = Math.min(.62, cell / 112), RH = Math.round(150 * sc + 22), H = 12 + rows * RH + (more ? 26 : 10), f = function (v) { return (+v).toFixed(1); };
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (k ? k + (k === 1 ? ' pot' : ' pots') : 'Empty shelves') + '">';
    for (var r = 0; r < rows; r++) {
      var y = 12 + (r + 1) * RH - 14;
      o += '<path d="M10 ' + y + 'H330V' + (y + 7) + 'H10z" class="sh"/><path d="M16 ' + (y + 7) + 'H324V' + (y + 11) + 'H16z" class="un"/>';
      shown.slice(r * n, r * n + n).forEach(function (s, i) { var z = sc * (.84 + .16 * Math.min(1, s.mins / 60)); o += '<g transform="translate(' + f(14 + cell * (i + .5) - 100 * z) + ' ' + f(y - 171 * z) + ') scale(' + z.toFixed(3) + ')">' + plant(s.plant, s.ok ? 4 : 2, !s.ok, false, true) + '</g>'; });
    }
    return (k ? '' : '<p class="none">Nothing made ' + (per === 'day' ? 'on this day' : 'this ' + per) + ' yet. Each session you finish stands here.</p>') + o + '</svg>' + (more ? '<p class="more">Your latest ' + cap + ' of ' + k + ' pots</p>' : '');
  }
"""

WHEEL = """<svg class="ring" viewBox="0 0 300 74"><clipPath id="rimclip"><path d="M10 30A140 23 0 0 0 290 30V38A140 24 0 0 1 10 38z"/></clipPath><path class="legs" d="M126 44h48l6 30h-60z"/><path class="rim" d="M10 30A140 23 0 0 0 290 30V38A140 24 0 0 1 10 38z"/><ellipse class="top" cx="150" cy="30" rx="140" ry="23"/><g class="turn"><ellipse cx="150" cy="30" rx="112" ry="17.500" pathLength="100"/><ellipse cx="150" cy="30" rx="82" ry="12" pathLength="100"/></g><path class="t" d="M10 34A140 23.500 0 0 0 290 34"/><path class="b" clip-path="url(#rimclip)" id="ringb" d="M10 34A140 23.500 0 0 0 290 34" pathLength="289.03" stroke-dasharray="289.03" stroke-dashoffset="289.03"/></svg>"""

EDITS = [
    ('IDEA: Put your phone down and grow a plant while you focus; leave early and it wilts. Tasks, calm sounds, and a garden of the time you\'ve put in.', 'IDEA: Put your phone down and a pot takes shape on the wheel while you focus; leave early and it collapses. Tasks, calm sounds, and a shelf of the time you\'ve put in.'),
    ('SHORT: Grow a garden as you focus', 'SHORT: Make a pot as you focus'),
    ('PALETTE: #eef6ee, #2f8f5b, #ffffff, #13201a, #f2a93b', 'PALETTE: #f1f3f7, #2c4a94, #ffffff, #182033, #c97f58'),
    ('data-seed="#2f8f5b" data-mood="light"', 'data-seed="#2c4a94" data-mood="light"'),
    ('data-kit="1">', 'data-kit="1" data-pin="bg:#f1f3f7;surface:#ffffff;surface2:#ffffff;ink:#182033">'),
    ('<meta name="theme-color" content="#eef6ee">', '<meta name="theme-color" content="#f1f3f7">'),
    ("var COLORS = ['#2f8f5b', '#3b7bf0',", "var COLORS = ['#3b7a6b', '#3f67b5',"),
    ("{ id: 'study', name: 'Study', color: '#2f8f5b' }, { id: 'work', name: 'Work', color: '#3b7bf0' }", "{ id: 'study', name: 'Study', color: '#c0693f' }, { id: 'work', name: 'Work', color: '#3f67b5' }"),
    (_cut("  // Plants, unlocked by", "\n  /* ---------- what is kept"), _read('plants.js') + '\n'),
    (_cut("  // stage 0..4 (seed to grown)", "  function shade(hex, k)"), _read('pots.js') + '\n'),
    (_cut("  // the garden as a small island", "  // a row of the day for each day"), SHELF),
    # the time first, then the wheel
    (_cut('          <button class="fo-tag" type="button" id="tagbtn">', '          <div class="fo-pomo"'),
     '          <div class="fo-time" id="time" data-roll>25:00</div>\n          <div class="fo-sub" id="sub"></div>\n          <div class="fo-dial" id="dial">' + WHEEL + '<div class="pl" id="plant"></div></div>\n          <button class="fo-tag" type="button" id="tagbtn"><i id="tag-dot"></i><span id="tag-name"></span><span data-ti="down"></span></button>\n'),
    # the pot is drawn up little by little, not in four steps
    ("stage = Math.min(4, Math.floor(el / (10 * MIN)) + 1); sub = 'Growing. Finish whenever you like.';", "stage = Math.min(3.98, Math.round(el / (10 * MIN) * 25) / 25); sub = 'Taking shape. Finish whenever you like.';"),
    ("stage = Math.min(4, Math.floor(frac * 4) + 1);", "stage = Math.min(3.98, Math.round(Math.max(0, frac) * 100) / 25);"),
    ("    $('#ringb').style.strokeDashoffset", "    $('#dial').classList.toggle('on', !!r && r.phase === 'focus' && !r.hold);\n    $('#ringb').style.strokeDashoffset"),
    # the words
    ('"label": "Your garden",', '"label": "Your shelves",'),
    ('"say": "Every plant you grew, with charts and plants to unlock"', '"say": "Every pot you made, with charts and pots to unlock"'),
    ("[aria-label='Your garden']", "[aria-label='Your shelves']"),
    ("'Tap the plant to choose another'", "'Tap the pot to choose another'"),
    ("' is growing.'", "' is taking shape.'"),
    ("' or it wilts.'", "' or it collapses.'"),
    ("'You grew a ' + p[1].toLowerCase() + '.' : 'Your ' + p[1].toLowerCase() + ' wilted.'", "'You made a ' + p[1].toLowerCase() + '.' : 'Your ' + p[1].toLowerCase() + ' collapsed.'"),
    ("' more grows a ' + next[1]", "' more and you can make a ' + next[1]"),
    ("'Leaving the app will wilt your plant.' : 'Your plant keeps growing if you leave.'", "'Leaving the app will make your pot collapse.' : 'Your pot keeps its shape if you leave.'"),
    ("bits.push('wilted')", "bits.push('collapsed')"),
    ("'Grew a ' + plantOf(s.plant)[1].toLowerCase() : 'Wilted'", "'Made a ' + plantOf(s.plant)[1].toLowerCase() : 'Collapsed'"),
    ("' hours grown in all'", "' hours at the wheel'"),
    ("fig(ok.length, 'grown') + fig(wilted, 'wilted')", "fig(ok.length, 'made') + fig(wilted, 'collapsed')"),
    ("'Growing next' : 'Tap to grow'", "'Making next' : 'Tap to make'"),
    ("' more to grow a '", "' more to make a '"),
    ("'Your next session grows a '", "'Your next session makes a '"),
    ("'Your garden opens when this session ends.'", "'Your shelves open when this session ends.'"),
    ("Tag,Task,Plant,Finished", "Tag,Task,Pot,Finished"),
    ('<span>Wilts if you leave the app</span>', '<span>Collapses if you leave the app</span>'),
    ('data-garden aria-label="Your garden"', 'data-garden aria-label="Your shelves"'),
    ('<div class="ui-nav-title">Garden</div>', '<div class="ui-nav-title">Shelves</div>'),
    ('<h1 class="ui-largetitle">Garden</h1>', '<h1 class="ui-largetitle">Shelves</h1>'),
    ('<h2>Plants</h2>', '<h2>Pots</h2>'),
    ('data-sub="Your garden grows on this phone"', 'data-sub="Your pots stay on this phone"'),
    ('Every focus session and the plants they grew.', 'Every focus session and the pots they made.'),
    ('<path d="M12 21v-8M12 13c0-3.5-2.6-6-6.5-6 0 3.6 2.6 6 6.5 6zM12 11c0-3.2 2.3-5.5 5.8-5.5 0 3.3-2.3 5.5-5.8 5.5zM7 21h10"/>', '<path d="M3 20.500h18M7.200 17c-2-1.500-3-3.200-2.700-5.200.2-1.400 1.500-2.300 1.500-3.900V6.500h5v1.400c0 1.600 1.300 2.500 1.500 3.900.3 2-.7 3.700-2.700 5.200zM15.500 11h5l-.6 6h-3.800z"/>'),
]

CSS = """
:root { --lift: none; --wheel: color-mix(in srgb, var(--ink) 9%, var(--bg)); --wheel2: color-mix(in srgb, var(--ink) 21%, var(--bg)); --wood: #c99d73; --wood2: #a97c54; }
:root[data-dark] { --wheel: color-mix(in srgb, var(--ink) 25%, var(--bg)); --wheel2: color-mix(in srgb, var(--ink) 16%, var(--bg)); --wood: #7d5c41; --wood2: #5f4430; }
.fo-rb { background: var(--surface); }
/* the time, then the wheel under it */
.fo-time { margin-top: 12px; font-size: 78px; letter-spacing: -0.045em; }
.fo-sub { margin-top: 8px; }
.fo-dial { width: min(312px, 82vw, 39vh); aspect-ratio: 300 / 262; margin-top: -26px; } /* only the tallest pots reach its top */
.fo-dial > svg.ring { inset: auto 0 0; height: auto; transform: none; overflow: visible; }
.fo-dial > svg.ring path, .fo-dial > svg.ring ellipse { stroke: none; }
.fo-dial > svg.ring .top { fill: var(--wheel); }
.fo-dial > svg.ring .rim { fill: var(--wheel2); }
.fo-dial > svg.ring .legs { fill: color-mix(in srgb, var(--wheel2) 60%, var(--bg)); }
.fo-dial > svg.ring .turn ellipse { fill: none; stroke: color-mix(in srgb, var(--ink) 34%, var(--bg)); stroke-width: 1.4; stroke-dasharray: 17 5 24 9 11 4 22 8; opacity: .6; }
.fo-dial > svg.ring .t { fill: none; stroke: none; }
.fo-dial > svg.ring .b { fill: none; stroke: var(--accent); stroke-width: 12; stroke-linecap: butt; }
@media (prefers-reduced-motion: no-preference) { html:not(.ui-still) .fo-dial.on .turn ellipse { animation: fo-turn 2.6s linear infinite; } }
@keyframes fo-turn { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
.fo-dial .pl, :root:not([data-dark]) .fo-wilt .pl, :root[data-dark] .fo-dial .pl { inset: auto 0 12%; margin: 0 auto; width: 82%; height: 96%; border-radius: 0; overflow: visible; background: none; }
.fo-dial .pl svg { overflow: visible; }
.fo-tag { margin-top: 14px; }
.fo-go { margin-top: 18px; }
@media (max-height: 700px) { .fo-time { font-size: 64px; margin-top: 10px; } .fo-dial { width: min(220px, 60vw, 33vh); margin-top: -14px; } .fo-tag { margin-top: 8px; } .fo-go { margin-top: 12px; } }
/* the shelves */
.fo-garden, :root[data-dark] .fo-garden { background: var(--surface); }
.fo-garden .sh { fill: var(--wood); } .fo-garden .un { fill: var(--wood2); }
.fo-garden .none, .fo-garden .more, :root[data-dark] .fo-garden .none, :root[data-dark] .fo-garden .more { color: var(--ink2); }
.fo-done .art, :root[data-dark] .fo-done .art { background: none; border-radius: 0; }
"""
