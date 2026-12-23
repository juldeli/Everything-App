"""Flashcards. It recalled Quizlet: its indigo and yellow with a slate ink, a solid colour band with a big white title, a set page of one swiping card
over Flashcards, Learn, Test and Match in a column, counters clipped to the two edges of the screen, and a green or orange strip across a card as it is
swiped. All of those go. Ours is a string across the room: the cards you have to go over today hang from it on wooden pegs, with their own words on."""

PEG = """
  // the string (22 December 2026): cards that are waiting hang from it by wooden pegs, as people hang them up in the room they learn in
  var PEG = '<svg class="fc-peg" viewBox="0 0 14 34" aria-hidden="true"><path d="M2.300 1.400c1.500-.7 3-.6 4.100.1l.2 31.300c-1.400.7-3 .5-4-.4C1.700 22 1.500 11 2.300 1.400z" fill="#e2b77f"/><path d="M7.500 1.600c1.200-.8 3-.9 4.300-.2.8 10 .7 20.600-.2 31-1.200.8-2.700.9-3.900.3z" fill="#c9975a"/><path d="M1.500 13.800c3.600-1 7.500-1.100 11.200-.1l-.1 3c-3.600-.8-7.400-.8-11 .1z" fill="#8d8f94"/></svg>';
  function hang(list) {
    var at = [[17.500, -4, 26], [50, 2.500, 36], [82.500, 5, 25]];
    return '<div class="fc-string" aria-hidden="true"><svg viewBox="0 0 402 60" preserveAspectRatio="none"><path d="M-4 16C90 47 300 52 406 12" fill="none" vector-effect="non-scaling-stroke"/></svg>' + list.map(function (c, i) {
      return '<div class="fc-hung" style="left:' + at[i][0] + '%;top:' + at[i][2] + 'px;--t:' + at[i][1] + 'deg;--c:' + c[1] + '">' + PEG + '<span><b class="' + (c[0].length > 9 ? 'long' : '') + '">' + esc(c[0]) + '</b></span></div>'; }).join('') + '</div>';
  }
  // up to three to hang up: those due first, then any, the short ones, each set in its own colour
  function waiting() {
    var end = endToday(), all = [];
    S.sets.forEach(function (st, n) { var cap = UI.on('review'); st.cards.forEach(function (c, i) { var p = S.srs[c.id], due = cap && p && p.q && p.due <= end; if (c.t && c.t.length <= 22) all.push({ c: [c.t, COVERS[n % COVERS.length]], k: (due ? 0 : 100) + i + n * .1 + (c.t.length > 14 ? 50 : 0) }); }); });
    all.sort(function (a, b) { return a.k - b.k; });
    return all.slice(0, 3).map(function (x) { return x.c; });
  }
  var FIRST = [['le chat', '#c2553a'], ['7 \\u00d7 8', '#2f6b4c'], ['H\\u2082O', '#3f6f9f']];
"""

