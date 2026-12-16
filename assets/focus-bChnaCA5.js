var e=`<!doctype html>
<!-- NAME: Focus
IDEA: Put your phone down and grow a plant while you focus; leave early and it wilts. Your garden shows the time you've put in.
SHORT: Grow a garden as you focus
PALETTE: #eef6ee, #2f8f5b, #ffffff, #13201a, #f2a93b
MODEL: Forest, Flora, Study Bunny, Focus Keeper -->
<html lang="en" data-seed="#2f8f5b" data-mood="light" data-corners="round" data-density="airy" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#eef6ee">
<title>Focus</title>
<script type="application/json" id="ui-features">
[
{
"id": "pomo",
"label": "Pomodoro",
"say": "Focus and breaks in rounds, set the way you like",
"icon": "repeat",
"hide": "#mode [data-v=pomo], #pomo"
},
{
"id": "tags",
"label": "Tags",
"say": "Say what each session was for, in its own colour",
"icon": "tag",
"hide": "#tagbtn"
},
{
"id": "deep",
"label": "Deep focus",
"say": "Your plant wilts if you leave the app",
"icon": "leaf",
"hide": "#deep-wrap"
},
{
"id": "garden",
"label": "Your garden",
"say": "Every plant you grew, with charts and plants to unlock",
"icon": "chart",
"hide": "[aria-label='Your garden']"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(19, 32, 26, .04), 0 10px 26px rgba(19, 32, 26, .07); }
.fo-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.fo-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.fo-top .ui-largetitle { margin: 0; }
.fo-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-rb { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.fo-rb:active { transform: scale(.9); transition-duration: 60ms; }
.fo-rb svg.ui-i { width: 22px; height: 22px; }

/* the timer: the plant large in its ring, the time under it */
.fo-stage { display: flex; flex-direction: column; align-items: center; padding: 6px var(--side) 0; }
.fo-tag { display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px 0 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); font: 600 15px/1 var(--ui-font); color: var(--ink); margin-top: 12px; }
.fo-tag i { width: 10px; height: 10px; border-radius: 50%; }
.fo-tag svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.fo-dial { position: relative; width: min(270px, 70vw, 33vh); aspect-ratio: 1; margin-top: 12px; }
:root[data-dark] .fo-dial .pl, :root[data-dark] .fo-done .art { background: radial-gradient(circle at 50% 35%, #2c3f33 0%, #18241d 72%); }
@media (max-height: 700px) { .fo-dial { width: min(220px, 60vw, 28vh); } .fo-top p { display: none; } .fo-time { font-size: 52px; margin-top: 10px; } .fo-sub { font-size: 15px; margin-top: 4px; } .fo-lens { margin-top: 10px; } .fo-go { margin-top: 12px; } .fo-go .ui-btn { height: 52px; } .fo-modes { padding-top: 10px; } .fo-tag { margin-top: 8px; } }
.fo-dial > svg.ring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.fo-dial > svg.ring circle { fill: none; stroke-width: 7; }
.fo-dial > svg.ring .t { stroke: color-mix(in srgb, var(--accent) 14%, transparent); }
.fo-dial > svg.ring .b { stroke: var(--accent); stroke-linecap: round; transition: stroke-dashoffset 900ms linear; }
.fo-dial .pl { position: absolute; inset: 9%; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 35%, #fff 0%, #e3f1e4 70%); }
.fo-dial .pl svg { width: 100%; height: 100%; display: block; }
.fo-time { margin-top: 14px; font: 800 60px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.fo-sub { margin-top: 6px; font: 500 16px/22px var(--ui-font); color: var(--ink2); text-align: center; min-height: 22px; }
.fo-lens { display: flex; gap: 6px; justify-content: center; margin-top: 14px; }
.fo-lens button { height: 36px; min-width: 44px; padding: 0 10px; flex: none; border-radius: 18px; background: var(--fill); font: 600 15px/1 var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; }
.fo-lens button.on { background: var(--ink); color: var(--bg); }
.fo-go { margin: 16px auto 0; width: min(320px, 100%); }
.fo-go .ui-btn { height: 56px; font-size: 18px; }
.fo-modes { padding: 14px var(--side) 0; }
.fo-deep { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 14px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-pomo { display: flex; gap: 8px; justify-content: center; margin-top: 12px; }
.fo-pomo i { width: 10px; height: 10px; border-radius: 50%; background: var(--fill2); }
.fo-pomo i.on { background: var(--accent); }
.fo-pomo i.now { box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 30%, transparent); background: var(--accent); }
:root:not([data-dark]) .fo-wilt .pl { background: radial-gradient(circle at 50% 35%, #fff 0%, #efe7dc 70%); }

/* the garden */
.fo-seg { padding: 14px var(--side) 0; }
.fo-head { padding: 18px var(--side) 0; display: flex; align-items: baseline; justify-content: space-between; }
.fo-head b { font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.fo-head span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-garden { margin: 16px var(--side) 0; border-radius: 26px; overflow: hidden; position: relative; background: linear-gradient(#cfe9f6, #e6f4e2 62%); min-height: 200px; }
.fo-garden .lawn { position: absolute; left: 0; right: 0; bottom: 0; height: 46%; background: linear-gradient(#8fcf7a, #6db45c); border-radius: 50% 50% 0 0 / 22% 22% 0 0; }
.fo-garden .plots { position: relative; display: grid; grid-template-columns: repeat(var(--cols, 6), 1fr); gap: 0 4px; padding: 70px 12px 14px; align-items: end; }
.fo-garden .plots.few { padding-top: 96px; }
.fo-garden .plots span { aspect-ratio: 1 / 1.15; display: block; }
.fo-garden .plots svg { width: 100%; height: 100%; display: block; }
.fo-garden .none { position: relative; padding: 54px 24px 70px; text-align: center; font: 600 16px/22px var(--ui-font); color: #2d5a3a; }
.fo-garden .more { position: relative; text-align: center; padding: 0 0 14px; font: 600 14px/18px var(--ui-font); color: #2d5a3a; }
.fo-sec { margin-top: 34px; }
.fo-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.fo-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.fo-sh span, .fo-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-sh button { color: var(--accent); font-weight: 600; }
.fo-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 12px; padding: 0 var(--side); }
.fo-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fo-fig span { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fo-panel { margin: 0 var(--side); padding: 14px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.fo-tags { display: grid; gap: 12px; padding: 0 var(--side); }
.fo-tags > div { display: grid; grid-template-columns: 12px 1fr auto; align-items: center; gap: 10px; font: 500 16px/21px var(--ui-font); }
.fo-tags > div i { width: 12px; height: 12px; border-radius: 50%; }
.fo-tags > div b { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.fo-tagbar { display: flex; height: 12px; border-radius: 6px; overflow: hidden; margin: 0 var(--side) 16px; background: var(--fill); }
.fo-tagbar i { display: block; height: 100%; }
.fo-note { padding: 0 var(--side); margin: 0; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.fo-plants { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); }
.fo-plant { border-radius: 20px; background: var(--surface); box-shadow: var(--lift); padding: 8px 8px 12px; text-align: center; }
.fo-plant svg { width: 100%; height: auto; display: block; }
.fo-plant b { display: block; font: 700 14px/18px var(--ui-font); margin-top: 2px; }
.fo-plant small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.fo-plant.lock svg { filter: grayscale(1) brightness(1.08); opacity: .45; }
.fo-plant.on { box-shadow: 0 0 0 2.5px var(--accent), var(--lift); }

/* the end of a session */
.fo-rbs { display: flex; gap: 10px; flex: none; }
.fo-done { text-align: center; padding: 4px var(--side) 0; }
.fo-done .art { width: 200px; height: 200px; margin: 0 auto; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 35%, #fff 0%, #e3f1e4 70%); }
.fo-done h1 { font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; margin: 16px 0 4px; }
.fo-done p { margin: 0; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.fo-done .acts { display: grid; gap: 10px; margin-top: 22px; }
.fo-tagpick { display: grid; gap: 8px; padding: 0 var(--side); }
.fo-tagpick button { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 16px; background: var(--surface); box-shadow: var(--lift); font: 600 16px/20px var(--ui-font); color: var(--ink); border: 2px solid transparent; text-align: left; }
.fo-tagpick button.on { border-color: var(--accent); }
.fo-tagpick button i { width: 14px; height: 14px; border-radius: 50%; flex: none; }
.fo-colors { display: flex; gap: 12px; padding: 0 var(--side); flex-wrap: wrap; }
.fo-colors button { width: 32px; height: 32px; border-radius: 50%; }
.fo-colors button.on { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Focus -->
  <section class="ui-screen" id="home">
    <div class="ui-scroll">
      <div class="fo-in">
        <div class="fo-top"><div><h1 class="ui-largetitle" id="home-title">Focus</h1><p id="home-sub"></p></div><div class="fo-rbs"><button class="fo-rb" type="button" data-garden aria-label="Your garden"></button><button class="fo-rb" type="button" data-settings aria-label="Settings"></button></div></div>
        <div class="fo-modes"><div class="ui-seg" id="mode"><button type="button" data-v="timer">Timer</button><button type="button" data-v="pomo">Pomodoro</button><button type="button" data-v="watch">Stopwatch</button></div></div>
        <div class="fo-stage">
          <button class="fo-tag" type="button" id="tagbtn"><i id="tag-dot"></i><span id="tag-name"></span><span data-ti="down"></span></button>
          <div class="fo-dial" id="dial"><svg class="ring" viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="46"/><circle class="b" id="ringb" cx="50" cy="50" r="46" stroke-dasharray="289.03" stroke-dashoffset="289.03"/></svg><div class="pl" id="plant"></div></div>
          <div class="fo-time" id="time" data-roll>25:00</div>
          <div class="fo-sub" id="sub"></div>
          <div class="fo-pomo" id="pomo" hidden></div>
          <div class="fo-lens" id="lens"></div>
          <div class="fo-go"><button class="ui-btn block" type="button" id="go">Start</button></div>
          <label class="fo-deep" id="deep-wrap"><span>Wilts if you leave the app</span><button class="ui-switch" type="button" role="switch" id="deep" aria-checked="true"></button></label>
        </div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

  <!-- Garden -->
  <section class="ui-screen" id="gdn" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Garden</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="fo-in">
        <div class="fo-top" style="padding-top:4px"><div><h1 class="ui-largetitle">Garden</h1><p id="g-sub"></p></div></div>
        <div class="fo-seg"><div class="ui-seg" id="g-per"><button type="button" data-v="day">Day</button><button type="button" data-v="week">Week</button><button type="button" data-v="month">Month</button><button type="button" data-v="year">Year</button></div></div>
        <div class="fo-head"><b id="g-total">0m</b><span id="g-range"></span></div>
        <div class="fo-garden" id="g-garden"></div>
        <div class="fo-sec"><div class="fo-figs" id="g-figs"></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2 id="g-bars-t">Each day</h2><span id="g-bars-s"></span></div><div class="fo-panel"><div id="g-bars"></div></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2>What you focused on</h2></div><div class="fo-tagbar" id="g-tagbar"></div><div class="fo-tags" id="g-tags"></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2>Your best hours</h2><span id="g-hours-s"></span></div><div class="fo-panel"><div id="g-hours"></div></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2>Plants</h2><span id="g-pl-s"></span></div><div class="fo-plants" id="g-plants"></div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your garden grows on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="fo-in">
        <div class="fo-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Pomodoro</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Focus</span></span><div class="ui-stepper"><button type="button" data-st="pf:-5" aria-label="Shorter">−</button><b id="st-pf"></b><button type="button" data-st="pf:5" aria-label="Longer">+</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Short break</span></span><div class="ui-stepper"><button type="button" data-st="pb:-1" aria-label="Shorter">−</button><b id="st-pb"></b><button type="button" data-st="pb:1" aria-label="Longer">+</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Long break</span></span><div class="ui-stepper"><button type="button" data-st="pl:-5" aria-label="Shorter">−</button><b id="st-pl"></b><button type="button" data-st="pl:5" aria-label="Longer">+</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Rounds before a long break</span></span><div class="ui-stepper"><button type="button" data-st="pn:-1" aria-label="Fewer">−</button><b id="st-pn"></b><button type="button" data-st="pn:1" aria-label="More">+</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">While you focus</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound at the end</span></span><button class="ui-switch" type="button" role="switch" id="st-sound"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Start breaks by themselves</span></span><button class="ui-switch" type="button" role="switch" id="st-auto"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Daily goal</span></span><div class="ui-stepper"><button type="button" data-st="goal:-30" aria-label="Less">−</button><b id="st-goal"></b><button type="button" data-st="goal:30" aria-label="More">+</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Tags</h3></div><div class="ui-list" id="st-tags"></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my sessions</span></span></button>
          <button class="ui-row" type="button" id="st-wipe" data-confirm="Every focus session and the plants they grew. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>
</div>

<!-- pick what this session is for -->
<div class="ui-sheet" id="tags" hidden role="dialog" aria-label="What are you focusing on?">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Focusing on</h2><button class="ui-navbtn strong" type="button" id="t-done">Done</button></div>
  <div class="ui-sheet-body"><div class="fo-tagpick" id="t-list" style="margin-top:6px"></div><div class="ui-pad" style="margin-top:12px"><button class="ui-btn gray block" type="button" id="t-new">New tag</button></div><div style="height:20px"></div></div>
</div>

<!-- a tag -->
<div class="ui-sheet" id="tag" hidden role="dialog" aria-label="Tag">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="g2-cancel">Cancel</button><h2 id="g2-title">New tag</h2><button class="ui-navbtn strong" type="button" id="g2-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><input class="ui-input" id="g2-name" type="text" maxlength="20" placeholder="Maths revision" autocomplete="off"></div>
    <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">Colour</h3></div><div class="fo-colors" id="g2-colors"></div></div>
    <div class="ui-pad" style="margin-top:22px" id="g2-del-wrap"><button class="ui-btn danger block" type="button" id="g2-del">Delete tag</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- your own length -->
<div class="ui-sheet" id="len" hidden role="dialog" aria-label="How long?">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="n-cancel">Cancel</button><h2>How long?</h2><button class="ui-navbtn strong" type="button" id="n-save">Set</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" style="margin-top:8px"><input class="ui-input" id="n-min" type="number" inputmode="numeric" min="1" max="240" placeholder="Minutes, 1 to 240"></div><div style="height:20px"></div></div>
</div>

<!-- the end of a session -->
<div class="ui-sheet full" id="done" hidden role="dialog" aria-label="Session over">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2></h2><button class="ui-navbtn strong" type="button" id="d-close">Done</button></div>
  <div class="ui-sheet-body">
    <div class="fo-done">
      <div class="art" id="d-art"></div>
      <h1 id="d-title"></h1>
      <p id="d-text"></p>
      <div class="acts" id="d-acts"></div>
    </div>
    <div style="height:24px"></div>
  </div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'focus:v1', DAY = 864e5, MIN = 6e4;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var hm = function (m) { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : m + 'm'; };
  var mmss = function (ms) { var s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); };
  var COLORS = ['#2f8f5b', '#3b7bf0', '#8a63f2', '#e5508a', '#f27a2b', '#d99a00', '#0fa3b5', '#7a6a5a'];
  // Plants, unlocked by total hours of focus: [id, name, hours to unlock, leaf, flower or fruit]
  var PLANTS = [['sprout', 'Sprout', 0, '#4caf6a', ''], ['fern', 'Fern', 2, '#3f9a5c', ''], ['tulip', 'Tulip', 5, '#4caf6a', '#e5508a'], ['cactus', 'Cactus', 10, '#4f9e6a', '#f6c445'],
    ['sunflower', 'Sunflower', 20, '#4caf6a', '#f2b632'], ['bonsai', 'Bonsai', 40, '#3c8c55', ''], ['blossom', 'Cherry tree', 70, '#5aa86a', '#f4a6c0'], ['lemon', 'Lemon tree', 100, '#4caf6a', '#f2d33b']];

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.sessions);
  if (fresh) S = { sessions: [], tags: [{ id: 'study', name: 'Study', color: '#2f8f5b' }, { id: 'work', name: 'Work', color: '#3b7bf0' }, { id: 'read', name: 'Reading', color: '#8a63f2' }, { id: 'other', name: 'Other', color: '#7a6a5a' }],
    tag: 'study', plant: 'sprout', mode: 'timer', len: 25, deep: true, pf: 25, pb: 5, pl: 15, pn: 4, sound: true, auto: false, goal: 120, run: null };
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = new Date(), pick = [25, 50, 25, 45, 90, 25, 30, 60];
    for (var d = 20; d >= 0; d--) {
      var n = d === 0 ? 2 : (d * 7 % 4) + 1;
      for (var i = 0; i < n; i++) {
        var st = new Date(now); st.setDate(now.getDate() - d); st.setHours(d === 0 ? 9 + i * 2 : [9, 11, 14, 16, 19][(d + i) % 5], (i * 17) % 60, 0, 0);
        if (st > now) continue; var m = pick[(d + i * 3) % pick.length], tg = ['study', 'study', 'work', 'read'][(d + i) % 4];
        S.sessions.push({ id: uid(), t: st.getTime(), mins: m, tag: tg, plant: PLANTS[(d + i) % 6][0], ok: !(d === 5 && i === 1) });
      }
    }
  }
  var tagOf = function (id) { return S.tags.filter(function (t) { return t.id === id; })[0] || S.tags[S.tags.length - 1] || { id: 'other', name: 'Other', color: '#7a6a5a' }; };
  var totalH = function () { return S.sessions.filter(function (s) { return s.ok; }).reduce(function (a, s) { return a + s.mins; }, 0) / 60; };
  var unlocked = function (p) { return totalH() >= p[2]; };
  var plantOf = function (id) { return PLANTS.filter(function (p) { return p[0] === id; })[0] || PLANTS[0]; };

  /* ---------- the plants, drawn for this app ---------- */
  // stage 0..4 (seed to grown), dead: wilted brown. viewBox 200x200, the pot at the bottom.
  function plant(id, stage, dead, alive) {
    var p = plantOf(id), leaf = dead ? '#b39a6b' : p[3], dark = dead ? '#8a7350' : shade(p[3], -.22), fl = dead ? '#9c8461' : p[4];
    var s = Math.max(0, Math.min(4, stage)), g = '';
    var pot = '<path d="M62 150h76l-8 38a6 6 0 0 1-6 5H76a6 6 0 0 1-6-5z" fill="#c9774a"/><path d="M58 142h84a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H58a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z" fill="#dd8a5a"/><path d="M70 158h60l-1 5H71z" fill="#b5653c" opacity=".6"/><ellipse cx="100" cy="144" rx="38" ry="5" fill="#6b4a33"/>';
    var droop = dead ? ' transform="rotate(14 100 142)"' : '';
    if (s === 0) g = '<ellipse cx="100" cy="140" rx="9" ry="6" fill="#8a5a3a"/><path d="M100 136c2-8 9-11 14-9-3 6-8 9-14 9z" fill="' + leaf + '"/>';
    else if (id === 'cactus') {
      var h = [0, 22, 44, 62, 78][s];
      g = '<rect x="88" y="' + (142 - h) + '" width="24" height="' + h + '" rx="12" fill="' + leaf + '"/><path d="M100 ' + (146 - h) + 'v' + (h - 6) + '" stroke="' + dark + '" stroke-width="2" opacity=".5"/>' +
        (s >= 3 ? '<path d="M88 112h-10a8 8 0 0 1-8-8v-14a6 6 0 0 1 12 0v10h6z" fill="' + leaf + '"/>' : '') + (s >= 4 ? '<path d="M112 100h8a6 6 0 0 0 6-6V82a6 6 0 0 0-12 0v8h-2z" fill="' + leaf + '"/><circle cx="100" cy="' + (64 + 4) + '" r="7" fill="' + fl + '"/><circle cx="100" cy="68" r="3" fill="#fff6c9"/>' : '') +
        '<g stroke="#e8f5d8" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M92 126l-4-2M108 118l4-2M92 104l-4-2M108 92l4-2"/></g>';
    } else if (id === 'sunflower' || id === 'tulip') {
      var top = [0, 120, 96, 74, 56][s];
      g = '<path d="M100 142C100 120 101 ' + (top + 20) + ' 100 ' + top + '" stroke="' + leaf + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M100 128c-14-2-24-10-26-20 12 0 22 8 26 20z" fill="' + leaf + '"/>' + (s >= 2 ? '<path d="M100 116c14-2 22-10 24-20-12 0-20 8-24 20z" fill="' + dark + '"/>' : '');
      if (s >= 3 && id === 'tulip') g += '<path d="M86 ' + top + 'c0-14 6-22 14-24 8 2 14 10 14 24-4 6-10 8-14 8s-10-2-14-8z" fill="' + fl + '"/><path d="M100 ' + (top - 24) + 'c-4 8-4 18 0 26 4-8 4-18 0-26z" fill="' + shade(fl, -.15) + '"/>';
      if (s >= 3 && id === 'sunflower') { var cy = top - 6, pet = ''; for (var a = 0; a < 12; a++) pet += '<ellipse cx="100" cy="' + (cy - 15) + '" rx="5" ry="11" fill="' + fl + '" transform="rotate(' + a * 30 + ' 100 ' + cy + ')"/>'; g += pet + '<circle cx="100" cy="' + cy + '" r="10" fill="#7a4a24"/><circle cx="100" cy="' + cy + '" r="10" fill="none" stroke="#5c3518" stroke-dasharray="1.5 2"/>'; }
      if (s === 2) g += '<circle cx="100" cy="' + (top - 4) + '" r="6" fill="' + leaf + '"/>';
    } else if (id === 'sprout') {
      var sh = [0, 22, 34, 46, 56][s], lw = [0, 10, 14, 18, 22][s];
      g = '<path d="M100 142C100 ' + (142 - sh * .5) + ' 99 ' + (142 - sh * .8) + ' 100 ' + (142 - sh) + '" stroke="' + dark + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M100 ' + (142 - sh) + 'c-6-' + lw * .9 + '-' + lw * 1.6 + '-' + lw * 1.2 + '-' + lw * 2.2 + '-' + lw * .6 + ' ' + lw * .5 + ' ' + lw * .9 + ' ' + lw * 1.4 + ' ' + lw * 1.1 + ' ' + lw * 2.2 + ' ' + lw * .6 + 'z" fill="' + leaf + '"/>' +
        '<path d="M100 ' + (142 - sh) + 'c6-' + lw * .9 + ' ' + lw * 1.6 + '-' + lw * 1.2 + ' ' + lw * 2.2 + '-' + lw * .6 + '-' + lw * .5 + ' ' + lw * .9 + '-' + lw * 1.4 + ' ' + lw * 1.1 + '-' + lw * 2.2 + ' ' + lw * .6 + 'z" fill="' + shade(leaf, .12) + '"/>' +
        (s >= 3 ? '<path d="M100 ' + (142 - sh * .45) + 'c-5-6-14-7-18-3 4 5 12 6 18 3z" fill="' + leaf + '"/>' : '') + (s >= 4 ? '<path d="M100 ' + (142 - sh * .62) + 'c5-6 14-7 18-3-4 5-12 6-18 3z" fill="' + shade(leaf, .12) + '"/>' : '');
    } else if (id === 'fern') {
      var n = [0, 2, 3, 5, 7][s], ln = [0, 26, 40, 54, 66][s];
      for (var i = 0; i < n; i++) { var ang = -70 + i * (140 / Math.max(1, n - 1)); g += '<g transform="rotate(' + ang + ' 100 142)"><path d="M100 142c-6-' + (ln * .4) + '-6-' + (ln * .8) + ' 0-' + ln + ' 6 ' + (ln * .2) + ' 6 ' + (ln * .6) + ' 0 ' + ln + 'z" fill="' + (i % 2 ? dark : leaf) + '"/>' + (id === 'fern' ? '<path d="M100 142v-' + (ln - 4) + '" stroke="' + dark + '" stroke-width="1.2" opacity=".6"/>' : '') + '</g>'; }
    } else { // trees: bonsai, blossom, lemon
      var th = [0, 20, 34, 46, 54][s], cw = [0, 18, 30, 44, 56][s];
      g = '<path d="M97 142c1-' + th * .5 + ' -4-' + th * .7 + ' 0-' + th + 'h6c' + (id === 'bonsai' ? '8 ' + th * .4 + ' -2 ' + th * .6 + ' -3 ' + th : '-2 ' + th * .5 + ' 1 ' + th * .8 + ' 0 ' + th) + 'z" fill="' + (dead ? '#7d6448' : '#8a5a3a') + '"/>';
      var cyT = 142 - th - cw * .55;
      var cx0 = id === 'bonsai' ? 94 : 100, blobs = id === 'bonsai' ? [[-.55, .1, .5], [.1, -.15, .55], [.6, .18, .42]] : [[-.5, .15, .52], [.45, .15, .52], [0, -.25, .6], [-.2, .35, .45], [.25, .35, .45]];
      blobs.forEach(function (b2, j) { g += '<circle cx="' + (cx0 + b2[0] * cw) + '" cy="' + (cyT + b2[1] * cw) + '" r="' + b2[2] * cw + '" fill="' + (j % 2 ? dark : leaf) + '"/>'; });
      blobs.forEach(function (b2) { g += '<circle cx="' + (cx0 + b2[0] * cw - b2[2] * cw * .25) + '" cy="' + (cyT + b2[1] * cw - b2[2] * cw * .3) + '" r="' + b2[2] * cw * .45 + '" fill="' + shade(leaf, .18) + '" opacity=".7"/>'; });
      if (s >= 3 && fl) { var dots = [[-.5, -.1], [.3, -.35], [.55, .15], [-.15, .3], [-.6, .35], [.1, -.05], [.4, .45]]; dots.forEach(function (d) { g += '<circle cx="' + (100 + d[0] * cw) + '" cy="' + (cyT + d[1] * cw * .7) + '" r="' + (id === 'lemon' ? 4.5 : 3.6) + '" fill="' + fl + '"/>'; }); }
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="194" rx="46" ry="5" fill="#000" opacity=".08"/>' + '<g' + droop + '>' + (alive && !dead ? '<g class="ui-sway">' + g + '</g>' : g) + '</g>' + pot + '</svg>';
  }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; var f = function (c) { return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k); }; return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }

  /* ---------- the timer ---------- */
  var tick = 0, C = 289.03;
  var R = function () { return S.run; }; // {mode, phase: 'focus'|'break'|'long', start, end (timer), paused, round, mins, tag, plant}
  function lensFor() { return S.mode === 'pomo' ? [] : [15, 25, 45, 60, 90]; }
  function renderHome() {
    var r = R(), tg = tagOf(r ? r.tag : S.tag), now = new Date();
    $('#home-sub').textContent = todayLine();
    $$('#mode [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.mode); b.disabled = !!r; b.style.opacity = r && b.getAttribute('data-v') !== S.mode ? .4 : ''; });
    $('#tag-dot').style.background = tg.color; $('#tag-name').textContent = tg.name; $('#tagbtn').disabled = !!r && r.phase === 'focus';
    $('#lens').hidden = !!r || S.mode !== 'timer';
    $('#lens').innerHTML = lensFor().map(function (m) { return '<button type="button" data-len="' + m + '" class="' + (S.len === m ? 'on' : '') + '">' + m + '</button>'; }).join('') + '<button type="button" data-len="own" class="' + (lensFor().indexOf(S.len) < 0 ? 'on' : '') + '">' + (lensFor().indexOf(S.len) < 0 ? S.len + ' min' : 'Other') + '</button>';
    $$('#lens [data-len]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-len'); if (v === 'own') { $('#n-min').value = ''; UI.sheet('len'); setTimeout(function () { $('#n-min').focus(); }, 360); return; } S.len = +v; save(); renderHome(); }; });
    $('#deep-wrap').hidden = !!r && r.phase !== 'focus'; $('#deep').setAttribute('aria-checked', S.deep ? 'true' : 'false');
    var pomo = $('#pomo'); pomo.hidden = S.mode !== 'pomo';
    if (S.mode === 'pomo') { var round = r ? r.round : 0; pomo.innerHTML = Array.apply(null, Array(S.pn)).map(function (_, i) { return '<i class="' + (i < round ? 'on' : i === round && r ? 'now' : '') + '"></i>'; }).join(''); }
    var go = $('#go');
    if (!r) go.textContent = S.mode === 'watch' ? 'Start' : 'Start ' + (S.mode === 'pomo' ? S.pf : S.len) + ' minutes';
    else if (r.phase === 'focus') go.textContent = S.mode === 'watch' ? 'Finish' : 'Give up';
    else go.textContent = 'Skip break';
    go.className = 'ui-btn block' + (r && r.phase === 'focus' && S.mode !== 'watch' ? ' gray' : '');
    paint();
  }
  function todayLine() {
    var k = ymd(), m = S.sessions.filter(function (s) { return s.ok && ymd(new Date(s.t)) === k; }).reduce(function (a, s) { return a + s.mins; }, 0);
    return m ? hm(m) + ' today' + (S.goal ? ' of ' + hm(S.goal) : '') : 'Nothing yet today';
  }
  function paint() {
    var r = R(), now = Date.now(), frac = 0, txt, sub = '', id = r ? r.plant : S.plant, stage = 0, dead = false;
    if (!r) { txt = S.mode === 'watch' ? '0:00' : mmss((S.mode === 'pomo' ? S.pf : S.len) * MIN); sub = S.mode === 'watch' ? 'Counts up until you finish' : S.mode === 'pomo' ? S.pn + ' rounds of ' + S.pf + ', with breaks' : 'Tap the plant to choose another'; }
    else {
      var el = (r.paused || now) - r.start;
      if (r.phase !== 'focus') { var left = r.end - (r.paused || now); txt = mmss(left); frac = 1 - left / (r.end - r.start); sub = r.phase === 'long' ? 'Long break. Stretch, drink some water.' : 'Short break. Look away from the screen.'; stage = 4; }
      else if (S.mode === 'watch') { txt = mmss(el); frac = Math.min(1, el / (60 * MIN)); stage = Math.min(4, Math.floor(el / (10 * MIN)) + 1); sub = 'Growing. Finish whenever you like.'; }
      else { var left2 = r.end - now; txt = mmss(left2); frac = 1 - left2 / (r.end - r.start); stage = Math.min(4, Math.floor(frac * 4) + 1); sub = S.mode === 'pomo' ? 'Round ' + (r.round + 1) + ' of ' + S.pn : 'Stay with it. Your ' + plantOf(id)[1].toLowerCase() + ' is growing.'; }
    }
    $('#time').textContent = txt; $('#sub').textContent = sub;
    $('#ringb').style.strokeDashoffset = (C * (1 - Math.max(0, Math.min(1, frac)))).toFixed(2);
    var key = id + stage + dead; if ($('#plant')._k !== key) { $('#plant').innerHTML = plant(id, r ? stage : 4, dead, true); $('#plant')._k = key; }
    if (r && S.mode !== 'watch' && !r.paused && now >= r.end) finishPhase();
  }
  function startTick() { clearInterval(tick); tick = setInterval(function () { if (R()) paint(); }, 1000); }
  $('#go').onclick = function () {
    var r = R();
    if (!r) {
      var mins = S.mode === 'pomo' ? S.pf : S.len, now = Date.now();
      S.run = { phase: 'focus', start: now, end: S.mode === 'watch' ? 0 : now + mins * MIN, round: 0, mins: mins, tag: S.tag, plant: S.plant };
      save(); renderHome(); startTick(); unlockAudio(); return;
    }
    if (r.phase === 'focus') {
      if (S.mode === 'watch') { var m = Math.floor((Date.now() - r.start) / MIN); finishSession(r, m >= 1, Math.max(1, m), m < 1 ? 'Under a minute isn\\'t saved' : ''); return; }
      giveUp(); return;
    }
    nextFocus(r); // skip the break
  };
  function giveUp() {
    var r = R(), m = Math.max(1, Math.floor((Date.now() - r.start) / MIN));
    finishSession(r, false, m, 'You stopped after ' + hm(m) + '.');
  }
  function finishPhase() {
    var r = R();
    if (r.phase === 'focus') {
      chime();
      var s = record(r, true, r.mins);
      if (S.mode === 'pomo') {
        var long = (r.round + 1) % S.pn === 0, b = long ? S.pl : S.pb;
        S.run = { phase: long ? 'long' : 'break', start: Date.now(), end: Date.now() + b * MIN, round: r.round + 1, mins: r.mins, tag: r.tag, plant: r.plant, last: s.id };
        save(); renderHome(); showDone(s, true); if (!S.auto) { S.run.paused = Date.now(); save(); paint(); }
        return;
      }
      S.run = null; save(); clearInterval(tick); renderHome(); showDone(s, false);
    } else { chime(); nextFocus(r); }
  }
  function nextFocus(r) {
    var round = r.round % S.pn === 0 && r.phase === 'long' ? 0 : r.round;
    S.run = { phase: 'focus', start: Date.now(), end: Date.now() + S.pf * MIN, round: round, mins: S.pf, tag: r.tag, plant: r.plant };
    save(); UI.close('done'); renderHome(); startTick();
  }
  function record(r, ok, mins) { var s = { id: uid(), t: r.start, mins: mins, plan: r.mins, tag: r.tag, plant: r.plant, ok: ok }; S.sessions.push(s); return s; }
  function finishSession(r, ok, mins, why) {
    var s = record(r, ok, mins); S.run = null; save(); clearInterval(tick); renderHome();
    showDone(s, false, why);
  }
  function showDone(s, pomo, why) {
    var p = plantOf(s.plant), ok = s.ok;
    $('#d-art').innerHTML = plant(s.plant, ok ? 4 : 2, !ok);
    $('#d-title').textContent = ok ? 'You grew a ' + p[1].toLowerCase() + '.' : 'Your ' + p[1].toLowerCase() + ' wilted.';
    var next = PLANTS.filter(function (x) { return !unlocked(x); })[0];
    $('#d-text').textContent = ok ? hm(s.mins) + ' of ' + tagOf(s.tag).name.toLowerCase() + '. ' + todayLine() + '.' + (next ? ' ' + hm(Math.ceil((next[2] - totalH()) * 60)) + ' more grows a ' + next[1].toLowerCase() + '.' : '') : (why || '') + ' It happens: the next one counts.';
    var acts = '';
    if (pomo && R()) acts = '<button class="ui-btn block" type="button" id="d-break">' + (R().paused ? 'Start ' + (R().phase === 'long' ? 'long ' : '') + 'break' : 'Break running') + '</button><button class="ui-btn gray block" type="button" id="d-skip">Skip the break</button>';
    else acts = '<button class="ui-btn block" type="button" id="d-again">Again: ' + hm(s.plan || s.mins) + '</button>' + (ok ? '' : '');
    acts += '<button class="ui-btn plain block" type="button" id="d-tag">Not ' + tagOf(s.tag).name.toLowerCase() + '? Change tag</button>';
    $('#d-acts').innerHTML = acts;
    var b = $('#d-break'); if (b) b.onclick = function () { var r = R(); if (r && r.paused) { var gap = Date.now() - r.paused; r.start += gap; r.end += gap; r.paused = 0; save(); } UI.close('done'); renderHome(); startTick(); };
    var k = $('#d-skip'); if (k) k.onclick = function () { nextFocus(R()); };
    var a = $('#d-again'); if (a) a.onclick = function () { UI.close('done'); if (S.mode === 'timer') S.len = s.plan || s.mins; save(); setTimeout(function () { $('#go').click(); }, 360); };
    $('#d-tag').onclick = function () { tagFor = s; openTags(); };
    UI.sheet('done');
  }
  $('#d-close').onclick = function () { UI.close('done'); renderHome(); };

  // leaving the app while the plant grows: it wilts after 10 seconds away, if they asked for that
  var away = 0;
  document.addEventListener('visibilitychange', function () {
    var r = R(); if (!r) return;
    if (document.hidden) { away = Date.now(); return; }
    var gone = away ? Date.now() - away : 0; away = 0;
    if (r.phase === 'focus' && S.deep && S.mode !== 'watch' && gone > 10000 && Date.now() < r.end) { finishSession(r, false, Math.max(1, Math.floor((Date.now() - r.start) / MIN)), 'You left the app.'); return; }
    paint();
  });
  $('#deep').onclick = function () { S.deep = !S.deep; save(); renderHome(); UI.toast(S.deep ? 'Leaving the app will wilt your plant.' : 'Your plant keeps growing if you leave.'); };
  $$('#mode [data-v]').forEach(function (b) { b.onclick = function () { if (R()) return; S.mode = b.getAttribute('data-v'); save(); renderHome(); }; });
  $('#plant').onclick = function () { if (R()) return; renderPlants(); UI.push('gdn'); renderGarden(); setTimeout(function () { var el = $('#g-plants'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 420); };
  $('#n-cancel').onclick = function () { UI.close('len'); };
  $('#n-save').onclick = function () { var v = parseInt($('#n-min').value, 10); if (!(v >= 1 && v <= 240)) { UI.toast('Pick 1 to 240 minutes.'); return; } S.len = v; save(); UI.close('len'); renderHome(); };

  // a soft two-note chime, made by the phone
  var actx = null;
  function unlockAudio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } }
  function chime() { if (!S.sound || !actx) return; try { [[784, 0], [1047, .18]].forEach(function (n) { var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + n[1]; o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1.2); }); } catch (e) { /* no sound here */ } }

  /* ---------- tags ---------- */
  var tagFor = null;
  function openTags() { paintTags(); UI.sheet('tags'); }
  function paintTags() {
    var cur = tagFor ? tagFor.tag : S.tag;
    $('#t-list').innerHTML = S.tags.map(function (t) { return '<button type="button" data-tg="' + t.id + '" class="' + (t.id === cur ? 'on' : '') + '"><i style="background:' + t.color + '"></i>' + esc(t.name) + '</button>'; }).join('');
    $$('#t-list [data-tg]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-tg'); if (tagFor) { tagFor.tag = id; } else { S.tag = id; if (R()) R().tag = id; } save(); paintTags(); renderHome(); }; });
  }
  $('#tagbtn').onclick = function () { tagFor = null; openTags(); };
  $('#t-done').onclick = function () { UI.close('tags'); if (tagFor) { showDoneText(); tagFor = null; } };
  function showDoneText() { var s = tagFor; if (!s || !$('#done').classList.contains('is-open')) return; $('#d-tag').textContent = 'Not ' + tagOf(s.tag).name.toLowerCase() + '? Change tag'; }
  var G = null;
  function openTag(t) { G = { t: t || null, color: t ? t.color : COLORS[S.tags.length % COLORS.length] }; $('#g2-title').textContent = t ? 'Tag' : 'New tag'; $('#g2-name').value = t ? t.name : ''; $('#g2-del-wrap').hidden = !t || S.tags.length < 2; paintTagColors(); UI.sheet('tag'); if (!t) setTimeout(function () { $('#g2-name').focus(); }, 360); }
  function paintTagColors() { $('#g2-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (G.color === c ? 'on' : '') + '" style="background:' + c + '" aria-label="Colour"></button>'; }).join(''); $$('#g2-colors [data-c]').forEach(function (b) { b.onclick = function () { G.color = b.getAttribute('data-c'); paintTagColors(); }; }); }
  $('#t-new').onclick = function () { UI.close('tags'); setTimeout(function () { openTag(null); }, 300); };
  $('#g2-cancel').onclick = function () { UI.close('tag'); };
  $('#g2-save').onclick = function () {
    var n = $('#g2-name').value.trim().slice(0, 20); if (!n) { UI.toast('Name the tag first.'); return; }
    if (G.t) { G.t.name = n; G.t.color = G.color; } else { var t = { id: uid(), name: n, color: G.color }; S.tags.splice(S.tags.length - 1, 0, t); S.tag = t.id; }
    save(); UI.close('tag'); renderHome(); if (UI.top() === 'set') renderSet();
  };
  $('#g2-del').onclick = function () {
    var t = G.t, i = S.tags.indexOf(t), moved = S.sessions.filter(function (s) { return s.tag === t.id; }); S.tags.splice(i, 1);
    var other = S.tags[S.tags.length - 1]; moved.forEach(function (s) { s.tag = other.id; }); if (S.tag === t.id) S.tag = S.tags[0].id;
    save(); UI.close('tag'); renderHome(); renderSet();
    UI.toast('Deleted ' + t.name, { undo: function () { S.tags.splice(i, 0, t); moved.forEach(function (s) { s.tag = t.id; }); save(); renderHome(); renderSet(); } });
  };

  /* ---------- the garden ---------- */
  var per = 'week', perAt = ymd();
  function range() {
    var d = parse(perAt);
    if (per === 'day') return [perAt, perAt];
    if (per === 'week') { var mon = add(perAt, -((d.getDay() + 6) % 7)); return [mon, add(mon, 6)]; }
    if (per === 'month') return [ymd(new Date(d.getFullYear(), d.getMonth(), 1)), ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
    return [d.getFullYear() + '-01-01', d.getFullYear() + '-12-31'];
  }
  function inRange(s) { var k = ymd(new Date(s.t)), r = range(); return k >= r[0] && k <= r[1]; }
  function renderGarden() {
    $$('#g-per [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === per); });
    var r = range(), list = S.sessions.filter(inRange), ok = list.filter(function (s) { return s.ok; }), mins = ok.reduce(function (a, s) { return a + s.mins; }, 0);
    $('#g-total').textContent = hm(mins);
    $('#g-range').textContent = per === 'day' ? parse(r[0]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }) : per === 'year' ? r[0].slice(0, 4) : per === 'month' ? parse(r[0]).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : parse(r[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' to ' + parse(r[1]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    $('#g-sub').textContent = Math.round(totalH() * 10) / 10 + ' hours grown in all';
    var shown = list.slice().sort(function (a, b) { return a.t - b.t; }), cap = 18;
    $('#g-garden').innerHTML = '<div class="lawn"></div>' + (shown.length ? '<div class="plots' + (shown.length <= 4 ? ' few' : '') + '" style="--cols:' + (shown.length <= 4 ? 4 : shown.length <= 10 ? 5 : 6) + '">' + shown.slice(-cap).map(function (s) { return '<span title="' + esc(hm(s.mins) + ' ' + tagOf(s.tag).name) + '">' + plant(s.plant, s.ok ? 4 : 2, !s.ok) + '</span>'; }).join('') + '</div>' + (shown.length > cap ? '<div class="more">and ' + (shown.length - cap) + ' more</div>' : '') : '<div class="none">Nothing planted ' + (per === 'day' ? 'today' : 'this ' + per) + ' yet.<br>Each session you finish grows here.</div>');
    var wilted = list.length - ok.length, avg = ok.length ? mins / ok.length : 0;
    $('#g-figs').innerHTML = fig(ok.length, 'grown') + fig(wilted, 'wilted') + fig(hm(avg), 'average session');
    var items = [], k;
    if (per === 'day') { for (var h = 6; h < 24; h += 2) items.push({ label: h + '', v: ok.filter(function (s) { var x = new Date(s.t).getHours(); return x >= h && x < h + 2; }).reduce(function (a, s) { return a + s.mins; }, 0) }); $('#g-bars-t').textContent = 'Through the day'; }
    else if (per === 'year') { for (var m = 0; m < 12; m++) items.push({ label: 'JFMAMJJASOND'[m], v: ok.filter(function (s) { return new Date(s.t).getMonth() === m; }).reduce(function (a, s) { return a + s.mins; }, 0) / 60 }); $('#g-bars-t').textContent = 'Each month'; }
    else { k = r[0]; while (k <= r[1]) { var kk = k; items.push({ label: per === 'week' ? parse(k).toLocaleDateString('en-GB', { weekday: 'narrow' }) : String(parse(k).getDate()), v: ok.filter(function (s) { return ymd(new Date(s.t)) === kk; }).reduce(function (a, s) { return a + s.mins; }, 0), cls: k === ymd() ? 'now' : '' }); k = add(k, 1); } $('#g-bars-t').textContent = 'Each day'; }
    UI.bars($('#g-bars'), { items: items, height: 130, goal: per === 'week' || per === 'month' ? S.goal : 0, goalLabel: 'Goal ' + hm(S.goal), fmt: per === 'year' ? function (v) { return Math.round(v) + 'h'; } : hm });
    var days = per === 'week' || per === 'month' ? items.filter(function (x) { return x.v >= S.goal; }).length : 0;
    $('#g-bars-s').textContent = per === 'week' || per === 'month' ? days + ' ' + (days === 1 ? 'day' : 'days') + ' at your goal' : '';
    var byTag = {}; ok.forEach(function (s) { byTag[s.tag] = (byTag[s.tag] || 0) + s.mins; });
    var tl = Object.keys(byTag).sort(function (a, b) { return byTag[b] - byTag[a]; });
    $('#g-tagbar').innerHTML = tl.map(function (t) { return '<i style="width:' + (byTag[t] / (mins || 1) * 100) + '%;background:' + tagOf(t).color + '"></i>'; }).join('');
    $('#g-tagbar').hidden = !tl.length;
    $('#g-tags').innerHTML = tl.length ? tl.map(function (t) { return '<div><i style="background:' + tagOf(t).color + '"></i><span>' + esc(tagOf(t).name) + '</span><b>' + hm(byTag[t]) + ' · ' + Math.round(byTag[t] / mins * 100) + '%</b></div>'; }).join('') : '<p class="fo-note" style="padding:0">Your tags show here once you finish a session.</p>';
    var hrs = [0, 0, 0, 0], all = S.sessions.filter(function (s) { return s.ok; });
    all.forEach(function (s) { var x = new Date(s.t).getHours(); hrs[x < 12 ? 0 : x < 17 ? 1 : x < 21 ? 2 : 3] += s.mins; });
    UI.bars($('#g-hours'), { items: [{ label: 'Morning', v: hrs[0] }, { label: 'Afternoon', v: hrs[1] }, { label: 'Evening', v: hrs[2] }, { label: 'Late', v: hrs[3] }], height: 110, fmt: hm });
    var bi = hrs.indexOf(Math.max.apply(null, hrs)); $('#g-hours-s').textContent = all.length ? 'Most in the ' + ['morning', 'afternoon', 'evening', 'late evening'][bi] : '';
    renderPlants();
  }
  function fig(b, s) { return '<div class="fo-fig"><b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>'; }
  function renderPlants() {
    var h = totalH();
    $('#g-pl-s').textContent = PLANTS.filter(unlocked).length + ' of ' + PLANTS.length;
    $('#g-plants').innerHTML = PLANTS.map(function (p) { var on = unlocked(p); return '<button type="button" class="fo-plant' + (on ? '' : ' lock') + (S.plant === p[0] ? ' on' : '') + '" data-pl="' + p[0] + '">' + plant(p[0], 4) + '<b>' + p[1] + '</b><small>' + (on ? (S.plant === p[0] ? 'Growing next' : 'Tap to grow') : hm(Math.ceil((p[2] - h) * 60)) + ' to go') + '</small></button>'; }).join('');
    $$('#g-plants [data-pl]').forEach(function (b) { b.onclick = function () { var p = plantOf(b.getAttribute('data-pl')); if (!unlocked(p)) { UI.toast('Focus ' + hm(Math.ceil((p[2] - totalH()) * 60)) + ' more to grow a ' + p[1].toLowerCase() + '.'); return; } S.plant = p[0]; save(); renderPlants(); renderHome(); UI.toast('Your next session grows a ' + p[1].toLowerCase() + '.'); }; });
  }
  $$('#g-per [data-v]').forEach(function (b) { b.onclick = function () { per = b.getAttribute('data-v'); perAt = ymd(); renderGarden(); }; });

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-pf').textContent = S.pf + ' min'; $('#st-pb').textContent = S.pb + ' min'; $('#st-pl').textContent = S.pl + ' min'; $('#st-pn').textContent = S.pn; $('#st-goal').textContent = hm(S.goal);
    $('#st-sound').setAttribute('aria-checked', S.sound ? 'true' : 'false'); $('#st-auto').setAttribute('aria-checked', S.auto ? 'true' : 'false');
    $('#st-tags').innerHTML = S.tags.map(function (t) { return '<button class="ui-row" type="button" data-et="' + t.id + '"><span style="width:14px;height:14px;border-radius:50%;background:' + t.color + ';flex:none"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(t.name) + '</span></span>' + icon('forward') + '</button>'; }).join('') + '<button class="ui-row" type="button" id="st-newtag"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">New tag</span></span></button>';
    $$('#st-tags [data-et]').forEach(function (b) { b.onclick = function () { openTag(tagOf(b.getAttribute('data-et'))); }; });
    $('#st-newtag').onclick = function () { openTag(null); };
  }
  var LIM = { pf: [5, 120], pb: [1, 30], pl: [5, 60], pn: [2, 8], goal: [30, 720] };
  $$('[data-st]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-st').split(':'), k = p[0], v = S[k] + Number(p[1]); S[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], v)); save(); renderSet(); renderHome(); }; });
  $('#st-sound').onclick = function () { S.sound = !S.sound; save(); renderSet(); if (S.sound) { unlockAudio(); chime(); } };
  $('#st-auto').onclick = function () { S.auto = !S.auto; save(); renderSet(); };
  $('#st-copy').onclick = function () {
    var lines = ['Date,Time,Minutes,Tag,Plant,Finished'];
    S.sessions.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (s) { lines.push([ymd(new Date(s.t)), new Date(s.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), s.mins, tagOf(s.tag).name, plantOf(s.plant)[1], s.ok ? 'yes' : 'no'].join(',')); });
    try { navigator.clipboard.writeText(lines.join('\\n')); UI.toast('Copied ' + S.sessions.length + ' sessions'); } catch (e) { UI.toast('Couldn\\'t copy here'); }
  };
  $('#st-wipe').onclick = function () {
    var old = S.sessions; S.sessions = []; S.run = null; save(); renderSet(); renderHome();
    UI.toast('All sessions deleted', { ms: 6000, undo: function () { S.sessions = old; save(); renderSet(); renderHome(); } });
  };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-garden]').forEach(function (b) { b.innerHTML = '<svg class="ui-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8M12 13c0-3.5-2.6-6-6.5-6 0 3.6 2.6 6 6.5 6zM12 11c0-3.2 2.3-5.5 5.8-5.5 0 3.3-2.3 5.5-5.8 5.5zM7 21h10"/></svg>'; b.onclick = function () { if (R()) { UI.toast('Your garden opens when this session ends.'); return; } renderGarden(); UI.push('gdn'); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) return; if (to === 'gdn') renderGarden(); else renderHome(); UI.show(to); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  if (S.run) { if (S.run.phase === 'focus' && S.mode !== 'watch' && Date.now() > S.run.end) { /* finished while the app was closed */ } startTick(); }
  renderHome(); UI.show('home');
  if (S.run && S.mode !== 'watch' && Date.now() >= S.run.end && !S.run.paused) finishPhase();
})();
<\/script>
</body>
</html>
`;export{e as default};