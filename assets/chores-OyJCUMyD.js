var e=`<!doctype html>
<!-- NAME: Chores
IDEA: A chore chart for the family: each child's jobs for today, a star for every one done, rewards to save their stars for, and the pocket money they have earned.
SHORT: Jobs done, stars earned
PALETTE: #fff7ea, #f27b13, #ffffff, #2b2118, #2fb36e
MODEL: Homey, OurHome, RoosterMoney -->
<html lang="en" data-seed="#f27b13" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fff7ea">
<title>Chores</title>
<script type="application/json" id="ui-features">
[
{
"id": "week",
"label": "The week's chart",
"say": "Who did what each day this week",
"icon": "grid",
"hide": "[data-tab=week]"
},
{
"id": "rew",
"label": "Rewards",
"say": "Stars saved up and swapped for treats",
"icon": "star",
"hide": "[data-tab=rew]"
},
{
"id": "money",
"label": "Pocket money",
"say": "Chores that earn money as well as stars",
"icon": "coin",
"hide": ".ui-row:has(#st-money)"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --star: #ffb703; --lift: 0 1px 2px rgba(43, 33, 24, .06), 0 10px 22px rgba(43, 33, 24, .07); }
:root:not([data-dark]) { --bg: #fff7ea; }
.ch-in { max-width: 720px; margin: 0 auto; }
.ch-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.ch-top h1 { margin: 0; }
.ch-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.ch-kids { display: flex; gap: 10px; overflow-x: auto; padding: 14px var(--side) 4px; scrollbar-width: none; }
.ch-kids::-webkit-scrollbar { display: none; }
.ch-kid { flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; width: 72px; color: var(--ink); }
.ch-kid .av { width: 60px; height: 60px; border-radius: 50%; display: grid; place-items: center; box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px transparent; transition: box-shadow 180ms var(--ease); }
.ch-kid.on .av { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
.ch-kid b { font: 700 13px/16px var(--ui-font); max-width: 72px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-kid small { font: 700 12px/14px var(--ui-font); color: var(--ink2); display: flex; align-items: center; gap: 2px; }
.ch-kid small svg { width: 12px; height: 12px; }
.ch-av { width: 100%; height: 100%; display: block; }
.ch-av-ph { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }

.ch-hero { --c: #f27b13; margin: 14px var(--side) 0; padding: 16px; border-radius: 24px; background: var(--c); color: #fff; display: flex; align-items: center; gap: 14px; position: relative; overflow: hidden; }
.ch-hero::after { content: ''; position: absolute; right: -30px; bottom: -60px; width: 180px; height: 180px; border-radius: 50%; background: rgba(255, 255, 255, .12); }
.ch-hero .av { width: 64px; height: 64px; flex: none; border-radius: 50%; background: rgba(255, 255, 255, .25); display: grid; place-items: center; position: relative; z-index: 1; }
.ch-hero .tx { flex: 1; min-width: 0; position: relative; z-index: 1; }
.ch-hero .tx b { display: block; font: 800 22px/27px var(--ui-display); }
.ch-hero .tx span { display: block; font: 600 15px/20px var(--ui-font); opacity: .92; }
.ch-hero .st { position: relative; z-index: 1; text-align: center; flex: none; }
.ch-hero .st b { display: flex; align-items: center; gap: 4px; font: 800 34px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.ch-hero .st b svg { width: 28px; height: 28px; }
.ch-hero .st small { font: 700 12px/16px var(--ui-font); opacity: .9; }
.ch-sec { margin-top: 22px; }
.ch-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 10px; }
.ch-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.ch-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.ch-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.ch-job { --c: #f27b13; display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); transition: transform 140ms var(--ease); }
.ch-job:active { transform: scale(.98); }
.ch-job .ic { width: 48px; height: 48px; border-radius: 15px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 16%, var(--surface)); color: var(--c); }
.ch-job .ic svg { width: 26px; height: 26px; }
.ch-job .m { flex: 1; min-width: 0; }
.ch-job .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-job .m small { display: flex; align-items: center; gap: 2px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-job .m small svg { width: 15px; height: 15px; color: var(--star); }
.ch-tick { width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center; box-shadow: inset 0 0 0 2.5px var(--line); color: transparent; transition: background 180ms var(--ease), box-shadow 180ms var(--ease), transform 220ms var(--ease); }
.ch-tick svg { width: 22px; height: 22px; stroke-width: 3; }
.ch-job.done { box-shadow: none; background: color-mix(in srgb, var(--good) 10%, var(--surface)); }
.ch-job.done .m b { color: var(--ink2); }
.ch-job.done .ch-tick { background: var(--good); box-shadow: none; color: #fff; transform: scale(1.06); }
.ch-burst { position: fixed; pointer-events: none; z-index: 40; width: 0; height: 0; }
.ch-burst i { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; color: var(--star); animation: ch-fly 700ms cubic-bezier(.2, .7, .3, 1) forwards; }
.ch-burst i svg { width: 100%; height: 100%; }
@keyframes ch-fly { 0% { transform: translate(0, 0) scale(.4); opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(1); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .ch-burst { display: none; } }
.ch-all { margin: 0 var(--side); padding: 18px; border-radius: 22px; background: color-mix(in srgb, var(--good) 14%, var(--surface)); text-align: center; }
.ch-all b { display: block; font: 800 22px/28px var(--ui-display); }
.ch-all p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.ch-fam { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.ch-frow { --c: #f27b13; display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.ch-frow .av { width: 52px; height: 52px; flex: none; border-radius: 50%; display: grid; place-items: center; }
.ch-frow .m { flex: 1; min-width: 0; }
.ch-frow .m b { display: block; font: 700 17px/22px var(--ui-font); }
.ch-frow .m small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-frow .bar { height: 8px; margin-top: 6px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.ch-frow .bar i { display: block; height: 100%; border-radius: 4px; background: var(--c); }
.ch-frow .stars { display: flex; align-items: center; gap: 3px; font: 800 20px/1 var(--ui-display); font-variant-numeric: tabular-nums; flex: none; }
.ch-frow .stars svg { width: 20px; height: 20px; color: var(--star); }

/* the week chart */
.ch-chart { margin: 0 var(--side); padding: 12px 10px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.ch-row { padding: 6px 2px; }
.ch-cells { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin-top: 6px; }
.ch-row.hd { padding-top: 0; }
.ch-row.hd .ch-cells { margin-top: 0; }
.ch-row + .ch-row { border-top: 1px solid var(--line); }
.ch-row .n { display: flex; align-items: center; gap: 8px; min-width: 0; font: 600 14px/18px var(--ui-font); }
.ch-row .n span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-row .n em { width: 26px; height: 26px; border-radius: 8px; flex: none; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 16%, var(--surface)); }
.ch-row .n em svg { width: 16px; height: 16px; }
.ch-row .d { width: 100%; height: 30px; border-radius: 10px; display: grid; place-items: center; background: var(--fill); color: transparent; }
.ch-row .d svg { width: 18px; height: 18px; }
.ch-row .d.on { background: var(--star); color: #fff; }
.ch-row .d.off { background: transparent; box-shadow: inset 0 0 0 1px var(--line); }
.ch-row .d.today { box-shadow: inset 0 0 0 2px var(--ink); }
.ch-row .d.on.today { box-shadow: none; }
.ch-row .h { text-align: center; font: 700 12px/16px var(--ui-font); color: var(--ink2); }
.ch-row .h.today { color: var(--ink); }

/* rewards */
.ch-rew { --c: #f27b13; display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.ch-rew .ic { width: 48px; height: 48px; border-radius: 15px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--star) 22%, var(--surface)); color: #c98a00; }
.ch-rew .ic svg { width: 26px; height: 26px; }
.ch-rew .m { flex: 1; min-width: 0; }
.ch-rew .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-rew .m small { display: flex; align-items: center; gap: 3px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-rew .m small svg { width: 14px; height: 14px; color: var(--star); }
.ch-rew .bar { height: 8px; margin-top: 6px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.ch-rew .bar i { display: block; height: 100%; border-radius: 4px; background: var(--star); }
.ch-rew .go { height: 40px; padding: 0 14px; border-radius: 20px; flex: none; background: var(--accent); color: var(--accent-ink); font: 700 15px/1 var(--ui-font); }
.ch-rew .go:disabled { background: var(--fill); color: var(--ink3); }
.ch-money { margin: 0 var(--side); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
.ch-money div b { display: block; font: 800 26px/1.05 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.ch-money div small { font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.ch-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-icons { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.ch-icons button { aspect-ratio: 1; border-radius: 12px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.ch-icons button svg { width: 22px; height: 22px; }
.ch-icons button.on { background: var(--accent); color: var(--accent-ink); }
.ch-pick { display: flex; flex-wrap: wrap; gap: 8px; }
.ch-pick button { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 18px; background: var(--fill); font: 600 15px/18px var(--ui-font); color: var(--ink); }
.ch-pick button.on { background: var(--ink); color: var(--bg); }
.ch-faces { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.ch-faces button { aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; box-shadow: 0 0 0 3px transparent; }
.ch-faces button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.ch-wd { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
.ch-wd button { height: 40px; border-radius: 12px; background: var(--fill); font: 700 14px/1 var(--ui-font); color: var(--ink); }
.ch-wd button.on { background: var(--ink); color: var(--bg); }
.ch-stars { display: flex; gap: 8px; }
.ch-stars button { width: 52px; height: 44px; border-radius: 14px; background: var(--fill); display: flex; align-items: center; justify-content: center; gap: 2px; font: 800 16px/1 var(--ui-font); color: var(--ink); }
.ch-stars button svg { width: 16px; height: 16px; color: var(--star); }
.ch-stars button.on { background: var(--ink); color: var(--bg); }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle">Today</h1><p id="t-date"></p></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div class="ch-kids" id="t-kids"></div>
      <div id="t-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-addjob aria-label="Add a chore"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab" type="button" data-tab="rew"><span data-ti="gift"></span>Rewards</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="week" hidden>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle">This week</h1><p id="w-sub"></p></div></div>
      <div class="ch-kids" id="w-kids"></div>
      <div id="w-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-addjob aria-label="Add a chore"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab" type="button" data-tab="rew"><span data-ti="gift"></span>Rewards</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="rew" hidden>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle">Rewards</h1><p id="r-sub"></p></div></div>
      <div class="ch-kids" id="r-kids"></div>
      <div id="r-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" id="r-add" aria-label="Add a reward"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab on" type="button" data-tab="rew"><span data-ti="gift"></span>Rewards</button>
    </nav>
  </section>

  <section class="ui-screen" id="set" data-sub="Your family's chart, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Children</h3></div><div class="ui-list" id="st-kids"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Chores</h3></div><div class="ui-list" id="st-chores"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Pocket money for chores</span><span class="ui-row-sub">Each chore can earn money as well as stars</span></span><button class="ui-switch" type="button" role="switch" id="st-money" aria-label="Pocket money for chores"></button></div>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy this week’s chart</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every child, chore, star and reward. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- a child -->
<div class="ui-sheet" id="sh-kid" hidden role="dialog" aria-label="A child">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="k-cancel">Cancel</button><h2 id="k-t">Add a child</h2><button class="ui-navbtn strong" type="button" id="k-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="k-name" type="text" maxlength="20" placeholder="Their name">
    <span class="ch-lab">Pick a face</span>
    <div class="ch-faces" id="k-faces"></div>
    <button class="ui-btn gray block" type="button" id="k-photo" style="margin-top:12px" hidden>Use a photo instead</button>
    <button class="ui-btn gray block" type="button" id="k-del" style="margin-top:18px;color:var(--bad)">Remove this child</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a chore -->
<div class="ui-sheet" id="sh-job" hidden role="dialog" aria-label="A chore">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="j-cancel">Cancel</button><h2 id="j-t">Add a chore</h2><button class="ui-navbtn strong" type="button" id="j-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="j-name" type="text" maxlength="30" placeholder="Make your bed, feed the cat…">
    <div class="ch-pick" id="j-ideas" style="margin-top:10px"></div>
    <span class="ch-lab">Picture</span>
    <div class="ch-icons" id="j-icons"></div>
    <span class="ch-lab">Who does it</span>
    <div class="ch-pick" id="j-who"></div>
    <span class="ch-lab">Which days</span>
    <div class="ch-wd" id="j-days"></div>
    <span class="ch-lab">When</span>
    <div class="ui-seg" id="j-when"><button type="button" data-v="am">Morning</button><button type="button" data-v="pm">After school</button><button type="button" data-v="eve">Evening</button></div>
    <span class="ch-lab">Stars for doing it</span>
    <div class="ch-stars" id="j-stars"></div>
    <div id="j-moneyw"><span class="ch-lab">Pocket money</span><div class="ch-pick" id="j-money"></div></div>
    <button class="ui-btn gray block" type="button" id="j-del" style="margin-top:20px;color:var(--bad)">Delete this chore</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a reward -->
<div class="ui-sheet" id="sh-rew" hidden role="dialog" aria-label="A reward">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="w-cancel">Cancel</button><h2 id="w-t">Add a reward</h2><button class="ui-navbtn strong" type="button" id="w-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="w-name" type="text" maxlength="30" placeholder="Pick the film, a trip to the park…">
    <div class="ch-pick" id="w-ideas" style="margin-top:10px"></div>
    <span class="ch-lab">Stars it costs</span>
    <div class="ch-pick" id="w-cost"></div>
    <button class="ui-btn gray block" type="button" id="w-del" style="margin-top:20px;color:var(--bad)">Delete this reward</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'chores:v1', DAY = 864e5;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var today = function () { return ymd(new Date()); };
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  var G = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var ICONS = {
    bed: icon('bed'), tooth: G('<path d="M7 3c-2.5 0-4 2-4 4.5 0 2 1 3.5 1.5 5.5L6 20c.3 1 1.7 1 2 0l1.5-5c.3-1 2.7-1 3 0L14 20c.3 1 1.7 1 2 0l1.5-7c.5-2 1.5-3.5 1.5-5.5C19 5 17.5 3 15 3c-1.4 0-2 .7-3 .7S8.4 3 7 3z"/>'),
    plate: G('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>'), bin: icon('delete'), shirt: icon('shirt'), paw: G('<circle cx="7" cy="10" r="1.8"/><circle cx="17" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><path d="M8.5 17c0-2.2 1.6-4 3.5-4s3.5 1.8 3.5 4c0 1.6-1.2 2.6-2.4 2.2-.8-.2-1.4-.2-2.2 0-1.2.4-2.4-.6-2.4-2.2z"/>'),
    book: icon('book'), leaf: icon('leaf'), home: icon('home'), fork: icon('fork'), music: icon('music'), bag: G('<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'), car: icon('car'), heart: icon('heart'), drop: icon('drop'), cart: icon('cart')
  };
  var IDEAS = [['Make your bed', 'bed', 'am'], ['Brush your teeth', 'tooth', 'am'], ['Clear the table', 'plate', 'eve'], ['Put clothes away', 'shirt', 'pm'], ['Feed the pet', 'paw', 'am'], ['Homework', 'book', 'pm'], ['Tidy your room', 'home', 'pm'], ['Reading', 'book', 'eve'], ['Water the plants', 'leaf', 'pm'], ['Pack your school bag', 'bag', 'eve'], ['Take the bins out', 'bin', 'eve'], ['Practise your instrument', 'music', 'pm']];
  var KCOLS = ['#f27b13', '#3b82f6', '#2fb36e', '#e64980', '#7c5cff', '#0ea5a4'];
  // eight drawn faces, from one simple head
  var FACES = [
    { id: 'fox', head: '#f28b3c', ears: 'pointy', earIn: '#fff1e6', muzzle: '#fff4ea', nose: '#3a2a20' },
    { id: 'bear', head: '#a8754d', ears: 'round', earIn: '#d9a77c', muzzle: '#e8c7a5', nose: '#3a2a20' },
    { id: 'cat', head: '#9aa3ad', ears: 'pointy', earIn: '#f3c1cf', muzzle: '#e9edf1', nose: '#e46a8a' },
    { id: 'rabbit', head: '#f2eee9', ears: 'long', earIn: '#f6b8c8', muzzle: '#ffffff', nose: '#e46a8a' },
    { id: 'panda', head: '#ffffff', ears: 'round', earIn: '#2b2b2b', muzzle: '#ffffff', nose: '#2b2b2b', patch: true },
    { id: 'frog', head: '#5cc46b', ears: 'eyes', earIn: '#ffffff', muzzle: '#8fdc95', nose: '#2f6b3a' },
    { id: 'lion', head: '#f2b84b', ears: 'mane', earIn: '#c97a24', muzzle: '#fbe3b1', nose: '#5a3a1f' },
    { id: 'owl', head: '#8a6bd1', ears: 'tufts', earIn: '#b9a6ea', muzzle: '#f4c95d', nose: '#f4a62a', owl: true }
  ];
  function face(id, size, live) {
    var f = FACES.filter(function (x) { return x.id === id; })[0] || FACES[0], e = '';
    if (f.ears === 'pointy') e = '<path d="M14 26 L20 6 L34 20 Z" fill="' + f.head + '"/><path d="M66 20 L80 6 L86 26 Z" fill="' + f.head + '"/><path d="M19 22 L21 12 L28 19 Z" fill="' + f.earIn + '"/><path d="M72 19 L79 12 L81 22 Z" fill="' + f.earIn + '"/>';
    else if (f.ears === 'round') e = '<circle cx="22" cy="22" r="11" fill="' + (f.patch ? '#2b2b2b' : f.head) + '"/><circle cx="78" cy="22" r="11" fill="' + (f.patch ? '#2b2b2b' : f.head) + '"/><circle cx="22" cy="22" r="5.5" fill="' + f.earIn + '"/><circle cx="78" cy="22" r="5.5" fill="' + f.earIn + '"/>';
    else if (f.ears === 'long') e = '<rect x="27" y="-2" width="13" height="36" rx="6.5" fill="' + f.head + '" transform="rotate(-10 33 16)"/><rect x="60" y="-2" width="13" height="36" rx="6.5" fill="' + f.head + '" transform="rotate(10 66 16)"/><rect x="30.5" y="3" width="6" height="24" rx="3" fill="' + f.earIn + '" transform="rotate(-10 33 16)"/><rect x="63.5" y="3" width="6" height="24" rx="3" fill="' + f.earIn + '" transform="rotate(10 66 16)"/>';
    else if (f.ears === 'mane') e = '<circle cx="50" cy="54" r="44" fill="' + f.earIn + '"/>';
    else if (f.ears === 'tufts') e = '<path d="M20 30 L24 10 L38 24 Z" fill="' + f.head + '"/><path d="M62 24 L76 10 L80 30 Z" fill="' + f.head + '"/>';
    var eyes = f.ears === 'eyes' ? '<circle cx="32" cy="26" r="12" fill="' + f.head + '"/><circle cx="68" cy="26" r="12" fill="' + f.head + '"/><circle cx="32" cy="26" r="7.5" fill="#fff"/><circle cx="68" cy="26" r="7.5" fill="#fff"/><circle cx="33" cy="27" r="4" fill="#22301f"/><circle cx="69" cy="27" r="4" fill="#22301f"/>'
      : f.owl ? '<circle cx="36" cy="46" r="13" fill="#fff"/><circle cx="64" cy="46" r="13" fill="#fff"/><circle cx="37" cy="47" r="6" fill="#2b2140"/><circle cx="65" cy="47" r="6" fill="#2b2140"/>'
        : (f.patch ? '<ellipse cx="36" cy="48" rx="9" ry="11" fill="#2b2b2b" transform="rotate(-20 36 48)"/><ellipse cx="64" cy="48" rx="9" ry="11" fill="#2b2b2b" transform="rotate(20 64 48)"/>' : '') + '<circle cx="37" cy="49" r="4.6" fill="' + (f.patch ? '#fff' : '#2b2118') + '"/><circle cx="63" cy="49" r="4.6" fill="' + (f.patch ? '#fff' : '#2b2118') + '"/><circle cx="38.4" cy="47.6" r="1.5" fill="#fff" opacity="' + (f.patch ? 0 : .9) + '"/><circle cx="64.4" cy="47.6" r="1.5" fill="#fff" opacity="' + (f.patch ? 0 : .9) + '"/>';
    var mouth = f.owl ? '<path d="M45 56 L55 56 L50 66 Z" fill="' + f.nose + '"/>' : '<ellipse cx="50" cy="66" rx="15" ry="11" fill="' + f.muzzle + '"/><ellipse cx="50" cy="61" rx="4.6" ry="3.4" fill="' + f.nose + '"/><path d="M50 64 v4 M44 70 q6 4 12 0" stroke="' + f.nose + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    var cheeks = '<circle cx="27" cy="62" r="5" fill="#ff8fa3" opacity=".45"/><circle cx="73" cy="62" r="5" fill="#ff8fa3" opacity=".45"/>';
    return '<svg class="ch-av" viewBox="0 0 100 100" style="width:' + (size || 100) + '%;height:' + (size || 100) + '%" aria-hidden="true">' + e + '<circle cx="50" cy="54" r="34" fill="' + f.head + '"' + (f.id === 'rabbit' || f.id === 'panda' ? ' stroke="#e6e0d8" stroke-width="1.5"' : '') + '/>' + (f.owl ? '<path d="M24 40 Q50 26 76 40 L76 70 Q50 92 24 70 Z" fill="' + f.earIn + '" opacity=".5"/>' : '') + (live ? '<g class="ui-blink" style="animation-delay:-' + live + 's">' + eyes + '</g>' : eyes) + mouth + (f.owl ? '' : cheeks) + '</svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.kids = Array.isArray(S.kids) ? S.kids : []; S.jobs = Array.isArray(S.jobs) ? S.jobs : []; S.done = S.done && typeof S.done === 'object' ? S.done : {}; S.rews = Array.isArray(S.rews) ? S.rews : []; S.spent = Array.isArray(S.spent) ? S.spent : []; S.paid = Array.isArray(S.paid) ? S.paid : [];
  S.money = !!S.money && UI.on('money');
  var save = function () { UI.store.set(KEY, S); };
  var kidOf = function (id) { return S.kids.filter(function (k) { return k.id === id; })[0]; };
  var SEL = S.kids[0] ? S.kids[0].id : null;
  var dueOn = function (j, k) { return (j.days || [0, 1, 2, 3, 4, 5, 6]).indexOf(parse(k).getDay()) >= 0; };
  var jobsFor = function (kid, k) { return S.jobs.filter(function (j) { return (j.who === 'all' || j.who === kid) && dueOn(j, k); }); };
  var isDone = function (j, kid, k) { return !!(S.done[k] && S.done[k][j.id + '_' + kid]); };
  function starsOf(kid) { var n = 0; Object.keys(S.done).forEach(function (k) { Object.keys(S.done[k]).forEach(function (key) { var p = key.split('_'); if (p[1] === kid) { var j = S.jobs.filter(function (x) { return x.id === p[0]; })[0]; n += S.done[k][key].s || (j ? j.stars : 1); } }); }); return n - S.spent.filter(function (s) { return s.kid === kid; }).reduce(function (a, s) { return a + s.stars; }, 0); }
  function earned(kid) { var n = 0; Object.keys(S.done).forEach(function (k) { Object.keys(S.done[k]).forEach(function (key) { var p = key.split('_'); if (p[1] === kid) n += S.done[k][key].m || 0; }); }); return n; }
  var paidTo = function (kid) { return S.paid.filter(function (p) { return p.kid === kid; }).reduce(function (a, p) { return a + p.amt; }, 0); };
  var money = function (v) { return '£' + (Math.round(v * 100) / 100).toFixed(2); };

  if (fresh && root.getAttribute('data-demo') === '1') {
    S.kids = [{ id: uid(), name: 'Maya', face: 'fox', col: 0 }, { id: uid(), name: 'Leo', face: 'bear', col: 1 }];
    var J = function (t, ic, when, who, stars, m, days) { S.jobs.push({ id: uid(), t: t, ic: ic, when: when, who: who, stars: stars, m: m || 0, days: days || [0, 1, 2, 3, 4, 5, 6] }); };
    J('Make your bed', 'bed', 'am', 'all', 1, .2); J('Brush your teeth', 'tooth', 'am', 'all', 1, 0); J('Feed the cat', 'paw', 'am', S.kids[0].id, 2, .3); J('Homework', 'book', 'pm', 'all', 2, .5, [1, 2, 3, 4]); J('Clear the table', 'plate', 'eve', 'all', 1, .2); J('Practise piano', 'music', 'pm', S.kids[1].id, 2, .5, [1, 3, 5]);
    S.money = UI.on('money');
    var td = today();
    for (var i = 6; i >= 0; i--) { var k = add(td, -i); S.kids.forEach(function (kid, ki) { jobsFor(kid.id, k).forEach(function (j, ji) { if (i === 0 && ji > (ki ? 0 : 1)) return; if ((i + ji + ki) % 5 === 3) return; (S.done[k] = S.done[k] || {})[j.id + '_' + kid.id] = { at: parse(k).getTime() + 8 * 36e5, s: j.stars, m: S.money ? j.m : 0 }; }); }); }
    S.rews = [{ id: uid(), t: 'Pick the film on Friday', cost: 10, who: 'all' }, { id: uid(), t: 'Trip to the park café', cost: 25, who: 'all' }, { id: uid(), t: 'Stay up 30 minutes later', cost: 15, who: 'all' }];
    S.paid.push({ id: uid(), kid: S.kids[0].id, amt: 2, at: Date.now() - 6 * DAY });
    SEL = S.kids[0].id; save();
  }

  /* ---------- the kids along the top ---------- */
  function kidsRow(sel, el, all) {
    $(el).innerHTML = (all && S.kids.length > 1 ? '<button class="ch-kid' + (SEL === 'all' ? ' on' : '') + '" type="button" data-k="all"><span class="av" style="background:var(--fill)">' + icon('people').replace('<svg', '<svg style="width:28px;height:28px"') + '</span><b>Everyone</b><small>&nbsp;</small></button>' : '') + S.kids.map(function (k) { return '<button class="ch-kid' + (SEL === k.id ? ' on' : '') + '" type="button" data-k="' + k.id + '"><span class="av" style="background:' + KCOLS[k.col || 0] + '22">' + (k.photo ? '<img class="ch-av-ph" alt="" src="' + k.photo + '">' : face(k.face, 92)) + '</span><b>' + esc(k.name) + '</b><small>' + STAR + starsOf(k.id) + '</small></button>'; }).join('') + '<button class="ch-kid" type="button" data-k="+"><span class="av" style="background:var(--fill);color:var(--ink2)">' + icon('add').replace('<svg', '<svg style="width:26px;height:26px"') + '</span><b>Add</b><small>&nbsp;</small></button>';
    $$(el + ' [data-k]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); if (k === '+') { openKid(null); return; } SEL = k; renderAll(); }; });
  }

  /* ---------- today ---------- */
  var WHEN = [['am', 'Morning'], ['pm', 'After school'], ['eve', 'Evening']];
  function renderHome() {
    var td = today();
    $('#t-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    if (!S.kids.length) {
      $('#t-kids').innerHTML = '';
      $('#t-body').innerHTML = '<div class="ch-all" style="margin-top:16px;background:var(--surface);box-shadow:var(--lift)"><div style="display:flex;justify-content:center;gap:4px;margin-bottom:8px">' + ['fox', 'bear', 'rabbit', 'owl'].map(function (f, i) { return '<span style="width:58px;height:58px;display:block">' + face(f, 0, [1.2, 3.9, 2.4, 0.4][i]) + '</span>'; }).join('') + '</div><b>Who’s doing chores?</b><p>Add each child, then their jobs. They earn a star for every one done.</p><button class="ui-btn block" type="button" id="t-first" style="margin-top:14px">' + icon('add') + ' Add a child</button></div>';
      $('#t-first').onclick = function () { openKid(null); };
      return;
    }
    if (!SEL || (SEL !== 'all' && !kidOf(SEL))) SEL = S.kids[0].id;
    kidsRow(SEL, '#t-kids', true);
    var h = '';
    if (SEL === 'all') {
      // everyone at a glance: each child with what is left for them today, ticked right here
      h += S.kids.map(function (k) {
        var js = jobsFor(k.id, td), dn = js.filter(function (j) { return isDone(j, k.id, td); }).length, c = KCOLS[k.col || 0];
        var row = '<button class="ch-frow" type="button" data-pick="' + k.id + '" style="--c:' + c + '"><span class="av" style="background:' + c + '22">' + (k.photo ? '<img class="ch-av-ph" alt="" src="' + k.photo + '">' : face(k.face, 92)) + '</span><span class="m"><b>' + esc(k.name) + '</b><small>' + (js.length ? (dn === js.length ? 'All done today' : dn + ' of ' + js.length + ' done today') : 'Nothing today') + '</small><span class="bar"><i style="width:' + (js.length ? dn / js.length * 100 : 0) + '%"></i></span></span><span class="stars">' + STAR + starsOf(k.id) + '</span></button>';
        var list = js.length ? '<div class="ch-list" style="margin-top:8px">' + js.map(function (j) { var on = isDone(j, k.id, td); return '<button class="ch-job' + (on ? ' done' : '') + '" type="button" data-j="' + j.id + '" data-kid="' + k.id + '" style="--c:' + c + '" aria-pressed="' + on + '"><span class="ic">' + (ICONS[j.ic] || ICONS.home) + '</span><span class="m"><b>' + esc(j.t) + '</b><small>' + new Array(j.stars + 1).join(STAR) + (S.money && j.m ? '<span style="margin-left:6px">' + money(j.m) + '</span>' : '') + '</small></span><span class="ch-tick">' + icon('check') + '</span></button>'; }).join('') + '</div>' : '';
        return '<div class="ch-sec" style="margin-top:16px"><div class="ch-fam">' + row + '</div>' + list + '</div>';
      }).join('');
    } else {
      var kid = kidOf(SEL), c = KCOLS[kid.col || 0], js = jobsFor(kid.id, td), dn = js.filter(function (j) { return isDone(j, kid.id, td); }).length;
      h += '<div class="ch-hero" style="--c:' + c + '"><span class="av">' + (kid.photo ? '<img class="ch-av-ph" alt="" src="' + kid.photo + '">' : face(kid.face, 92)) + '</span><span class="tx"><b>' + (js.length && dn === js.length ? 'All done, ' + esc(kid.name) + '!' : esc(kid.name) + '’s jobs') + '</b><span>' + (js.length ? dn + ' of ' + js.length + ' done today' : 'Nothing to do today') + '</span></span>' + (starsOf(kid.id) ? '<span class="st"><b>' + STAR + '<span id="t-stars">' + starsOf(kid.id) + '</span></b><small>stars</small></span>' : '') + '</div>';
      if (!S.jobs.length) h += '<div class="ch-sec"><div class="ch-all" style="background:var(--surface);box-shadow:var(--lift)"><b>Add the first chore</b><p>Making the bed, feeding the pet, homework…</p><button class="ui-btn block" type="button" id="t-job" style="margin-top:12px">' + icon('add') + ' Add a chore</button></div></div>';
      WHEN.forEach(function (w) { var l = js.filter(function (j) { return (j.when || 'am') === w[0]; }); if (!l.length) return; h += '<div class="ch-sec"><div class="ch-sh"><h2>' + w[1] + '</h2><span>' + l.filter(function (j) { return isDone(j, kid.id, td); }).length + ' of ' + l.length + '</span></div><div class="ch-list">' + l.map(function (j) { var on = isDone(j, kid.id, td); return '<button class="ch-job' + (on ? ' done' : '') + '" type="button" data-j="' + j.id + '" style="--c:' + c + '" aria-pressed="' + on + '"><span class="ic">' + (ICONS[j.ic] || ICONS.home) + '</span><span class="m"><b>' + esc(j.t) + '</b><small>' + new Array(j.stars + 1).join(STAR) + (S.money && j.m ? '<span style="margin-left:6px">' + money(j.m) + '</span>' : '') + '</small></span><span class="ch-tick">' + icon('check') + '</span></button>'; }).join('') + '</div></div>'; });
    }
    $('#t-body').innerHTML = h;
    $$('#t-body [data-pick]').forEach(function (b) { b.onclick = function () { SEL = b.getAttribute('data-pick'); renderAll(); }; });
    $$('#t-body [data-j]').forEach(function (b) { b.onclick = function () { tick(b.getAttribute('data-j'), b.getAttribute('data-kid') || SEL, today(), b); }; });
    if ($('#t-job')) $('#t-job').onclick = function () { openJob(null); };
  }
  function tick(jid, kid, k, el) {
    var j = S.jobs.filter(function (x) { return x.id === jid; })[0]; if (!j) return; var key = jid + '_' + kid, day = (S.done[k] = S.done[k] || {});
    if (day[key]) { var was = day[key]; delete day[key]; save(); renderAll(); UI.toast('Unticked', { undo: function () { (S.done[k] = S.done[k] || {})[key] = was; save(); renderAll(); } }); return; }
    day[key] = { at: Date.now(), s: j.stars, m: S.money ? (j.m || 0) : 0 }; save();
    if (el) burst(el);
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) { }
    renderAll();
    var all = jobsFor(kid, k), left = all.filter(function (x) { return !isDone(x, kid, k); }).length, kd = kidOf(kid);
    UI.toast(left ? '+' + j.stars + (j.stars === 1 ? ' star' : ' stars') + ' for ' + kd.name : 'All done today, ' + kd.name + '!');
  }
  function burst(el) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var r = el.querySelector('.ch-tick').getBoundingClientRect(), b = document.createElement('div'); b.className = 'ch-burst'; b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = (r.top + r.height / 2) + 'px';
    for (var i = 0; i < 7; i++) { var a = (i / 7) * Math.PI * 2 - Math.PI / 2, d = 46 + (i % 2) * 14, s = document.createElement('i'); s.innerHTML = STAR; s.style.setProperty('--x', (Math.cos(a) * d).toFixed(1) + 'px'); s.style.setProperty('--y', (Math.sin(a) * d).toFixed(1) + 'px'); s.style.animationDelay = (i * 18) + 'ms'; b.appendChild(s); }
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 900);
  }

  /* ---------- the week chart ---------- */
  function weekStart() { var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); }
  function renderWeek() {
    if (!S.kids.length) { $('#w-kids').innerHTML = ''; $('#w-body').innerHTML = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Add a child on Today to see their week.</p>'; $('#w-sub').textContent = ''; return; }
    if (!SEL || SEL === 'all' || !kidOf(SEL)) SEL = S.kids[0].id;
    kidsRow(SEL, '#w-kids', false);
    var kid = kidOf(SEL), c = KCOLS[kid.col || 0], ws = weekStart(), td = today(), days = []; for (var i = 0; i < 7; i++) days.push(add(ws, i));
    var mine = S.jobs.filter(function (j) { return j.who === 'all' || j.who === kid.id; }), got = 0, could = 0;
    var h = '<div class="ch-sec" style="margin-top:14px"><div class="ch-chart" style="--c:' + c + '"><div class="ch-row hd"><span class="ch-cells">' + days.map(function (k) { return '<span class="h' + (k === td ? ' today' : '') + '">' + parse(k).toLocaleDateString('en-GB', { weekday: 'short' }) + '</span>'; }).join('') + '</span></div>';
    mine.forEach(function (j) { h += '<div class="ch-row"><span class="n"><em>' + (ICONS[j.ic] || ICONS.home) + '</em><span>' + esc(j.t) + '</span></span><span class="ch-cells">' + days.map(function (k) { var due = dueOn(j, k), on = isDone(j, kid.id, k); if (due && k <= td) { could++; if (on) got++; } return due ? '<button type="button" class="d' + (on ? ' on' : '') + (k === td ? ' today' : '') + '" data-w="' + j.id + '|' + k + '"' + (k > td ? ' disabled' : '') + ' aria-label="' + esc(j.t) + ', ' + parse(k).toLocaleDateString('en-GB', { weekday: 'long' }) + (on ? ', done' : '') + '">' + STAR + '</button>' : '<span class="d off"></span>'; }).join('') + '</span></div>'; });
    h += '</div></div>';
    if (!mine.length) h = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">No chores for ' + esc(kid.name) + ' yet.</p>';
    var wkStars = 0; days.forEach(function (k) { Object.keys(S.done[k] || {}).forEach(function (key) { if (key.split('_')[1] === kid.id) wkStars += S.done[k][key].s || 0; }); });
    $('#w-sub').textContent = could ? got + ' of ' + could + ' done so far · ' + wkStars + ' stars this week' : 'Nothing due yet this week';
    $('#w-body').innerHTML = h + '<p style="padding:12px var(--side) 0;margin:0;color:var(--ink2);font:500 14px/19px var(--ui-font)">Tap a square to tick or untick a day.</p>';
    $$('#w-body [data-w]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-w').split('|'); tick(p[0], kid.id, p[1], null); }; });
  }

  /* ---------- rewards and pocket money ---------- */
  function renderRew() {
    $('#r-add').innerHTML = icon('add');
    if (!S.kids.length) { $('#r-kids').innerHTML = ''; $('#r-sub').textContent = ''; $('#r-body').innerHTML = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Add a child on Today first.</p>'; return; }
    if (!SEL || SEL === 'all' || !kidOf(SEL)) SEL = S.kids[0].id;
    kidsRow(SEL, '#r-kids', false);
    var kid = kidOf(SEL), have = starsOf(kid.id), h = '';
    $('#r-sub').textContent = kid.name + ' has ' + have + (have === 1 ? ' star' : ' stars') + ' to spend';
    var rs = S.rews.filter(function (r) { return r.who === 'all' || r.who === kid.id; }).sort(function (a, b) { return a.cost - b.cost; });
    h += '<div class="ch-sec" style="margin-top:14px"><div class="ch-sh"><h2>Save up for</h2></div><div class="ch-list">' + (rs.length ? rs.map(function (r) { return '<div class="ch-rew"><span class="ic">' + icon('gift') + '</span><button type="button" class="m" data-re="' + r.id + '" style="text-align:left;color:inherit"><b>' + esc(r.t) + '</b><small>' + STAR + r.cost + ' stars' + (have < r.cost ? ' · ' + (r.cost - have) + ' to go' : '') + '</small><span class="bar"><i style="width:' + Math.min(100, have / r.cost * 100) + '%"></i></span></button><button class="go" type="button" data-buy="' + r.id + '"' + (have < r.cost ? ' disabled' : '') + '>Swap</button></div>'; }).join('') : '<div class="ch-all" style="background:var(--surface);box-shadow:var(--lift)"><b>Add something to save for</b><p>Choosing the film, a trip out, a treat.</p></div>') + '</div></div>';
    if (S.money) { var e = earned(kid.id), p = paidTo(kid.id); h += '<div class="ch-sec"><div class="ch-sh"><h2>Pocket money</h2></div><div class="ch-money"><div><b>' + money(e - p) + '</b><small>owed to ' + esc(kid.name) + '</small></div><div><b>' + money(e) + '</b><small>earned in all</small></div><button class="ui-btn block" type="button" id="r-pay" style="grid-column:1/-1"' + (e - p <= 0 ? ' disabled' : '') + '>Mark ' + money(Math.max(0, e - p)) + ' as paid</button></div></div>'; }
    var sp = S.spent.filter(function (s) { return s.kid === kid.id; }).slice(-5).reverse();
    if (sp.length) h += '<div class="ch-sec"><div class="ch-sh"><h2>Swapped</h2></div><div class="ui-list" style="margin:0 var(--side)">' + sp.map(function (s) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(s.t) + '</span><span class="ui-row-sub">' + new Date(s.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</span></span><span class="ui-row-value">' + s.stars + ' stars</span></div>'; }).join('') + '</div></div>';
    $('#r-body').innerHTML = h;
    $$('#r-body [data-buy]').forEach(function (b) { b.onclick = function () { var r = S.rews.filter(function (x) { return x.id === b.getAttribute('data-buy'); })[0]; if (!r || starsOf(kid.id) < r.cost) return; var s = { id: uid(), kid: kid.id, t: r.t, stars: r.cost, at: Date.now() }; S.spent.push(s); save(); renderAll(); UI.toast(kid.name + ' swapped ' + r.cost + ' stars', { undo: function () { S.spent.splice(S.spent.indexOf(s), 1); save(); renderAll(); } }); }; });
    $$('#r-body [data-re]').forEach(function (b) { b.onclick = function () { openRew(S.rews.filter(function (x) { return x.id === b.getAttribute('data-re'); })[0]); }; });
    if ($('#r-pay')) $('#r-pay').onclick = function () { var owed = Math.round((earned(kid.id) - paidTo(kid.id)) * 100) / 100; if (owed <= 0) return; var p = { id: uid(), kid: kid.id, amt: owed, at: Date.now() }; S.paid.push(p); save(); renderAll(); UI.toast(money(owed) + ' paid to ' + kid.name, { undo: function () { S.paid.splice(S.paid.indexOf(p), 1); save(); renderAll(); } }); };
  }
  $('#r-add').onclick = function () { openRew(null); };
  $$('[data-addjob]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openJob(null); }; });

  /* ---------- a child ---------- */
  var KE = null, KF = null;
  function openKid(k) {
    KE = k; KF = { face: k ? k.face : FACES[S.kids.length % FACES.length].id, photo: k ? k.photo || null : null };
    $('#k-t').textContent = k ? k.name : 'Add a child'; $('#k-save').textContent = k ? 'Save' : 'Add'; $('#k-name').value = k ? k.name : ''; $('#k-del').hidden = !k;
    $('#k-photo').hidden = !(host && typeof host.photo === 'function');
    paintKid(); UI.sheet('sh-kid');
  }
  function paintKid() { $('#k-faces').innerHTML = FACES.map(function (f) { return '<button type="button" data-f="' + f.id + '" aria-label="' + f.id + '"' + (!KF.photo && KF.face === f.id ? ' class="on"' : '') + ' style="background:var(--fill)">' + face(f.id, 84) + '</button>'; }).join(''); $$('#k-faces [data-f]').forEach(function (b) { b.onclick = function () { KF.face = b.getAttribute('data-f'); KF.photo = null; paintKid(); }; }); $('#k-photo').textContent = KF.photo ? 'Photo chosen · tap to change' : 'Use a photo instead'; }
  $('#k-photo').onclick = async function () { try { var p = await host.photo(); if (p && p.thumb) { KF.photo = p.thumb; paintKid(); } } catch (e) { } };
  $('#k-cancel').onclick = function () { UI.close('sh-kid'); };
  $('#k-save').onclick = function () { var n = $('#k-name').value.trim(); if (!n) { UI.need('#k-name', 'Type their name'); return; } if (KE) { KE.name = n.slice(0, 20); KE.face = KF.face; KE.photo = KF.photo; } else { var k = { id: uid(), name: n.slice(0, 20), face: KF.face, photo: KF.photo, col: S.kids.length % KCOLS.length }; S.kids.push(k); SEL = k.id; } save(); UI.close('sh-kid'); renderAll(); renderSet(); UI.toast(KE ? 'Saved' : n + ' added'); };
  $('#k-del').onclick = function () { var k = KE, i = S.kids.indexOf(k); if (i < 0) return; S.kids.splice(i, 1); if (SEL === k.id) SEL = S.kids[0] ? S.kids[0].id : null; save(); UI.close('sh-kid'); renderAll(); renderSet(); UI.toast(k.name + ' removed', { undo: function () { S.kids.splice(i, 0, k); save(); renderAll(); renderSet(); } }); };

  /* ---------- a chore ---------- */
  var JE = null, JF = null;
  function openJob(j) {
    JE = j; JF = j ? { ic: j.ic, who: j.who, days: (j.days || [0, 1, 2, 3, 4, 5, 6]).slice(), when: j.when || 'am', stars: j.stars || 1, m: j.m || 0 } : { ic: 'home', who: SEL && SEL !== 'all' ? SEL : 'all', days: [0, 1, 2, 3, 4, 5, 6], when: 'am', stars: 1, m: S.money ? .2 : 0 };
    $('#j-t').textContent = j ? 'Change chore' : 'Add a chore'; $('#j-save').textContent = j ? 'Save' : 'Add'; $('#j-name').value = j ? j.t : ''; $('#j-del').hidden = !j; $('#j-ideas').hidden = !!j;
    $('#j-ideas').innerHTML = IDEAS.filter(function (x) { return !S.jobs.some(function (y) { return y.t === x[0]; }); }).slice(0, 6).map(function (x) { return '<button type="button" data-i="' + esc(x[0]) + '" data-ic="' + x[1] + '" data-w="' + x[2] + '">' + esc(x[0]) + '</button>'; }).join('');
    $$('#j-ideas [data-i]').forEach(function (b) { b.onclick = function () { $('#j-name').value = b.getAttribute('data-i'); JF.ic = b.getAttribute('data-ic'); JF.when = b.getAttribute('data-w'); paintJob(); }; });
    paintJob(); UI.sheet('sh-job');
  }
  function paintJob() {
    $('#j-icons').innerHTML = Object.keys(ICONS).map(function (k) { return '<button type="button" data-ic="' + k + '" aria-label="' + k + '"' + (JF.ic === k ? ' class="on"' : '') + '>' + ICONS[k] + '</button>'; }).join('');
    $$('#j-icons [data-ic]').forEach(function (b) { b.onclick = function () { JF.ic = b.getAttribute('data-ic'); paintJob(); }; });
    $('#j-who').innerHTML = '<button type="button" data-w="all"' + (JF.who === 'all' ? ' class="on"' : '') + '>Everyone</button>' + S.kids.map(function (k) { return '<button type="button" data-w="' + k.id + '"' + (JF.who === k.id ? ' class="on"' : '') + '>' + esc(k.name) + '</button>'; }).join('');
    $$('#j-who [data-w]').forEach(function (b) { b.onclick = function () { JF.who = b.getAttribute('data-w'); paintJob(); }; });
    var W = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], WD = [1, 2, 3, 4, 5, 6, 0];
    $('#j-days').innerHTML = WD.map(function (d, i) { return '<button type="button" data-d="' + d + '"' + (JF.days.indexOf(d) >= 0 ? ' class="on"' : '') + ' aria-label="' + ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'][d] + '">' + W[i] + '</button>'; }).join('');
    $$('#j-days [data-d]').forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), i = JF.days.indexOf(d); if (i >= 0) { if (JF.days.length > 1) JF.days.splice(i, 1); } else JF.days.push(d); paintJob(); }; });
    $$('#j-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === JF.when); b.onclick = function () { JF.when = b.getAttribute('data-v'); paintJob(); }; });
    $('#j-stars').innerHTML = [1, 2, 3].map(function (n) { return '<button type="button" data-s="' + n + '"' + (JF.stars === n ? ' class="on"' : '') + '>' + n + STAR + '</button>'; }).join('');
    $$('#j-stars [data-s]').forEach(function (b) { b.onclick = function () { JF.stars = +b.getAttribute('data-s'); paintJob(); }; });
    $('#j-moneyw').hidden = !S.money;
    $('#j-money').innerHTML = [0, .1, .2, .5, 1].map(function (v) { return '<button type="button" data-m="' + v + '"' + (Math.abs(JF.m - v) < .001 ? ' class="on"' : '') + '>' + (v ? (v < 1 ? Math.round(v * 100) + 'p' : '£1') : 'None') + '</button>'; }).join('');
    $$('#j-money [data-m]').forEach(function (b) { b.onclick = function () { JF.m = +b.getAttribute('data-m'); paintJob(); }; });
  }
  $('#j-cancel').onclick = function () { UI.close('sh-job'); };
  $('#j-save').onclick = function () { var n = $('#j-name').value.trim(); if (!n) { UI.need('#j-name', 'What’s the chore?'); return; } var o = JE || { id: uid() }; o.t = n.slice(0, 30); o.ic = JF.ic; o.who = JF.who; o.days = JF.days.slice(); o.when = JF.when; o.stars = JF.stars; o.m = JF.m; if (!JE) S.jobs.push(o); save(); UI.close('sh-job'); renderAll(); renderSet(); UI.toast(JE ? 'Saved' : n + ' added'); };
  $('#j-del').onclick = function () { var j = JE, i = S.jobs.indexOf(j); if (i < 0) return; S.jobs.splice(i, 1); save(); UI.close('sh-job'); renderAll(); renderSet(); UI.toast(j.t + ' deleted', { undo: function () { S.jobs.splice(i, 0, j); save(); renderAll(); renderSet(); } }); };

  /* ---------- a reward ---------- */
  var RE = null, RF = null;
  function openRew(r) {
    RE = r; RF = { cost: r ? r.cost : 10 };
    $('#w-t').textContent = r ? 'Change reward' : 'Add a reward'; $('#w-save').textContent = r ? 'Save' : 'Add'; $('#w-name').value = r ? r.t : ''; $('#w-del').hidden = !r; $('#w-ideas').hidden = !!r;
    $('#w-ideas').innerHTML = ['Pick the film', 'Choose dinner', 'Stay up later', 'A trip to the park', 'Extra screen time', 'A small toy'].filter(function (x) { return !S.rews.some(function (y) { return y.t === x; }); }).map(function (x) { return '<button type="button" data-i="' + x + '">' + x + '</button>'; }).join('');
    $$('#w-ideas [data-i]').forEach(function (b) { b.onclick = function () { $('#w-name').value = b.getAttribute('data-i'); }; });
    paintRew(); UI.sheet('sh-rew');
  }
  function paintRew() { $('#w-cost').innerHTML = [5, 10, 15, 20, 30, 50].map(function (n) { return '<button type="button" data-c="' + n + '"' + (RF.cost === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join(''); $$('#w-cost [data-c]').forEach(function (b) { b.onclick = function () { RF.cost = +b.getAttribute('data-c'); paintRew(); }; }); }
  $('#w-cancel').onclick = function () { UI.close('sh-rew'); };
  $('#w-save').onclick = function () { var n = $('#w-name').value.trim(); if (!n) { UI.need('#w-name', 'What’s the reward?'); return; } var o = RE || { id: uid(), who: 'all' }; o.t = n.slice(0, 30); o.cost = RF.cost; if (!RE) S.rews.push(o); save(); UI.close('sh-rew'); renderAll(); UI.toast(RE ? 'Saved' : n + ' added'); };
  $('#w-del').onclick = function () { var r = RE, i = S.rews.indexOf(r); if (i < 0) return; S.rews.splice(i, 1); save(); UI.close('sh-rew'); renderAll(); UI.toast(r.t + ' deleted', { undo: function () { S.rews.splice(i, 0, r); save(); renderAll(); } }); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-kids').innerHTML = S.kids.map(function (k) { return '<button class="ui-row" type="button" data-k="' + k.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(k.name) + '</span><span class="ui-row-sub">' + starsOf(k.id) + ' stars</span></span></button>'; }).join('') + '<button class="ui-row" type="button" id="st-addkid"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add a child</span></span></button>';
    $('#st-chores').innerHTML = S.jobs.map(function (j) { var who = j.who === 'all' ? 'Everyone' : (kidOf(j.who) || { name: '' }).name; return '<button class="ui-row" type="button" data-j="' + j.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(j.t) + '</span><span class="ui-row-sub">' + esc(who) + ' · ' + j.stars + (j.stars === 1 ? ' star' : ' stars') + ((j.days || []).length < 7 ? ' · ' + (j.days || []).length + ' days a week' : '') + '</span></span></button>'; }).join('') + '<button class="ui-row" type="button" id="st-addjob"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add a chore</span></span></button>';
    $$('#st-kids [data-k]').forEach(function (b) { b.onclick = function () { openKid(kidOf(b.getAttribute('data-k'))); }; });
    $$('#st-chores [data-j]').forEach(function (b) { b.onclick = function () { openJob(S.jobs.filter(function (j) { return j.id === b.getAttribute('data-j'); })[0]); }; });
    $('#st-addkid').onclick = function () { openKid(null); }; $('#st-addjob').onclick = function () { openJob(null); };
    UI.sw($('#st-money'), S.money);
  }
  $('#st-money').onclick = function () { S.money = !S.money; save(); renderSet(); renderAll(); };
  $('#st-copy').onclick = function () { var ws = weekStart(), lines = []; S.kids.forEach(function (k) { lines.push(k.name + ' (' + starsOf(k.id) + ' stars)'); S.jobs.filter(function (j) { return j.who === 'all' || j.who === k.id; }).forEach(function (j) { var row = ''; for (var i = 0; i < 7; i++) { var d = add(ws, i); row += !dueOn(j, d) ? ' ' : isDone(j, k.id, d) ? '*' : '-'; } lines.push('  ' + j.t + ': ' + row); }); }); try { navigator.clipboard.writeText(lines.join('\\n') || 'No chores yet').then(function () { UI.toast('Copied this week'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); } };
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S); S.kids = []; S.jobs = []; S.done = {}; S.rews = []; S.spent = []; S.paid = []; SEL = null; save(); renderAll(); renderSet(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); Object.keys(o).forEach(function (k) { S[k] = o[k]; }); SEL = S.kids[0] ? S.kids[0].id : null; save(); renderAll(); renderSet(); } }); };

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); var t = UI.top(); if (t === 'week') renderWeek(); if (t === 'rew') renderRew(); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'week') renderWeek(); else if (to === 'rew') renderRew(); else renderHome(); UI.show(to); }; });
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};