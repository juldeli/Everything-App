var e=`<!doctype html>
<!-- NAME: Water
IDEA: Tap a cup to log a drink and watch the glass fill towards today's goal; see the days you hit it.
SHORT: Drink enough, one tap a cup
PALETTE: #eef7fc, #1e8fd6, #ffffff, #0e2a3d, #5fd0f0
MODEL: Water Reminder - Daily Tracker, Waterllama, WaterMinder -->
<html lang="en" data-seed="#1e8fd6" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#eef7fc">
<title>Water</title>
<script type="application/json" id="ui-features">
[
{
"id": "streak",
"label": "Streak",
"say": "Days in a row you hit your goal",
"icon": "flame",
"hide": "#streak"
},
{
"id": "hist",
"label": "History",
"say": "Your week, your month and what you drink",
"icon": "chart",
"hide": "[data-tab=hist]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --aqua: #5fd0f0; --deep: #1e8fd6; --lift: 0 1px 2px rgba(14, 42, 61, .05), 0 10px 26px rgba(14, 42, 61, .08); }
:root:not([data-dark]) { --bg: #eef7fc; }
.wa-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.wa-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.wa-top h1 { margin: 0; }
.wa-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.wa-streak { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--surface); box-shadow: var(--lift); font: 700 15px/1 var(--ui-font); color: var(--ink); margin-bottom: 4px; }
.wa-streak svg.ui-i { width: 17px; height: 17px; color: #ff8a3d; }

/* the glass: the main thing, filled to today's share */
.wa-hero { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; padding: 6px var(--side) 0; }
.wa-num b { display: block; font: 800 56px/1 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; color: var(--ink); }
.wa-num b small { font-size: 22px; font-weight: 700; color: var(--ink2); margin-left: 3px; letter-spacing: 0; }
.wa-num span { display: block; margin-top: 6px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.wa-num .pct { display: inline-flex; margin-top: 12px; height: 30px; align-items: center; padding: 0 12px; border-radius: 15px; background: color-mix(in srgb, var(--deep) 14%, transparent); color: var(--deep); font: 800 15px/1 var(--ui-font); }
.wa-num .pct.done { background: var(--deep); color: #fff; }
.wa-glass { width: min(150px, 38vw); aspect-ratio: 150 / 210; position: relative; }
.wa-glass svg { width: 100%; height: 100%; display: block; overflow: visible; }
@media (prefers-reduced-motion: no-preference) { .wa-glass .wave { animation: wa-wave 3.2s linear infinite; } .wa-glass .wave2 { animation-duration: 4.6s; animation-direction: reverse; } }
@keyframes wa-wave { to { transform: translateX(-80px); } }
.wa-glass .level { transition: transform 700ms cubic-bezier(.32, .72, 0, 1); }

/* cups, one tap each */
.wa-cups { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px var(--side) 0; }
.wa-cup { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); color: var(--ink); }
.wa-cup:active { transform: scale(.94); transition-duration: 60ms; }
.wa-cup svg { width: 30px; height: 36px; }
.wa-cup b { font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.wa-cup small { font: 500 12px/14px var(--ui-font); color: var(--ink2); }
.wa-cup.add { background: var(--deep); color: #fff; }
.wa-cup.add small { color: rgba(255, 255, 255, .85); }
.wa-cup.pop { animation: wa-pop 420ms cubic-bezier(.34, 1.56, .64, 1); }
@keyframes wa-pop { 40% { transform: scale(1.08); } }
.wa-drop { position: fixed; z-index: 30; width: 18px; height: 24px; pointer-events: none; }
.wa-drop svg { width: 100%; height: 100%; }

/* the day */
.wa-sec { margin-top: 28px; }
.wa-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.wa-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.wa-sh span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.wa-list { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.wa-row { display: flex; align-items: center; gap: 12px; padding: 11px 14px; width: 100%; text-align: left; color: var(--ink); background: var(--surface); }
.wa-sw + .wa-sw .wa-row { box-shadow: inset 0 .5px 0 var(--line); }
.wa-row .ic { width: 34px; height: 34px; border-radius: 11px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--dc) 18%, transparent); color: var(--dc); }
.wa-row .ic svg { width: 20px; height: 22px; }
.wa-row .m { flex: 1; min-width: 0; }
.wa-row .m b { display: block; font: 600 16px/21px var(--ui-font); }
.wa-row .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.wa-row time { font: 600 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wa-none { padding: 18px var(--side); color: var(--ink2); font: 500 15px/20px var(--ui-font); }

/* history */
.wa-month { margin: 0 var(--side); padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.wa-cal { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.wa-cal i { font: 600 11px/14px var(--ui-font); color: var(--ink3); text-align: center; font-style: normal; }
.wa-cal span { aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; font: 600 13px/1 var(--ui-font); color: var(--ink); background: conic-gradient(var(--deep) calc(var(--p) * 1%), var(--fill) 0); position: relative; }
.wa-cal span::after { content: ''; position: absolute; inset: 3.5px; border-radius: 50%; background: var(--surface); }
.wa-cal span b { position: relative; z-index: 1; font-weight: 600; }
.wa-cal span.hit { background: var(--deep); color: #fff; }
.wa-cal span.hit::after { display: none; }
.wa-cal span.fut { opacity: .35; }
.wa-cal span.blank { background: none; }
.wa-cal span.blank::after { display: none; }
.wa-mhead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; font: 700 17px/22px var(--ui-font); }
.wa-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); }
.wa-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.wa-fig span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }

/* sheets */
.wa-types { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.wa-types button { padding: 10px 2px 8px; border-radius: 16px; background: var(--fill); display: flex; flex-direction: column; align-items: center; gap: 4px; font: 600 12px/14px var(--ui-font); color: var(--ink); }
.wa-types button.on { background: color-mix(in srgb, var(--dc) 22%, var(--fill)); box-shadow: inset 0 0 0 2px var(--dc); }
.wa-types svg { width: 26px; height: 28px; color: var(--dc); }
.wa-amt { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 16px 0 10px; }
.wa-amt .ui-iconbtn { width: 52px; height: 52px; border-radius: 50%; background: var(--fill); }
.wa-amt b { min-width: 130px; text-align: center; font: 800 46px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.wa-amt b small { font-size: 18px; color: var(--ink2); margin-left: 3px; }
.wa-lab { display: block; margin: 14px 0 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.wa-goalcalc { margin-top: 10px; padding: 12px 14px; border-radius: 16px; background: var(--fill); font: 500 14px/19px var(--ui-font); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll">
      <div class="wa-in">
        <div class="wa-top"><div><h1 class="ui-largetitle">Today</h1><p id="home-date"></p></div><span class="wa-streak" id="streak"></span></div>
        <div class="wa-hero"><div class="wa-num" id="num" data-roll></div><div class="wa-glass" id="glass"></div></div>
        <div class="wa-cups" id="cups"></div>
        <div class="wa-sec"><div class="wa-sh"><h2>Drinks today</h2><span id="d-s"></span></div><div class="wa-list" id="list"></div></div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- History -->
  <section class="ui-screen has-tabbar" id="hist" hidden>
    <div class="ui-scroll">
      <div class="wa-in">
        <div class="wa-top"><div><h1 class="ui-largetitle">History</h1><p id="h-sub"></p></div></div>
        <div class="wa-sec" style="margin-top:18px"><div class="wa-figs" id="h-figs"></div></div>
        <div class="wa-sec"><div class="wa-sh"><h2>Last 7 days</h2><span id="h7-s"></span></div><div class="wa-month"><div id="h7"></div></div></div>
        <div class="wa-sec"><div class="wa-month"><div class="wa-mhead"><button class="ui-iconbtn" type="button" id="m-prev" aria-label="Month before"></button><span id="m-lab"></span><button class="ui-iconbtn" type="button" id="m-next" aria-label="Month after"></button></div><div class="wa-cal" id="cal"></div></div></div>
        <div class="wa-sec"><div class="wa-sh"><h2>What you drink</h2><span>Last 30 days</span></div><div class="wa-list" id="h-mix"></div></div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen has-tabbar" id="set" data-sub="Every drink, on this phone" hidden>
    <div class="ui-scroll">
      <div class="wa-in">
        <div class="wa-top"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-goal"><span class="ui-row-main"><span class="ui-row-title">Daily goal</span></span><span class="ui-row-value" id="s-goal-v"></span></button>
          <button class="ui-row" type="button" id="s-cups"><span class="ui-row-main"><span class="ui-row-title">Your cups</span><span class="ui-row-sub">The four on Today</span></span><span class="ui-row-value" id="s-cups-v"></span></button>
        </div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Units</h3></div><div class="ui-pad"><div class="ui-seg" id="s-unit"><button type="button" data-v="ml">ml</button><button type="button" data-v="oz">fl oz</button></div></div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every drink</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every drink you logged. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="ui-footnote" style="padding:14px var(--side) 0">The NHS suggests 6 to 8 glasses of fluid a day, more when it is hot or you are active. Tea, coffee, milk and squash all count; drinks with alcohol do not count here.</p>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab on" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>
</div>

<!-- a drink -->
<div class="ui-sheet" id="sh-drink" hidden role="dialog" aria-label="Drink">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="dk-cancel">Cancel</button><h2 id="dk-t">Add a drink</h2><button class="ui-navbtn strong" type="button" id="dk-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="wa-types" id="dk-types"></div>
    <div class="wa-amt"><button class="ui-iconbtn" type="button" id="dk-m" aria-label="Less"></button><b id="dk-amt"></b><button class="ui-iconbtn" type="button" id="dk-p" aria-label="More"></button></div>
    <div class="ui-chips" id="dk-pre" style="justify-content:center"></div>
    <span class="wa-lab">When</span><input class="ui-input" id="dk-when" type="datetime-local">
    <div id="dk-del-w" hidden><button class="ui-btn gray block" type="button" id="dk-del" style="margin-top:16px;color:var(--bad)">Delete</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- the goal -->
<div class="ui-sheet" id="sh-goal" hidden role="dialog" aria-label="Daily goal">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="gl-cancel">Cancel</button><h2>Daily goal</h2><button class="ui-navbtn strong" type="button" id="gl-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="wa-amt"><button class="ui-iconbtn" type="button" id="gl-m" aria-label="Less"></button><b id="gl-amt"></b><button class="ui-iconbtn" type="button" id="gl-p" aria-label="More"></button></div>
    <div class="ui-chips" id="gl-pre" style="justify-content:center"></div>
    <span class="wa-lab">Or work it out from your weight</span>
    <input class="ui-input" id="gl-kg" type="number" inputmode="decimal" min="25" max="250" placeholder="Your weight in kg">
    <div class="wa-goalcalc" id="gl-calc" hidden></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- cups -->
<div class="ui-sheet" id="sh-cups" hidden role="dialog" aria-label="Your cups">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="cp-cancel">Cancel</button><h2>Your cups</h2><button class="ui-navbtn strong" type="button" id="cp-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><p class="ui-footnote" style="margin:0 0 12px">The sizes you drink most, in ml. One tap on Today adds one.</p><div id="cp-list"></div><div style="height:18px"></div></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'water:v1', MIN = 6e4, DAY = 864e5, OZ = 29.5735;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var hm = function (t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var local = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var TYPES = {
    water: { name: 'Water', c: '#1e8fd6' }, tea: { name: 'Tea', c: '#b5743a' }, coffee: { name: 'Coffee', c: '#6f4a2f' }, juice: { name: 'Juice', c: '#f29d24' },
    milk: { name: 'Milk', c: '#8aa0b4' }, squash: { name: 'Squash', c: '#e0567a' }, soda: { name: 'Fizzy', c: '#3fb07e' }, other: { name: 'Other', c: '#7d6bd6' }
  };
  // our own drawings of each drink
  function cupArt(k, fill) {
    var c = TYPES[k] ? TYPES[k].c : TYPES.water.c, f = fill == null ? .6 : fill;
    var mug = k === 'tea' || k === 'coffee';
    if (mug) return '<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M5 9h17v16a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 ' + (31 - 20 * f).toFixed(1) + 'h15v-2 V25a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5z" fill="' + c + '" opacity=".85"/><path d="M22 13h2.5a3.5 3.5 0 0 1 0 7H22" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 3c-1 1.5 1 2.5 0 4M15 3c-1 1.5 1 2.5 0 4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/></svg>';
    var y = (33 - 24 * f).toFixed(1);
    return '<svg viewBox="0 0 30 36" aria-hidden="true"><clipPath id="cl' + k + '"><path d="M6 6h18l-2.2 26a2 2 0 0 1-2 1.8h-9.6a2 2 0 0 1-2-1.8z"/></clipPath><rect x="0" y="' + y + '" width="30" height="36" fill="' + c + '" opacity=".85" clip-path="url(#cl' + k + ')"/><path d="M6 6h18l-2.2 26a2 2 0 0 1-2 1.8h-9.6a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  }
  function glass(f) {
    var lv = 196 - Math.min(1, f) * 172, over = f > 1;
    var wave = function (cls, op, dy) { var d = 'M-80 ' + dy; for (var x = -80; x < 240; x += 40) d += ' q10 -7 20 0 t20 0'; d += ' V230 H-80 Z'; return '<path class="' + cls + '" d="' + d + '" fill="' + (op ? 'url(#wg)' : 'var(--aqua)') + '" opacity="' + (op ? 1 : .55) + '"/>'; };
    return '<svg viewBox="0 0 150 210" aria-hidden="true"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd6f4"/><stop offset="1" stop-color="#1e8fd6"/></linearGradient>' +
      '<clipPath id="gc"><path d="M14 10h122l-12 186a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z"/></clipPath></defs>' +
      '<path d="M14 10h122l-12 186a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z" fill="var(--surface)"/>' +
      '<g clip-path="url(#gc)"><g class="level" style="transform:translateY(' + lv.toFixed(1) + 'px)">' + wave('wave wave2', false, 4) + wave('wave', true, 8) +
      '<circle cx="50" cy="60" r="3" fill="#fff" opacity=".5"/><circle cx="96" cy="96" r="2" fill="#fff" opacity=".45"/><circle cx="70" cy="140" r="2.5" fill="#fff" opacity=".4"/></g></g>' +
      '<path d="M14 10h122l-12 186a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z" fill="none" stroke="color-mix(in srgb, var(--deep) 45%, transparent)" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M30 24l9 150" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
      [.25, .5, .75].map(function (m) { var y = 196 - m * 172; return '<path d="M118 ' + y.toFixed(1) + 'h10" stroke="color-mix(in srgb, var(--deep) 40%, transparent)" stroke-width="2" stroke-linecap="round"/>'; }).join('') +
      (over ? '<g transform="translate(118 0)"><circle cx="16" cy="16" r="15" fill="#ffc83d"/><path d="M9 16l5 5 9-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' : '') + '</svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.goal = S.goal || 2000; S.unit = S.unit || 'ml'; S.drinks = Array.isArray(S.drinks) ? S.drinks : []; S.cups = Array.isArray(S.cups) && S.cups.length === 4 ? S.cups : [150, 250, 330, 500];
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), seed = 11, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }, kinds = ['water', 'water', 'water', 'tea', 'coffee', 'water', 'juice', 'water', 'squash'];
    for (var d = 40; d >= 0; d--) {
      var day = new Date(now - d * DAY), n = d === 0 ? 4 : 5 + Math.floor(rnd() * 4);
      if (d === 12 || d === 27) n = 3;
      for (var i = 0; i < n; i++) { var t = new Date(day); t.setHours(7 + Math.floor(i * 13 / n), Math.floor(rnd() * 59), 0, 0); if (t.getTime() > now - 10 * MIN) continue; S.drinks.push({ id: uid(), t: t.getTime(), ml: [250, 330, 250, 500, 150][Math.floor(rnd() * 5)], k: kinds[Math.floor(rnd() * kinds.length)] }); }
    }
  }

  /* ---------- reading ---------- */
  var amt = function (ml) { return S.unit === 'oz' ? (Math.round(ml / OZ * 10) / 10) + ' fl oz' : Math.round(ml).toLocaleString('en-GB') + ' ml'; };
  var amtN = function (ml) { return S.unit === 'oz' ? String(Math.round(ml / OZ * 10) / 10) : Math.round(ml).toLocaleString('en-GB'); };
  var unitL = function () { return S.unit === 'oz' ? 'fl oz' : 'ml'; };
  function dayTotal(k) { var a = parse(k).getTime(), b = a + DAY; return S.drinks.reduce(function (s, d) { return d.t >= a && d.t < b ? s + d.ml : s; }, 0); }
  function streak() { var n = 0, d = new Date(); if (dayTotal(ymd(d)) < S.goal) d.setDate(d.getDate() - 1); while (dayTotal(ymd(d)) >= S.goal) { n++; d.setDate(d.getDate() - 1); } return n; }

  /* ---------- today ---------- */
  function renderHome() {
    var k = ymd(), tot = dayTotal(k), f = tot / S.goal, left = S.goal - tot;
    $('#home-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var st = streak(); $('#streak').innerHTML = icon('flame') + st + (st === 1 ? ' day' : ' days');
    $('#num').innerHTML = '<b>' + amtN(tot) + '<small>' + unitL() + '</small></b><span>' + (left > 0 ? amt(left) + ' to go of ' + amt(S.goal) : 'Goal of ' + amt(S.goal) + ' reached') + '</span><span class="pct' + (f >= 1 ? ' done' : '') + '">' + Math.round(f * 100) + '%</span>';
    var g = $('#glass'); if (!g.firstChild) g.innerHTML = glass(f); else { var lv = g.querySelector('.level'); if (lv) lv.style.transform = 'translateY(' + (196 - Math.min(1, f) * 172).toFixed(1) + 'px)'; if ((f > 1) !== !!g.querySelector('[transform^="translate(118"]')) g.innerHTML = glass(f); }
    $('#cups').innerHTML = S.cups.map(function (ml, i) { return '<button class="wa-cup" type="button" data-cup="' + i + '">' + cupArt('water', .25 + i * .2) + '<b>' + amtN(ml) + '</b><small>' + unitL() + '</small></button>'; }).join('') ;
    $('#cups').insertAdjacentHTML('beforeend', '');
    $$('#cups [data-cup]').forEach(function (b) { b.onclick = function () { addDrink(S.cups[+b.getAttribute('data-cup')], 'water', b); }; });
    var list = S.drinks.filter(function (d) { return ymd(new Date(d.t)) === k; }).sort(function (a, b) { return b.t - a.t; });
    $('#d-s').textContent = list.length + (list.length === 1 ? ' drink' : ' drinks');
    var addRow = '<button class="wa-row" type="button" id="add-other"><span class="ic" style="--dc:var(--deep)">' + icon('add') + '</span><span class="m"><b>Another drink</b><small>Tea, coffee, juice, any size</small></span></button>';
    $('#list').innerHTML = addRow + list.map(function (d) { var T = TYPES[d.k] || TYPES.water; return '<div class="ui-swipe wa-sw" data-id="' + d.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row wa-row" type="button" data-d="' + d.id + '"><span class="ic" style="--dc:' + T.c + '">' + cupArt(d.k, .7) + '</span><span class="m"><b>' + T.name + '</b><small>' + amt(d.ml) + '</small></span><time>' + hm(d.t) + '</time></button></div>'; }).join('');
    $('#add-other').onclick = function () { openDrink(null); };
    $$('#list [data-d]').forEach(function (b) { b.onclick = function () { openDrink(S.drinks.filter(function (x) { return x.id === b.getAttribute('data-d'); })[0]); }; });
    $$('#list .wa-sw').forEach(function (w) { UI.swipeRow(w, function () { removeDrink(w.getAttribute('data-id')); }); });
    fitGlass();
  }
  // A page fits or scrolls by a real amount, never a few points (16 December: a third drink made today's page give by
  // 9 points). When it would only just spill over, the glass gives up those few points instead. Measured after the
  // kit has trimmed the page's bottom padding, and worked out from the glass's full size, so it never jumps.
  var fitT = 0;
  function fitGlass() {
    clearTimeout(fitT);
    fitT = setTimeout(function () {
      var sc = $('#home .ui-scroll'), g = $('#glass'); if (!sc || !g || !sc.offsetParent) return;
      var full = Math.min(150, innerWidth * 0.38), now = g.getBoundingClientRect().width || full;
      var over = sc.scrollHeight - sc.clientHeight + (full - now) * 1.4;
      var w = over > 0 && over < 60 ? Math.max(96, Math.floor(full - over / 1.4 - 2)) : 0;
      if (Math.abs((w || full) - now) > 0.5) g.style.width = w ? w + 'px' : '';
    }, 120);
  }
  window.addEventListener('resize', fitGlass);
  function addDrink(ml, k, btn) {
    var before = dayTotal(ymd()), d = { id: uid(), t: Date.now(), ml: ml, k: k };
    S.drinks.push(d); save();
    if (btn) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); dropFrom(btn); }
    renderHome();
    var after = dayTotal(ymd());
    UI.toast(before < S.goal && after >= S.goal ? 'Goal reached. Well done.' : '+' + amt(ml) + ' ' + (TYPES[k] || TYPES.water).name.toLowerCase(), { undo: function () { S.drinks = S.drinks.filter(function (x) { return x !== d; }); save(); renderHome(); } });
  }
  // a drop falls from the cup into the glass
  function dropFrom(btn) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var a = btn.getBoundingClientRect(), g = $('#glass').getBoundingClientRect(), el = document.createElement('div');
    el.className = 'wa-drop'; el.innerHTML = '<svg viewBox="0 0 18 24"><path d="M9 1s-8 9-8 14a8 8 0 0 0 16 0C17 10 9 1 9 1z" fill="#1e8fd6"/></svg>';
    el.style.left = (a.left + a.width / 2 - 9) + 'px'; el.style.top = (a.top - 6) + 'px'; document.body.appendChild(el);
    var dx = g.left + g.width / 2 - (a.left + a.width / 2), dy = g.top + g.height * .45 - a.top;
    try { el.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .2 - 50) + 'px) scale(1)', opacity: 1, offset: .35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.4,0,.7,1)' }).onfinish = function () { el.remove(); }; } catch (e) { el.remove(); }
  }
  function removeDrink(id) {
    var i = S.drinks.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var d = S.drinks[i];
    S.drinks.splice(i, 1); save(); renderHome(); if (UI.top() === 'hist') renderHist();
    UI.toast((TYPES[d.k] || TYPES.water).name + ' deleted', { undo: function () { S.drinks.push(d); save(); renderHome(); } });
  }

  /* ---------- a drink ---------- */
  var DK = { d: null, k: 'water', ml: 250 };
  function openDrink(d) {
    DK = { d: d, k: d ? d.k : 'water', ml: d ? d.ml : 250 };
    $('#dk-t').textContent = d ? 'Edit drink' : 'Add a drink'; $('#dk-save').textContent = d ? 'Save' : 'Add';
    $('#dk-when').value = local(d ? d.t : Date.now()); $('#dk-del-w').hidden = !d;
    paintDrink(); UI.sheet('sh-drink');
  }
  function paintDrink() {
    $('#dk-types').innerHTML = Object.keys(TYPES).map(function (k) { return '<button type="button" data-k="' + k + '" class="' + (DK.k === k ? 'on' : '') + '" style="--dc:' + TYPES[k].c + '">' + cupArt(k, .7) + TYPES[k].name + '</button>'; }).join('');
    $$('#dk-types [data-k]').forEach(function (b) { b.onclick = function () { DK.k = b.getAttribute('data-k'); paintDrink(); }; });
    $('#dk-amt').innerHTML = amtN(DK.ml) + '<small>' + unitL() + '</small>';
    var pre = S.unit === 'oz' ? [6, 8, 12, 16, 20] : [150, 250, 330, 500, 750];
    $('#dk-pre').innerHTML = pre.map(function (p) { var ml = S.unit === 'oz' ? p * OZ : p; return '<button class="ui-chip' + (Math.abs(DK.ml - ml) < 1 ? ' on' : '') + '" type="button" data-ml="' + ml + '">' + p + ' ' + unitL() + '</button>'; }).join('');
    $$('#dk-pre [data-ml]').forEach(function (b) { b.onclick = function () { DK.ml = +b.getAttribute('data-ml'); paintDrink(); }; });
  }
  $('#dk-m').innerHTML = icon('minus'); $('#dk-p').innerHTML = icon('add');
  $('#dk-m').onclick = function () { DK.ml = Math.max(S.unit === 'oz' ? OZ : 25, DK.ml - (S.unit === 'oz' ? OZ : 25)); paintDrink(); };
  $('#dk-p').onclick = function () { DK.ml = Math.min(2000, DK.ml + (S.unit === 'oz' ? OZ : 25)); paintDrink(); };
  $('#dk-cancel').onclick = function () { UI.close('sh-drink'); };
  $('#dk-save').onclick = function () {
    var t = new Date($('#dk-when').value).getTime(); if (!isFinite(t)) t = Date.now();
    if (t > Date.now() + MIN) { UI.need('#dk-when', 'That is in the future'); return; }
    if (DK.d) { DK.d.k = DK.k; DK.d.ml = Math.round(DK.ml); DK.d.t = t; save(); UI.close('sh-drink'); renderHome(); if (UI.top() === 'hist') renderHist(); UI.toast('Saved'); return; }
    UI.close('sh-drink'); if (Math.abs(t - Date.now()) < 2 * MIN) addDrink(Math.round(DK.ml), DK.k, null); else { S.drinks.push({ id: uid(), t: t, ml: Math.round(DK.ml), k: DK.k }); save(); renderHome(); UI.toast('Added at ' + hm(t)); }
  };
  $('#dk-del').onclick = function () { var id = DK.d.id; UI.close('sh-drink'); removeDrink(id); };

  /* ---------- history ---------- */
  var M = new Date(); M.setDate(1);
  function renderHist() {
    var all = S.drinks, days = {}; all.forEach(function (d) { var k = ymd(new Date(d.t)); days[k] = (days[k] || 0) + d.ml; });
    var keys = Object.keys(days), hit = keys.filter(function (k) { return days[k] >= S.goal; }).length;
    var best = 0, run = 0, d = new Date(); d.setDate(d.getDate() - 400); for (var i = 0; i <= 400; i++) { var k = ymd(d); if ((days[k] || 0) >= S.goal) { run++; best = Math.max(best, run); } else if (k !== ymd()) run = 0; d.setDate(d.getDate() + 1); }
    var last30 = 0, n30 = 0; for (var j = 0; j < 30; j++) { var v = days[ymd(new Date(Date.now() - j * DAY))]; if (v) { last30 += v; n30++; } }
    $('#h-sub').textContent = keys.length ? 'Goal reached on ' + hit + ' of ' + keys.length + ' days' : 'Your days show here';
    $('#h-figs').innerHTML = '<div class="wa-fig"><b>' + streak() + '</b><span>days in a row</span></div><div class="wa-fig"><b>' + best + '</b><span>best run</span></div><div class="wa-fig"><b>' + (n30 ? amtN(last30 / n30) : '—') + '</b><span>' + unitL() + ' a day, 30 days</span></div>';
    var items = []; for (var w = 6; w >= 0; w--) { var dd = new Date(Date.now() - w * DAY), tk = ymd(dd), tv = days[tk] || 0; items.push({ label: w === 0 ? 'Today' : dd.toLocaleDateString('en-GB', { weekday: 'short' }), v: S.unit === 'oz' ? tv / OZ : tv, parts: [{ v: 1, color: tv >= S.goal ? 'var(--deep)' : 'var(--aqua)' }] }); }
    UI.bars($('#h7'), { items: items, goal: S.unit === 'oz' ? S.goal / OZ : S.goal, goalLabel: 'Goal', fmt: function (v) { return Math.round(v) + ' ' + unitL(); }, height: 130 });
    var sum7 = items.reduce(function (s, x) { return s + x.v; }, 0); $('#h7-s').textContent = 'About ' + amtN((S.unit === 'oz' ? sum7 * OZ : sum7) / 7) + ' ' + unitL() + ' a day';
    renderCal(days);
    var mix = {}, tot = 0; all.forEach(function (x) { if (Date.now() - x.t < 30 * DAY) { mix[x.k] = (mix[x.k] || 0) + x.ml; tot += x.ml; } });
    var ks = Object.keys(mix).sort(function (a, b) { return mix[b] - mix[a]; });
    $('#h-mix').innerHTML = ks.length ? ks.map(function (k) { var T = TYPES[k] || TYPES.water; return '<div class="wa-row"><span class="ic" style="--dc:' + T.c + '">' + cupArt(k, .7) + '</span><span class="m"><b>' + T.name + '</b><small>' + amt(mix[k]) + '</small></span><time>' + Math.round(mix[k] / tot * 100) + '%</time></div>'; }).join('') : '<div class="wa-none">Nothing in the last 30 days.</div>';
  }
  function renderCal(days) {
    var y = M.getFullYear(), m = M.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), today = ymd(), html = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<i>' + x + '</i>'; }).join('');
    for (var b = 0; b < first; b++) html += '<span class="blank"></span>';
    for (var i = 1; i <= n; i++) { var k = ymd(new Date(y, m, i)), v = days[k] || 0, p = Math.min(100, Math.round(v / S.goal * 100)); html += '<span class="' + (k > today ? 'fut' : v >= S.goal ? 'hit' : '') + '" style="--p:' + p + '" title="' + (v ? amt(v) : 'Nothing') + '"><b>' + i + '</b></span>'; }
    $('#cal').innerHTML = html; $('#m-lab').textContent = M.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var now = new Date(); $('#m-next').disabled = y === now.getFullYear() && m === now.getMonth(); $('#m-next').style.opacity = $('#m-next').disabled ? .3 : 1;
  }
  $('#m-prev').innerHTML = icon('back'); $('#m-next').innerHTML = icon('forward');
  $('#m-prev').onclick = function () { M.setMonth(M.getMonth() - 1); renderHist(); };
  $('#m-next').onclick = function () { var now = new Date(); if (M.getFullYear() === now.getFullYear() && M.getMonth() === now.getMonth()) return; M.setMonth(M.getMonth() + 1); renderHist(); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#s-goal-v').textContent = amt(S.goal); $('#s-cups-v').textContent = S.cups.map(amtN).join(', ');
    $$('#s-unit [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.unit); b.onclick = function () { S.unit = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  }
  var GL = 2000;
  $('#s-goal').onclick = function () { GL = S.goal; $('#gl-kg').value = ''; $('#gl-calc').hidden = true; paintGoal(); UI.sheet('sh-goal'); };
  function paintGoal() {
    $('#gl-amt').innerHTML = amtN(GL) + '<small>' + unitL() + '</small>';
    $('#gl-pre').innerHTML = [1500, 2000, 2500, 3000].map(function (v) { return '<button class="ui-chip' + (GL === v ? ' on' : '') + '" type="button" data-g="' + v + '">' + amt(v) + '</button>'; }).join('');
    $$('#gl-pre [data-g]').forEach(function (b) { b.onclick = function () { GL = +b.getAttribute('data-g'); paintGoal(); }; });
  }
  $('#gl-m').innerHTML = icon('minus'); $('#gl-p').innerHTML = icon('add');
  $('#gl-m').onclick = function () { GL = Math.max(1000, GL - 100); paintGoal(); };
  $('#gl-p').onclick = function () { GL = Math.min(5000, GL + 100); paintGoal(); };
  $('#gl-kg').addEventListener('input', function () {
    var kg = parseFloat(this.value), c = $('#gl-calc');
    if (!(kg >= 25 && kg <= 250)) { c.hidden = true; return; }
    var ml = Math.max(1500, Math.min(3500, Math.round(kg * 33 / 50) * 50)); GL = ml; paintGoal();
    c.hidden = false; c.textContent = 'About ' + amt(ml) + ' a day, a common rule of thumb (around 33 ml per kg). Drink more when it is hot or you exercise.';
  });
  $('#gl-cancel').onclick = function () { UI.close('sh-goal'); };
  $('#gl-save').onclick = function () { S.goal = GL; save(); UI.close('sh-goal'); renderSet(); renderHome(); UI.toast('Goal: ' + amt(GL)); };
  $('#s-cups').onclick = function () {
    $('#cp-list').innerHTML = S.cups.map(function (ml, i) { return '<span class="wa-lab"' + (i ? '' : ' style="margin-top:0"') + '>Cup ' + (i + 1) + ', ml</span><input class="ui-input" type="number" inputmode="numeric" min="25" max="2000" data-cp="' + i + '" value="' + Math.round(ml) + '">'; }).join('');
    UI.sheet('sh-cups');
  };
  $('#cp-cancel').onclick = function () { UI.close('sh-cups'); };
  $('#cp-save').onclick = function () {
    var vals = $$('#cp-list [data-cp]').map(function (i) { return parseInt(i.value, 10); }), bad = vals.findIndex(function (v) { return !(v >= 25 && v <= 2000); });
    if (bad >= 0) { UI.need($$('#cp-list [data-cp]')[bad], 'Each cup is 25 to 2,000 ml'); return; }
    S.cups = vals.sort(function (a, b) { return a - b; }); save(); UI.close('sh-cups'); renderSet(); renderHome(); UI.toast('Cups saved');
  };
  $('#s-copy').onclick = function () {
    var rows = ['When,Drink,ml'].concat(S.drinks.slice().sort(function (a, b) { return a.t - b.t; }).map(function (d) { return local(d.t).replace('T', ' ') + ',' + (TYPES[d.k] || TYPES.water).name + ',' + d.ml; }));
    try { navigator.clipboard.writeText(rows.join('\\n')); UI.toast('Copied ' + S.drinks.length + ' drinks'); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S.drinks = []; save(); renderSet(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderSet(); renderHome(); } });
  };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'hist') renderHist(); else if (to === 'set') renderSet(); else renderHome(); UI.show(to); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};