var e=`<!doctype html>
<!-- NAME: Fasting
IDEA: A fasting timer: pick your window, start in one tap, watch the ring fill, and see every fast you have done.
SHORT: Your fasting window, timed
PALETTE: #14161c, #ff6b3d, #1e2129, #f3f1ec, #ffb347
MODEL: Zero, BodyFast, Fastic -->
<html lang="en" data-seed="#ff6b3d" data-mood="dark" data-corners="round" data-density="regular" data-setlook="mono" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#14161c">
<title>Fasting</title>
<script type="application/json" id="ui-features">
[
{
"id": "week",
"label": "Your week",
"say": "This week's fasts as bars against your goal",
"icon": "calendar",
"hide": ".fs-sec:has(#week)"
},
{
"id": "figs",
"label": "Streak and averages",
"say": "Days in a row, your average and your longest",
"icon": "flame",
"hide": ".fs-sec:has(#figs)"
},
{
"id": "hist",
"label": "History",
"say": "Every fast, to look back on or edit",
"icon": "list",
"hide": "[aria-label=History]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --ember: #ff6b3d; --glow: #ffb347; --eat: #4cc38a; }
.fs-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.fs-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.fs-top h1 { margin: 0; }
.fs-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fs-rbs { display: flex; gap: 10px; }
.fs-rb { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); }
.fs-rb:active { transform: scale(.9); transition-duration: 60ms; }
.fs-rb svg.ui-i { width: 21px; height: 21px; }

/* the plan, one tap to change */
.fs-plan { display: flex; justify-content: center; margin-top: 14px; }
.fs-plan button { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 16px; border-radius: 19px; background: var(--surface); color: var(--ink); font: 700 15px/1 var(--ui-font); }
.fs-plan button b { color: var(--accent); }
.fs-plan button svg.ui-i { width: 16px; height: 16px; color: var(--ink2); }

/* the ring: one big clock with the window drawn round it */
.fs-dial { position: relative; width: min(300px, 76vw, 40vh); aspect-ratio: 1; margin: 18px auto 0; }
.fs-dial svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.fs-dial .mid { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
.fs-dial .lab { font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.fs-dial .time { font: 800 48px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 6px 0; }
.fs-dial .sub { font: 600 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.fs-dial .sub b { color: var(--accent); font-weight: 700; }
.fs-dial.done .sub b { color: var(--eat); }
.fs-dial .flame { width: 34px; height: 34px; margin: 0 auto 2px; color: var(--accent); }
.fs-dial.eat .flame { color: var(--eat); }
@media (prefers-reduced-motion: no-preference) { .fs-dial.on .flame { animation: fs-flick 2.2s ease-in-out infinite; transform-origin: 50% 90%; } }
@keyframes fs-flick { 50% { transform: scale(1.08) rotate(-2deg); } }

.fs-se { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 18px var(--side) 0; }
.fs-se button { text-align: left; padding: 12px 14px; border-radius: 18px; background: var(--surface); color: var(--ink); }
.fs-se small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.fs-se b { display: block; margin-top: 2px; font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-se button:disabled { opacity: .55; }
.fs-go { margin: 14px var(--side) 0; }
.fs-go .ui-btn { height: 56px; font-size: 18px; }
.fs-go .ui-btn.end { background: var(--surface); color: var(--ink); }

/* this week, straight on the page */
.fs-sec { margin-top: 30px; }
/* On the tallest phones the home screen only just runs over: tighten it so it fits instead of giving a little (0.41). */
@media (min-height: 880px) and (max-height: 960px) { .fs-dial { margin-top: 2px; } .fs-sec { margin-top: 16px; } }
.fs-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.fs-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.fs-sh span, .fs-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fs-sh button { color: var(--accent); font-weight: 600; }
.fs-week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; padding: 0 var(--side); }
.fs-day { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.fs-day .bar { position: relative; width: 100%; max-width: 34px; height: 110px; border-radius: 12px; background: var(--surface); overflow: hidden; }
.fs-day .bar i { position: absolute; left: 0; right: 0; bottom: 0; border-radius: 12px; background: linear-gradient(180deg, var(--glow), var(--ember)); }
.fs-day .bar i.miss { background: color-mix(in srgb, var(--ink) 30%, transparent); }
.fs-day .bar .goal { position: absolute; left: 0; right: 0; border-top: 1.5px dashed color-mix(in srgb, var(--ink) 40%, transparent); }
.fs-day small { font: 600 12px/14px var(--ui-font); color: var(--ink2); }
.fs-day small.today { color: var(--accent); }
.fs-day b { font: 700 12px/14px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); }
.fs-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fs-fig span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }

/* history */
.fs-list { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); }
.fs-row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; width: 100%; text-align: left; color: var(--ink); background: var(--surface); }
.fs-sw + .fs-sw .fs-row { box-shadow: inset 0 .5px 0 var(--line); }
.fs-row .mini { width: 38px; height: 38px; flex: none; }
.fs-row .m { flex: 1; min-width: 0; }
.fs-row .m b { display: block; font: 600 16px/21px var(--ui-font); }
.fs-row .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fs-row .d { font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-none { padding: 18px var(--side); color: var(--ink2); font: 500 15px/20px var(--ui-font); }

/* plans */
.fs-plans { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.fs-pl { text-align: left; padding: 14px; border-radius: 20px; background: var(--fill); color: var(--ink); min-height: 104px; display: flex; flex-direction: column; gap: 4px; }
.fs-pl.on { background: color-mix(in srgb, var(--accent) 22%, var(--fill)); box-shadow: inset 0 0 0 2px var(--accent); }
.fs-pl b { font: 800 24px/1 var(--ui-display); letter-spacing: -0.02em; }
.fs-pl span { font: 600 14px/18px var(--ui-font); }
.fs-pl small { font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: auto; }
.fs-note { margin: 14px 0 0; padding: 12px 14px; border-radius: 16px; background: color-mix(in srgb, var(--glow) 14%, transparent); font: 500 14px/19px var(--ui-font); }
.fs-big { text-align: center; font: 800 44px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 10px 0 4px; }
.fs-cap { text-align: center; color: var(--ink2); font: 500 14px/19px var(--ui-font); margin: 0 0 14px; }
.fs-done-art { width: 150px; height: 150px; margin: 4px auto 0; display: block; }
.fs-feel { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.fs-feel button { height: 70px; border-radius: 18px; background: var(--fill); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font: 600 12px/14px var(--ui-font); color: var(--ink); }
.fs-feel button.on { background: color-mix(in srgb, var(--accent) 24%, var(--fill)); box-shadow: inset 0 0 0 2px var(--accent); }
.fs-feel svg { width: 26px; height: 26px; }
.fs-lab { display: block; margin: 14px 0 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.fs-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Timer -->
  <section class="ui-screen" id="home">
    <div class="ui-scroll">
      <div class="fs-in">
        <div class="fs-top"><div><h1 class="ui-largetitle">Fasting</h1><p id="home-sub"></p></div><div class="fs-rbs"><button class="fs-rb" type="button" data-hist aria-label="History"></button><button class="fs-rb" type="button" data-settings aria-label="Settings"></button></div></div>
        <div class="fs-plan"><button type="button" id="plan-btn"></button></div>
        <div class="fs-dial" id="dial"></div>
        <div class="fs-se"><button type="button" id="st-btn"><small id="st-lab">Started</small><b id="st-val"></b></button><button type="button" id="en-btn" disabled><small id="en-lab">Goal</small><b id="en-val"></b></button></div>
        <div class="fs-go"><button class="ui-btn block" type="button" id="go"></button></div>
        <div class="fs-sec"><div class="fs-sh"><h2>This week</h2><span id="wk-s"></span></div><div class="fs-week" id="week"></div></div>
        <div class="fs-sec"><div class="fs-figs" id="figs"></div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- History -->
  <section class="ui-screen" id="hist" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">History</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="h-add" aria-label="Add a past fast"></button></div></header>
    <div class="ui-scroll">
      <div class="fs-in">
        <div class="fs-top" style="padding-top:4px"><div><h1 class="ui-largetitle">History</h1><p id="h-sub"></p></div></div>
        <div class="fs-sec" style="margin-top:18px"><div class="fs-sh"><h2>Last 30 days</h2><span id="h30-s"></span></div><div style="padding:0 var(--side)"><div id="h30"></div></div></div>
        <div class="fs-sec"><div class="fs-sh"><h2>Every fast</h2></div><div class="fs-list" id="h-list"></div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your fasts, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="fs-in">
        <div class="fs-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-plan"><span class="ui-row-main"><span class="ui-row-title">Fasting plan</span></span><span class="ui-row-value" id="s-plan-v"></span></button>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Weekly goal</span><span class="ui-row-sub">Fasts a week</span></span><b id="s-wk" style="font:700 17px/22px var(--ui-font);margin-right:12px;font-variant-numeric:tabular-nums"></b><span class="ui-stepper"><button type="button" id="s-wk-m" aria-label="Fewer"></button><button type="button" id="s-wk-p" aria-label="More"></button></span></div>
          <label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound when the goal is reached</span></span><button class="ui-switch" type="button" role="switch" id="s-sound"></button></label>
        </div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every fast</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every fast, and the one running now. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="ui-footnote" style="padding:14px var(--side) 0">Fasting is not for everyone. Talk to your GP first if you are under 18, pregnant or breastfeeding, have diabetes or take medicine, or have had an eating disorder. Stop if you feel unwell. If food is becoming hard to think about, Beat's helpline is 0808 801 0677.</p>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>
</div>

<!-- plans -->
<div class="ui-sheet" id="sh-plan" hidden role="dialog" aria-label="Fasting plan">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="pl-cancel">Cancel</button><h2>Your plan</h2><button class="ui-navbtn strong" type="button" id="pl-save">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="fs-plans" id="pl-list"></div>
    <span class="fs-lab">Or your own, in hours</span>
    <div class="ui-row2" style="display:flex;gap:10px"><input class="ui-input" id="pl-own" type="number" inputmode="numeric" min="10" max="36" placeholder="10 to 36"></div>
    <div id="pl-note"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a time -->
<div class="ui-sheet" id="sh-time" hidden role="dialog" aria-label="Time">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="tm-cancel">Cancel</button><h2 id="tm-t">Started</h2><button class="ui-navbtn strong" type="button" id="tm-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-chips" id="tm-quick" style="margin-bottom:12px"></div>
    <input class="ui-input" id="tm-in" type="datetime-local">
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- the end of a fast -->
<div class="ui-sheet" id="sh-end" hidden role="dialog" aria-label="Fast ended">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="en-cancel">Keep going</button><h2 id="en-t">End fast</h2><button class="ui-navbtn strong" type="button" id="en-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span id="en-art"></span>
    <div class="fs-big" id="en-big"></div>
    <p class="fs-cap" id="en-cap"></p>
    <span class="fs-lab" style="margin-top:0">Started</span><input class="ui-input" id="en-st" type="datetime-local"><span class="fs-lab">Ended</span><input class="ui-input" id="en-en" type="datetime-local">
    <span class="fs-lab">How did it feel?</span>
    <div class="fs-feel" id="en-feel"></div>
    <span class="fs-lab">A note</span><input class="ui-input" id="en-note" type="text" maxlength="80" placeholder="Optional">
    <div id="en-del-w" hidden><button class="ui-btn gray block" type="button" id="en-del" style="margin-top:16px;color:var(--bad)">Delete this fast</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'fasting:v1', MIN = 6e4, HR = 36e5, DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var hm = function (t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var dayName = function (t) { var d = new Date(t), today = ymd(), k = ymd(d); return k === today ? 'Today' : k === ymd(new Date(Date.now() - DAY)) ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var when = function (t) { return dayName(t) + ', ' + hm(t); };
  var clock = function (ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 3600) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); };
  var hrs = function (ms) { var m = Math.round(ms / MIN); return Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + pad(m % 60) + 'm' : ''); };
  var local = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var fromLocal = function (v) { var t = v ? new Date(v).getTime() : NaN; return isFinite(t) ? t : NaN; };
  var PLANS = [[13, '13:11', 'Gentle start', 'A long night'], [16, '16:8', 'The classic', 'Eat in 8 hours'], [18, '18:6', 'Stepping up', 'Eat in 6 hours'], [20, '20:4', 'Hard', 'Eat in 4 hours'], [23, 'One meal', 'Very hard', 'One meal a day'], [14, '14:10', 'Easy', 'Eat in 10 hours']];
  var FEEL = [['great', 'Great'], ['good', 'Good'], ['ok', 'OK'], ['hungry', 'Hungry'], ['rough', 'Rough']];

  /* ---------- the drawings, made for this app ---------- */
  var FLAME = '<svg class="flame" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.8 5.4 4.8 10.2A4.8 4.8 0 0 1 12 21.5a4.8 4.8 0 0 1-4.8-4.8c0-2.4 1.3-3.8 2.3-5 .2 1.5.9 2.4 1.9 2.8-.4-3.5.6-6.8.6-12z"/></svg>';
  var PLATE = '<svg class="flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="6.5"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v5a1.5 1.5 0 0 0 3 0V4M4.5 9v11M20.5 4c-1.4 1.2-2 3-2 5 0 1.2.7 2 2 2V20"/></svg>';
  function faces(k) {
    var mouth = { great: 'M8 14c1.2 2 6.8 2 8 0', good: 'M8.5 14.5c1.4 1.2 5.6 1.2 7 0', ok: 'M9 15h6', hungry: 'M9 15.5c1-.8 5-.8 6 0', rough: 'M8.5 16c1.4-1.6 5.6-1.6 7 0' }[k];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><path d="' + mouth + '"/></svg>';
  }
  function trophyArt() {
    return '<svg class="fs-done-art" viewBox="0 0 150 150" aria-hidden="true"><defs><radialGradient id="fg" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><linearGradient id="ff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#ff8a3d"/><stop offset="1" stop-color="#e2492a"/></linearGradient></defs>' +
      '<circle cx="75" cy="80" r="68" fill="url(#fg)"/><path d="M75 18c4 22 32 36 32 68a32 32 0 0 1-64 0c0-16 9-26 15-34 1.4 10 6 16 12.6 18.6C68 47 75 26 75 18z" fill="url(#ff)"/>' +
      '<path d="M75 74c2 10 14 16 14 28a14 14 0 0 1-28 0c0-7 4-11 7-15 .6 4.4 2.6 7 5.6 8.2C72 89 75 81 75 74z" fill="#fff1c9"/></svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.plan = S.plan || 16; S.run = S.run || null; S.fasts = Array.isArray(S.fasts) ? S.fasts : []; S.weekly = S.weekly || 5; S.sound = S.sound !== false;
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), seed = 3, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var d = 13; d >= 1; d--) {
      if (d === 9 || d === 4) continue;
      var day = new Date(now - d * DAY); day.setHours(20, Math.round(rnd() * 50), 0, 0);
      var len = (d === 6 ? 12.4 : 15.2 + rnd() * 2.6) * HR;
      S.fasts.push({ id: uid(), s: day.getTime(), e: day.getTime() + len, goal: 16, feel: FEEL[Math.floor(rnd() * 3)][0] });
    }
    var st = new Date(now - DAY); st.setHours(20, 30, 0, 0); S.run = { s: st.getTime(), goal: 16 };
    if (now - S.run.s > 30 * HR) S.run.s = now - 11 * HR;
  }

  /* ---------- the timer ---------- */
  var tick = 0, chimed = false;
  function planOf(h) { return PLANS.filter(function (p) { return p[0] === h; })[0]; }
  function planName(h) { var p = planOf(h); return p ? p[1] : h + ' hours'; }
  function renderHome() {
    var r = S.run, now = Date.now();
    $('#plan-btn').innerHTML = icon('timer') + '<span>Plan</span><b>' + esc(planName(r ? r.goal : S.plan)) + '</b>' + icon('down');
    $('#plan-btn').disabled = false;
    var goalMs = (r ? r.goal : S.plan) * HR, el = r ? now - r.s : 0, f = r ? Math.min(1, el / goalMs) : 0, done = r && el >= goalMs;
    var last = S.fasts.slice().sort(function (a, b) { return b.e - a.e; })[0];
    $('#home-sub').textContent = r ? (done ? 'Goal reached. End it whenever you are ready.' : 'Fasting since ' + when(r.s)) : last ? 'Eating window. Last fast ' + hrs(last.e - last.s) : 'Start your first fast when you finish eating';
    $('#dial').className = 'fs-dial' + (r ? ' on' : ' eat') + (done ? ' done' : '');
    $('#dial').innerHTML = ring(f, r) + '<div class="mid">' + (r ? FLAME : PLATE) + '<div class="lab">' + (r ? (done ? 'Past your goal' : 'Elapsed') : last ? 'Eating for' : 'Ready when you are') + '</div><div class="time" id="t-big">' + (r ? clock(el) : last ? clock(now - last.e) : '0:00:00') + '</div><div class="sub" id="t-sub">' + (r ? (done ? '<b>+' + clock(el - goalMs) + '</b> over ' + planName(r.goal) : '<b>' + clock(goalMs - el) + '</b> to go') : 'Your plan: ' + esc(planName(S.plan))) + '</div></div>';
    $('#st-lab').textContent = r ? 'Started' : 'Last ate';
    $('#st-val').textContent = r ? when(r.s) : last ? when(last.e) : '—';
    $('#st-btn').disabled = !r;
    $('#en-lab').textContent = r ? 'Goal' : 'Next fast';
    $('#en-val').textContent = r ? when(r.s + goalMs) : 'Now';
    var go = $('#go'); go.textContent = r ? (done ? 'End fast' : 'End fast early') : 'Start ' + planName(S.plan) + ' fast'; go.className = 'ui-btn block' + (r && !done ? ' end' : '');
    renderWeek(); renderFigs();
  }
  // the ring: the track, the part done, a knob at the end
  function ring(f, r) {
    var R = 44, C = 2 * Math.PI * R, ticks = '';
    for (var i = 0; i < 24; i++) { var a = i / 24 * 2 * Math.PI - Math.PI / 2, r1 = i % 6 ? 48.5 : 47.5; ticks += '<line x1="' + (50 + r1 * Math.cos(a)).toFixed(2) + '" y1="' + (50 + r1 * Math.sin(a)).toFixed(2) + '" x2="' + (50 + 49.6 * Math.cos(a)).toFixed(2) + '" y2="' + (50 + 49.6 * Math.sin(a)).toFixed(2) + '" stroke="var(--ink3)" stroke-width=".5"/>'; }
    var a = f * 2 * Math.PI - Math.PI / 2, kx = 50 + R * Math.cos(a), ky = 50 + R * Math.sin(a);
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--ember)"/></linearGradient></defs>' + ticks +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="var(--surface)" stroke-width="7"/>' +
      (r ? '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="url(#fr)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 50 50)"/>' +
        '<circle cx="' + kx.toFixed(2) + '" cy="' + ky.toFixed(2) + '" r="5.2" fill="var(--bg)" stroke="url(#fr)" stroke-width="2.4"/>' : '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="var(--eat)" stroke-width="7" stroke-opacity=".35"/>') + '</svg>';
  }
  function paintTick() {
    var r = S.run, now = Date.now(), b = $('#t-big'), s = $('#t-sub'); if (!b) return;
    if (!r) { var last = S.fasts.slice().sort(function (a, c) { return c.e - a.e; })[0]; if (last) b.textContent = clock(now - last.e); return; }
    var goalMs = r.goal * HR, el = now - r.s;
    if (el >= goalMs && !$('#dial').classList.contains('done')) { renderHome(); if (!chimed) { chimed = true; chime(); UI.toast('You reached ' + planName(r.goal) + '. Nicely done.'); } return; }
    b.textContent = clock(el); s.innerHTML = el >= goalMs ? '<b>+' + clock(el - goalMs) + '</b> over ' + planName(r.goal) : '<b>' + clock(goalMs - el) + '</b> to go';
    if (now % 30000 < 1000) renderHome(); // the ring moves on every half minute
  }
  clearInterval(tick); tick = setInterval(function () { if (!document.hidden && UI.top() === 'home') paintTick(); }, 1000);
  var actx = null;
  function chime() { if (!S.sound) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); [[659, 0], [988, .16]].forEach(function (n) { var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + n[1]; o.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1.1); }); } catch (e) { /* no sound here */ } }
  $('#go').onclick = function () {
    if (!S.run) { S.run = { s: Date.now(), goal: S.plan }; chimed = false; save(); renderHome(); UI.toast('Fast started. ' + planName(S.plan) + ' ends at ' + hm(S.run.s + S.plan * HR), { undo: function () { S.run = null; save(); renderHome(); } }); return; }
    openEnd(null);
  };

  /* ---------- this week and the figures ---------- */
  function fastOn(k) { var list = S.fasts.filter(function (f) { return ymd(new Date(f.e)) === k; }); return list.sort(function (a, b) { return (b.e - b.s) - (a.e - a.s); })[0] || null; }
  function renderWeek() {
    var today = new Date(), mon = new Date(today); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    var html = '', n = 0, top = 24;
    for (var i = 0; i < 7; i++) {
      var d = new Date(mon); d.setDate(mon.getDate() + i); var k = ymd(d), f = fastOn(k), len = f ? (f.e - f.s) / HR : 0, isToday = k === ymd(); if (f && len >= f.goal) n++;
      var runNow = isToday && S.run ? (Date.now() - S.run.s) / HR : 0, show = Math.max(len, runNow);
      html += '<div class="fs-day"><b>' + (show ? Math.floor(show) + 'h' : '') + '</b><div class="bar"><span class="goal" style="bottom:' + (S.plan / top * 100) + '%"></span>' + (show ? '<i class="' + (f && len < f.goal && !runNow ? 'miss' : '') + '" style="height:' + Math.min(100, show / top * 100) + '%"></i>' : '') + '</div><small class="' + (isToday ? 'today' : '') + '">' + d.toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</small></div>';
    }
    $('#week').innerHTML = html; $('#wk-s').textContent = n + ' of ' + S.weekly + ' this week';
  }
  function streak() {
    var n = 0, d = new Date(); if (!fastOn(ymd(d))) d.setDate(d.getDate() - 1);
    while (true) { var f = fastOn(ymd(d)); if (!f || f.e - f.s < f.goal * HR * .9) break; n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function renderFigs() {
    var list = S.fasts, total = list.length, avg = total ? list.reduce(function (s, f) { return s + f.e - f.s; }, 0) / total : 0, best = list.reduce(function (m, f) { return Math.max(m, f.e - f.s); }, 0);
    $('#figs').innerHTML = '<div class="fs-fig"><b>' + streak() + '</b><span>days in a row</span></div><div class="fs-fig"><b>' + (total ? hrs(avg) : '—') + '</b><span>average fast</span></div><div class="fs-fig"><b>' + (total ? hrs(best) : '—') + '</b><span>longest</span></div>';
  }

  /* ---------- plans ---------- */
  var PL = 16;
  function openPlan() { PL = S.run ? S.run.goal : S.plan; $('#pl-own').value = planOf(PL) ? '' : PL; paintPlans(); UI.sheet('sh-plan'); }
  function paintPlans() {
    $('#pl-list').innerHTML = PLANS.map(function (p) { return '<button class="fs-pl' + (p[0] === PL ? ' on' : '') + '" type="button" data-h="' + p[0] + '"><b>' + p[1] + '</b><span>' + p[2] + '</span><small>' + p[3] + '</small></button>'; }).join('');
    $$('#pl-list [data-h]').forEach(function (b) { b.onclick = function () { PL = +b.getAttribute('data-h'); $('#pl-own').value = ''; paintPlans(); }; });
    $('#pl-note').innerHTML = PL > 20 ? '<p class="fs-note">Longer fasts are hard on the body. Talk to your GP first if you have a health condition, take medicine, are under 18 or pregnant.</p>' : '';
  }
  $('#pl-own').addEventListener('input', function () { var v = parseInt(this.value, 10); if (v >= 10 && v <= 36) { PL = v; paintPlans(); } });
  $('#pl-cancel').onclick = function () { UI.close('sh-plan'); };
  $('#pl-save').onclick = function () {
    var own = $('#pl-own').value; if (own && !(+own >= 10 && +own <= 36)) { UI.need('#pl-own', 'Pick 10 to 36 hours'); return; }
    S.plan = PL; if (S.run) { S.run.goal = PL; chimed = Date.now() - S.run.s >= PL * HR; } save(); UI.close('sh-plan'); renderHome(); UI.toast('Plan: ' + planName(PL));
  };
  $('#plan-btn').onclick = openPlan;

  /* ---------- moving the start ---------- */
  $('#st-btn').onclick = function () {
    if (!S.run) return;
    $('#tm-in').value = local(S.run.s); $('#tm-in').max = local(Date.now());
    $('#tm-quick').innerHTML = [['now', 'Now'], [-30, '30 min ago'], [-60, 'An hour ago'], [-120, '2 hours ago']].map(function (q) { return '<button class="ui-chip" type="button" data-q="' + q[0] + '">' + q[1] + '</button>'; }).join('');
    $$('#tm-quick [data-q]').forEach(function (b) { b.onclick = function () { var q = b.getAttribute('data-q'); $('#tm-in').value = local(Date.now() + (q === 'now' ? 0 : +q * MIN)); $$('#tm-quick .ui-chip').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    UI.sheet('sh-time');
  };
  $('#tm-cancel').onclick = function () { UI.close('sh-time'); };
  $('#tm-save').onclick = function () {
    var t = fromLocal($('#tm-in').value);
    if (!isFinite(t)) { UI.need('#tm-in', 'Pick when you started'); return; }
    if (t > Date.now()) { UI.need('#tm-in', 'That is in the future'); return; }
    if (Date.now() - t > 48 * HR) { UI.need('#tm-in', 'That is over two days ago'); return; }
    S.run.s = t; chimed = Date.now() - t >= S.run.goal * HR; save(); UI.close('sh-time'); renderHome(); UI.toast('Started at ' + when(t));
  };

  /* ---------- ending, and editing a past fast ---------- */
  var EN = { f: null, feel: '' };
  function openEnd(f) {
    EN = { f: f, feel: f ? f.feel || '' : '' };
    var s = f ? f.s : S.run.s, e = f ? f.e : Date.now(), goal = f ? f.goal : S.run.goal;
    $('#en-t').textContent = f ? (f.id === 'new' ? 'Add a fast' : 'Edit fast') : 'End fast';
    $('#en-cancel').textContent = f ? 'Cancel' : 'Keep going';
    $('#en-st').value = local(s); $('#en-en').value = local(e); $('#en-note').value = f ? f.note || '' : '';
    $('#en-del-w').hidden = !f || f.id === 'new';
    paintEnd(goal); paintFeel(); UI.sheet('sh-end');
  }
  function paintEnd(goal) {
    var s = fromLocal($('#en-st').value), e = fromLocal($('#en-en').value), len = e - s, g = goal || (EN.f ? EN.f.goal : S.run ? S.run.goal : S.plan), hit = len >= g * HR;
    $('#en-art').innerHTML = hit ? trophyArt() : '';
    $('#en-big').textContent = isFinite(len) && len > 0 ? hrs(len) : '—';
    $('#en-cap').textContent = !(len > 0) ? 'Ended must be after started' : hit ? 'You hit your ' + planName(g) + ' goal.' : 'Your goal was ' + planName(g) + '. Every fast counts.';
  }
  function paintFeel() {
    $('#en-feel').innerHTML = FEEL.map(function (x) { return '<button type="button" data-f="' + x[0] + '" class="' + (EN.feel === x[0] ? 'on' : '') + '">' + faces(x[0]) + x[1] + '</button>'; }).join('');
    $$('#en-feel [data-f]').forEach(function (b) { b.onclick = function () { EN.feel = EN.feel === b.getAttribute('data-f') ? '' : b.getAttribute('data-f'); paintFeel(); }; });
  }
  $('#en-st').addEventListener('input', function () { paintEnd(); }); $('#en-en').addEventListener('input', function () { paintEnd(); });
  $('#en-cancel').onclick = function () { UI.close('sh-end'); };
  $('#en-save').onclick = function () {
    var s = fromLocal($('#en-st').value), e = fromLocal($('#en-en').value);
    if (!isFinite(s) || !isFinite(e) || e <= s) { UI.need('#en-en', 'Ended must be after started'); return; }
    if (e > Date.now() + MIN) { UI.need('#en-en', 'That is in the future'); return; }
    if (e - s > 72 * HR) { UI.need('#en-st', 'That is over three days: check the times'); return; }
    var f = EN.f && EN.f.id !== 'new' ? EN.f : null;
    if (!f) { f = { id: uid(), goal: EN.f ? EN.f.goal : S.run.goal }; S.fasts.push(f); }
    f.s = s; f.e = e; f.feel = EN.feel; f.note = $('#en-note').value.trim();
    var wasRun = !EN.f; if (wasRun) S.run = null;
    save(); UI.close('sh-end'); renderHome(); if (UI.top() === 'hist') renderHist();
    UI.toast(wasRun ? 'Fast saved: ' + hrs(e - s) : 'Saved', wasRun ? { undo: function () { S.fasts = S.fasts.filter(function (x) { return x !== f; }); S.run = { s: s, goal: f.goal }; save(); renderHome(); } } : undefined);
  };
  $('#en-del').onclick = function () { var f = EN.f; UI.close('sh-end'); removeFast(f.id); };
  function removeFast(id) {
    var i = S.fasts.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var f = S.fasts[i];
    S.fasts.splice(i, 1); save(); renderHome(); if (UI.top() === 'hist') renderHist();
    UI.toast('Fast deleted', { undo: function () { S.fasts.push(f); save(); renderHome(); if (UI.top() === 'hist') renderHist(); } });
  }

  /* ---------- history ---------- */
  function renderHist() {
    var list = S.fasts.slice().sort(function (a, b) { return b.e - a.e; });
    $('#h-sub').textContent = list.length ? list.length + (list.length === 1 ? ' fast' : ' fasts') + ', ' + Math.round(list.reduce(function (s, f) { return s + f.e - f.s; }, 0) / HR) + ' hours in all' : 'Your fasts show here';
    var items = [], hit = 0, days = 0;
    for (var i = 29; i >= 0; i--) { var d = new Date(Date.now() - i * DAY), k = ymd(d), f = fastOn(k), len = f ? (f.e - f.s) / HR : 0; if (f) { days++; if (len >= f.goal) hit++; } items.push({ label: d.toLocaleDateString('en-GB', { day: 'numeric' }), v: len, parts: [{ v: 1, color: f && len < f.goal ? 'color-mix(in srgb, var(--ink) 30%, transparent)' : 'var(--ember)' }] }); }
    UI.bars($('#h30'), { items: items, goal: S.plan, goalLabel: planName(S.plan), fmt: function (v) { return Math.round(v * 10) / 10 + 'h'; }, height: 130, every: 5 });
    $('#h30-s').textContent = hit + ' of ' + days + ' reached the goal';
    if (!list.length) { $('#h-list').innerHTML = '<div class="fs-none">Nothing yet. Start a fast from the timer, or add one you did with +.</div>'; return; }
    $('#h-list').innerHTML = list.map(function (f) {
      var len = f.e - f.s, fr = Math.min(1, len / (f.goal * HR)), C = 2 * Math.PI * 15;
      return '<div class="ui-swipe fs-sw" data-id="' + f.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row fs-row" type="button" data-f="' + f.id + '"><svg class="mini" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="15" fill="none" stroke="var(--fill)" stroke-width="4"/><circle cx="19" cy="19" r="15" fill="none" stroke="' + (fr >= 1 ? 'var(--ember)' : 'var(--ink3)') + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (C * fr).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 19 19)"/></svg><span class="m"><b>' + dayName(f.e) + '</b><small>' + hm(f.s) + ' to ' + hm(f.e) + ', goal ' + esc(planName(f.goal)) + (f.feel ? ', felt ' + f.feel : '') + '</small></span><span class="d">' + hrs(len) + '</span></button></div>';
    }).join('');
    $$('#h-list [data-f]').forEach(function (b) { b.onclick = function () { openEnd(S.fasts.filter(function (x) { return x.id === b.getAttribute('data-f'); })[0]); }; });
    $$('#h-list .fs-sw').forEach(function (w) { UI.swipeRow(w, function () { removeFast(w.getAttribute('data-id')); }); });
  }
  $('#h-add').innerHTML = icon('add');
  $('#h-add').onclick = function () { var e = new Date(); e.setHours(12, 0, 0, 0); if (e > Date.now()) e.setDate(e.getDate() - 1); openEnd({ id: 'new', s: e.getTime() - S.plan * HR, e: e.getTime(), goal: S.plan }); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#s-plan-v').textContent = planName(S.plan); $('#s-wk').textContent = S.weekly;
    var sw = $('#s-sound'); sw.setAttribute('aria-checked', S.sound ? 'true' : 'false'); sw.classList.toggle('on', S.sound);
  }
  $('#s-plan').onclick = openPlan;
  $('#s-wk-m').innerHTML = icon('minus'); $('#s-wk-p').innerHTML = icon('add');
  $('#s-wk-m').onclick = function () { S.weekly = Math.max(1, S.weekly - 1); save(); renderSet(); };
  $('#s-wk-p').onclick = function () { S.weekly = Math.min(7, S.weekly + 1); save(); renderSet(); };
  $('#s-sound').onclick = function () { S.sound = !S.sound; save(); renderSet(); };
  $('#s-copy').onclick = function () {
    var rows = ['Started,Ended,Hours,Goal,Felt,Note'].concat(S.fasts.slice().sort(function (a, b) { return a.s - b.s; }).map(function (f) { return local(f.s).replace('T', ' ') + ',' + local(f.e).replace('T', ' ') + ',' + (Math.round((f.e - f.s) / HR * 10) / 10) + ',' + f.goal + ',' + (f.feel || '') + ',"' + (f.note || '').replace(/"/g, "'") + '"'; }));
    try { navigator.clipboard.writeText(rows.join('\\n')); UI.toast('Copied ' + S.fasts.length + ' fasts'); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S.fasts = []; S.run = null; save(); renderSet(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderSet(); renderHome(); } });
  };

  /* ---------- moving around ---------- */
  $$('[data-hist]').forEach(function (b) { b.innerHTML = icon('history'); b.onclick = function () { UI.push('hist'); renderHist(); }; });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};