EDITS = [
    ('PALETTE: #f6f7fb, #4255ff, #ffffff, #282e3e, #ffcd1f', 'PALETTE: #f1f5f3, #2a6a4a, #ffffff, #1d2a24, #e2b77f'),
    ('data-seed="#4255ff"', 'data-seed="#2a6a4a"'),
    ('data-pin="bg:#f6f7fb;surface:#ffffff;surface2:#ffffff;ink:#282e3e;ink2:#586380;ink3:#939bb4;line:#e3e6ef;fill:#edeff5;fill2:#dfe3ee;accent:#4255ff;accent-soft:#e8ebff;good:#18ae79;good-soft:#e1f6ee;warn:#f2732b;warn-soft:#fff0e6;bad:#e0475b;bad-soft:#fde8eb"',
     'data-pin="bg:#f1f5f3;surface:#ffffff;surface2:#ffffff;ink:#1d2a24;good:#2f8a5b;good-soft:#e0f2e8;warn:#b9641d;warn-soft:#f9ecdf"'),
    ('<meta name="theme-color" content="#4255ff">', '<meta name="theme-color" content="#f1f5f3">'),
    (':root { --yellow: #ffcd1f; --on-yellow: #282e3e;', ':root { --yellow: #e2b77f; --on-yellow: #1d2a24;'),
    ("var COVERS = ['#4255ff', '#f2732b', '#18ae79', '#7c5cff', '#e0a800', '#0fa3b1'];", "var COVERS = ['#2f6b4c', '#c2553a', '#3f6f9f', '#8a5a9c', '#a9781a', '#33808a'];" + PEG),
    ("ART.hero() + '<div class=\"fc-hero-txt\"><p class=\"fc-kicker\">", "hang(waiting()) + '<div class=\"fc-hero-txt\"><p class=\"fc-kicker\">", 2),
    ("ART.hero() + '<div class=\"fc-hero-txt\"><h2", "hang(FIRST) + '<div class=\"fc-hero-txt\"><h2"),
    # how much of a set is known: a line under it, not a ring with a percentage
    ("""<span class="ui-ring" data-ring="' + (t.total ? t.known / t.total : 0) + '"><div><b style="font:800 ' + (t.total && t.known === t.total ? 10 : 11) + 'px/1 var(--ui-font)">' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%</b></div></span></button>';""",
     """<i class="fc-known" style="--n:' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%;--c:' + col + '"></i></button>';"""),
    ("""    $$('#sets [data-ring]').forEach(function (r) { UI.ring(r, +r.getAttribute('data-ring'), 42, 4.5, 'var(--good)'); });
""", ''),
    ("""    cover: function (c) { return '<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="7" y="5" width="18" height="22" rx="4" fill="' + c + '" opacity=".45" transform="rotate(12 16 16)"/><rect x="5" y="4" width="18" height="22" rx="4" fill="' + c + '"/><rect x="9" y="12" width="10" height="2.6" rx="1.3" fill="#fff"/><rect x="9" y="17" width="6" height="2.6" rx="1.3" fill="#fff" opacity=".75"/></svg>'; },
""", """    cover: function (c) { return '<svg class="pegged" viewBox="0 0 44 50" aria-hidden="true"><path d="M5 12.500c11-.6 23-.7 34 .1.8 11 .8 22-.1 33-11 .8-23 .8-34-.1-.8-11-.8-22 .1-33z" fill="' + c + '"/><path d="M12 28.500h20M12 35h12" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".85"/><rect x="18.500" y="3" width="3.600" height="17" rx="1.300" fill="#e2b77f"/><rect x="22.500" y="3" width="3.600" height="17" rx="1.300" fill="#c9975a"/><rect x="18" y="9.500" width="8.600" height="1.900" rx=".6" fill="#8d8f94"/></svg>'; },
"""),
    ("UI.dots($('#run-dots'), r, { icon: 'flame' });", "UI.dots($('#run-dots'), r);"),
    ("<b>' + icon('flame') + (r.n || r.best) + '</b>", "<b>' + (r.n || r.best) + '</b>"),
    # the page of a set: its name first, then its cards on the string
    ("""        <div class="fc-carousel" id="peek"></div>
        <div class="fc-dots" id="dots"></div>
        <div class="fc-sethead"><h1 class="fc-settitle ui-largetitle" id="set-title"></h1><div class="fc-setmeta" id="set-meta"></div></div>
""", """        <div class="fc-sethead"><h1 class="fc-settitle ui-largetitle" id="set-title"></h1><div class="fc-setmeta" id="set-meta"></div></div>
        <div class="fc-carousel" id="peek"></div>
        <div class="fc-dots" id="dots"></div>
"""),
    ("""'<span class="fc-avatar">Y</span><span>Made by you</span><span>'""", """'<span>Made by you</span><span>'"""),
    ("""return '<button class="fc-pk" type="button" aria-label="Flip"><div""", """return '<button class="fc-pk" type="button" aria-label="Flip">' + PEG + '<div"""),
    ("b.firstChild.classList.toggle('is-flipped')", "b.querySelector('.ui-face-card').classList.toggle('is-flipped')"),
    ("""        <div class="ui-face-wrap fc-cardwrap" id="fl-wrap">
""", """        <div class="ui-face-wrap fc-cardwrap" id="fl-wrap"><i class="fc-line2" aria-hidden="true"></i><span id="fl-peg" aria-hidden="true"></span>
"""),
    ("""  $('#ts-again').innerHTML = icon('undo');""", """  $('#fl-peg').innerHTML = PEG; $('#ts-again').innerHTML = icon('undo');"""),
    # the prize for a first set and the ready-made French one wore the same blue
    ('fill="#4255ff"/><path d="M32 9l20', 'fill="#2a6a4a"/><path d="M32 9l20'),
    ('fill="#5868ff"/>', 'fill="#3c8560"/>'),
    ('fill="#c9d2ff" transform="rotate(10 32 31)"', 'fill="#cfe5d8" transform="rotate(10 32 31)"'),
    ('height="3" rx="1.5" fill="#4255ff"/>', 'height="3" rx="1.5" fill="#2a6a4a"/>'),
    ("k: 'lang', col: '#4255ff'", "k: 'lang', col: '#3f6f9f'"),
]

