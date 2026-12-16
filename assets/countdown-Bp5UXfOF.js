var e=`<!doctype html>
<!-- NAME: Countdowns
IDEA: Count down to everything coming up, from holidays and birthdays to exams, each in its own colour, ticking to the second.
SHORT: Days until what is next
PALETTE: #f6f6f8, #ff3b6b, #ffffff, #111114, #2a9df4
MODEL: Countdown: Event Countdown, Countdown, Exam Countdown -->
<html lang="en" data-seed="#ff3b6b" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f6f8">
<title>Countdowns</title>
<script type="application/json" id="ui-features">
[
{
"id": "cal",
"label": "Calendar",
"say": "Every countdown on a month",
"icon": "calendar",
"hide": "[aria-label=Calendar], #h-cal"
},
{
"id": "tags",
"label": "Groups",
"say": "Sort countdowns into groups like Trips or Birthdays",
"icon": "tag",
"hide": "#tags"
},
{
"id": "search",
"label": "Search",
"say": "Find a countdown by name",
"icon": "search",
"hide": "#srch-w, #d-find"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
.cd-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.cd-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.cd-top h1 { margin: 0; }
.cd-rbs { display: flex; gap: 10px; }
.cd-rb { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: 0 0 0 .5px var(--line); }
.cd-rb:active { transform: scale(.9); transition-duration: 60ms; }
.cd-rb svg.ui-i { width: 21px; height: 21px; }
.cd-tags { display: flex; gap: 8px; overflow-x: auto; padding: 14px var(--side) 2px; scrollbar-width: none; }
.cd-tags::-webkit-scrollbar { display: none; }
.cd-tags button { flex: none; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--surface); color: var(--ink); font: 600 14px/1 var(--ui-font); box-shadow: 0 0 0 .5px var(--line); }
.cd-tags button.on { background: var(--ink); color: var(--bg); box-shadow: none; }

/* one countdown: a full-width bar in its own colour, the number large on the right */
.cd-list { display: grid; gap: 8px; padding: 14px var(--side) 0; }
.cd-sw { border-radius: 18px; overflow: hidden; }
.cd-row { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 12px 0 12px 12px; border-radius: 18px; background: var(--c); color: #fff; position: relative; overflow: hidden; min-height: 70px; }
.cd-row::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255, 255, 255, .16), rgba(255, 255, 255, 0) 55%); pointer-events: none; }
.cd-row:active { filter: brightness(.94); }
.cd-row .ic { width: 44px; height: 44px; border-radius: 13px; flex: none; display: grid; place-items: center; background: rgba(255, 255, 255, .22); }
.cd-row .ic svg.ui-i { width: 26px; height: 26px; color: #fff; stroke-width: 1.9; }
.cd-row .m { flex: 1; min-width: 0; }
.cd-row .m b { display: block; font: 700 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cd-row .m small { display: block; font: 500 13px/17px var(--ui-font); color: rgba(255, 255, 255, .85); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.cd-row .n { flex: none; align-self: stretch; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 76px; padding: 0 12px; background: rgba(0, 0, 0, .1); margin: -12px 0; }
.cd-row .n b { font: 800 28px/30px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.cd-row .n small { font: 600 11px/14px var(--ui-font); color: rgba(255, 255, 255, .85); white-space: nowrap; }
.cd-row.past { filter: saturate(.55); }
.cd-row .now { font: 800 18px/22px var(--ui-display); }

/* the bar at the bottom, as the leaders have it: search, coming or gone, add */
.cd-dock { position: absolute; left: var(--side); right: var(--side); bottom: calc(var(--safe-bottom) + 16px); z-index: 6; display: flex; align-items: center; gap: 10px; }
.cd-dock .rd { width: 52px; height: 52px; border-radius: 50%; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--surface) 82%, transparent); color: var(--ink); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--line), 0 10px 24px -12px rgba(0, 0, 0, .35); }
.cd-dock .rd.add { background: var(--ink); color: var(--bg); }
.cd-dock .rd svg.ui-i { width: 24px; height: 24px; }
.cd-dock .seg { flex: 1; height: 52px; border-radius: 26px; display: flex; padding: 4px; background: color-mix(in srgb, var(--surface) 82%, transparent); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--line), 0 10px 24px -12px rgba(0, 0, 0, .35); }
.cd-dock .seg button { flex: 1; border-radius: 22px; font: 600 15px/1 var(--ui-font); color: var(--ink2); }
.cd-dock .seg button.on { background: var(--bg); color: var(--ink); box-shadow: 0 1px 4px rgba(0, 0, 0, .12); }
.cd-dock .seg small { font: 500 13px/1 var(--ui-font); color: var(--ink3); margin-left: 4px; }
.cd-search { padding: calc(var(--safe-top) + 10px) var(--side) 0; display: flex; align-items: center; gap: 10px; }
.cd-search[hidden] { display: none; }
.cd-search .ui-input { flex: 1; min-width: 0; }
.cd-cancel { flex: none; font: 400 17px/22px var(--ui-font); color: var(--accent); padding: 8px 2px; }
.cd-empty { text-align: center; padding: 34px var(--side) 0; color: var(--ink2); font: 400 16px/22px var(--ui-font); }
.cd-empty svg { width: 170px; height: 130px; display: block; margin: 0 auto 8px; }
.cd-empty .ui-btn { margin-top: 16px; }
.cd-empty .ui-btn svg.ui-i { width: 20px; height: 20px; }
#one .cd-in { width: 100%; }

/* one countdown, opened: its colour fills the screen */
#one { background: var(--c, var(--accent)); color: #fff; }
#one .ui-scroll { display: flex; flex-direction: column; }
.cd-otop { display: flex; justify-content: space-between; align-items: center; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.cd-otop button { height: 40px; min-width: 40px; padding: 0 14px; border-radius: 20px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; background: rgba(255, 255, 255, .2); color: #fff; font: 600 15px/1 var(--ui-font); }
.cd-otop button svg.ui-i { width: 20px; height: 20px; }
.cd-hero { text-align: center; padding: 34px var(--side) 0; }
.cd-hero .big-ic { width: 104px; height: 104px; margin: 0 auto; border-radius: 30px; display: grid; place-items: center; background: rgba(255, 255, 255, .2); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .3); }
.cd-hero .big-ic svg.ui-i { width: 58px; height: 58px; stroke-width: 1.6; color: #fff; }
.cd-hero h2 { margin: 18px 0 0; font: 800 32px/37px var(--ui-display); letter-spacing: -.02em; }
.cd-hero p { margin: 6px 0 0; font: 500 16px/21px var(--ui-font); color: rgba(255, 255, 255, .85); }
.cd-tick { display: flex; justify-content: center; gap: 8px; margin: 26px var(--side) 0; }
.cd-tick div { flex: 1; max-width: 86px; padding: 14px 0 10px; border-radius: 18px; background: rgba(0, 0, 0, .14); text-align: center; }
.cd-tick b { display: block; font: 800 34px/38px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.cd-tick small { display: block; font: 600 12px/15px var(--ui-font); color: rgba(255, 255, 255, .8); margin-top: 2px; }
.cd-wait { margin: 26px var(--side) 0; padding: 16px; border-radius: 20px; background: rgba(255, 255, 255, .16); }
.cd-wait .bar { height: 10px; border-radius: 5px; background: rgba(0, 0, 0, .16); overflow: hidden; margin-top: 10px; }
.cd-wait .bar i { display: block; height: 100%; border-radius: 5px; background: #fff; }
.cd-wait b { font: 700 16px/21px var(--ui-font); }
.cd-wait small { display: block; font: 500 14px/19px var(--ui-font); color: rgba(255, 255, 255, .85); margin-top: 8px; }
.cd-note { margin: 12px var(--side) 0; padding: 16px; border-radius: 20px; background: rgba(255, 255, 255, .16); font: 400 16px/22px var(--ui-font); white-space: pre-wrap; }
.cd-party { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.cd-party i { position: absolute; top: -12px; width: 8px; height: 12px; border-radius: 2px; animation: cd-fall 2.6s cubic-bezier(.3, .6, .5, 1) forwards; }
@keyframes cd-fall { to { transform: translateY(105vh) rotate(540deg); opacity: .8; } }
@media (prefers-reduced-motion: reduce) { .cd-party { display: none; } }

/* the month */
.cd-cal { margin: 14px var(--side) 0; border-radius: 22px; background: var(--surface); padding: 12px; box-shadow: 0 0 0 .5px var(--line); }
.cd-mhead { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 8px; font: 700 17px/22px var(--ui-font); }
.cd-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
.cd-grid .wd { font: 600 12px/18px var(--ui-font); color: var(--ink3); padding-bottom: 4px; }
.cd-grid button { height: 46px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font: 500 16px/1 var(--ui-font); color: var(--ink); }
.cd-grid button.out { visibility: hidden; }
.cd-grid button.today span:first-child { color: var(--accent); font-weight: 800; }
.cd-grid button.sel { background: var(--ink); color: var(--bg); }
.cd-grid button.sel.today span:first-child { color: var(--bg); }
.cd-grid .dots { display: flex; gap: 2px; height: 5px; }
.cd-grid .dots i { width: 5px; height: 5px; border-radius: 50%; background: var(--c); }

/* adding one */
.cd-lab { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin: 18px 0 8px; }
.cd-pre { display: grid; grid-template-columns: 1fr; margin-top: 2px; }
.cd-preview { margin-top: 4px; }
.cd-cols { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.cd-cols button { aspect-ratio: 1; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 3px var(--bg); outline: 2px solid transparent; }
.cd-cols button.on { outline-color: var(--c); }
.cd-icons { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.cd-icons button { aspect-ratio: 1; border-radius: 14px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.cd-icons button svg.ui-i { width: 24px; height: 24px; }
.cd-icons button.on { background: var(--c, var(--accent)); color: #fff; }
.cd-two { display: flex; gap: 10px; }
.cd-two > * { flex: 1; min-width: 0; }
.cd-more { padding: 22px var(--side) 0; }
.cd-more .ui-title3 { margin: 0 0 10px; }
.cd-qgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cd-qtile { display: flex; align-items: center; gap: 10px; min-height: 58px; padding: 0 14px; border-radius: 16px; background: color-mix(in srgb, var(--qc) 12%, var(--surface)); color: var(--ink); font: 600 16px/20px var(--ui-font); text-align: left; transition: transform var(--t-tick) var(--ease); }
.cd-qtile:active { transform: scale(.97); }
.cd-qtile .ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: var(--qc); color: #fff; flex: none; }
.cd-qtile .ic svg.ui-i { width: 19px; height: 19px; }
.cd-quick { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- every countdown -->
  <section class="ui-screen" id="home">
    <div class="ui-scroll">
      <div class="cd-in">
        <div class="cd-top"><h1 class="ui-largetitle">Countdowns</h1><div class="cd-rbs"><button class="cd-rb" type="button" id="h-cal" aria-label="Calendar"></button><button class="cd-rb" type="button" id="h-set" aria-label="Settings"></button></div></div>
        <div class="cd-search" id="srch-w" hidden><input class="ui-input" id="srch" type="search" placeholder="Search your countdowns" autocomplete="off"><button class="cd-cancel" type="button" id="srch-x">Cancel</button></div>
        <div class="cd-tags" id="tags"></div>
        <div class="cd-list" id="list"></div>
      </div>
    </div>
    <div class="cd-dock">
      <button class="rd" type="button" id="d-find" aria-label="Search"></button>
      <div class="seg" id="d-seg"><button type="button" data-v="past">Gone<small id="n-past"></small></button><button type="button" data-v="next" class="on">Coming<small id="n-next"></small></button></div>
      <button class="rd add" type="button" id="d-add" aria-label="Add a countdown"></button>
    </div>
  </section>

  <!-- one countdown -->
  <section class="ui-screen" id="one" hidden>
    <div class="ui-scroll" style="position:relative">
      <div class="cd-party" id="party"></div>
      <div class="cd-in">
        <div class="cd-otop"><button type="button" id="o-back" aria-label="Back"></button><button type="button" id="o-edit">Edit</button></div>
        <div class="cd-hero"><div class="big-ic" id="o-ic"></div><h2 id="o-t"></h2><p id="o-d"></p></div>
        <div class="cd-tick" id="o-tick"></div>
        <div class="cd-wait" id="o-wait"></div>
        <div class="cd-note" id="o-note" hidden></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- the month -->
  <section class="ui-screen" id="cal" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Calendar</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="c-today">Today</button></div></header>
    <div class="ui-scroll">
      <div class="cd-in">
        <div class="cd-top" style="padding-top:4px"><h1 class="ui-largetitle">Calendar</h1></div>
        <div class="cd-cal"><div class="cd-mhead"><button class="ui-iconbtn" type="button" id="c-prev" aria-label="Month before"></button><span id="c-lab"></span><button class="ui-iconbtn" type="button" id="c-next" aria-label="Month after"></button></div><div class="cd-grid" id="c-grid"></div></div>
        <div class="cd-list" id="c-list"></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- settings -->
  <section class="ui-screen" id="set" data-sub="Kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="cd-in">
        <div class="cd-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Show</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Hours and minutes when close</span><span class="ui-row-sub">Under a day to go, count in hours, then minutes</span></span><button class="ui-switch" type="button" role="switch" id="s-hrs" aria-label="Hours and minutes when close"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Week starts on</span></span><div class="ui-seg" id="s-wk" style="width:160px"><button type="button" data-v="1">Monday</button><button type="button" data-v="0">Sunday</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Groups</h3></div><div class="ui-list" id="s-tags"></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every countdown</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every countdown and group. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>
</div>

<!-- a countdown, new or changed -->
<div class="ui-sheet full" id="sh-ed" hidden role="dialog" aria-label="Countdown">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-t">New countdown</h2><button class="ui-navbtn strong" type="button" id="e-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="cd-preview" id="e-prev"></div>
    <span class="cd-lab">What are you counting down to?</span>
    <input class="ui-input" id="e-name" type="text" maxlength="40" placeholder="Holiday, a birthday, an exam…" autocomplete="off">
    <div class="cd-quick" id="e-quick"></div>
    <span class="cd-lab">When</span>
    <div class="cd-two"><input class="ui-input" id="e-date" type="date"><input class="ui-input" id="e-time" type="time"></div>
    <span class="cd-lab">Comes round again</span>
    <div class="ui-seg" id="e-rep"><button type="button" data-v="">Never</button><button type="button" data-v="y">Every year</button><button type="button" data-v="m">Month</button><button type="button" data-v="w">Week</button></div>
    <div id="e-born-w" hidden><span class="cd-lab">Born in (to show their age)</span><input class="ui-input" id="e-born" type="number" inputmode="numeric" min="1900" max="2100" placeholder="Optional, like 1990"></div>
    <span class="cd-lab">Group</span>
    <div class="ui-chips" id="e-tag"></div>
    <span class="cd-lab">Colour</span>
    <div class="cd-cols" id="e-col"></div>
    <span class="cd-lab">Picture</span>
    <div class="cd-icons" id="e-ic"></div>
    <span class="cd-lab">A note</span>
    <textarea class="ui-input" id="e-note" rows="3" maxlength="300" placeholder="Optional: where, what to pack, what to bring"></textarea>
    <div id="e-del-w" hidden><button class="ui-btn gray block" type="button" id="e-del" style="margin-top:18px;color:var(--bad)">Delete this countdown</button></div>
    <div style="height:20px"></div>
  </div></div>
</div>

<!-- a group -->
<div class="ui-sheet" id="sh-tag" hidden role="dialog" aria-label="Group">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-cancel">Cancel</button><h2 id="t-t">Group</h2><button class="ui-navbtn strong" type="button" id="t-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="t-name" type="text" maxlength="20" placeholder="Like Family, or Uni" autocomplete="off" style="margin-top:6px">
    <div id="t-del-w" hidden><button class="ui-btn gray block" type="button" id="t-del" style="margin-top:16px;color:var(--bad)">Delete this group</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'countdown:v1', MIN = 6e4, HR = 36e5, DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var COLS = ['#ff3b6b', '#ff7a1a', '#f5b301', '#34c759', '#12b5a5', '#2a9df4', '#3d5afe', '#8e44ec', '#e040a0', '#a2845e', '#5f6b7a', '#111114'];
  var ICONS = ['calendar', 'gift', 'heart', 'luggage', 'star', 'book', 'pen', 'trophy', 'music', 'people', 'briefcase', 'tree', 'snow', 'sun', 'moon', 'cup', 'glass', 'car', 'home', 'walk', 'dumbbell', 'game', 'tv', 'camera', 'cart', 'shirt', 'umbrella', 'bolt', 'flame', 'leaf', 'medal', 'bed', 'phone', 'target', 'clock', 'drop'];
  var TAGS0 = [['bday', 'Birthdays'], ['trip', 'Trips'], ['exam', 'Exams'], ['life', 'Life'], ['work', 'Work']];
  var QUICK = [['Holiday', 'luggage', '#2a9df4', 'trip', ''], ['Birthday', 'gift', '#ff3b6b', 'bday', 'y'], ['Exam', 'pen', '#8e44ec', 'exam', ''], ['Christmas', 'tree', '#34c759', 'life', 'y'], ['Anniversary', 'heart', '#e040a0', 'life', 'y'], ['Gig', 'music', '#ff7a1a', 'life', '']];

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.items = Array.isArray(S.items) ? S.items : []; S.tags = Array.isArray(S.tags) ? S.tags : TAGS0.slice(); S.hrs = S.hrs !== false; S.wk = S.wk === 0 ? 0 : 1;
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function at(days, h, m) { var d = new Date(); d.setHours(h || 0, m || 0, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); }
  function demo() {
    var now = Date.now();
    S.items = [
      { id: uid(), n: 'Maths paper 1', t: at(0, 18, 30), allday: false, c: '#8e44ec', ic: 'pen', tag: 'exam', note: 'Calculator, ruler, black pens. Main hall.', made: now - 20 * DAY },
      { id: uid(), n: 'Lisbon with Sam', t: at(9, 6, 40), allday: false, c: '#2a9df4', ic: 'luggage', tag: 'trip', note: 'Passports in the top drawer.', made: now - 60 * DAY },
      { id: uid(), n: 'Mum', t: at(17), allday: true, c: '#ff3b6b', ic: 'gift', tag: 'bday', rep: 'y', born: 1966, made: now - 200 * DAY },
      { id: uid(), n: 'Christmas', t: at(10), allday: true, c: '#34c759', ic: 'tree', tag: 'life', rep: 'y', made: now - 30 * DAY },
      { id: uid(), n: 'Driving test', t: at(31, 10, 15), allday: false, c: '#ff7a1a', ic: 'car', tag: 'life', made: now - 40 * DAY },
      { id: uid(), n: 'Chemistry', t: at(44, 9), allday: false, c: '#12b5a5', ic: 'book', tag: 'exam', note: 'Paper 2, room 4', made: now - 20 * DAY },
      { id: uid(), n: 'Leah and Tom’s wedding', t: at(95), allday: true, c: '#e040a0', ic: 'heart', tag: 'life', made: now - 90 * DAY },
      { id: uid(), n: 'Half term', t: at(58), allday: true, c: '#f5b301', ic: 'sun', tag: 'life', made: now - 10 * DAY },
      { id: uid(), n: 'Gig at the Roundhouse', t: at(-6, 19, 30), allday: false, c: '#3d5afe', ic: 'music', tag: 'life', made: now - 50 * DAY }
    ];
  }

  /* ---------- the next time it comes round ---------- */
  function when(it, from) { // a yearly, monthly or weekly one moves on once it has passed (a whole day for all-day ones)
    var t = it.t, now = from || Date.now(), grace = it.allday ? DAY : 0;
    if (!it.rep) return t;
    var d = new Date(t), guard = 0;
    while (d.getTime() + grace <= now && guard++ < 600) {
      if (it.rep === 'y') d.setFullYear(d.getFullYear() + 1); else if (it.rep === 'm') d.setMonth(d.getMonth() + 1); else d.setDate(d.getDate() + 7);
    }
    return d.getTime();
  }
  function dayDiff(t) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(t); b.setHours(0, 0, 0, 0); return Math.round((b - a) / DAY); }
  function left(it) { // the number and its words on the right of a row
    var t = when(it), now = Date.now(), ms = t - now, dd = dayDiff(t);
    if (it.allday ? dd === 0 : ms <= 0 && ms > -HR * 3) return { n: '', w: 'today', now: true };
    if (ms < 0 || (it.allday && dd < 0)) { var ago = -dd; return ago === 1 ? { n: 1, w: 'day ago' } : { n: ago, w: 'days ago', past: true }; }
    if (!it.allday && S.hrs && ms < DAY) { if (ms < HR) { var m = Math.max(1, Math.ceil(ms / MIN)); return { n: m, w: m === 1 ? 'min to go' : 'mins to go' }; } var h = Math.floor(ms / HR); return { n: h, w: h === 1 ? 'hour to go' : 'hours to go' }; }
    return { n: dd, w: dd === 1 ? 'day to go' : 'days to go' };
  }
  function dateLine(it) {
    var t = when(it), d = new Date(t), s = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
    if (!it.allday) s += ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (it.rep === 'y' && it.born) s += ' · turns ' + (d.getFullYear() - it.born);
    else if (it.rep) s += ' · every ' + { y: 'year', m: 'month', w: 'week' }[it.rep];
    return s;
  }
  function isPast(it) { return !it.rep && (it.allday ? dayDiff(it.t) < 0 : it.t < Date.now() - HR * 3); }

  /* ---------- the drawings, made for this app ---------- */
  function calArt() {
    return '<svg viewBox="0 0 170 130" aria-hidden="true"><rect x="38" y="22" width="94" height="88" rx="18" fill="var(--surface)" stroke="var(--line)"/><path d="M38 40a18 18 0 0 1 18-18h58a18 18 0 0 1 18 18v6H38z" fill="var(--accent)"/>' +
      '<rect x="58" y="12" width="8" height="20" rx="4" fill="var(--ink3)"/><rect x="104" y="12" width="8" height="20" rx="4" fill="var(--ink3)"/><text x="85" y="92" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="38" fill="var(--ink)">12</text>' +
      '<circle class="ui-twinkle" cx="140" cy="30" r="5" fill="#f5b301"/><circle class="ui-twinkle" style="animation-delay:-1.3s" cx="26" cy="54" r="4" fill="#2a9df4"/><g class="ui-twinkle" style="animation-delay:-2.1s"><rect x="138" y="88" width="8" height="8" rx="2" fill="#34c759" transform="rotate(25 142 92)"/></g><g class="ui-twinkle" style="animation-delay:-3s"><rect x="20" y="96" width="7" height="7" rx="2" fill="#8e44ec" transform="rotate(-20 23 99)"/></g></svg>';
  }

  /* ---------- the list ---------- */
  var mode = 'next', tag = '', q = '';
  function row(it) {
    var l = left(it), past = isPast(it);
    return '<div class="ui-swipe cd-sw" data-id="' + it.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row cd-row' + (past ? ' past' : '') + '" type="button" data-open="' + it.id + '" style="--c:' + it.c + '"><span class="ic">' + icon(it.ic || 'calendar') + '</span><span class="m"><b>' + esc(it.n) + '</b><small>' + esc(dateLine(it)) + '</small></span><span class="n">' + (l.now ? '<span class="now">Today</span><small>it is here</small>' : '<b>' + l.n + '</b><small>' + l.w + '</small>') + '</span></button></div>';
  }
  function wire(scope) {
    $$(scope + ' .ui-swipe').forEach(function (w) { var it = byId(w.getAttribute('data-id')); UI.swipeRow(w, function () { remove(it); }); });
    $$(scope + ' [data-open]').forEach(function (b) { b.onclick = function () { openOne(byId(b.getAttribute('data-open'))); }; });
  }
  function renderHome() {
    var all = S.items, next = all.filter(function (i) { return !isPast(i); }), past = all.filter(isPast);
    $('#n-next').textContent = next.length; $('#n-past').textContent = past.length;
    $$('#d-seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === mode); });
    var used = {}; all.forEach(function (i) { if (i.tag) used[i.tag] = 1; });
    var tags = S.tags.filter(function (t) { return used[t[0]]; });
    if (tag && !used[tag]) tag = '';
    $('#tags').hidden = tags.length < 2;
    $('#tags').innerHTML = '<button type="button" data-tag="" class="' + (tag ? '' : 'on') + '">All</button>' + tags.map(function (t) { return '<button type="button" data-tag="' + t[0] + '" class="' + (tag === t[0] ? 'on' : '') + '">' + esc(t[1]) + '</button>'; }).join('');
    $$('#tags [data-tag]').forEach(function (b) { b.onclick = function () { tag = b.getAttribute('data-tag'); renderHome(); }; });
    var list = (mode === 'next' ? next : past).filter(function (i) { return (!tag || i.tag === tag) && (!q || i.n.toLowerCase().indexOf(q) >= 0); });
    list.sort(function (a, b) { return mode === 'next' ? when(a) - when(b) : b.t - a.t; });
    if (!all.length) {
      $('#list').innerHTML = '<div class="cd-empty">' + calArt() + 'Nothing to count down to yet. Add a holiday, a birthday or an exam.<br><button class="ui-btn" type="button" id="e-first">' + icon('add') + 'Add a countdown</button></div>';
      $('#e-first').onclick = function () { openEd(null); }; return;
    }
    // A short list never leaves half the screen empty (Julian, 15 December): something new to count down to, one tap each.
    var few = !q && list.length < 4, more = few ? '<div class="cd-more"><h2 class="ui-title3">' + (list.length ? 'Something else to look forward to?' : 'Something to look forward to?') + '</h2><div class="cd-qgrid">' + QUICK.map(function (x, i) { return '<button class="cd-qtile" type="button" data-qq="' + i + '" style="--qc:' + x[2] + '"><span class="ic">' + icon(x[1]) + '</span>' + x[0] + '</button>'; }).join('') + '</div></div>' : '';
    $('#list').innerHTML = (list.length ? list.map(row).join('') : '<div class="cd-empty" style="padding-top:18px">' + (q ? 'Nothing called that.' : mode === 'past' ? 'Nothing has gone by yet.' : 'Nothing coming up here.') + '</div>') + more;
    $$('#list [data-qq]').forEach(function (b) { b.onclick = function () { openEd(null); var c = $('#e-quick [data-q="' + b.getAttribute('data-qq') + '"]'); if (c) c.click(); }; });
    wire('#list');
  }
  function byId(id) { return S.items.filter(function (i) { return i.id === id; })[0]; }
  function remove(it) {
    var i = S.items.indexOf(it); if (i < 0) return; S.items.splice(i, 1); save(); renderAll();
    UI.toast('Deleted ' + it.n, { ms: 6000, undo: function () { S.items.splice(i, 0, it); save(); renderAll(); } });
  }
  $$('#d-seg button').forEach(function (b) { b.onclick = function () { mode = b.getAttribute('data-v'); renderHome(); }; });
  $('#d-add').onclick = function () { openEd(null); };
  // the search takes the title's place while it is open, the way iPhone search does
  function searchOpen(on) { var w = $('#srch-w'); w.hidden = !on; $('.cd-top').hidden = on; if (on) $('#srch').focus(); else { q = ''; $('#srch').value = ''; renderHome(); } }
  $('#d-find').onclick = function () { searchOpen($('#srch-w').hidden); };
  $('#srch-x').onclick = function () { searchOpen(false); };
  $('#srch').addEventListener('input', function () { q = this.value.trim().toLowerCase(); renderHome(); });

  /* ---------- one, opened ---------- */
  var open = null, tickT = 0;
  function openOne(it) {
    open = it; $('#one').style.setProperty('--c', it.c);
    $('#o-ic').innerHTML = icon(it.ic || 'calendar'); $('#o-t').textContent = it.n; $('#o-d').textContent = dateLine(it);
    $('#o-note').hidden = !it.note; $('#o-note').textContent = it.note || '';
    $('#party').innerHTML = '';
    UI.push('one'); tick(); clearInterval(tickT); tickT = setInterval(tick, 1000);
    if (left(it).now) party();
  }
  function tick() {
    if (!open || UI.top() !== 'one') { clearInterval(tickT); return; }
    var t = when(open), ms = t - Date.now(), past = ms < 0, a = Math.abs(ms);
    var d = Math.floor(a / DAY), h = Math.floor(a % DAY / HR), m = Math.floor(a % HR / MIN), s = Math.floor(a % MIN / 1000);
    $('#o-tick').innerHTML = [[d, d === 1 ? 'day' : 'days'], [pad(h), 'hours'], [pad(m), 'mins'], [pad(s), 'secs']].map(function (x) { return '<div><b>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('');
    var made = open.made || (t - 30 * DAY), span = Math.max(1, t - made), f = Math.max(0, Math.min(1, (Date.now() - made) / span));
    var wk = Math.floor(a / (7 * DAY)), sleeps = Math.max(0, dayDiff(t));
    $('#o-wait').innerHTML = past ? '<b>' + (left(open).now ? 'It is today' : 'This has gone by') + '</b><small>' + (left(open).now ? 'Enjoy it.' : d + (d === 1 ? ' day' : ' days') + ' ago.') + '</small>' :
      '<b>' + Math.round(f * 100) + '% of the wait done</b><div class="bar"><i style="width:' + (f * 100).toFixed(1) + '%"></i></div><small>' + (sleeps === 1 ? 'One more sleep.' : sleeps + ' sleeps' + (wk >= 2 ? ', or ' + wk + ' weeks' : '') + '.') + ' ' + Math.round(a / HR).toLocaleString('en-GB') + ' hours to go.</small>';
  }
  function party() {
    var h = ''; for (var i = 0; i < 40; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + ['#fff', '#f5b301', '#ffd1dc', '#9be7ff'][i % 4] + ';animation-delay:' + (Math.random() * .8).toFixed(2) + 's;transform:rotate(' + Math.round(Math.random() * 180) + 'deg)"></i>';
    $('#party').innerHTML = h;
  }
  $('#o-back').onclick = function () { clearInterval(tickT); open = null; UI.pop(); renderAll(); };
  $('#o-edit').onclick = function () { if (open) openEd(open); };

  /* ---------- the month ---------- */
  var month = new Date(); month.setDate(1); var sel = ymd();
  function renderCal() {
    month.setHours(0, 0, 0, 0);
    $('#c-lab').textContent = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var nowM = new Date(); $('#c-today').hidden = sel === ymd() && month.getMonth() === nowM.getMonth() && month.getFullYear() === nowM.getFullYear();
    var first = new Date(month), off = (first.getDay() - S.wk + 7) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    var names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], h = '';
    for (var k = 0; k < 7; k++) h += '<span class="wd">' + names[(k + S.wk) % 7] + '</span>';
    var on = {};
    S.items.forEach(function (it) { // every time it falls in this month
      var t = it.t, guard = 0, end = new Date(month.getFullYear(), month.getMonth() + 1, 1).getTime();
      if (it.rep) { var d0 = new Date(it.t); while (d0.getTime() < month.getTime() && guard++ < 600) { if (it.rep === 'y') d0.setFullYear(d0.getFullYear() + 1); else if (it.rep === 'm') d0.setMonth(d0.getMonth() + 1); else d0.setDate(d0.getDate() + 7); } t = d0.getTime(); }
      guard = 0; while (t < end && guard++ < 10) { if (t >= month.getTime()) { var k2 = ymd(new Date(t)); (on[k2] = on[k2] || []).push(it); } if (!it.rep) break; var d1 = new Date(t); if (it.rep === 'y') d1.setFullYear(d1.getFullYear() + 1); else if (it.rep === 'm') d1.setMonth(d1.getMonth() + 1); else d1.setDate(d1.getDate() + 7); t = d1.getTime(); }
    });
    for (var i = 0; i < off; i++) h += '<button class="out" type="button" tabindex="-1" aria-hidden="true"></button>';
    for (var dd = 1; dd <= days; dd++) {
      var key = ymd(new Date(month.getFullYear(), month.getMonth(), dd)), its = on[key] || [];
      h += '<button type="button" data-day="' + key + '" class="' + (key === ymd() ? 'today ' : '') + (key === sel ? 'sel' : '') + '"><span>' + dd + '</span><span class="dots">' + its.slice(0, 3).map(function (x) { return '<i style="--c:' + x.c + '"></i>'; }).join('') + '</span></button>';
    }
    $('#c-grid').innerHTML = h;
    $$('#c-grid [data-day]').forEach(function (b) { b.onclick = function () { sel = b.getAttribute('data-day'); renderCal(); }; });
    var list = on[sel] || [];
    $('#c-list').innerHTML = list.length ? list.map(row).join('') : '<div class="cd-empty" style="padding-top:18px">Nothing on ' + new Date(sel + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '.<br><button class="ui-btn tinted" type="button" id="c-add" style="margin-top:12px">' + icon('add') + 'Add one on this day</button></div>';
    if ($('#c-add')) $('#c-add').onclick = function () { openEd(null, sel); };
    wire('#c-list');
  }
  $('#c-prev').onclick = function () { month.setMonth(month.getMonth() - 1); renderCal(); };
  $('#c-next').onclick = function () { month.setMonth(month.getMonth() + 1); renderCal(); };
  $('#c-today').onclick = function () { month = new Date(); month.setDate(1); sel = ymd(); renderCal(); };
  $('#h-cal').onclick = function () { renderCal(); UI.push('cal'); };

  /* ---------- adding or changing one ---------- */
  var E = null;
  function openEd(it, day) {
    var d = it ? new Date(it.t) : day ? new Date(day + 'T12:00') : new Date(Date.now() + 7 * DAY);
    E = it ? JSON.parse(JSON.stringify(it)) : { id: uid(), n: '', t: d.getTime(), allday: true, c: COLS[S.items.length % COLS.length], ic: 'calendar', tag: '', rep: '', made: Date.now() };
    E._edit = !!it;
    $('#e-t').textContent = it ? 'Edit' : 'New countdown';
    $('#e-name').value = E.n; $('#e-date').value = ymd(d); $('#e-time').value = E.allday ? '' : pad(d.getHours()) + ':' + pad(d.getMinutes());
    $('#e-born').value = E.born || ''; $('#e-note').value = E.note || '';
    $('#e-quick').hidden = !!it;
    $('#e-quick').innerHTML = QUICK.map(function (x, i) { return '<button class="ui-chip" type="button" data-q="' + i + '">' + x[0] + '</button>'; }).join('');
    $$('#e-quick [data-q]').forEach(function (b) { b.onclick = function () { var x = QUICK[+b.getAttribute('data-q')]; if (!$('#e-name').value.trim()) $('#e-name').value = x[0]; E.ic = x[1]; E.c = x[2]; E.tag = x[3]; E.rep = x[4]; paint(); }; });
    $('#e-del-w').hidden = !it;
    paint(); UI.sheet('sh-ed');
    if (!it) setTimeout(function () { try { $('#e-name').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 350);
  }
  function paint() {
    $$('#e-rep button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === (E.rep || '')); });
    $('#e-born-w').hidden = E.rep !== 'y';
    $('#e-tag').innerHTML = '<button class="ui-chip' + (E.tag ? '' : ' on') + '" type="button" data-t="">None</button>' + S.tags.map(function (t) { return '<button class="ui-chip' + (E.tag === t[0] ? ' on' : '') + '" type="button" data-t="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('');
    $$('#e-tag [data-t]').forEach(function (b) { b.onclick = function () { E.tag = b.getAttribute('data-t'); paint(); }; });
    $('#e-col').innerHTML = COLS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (E.c === c ? 'on' : '') + '" style="--c:' + c + '" aria-label="Colour"></button>'; }).join('');
    $$('#e-col [data-c]').forEach(function (b) { b.onclick = function () { E.c = b.getAttribute('data-c'); paint(); }; });
    $('#e-ic').style.setProperty('--c', E.c);
    $('#e-ic').innerHTML = ICONS.map(function (n) { return '<button type="button" data-i="' + n + '" class="' + (E.ic === n ? 'on' : '') + '" aria-label="' + n + '">' + icon(n) + '</button>'; }).join('');
    $$('#e-ic [data-i]').forEach(function (b) { b.onclick = function () { E.ic = b.getAttribute('data-i'); paint(); }; });
    preview();
  }
  function read() {
    E.n = $('#e-name').value.trim(); var dv = $('#e-date').value, tv = $('#e-time').value;
    if (dv) { var p = dv.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); if (tv) { var q2 = tv.split(':'); d.setHours(+q2[0], +q2[1], 0, 0); E.allday = false; } else E.allday = true; E.t = d.getTime(); }
    var b = parseInt($('#e-born').value, 10); E.born = E.rep === 'y' && b > 1900 && b < 2100 ? b : 0;
    E.note = $('#e-note').value.trim();
  }
  function preview() { read(); var it = JSON.parse(JSON.stringify(E)); if (!it.n) it.n = 'Your countdown'; $('#e-prev').innerHTML = row(it).replace('ui-swipe ', '').replace('<button class="ui-swipe-act" type="button">Delete</button>', ''); var r = $('#e-prev .cd-row'); if (r) { r.removeAttribute('data-open'); r.setAttribute('tabindex', '-1'); r.style.pointerEvents = 'none'; } }
  ['#e-name', '#e-date', '#e-time', '#e-born'].forEach(function (s) { $(s).addEventListener('input', preview); });
  $$('#e-rep button').forEach(function (b) { b.onclick = function () { E.rep = b.getAttribute('data-v'); paint(); }; });
  $('#e-cancel').onclick = function () { UI.close('sh-ed'); };
  $('#e-save').onclick = function () {
    read(); if (!E.n) { UI.need('#e-name', 'What is it you are counting down to?'); return; }
    if (!$('#e-date').value) { UI.need('#e-date', 'Pick a day'); return; }
    var it = byId(E.id), edit = E._edit; delete E._edit;
    if (it) { for (var k in E) it[k] = E[k]; } else S.items.push(E);
    save(); UI.close('sh-ed'); renderAll();
    if (open && open.id === E.id) openOne(byId(E.id)); else UI.toast(edit ? 'Saved' : left(E).now ? 'It is today' : left(E).past ? 'Added to Gone' : left(E).n + ' ' + left(E).w);
  };
  $('#e-del').onclick = function () { var it = byId(E.id); UI.close('sh-ed'); if (UI.top() === 'one') { clearInterval(tickT); open = null; UI.pop(); } if (it) remove(it); };

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#s-hrs'), S.hrs);
    $$('#s-wk button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.wk); });
    $('#s-tags').innerHTML = S.tags.map(function (t, i) { var n = S.items.filter(function (x) { return x.tag === t[0]; }).length; return '<button class="ui-row" type="button" data-rt="' + i + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(t[1]) + '</span></span><span class="ui-row-value">' + n + '</span></button>'; }).join('') + '<button class="ui-row" type="button" id="s-newtag"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add a group</span></span></button>';
    $$('#s-tags [data-rt]').forEach(function (b) { b.onclick = function () { openTag(+b.getAttribute('data-rt')); }; });
    $('#s-newtag').onclick = function () { openTag(-1); };
  }
  var tagAt = -1;
  function openTag(i) { tagAt = i; $('#t-t').textContent = i < 0 ? 'New group' : 'Group'; $('#t-name').value = i < 0 ? '' : S.tags[i][1]; $('#t-del-w').hidden = i < 0; UI.sheet('sh-tag'); }
  $('#t-cancel').onclick = function () { UI.close('sh-tag'); };
  $('#t-save').onclick = function () {
    var v = $('#t-name').value.trim().slice(0, 20); if (!v) { UI.need('#t-name', 'Give the group a name'); return; }
    if (tagAt < 0) S.tags.push([uid(), v]); else S.tags[tagAt][1] = v;
    save(); UI.close('sh-tag'); renderSet(); renderHome();
  };
  $('#t-del').onclick = function () {
    var t = S.tags[tagAt], was = JSON.parse(JSON.stringify(S)); S.tags.splice(tagAt, 1); S.items.forEach(function (x) { if (x.tag === t[0]) x.tag = ''; });
    save(); UI.close('sh-tag'); renderSet(); renderHome();
    UI.toast('Group deleted', { ms: 6000, undo: function () { S = was; save(); renderSet(); renderHome(); } });
  };
  $('#s-hrs').onclick = function () { S.hrs = !S.hrs; save(); renderSet(); renderHome(); };
  $$('#s-wk button').forEach(function (b) { b.onclick = function () { S.wk = +b.getAttribute('data-v'); save(); renderSet(); }; });
  $('#s-copy').onclick = function () {
    var rows = [['Name', 'Date', 'Time', 'Repeats', 'Group', 'Note']].concat(S.items.map(function (i) { var d = new Date(i.t), tg = S.tags.filter(function (t) { return t[0] === i.tag; })[0]; return [i.n, ymd(d), i.allday ? '' : pad(d.getHours()) + ':' + pad(d.getMinutes()), i.rep ? { y: 'yearly', m: 'monthly', w: 'weekly' }[i.rep] : '', tg ? tg[1] : '', i.note || '']; }));
    var text = rows.map(function (r) { return r.join('\\t'); }).join('\\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { UI.toast('Copied ' + S.items.length + ' countdowns'); }, function () { UI.toast('Could not copy here'); });
  };
  $('#s-wipe').onclick = function () { var old = JSON.parse(JSON.stringify(S)); S.items = []; save(); renderAll(); UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderAll(); } }); };
  $('#h-set').onclick = function () { renderSet(); UI.push('set'); };

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); if (UI.top() === 'cal') renderCal(); }
  $('#h-cal').innerHTML = icon('calendar'); $('#h-set').innerHTML = icon('settings'); $('#d-find').innerHTML = icon('search'); $('#d-add').innerHTML = icon('add');
  $('#o-back').innerHTML = icon('back'); $('#c-prev').innerHTML = icon('back'); $('#c-next').innerHTML = icon('forward');
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  setInterval(function () { if (UI.top() === 'home' && !document.hidden) renderHome(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  if (window.host && window.host.imported && !S.items.length) {
    try { window.host.imported.forEach(function (b) { (b.rows || []).forEach(function (r) { var t = new Date(r.date || r.when || '').getTime(); if (isFinite(t) && (r.name || r.title)) S.items.push({ id: uid(), n: String(r.name || r.title).slice(0, 40), t: t, allday: true, c: COLS[S.items.length % COLS.length], ic: 'calendar', tag: '', rep: '', made: Date.now() }); }); }); if (S.items.length) save(); } catch (e) { /* nothing brought in */ }
  }
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};