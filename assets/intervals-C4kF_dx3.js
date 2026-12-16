var e=`<!doctype html>
<!-- NAME: Intervals
IDEA: An interval timer for HIIT, Tabata, boxing rounds and circuits: build your own with work, rest, rounds and moves, then follow the big countdown, colours and beeps.
SHORT: Work, rest, repeat
PALETTE: #f4f4f6, #ff5a36, #ffffff, #16171d, #20c997
MODEL: Seconds Pro, Tabata Timer, Interval Timer -->
<html lang="en" data-seed="#ff5a36" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4f4f6">
<title>Intervals</title>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --work: #ff5a36; --rest: #1fa67a; --prep: #3b6fd8; --cool: #7a5af8; }
.iv-in { max-width: 720px; margin: 0 auto; }
.iv-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.iv-top h1 { margin: 0; }
.iv-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.iv-sec { margin-top: 24px; }
.iv-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 10px; }
.iv-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.iv-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.iv-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.iv-card { --c: #ff5a36; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 4px 12px; width: 100%; padding: 16px 16px 14px; border-radius: 22px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05), 0 10px 24px rgba(0, 0, 0, .06); text-align: left; color: var(--ink); position: relative; overflow: hidden; }
.iv-card .nm { font: 700 18px/23px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-card .tm { grid-row: 1 / span 2; grid-column: 2; font: 800 34px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: var(--c); }
.iv-card .ds { font: 500 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-strip { grid-column: 1 / -1; display: flex; gap: 2px; height: 10px; margin-top: 10px; border-radius: 5px; overflow: hidden; }
.iv-strip i { display: block; height: 100%; }
.iv-quick { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.iv-q { display: flex; flex-direction: column; gap: 4px; padding: 14px; border-radius: 18px; background: var(--surface); text-align: left; color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.iv-q b { font: 700 16px/20px var(--ui-font); }
.iv-q small { font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.iv-q em { font-style: normal; font: 800 22px/1 var(--ui-display); color: var(--accent); font-variant-numeric: tabular-nums; margin-top: 4px; }
.iv-hist { margin: 0 var(--side); }

/* the editor */
.iv-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.iv-steps { display: grid; gap: 8px; }
.iv-step { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 16px; background: var(--fill); }
.iv-step em { width: 12px; height: 34px; border-radius: 6px; flex: none; }
.iv-step b { flex: 1; min-width: 0; font: 600 16px/20px var(--ui-font); }
.iv-step b small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.iv-num { display: flex; align-items: center; gap: 4px; flex: none; }
.iv-num button { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: var(--surface); color: var(--ink); }
.iv-num button svg { width: 18px; height: 18px; }
.iv-num span { min-width: 58px; text-align: center; font: 700 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-moves { display: grid; gap: 8px; }
.iv-move { display: flex; align-items: center; gap: 8px; }
.iv-move input { flex: 1; min-width: 0; }
.iv-move button { width: 40px; height: 40px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.iv-move button svg { width: 18px; height: 18px; }
.iv-total { margin-top: 18px; padding: 14px 16px; border-radius: 16px; background: color-mix(in srgb, var(--accent) 12%, var(--surface)); display: flex; justify-content: space-between; align-items: baseline; font: 600 15px/20px var(--ui-font); }
.iv-total b { font: 800 24px/1 var(--ui-display); font-variant-numeric: tabular-nums; }

/* running */
.iv-run { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; background: var(--pc, #ff5a36); color: #fff; transition: background-color 380ms ease; }
.iv-run[hidden] { display: none !important; }
.iv-run-top { display: flex; align-items: center; justify-content: space-between; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.iv-run-top button { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .2); color: #fff; }
.iv-run-top button svg { width: 22px; height: 22px; }
.iv-run-top span { font: 700 16px/20px var(--ui-font); opacity: .92; font-variant-numeric: tabular-nums; }
.iv-run-mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 var(--side); gap: 6px; }
.iv-ph { font: 800 34px/1.1 var(--ui-display); letter-spacing: -0.02em; max-width: 100%; overflow-wrap: anywhere; }
.iv-dial { position: relative; width: min(78vw, 42vh, 340px); aspect-ratio: 1; display: grid; place-items: center; margin: 6px 0 4px; }
.iv-dial svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.iv-dial circle { fill: none; stroke-width: 9; }
.iv-dial .tr { stroke: rgba(255, 255, 255, .22); }
.iv-dial .br { stroke: #fff; stroke-linecap: round; transition: stroke-dashoffset 220ms linear; }
.iv-big { position: relative; font: 800 min(30vw, 19vh, 150px)/0.95 var(--ui-display); letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
.iv-big.pop { animation: iv-pop 360ms var(--ease); }
@keyframes iv-pop { 0% { transform: scale(1.12); } 100% { transform: scale(1); } }
.iv-round { font: 700 18px/23px var(--ui-font); opacity: .9; }
.iv-next { margin-top: 14px; padding: 10px 16px; border-radius: 16px; background: rgba(0, 0, 0, .14); font: 600 16px/21px var(--ui-font); }
.iv-bar { display: flex; gap: 2px; height: 8px; margin: 0 var(--side) 18px; border-radius: 4px; overflow: hidden; }
.iv-bar i { display: block; height: 100%; background: rgba(255, 255, 255, .3); position: relative; overflow: hidden; }
.iv-bar i.done { background: rgba(255, 255, 255, .95); }
.iv-bar i b { position: absolute; inset: 0 auto 0 0; background: rgba(255, 255, 255, .95); }
.iv-run-bot { display: flex; justify-content: center; align-items: center; gap: 18px; padding: 0 var(--side) calc(var(--safe-bottom) + 26px); }
.iv-run-bot button { width: 62px; height: 62px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .2); color: #fff; }
.iv-run-bot button svg { width: 26px; height: 26px; }
.iv-run-bot button.main { width: 84px; height: 84px; background: #fff; color: var(--pc, #ff5a36); }
.iv-run-bot button.main svg { width: 34px; height: 34px; }
.iv-done h2 { margin: 0; font: 800 34px/1.1 var(--ui-display); }
.iv-done p { margin: 8px 0 0; font: 600 18px/24px var(--ui-font); opacity: .92; }
@media (prefers-reduced-motion: reduce) { .iv-big.pop { animation: none; } .iv-run { transition: none; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="iv-in">
      <div class="iv-top"><div><h1 class="ui-largetitle">Timers</h1><p id="h-sub"></p></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div class="iv-sec" style="margin-top:18px"><div class="iv-list" id="h-mine"></div></div>
      <div class="iv-sec"><div class="iv-sh"><h2>Start from one of these</h2></div><div class="iv-quick" id="h-quick"></div></div>
      <div class="iv-sec" id="h-histw"><div class="iv-sh"><h2>Done lately</h2><span id="h-week"></span></div><div class="ui-list iv-hist" id="h-hist"></div></div>
      <div style="height:110px"></div>
    </div></div>
    <button class="ui-fab" type="button" id="h-new" aria-label="Make a timer"></button>
  </section>

  <section class="ui-screen" id="set" data-sub="Your timers, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="iv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Beeps</span><span class="ui-row-sub">A countdown before each change</span></span><button class="ui-switch" type="button" role="switch" id="st-beep" aria-label="Beeps"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Say each part out loud</span><span class="ui-row-sub" id="st-voice-sub">“Rest”, “Burpees”, “Last round”</span></span><button class="ui-switch" type="button" role="switch" id="st-voice" aria-label="Say each part out loud"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Buzz at each change</span></span><button class="ui-switch" type="button" role="switch" id="st-buzz" aria-label="Buzz at each change"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Keep the screen on</span><span class="ui-row-sub">While a timer runs</span></span><button class="ui-switch" type="button" role="switch" id="st-wake" aria-label="Keep the screen on"></button></div>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Count down from</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cd"><button type="button" data-v="0">Off</button><button type="button" data-v="3">3 seconds</button><button type="button" data-v="5">5 seconds</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy your history</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every timer you made and your history. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- the timer, running -->
<div class="iv-run" id="run" hidden>
  <div class="iv-run-top"><button type="button" id="r-x" aria-label="Stop"></button><span id="r-left"></span><span style="width:44px"></span></div>
  <div class="iv-run-mid" id="r-mid"></div>
  <div class="iv-bar" id="r-bar"></div>
  <div class="iv-run-bot" id="r-bot"></div>
</div>

<!-- make or change a timer -->
<div class="ui-sheet" id="sh-edit" hidden role="dialog" aria-label="A timer">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-t">New timer</h2><button class="ui-navbtn strong" type="button" id="e-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="e-name" type="text" maxlength="30" placeholder="Name it, like Leg day circuit">
    <span class="iv-lab">Each part</span>
    <div class="iv-steps" id="e-steps"></div>
    <span class="iv-lab">Moves, in order (optional)</span>
    <div class="iv-moves" id="e-moves"></div>
    <button class="ui-btn gray block" type="button" id="e-addmove" style="margin-top:10px"></button>
    <div class="iv-total"><span>All in</span><b id="e-total"></b></div>
    <button class="ui-btn block" type="button" id="e-start" style="margin-top:14px"></button>
    <div id="e-delw"><button class="ui-btn gray block" type="button" id="e-del" style="margin-top:14px;color:var(--bad)">Delete this timer</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'intervals:v1';
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var mmss = function (s) { s = Math.max(0, Math.round(s)); var m = Math.floor(s / 60), r = s % 60; return m + ':' + ('0' + r).slice(-2); };
  var len = function (s) { s = Math.round(s); if (s < 60) return s + ' s'; var m = Math.floor(s / 60), r = s % 60; return r ? m + ' min ' + r + ' s' : m + ' min'; };
  var COL = { prep: '#3b6fd8', work: '#ff5a36', rest: '#1fa67a', setrest: '#0f8a8a', cool: '#7a5af8' };

  /* ---------- ready-made timers to start from ---------- */
  var QUICK = [
    { name: 'Tabata', prep: 10, work: 20, rest: 10, rounds: 8, sets: 1, setRest: 60, cool: 0, moves: [] },
    { name: 'HIIT 40/20', prep: 10, work: 40, rest: 20, rounds: 10, sets: 1, setRest: 60, cool: 60, moves: [] },
    { name: 'Boxing rounds', prep: 10, work: 180, rest: 60, rounds: 6, sets: 1, setRest: 60, cool: 0, moves: [] },
    { name: 'EMOM 12', prep: 10, work: 60, rest: 0, rounds: 12, sets: 1, setRest: 60, cool: 0, moves: [] },
    { name: 'Core circuit', prep: 10, work: 40, rest: 15, rounds: 6, sets: 3, setRest: 60, cool: 60, moves: ['Plank', 'Crunches', 'Mountain climbers', 'Leg raises', 'Side plank', 'Bicycle crunches'] },
    { name: 'Plank holds', prep: 5, work: 60, rest: 30, rounds: 3, sets: 1, setRest: 60, cool: 0, moves: [] }
  ];

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.timers = Array.isArray(S.timers) ? S.timers : []; S.hist = Array.isArray(S.hist) ? S.hist : [];
  S.set = Object.assign({ beep: true, voice: true, buzz: true, wake: true, cd: 3 }, S.set || {});
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') {
    S.timers.push(Object.assign({ id: uid(), col: 0 }, QUICK[4], { name: 'Leg day finisher', moves: ['Squat jumps', 'Lunges', 'Wall sit', 'Glute bridges'], rounds: 4, sets: 3 }));
    S.timers.push(Object.assign({ id: uid(), col: 0 }, QUICK[0], { name: 'Morning Tabata' }));
    S.timers.push(Object.assign({ id: uid(), col: 0 }, QUICK[2], { name: 'Bag work', rounds: 5 }));
    var now = Date.now(); [[0, 'Morning Tabata', 250], [1, 'Leg day finisher', 1045], [2, 'Bag work', 1210], [4, 'Morning Tabata', 250], [6, 'Leg day finisher', 1045], [8, 'Bag work', 1210]].forEach(function (h) { S.hist.push({ id: uid(), at: now - h[0] * 864e5 - 3 * 36e5, name: h[1], secs: h[2], full: true }); });
    save();
  }

  /* ---------- a timer as a list of parts ---------- */
  function parts(t) {
    var out = [], mv = (t.moves || []).filter(function (m) { return m && m.trim(); }), k = 0;
    if (t.prep > 0) out.push({ kind: 'prep', name: 'Get ready', secs: t.prep });
    for (var s = 1; s <= (t.sets || 1); s++) {
      for (var r = 1; r <= t.rounds; r++) {
        out.push({ kind: 'work', name: mv.length ? mv[k++ % mv.length] : 'Work', secs: t.work, round: r, set: s });
        var lastR = r === t.rounds, lastS = s === (t.sets || 1);
        if (!lastR && t.rest > 0) out.push({ kind: 'rest', name: 'Rest', secs: t.rest, round: r, set: s });
        else if (lastR && !lastS && t.setRest > 0) out.push({ kind: 'setrest', name: 'Rest between sets', secs: t.setRest, set: s });
      }
    }
    if (t.cool > 0) out.push({ kind: 'cool', name: 'Cool down', secs: t.cool });
    return out;
  }
  var total = function (t) { return parts(t).reduce(function (a, p) { return a + p.secs; }, 0); };
  function strip(t) { var ps = parts(t), tt = total(t) || 1; return '<span class="iv-strip">' + ps.map(function (p) { return '<i style="flex:' + (p.secs / tt).toFixed(4) + ';background:' + COL[p.kind] + '"></i>'; }).join('') + '</span>'; }
  function desc(t) { return (t.sets > 1 ? t.sets + ' sets of ' : '') + t.rounds + ' × ' + len(t.work) + (t.rest ? ' on, ' + len(t.rest) + ' off' : ' each') + ((t.moves || []).filter(Boolean).length ? ' · ' + (t.moves || []).filter(Boolean).length + ' moves' : ''); }

  /* ---------- home ---------- */
  function render() {
    var wk = S.hist.filter(function (h) { return h.at > Date.now() - 7 * 864e5; }), mins = Math.round(wk.reduce(function (a, h) { return a + h.secs; }, 0) / 60);
    $('#h-sub').textContent = S.timers.length ? S.timers.length + (S.timers.length === 1 ? ' timer' : ' timers') + (wk.length ? ' · ' + mins + ' min this week' : '') : 'Pick one below or make your own';
    $('#h-mine').innerHTML = S.timers.map(function (t) { return '<button class="iv-card" type="button" data-t="' + t.id + '"><span class="nm">' + esc(t.name) + '</span><span class="tm">' + mmss(total(t)) + '</span><span class="ds">' + esc(desc(t)) + '</span>' + strip(t) + '</button>'; }).join('');
    $('#h-mine').parentElement.hidden = !S.timers.length;
    $('#h-quick').innerHTML = QUICK.map(function (q, i) { return '<button class="iv-q" type="button" data-q="' + i + '"><b>' + esc(q.name) + '</b><small>' + esc(desc(q)) + '</small><em>' + mmss(total(q)) + '</em></button>'; }).join('');
    var hs = S.hist.slice().sort(function (a, b) { return b.at - a.at; }).slice(0, 8);
    $('#h-histw').hidden = !hs.length;
    $('#h-week').textContent = wk.length ? wk.length + ' this week' : '';
    $('#h-hist').innerHTML = hs.map(function (h) { return '<div class="ui-swipe" data-h="' + h.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(h.name) + '</span><span class="ui-row-sub">' + new Date(h.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (h.full ? '' : ' · stopped early') + '</span></span><span class="ui-row-value">' + mmss(h.secs) + '</span></div></div>'; }).join('');
    $$('#h-mine [data-t]').forEach(function (b) { b.onclick = function () { openEdit(S.timers.filter(function (t) { return t.id === b.getAttribute('data-t'); })[0], true); }; });
    $$('#h-quick [data-q]').forEach(function (b) { b.onclick = function () { var q = QUICK[+b.getAttribute('data-q')]; openEdit(Object.assign({}, q, { moves: q.moves.slice() }), false, true); }; });
    $$('#h-hist [data-h]').forEach(function (w) { UI.swipeRow(w, function () { var i = S.hist.findIndex(function (h) { return h.id === w.getAttribute('data-h'); }); if (i < 0) return; var x = S.hist.splice(i, 1)[0]; save(); render(); UI.toast('Deleted', { undo: function () { S.hist.splice(i, 0, x); save(); render(); } }); }); });
  }

  /* ---------- make or change one ---------- */
  var ED = null, EF = null, FROM_Q = false;
  var STEPS = [['prep', 'Get ready', 0, 60, 5], ['work', 'Work', 5, 600, 5], ['rest', 'Rest', 0, 300, 5], ['rounds', 'Rounds', 1, 50, 1], ['sets', 'Sets', 1, 10, 1], ['setRest', 'Rest between sets', 0, 600, 15], ['cool', 'Cool down', 0, 600, 15]];
  function openEdit(t, mine, fromQuick) {
    ED = mine ? t : null; FROM_Q = !!fromQuick;
    EF = JSON.parse(JSON.stringify(t || { name: '', prep: 10, work: 30, rest: 15, rounds: 8, sets: 1, setRest: 60, cool: 0, moves: [] }));
    $('#e-t').textContent = mine ? 'Your timer' : fromQuick ? t.name : 'New timer';
    $('#e-save').textContent = 'Save'; $('#e-start').innerHTML = icon('play') + ' Start';
    $('#e-name').value = EF.name || ''; $('#e-delw').hidden = !mine;
    paintEdit(); UI.sheet('sh-edit');
  }
  function paintEdit() {
    $('#e-steps').innerHTML = STEPS.filter(function (s) { return s[0] !== 'setRest' || EF.sets > 1; }).map(function (s) { var k = s[0], v = EF[k], isN = k === 'rounds' || k === 'sets'; return '<div class="iv-step"><em style="background:' + (COL[k === 'setRest' ? 'setrest' : k] || 'var(--ink3)') + '"></em><b>' + s[1] + (k === 'rounds' ? '<small>' + (EF.moves.filter(Boolean).length ? 'Each round is one move' : 'Work then rest') + '</small>' : '') + '</b><span class="iv-num"><button type="button" data-k="' + k + '" data-d="-1" aria-label="Less ' + s[1].toLowerCase() + '">' + icon('minus') + '</button><span>' + (isN ? v : v ? mmss(v) : 'Off') + '</span><button type="button" data-k="' + k + '" data-d="1" aria-label="More ' + s[1].toLowerCase() + '">' + icon('add') + '</button></span></div>'; }).join('');
    $$('#e-steps [data-k]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'), s = STEPS.filter(function (x) { return x[0] === k; })[0], st = s[4]; if (k === 'work' && EF.work >= 60) st = 15; if ((k === 'work' || k === 'rest') && EF[k] >= 120) st = 30; EF[k] = Math.max(s[2], Math.min(s[3], EF[k] + st * +b.getAttribute('data-d'))); paintEdit(); }; });
    $('#e-moves').innerHTML = EF.moves.map(function (m, i) { return '<div class="iv-move"><input class="ui-input" type="text" maxlength="30" data-m="' + i + '" value="' + esc(m) + '" placeholder="Move ' + (i + 1) + '"><button type="button" data-x="' + i + '" aria-label="Remove move ' + (i + 1) + '">' + icon('close') + '</button></div>'; }).join('');
    $$('#e-moves [data-m]').forEach(function (inp) { inp.oninput = function () { EF.moves[+inp.getAttribute('data-m')] = inp.value; $('#e-total').textContent = mmss(total(EF)); }; });
    $$('#e-moves [data-x]').forEach(function (b) { b.onclick = function () { EF.moves.splice(+b.getAttribute('data-x'), 1); paintEdit(); }; });
    $('#e-addmove').innerHTML = icon('add') + ' Add a move';
    $('#e-total').textContent = mmss(total(EF));
  }
  $('#e-addmove').onclick = function () { if (EF.moves.length >= 20) { UI.toast('Twenty moves at most'); return; } EF.moves.push(''); paintEdit(); var l = $$('#e-moves [data-m]'); if (l.length) l[l.length - 1].focus(); };
  $('#e-cancel').onclick = function () { UI.close('sh-edit'); };
  function keep() {
    var name = $('#e-name').value.trim() || EF.name || 'My timer'; EF.name = name.slice(0, 30); EF.moves = EF.moves.map(function (m) { return String(m || '').trim().slice(0, 30); }).filter(Boolean);
    if (ED) { Object.assign(ED, EF); save(); return ED; }
    var n = Object.assign({ id: uid(), col: 0 }, EF); S.timers.unshift(n); ED = n; save(); return n;
  }
  $('#e-save').onclick = function () { var was = !!ED, t = keep(); UI.close('sh-edit'); render(); UI.toast(was ? 'Saved' : t.name + ' saved · ' + mmss(total(t))); };
  $('#e-start').onclick = function () { var t = FROM_Q && !ED ? Object.assign({ id: 'q' }, EF) : keep(); UI.close('sh-edit'); render(); setTimeout(function () { start(t); }, 260); };
  $('#e-del').onclick = function () { var t = ED, i = S.timers.indexOf(t); if (i < 0) return; S.timers.splice(i, 1); save(); UI.close('sh-edit'); render(); UI.toast(t.name + ' deleted', { undo: function () { S.timers.splice(i, 0, t); save(); render(); } }); };

  /* ---------- sound, voice, buzz ---------- */
  var actx = null, wake = null;
  function audio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } return actx; }
  function beep(hi, long) { if (!S.set.beep) return; var a = audio(); if (!a) return; var t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = hi ? 1320 : 880; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + (long ? .55 : .16)); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + (long ? .6 : .2)); }
  function say(text) { if (!S.set.voice || !window.speechSynthesis) return; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { } }
  function buzz(ms) { if (S.set.buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } }
  async function keepAwake(on) { try { if (on && S.set.wake && navigator.wakeLock && !wake) wake = await navigator.wakeLock.request('screen'); else if (!on && wake) { await wake.release(); wake = null; } } catch (e) { wake = null; } }

  /* ---------- running ---------- */
  var R = null, tick = null;
  function start(t) {
    audio(); var ps = parts(t); if (!ps.length) return;
    R = { t: t, ps: ps, total: total(t), t0: Date.now(), paused: 0, pausedFor: 0, idx: -1, last: -1 };
    $('#run').hidden = false; $('#r-x').innerHTML = icon('close');
    $('#r-bar').innerHTML = ps.map(function (p) { return '<i style="flex:' + p.secs + '"><b style="width:0"></b></i>'; }).join('');
    keepAwake(true); paintCtl(); clearInterval(tick); tick = setInterval(step, 200); step();
  }
  function elapsed() { return ((R.paused || Date.now()) - R.t0 - R.pausedFor) / 1000; }
  function where(e) { var acc = 0; for (var i = 0; i < R.ps.length; i++) { if (e < acc + R.ps[i].secs) return { i: i, into: e - acc }; acc += R.ps[i].secs; } return null; }
  function step() {
    if (!R) return; var e = elapsed(), w = where(e);
    if (!w) { finish(true); return; }
    var p = R.ps[w.i], left = p.secs - w.into, sec = Math.ceil(left - 0.001);
    if (w.i !== R.idx) {
      R.idx = w.i; var c = COL[p.kind]; $('#run').style.setProperty('--pc', c);
      var nx = R.ps[w.i + 1], works = R.ps.filter(function (x) { return x.kind === 'work'; }), wi = works.indexOf(p);
      var doneW = R.ps.slice(0, w.i).filter(function (x) { return x.kind === 'work'; }).length, rt = p.kind === 'work' ? 'Round ' + p.round + ' of ' + R.t.rounds + (R.t.sets > 1 ? ' · set ' + p.set + ' of ' + R.t.sets : '') : p.kind === 'rest' || p.kind === 'setrest' ? (works.length - doneW) + ' to go' : '';
      $('#r-mid').innerHTML = '<div class="iv-ph">' + esc(p.name) + '</div><div class="iv-dial"><svg viewBox="0 0 220 220" aria-hidden="true"><circle class="tr" cx="110" cy="110" r="100"/><circle class="br" id="r-ring" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="0"/></svg><div class="iv-big" id="r-big"></div></div><div class="iv-round">' + rt + '</div>' + (nx ? '<div class="iv-next">Next: ' + esc(nx.name) + ' · ' + len(nx.secs) + '</div>' : '<div class="iv-next">Last one</div>');
      if (R.idx > 0) { beep(true, true); buzz(p.kind === 'work' ? [60, 40, 60] : 120); }
      var isLast = p.kind === 'work' && wi === works.length - 1;
      say(isLast ? 'Last one. ' + p.name : p.name);
    }
    var big = $('#r-big'); if (big && R.last !== sec) { R.last = sec; big.textContent = left >= 60 ? mmss(sec) : String(sec); big.classList.remove('pop'); void big.offsetWidth; if (sec <= S.set.cd && sec > 0) { big.classList.add('pop'); beep(false, false); } }
    $('#r-left').textContent = mmss(R.total - e) + ' left';
    var rg = $('#r-ring'); if (rg) rg.style.strokeDashoffset = (628.3 * Math.min(1, w.into / p.secs)).toFixed(1);
    var bars = $$('#r-bar i'); bars.forEach(function (b, j) { b.classList.toggle('done', j < w.i); var f = j === w.i ? Math.min(1, w.into / p.secs) : 0; b.firstChild.style.width = (j === w.i ? f * 100 : 0) + '%'; });
  }
  function paintCtl() {
    $('#r-bot').innerHTML = '<button type="button" id="r-back" aria-label="Back to the last part">' + icon('back') + '</button><button type="button" class="main" id="r-p" aria-label="' + (R.paused ? 'Resume' : 'Pause') + '">' + icon(R.paused ? 'play' : 'pause') + '</button><button type="button" id="r-skip" aria-label="Skip this part">' + icon('forward') + '</button>';
    $('#r-p').onclick = function () { if (R.paused) { R.pausedFor += Date.now() - R.paused; R.paused = 0; keepAwake(true); } else { R.paused = Date.now(); try { speechSynthesis.cancel(); } catch (e) { } } paintCtl(); step(); };
    $('#r-skip').onclick = function () { var w = where(elapsed()); if (!w) return; jump(w.i + 1); };
    $('#r-back').onclick = function () { var w = where(elapsed()); if (!w) return; jump(w.into > 2 ? w.i : Math.max(0, w.i - 1)); };
  }
  function jump(i) { var acc = 0; for (var j = 0; j < Math.min(i, R.ps.length); j++) acc += R.ps[j].secs; var now = R.paused || Date.now(); R.t0 = now - R.pausedFor - acc * 1000; R.idx = -1; R.last = -1; step(); }
  function finish(full) {
    if (!R) return; clearInterval(tick); var secs = Math.min(R.total, Math.round(elapsed())); keepAwake(false);
    if (secs >= 20) { S.hist.push({ id: uid(), at: Date.now(), name: R.t.name, secs: secs, full: !!full }); save(); }
    if (!full) { R = null; $('#run').hidden = true; render(); if (secs >= 20) UI.toast('Saved · ' + mmss(secs)); return; }
    beep(true, true); buzz([80, 60, 80, 60, 200]); say('Done. Well done.');
    $('#run').style.setProperty('--pc', COL.rest);
    var wk = S.hist.filter(function (h) { return h.at > Date.now() - 7 * 864e5; }).length;
    $('#r-mid').innerHTML = '<div class="iv-done"><svg viewBox="0 0 120 120" style="width:min(44vw,26vh,170px);height:auto;margin:0 auto 18px;display:block" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="rgba(255,255,255,.18)"/><circle cx="60" cy="60" r="40" fill="#fff"/><path d="M42 61l12 12 24-26" fill="none" stroke="' + COL.rest + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>Done</h2><p>' + esc(R.t.name) + '</p><div style="display:flex;gap:28px;justify-content:center;margin-top:22px"><div><b style="display:block;font:800 30px/1 var(--ui-display);font-variant-numeric:tabular-nums">' + mmss(secs) + '</b><small style="font:600 14px/18px var(--ui-font);opacity:.85">time</small></div><div><b style="display:block;font:800 30px/1 var(--ui-display)">' + R.ps.filter(function (x) { return x.kind === 'work'; }).length + '</b><small style="font:600 14px/18px var(--ui-font);opacity:.85">rounds</small></div><div><b style="display:block;font:800 30px/1 var(--ui-display)">' + wk + '</b><small style="font:600 14px/18px var(--ui-font);opacity:.85">this week</small></div></div></div>';
    $('#r-bar').innerHTML = ''; $('#r-left').textContent = '';
    $('#r-bot').innerHTML = '<button type="button" class="main" id="r-done" style="width:auto;padding:0 34px;border-radius:42px;height:62px;font:700 18px/1 var(--ui-font)">Done</button>';
    $('#r-done').onclick = function () { R = null; $('#run').hidden = true; render(); };
  }
  $('#r-x').onclick = function () { if (!R) return; if (!R.paused && elapsed() > 3) { R.paused = Date.now(); } finish(false); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden && R && !R.paused) { keepAwake(true); step(); } });

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#st-beep'), S.set.beep); UI.sw($('#st-voice'), S.set.voice); UI.sw($('#st-buzz'), S.set.buzz); UI.sw($('#st-wake'), S.set.wake);
    if (!window.speechSynthesis) $('#st-voice-sub').textContent = 'This phone can’t speak here';
    $$('#st-cd [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.set.cd); b.onclick = function () { S.set.cd = +b.getAttribute('data-v'); save(); renderSet(); }; });
  }
  ['beep', 'voice', 'buzz', 'wake'].forEach(function (k) { $('#st-' + k).onclick = function () { S.set[k] = !S.set[k]; save(); renderSet(); if (k === 'beep' && S.set.beep) beep(true, false); if (k === 'voice' && S.set.voice) say('Rest'); }; });
  $('#st-copy').onclick = function () { var rows = ['Date,Timer,Minutes,Finished'].concat(S.hist.slice().sort(function (a, b) { return a.at - b.at; }).map(function (h) { return ymd(new Date(h.at)) + ',"' + h.name.replace(/"/g, '""') + '",' + (Math.round(h.secs / 6) / 10) + ',' + (h.full ? 'yes' : 'no'); })); try { navigator.clipboard.writeText(rows.join('\\n')).then(function () { UI.toast('Copied ' + S.hist.length + ' workouts'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); } };
  $('#st-wipe').onclick = function () { var was = JSON.stringify({ t: S.timers, h: S.hist }); S.timers = []; S.hist = []; save(); render(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); S.timers = o.t; S.hist = o.h; save(); render(); } }); };

  /* ---------- moving around ---------- */
  $('#h-new').innerHTML = icon('add'); $('#h-new').onclick = function () { openEdit(null, false); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(); }; });
  try { render(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};