var e=`<!doctype html>
<!-- NAME: Intervals
IDEA: A timer for anything done in steps: HIIT, Tabata, boxing rounds, circuits or a morning routine. Name each step, give it any length or just say it in your own words, then follow the big countdown, colours and beeps.
SHORT: Any routine, step by step
PALETTE: #f4f4f6, #ff5a36, #ffffff, #16171d, #20c997
MODEL: Seconds Pro, Tabata Timer, Interval Timer -->
<html lang="en" data-seed="#ff5a36" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4f4f6">
<title>Intervals</title>
<script type="application/json" id="ui-features">
[
{
"id": "say",
"label": "Say it in your words",
"say": "Describe a timer and the steps are made for you",
"icon": "mic",
"hide": ".iv-say"
},
{
"id": "hist",
"label": "History",
"say": "The timers you finished lately",
"icon": "clock",
"hide": "#h-histw"
}
]
<\/script>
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

/* the editor: named steps of any length, and a box to say it in their own words */
.iv-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.iv-labrow { display: flex; align-items: baseline; justify-content: space-between; }
.iv-labrow .iv-lab { margin-bottom: 8px; }
.iv-labrow span:last-child { font: 500 14px/18px var(--ui-font); color: var(--ink3); }
.iv-say { margin-top: 12px; padding: 12px; border-radius: 18px; background: color-mix(in srgb, var(--accent) 9%, var(--surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent); }
.iv-say textarea { display: block; width: 100%; min-height: 76px; resize: none; border: 0; background: transparent; padding: 2px 2px 6px; font: 400 16px/22px var(--ui-font); color: var(--ink); outline: none; }
.iv-say textarea::placeholder { color: var(--ink3); }
.iv-sayrow { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.iv-sayrow span { display: flex; align-items: center; gap: 6px; font: 500 13px/17px var(--ui-font); color: var(--ink2); min-width: 0; }
.iv-sayrow span svg { width: 16px; height: 16px; flex: none; color: var(--accent); }
.iv-sayrow .ui-btn { flex: none; }
.iv-steps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.iv-srow { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 4px; border-radius: 16px; background: var(--fill); position: relative; transition: box-shadow var(--t-tick) linear; }
.iv-srow.is-drag { z-index: 2; box-shadow: 0 10px 28px rgba(0, 0, 0, .18); background: var(--surface); transition: none; }
.iv-grip { width: 30px; height: 40px; flex: none; display: grid; place-items: center; color: var(--ink3); touch-action: none; cursor: grab; }
.iv-grip svg { width: 18px; height: 18px; }
.iv-dot { width: 26px; height: 26px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .5); }
.iv-sname { flex: 1; min-width: 0; height: 40px; border: 0; background: transparent; padding: 0 4px; font: 600 16px/20px var(--ui-font); color: var(--ink); outline: none; text-overflow: ellipsis; }
.iv-sname::placeholder { color: var(--ink3); font-weight: 500; }
.iv-stime { flex: none; min-width: 64px; height: 40px; padding: 0 12px; border-radius: 12px; background: var(--surface); font: 700 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.iv-sx { width: 36px; height: 40px; flex: none; display: grid; place-items: center; color: var(--ink3); border-radius: 12px; }
.iv-sx svg { width: 18px; height: 18px; }
.iv-addstep { margin-top: 10px; }
.iv-opt .ui-row-value { flex: none; }
.iv-val { min-width: 64px; height: 36px; padding: 0 12px; border-radius: 12px; background: var(--fill); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.iv-val.off { color: var(--ink3); font-weight: 600; }
.iv-num { display: flex; align-items: center; gap: 4px; flex: none; }
.iv-num button { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.iv-num button svg { width: 18px; height: 18px; }
.iv-num span { min-width: 40px; text-align: center; font: 700 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-total { margin-top: 18px; padding: 14px 16px; border-radius: 16px; background: color-mix(in srgb, var(--accent) 12%, var(--surface)); display: flex; justify-content: space-between; align-items: baseline; font: 600 15px/20px var(--ui-font); }
.iv-total b { font: 800 24px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
/* how long: type it, nudge it, or tap a common length; nothing is out of reach */
.iv-tbig { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 6px 0 14px; }
.iv-tbig button { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); flex: none; }
.iv-tbig button svg { width: 22px; height: 22px; }
.iv-tbig input { width: 150px; height: 64px; border: 0; border-radius: 18px; background: var(--fill); text-align: center; font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: var(--ink); outline: none; }
.iv-tbig input:focus { box-shadow: inset 0 0 0 2px var(--accent); }
.iv-tchips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.iv-tchips button { height: 42px; border-radius: 12px; background: var(--fill); font: 600 15px/1 var(--ui-font); color: var(--ink); }
.iv-tchips button.on { background: var(--accent); color: var(--accent-ink); }
.iv-thint { margin: 14px 2px 4px; font: 500 13px/18px var(--ui-font); color: var(--ink2); text-align: center; }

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
      
    </div></div>
    <button class="ui-fab" type="button" id="h-new" aria-label="Make a timer"></button>
  </section>

  <section class="ui-screen" id="set" data-sub="Your timers, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="iv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Beeps</span><span class="ui-row-sub">A countdown before each change</span></span><button class="ui-switch" type="button" role="switch" id="st-beep" aria-label="Beeps"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Say each part out loud</span><span class="ui-row-sub" id="st-voice-sub">“Rest”, “Foundation”, “Last one”</span></span><button class="ui-switch" type="button" role="switch" id="st-voice" aria-label="Say each part out loud"></button></div>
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
<div class="ui-sheet full" id="sh-edit" hidden role="dialog" aria-label="A timer">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-t">New timer</h2><button class="ui-navbtn strong" type="button" id="e-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="e-name" type="text" maxlength="30" placeholder="Name it, like Morning makeup">
    <div class="iv-say">
      <textarea id="e-say" rows="3" maxlength="600" aria-label="Say what the timer should do" placeholder="Or just say it: “10 seconds to get ready, foundation 1 minute, concealer 45 seconds, then powder 30 seconds”"></textarea>
      <div class="iv-sayrow"><span id="e-sayhint"></span><button class="ui-btn sm" type="button" id="e-sayb">Make the steps</button></div>
    </div>
    <div class="iv-labrow"><span class="iv-lab">Steps</span><span id="e-count"></span></div>
    <div class="iv-steps" id="e-steps"></div>
    <button class="ui-btn gray block iv-addstep" type="button" id="e-addstep"></button>
    <span class="iv-lab">Around the steps</span>
    <div class="ui-list" id="e-opts"></div>
    <div class="iv-total"><span>All in</span><b id="e-total"></b></div>
    <button class="ui-btn block" type="button" id="e-start" style="margin-top:14px"></button>
    <div id="e-delw"><button class="ui-btn gray block" type="button" id="e-del" style="margin-top:14px;color:var(--bad)">Delete this timer</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- how long a step lasts -->
<div class="ui-sheet" id="sh-time" hidden role="dialog" aria-label="How long">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-off">Off</button><h2 id="t-t">How long</h2><button class="ui-navbtn strong" type="button" id="t-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="iv-tbig"><button type="button" id="t-less" aria-label="Less"></button><input id="t-val" type="text" inputmode="numeric" autocomplete="off" aria-label="How long, minutes and seconds"><button type="button" id="t-more" aria-label="More"></button></div>
    <div class="iv-tchips" id="t-chips"></div>
    <p class="iv-thint">Type it as minutes and seconds, like 1:30, or just seconds, like 90</p>
    <div style="height:10px"></div>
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
  // Each step has its own colour; rests are green, getting ready blue and cooling down violet.
  var COL = { prep: '#3b6fd8', rest: '#1fa67a', setrest: '#0f8a8a', cool: '#7a5af8' };
  var STEPCOL = ['#ff5a36', '#e5484d', '#d6409f', '#8e4ec6', '#5b4fd8', '#0f8a8a', '#a05a2c', '#57606f'];
  var colOf = function (p) { return p.kind === 'work' ? (p.rest ? COL.rest : STEPCOL[(p.col || 0) % STEPCOL.length]) : COL[p.kind] || STEPCOL[0]; };
  var isRest = function (n) { return /^\\s*(rest|break|pause|breather|recover(y)?)\\s*$/i.test(String(n || '')); };
  function st(name, secs, col) { return { id: uid(), name: name, secs: secs, col: col || 0 }; }

  /* ---------- ready-made timers to start from ---------- */
  // A timer is a list of named steps, each as long as it needs, gone through once or many times, with an optional
  // rest after each step, a rest between rounds, a moment to get ready and a cool down (Julian, 16 December: the old
  // fixed work, rest and rounds could not be renamed, removed or set to any time).
  var QUICK = [
    { name: 'Tabata', steps: [st('Work', 20)], rep: 8, restEach: 10, restRound: 0, prep: 10, cool: 0 },
    { name: 'HIIT 40/20', steps: [st('Work', 40)], rep: 10, restEach: 20, restRound: 0, prep: 10, cool: 60 },
    { name: 'Boxing rounds', steps: [st('Round', 180)], rep: 6, restEach: 60, restRound: 0, prep: 10, cool: 0 },
    { name: 'EMOM 12', steps: [st('Every minute', 60)], rep: 12, restEach: 0, restRound: 0, prep: 10, cool: 0 },
    { name: 'Core circuit', steps: [st('Plank', 40), st('Crunches', 40, 1), st('Mountain climbers', 40, 2), st('Leg raises', 40, 3), st('Side plank', 40, 4), st('Bicycle crunches', 40, 5)], rep: 3, restEach: 15, restRound: 60, prep: 10, cool: 60 },
    { name: 'Brush your teeth', steps: [st('Top left', 30), st('Top right', 30, 1), st('Bottom left', 30, 2), st('Bottom right', 30, 3)], rep: 1, restEach: 0, restRound: 0, prep: 3, cool: 0 }
  ];
  var copyT = function (t) { var c = JSON.parse(JSON.stringify(t)); c.steps = (c.steps || []).map(function (x) { return Object.assign({}, x, { id: uid() }); }); return c; };
  // A timer saved before steps (work, rest, rounds, sets and moves) is read as steps.
  function norm(t) {
    if (!t || typeof t !== 'object') return null;
    if (Array.isArray(t.steps)) { t.steps = t.steps.filter(function (x) { return x && x.secs > 0; }).map(function (x) { return { id: x.id || uid(), name: String(x.name || '').slice(0, 30), secs: Math.max(1, Math.min(10800, Math.round(+x.secs) || 30)), col: +x.col || 0 }; }); t.rep = Math.max(1, Math.min(99, +t.rep || 1)); ['restEach', 'restRound', 'prep', 'cool'].forEach(function (k) { t[k] = Math.max(0, Math.min(10800, Math.round(+t[k]) || 0)); }); return t; }
    var mv = (t.moves || []).filter(function (m) { return m && String(m).trim(); }), work = +t.work || 30, rounds = Math.max(1, +t.rounds || 1), sets = Math.max(1, +t.sets || 1), steps = [];
    if (mv.length) for (var i = 0; i < rounds; i++) steps.push(st(String(mv[i % mv.length]).slice(0, 30), work, i % STEPCOL.length));
    else steps.push(st('Work', work));
    return { id: t.id || uid(), col: 0, name: String(t.name || 'My timer').slice(0, 30), steps: steps, rep: mv.length ? sets : rounds * sets, restEach: +t.rest || 0, restRound: mv.length && sets > 1 ? (+t.setRest || 0) : 0, prep: +t.prep || 0, cool: +t.cool || 0 };
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.timers = (Array.isArray(S.timers) ? S.timers : []).map(norm).filter(Boolean); S.hist = Array.isArray(S.hist) ? S.hist : [];
  S.set = Object.assign({ beep: true, voice: true, buzz: true, wake: true, cd: 3 }, S.set || {});
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') {
    S.timers.push({ id: uid(), col: 0, name: 'Leg day finisher', steps: [st('Squat jumps', 40), st('Lunges', 40, 1), st('Wall sit', 40, 2), st('Glute bridges', 40, 3)], rep: 3, restEach: 15, restRound: 60, prep: 10, cool: 60 });
    S.timers.push({ id: uid(), col: 0, name: 'Morning makeup', steps: [st('Moisturiser', 45, 2), st('Foundation', 60, 1), st('Concealer', 45, 3), st('Brows', 60, 4), st('Mascara', 45, 6)], rep: 1, restEach: 0, restRound: 0, prep: 5, cool: 0 });
    S.timers.push(Object.assign({ id: uid(), col: 0 }, copyT(QUICK[0]), { name: 'Morning Tabata' }));
    var now = Date.now(); [[0, 'Morning Tabata', 220], [1, 'Leg day finisher', 840], [1, 'Morning makeup', 260], [3, 'Morning makeup', 260], [4, 'Morning Tabata', 220], [6, 'Leg day finisher', 840]].forEach(function (h) { S.hist.push({ id: uid(), at: now - h[0] * 864e5 - 3 * 36e5, name: h[1], secs: h[2], full: true }); });
    save();
  }

  /* ---------- a timer as a list of parts ---------- */
  function parts(t) {
    var out = [], ss = (t.steps || []).filter(function (x) { return x && x.secs > 0; }), rep = Math.max(1, t.rep || 1);
    if (!ss.length) return out;
    if (t.prep > 0) out.push({ kind: 'prep', name: t.prepName || 'Get ready', secs: t.prep });
    for (var r = 1; r <= rep; r++) {
      for (var i = 0; i < ss.length; i++) {
        var x = ss[i], rs = isRest(x.name);
        out.push({ kind: 'work', rest: rs, name: x.name || ('Step ' + (i + 1)), secs: x.secs, col: x.col || 0, round: r, step: i + 1 });
        var endR = i === ss.length - 1;
        if (endR && r === rep) break;
        if (endR && t.restRound > 0) out.push({ kind: 'setrest', name: 'Rest', secs: t.restRound, round: r });
        else if (t.restEach > 0 && !rs && !(ss[i + 1] && isRest(ss[i + 1].name))) out.push({ kind: 'rest', name: 'Rest', secs: t.restEach, round: r });
      }
    }
    if (t.cool > 0) out.push({ kind: 'cool', name: 'Cool down', secs: t.cool });
    return out;
  }
  var total = function (t) { return parts(t).reduce(function (a, p) { return a + p.secs; }, 0); };
  function strip(t) { var ps = parts(t), tt = total(t) || 1; return '<span class="iv-strip">' + ps.map(function (p) { return '<i style="flex:' + (p.secs / tt).toFixed(4) + ';background:' + colOf(p) + '"></i>'; }).join('') + '</span>'; }
  function desc(t) {
    var ss = t.steps || [], n = ss.length, rep = t.rep || 1;
    if (n === 1) return rep + ' × ' + len(ss[0].secs) + (t.restEach ? ' on, ' + len(t.restEach) + ' off' : rep > 1 ? ' each' : '');
    return n + ' steps' + (rep > 1 ? ', ' + rep + ' rounds' : '') + (t.restEach ? ' · ' + len(t.restEach) + ' rests' : '');
  }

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
    $$('#h-quick [data-q]').forEach(function (b) { b.onclick = function () { openEdit(copyT(QUICK[+b.getAttribute('data-q')]), false, true); }; });
    $$('#h-hist [data-h]').forEach(function (w) { UI.swipeRow(w, function () { var i = S.hist.findIndex(function (h) { return h.id === w.getAttribute('data-h'); }); if (i < 0) return; var x = S.hist.splice(i, 1)[0]; save(); render(); UI.toast('Deleted', { undo: function () { S.hist.splice(i, 0, x); save(); render(); } }); }); });
  }

  /* ---------- make or change one ---------- */
  var ED = null, EF = null, FROM_Q = false;
  function openEdit(t, mine, fromQuick) {
    ED = mine ? t : null; FROM_Q = !!fromQuick;
    EF = t ? copyT(t) : { name: '', steps: [st('', 30)], rep: 1, restEach: 0, restRound: 0, prep: 5, cool: 0 };
    $('#e-t').textContent = mine ? 'Your timer' : fromQuick ? t.name : 'New timer';
    $('#e-start').innerHTML = icon('play') + ' Start';
    $('#e-name').value = EF.name || ''; $('#e-say').value = ''; $('#e-say').style.height = ''; $('#e-delw').hidden = !mine;
    paintEdit(); UI.sheet('sh-edit');
  }
  function paintTotals() {
    var n = EF.steps.length;
    $('#e-count').textContent = n ? n + (n === 1 ? ' step' : ' steps') : '';
    $('#e-total').textContent = mmss(total(EF));
  }
  function stepRow(x, i) {
    return '<div class="iv-srow" data-id="' + x.id + '">' +
      '<span class="iv-grip" role="button" tabindex="-1" aria-label="Drag to move ' + esc(x.name || 'this step') + '">' + icon('list') + '</span>' +
      '<button class="iv-dot" type="button" data-dot style="background:' + (isRest(x.name) ? COL.rest : STEPCOL[(x.col || 0) % STEPCOL.length]) + '" aria-label="Change its colour"></button>' +
      '<input class="iv-sname" type="text" maxlength="30" data-name value="' + esc(x.name) + '" placeholder="Step ' + (i + 1) + '" aria-label="Step ' + (i + 1) + ' name">' +
      '<button class="iv-stime" type="button" data-time aria-label="How long">' + mmss(x.secs) + '</button>' +
      '<button class="iv-sx" type="button" data-x aria-label="Remove ' + esc(x.name || 'this step') + '">' + icon('close') + '</button></div>';
  }
  var stepOf = function (el) { var id = el.closest('.iv-srow').getAttribute('data-id'); return EF.steps.filter(function (x) { return x.id === id; })[0]; };
  function paintEdit() {
    $('#e-steps').innerHTML = EF.steps.map(stepRow).join('');
    $$('#e-steps .iv-srow').forEach(function (row) {
      var x = stepOf(row), inp = row.querySelector('[data-name]');
      inp.oninput = function () { x.name = inp.value; var d = row.querySelector('[data-dot]'); d.style.background = isRest(x.name) ? COL.rest : STEPCOL[(x.col || 0) % STEPCOL.length]; paintTotals(); };
      row.querySelector('[data-dot]').onclick = function () { x.col = ((x.col || 0) + 1) % STEPCOL.length; this.style.background = isRest(x.name) ? COL.rest : STEPCOL[x.col]; };
      row.querySelector('[data-time]').onclick = function () { askTime(x.name || 'This step', x.secs, false, function (v) { x.secs = v; paintEdit(); }); };
      row.querySelector('[data-x]').onclick = function () {
        if (EF.steps.length === 1) { UI.need(inp, 'A timer needs at least one step'); return; }
        var i = EF.steps.indexOf(x); EF.steps.splice(i, 1); paintEdit();
        UI.toast('Step removed', { undo: function () { EF.steps.splice(i, 0, x); paintEdit(); } });
      };
      grip(row);
    });
    $('#e-addstep').innerHTML = icon('add') + ' Add a step';
    var opt = function (k, title, sub) { var v = EF[k]; return '<div class="ui-row iv-opt"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span>' + (sub ? '<span class="ui-row-sub">' + sub + '</span>' : '') + '</span><button class="iv-val' + (v ? '' : ' off') + '" type="button" data-opt="' + k + '">' + (v ? mmss(v) : 'Off') + '</button></div>'; };
    $('#e-opts').innerHTML =
      opt('restEach', 'Rest after each step', EF.steps.length > 1 ? 'Between one step and the next' : 'Between one go and the next') +
      '<div class="ui-row iv-opt"><span class="ui-row-main"><span class="ui-row-title">Go through it</span><span class="ui-row-sub">' + (EF.rep === 1 ? 'Once' : EF.rep + ' times') + '</span></span><span class="iv-num"><button type="button" data-rep="-1" aria-label="Fewer times">' + icon('minus') + '</button><span>' + EF.rep + '</span><button type="button" data-rep="1" aria-label="More times">' + icon('add') + '</button></span></div>' +
      (EF.rep > 1 && EF.steps.length > 1 ? opt('restRound', 'Rest between rounds', 'After the last step, before going again') : '') +
      opt('prep', EF.prepName ? EF.prepName + ' first' : 'Get ready first', EF.prepName ? 'Once, before the steps' : 'A countdown before it starts') +
      opt('cool', 'Cool down at the end', '');
    $$('#e-opts [data-opt]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-opt'); askTime(b.closest('.ui-row').querySelector('.ui-row-title').textContent, EF[k] || ({ restEach: 15, restRound: 60, prep: 10, cool: 60 })[k], true, function (v) { EF[k] = v; paintEdit(); }); }; });
    $$('#e-opts [data-rep]').forEach(function (b) { b.onclick = function () { EF.rep = Math.max(1, Math.min(99, EF.rep + +b.getAttribute('data-rep'))); paintEdit(); }; });
    paintTotals();
  }
  // Drag a step by its handle to put it somewhere else in the order.
  function grip(row) {
    var g = row.querySelector('.iv-grip'), y0 = 0, on = false, h = 0, moved = false;
    g.addEventListener('pointerdown', function (e) { on = true; moved = false; y0 = e.clientY; h = row.offsetHeight + 8; row.classList.add('is-drag'); try { g.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } e.preventDefault(); });
    g.addEventListener('pointermove', function (e) {
      if (!on) return; var dy = e.clientY - y0, prev = row.previousElementSibling, next = row.nextElementSibling; if (Math.abs(dy) > 4) moved = true;
      if (dy > h / 2 && next) { next.after(row); y0 += h; dy -= h; } else if (dy < -h / 2 && prev) { prev.before(row); y0 -= h; dy += h; }
      row.style.transform = 'translateY(' + dy + 'px)';
    });
    var end = function () {
      if (!on) return; on = false; row.classList.remove('is-drag'); row.style.transform = '';
      // a tap rather than a drag: say how it works, with a little lift of the step
      if (!moved) { if (row.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) row.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' }); UI.toast('Hold the handle and drag to change the order'); return; }
      var ids = $$('#e-steps .iv-srow').map(function (r) { return r.getAttribute('data-id'); });
      EF.steps.sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); }); paintTotals();
    };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  }
  $('#e-addstep').onclick = function () {
    if (EF.steps.length >= 40) { UI.toast('Forty steps at most'); return; }
    var last = EF.steps[EF.steps.length - 1]; EF.steps.push(st('', last ? last.secs : 30, EF.steps.length % STEPCOL.length)); paintEdit();
    var l = $$('#e-steps [data-name]'); if (l.length) l[l.length - 1].focus();
  };
  $('#e-cancel').onclick = function () { UI.close('sh-edit'); };
  function keep() {
    var name = $('#e-name').value.trim() || EF.name || (EF.steps.length > 1 ? 'My routine' : 'My timer'); EF.name = name.slice(0, 30);
    EF.steps = EF.steps.map(function (x, i) { return Object.assign(x, { name: String(x.name || '').trim().slice(0, 30) || ('Step ' + (i + 1)) }); });
    if (ED) { Object.assign(ED, EF); save(); return ED; }
    var n = Object.assign({ id: uid(), col: 0 }, EF); S.timers.unshift(n); ED = n; save(); return n;
  }
  $('#e-save').onclick = function () { var was = !!ED, t = keep(); UI.close('sh-edit'); render(); UI.toast(was ? 'Saved' : t.name + ' saved · ' + mmss(total(t))); };
  $('#e-start').onclick = function () { var t = FROM_Q && !ED ? Object.assign({ id: 'q' }, EF, { name: $('#e-name').value.trim() || EF.name }) : keep(); UI.close('sh-edit'); render(); setTimeout(function () { start(t); }, 260); };
  $('#e-del').onclick = function () { var t = ED, i = S.timers.indexOf(t); if (i < 0) return; S.timers.splice(i, 1); save(); UI.close('sh-edit'); render(); UI.toast(t.name + ' deleted', { undo: function () { S.timers.splice(i, 0, t); save(); render(); } }); };

  /* ---------- how long: any length, typed, nudged or tapped ---------- */
  var TQ = null, CHIPS = [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 300, 600];
  var short = function (v) { return v < 60 ? v + ' s' : v % 60 ? mmss(v) : (v / 60) + ' min'; };
  function readTime(str) {
    var m = String(str || '').trim().match(/^(\\d{1,3})(?::(\\d{1,2}))?$/); if (!m) return null;
    var v = m[2] != null ? (+m[1]) * 60 + (+m[2]) : +m[1]; return v > 0 && v <= 10800 ? v : null;
  }
  function askTime(title, v, canOff, done) {
    TQ = { v: v, done: done, off: canOff };
    $('#t-t').textContent = title; $('#t-off').textContent = canOff ? 'Off' : 'Cancel';
    paintTime(); UI.sheet('sh-time');
  }
  function paintTime() {
    $('#t-val').value = mmss(TQ.v);
    $('#t-chips').innerHTML = CHIPS.map(function (c) { return '<button type="button" data-c="' + c + '"' + (c === TQ.v ? ' class="on"' : '') + '>' + short(c) + '</button>'; }).join('');
    $$('#t-chips [data-c]').forEach(function (b) { b.onclick = function () { TQ.v = +b.getAttribute('data-c'); paintTime(); }; });
  }
  var nudge = function (d) { var step = TQ.v < 60 ? 5 : TQ.v < 300 ? 15 : 60; TQ.v = Math.max(1, Math.min(10800, (d < 0 && TQ.v <= step ? TQ.v - 1 : TQ.v + d * step))); paintTime(); };
  $('#t-less').innerHTML = icon('minus'); $('#t-more').innerHTML = icon('add');
  $('#t-less').onclick = function () { nudge(-1); }; $('#t-more').onclick = function () { nudge(1); };
  $('#t-val').oninput = function () { var v = readTime(this.value); if (v) { TQ.v = v; $$('#t-chips [data-c]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-c') === v); }); } };
  $('#t-val').onfocus = function () { var el = this; setTimeout(function () { try { el.select(); } catch (e) { /* fine */ } }, 30); };
  $('#t-done').onclick = function () { var v = readTime($('#t-val').value) || TQ.v; var f = TQ.done; UI.close('sh-time'); f(v); };
  $('#t-off').onclick = function () { var f = TQ.done, off = TQ.off; UI.close('sh-time'); if (off) f(0); };

  /* ---------- say it in their own words ---------- */
  // Read on the phone first (free and instant); when that finds no steps, the AI reads it.
  var NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, ninety: 90 };
  var DUR = /(\\d+(?:\\.\\d+)?)\\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\\b|(\\d{1,2}):(\\d{2})\\b/g;
  function words(t) {
    t = ' ' + String(t || '').toLowerCase().replace(/[’']/g, '').replace(/×/g, ' x ').replace(/-/g, ' ') + ' ';
    t = t.replace(/\\b(twenty|thirty|forty|fifty|sixty)\\s+(one|two|three|four|five|six|seven|eight|nine)\\b/g, function (m, a, b) { return NUMW[a] + NUMW[b]; });
    t = t.replace(/\\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|ninety)\\b/g, function (m) { return NUMW[m]; });
    t = t.replace(/\\b(?:a|an)\\s+(?=(?:minute|min|second|sec|hour)s?\\b)/g, '1 ');
    t = t.replace(/(\\d+)\\s*(?:minutes?|mins?)\\s+and\\s+a\\s+half\\b/g, function (m, n) { return (n * 60 + 30) + ' seconds'; })
         .replace(/(\\d+)\\s+and\\s+a\\s+half\\s+(?:minutes?|mins?)\\b/g, function (m, n) { return (n * 60 + 30) + ' seconds'; })
         .replace(/\\bhalf\\s+(?:a\\s+|an\\s+|1\\s+)?(?:minute|min)\\b/g, '30 seconds');
    return t;
  }
  function durIn(c) {
    var tot = 0, found = false;
    var rest = c.replace(DUR, function (m, n, u, mm, ss) { found = true; if (mm !== undefined && ss !== undefined) tot += (+mm) * 60 + (+ss); else { var k = u.charAt(0); n = parseFloat(n); tot += k === 'h' ? n * 3600 : k === 'm' ? n * 60 : n; } return ' '; });
    var bare = false;
    if (!found) { var b = rest.match(/\\b(\\d{1,4})\\b/); if (b && +b[1] >= 5 && +b[1] <= 7200) { tot = +b[1]; found = bare = true; rest = rest.replace(b[0], ' '); } }
    return found ? { secs: Math.round(tot), rest: rest, bare: bare } : null;
  }
  var FILL = /\\b(for|of|do|doing|then|and|to|a|an|the|about|around|roughly|spend|spending|with|on|my|first|next|finally|last|lastly|after|that|start|starting|begin|it|each|time|go|lets|let|i|want|need|please|timer|some|just|do|then|followed|by|plus|is|are|be|ill|will|have|has)\\b/g;
  function nameOf(t) { t = t.replace(FILL, ' ').replace(/[^a-z0-9&+ ]/g, ' ').replace(/\\s+/g, ' ').trim(); return t ? (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 30) : ''; }
  function readSay(text) {
    var t = words(text), out = { steps: [], rep: 0, restEach: -1, restRound: -1, prep: -1, cool: -1, sure: true }, m;
    // a ready-made one named on its own ("tabata", "brush my teeth")
    var low = t.replace(/[^a-z0-9 ]/g, ' ').replace(/\\s+/g, ' ').trim();
    for (var q = 0; q < QUICK.length; q++) { var qn = QUICK[q].name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\\s+/g, ' ').trim(); if (low === qn || low === qn.split(' ')[0] || (q === 5 && /^(brush(ing)?\\s+(my\\s+|your\\s+)?teeth|teeth)$/.test(low))) { var c = copyT(QUICK[q]); c.name = QUICK[q].name; c.sure = true; return c; } }
    if ((m = t.match(/(\\d+)\\s*(?:s|secs?|seconds?)?\\s*(?:on|work(?:ing)?)[\\s,\\/]+(\\d+)\\s*(?:s|secs?|seconds?)?\\s*(?:off|rest(?:ing)?)\\b/))) { out.steps.push(st('Work', +m[1])); out.restEach = +m[2]; t = t.replace(m[0], ' , '); }
    if ((m = t.match(/\\b(?:repeat(?:\\s+(?:it|that|them|all|this))?|do\\s+(?:it|that|this|all)|go\\s+through\\s+(?:it|that|them))\\s+(\\d+)\\s*(?:times|x)?\\b|\\b(\\d+)\\s*(?:rounds?|times|sets?|laps?|cycles?)\\b|\\bx\\s*(\\d+)\\b/))) { out.rep = +(m[1] || m[2] || m[3]); t = t.replace(m[0], ' , '); }
    var chunks = t.split(/,|;|\\n|\\.\\s|\\band then\\b|\\bthen\\b|\\bfollowed by\\b|\\bafter that\\b|\\bnext\\b|\\bfinally\\b/);
    var bits = [];
    chunks.forEach(function (c) {
      var n = (c.match(DUR) || []).length;
      if (n < 2) { bits.push(c); return; }
      var parts2 = c.split(/\\band\\b|\\bplus\\b/); if (parts2.length > 1) { bits.push.apply(bits, parts2); return; }
      // several lengths in one breath: cut after each one, or before each one when the length comes first
      var idx = [], re = new RegExp(DUR.source, 'g'), x; while ((x = re.exec(c))) idx.push([x.index, x.index + x[0].length]);
      var lead = c.slice(0, idx[0][0]).trim();
      if (lead) { var from = 0; idx.forEach(function (p) { bits.push(c.slice(from, p[1])); from = p[1]; }); }
      else { idx.forEach(function (p, k) { bits.push(c.slice(p[0], k + 1 < idx.length ? idx[k + 1][0] : c.length)); }); }
    });
    var each = 0;
    bits.forEach(function (c) {
      c = c.trim(); if (!c) return; var d = durIn(c);
      if (/\\b(rest|break|pause)\\b/.test(c) && /\\bbetween\\s+(?:the\\s+)?(?:rounds?|sets?|laps?|goes)\\b|\\bafter\\s+(?:each|every)\\s+(?:round|set|lap)\\b/.test(c)) { if (d) out.restRound = d.secs; return; }
      if (/\\b(rest|break|pause)\\b/.test(c) && /\\b(?:between|after)\\s+(?:each|every|steps?|moves?|them|exercises?|each one)\\b/.test(c)) { if (d) out.restEach = d.secs; return; }
      if (d && /\\b(get(?:ting)? ready|prep(?:are)?|count(?:\\s*down|\\s*in)?|warm(?:ing)?\\s*up)\\b/.test(c) && !out.steps.length && out.prep < 0) { out.prep = d.secs; if (/warm/.test(c)) out.prepName = 'Warm up'; return; }
      if (d && /\\bcool(?:ing)?\\s*down\\b/.test(c)) { out.cool = d.secs; return; }
      if (d && /\\b(each|apiece|every one|all of them)\\b/.test(c) && !nameOf(d.rest)) { each = d.secs; return; }
      var nm = nameOf(d ? d.rest : c); if (!nm && !d) return;
      if (!d || d.bare || !nm || /\\d|\\b(side|sides|times|rounds?)\\b/.test(nm)) out.sure = false;
      out.steps.push(st(nm || ('Step ' + (out.steps.length + 1)), d ? d.secs : 0, out.steps.length % STEPCOL.length));
    });
    var known = out.steps.filter(function (x) { return x.secs > 0; }).map(function (x) { return x.secs; });
    if (each && out.steps.every(function (x) { return !x.secs || x.secs === each; })) out.sure = out.steps.every(function (x) { return x.name && !/\\d/.test(x.name); });
    out.steps.forEach(function (x) { if (!x.secs) x.secs = each || known[0] || 30; });
    return out;
  }
  function useSaid(r, how) {
    if (!r || !r.steps || !r.steps.length) return false;
    EF.steps = r.steps.slice(0, 40).map(function (x, i) { return { id: uid(), name: String(x.name || ('Step ' + (i + 1))).slice(0, 30), secs: Math.max(1, Math.min(10800, Math.round(+x.secs) || 30)), col: i % STEPCOL.length }; });
    ['restEach', 'restRound', 'prep', 'cool'].forEach(function (k) { if (r[k] >= 0) EF[k] = Math.max(0, Math.min(10800, Math.round(+r[k]) || 0)); });
    if (r.rep > 0) EF.rep = Math.max(1, Math.min(99, Math.round(r.rep)));
    EF.prepName = r.prepName ? String(r.prepName).slice(0, 20) : '';
    if (r.name && !$('#e-name').value.trim()) $('#e-name').value = String(r.name).slice(0, 30);
    paintEdit(); UI.toast(how + ' ' + EF.steps.length + (EF.steps.length === 1 ? ' step' : ' steps') + ' · ' + mmss(total(EF)));
    return true;
  }
  var canAsk = !!(window.host && typeof window.host.ai === 'function');
  // the box grows with what they say, so nothing they said scrolls out of sight
  var grow = function () { var ta = $('#e-say'); ta.style.height = 'auto'; ta.style.height = Math.min(190, Math.max(76, ta.scrollHeight)) + 'px'; };
  $('#e-say').addEventListener('input', grow);
  $('#e-sayhint').innerHTML = icon('mic') + '<span>Tap the microphone on your keyboard to speak it</span>';
  $('#e-sayb').onclick = async function () {
    var ta = $('#e-say'), text = ta.value.trim(), btn = this;
    if (!text) { UI.need(ta, 'Say what it should do, like “plank 30 seconds, rest 10, squats 30”'); return; }
    // Read on the phone when it is clear (every step with its own length); otherwise the AI reads it, and the phone's
    // reading is the fallback.
    var mine = readSay(text);
    if ((mine.sure || !canAsk) && useSaid(mine, 'Made')) return;
    if (!canAsk) { UI.need(ta, 'Say how long each part is, like “foundation 1 minute”'); return; }
    btn.disabled = true; btn.textContent = 'Reading it…';
    var r = null;
    try { r = await window.host.ai('Turn this description of a timer into JSON only, in this shape: {"name": a short name or "", "steps": [{"name": "...", "secs": seconds}], "rep": how many times to go through all the steps (1 if not said), "restEach": seconds of rest after each step (0 if none), "restRound": seconds of rest between rounds (0 if none), "prep": seconds to get ready at the start (0 if none), "cool": seconds of cool down at the end (0 if none)}. Description: ' + text.slice(0, 600), { json: true }); } catch (e) { r = null; }
    btn.disabled = false; btn.textContent = 'Make the steps';
    if (!useSaid(r && typeof r === 'object' ? r : null, 'Made') && !useSaid(mine, 'Made')) UI.need(ta, 'Couldn’t read that. Try “name, how long”, like “foundation 1 minute”');
  };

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
      R.idx = w.i; var c = colOf(p); $('#run').style.setProperty('--pc', c);
      var nx = R.ps[w.i + 1], works = R.ps.filter(function (x) { return x.kind === 'work'; }), wi = works.indexOf(p);
      var nS = (R.t.steps || []).length, rep = R.t.rep || 1, doneW = R.ps.slice(0, w.i).filter(function (x) { return x.kind === 'work'; }).length;
      var rt = p.kind === 'work' ? (nS > 1 ? (rep > 1 ? 'Round ' + p.round + ' of ' + rep + ' · ' : '') + 'Step ' + p.step + ' of ' + nS : rep > 1 ? 'Round ' + p.round + ' of ' + rep : '') : p.kind === 'rest' || p.kind === 'setrest' ? (works.length - doneW) + ' to go' : '';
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
    $('#r-mid').innerHTML = '<div class="iv-done"><svg viewBox="0 0 120 120" style="width:min(44vw,26vh,170px);height:auto;margin:0 auto 18px;display:block" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="rgba(255,255,255,.18)"/><circle cx="60" cy="60" r="40" fill="#fff"/><path d="M42 61l12 12 24-26" fill="none" stroke="' + COL.rest + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>Done</h2><p>' + esc(R.t.name) + '</p><div style="display:flex;gap:28px;justify-content:center;margin-top:22px"><div><b style="display:block;font:800 30px/1 var(--ui-display);font-variant-numeric:tabular-nums">' + mmss(secs) + '</b><small style="font:600 14px/18px var(--ui-font);opacity:.85">time</small></div><div><b style="display:block;font:800 30px/1 var(--ui-display)">' + R.ps.filter(function (x) { return x.kind === 'work'; }).length + '</b><small style="font:600 14px/18px var(--ui-font);opacity:.85">' + ((R.t.steps || []).length > 1 ? 'steps' : 'rounds') + '</small></div><div><b style="display:block;font:800 30px/1 var(--ui-display)">' + wk + '</b><small style="font:600 14px/18px var(--ui-font);opacity:.85">this week</small></div></div></div>';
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