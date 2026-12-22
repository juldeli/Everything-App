var e=`<!doctype html>
<!-- NAME: Meditation
IDEA: Guided meditations and courses read aloud, breathing exercises, a timer with bells and calm sounds, and your minutes and streak.
SHORT: Breathe, meditate, wind down
PALETTE: #f6f7fb, #3d6fe0, #ffffff, #1b2033, #ffb347
MODEL: Headspace, Calm, Insight Timer, Balance -->
<html lang="en" data-seed="#3d6fe0" data-mood="light" data-corners="round" data-density="airy" data-setlook="cards" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f7fb">
<title>Meditation</title>
<script type="application/json" id="ui-features">
[
{
"id": "week",
"label": "Your week",
"say": "The days you sat this week",
"icon": "calendar",
"hide": ".md-sec:has(#week)"
},
{
"id": "explore",
"label": "All sessions",
"say": "Guided sessions, breathing and a timer with sounds",
"icon": "grid",
"hide": "[data-tab=explore]"
},
{
"id": "prog",
"label": "Progress",
"say": "Minutes each day, your streak and how calm you felt",
"icon": "chart",
"hide": "[data-tab=prog]"
},
{
"id": "courses",
"label": "Courses",
"say": "A few minutes a day, a day at a time, like ten days of basics",
"icon": "layers",
"hide": "#course, [data-c=courses]"
},
{
"id": "saved",
"label": "Saved sessions",
"say": "Keep the ones you like, one tap to find them",
"icon": "heart",
"hide": "#pl-fav, [data-c=saved]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --sun: #ffb347; --dusk: #7d6bd6; --sea: #2fb3c9; --lift: 0 1px 2px rgba(27, 32, 51, .05), 0 12px 28px rgba(27, 32, 51, .08); }
:root:not([data-dark]) { --bg: #f6f7fb; }
.md-in { max-width: 720px; margin: 0 auto; }
.md-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.md-top h1 { margin: 0; }
.md-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.md-sec { margin-top: 30px; }
.md-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.md-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.md-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); }

/* the day as a path: morning, day, night */
.md-path { position: relative; padding: 0 var(--side) 0 calc(var(--side) + 26px); display: grid; gap: 14px; }
.md-path::before { content: ''; position: absolute; left: calc(var(--side) + 7px); top: 22px; bottom: 22px; width: 2px; border-radius: 1px; background: var(--line); }
.md-step { position: relative; }
.md-step::before { content: ''; position: absolute; left: -26px; top: 50%; width: 16px; height: 16px; margin-top: -8px; border-radius: 50%; background: var(--surface); box-shadow: inset 0 0 0 3px var(--line); }
.md-step.now::before { box-shadow: inset 0 0 0 5px var(--accent); }
.md-step.done::before { background: var(--accent); box-shadow: none; }
.md-card { display: flex; align-items: stretch; width: 100%; min-height: 112px; border-radius: 22px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.md-card:active { transform: scale(.98); transition-duration: 60ms; }
.md-card .tx { flex: 1; min-width: 0; padding: 14px 14px 14px 16px; display: flex; flex-direction: column; justify-content: center; gap: 4px; }
.md-card .tx small { font: 700 12.5px/16px var(--ui-font); color: var(--ink2); }
.md-card .tx b { font: 700 18px/22px var(--ui-display); letter-spacing: -0.01em; }
.md-card .tx span { font: 500 14px/18px var(--ui-font); color: var(--ink2); display: inline-flex; align-items: center; gap: 5px; }
.md-card .tx span svg { width: 15px; height: 15px; }
.md-card .pic { width: 40%; max-width: 170px; flex: none; position: relative; }
.md-card .pic svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.md-card .tick { color: var(--good); }

/* figures and the week */
.md-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px 12px; padding: 0 var(--side); }
/* days in a row: the number, and this week as dots beside it (pick B, 21 December 2026) */
.md-run { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.md-fig b { display: block; font: 800 28px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.md-fig span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.md-week { margin: 0 var(--side); }

/* explore */
.md-cats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.md-cat { position: relative; height: 80px; border-radius: 18px; overflow: hidden; padding: 12px; text-align: left; color: #fff; font: 800 16px/1.1 var(--ui-display); display: flex; align-items: flex-end; }
.md-cat svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.md-cat::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 35%, rgba(16, 22, 43, .42)); }
.md-cat b { position: relative; z-index: 1; text-shadow: 0 1px 8px rgba(16, 22, 43, .35); }
.md-cat.on { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
.md-list { display: grid; gap: 12px; padding: 0 var(--side); }
.md-row { display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; color: var(--ink); padding: 10px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.md-row .th { width: 68px; height: 68px; flex: none; border-radius: 15px; overflow: hidden; position: relative; }
.md-row .th svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.md-row .m { flex: 1; min-width: 0; }
.md-row .m b { display: block; font: 700 17px/22px var(--ui-font); }
.md-row .m small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.md-row .play { width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); margin-right: 4px; }
.md-row .play svg { width: 18px; height: 18px; }

/* timer set-up */
.md-tset { margin: 0 var(--side); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.md-tbig { text-align: center; font: 800 52px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 6px 0 12px; }
.md-tbig small { font-size: 20px; color: var(--ink2); margin-left: 4px; letter-spacing: 0; }
.md-lab { display: block; margin: 16px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }

/* the player: a whole screen of calm */
.md-play { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; color: #fff; background: var(--pbg, linear-gradient(170deg, #22305e, #3d6fe0)); }
.md-play[hidden] { display: none !important; }
.md-play-top { display: flex; align-items: center; justify-content: space-between; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.md-play-top button { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .16); color: #fff; }
.md-play-top button svg { width: 22px; height: 22px; }
.md-pr { display: flex; gap: 8px; }
#pl-fav[aria-pressed="true"] { background: #fff; color: #e0607e; }

/* 17 December 2026: the leaders' depth */
.md-course { position: relative; margin: 18px var(--side) 0; border-radius: 24px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.md-course .art { position: relative; display: block; height: 120px; }
.md-course .art svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.md-course .art small { position: absolute; left: 16px; top: 14px; z-index: 1; padding: 5px 10px; border-radius: 12px; background: rgba(16, 22, 43, .38); color: #fff; font: 700 12px/1 var(--ui-font); letter-spacing: .02em; }
.md-course .tx { padding: 14px 16px 16px; }
.md-course .tx b { display: block; font: 800 20px/25px var(--ui-display); letter-spacing: -0.01em; }
.md-course .tx span { display: block; margin-top: 2px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.md-cbar { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; margin-top: 12px; }
.md-cbar i { height: 6px; border-radius: 3px; background: var(--fill); }
.md-cbar i.on { background: var(--accent); }
.md-cbar i.next { background: color-mix(in srgb, var(--accent) 35%, var(--fill)); }
.md-course .ui-btn { margin-top: 14px; }
.md-aim { margin-top: 14px; }
.md-aim b { display: block; margin-bottom: 8px; font: 700 15px/20px var(--ui-font); }
.md-days { display: grid; gap: 10px; padding: 0 var(--side); }
.md-day { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.md-day .n { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); font: 800 15px/1 var(--ui-font); color: var(--ink2); }
.md-day.done .n { background: var(--accent); color: var(--accent-ink); }
.md-day.done .n svg { width: 18px; height: 18px; }
.md-day.next .n { background: var(--accent-soft); color: var(--accent); }
.md-day b { display: block; font: 600 15px/20px var(--ui-font); }
.md-day small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.md-day .play { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.md-day .play svg { width: 16px; height: 16px; }
.md-day.locked { opacity: .55; }
.md-helps { display: grid; gap: 10px; padding: 0 var(--side); }
.md-help { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 10px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.md-help .th { position: relative; width: 52px; height: 52px; border-radius: 13px; overflow: hidden; }
.md-help .th svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.md-help b { display: block; font: 600 15px/20px var(--ui-font); }
.md-help small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.md-help em { font: 800 17px/1 var(--ui-font); font-style: normal; color: var(--accent); font-variant-numeric: tabular-nums; }
.md-badges { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.md-bd { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 8px 10px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: center; }
.md-bd svg { width: 46px; height: 46px; }
.md-bd b { font: 600 12px/15px var(--ui-font); }
.md-bd small { font: 500 11px/14px var(--ui-font); color: var(--ink2); }
.md-bd.no svg { opacity: .35; filter: grayscale(1); }
.md-play-mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; padding: 0 var(--side); text-align: center; }
.md-orbbox { width: min(78vw, 44vh, 340px); aspect-ratio: 1; display: grid; place-items: center; position: relative; }
.md-orb { width: 56%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, rgba(255, 255, 255, .95), rgba(255, 255, 255, .45) 45%, rgba(255, 255, 255, .12) 70%); box-shadow: 0 0 60px rgba(255, 255, 255, .35); transform: scale(var(--s, 1)); transition: transform var(--dur, 4s) cubic-bezier(.45, 0, .55, 1); }
.md-orbbox .ring { position: absolute; inset: 0; }
.md-orbbox .ring circle { fill: none; stroke: rgba(255, 255, 255, .22); stroke-width: 4; }
.md-orbbox .ring .bar { stroke: #fff; stroke-linecap: round; transition: stroke-dashoffset 1s linear; transform: rotate(-90deg); transform-origin: 50% 50%; }
.md-phase { font: 800 30px/1.1 var(--ui-display); letter-spacing: -0.02em; min-height: 33px; }
.md-cap { font: 500 19px/27px var(--ui-font); max-width: 320px; min-height: 81px; opacity: .95; transition: opacity 600ms ease; }
.md-cap.fade { opacity: 0; }
.md-left { font: 600 15px/20px var(--ui-font); opacity: .8; font-variant-numeric: tabular-nums; }
.md-play-bot { display: flex; justify-content: center; gap: 14px; padding: 0 var(--side) calc(var(--safe-bottom) + 30px); }
.md-play-bot button { height: 54px; padding: 0 24px; border-radius: 27px; font: 700 17px/1 var(--ui-font); background: rgba(255, 255, 255, .18); color: #fff; display: inline-flex; align-items: center; gap: 8px; }
.md-play-bot button.main { background: #fff; color: #22305e; min-width: 140px; justify-content: center; }
.md-play-bot button svg { width: 20px; height: 20px; }
.md-faces { display: flex; gap: 10px; justify-content: center; }
.md-faces button { width: 56px; height: 56px; border-radius: 50%; background: rgba(255, 255, 255, .16); display: grid; place-items: center; }
.md-faces button.on { background: #fff; }
.md-faces svg { width: 34px; height: 34px; }
.md-end h2 { margin: 0; font: 800 30px/1.1 var(--ui-display); letter-spacing: -0.02em; }
.md-end p { margin: 8px 0 18px; font: 500 16px/22px var(--ui-font); opacity: .85; }
@media (prefers-reduced-motion: reduce) { .md-orb { transition-duration: 0s !important; } }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="md-in">
      <div class="md-top"><div><h1 class="ui-largetitle" id="hello">Good morning</h1><p id="home-date"></p></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div id="course"></div>
      <div class="md-sec" style="margin-top:22px"><div class="md-sh"><h2>Your day</h2><span id="goal-s"></span></div><div class="md-path" id="path"></div></div>
      <div class="md-sec"><div class="md-figs" id="figs"></div></div>
      <div class="md-sec"><div class="md-sh"><h2>This week</h2><span id="week-s"></span></div><div class="md-week" id="week"></div></div>
      
    </div></div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="sun"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="explore"><span data-ti="search"></span>Explore</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Explore -->
  <section class="ui-screen has-tabbar" id="explore" hidden>
    <div class="ui-scroll"><div class="md-in">
      <div class="md-top"><div><h1 class="ui-largetitle">Explore</h1><p>Guided, breathing, or just a timer</p></div></div>
      <div class="md-sec" style="margin-top:18px"><div class="md-cats" id="cats"></div></div>
      <div class="md-sec" id="ex-body" style="margin-top:22px"></div>
      
    </div></div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="sun"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="explore"><span data-ti="search"></span>Explore</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <div class="ui-scroll"><div class="md-in">
      <div class="md-top"><div><h1 class="ui-largetitle">Progress</h1><p id="p-sub"></p></div></div>
      <div class="md-sec" style="margin-top:20px"><div class="md-figs" id="p-figs"></div></div>
      <div class="md-sec"><div class="md-sh"><h2>Minutes each day</h2><span>Last 14 days</span></div><div class="md-week" id="p-bars"></div></div>
      <div class="md-sec"><div class="md-sh"><h2>Days you sat</h2></div><div class="md-week" id="p-cal"></div></div>
      <div class="md-sec"><div class="md-sh"><h2>How you felt after</h2></div><div class="md-week" id="p-mood"></div></div>
      <div class="md-sec" id="p-helps-w"><div class="md-sh"><h2>What you feel best after</h2></div><div id="p-helps"></div></div>
      <div class="md-sec"><div class="md-sh"><h2>Milestones</h2><span id="p-bd-s"></span></div><div class="md-badges" id="p-bd"></div></div>
      <div class="md-sec"><div class="md-sh"><h2>Sessions</h2><span id="p-n"></span></div><div id="p-list"></div></div>
      
    </div></div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="sun"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="explore"><span data-ti="search"></span>Explore</button>
      <button class="ui-tab on" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your practice, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="md-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Read meditations aloud</span><span class="ui-row-sub" id="s-voice-sub">In the phone’s own voice</span></span><button class="ui-switch" type="button" role="switch" id="s-voice" aria-label="Read meditations aloud"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Bells</span><span class="ui-row-sub">At the start and the end</span></span><button class="ui-switch" type="button" role="switch" id="s-bells" aria-label="Bells"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Gentle buzz when breathing</span></span><button class="ui-switch" type="button" role="switch" id="s-buzz" aria-label="Gentle buzz when breathing"></button></div>
      </div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Voice speed</h3></div><div class="ui-pad"><div class="ui-seg" id="s-rate"><button type="button" data-v="0.8">Slower</button><button type="button" data-v="0.9">Calm</button><button type="button" data-v="1">Normal</button></div></div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">What you'd like help with</h3></div><div class="ui-pad"><div class="ui-chips" id="s-aim"></div></div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Minutes a day</h3></div><div class="ui-pad"><div class="ui-seg" id="s-goal"><button type="button" data-v="0">No goal</button><button type="button" data-v="5">5</button><button type="button" data-v="10">10</button><button type="button" data-v="20">20</button></div></div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-list">
        <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy your sessions</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
        <button class="ui-row" type="button" id="s-wipe" data-confirm="Every session and your streak. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">This is for some quiet time. It isn’t treatment or medical advice. Stop a breathing exercise if you feel dizzy. If you’re struggling, talk to your GP, or call Samaritans on 116 123, free, any time. If you’re under 19, Childline is free too, on 0800 1111.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- the player -->
<div class="md-play" id="play" hidden>
  <div class="md-play-top"><button type="button" id="pl-x" aria-label="Close"></button><span id="pl-t" style="font:700 17px/22px var(--ui-font);flex:1;min-width:0;text-align:center;padding:0 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><span class="md-pr"><button type="button" id="pl-fav" aria-label="Save this session" aria-pressed="false"></button><button type="button" id="pl-v" aria-label="Voice on or off"></button></span></div>
  <div class="md-play-mid" id="pl-mid"></div>
  <div class="md-play-bot" id="pl-bot"></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'meditate:v1', DAY = 864e5, MIN = 6e4;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var mmss = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };

  /* ---------- the sessions: our own words, read in the phone's own voice ---------- */
  // each line: [words, share of the quiet time after it]
  var GUIDED = [
    { id: 'arrive', t: 'Arrive', mins: 3, kind: 'Meditation', when: 'morning', c: ['#ffcf8a', '#ff8a5c'], scene: 'sunrise', say: 'Settle in and start the day steady.', lines: [
      ['Find a comfortable way to sit, with your back upright but not stiff.', 1], ['Let your hands rest, and close your eyes, or let your gaze go soft.', 1], ['Take a deep breath in through your nose.', .6], ['And let it go, slowly, through your mouth.', 1],
      ['Once more. Breathe in.', .6], ['And out.', 1.4], ['Now let your breath find its own pace. You don’t need to change it.', 2], ['Notice where you feel your breath most. Maybe your nose, your chest, or your belly.', 3],
      ['When your mind wanders, and it will, that’s fine. Just notice where it went, and come back to the breath.', 4], ['Feel the weight of your body, held by the chair or the floor.', 3], ['One more deep breath in.', .6], ['And out.', 1], ['When you’re ready, open your eyes. Carry this steadiness into your day.', .5]] },
    { id: 'basics', t: 'Basics', mins: 5, kind: 'Meditation', when: 'any', c: ['#9fb4ff', '#3d6fe0'], scene: 'hills', say: 'The simple practice everything else builds on.', lines: [
      ['Welcome. For the next few minutes, there’s nothing you need to do, and nowhere you need to be.', 1], ['Sit comfortably, and close your eyes.', 1], ['Breathe in deeply, and breathe out.', 1], ['Again. In. And out.', 1.5],
      ['Let the breath settle into its own rhythm.', 2], ['We’ll count the breaths. Breathe in, and as you breathe out, count one.', 2], ['Breathe in, and out, two.', 2], ['Keep counting each out-breath, up to ten, then start again at one.', 6],
      ['If you lose count, that’s not a mistake. Noticing is the practice. Start again at one.', 6], ['Now let go of the counting, and just rest.', 6], ['Notice the sounds around you, near and far, without needing to name them.', 4], ['Bring your attention back to your body, sitting here.', 2], ['When you’re ready, gently open your eyes.', .5]] },
    { id: 'body', t: 'Body scan', mins: 10, kind: 'Meditation', when: 'any', c: ['#8fe0d2', '#2fa38f'], scene: 'waves', say: 'Slowly notice each part of your body, head to toe.', lines: [
      ['Lie down or sit comfortably, and close your eyes.', 1], ['Take three slow breaths, letting each one go a little further.', 3], ['Bring your attention to the top of your head. Notice any feeling there, or none.', 3], ['Move down to your forehead, your eyes, your jaw. Let them soften.', 4],
      ['Your neck and shoulders. If they’re holding anything, let them drop a little.', 5], ['Down your arms, to your hands and fingers. Notice warmth, or tingling, or nothing at all.', 5], ['Your chest, rising and falling with each breath.', 5], ['Your belly, softening as you breathe.', 5],
      ['Your back, from the shoulders down to the hips.', 5], ['Your hips, and the weight of your body resting down.', 4], ['Your legs, your knees, your calves.', 5], ['And your feet, all the way to the tips of your toes.', 5],
      ['Now feel your whole body at once, breathing.', 8], ['Rest here for a while.', 10], ['Start to bring a little movement back. Wiggle your fingers and toes.', 2], ['When you’re ready, open your eyes.', .5]] },
    { id: 'stress', t: 'Let go of stress', mins: 5, kind: 'Meditation', when: 'day', c: ['#c8b6ff', '#7d6bd6'], scene: 'clouds', say: 'For when everything feels like too much.', lines: [
      ['Wherever you are, pause for a moment.', 1], ['Put one hand on your chest, or your belly, if that feels right.', 1], ['Breathe in slowly for four.', .8], ['And out for six, a little longer than the in-breath.', 1.2],
      ['Again. In for four. Out for six.', 2], ['Let each breath out be a little longer than the one in.', 3], ['Notice what’s on your mind, without trying to fix it. Just name it: worrying, planning, remembering.', 4], ['Picture each thought as a cloud, drifting across the sky. You’re the sky, not the clouds.', 6],
      ['Come back to the breath. In for four. Out for six.', 5], ['Notice your shoulders, your jaw, your hands. Let them loosen.', 4], ['You don’t have to solve everything right now. Just this breath.', 5], ['One more slow breath in. And out.', 1], ['When you’re ready, carry on, a little lighter.', .5]] },
    { id: 'sleep', t: 'Wind down for sleep', mins: 10, kind: 'Sleep', when: 'night', c: ['#7d6bd6', '#22305e'], scene: 'night', say: 'Let the day go, and drift off.', lines: [
      ['Get comfortable in bed, and let your eyes close.', 2], ['Take a long breath in, and sigh it out.', 2], ['Let the bed hold all of your weight. You don’t need to hold yourself up any more.', 4], ['Think back over your day, like a film playing quietly. You don’t need to judge it.', 6],
      ['Notice one small thing that went well today, however small.', 6], ['Now let the film fade.', 4], ['Breathe in, and let your out-breath be slow and long.', 5], ['Feel your feet grow heavy and warm.', 5],
      ['Your legs, heavy and warm.', 5], ['Your arms and hands, heavy and warm.', 5], ['Your face, soft. Your jaw, loose.', 6], ['There’s nothing left to do today.', 8], ['Just breathe, and let sleep come when it’s ready.', 12]] },
    { id: 'grateful', t: 'Gratitude', mins: 5, kind: 'Meditation', when: 'night', c: ['#ffd7a8', '#f29d5c'], scene: 'sunset', say: 'Three good things, felt properly.', lines: [
      ['Sit comfortably and close your eyes.', 1], ['Take a few slow breaths to arrive.', 3], ['Bring to mind one thing from today you’re glad about. It can be tiny: a warm drink, a kind word.', 6], ['Picture it clearly. Where were you? What did it feel like?', 6],
      ['Now a second thing. Maybe a person you’re glad is in your life.', 6], ['Notice any warmth that comes with thinking of them.', 5], ['And a third. Something about yourself you’re glad of today.', 6], ['Let that feeling sit with you for a few breaths.', 5],
      ['Take one more slow breath in, and out.', 1], ['When you’re ready, open your eyes.', .5]] },
    { id: 'focus', t: 'Focus reset', mins: 3, kind: 'Meditation', when: 'day', c: ['#a8e0ff', '#2fb3c9'], scene: 'clouds', say: 'Clear your head before you get back to it.', lines: [
      ['Sit up, and put both feet flat on the floor.', 1], ['Close your eyes, or look down at one spot.', 1], ['Breathe in for four, hold for four, and out for four.', 1.5], ['Again. In, two, three, four. Hold. And out.', 2],
      ['Notice the busy-ness in your head. Let it be there, in the background.', 3], ['Now choose one thing you’ll do next. Just one.', 3], ['Picture yourself starting it.', 3], ['One more breath in, and out.', 1], ['Open your eyes, and begin.', .5]] },
    { id: 'kind', t: 'Kind to yourself', mins: 5, kind: 'Meditation', when: 'any', c: ['#ffb6c8', '#e0607e'], scene: 'hills', say: 'For when you’re being hard on yourself.', lines: [
      ['Find a comfortable position, and close your eyes.', 1], ['Breathe in, and out, slowly.', 2], ['Think of something you’ve been hard on yourself about.', 4], ['Notice where you feel it in your body. Your chest, your stomach, your throat.', 4],
      ['Put a hand there, gently.', 3], ['Say to yourself, quietly: this is hard right now.', 3], ['Everyone struggles sometimes. You’re not alone in this.', 4], ['Ask yourself what you’d say to a friend who felt this way, and say it to yourself.', 6],
      ['Breathe into the place your hand is resting.', 5], ['May I be kind to myself.', 3], ['May I give myself what I need.', 3], ['Take one more breath, and when you’re ready, open your eyes.', .5]] },
    { id: 'exams', t: 'Before an exam', mins: 3, kind: 'Meditation', when: 'day', c: ['#ffe08a', '#e0a020'], scene: 'sunrise', say: 'Calm the nerves so you can think.', lines: [
      ['Wherever you are, sit up and plant your feet.', 1], ['Nerves are normal. They mean this matters to you.', 1.5], ['Breathe in for four.', .8], ['And out for six.', 1.2], ['Again, in for four. Out for six.', 2],
      ['Press your feet into the floor, and feel how steady the ground is.', 3], ['You’ve prepared what you could. That’s enough for now.', 3], ['Picture yourself reading the first question slowly, and starting.', 3], ['One last slow breath out.', 1], ['You’re ready. Go well.', .5]] }
  ];
  var BREATHS = [
    { id: 'calm', t: 'Calm breathing', sub: 'In for 4, out for 6', ph: [['in', 4], ['out', 6]], c: ['#9fb4ff', '#3d6fe0'], scene: 'waves', mins: 2 },
    { id: 'box', t: 'Box breathing', sub: 'In, hold, out, hold, 4 each', ph: [['in', 4], ['hold', 4], ['out', 4], ['hold', 4]], c: ['#8fe0d2', '#2fa38f'], scene: 'hills', mins: 3 },
    { id: '478', t: '4-7-8 at bedtime', sub: 'In 4, hold 7, out 8', ph: [['in', 4], ['hold', 7], ['out', 8]], c: ['#7d6bd6', '#22305e'], scene: 'night', mins: 3 },
    { id: 'even', t: 'Steady breathing', sub: 'In for 5, out for 5', ph: [['in', 5], ['out', 5]], c: ['#a8e0ff', '#2fb3c9'], scene: 'clouds', mins: 5 },
    { id: 'quick', t: 'One minute', sub: 'For a quick reset', ph: [['in', 4], ['out', 6]], c: ['#ffcf8a', '#ff8a5c'], scene: 'sunrise', mins: 1 }
  ];
  var SOUNDS = [['none', 'Silence'], ['rain', 'Rain'], ['sea', 'Waves'], ['brown', 'Deep hum']];
  // courses, a day at a time: each day one of the sessions with its own opening line
  var COURSES = [
    { id: 'basics10', t: 'Ten days of basics', sub: 'Learn to meditate in a few minutes a day', c: ['#9fb4ff', '#3d6fe0'], scene: 'hills', days: [
      ['basics', 'Day one. Today is just about noticing your breath. There is nothing to get right.'], ['arrive', 'Day two. Today, notice what it feels like to arrive, here, now.'],
      ['body', 'Day three. Today we move our attention slowly through the body.'], ['focus', 'Day four. Today, practise coming back each time your mind wanders.'],
      ['stress', 'Day five. Today, try a longer breath out, and see how it feels.'], ['grateful', 'Day six. Today, let good things land properly.'],
      ['kind', 'Day seven. Today, try being as kind to yourself as you would be to a friend.'], ['basics', 'Day eight. Back to the breath, with a week of practice behind you.'],
      ['body', 'Day nine. A slower body scan today. Take your time.'], ['arrive', 'Day ten. The last day. Notice how this feels compared with day one.']] },
    { id: 'calm7', t: 'A calmer week', sub: 'Seven days for when life is busy', c: ['#c8b6ff', '#7d6bd6'], scene: 'clouds', days: [
      ['stress', 'Day one. When things pile up, your breath is always here.'], ['kind', 'Day two. Stress gets louder when we judge ourselves for it.'],
      ['focus', 'Day three. One thing at a time.'], ['stress', 'Day four. Notice where stress sits in your body.'],
      ['grateful', 'Day five. Today, notice more than the thing on your mind.'], ['body', 'Day six. Let the body let go first, and see what follows.'],
      ['arrive', 'Day seven. Notice what has changed this week.']] },
    { id: 'sleep7', t: 'Sleep better', sub: 'Seven nights to wind down well', c: ['#7d6bd6', '#22305e'], scene: 'night', days: [
      ['sleep', 'Night one. Tonight is only about letting the day go.'], ['grateful', 'Night two. Tonight, end the day on something good.'],
      ['body', 'Night three. A body scan in bed. It is fine to fall asleep.'], ['sleep', 'Night four. The same wind down as night one, so it starts to feel familiar.'],
      ['kind', 'Night five. If you lie awake, be kind about it. It passes.'], ['body', 'Night six. Let your body grow heavy, part by part.'],
      ['sleep', 'Night seven. Your wind down is becoming a habit. Keep it.']] }
  ];
  var COF = {}; COURSES.forEach(function (c) { COF[c.id] = c; });
  // what they'd like help with: it picks the course to suggest and leads the day's sessions
  var AIMS = [['stress', 'Stress', 'calm7', ['stress', 'kind', 'body']], ['sleep', 'Sleep', 'sleep7', ['sleep', 'grateful', 'body']], ['focus', 'Focus', 'basics10', ['focus', 'arrive', 'basics']], ['kind', 'Being kinder to myself', 'calm7', ['kind', 'grateful', 'stress']], ['learn', 'Just learning', 'basics10', ['basics', 'arrive', 'body']]];
  var aimOf = function (id) { return AIMS.filter(function (a) { return a[0] === id; })[0] || null; };
  var gOf = function (id) { return GUIDED.filter(function (g) { return g.id === id; })[0]; };

  /* ---------- our own drawn scenes ---------- */
  var sid = 0;
  function scene(kind, c1, c2, live) {
    var n = ++sid, g = '<defs><linearGradient id="sg' + n + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="200" height="140" fill="url(#sg' + n + ')"/>';
    var d = '';
    if (kind === 'sunrise') d = '<circle cx="100" cy="98" r="34" fill="#fff3c4" opacity=".95"/><circle cx="100" cy="98" r="48" fill="#fff3c4" opacity=".25"/><path d="M0 104c30-12 60-10 90 0s70 14 110-4v40H0z" fill="#ffffff" opacity=".35"/><path d="M0 118c40-14 80-12 110-2s60 8 90 0v24H0z" fill="#ffffff" opacity=".55"/>';
    else if (kind === 'hills') d = '<circle cx="150" cy="38" r="16" fill="#fff" opacity=".85"/><path d="M0 92c30-22 70-30 110-14s70 16 90 6v56H0z" fill="#fff" opacity=".3"/><path d="M0 112c40-20 80-22 120-8s60 12 80 4v32H0z" fill="#fff" opacity=".5"/>';
    else if (kind === 'waves') d = '<circle cx="54" cy="40" r="14" fill="#fff" opacity=".8"/><path d="M0 80c20-10 40-10 60 0s40 10 60 0 40-10 60 0 20 10 20 10v50H0z" fill="#fff" opacity=".28"/><path d="M0 98c20-10 40-10 60 0s40 10 60 0 40-10 60 0 20 10 20 10v32H0z" fill="#fff" opacity=".4"/><path d="M0 116c20-10 40-10 60 0s40 10 60 0 40-10 60 0 20 10 20 10v14H0z" fill="#fff" opacity=".6"/>';
    else if (kind === 'clouds') d = '<g fill="#fff"><path d="M40 70a16 16 0 0 1 30-6 12 12 0 0 1 20 10h-56a10 10 0 0 1 6-4z" opacity=".9"/><path d="M110 48a18 18 0 0 1 34-6 13 13 0 0 1 22 12h-64a11 11 0 0 1 8-6z" opacity=".75"/><path d="M80 108a14 14 0 0 1 26-5 10 10 0 0 1 17 9h-48a9 9 0 0 1 5-4z" opacity=".6"/></g>';
    else if (kind === 'night') d = '<g fill="#fff"><circle cx="30" cy="24" r="1.4"/><circle cx="70" cy="40" r="1.1"/><circle cx="120" cy="20" r="1.6"/><circle cx="170" cy="46" r="1.2"/><circle cx="96" cy="58" r="1"/><circle cx="150" cy="82" r="1.1"/><circle cx="20" cy="70" r="1"/></g><path d="M142 30a22 22 0 1 0 24 30 18 18 0 1 1-24-30z" fill="#fff3c4"/><path d="M0 114c40-16 90-18 130-6s50 8 70 2v30H0z" fill="#000" opacity=".22"/>';
    else if (kind === 'sunset') d = '<circle cx="100" cy="110" r="40" fill="#fff0c8" opacity=".9"/><path d="M0 112h200v28H0z" fill="#ffffff" opacity=".35"/><path d="M30 120h40M90 128h60M140 120h30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
    // The course card on Today is the main drawing: one slow living detail there (the sun breathes, the clouds drift, the stars twinkle).
    if (live) d = kind === 'clouds' ? d.replace('<g fill="#fff">', '<g fill="#fff" class="ui-bob">') : kind === 'night' ? d.replace('<g fill="#fff">', '<g fill="#fff" class="ui-twinkle">') : d.replace('<circle ', '<circle class="ui-breathe" ');
    return '<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + g + d + '</svg>';
  }
  var catScene = { courses: ['#ffd7a8', '#f29d5c', 'sunset'], guided: ['#9fb4ff', '#3d6fe0', 'hills'], breathe: ['#8fe0d2', '#2fa38f', 'waves'], sleep: ['#7d6bd6', '#22305e', 'night'], timer: ['#ffcf8a', '#ff8a5c', 'sunrise'], saved: ['#ffb6c8', '#e0607e', 'clouds'] };

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.list = Array.isArray(S.list) ? S.list : []; S.voice = S.voice !== false; S.bells = S.bells !== false; S.buzz = S.buzz !== false; S.rate = S.rate || 0.9; S.goal = typeof S.goal === 'number' ? S.goal : 10;
  S.timer = S.timer && typeof S.timer === 'object' ? S.timer : { mins: 10, sound: 'none', bell: 0 };
  S.course = S.course && typeof S.course === 'object' ? S.course : {}; S.fav = Array.isArray(S.fav) ? S.fav : []; S.aim = S.aim || '';
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), seed = 5, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var d = 20; d >= 1; d--) { if (d === 9 || d === 15 || d === 16) continue; var g = GUIDED[Math.floor(rnd() * GUIDED.length)], day0 = new Date(now - d * DAY); day0.setHours(7 + Math.floor(rnd() * 3), Math.floor(rnd() * 59), 0, 0); var t = day0.getTime(); S.list.push({ id: uid(), t: t, kind: 'guided', ref: g.id, title: g.t, secs: g.mins * 60, mood: 3 + Math.floor(rnd() * 3) }); if (rnd() > .6) S.list.push({ id: uid(), t: t + (11 + Math.floor(rnd() * 9)) * 36e5, kind: 'breathe', ref: 'calm', title: 'Calm breathing', secs: 120, mood: 4 }); }
    var m0 = new Date(now); m0.setHours(7, 25, 0, 0); if (m0.getTime() < now) S.list.push({ id: uid(), t: m0.getTime(), kind: 'guided', ref: 'arrive', title: 'Arrive', secs: 180, mood: 4 });
    S.course.basics10 = { done: 3, start: now - 4 * DAY }; S.fav = ['body', 'calm']; S.aim = 'learn';
  }

  /* ---------- reading ---------- */
  function dayMins(k) { var a = parse(k).getTime(), b = a + DAY; return S.list.reduce(function (s, x) { return x.t >= a && x.t < b ? s + x.secs / 60 : s; }, 0); }
  // days in a row with a session; the kit gives one missed day a week a freeze (22 December 2026)
  function inRow() { return UI.streak(S.list.filter(function (x) { return x.secs > 0; }).map(function (x) { return x.t; })); }
  function doneToday(ref) { var k = ymd(); return S.list.some(function (x) { return x.ref === ref && ymd(new Date(x.t)) === k; }); }

  /* ---------- today ---------- */
  function partOfDay() { var h = new Date().getHours(); return h < 12 ? 'morning' : h < 18 ? 'day' : 'night'; }
  function renderHome() {
    var p = partOfDay(), today = ymd(), mins = dayMins(today);
    $('#hello').textContent = p === 'morning' ? 'Good morning' : p === 'day' ? 'Good afternoon' : 'Good evening';
    $('#home-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#goal-s').textContent = !mins ? (S.goal ? 'Goal ' + S.goal + ' min' : '') : Math.round(mins) + (S.goal ? ' of ' + S.goal : '') + ' min today'; // the goal until the first session, never 0 of 10 (pick A)
    // the day's three, chosen by the date so they change each day
    var dn = Math.floor(Date.now() / DAY), A = aimOf(S.aim), pick = function (w, k) { var l = GUIDED.filter(function (g) { return g.when === w || g.when === 'any'; }), mine = A ? l.filter(function (g) { return A[3].indexOf(g.id) >= 0; }) : []; if (mine.length) l = mine; return l[(dn + k) % l.length]; };
    renderCourse();
    var steps = [
      { part: 'morning', label: 'Start your day', item: pick('morning', 0), type: 'g' },
      { part: 'day', label: 'During the day', item: BREATHS[(dn) % 2 ? 4 : 0], type: 'b' },
      { part: 'night', label: 'At night', item: pick('night', 1), type: 'g' }
    ];
    $('#path').innerHTML = steps.map(function (s, i) {
      var it = s.item, done = doneToday(it.id), now = s.part === p;
      return '<div class="md-step' + (done ? ' done' : now ? ' now' : '') + '"><button class="md-card" type="button" data-s="' + i + '"><span class="tx"><small>' + s.label + '</small><b>' + esc(it.t) + '</b><span>' + (done ? '<span class="tick">' + icon('check') + '</span>Done today' : icon(s.type === 'b' ? 'drop' : 'play') + (s.type === 'b' ? 'Breathing' : it.kind) + ' · ' + it.mins + ' min') + '</span></span><span class="pic">' + scene(it.scene, it.c[0], it.c[1]) + '</span></button></div>';
    }).join('');
    $$('#path [data-s]').forEach(function (b) { b.onclick = function () { var s = steps[+b.getAttribute('data-s')]; if (s.type === 'b') startBreath(s.item); else startGuided(s.item); }; });
    if (!S.list.length) {
      $('#figs').innerHTML = '<div style="grid-column:1/-1;padding:16px 18px;border-radius:20px;background:var(--surface);box-shadow:var(--lift);font:500 16px/22px var(--ui-font)"><b style="display:block;font:700 17px/22px var(--ui-font);margin-bottom:4px">Start with one minute</b>Breathe along with the circle. Your minutes, days in a row and how you felt will show here.<button class="ui-btn md" type="button" id="first-go" style="margin-top:12px">' + icon('play') + ' One minute of breathing</button>' +
        '<div class="md-aim"><b>What would you like help with?</b><div class="ui-chips" id="aim-first">' + AIMS.map(function (a) { return '<button type="button" class="ui-chip' + (S.aim === a[0] ? ' on' : '') + '" data-aim="' + a[0] + '" aria-pressed="' + (S.aim === a[0]) + '">' + esc(a[1]) + '</button>'; }).join('') + '</div></div></div>';
      $$('#aim-first [data-aim]').forEach(function (b) { b.onclick = function () { S.aim = b.getAttribute('data-aim'); save(); renderHome(); UI.toast('We\\'ll start you on ' + COF[aimOf(S.aim)[2]].t.toLowerCase()); }; });
      $('#first-go').onclick = function () { startBreath(BREATHS[4]); };
      $('#week').innerHTML = ''; $('#week').parentElement.hidden = true; return;
    }
    $('#week').parentElement.hidden = false;
    var wk = 0; for (var i = 0; i < 7; i++) wk += dayMins(ymd(new Date(Date.now() - i * DAY)));
    var r = inRow();
    $('#figs').innerHTML = '<div class="md-run"><div class="md-fig"><b>' + (r.n || r.best) + '</b><span>' + (!r.n ? 'best run, in days' : r.n === 1 ? 'day in a row' : 'days in a row') + '</span></div><div id="run-dots"></div></div><div class="md-fig"><b>' + Math.round(wk) + '</b><span>min this week</span></div><div class="md-fig"><b>' + S.list.length + '</b><span>' + (S.list.length === 1 ? 'session' : 'sessions') + '</span></div>';
    UI.dots($('#run-dots'), r);
    var items = []; var mon = new Date(); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    for (var j = 0; j < 7; j++) { var d = new Date(mon); d.setDate(mon.getDate() + j); var k = ymd(d), m = d > new Date() ? 0 : dayMins(k); items.push({ label: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), v: m, parts: [{ v: 1, color: S.goal && m >= S.goal ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 45%, transparent)' }] }); }
    UI.bars($('#week'), { items: items, goal: S.goal || null, goalLabel: S.goal ? S.goal + ' min' : '', fmt: function (v) { return Math.round(v) + ' min'; }, height: 120 });
    var days = items.filter(function (x) { return x.v > 0; }).length; $('#week-s').textContent = days ? days + (days === 1 ? ' day' : ' days') + ' so far' : 'A minute counts';
  }


  /* ---------- courses ---------- */
  function courseNow() {
    var going = COURSES.filter(function (c) { var st = S.course[c.id]; return st && st.done < c.days.length; }).sort(function (a, b) { return (S.course[b.id].last || 0) - (S.course[a.id].last || 0); })[0];
    if (going) return going;
    var A = aimOf(S.aim); return A && !(S.course[A[2]] && S.course[A[2]].done >= COF[A[2]].days.length) ? COF[A[2]] : null;
  }
  function renderCourse() {
    var el = $('#course'); if (!el) return;
    var c = courseNow(); if (!c || !(!UI.on || UI.on('courses'))) { el.innerHTML = ''; return; }
    var st = S.course[c.id] || { done: 0 }, n = st.done, g = gOf(c.days[n][0]), doneToday = st.last && ymd(new Date(st.last)) === ymd();
    el.innerHTML = '<div class="md-course"><span class="art">' + scene(c.scene, c.c[0], c.c[1], true) + '<small>' + (n ? 'Your course' : 'A course for you') + '</small></span><div class="tx"><b>' + esc(c.t) + '</b><span>' + (doneToday ? 'Day ' + n + ' done. Day ' + (n + 1) + ' is ready when you are.' : 'Day ' + (n + 1) + ' of ' + c.days.length + ': ' + esc(g.t) + ', ' + g.mins + ' min') + '</span>' +
      '<div class="md-cbar">' + c.days.map(function (d, i) { return '<i class="' + (i < n ? 'on' : i === n ? 'next' : '') + '"></i>'; }).join('') + '</div>' +
      '<button class="ui-btn block" type="button" id="course-go">' + icon('play') + ' ' + (n ? 'Start day ' + (n + 1) : 'Start day 1') + '</button></div></div>';
    $('#course-go').onclick = function () { startCourseDay(c, n); };
  }
  function startCourseDay(c, n) {
    var d = c.days[n], g = gOf(d[0]); if (!g) return;
    startGuided(Object.assign({}, g, { t: c.t + ', day ' + (n + 1), lines: [[d[1], .8]].concat(g.lines), course: c.id, cday: n }));
  }
  function renderCourses() {
    return '<div class="md-sh"><h2>Courses</h2><span>A day at a time</span></div><div class="md-list">' + COURSES.map(function (c) { var st = S.course[c.id], n = st ? st.done : 0; return '<button class="md-row" type="button" data-course="' + c.id + '"><span class="th">' + scene(c.scene, c.c[0], c.c[1]) + '</span><span class="m"><b>' + esc(c.t) + '</b><small>' + (n >= c.days.length ? 'Finished. Well done.' : n ? 'Day ' + (n + 1) + ' of ' + c.days.length + ' next' : c.days.length + ' days · ' + esc(c.sub)) + '</small></span><span class="play">' + icon('forward') + '</span></button>'; }).join('') + '</div><div id="course-days"></div>';
  }
  var CD = null;
  function renderCourseDays() {
    var el = $('#course-days'); if (!el || !CD) { if (el) el.innerHTML = ''; return; }
    var c = COF[CD], st = S.course[c.id] || { done: 0 }, n = st.done;
    el.innerHTML = '<div class="md-sh" style="margin-top:26px"><h2>' + esc(c.t) + '</h2><span>' + Math.min(n, c.days.length) + ' of ' + c.days.length + ' done</span></div><div class="md-days">' + c.days.map(function (d, i) {
      var g = gOf(d[0]), cls = i < n ? 'done' : i === n ? 'next' : 'locked';
      return '<button type="button" class="md-day ' + cls + '" data-cday="' + i + '"' + (i > n ? ' aria-disabled="true"' : '') + '><span class="n">' + (i < n ? icon('check') : i + 1) + '</span><span><b>' + esc(g.t) + '</b><small>' + (c.id === 'sleep7' ? 'Night ' : 'Day ') + (i + 1) + ', ' + g.mins + ' min</small></span>' + (i <= n ? '<span class="play">' + icon('play') + '</span>' : '<span></span>') + '</button>';
    }).join('') + '</div>' + (n ? '<div style="padding:12px var(--side) 0"><button class="ui-btn gray sm" type="button" id="course-reset">Start this course again</button></div>' : '');
    $$('#course-days [data-cday]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-cday'); if (i > n) { UI.toast('Finish day ' + (n + 1) + ' first'); return; } startCourseDay(c, i); }; });
    if ($('#course-reset')) $('#course-reset').onclick = function () { var keep = S.course[c.id]; delete S.course[c.id]; save(); renderExplore(); renderHome(); UI.toast('Starting from day 1', { undo: function () { S.course[c.id] = keep; save(); renderExplore(); renderHome(); } }); };
  }
  function renderSaved() {
    var items = S.fav.map(function (id) { return gOf(id) ? { g: gOf(id) } : BREATHS.filter(function (b) { return b.id === id; })[0] ? { b: BREATHS.filter(function (b) { return b.id === id; })[0] } : null; }).filter(Boolean);
    return '<div class="md-sh"><h2>Saved</h2><span>' + (items.length ? items.length : '') + '</span></div>' + (items.length ? '<div class="md-list">' + items.map(function (x) { return x.g ? '<button class="md-row" type="button" data-g="' + x.g.id + '"><span class="th">' + scene(x.g.scene, x.g.c[0], x.g.c[1]) + '</span><span class="m"><b>' + esc(x.g.t) + '</b><small>' + x.g.mins + ' min · ' + esc(x.g.say) + '</small></span><span class="play">' + icon('play') + '</span></button>' : brow(x.b); }).join('') + '</div>' : '<div style="padding:0 var(--side);font:500 15px/21px var(--ui-font);color:var(--ink2)">Tap the heart while a session plays to keep it here.</div>');
  }

  /* ---------- explore ---------- */
  var CAT = 'guided';
  function renderExplore() {
    var names = { courses: 'Courses', guided: 'Meditate', breathe: 'Breathe', sleep: 'Sleep', timer: 'Timer', saved: 'Saved' };
    $('#cats').innerHTML = Object.keys(names).map(function (k) { var c = catScene[k]; return '<button class="md-cat' + (CAT === k ? ' on' : '') + '" type="button" data-c="' + k + '">' + scene(c[2], c[0], c[1]) + '<b>' + names[k] + '</b></button>'; }).join('');
    $$('#cats [data-c]').forEach(function (b) { b.onclick = function () { CAT = b.getAttribute('data-c'); renderExplore(); }; });
    var h = '';
    if (CAT === 'courses') h = renderCourses();
    else if (CAT === 'saved') h = renderSaved();
    else if (CAT === 'guided' || CAT === 'sleep') {
      var list = GUIDED.filter(function (g) { return CAT === 'sleep' ? g.kind === 'Sleep' || g.when === 'night' : g.kind !== 'Sleep'; });
      h = '<div class="md-sh"><h2>' + (CAT === 'sleep' ? 'For bedtime' : 'Guided') + '</h2><span>Read aloud</span></div><div class="md-list">' + list.map(function (g) { return '<button class="md-row" type="button" data-g="' + g.id + '"><span class="th">' + scene(g.scene, g.c[0], g.c[1]) + '</span><span class="m"><b>' + esc(g.t) + '</b><small>' + g.mins + ' min · ' + esc(g.say) + '</small></span><span class="play">' + icon('play') + '</span></button>'; }).join('') + '</div>';
      if (CAT === 'sleep') h += '<div class="md-sh" style="margin-top:28px"><h2>Breathe to sleep</h2></div><div class="md-list">' + BREATHS.filter(function (b) { return b.id === '478'; }).map(brow).join('') + '</div>';
    } else if (CAT === 'breathe') {
      h = '<div class="md-sh"><h2>Breathing</h2><span>Follow the circle</span></div><div class="md-list">' + BREATHS.map(brow).join('') + '</div>';
    } else {
      var T = S.timer;
      h = '<div class="md-sh"><h2>Timer</h2><span>Unguided</span></div><div class="md-tset"><div class="md-tbig" id="t-big">' + T.mins + '<small>min</small></div>' +
        '<div class="ui-chips" id="t-mins" style="justify-content:center">' + [3, 5, 10, 15, 20, 30].map(function (m) { return '<button class="ui-chip' + (T.mins === m ? ' on' : '') + '" type="button" data-m="' + m + '">' + m + '</button>'; }).join('') + '<button class="ui-chip" type="button" data-m="-">−</button><button class="ui-chip" type="button" data-m="+">+</button></div>' +
        '<span class="md-lab">Background sound</span><div class="ui-seg" id="t-sound">' + SOUNDS.map(function (s) { return '<button type="button" data-v="' + s[0] + '"' + (T.sound === s[0] ? ' class="on"' : '') + '>' + s[1] + '</button>'; }).join('') + '</div>' +
        '<span class="md-lab">A bell every</span><div class="ui-seg" id="t-bell">' + [[0, 'Start and end'], [5, '5 min'], [10, '10 min']].map(function (b) { return '<button type="button" data-v="' + b[0] + '"' + (T.bell === b[0] ? ' class="on"' : '') + '>' + b[1] + '</button>'; }).join('') + '</div>' +
        '<button class="ui-btn block" type="button" id="t-go" style="margin-top:18px">' + icon('play') + ' Start</button></div>';
    }
    $('#ex-body').innerHTML = h;
    $$('#ex-body [data-g]').forEach(function (b) { b.onclick = function () { startGuided(GUIDED.filter(function (g) { return g.id === b.getAttribute('data-g'); })[0]); }; });
    $$('#ex-body [data-course]').forEach(function (b) { b.onclick = function () { CD = b.getAttribute('data-course'); renderCourseDays(); var t = $('#course-days'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    if (CAT === 'courses') renderCourseDays();
    $$('#ex-body [data-b]').forEach(function (b) { b.onclick = function () { startBreath(BREATHS.filter(function (x) { return x.id === b.getAttribute('data-b'); })[0]); }; });
    if (CAT === 'timer') {
      $$('#t-mins [data-m]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-m'); S.timer.mins = v === '-' ? Math.max(1, S.timer.mins - 1) : v === '+' ? Math.min(120, S.timer.mins + 1) : +v; save(); renderExplore(); }; });
      $$('#t-sound [data-v]').forEach(function (b) { b.onclick = function () { S.timer.sound = b.getAttribute('data-v'); save(); renderExplore(); }; });
      $$('#t-bell [data-v]').forEach(function (b) { b.onclick = function () { S.timer.bell = +b.getAttribute('data-v'); save(); renderExplore(); }; });
      $('#t-go').onclick = function () { startTimer(); };
    }
  }
  function brow(b) { return '<button class="md-row" type="button" data-b="' + b.id + '"><span class="th">' + scene(b.scene, b.c[0], b.c[1]) + '</span><span class="m"><b>' + esc(b.t) + '</b><small>' + b.mins + ' min · ' + esc(b.sub) + '</small></span><span class="play">' + icon('play') + '</span></button>'; }

  /* ---------- sound, made by the phone ---------- */
  var actx = null, noise = null;
  function audio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } return actx; }
  function bell(soft) {
    if (!S.bells) return; var a = audio(); if (!a) return;
    var t = a.currentTime, base = soft ? 528 : 396;
    [[1, .22], [2.01, .1], [2.76, .07], [4.07, .04]].forEach(function (p) { var o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = base * p[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p[1], t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + (soft ? 3.5 : 6)); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + (soft ? 3.6 : 6.1)); });
  }
  function startNoise(kind) {
    stopNoise(); if (kind === 'none') return; var a = audio(); if (!a) return;
    var len = a.sampleRate * 4, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; if (kind === 'rain') d[i] = w * .5; else { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; } }
    var src = a.createBufferSource(); src.buffer = buf; src.loop = true;
    var f = a.createBiquadFilter(), g = a.createGain(); f.type = kind === 'rain' ? 'bandpass' : 'lowpass'; f.frequency.value = kind === 'rain' ? 2200 : kind === 'sea' ? 700 : 400; if (kind === 'rain') f.Q.value = .5;
    g.gain.value = 0; g.gain.linearRampToValueAtTime(kind === 'rain' ? .12 : .35, a.currentTime + 2);
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    var lfo = null; if (kind === 'sea') { lfo = a.createOscillator(); var lg = a.createGain(); lfo.frequency.value = .09; lg.gain.value = .22; lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
    noise = { src: src, g: g, lfo: lfo };
  }
  function stopNoise() { if (!noise) return; try { var a = actx; noise.g.gain.cancelScheduledValues(a.currentTime); noise.g.gain.setTargetAtTime(0, a.currentTime, .4); var n = noise; setTimeout(function () { try { n.src.stop(); if (n.lfo) n.lfo.stop(); } catch (e) { } }, 1500); } catch (e) { } noise = null; }

  /* ---------- the player ---------- */
  var P = null, tick = null;
  function voices() { return !!window.speechSynthesis; }
  function speak(text, done) {
    if (!S.voice || !voices()) { setTimeout(done, Math.max(1800, text.split(' ').length * 380)); return; }
    var finished = false, fin = function () { if (finished) return; finished = true; done(); };
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = S.rate; u.pitch = .95; u.onend = fin; u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); return; }
    setTimeout(fin, text.split(' ').length * 650 + 2500); // if the phone never says it has finished
  }
  function open(title, bg) {
    $('#pl-t').textContent = title; $('#play').style.setProperty('--pbg', bg); $('#play').hidden = false;
    $('#pl-x').innerHTML = icon('close'); paintVoice(); paintFav();
  }
  function paintFav() { var b = $('#pl-fav'); if (!b || !P) return; var on = S.fav.indexOf(P.ref) >= 0; b.hidden = P.ref === 'timer'; b.innerHTML = icon(on ? 'heart' : 'heart'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Saved. Tap to unsave' : 'Save this session'); }
  $('#pl-fav').onclick = function () { if (!P || !P.ref) return; var i = S.fav.indexOf(P.ref); if (i >= 0) S.fav.splice(i, 1); else S.fav.unshift(P.ref); save(); paintFav(); UI.toast(i >= 0 ? 'Taken out of Saved' : 'Saved. It\\'s in Explore under Saved.'); };
  function paintVoice() { $('#pl-v').innerHTML = icon(S.voice ? 'speaker' : 'x'); $('#pl-v').setAttribute('aria-label', S.voice ? 'Voice on' : 'Voice off'); $('#pl-v').style.visibility = P && P.kind === 'guided' && voices() ? 'visible' : 'hidden'; }
  $('#pl-v').onclick = function () { S.voice = !S.voice; save(); paintVoice(); if (!S.voice && window.speechSynthesis) speechSynthesis.cancel(); };
  $('#pl-x').onclick = function () { if (P && P.secs >= 60 && !P.ended) { finish(true); return; } close(); };
  function close() { UI.awake(false); clearInterval(tick); tick = null; if (P && P.timers) P.timers.forEach(clearTimeout); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } stopNoise(); P = null; $('#play').hidden = true; renderAll(); }
  function ringSvg() { return '<svg class="ring" viewBox="0 0 250 250"><circle cx="125" cy="125" r="118"/><circle class="bar" cx="125" cy="125" r="118" stroke-dasharray="741.4" stroke-dashoffset="741.4"/></svg>'; }
  function setRing(f) { var b = $('#pl-mid .ring .bar'); if (b) b.style.strokeDashoffset = (741.4 * (1 - Math.max(0, Math.min(1, f)))).toFixed(1); }
  function controls() {
    $('#pl-bot').innerHTML = '<button type="button" class="main" id="pl-pause">' + icon(P.paused ? 'play' : 'pause') + (P.paused ? 'Resume' : 'Pause') + '</button><button type="button" id="pl-end">End</button>';
    $('#pl-pause').onclick = function () { P.paused = !P.paused; if (P.paused) { try { if (window.speechSynthesis) speechSynthesis.pause(); } catch (e) { } if (noise) noise.g.gain.setTargetAtTime(0, actx.currentTime, .3); } else { try { if (window.speechSynthesis) speechSynthesis.resume(); } catch (e) { } if (noise) noise.g.gain.setTargetAtTime(S.timer.sound === 'rain' ? .12 : .35, actx.currentTime, .5); if (P.resume) P.resume(); } controls(); };
    $('#pl-end').onclick = function () { finish(P.secs < 20); };
  }
  function base(kind, title, total) { UI.awake(true); P = { kind: kind, title: title, total: total, secs: 0, paused: false, timers: [] }; }
  function run(onSec) { clearInterval(tick); tick = setInterval(function () { if (!P || P.paused || P.ended) return; P.secs++; setRing(P.secs / P.total); var l = $('#pl-left'); if (l) l.textContent = mmss(P.total - P.secs) + ' left'; if (onSec) onSec(); if (P.secs >= P.total) finish(false); }, 1000); }

  // guided: each line read, then a quiet stretch; the quiet shares out the minutes
  function startGuided(g) {
    audio(); base('guided', g.t, g.mins * 60); P.ref = g.id; P.course = g.course || null; P.cday = g.cday;
    open(g.t, 'linear-gradient(170deg, ' + g.c[1] + ', color-mix(in srgb, ' + g.c[1] + ' 45%, #10162b))');
    $('#pl-mid').innerHTML = '<div class="md-orbbox">' + ringSvg() + '<div class="md-orb" id="orb"></div></div><div class="md-cap" id="cap">Find a comfortable place.</div><div class="md-left" id="pl-left">' + mmss(P.total) + ' left</div>';
    controls(); paintVoice(); bell(true);
    var words = g.lines.reduce(function (s, l) { return s + l[0].split(' ').length; }, 0), speechSecs = words * 0.42 / (S.rate || .9), shares = g.lines.reduce(function (s, l) { return s + l[1]; }, 0), quiet = Math.max(0, P.total - speechSecs - 6);
    var i = 0;
    function next() {
      if (!P || P.ended) return; if (P.paused) { P.resume = function () { P.resume = null; next(); }; return; }
      if (i >= g.lines.length) return;
      var line = g.lines[i++], cap = $('#cap'); cap.classList.add('fade');
      P.timers.push(setTimeout(function () { if (!P) return; cap.textContent = line[0]; cap.classList.remove('fade'); }, 450));
      breatheOrb();
      P.timers.push(setTimeout(function () { speak(line[0], function () { if (!P || P.ended) return; P.timers.push(setTimeout(next, Math.max(1500, quiet * line[1] / shares * 1000))); }); }, 500));
    }
    P.timers.push(setTimeout(next, 1800));
    run(function () { if (P.secs % 10 === 0) breatheOrb(); });
  }
  function breatheOrb() { var o = $('#orb'); if (!o) return; o.style.setProperty('--dur', '5s'); o.style.setProperty('--s', o.style.getPropertyValue('--s') === '1.35' ? '1' : '1.35'); }

  // breathing: the orb grows as they breathe in and shrinks as they breathe out
  function startBreath(b) {
    audio(); base('breathe', b.t, b.mins * 60); P.ref = b.id;
    open(b.t, 'linear-gradient(170deg, ' + b.c[1] + ', color-mix(in srgb, ' + b.c[1] + ' 45%, #10162b))');
    $('#pl-mid').innerHTML = '<div class="md-orbbox">' + ringSvg() + '<div class="md-orb" id="orb"></div></div><div class="md-phase" id="phase">Get ready</div><div class="md-left" id="pl-left">' + mmss(P.total) + ' left</div>';
    controls();
    var k = 0, left = 3;
    function phase() {
      if (!P || P.ended) return; if (P.paused) { P.resume = function () { P.resume = null; phase(); }; return; }
      var ph = b.ph[k % b.ph.length], o = $('#orb'), name = ph[0] === 'in' ? 'Breathe in' : ph[0] === 'out' ? 'Breathe out' : 'Hold';
      $('#phase').textContent = name; o.style.setProperty('--dur', ph[1] + 's');
      if (ph[0] === 'in') o.style.setProperty('--s', '1.55'); else if (ph[0] === 'out') o.style.setProperty('--s', '0.85');
      if (S.buzz && navigator.vibrate) try { navigator.vibrate(ph[0] === 'hold' ? 6 : 14); } catch (e) { }
      k++; P.timers.push(setTimeout(phase, ph[1] * 1000));
    }
    P.timers.push(setTimeout(function () { bell(true); phase(); }, left * 1000));
    run();
  }

  // the timer: bells, and a sound under it if they want one
  function startTimer() {
    audio(); var T = S.timer; base('timer', 'Timer', T.mins * 60); P.ref = 'timer';
    open(T.mins + ' minutes', 'linear-gradient(170deg, #2a3a6e, #10162b)');
    $('#pl-mid').innerHTML = '<div class="md-orbbox">' + ringSvg() + '<div class="md-orb" id="orb"></div></div><div class="md-phase" style="font-size:46px;font-variant-numeric:tabular-nums" id="t-left">' + mmss(P.total) + '</div><div class="md-left">' + (T.sound !== 'none' ? SOUNDS.filter(function (s) { return s[0] === T.sound; })[0][1] : 'Silence') + (T.bell ? ' · a bell every ' + T.bell + ' min' : '') + '</div>';
    controls(); bell(false); startNoise(T.sound);
    run(function () { var l = $('#t-left'); if (l) l.textContent = mmss(P.total - P.secs); if (T.bell && P.secs % (T.bell * 60) === 0 && P.secs < P.total) bell(true); if (P.secs % 8 === 0) breatheOrb(); });
  }

  // the end: how do you feel?
  function finish(early) {
    if (!P || P.ended) return; P.ended = true; clearInterval(tick); P.timers.forEach(clearTimeout); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } stopNoise();
    if (P.secs < 20) { close(); return; }
    bell(false);
    var mins = Math.max(1, Math.round(P.secs / 60)), mood = 0;
    $('#pl-mid').innerHTML = '<div class="md-end"><h2>' + (early ? 'Nice, ' + mins + ' min' : 'Well done') + '</h2><p>' + mins + (mins === 1 ? ' minute' : ' minutes') + ' of calm. How do you feel now?</p><div class="md-faces" id="faces">' + [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" data-v="' + v + '" aria-label="' + ['Worse', 'A bit low', 'The same', 'Calmer', 'Much calmer'][v - 1] + '">' + face(v) + '</button>'; }).join('') + '</div></div>';
    $('#pl-bot').innerHTML = '<button type="button" class="main" id="pl-done">Done</button>';
    $$('#faces [data-v]').forEach(function (b) { b.onclick = function () { mood = +b.getAttribute('data-v'); $$('#faces [data-v]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#pl-done').onclick = function () {
      var x = { id: uid(), t: Date.now(), kind: P.kind, ref: P.ref, title: P.title, secs: P.secs, mood: mood || null }, cdone = '';
      // a course day counts once most of it has been sat through
      if (P.course && COF[P.course] && P.secs >= P.total * .6) { var cs = S.course[P.course] || (S.course[P.course] = { done: 0, start: Date.now() }), was = cs.done; cs.done = Math.max(cs.done, P.cday + 1); cs.last = Date.now(); x.course = P.course; if (cs.done > was) cdone = cs.done >= COF[P.course].days.length ? COF[P.course].t + ' finished. Well done.' : 'Day ' + cs.done + ' done. Day ' + (cs.done + 1) + ' tomorrow.'; }
      S.list.push(x); save(); var st = inRow().n; close(); UI.toast(cdone || (st > 1 ? st + ' days in a row' : 'Saved'), { undo: function () { S.list = S.list.filter(function (y) { return y !== x; }); save(); renderAll(); } });
    };
  }
  function face(v) {
    var mouth = ['M10 25q7-6 14 0', 'M11 24q6-3 12 0', 'M11 23h12', 'M11 22q6 4 12 0', 'M10 21q7 7 14 0'][v - 1], col = ['#8a9bb8', '#9fb4ff', '#c9cfe0', '#8fe0d2', '#ffcf8a'][v - 1];
    return '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="' + col + '"/><circle cx="12" cy="14" r="1.8" fill="#1b2033"/><circle cx="22" cy="14" r="1.8" fill="#1b2033"/><path d="' + mouth + '" stroke="#1b2033" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
  }

  /* ---------- progress ---------- */
  var CM = new Date(); CM.setDate(1);
  function renderProg() {
    var total = S.list.reduce(function (s, x) { return s + x.secs; }, 0) / 60;
    $('#p-sub').textContent = S.list.length ? 'Since ' + new Date(Math.min.apply(null, S.list.map(function (x) { return x.t; }))).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'Your minutes add up here';
    var r = inRow(); $('#p-figs').hidden = !S.list.length; // no row of zeros before the first session
    $('#p-figs').innerHTML = '<div class="md-fig"><b>' + Math.round(total) + '</b><span>minutes in all</span></div><div class="md-fig"><b>' + r.n + '</b><span>' + (r.n === 1 ? 'day in a row' : 'days in a row') + '</span></div><div class="md-fig"><b>' + r.best + '</b><span>best run</span></div>';
    var items = []; for (var i = 13; i >= 0; i--) { var d = new Date(Date.now() - i * DAY), m = dayMins(ymd(d)); items.push({ label: d.toLocaleDateString('en-GB', { weekday: 'narrow' }), v: m, parts: [{ v: 1, color: 'var(--accent)' }] }); }
    UI.bars($('#p-bars'), { items: items, goal: S.goal || null, goalLabel: S.goal ? S.goal + ' min' : '', fmt: function (v) { return Math.round(v) + ' min'; }, height: 120, every: 2 });
    UI.calendar($('#p-cal'), { month: CM, mark: function (k) { return dayMins(k) > 0 ? 'on' : r.state(k) === 'freeze' ? 'frz' : ''; } });
    var rated = S.list.filter(function (x) { return x.mood; }), calmer = rated.filter(function (x) { return x.mood >= 4; }).length;
    $('#p-mood').innerHTML = rated.length ? '<div style="font:500 16px/22px var(--ui-font)"><b style="font:800 28px/1 var(--ui-display)">' + Math.round(calmer / rated.length * 100) + '%</b> of the time you felt calmer afterwards.</div>' : '<div style="font:500 15px/20px var(--ui-font);color:var(--ink2)">After each session, tap how you feel, and see what helps most.</div>';
    var list = S.list.slice().sort(function (a, b) { return b.t - a.t; }); $('#p-n').textContent = list.length ? list.length + ' in all' : '';
    $('#p-list').innerHTML = list.length ? '<div class="ui-list">' + list.slice(0, 40).map(function (x) { return '<div class="ui-swipe" data-id="' + x.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(x.title) + '</span><span class="ui-row-sub">' + new Date(x.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + pad(new Date(x.t).getHours()) + ':' + pad(new Date(x.t).getMinutes()) + '</span></span><span class="ui-row-value">' + Math.max(1, Math.round(x.secs / 60)) + ' min</span></div></div>'; }).join('') + '</div>' : '<div style="padding:0 var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">No sessions yet. Start with one minute of breathing.</div>';
    renderHelps(); renderMiles();
    $$('#p-list .ui-swipe').forEach(function (w) { UI.swipeRow(w, function () { var i = S.list.findIndex(function (x) { return x.id === w.getAttribute('data-id'); }); if (i < 0) return; var x = S.list.splice(i, 1)[0]; save(); renderProg(); UI.toast('Deleted', { undo: function () { S.list.push(x); save(); renderProg(); } }); }); });
  }


  // what leaves you calmest: the average "how do you feel" after each session done at least twice
  function renderHelps() {
    var by = {}; S.list.forEach(function (x) { if (!x.mood || !x.ref) return; (by[x.ref] = by[x.ref] || []).push(x.mood); });
    var rows = Object.keys(by).filter(function (k) { return by[k].length >= 2; }).map(function (k) { var g = gOf(k), b = BREATHS.filter(function (y) { return y.id === k; })[0], it = g || b; return it ? { it: it, n: by[k].length, avg: by[k].reduce(function (s, v) { return s + v; }, 0) / by[k].length } : null; }).filter(Boolean).sort(function (a, b) { return b.avg - a.avg; }).slice(0, 3);
    $('#p-helps-w').hidden = !rows.length;
    $('#p-helps').innerHTML = rows.length ? '<div class="md-helps">' + rows.map(function (r) { var calmer = Math.round((r.avg - 1) / 4 * 100); return '<div class="md-help"><span class="th">' + scene(r.it.scene, r.it.c[0], r.it.c[1]) + '</span><span><b>' + esc(r.it.t) + '</b><small>' + r.n + ' times</small></span><em>' + calmer + '%</em></div>'; }).join('') + '</div><p class="ui-footnote" style="padding:8px var(--side) 0;margin:0">How calm you said you felt afterwards, out of 100.</p>' : '';
  }
  var MILES = [['first', 'First session', 1, 'n'], ['n10', '10 sessions', 10, 'n'], ['n50', '50 sessions', 50, 'n'], ['s3', '3 days in a row', 3, 's'], ['s7', 'A week in a row', 7, 's'], ['s30', 'A month in a row', 30, 's'], ['m60', 'An hour in all', 60, 'm'], ['m600', '10 hours in all', 600, 'm']];
  function mileArt(m, on) {
    var col = { n: '#3d6fe0', s: '#ff8a5c', m: '#2fa38f' }[m[3]], lbl = m[3] === 'm' ? (m[2] >= 60 ? m[2] / 60 + 'h' : m[2] + 'm') : m[3] === 's' ? m[2] + 'd' : String(m[2]);
    return '<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="22" fill="' + col + '" opacity=".16"/><circle cx="23" cy="23" r="16" fill="' + col + '"/><path d="M23 33c-6-2.5-9-6.5-9-11 4 0 7 2 9 5 2-3 5-5 9-5 0 4.5-3 8.5-9 11z" fill="#fff" opacity=".28"/><text x="23" y="' + (lbl.length > 2 ? 27 : 28) + '" text-anchor="middle" fill="#fff" style="font:800 ' + (lbl.length > 2 ? 11 : 13) + 'px var(--ui-font)">' + lbl + '</text></svg>';
  }
  function renderMiles() {
    var n = S.list.length, b = inRow().best, mins = S.list.reduce(function (s, x) { return s + x.secs; }, 0) / 60, got = 0;
    $('#p-bd').innerHTML = MILES.map(function (m) { var v = m[3] === 'n' ? n : m[3] === 's' ? b : mins, on = v >= m[2]; if (on) got++; return '<div class="md-bd' + (on ? '' : ' no') + '">' + mileArt(m, on) + '<b>' + esc(m[1]) + '</b><small>' + (on ? 'Done' : Math.floor(v) + ' of ' + m[2]) + '</small></div>'; }).join('');
    $('#p-bd-s').textContent = got + ' of ' + MILES.length;
  }

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#s-voice'), S.voice); UI.sw($('#s-bells'), S.bells); UI.sw($('#s-buzz'), S.buzz);
    if (!voices()) { $('#s-voice-sub').textContent = 'This phone can’t read aloud here, so the words show on screen'; }
    $$('#s-rate [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.rate); b.onclick = function () { S.rate = +b.getAttribute('data-v'); save(); renderSet(); if (S.voice && voices()) speak('This is how I’ll sound.', function () { }); }; });
    $$('#s-goal [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.goal); b.onclick = function () { S.goal = +b.getAttribute('data-v'); save(); renderSet(); }; });
    $('#s-aim').innerHTML = AIMS.map(function (a) { return '<button type="button" class="ui-chip' + (S.aim === a[0] ? ' on' : '') + '" data-aim="' + a[0] + '" aria-pressed="' + (S.aim === a[0]) + '">' + esc(a[1]) + '</button>'; }).join('');
    $$('#s-aim [data-aim]').forEach(function (b) { b.onclick = function () { S.aim = b.getAttribute('data-aim'); save(); renderSet(); renderHome(); }; });
  }
  $('#s-voice').onclick = function () { S.voice = !S.voice; save(); renderSet(); };
  $('#s-bells').onclick = function () { S.bells = !S.bells; save(); renderSet(); if (S.bells) bell(true); };
  $('#s-buzz').onclick = function () { S.buzz = !S.buzz; save(); renderSet(); };
  $('#s-copy').onclick = function () { var rows = ['Date,Time,Session,Minutes,Felt after'].concat(S.list.slice().sort(function (a, b) { return a.t - b.t; }).map(function (x) { var d = new Date(x.t); return ymd(d) + ',' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ',"' + x.title.replace(/"/g, '""') + '",' + Math.round(x.secs / 60) + ',' + (x.mood || ''); })); try { navigator.clipboard.writeText(rows.join('\\n')).then(function () { UI.toast('Copied ' + S.list.length + ' sessions'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); } };
  $('#s-wipe').onclick = function () { var was = JSON.parse(JSON.stringify({ list: S.list, course: S.course, fav: S.fav })); S.list = []; S.course = {}; S.fav = []; save(); renderAll(); UI.toast('Everything deleted', { undo: function () { S.list = was.list; S.course = was.course; S.fav = was.fav; save(); renderAll(); } }); };

  /* ---------- moving around ---------- */
  function renderAll() { var t = UI.top(); if (t === 'explore') renderExplore(); else if (t === 'prog') renderProg(); else if (t === 'set') renderSet(); renderHome(); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'explore') renderExplore(); else if (to === 'prog') renderProg(); else renderHome(); UI.show(to); }; });
  document.addEventListener('visibilitychange', function () { if (document.hidden && P && !P.paused && P.kind !== 'timer') { /* keep going: the voice carries on where the phone allows */ } });
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};