CSS = """
:root { --r-card: 16px; --string: #a48d70; --dots: var(--accent); --dots-ink: var(--accent-ink); }
:root[data-dark] { --string: #8b7a64; }
/* home: no band. The string, then what is waiting on it */
.fc-band { background: none; color: var(--ink); padding: calc(var(--safe-top) + 10px) 0 4px; --on-band: var(--ink); }
.fc-bandbtn { background: var(--surface); color: var(--ink); }
.fc-hero { padding-top: 0; min-height: 0; }
.fc-hero-txt { max-width: none; }
.fc-kicker { display: none; }
.fc-herotitle { margin: 0; font: 800 30px/35px var(--ui-display); letter-spacing: -0.03em; }
.fc-herometa { margin-top: 5px; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.fc-herobar { background: var(--fill2); max-width: none; }
.fc-herobar i { background: var(--accent); }
.fc-ybtn { height: 50px; padding: 0 26px; border-radius: 25px; background: var(--accent); color: var(--accent-ink); font-size: 17px; box-shadow: none; }
.fc-wbtn { height: 50px; border-radius: 25px; background: var(--fill); color: var(--ink); }
.fc-string { position: relative; height: 146px; margin: 0 calc(-1 * var(--side)) 14px; }
.fc-string > svg { position: absolute; inset: 0 0 auto; width: 100%; height: 60px; }
.fc-string > svg path { stroke: var(--string); stroke-width: 2; }
.fc-peg { position: absolute; left: 50%; top: -12px; z-index: 3; width: 13px; height: 32px; margin-left: -6.5px; pointer-events: none; }
.fc-hung { position: absolute; width: 112px; height: 88px; margin-left: -56px; transform: rotate(var(--t)); transform-origin: 50% 4px; }
.fc-hung .fc-peg { top: -9px; }
.fc-hung > span { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px 8px 6px; border-radius: 5px; overflow: hidden; background: color-mix(in srgb, var(--c) 17%, #fff); box-shadow: 0 1px 1px rgba(29, 42, 36, .08), 0 7px 14px rgba(29, 42, 36, .09); text-align: center; }
.fc-hung b { font: 700 19px/23px var(--ui-font); letter-spacing: -0.015em; color: color-mix(in srgb, var(--c) 62%, #101512); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.fc-hung b.long { font-size: 15px; line-height: 19px; }
@media (prefers-reduced-motion: no-preference) { html:not(.ui-still) .fc-hung { animation: fc-sway 5.2s ease-in-out infinite alternate; } html:not(.ui-still) .fc-hung:nth-of-type(2) { animation-duration: 6.4s; animation-delay: -2s; } html:not(.ui-still) .fc-hung:nth-of-type(3) { animation-duration: 5.7s; animation-delay: -3.4s; } }
@keyframes fc-sway { from { transform: rotate(calc(var(--t) - 1.1deg)); } to { transform: rotate(calc(var(--t) + 1.1deg)); } }
.fc-search { margin-top: 22px; box-shadow: none; }
.fc-stats, .fc-setcard, .fc-weekcard, .fc-badge, .fc-mode, .fc-prog, .fc-term { box-shadow: none; }
.fc-stat.streak b { color: inherit; }
/* a set: a card on its own peg, and a line for what is known */
.fc-setcard { position: relative; padding: 14px 16px 20px; }
.fc-cover { width: 40px; height: 46px; border-radius: 0; background: none !important; }
.fc-cover svg.pegged { width: 40px; height: 46px; }
.fc-known { position: absolute; left: 70px; right: 16px; bottom: 10px; height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--c) var(--n), var(--fill) var(--n)); }
/* the page of a set */
.fc-sethead { padding-top: 8px; }
.fc-carousel { padding-top: 34px; background: linear-gradient(var(--string), var(--string)) 0 26px / 100% 2px no-repeat; margin-top: 14px; }
.fc-pk { width: 74%; height: 186px; }
.fc-pk .fc-peg { top: -22px; width: 15px; height: 37px; margin-left: -7.5px; }
.fc-pk .ui-face { border-radius: 7px; box-shadow: 0 1px 1px rgba(29, 42, 36, .07), 0 7px 16px rgba(29, 42, 36, .07); }
.fc-modes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.fc-mode { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 10px; padding: 16px; }
.fc-mode:first-child { grid-column: 1 / -1; flex-direction: row; align-items: center; background: var(--accent); color: var(--accent-ink); }
.fc-mode:first-child span { color: inherit; }
.fc-mode:first-child svg.duo { --accent: #fff; --sky: rgba(255, 255, 255, .45); display: none; }
.fc-mode:not(:first-child) .ui-chev { display: none; }
.fc-mode:first-child .ui-chev { color: inherit; }
/* going through the cards: they hang from the string too, and it says in words how it is going */
.fc-edge { justify-content: center; gap: 22px; padding-top: 16px; }
.fc-edge b, .fc-edge b.learn, .fc-edge b.know { display: inline-flex; align-items: baseline; gap: 5px; height: auto; min-width: 0; padding: 0; border-radius: 0; background: none; box-shadow: none; clip-path: none; font: 700 17px/22px var(--ui-font); }
.fc-edge b::after { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fc-edge b.learn::after { content: "still learning"; }
.fc-edge b.know::after { content: "known"; }
.fc-edge b.bump.learn { background: none; color: var(--warn); transform: scale(1.12); }
.fc-edge b.bump.know { background: none; color: var(--good); transform: scale(1.12); }
#flash .ui-stage { padding-top: 40px; }
.fc-cardwrap { max-height: 480px; }
:root[data-dark] .fc-hung > span { filter: brightness(.88); }
.fc-line2 { position: absolute; left: -60px; right: -60px; top: -8px; height: 2px; background: var(--string); }
#fl-peg .fc-peg { top: -24px; width: 18px; height: 44px; margin-left: -9px; }
.fc-cardwrap .ui-face { border-radius: 9px; box-shadow: 0 1px 1px rgba(29, 42, 36, .07), 0 10px 24px rgba(29, 42, 36, .08); }
.fc-cardwrap .ui-face .side { top: 30px; }
.fc-cardwrap .tint { display: grid; place-items: center; }
.fc-cardwrap .tint span { width: auto; height: auto; background: none !important; font: 700 26px/32px var(--ui-display); color: inherit; }
.fc-cardwrap .tint.know { background: var(--good-soft); box-shadow: none; } .fc-cardwrap .tint.learn { background: var(--warn-soft); box-shadow: none; }
.fc-rvcard { border-radius: 9px; box-shadow: 0 1px 1px rgba(29, 42, 36, .07), 0 10px 24px rgba(29, 42, 36, .08); }
"""
