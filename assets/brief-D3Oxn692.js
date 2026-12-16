var e=`<!doctype html>
<!-- NAME: Morning Brief
IDEA: Your morning on one page: the weather where you are and the next hours, the few things you want done today, the headlines, this day in history, money rates and a word to learn.
SHORT: Your morning on one page
PALETTE: #f6f4ef, #2f6fd6, #ffffff, #17181c, #f2a93b
MODEL: Apple News Today, Apple Weather, Morning Brew -->
<html lang="en" data-seed="#2f6fd6" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1" data-pin="bg:#f6f4ef">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f4ef">
<title>Morning Brief</title>
<script type="application/json" id="ui-features">
[
{"id":"news","label":"Headlines","say":"The day's top stories, a line or two each","icon":"note","hide":"[data-f~=news]"},
{"id":"otd","label":"On this day","say":"What happened on this date in history","icon":"clock","hide":"[data-f~=otd]"},
{"id":"money","label":"Money","say":"The pound against the dollar and euro, and Bitcoin","icon":"coin","hide":"[data-f~=money], .ui-section:has(#st-cur)"},
{"id":"tech","label":"Tech","say":"The three most talked-about tech stories","icon":"bolt","hide":"[data-f~=tech]"},
{"id":"word","label":"Word of the day","say":"A new word each morning, with what it means","icon":"book","hide":"[data-f~=word]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --sun: #f2a93b; }
.mb-in { max-width: 720px; margin: 0 auto; }
.mb-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.mb-top p { margin: 0 0 2px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.mb-top h1 { margin: 0; }
.mb-top .acts { display: flex; gap: 10px; flex: none; margin-bottom: 2px; }
.mb-sec { margin-top: 28px; }
.mb-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 10px; }
.mb-sh h2 { margin: 0; font: 800 21px/26px var(--ui-display); letter-spacing: -0.015em; }
.mb-sh span { font: 500 14px/18px var(--ui-font); color: var(--ink3); white-space: nowrap; }

/* the weather, in the colour of the sky */
.mb-wx { --sky1: #4f8fe6; --sky2: #8fc1f5; margin: 16px var(--side) 0; padding: 16px 16px 14px; border-radius: 26px; color: #fff; background: linear-gradient(165deg, var(--sky1), var(--sky2)); position: relative; overflow: hidden; display: block; width: calc(100% - 2 * var(--side)); text-align: left; box-shadow: 0 14px 34px -18px var(--sky1); }
.mb-wx[data-k=cloud], .mb-wx[data-k=fog] { --sky1: #6e7f96; --sky2: #a9b6c7; }
.mb-wx[data-k=rain], .mb-wx[data-k=drizzle] { --sky1: #4b6585; --sky2: #8098b6; }
.mb-wx[data-k=snow] { --sky1: #7f9cc0; --sky2: #c3d3e6; }
.mb-wx[data-k=storm] { --sky1: #3d4660; --sky2: #6c7591; }
.mb-wx[data-night] { --sky1: #1d2a54; --sky2: #3b4f86; }
.mb-wx-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font: 600 15px/20px var(--ui-font); opacity: .95; }
.mb-wx-head span { display: flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mb-wx-head svg { width: 16px; height: 16px; flex: none; }
.mb-wx-head small { font: 500 13px/18px var(--ui-font); opacity: .85; flex: none; }
.mb-wx-main { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 6px; }
.mb-wx-t { font: 300 76px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.mb-wx-art { width: 96px; height: 96px; flex: none; }
.mb-wx-line { margin-top: 4px; font: 600 17px/22px var(--ui-font); }
.mb-wx-line small { display: block; font: 500 14px/19px var(--ui-font); opacity: .88; margin-top: 2px; }
.mb-hours { display: flex; gap: 4px; margin: 14px -6px 0; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, .25); overflow-x: auto; scrollbar-width: none; }
.mb-hours::-webkit-scrollbar { display: none; }
.mb-hour { flex: 0 0 52px; display: flex; flex-direction: column; align-items: center; gap: 4px; font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.mb-hour small { font: 500 12px/16px var(--ui-font); opacity: .85; }
.mb-hour svg { width: 28px; height: 28px; }
.mb-hour em { font-style: normal; font: 600 11px/14px var(--ui-font); color: #cfe6ff; min-height: 14px; }
.mb-wx-foot { display: flex; justify-content: space-between; margin-top: 12px; font: 500 13px/18px var(--ui-font); opacity: .9; }
.mb-wx-foot b { display: block; font: 700 15px/20px var(--ui-font); }
.mb-where { margin: 16px var(--side) 0; padding: 18px; border-radius: 26px; background: var(--surface); box-shadow: var(--shadow); }
.mb-where h3 { margin: 10px 0 4px; font: 800 20px/25px var(--ui-display); }
.mb-where p { margin: 0 0 12px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.mb-where svg.art { width: 72px; height: 56px; display: block; }

/* your day: a few things, ticked off */
.mb-day { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); padding: 4px 0; }
.mb-task { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 52px; }
.mb-task + .mb-task { border-top: 1px solid var(--line); }
.mb-tick { width: 26px; height: 26px; flex: none; border-radius: 50%; border: 2px solid var(--ink3); display: grid; place-items: center; color: #fff; transition: background var(--t-tick) linear, border-color var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.mb-tick svg { width: 16px; height: 16px; opacity: 0; }
.mb-task.done .mb-tick { background: var(--good); border-color: var(--good); transform: scale(1.04); }
.mb-task.done .mb-tick svg { opacity: 1; }
.mb-task b { flex: 1; min-width: 0; font: 500 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.mb-task.done b { color: var(--ink3); text-decoration: line-through; }
.mb-task small { display: block; font: 500 12px/16px var(--ui-font); color: var(--warn); margin-top: 1px; text-decoration: none; }
.mb-task .x { width: 32px; height: 32px; flex: none; display: grid; place-items: center; color: var(--ink3); border-radius: 10px; }
.mb-task .x svg { width: 16px; height: 16px; }
.mb-task.gone { justify-content: space-between; color: var(--ink2); font: 500 15px/20px var(--ui-font); }
.mb-task.gone button { height: 34px; padding: 0 14px; border-radius: 17px; background: var(--accent-soft); color: var(--accent); font: 600 15px/1 var(--ui-font); }
.mb-add { display: flex; align-items: center; gap: 10px; padding: 6px 8px 6px 14px; }
.mb-add + .mb-task, .mb-task + .mb-add { border-top: 1px solid var(--line); }
.mb-add svg { width: 20px; height: 20px; color: var(--accent); flex: none; }
.mb-add input { flex: 1; min-width: 0; height: 40px; border: 0; background: transparent; font: 400 16px/21px var(--ui-font); color: var(--ink); outline: none; }

/* headlines */
.mb-news { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.mb-story { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; padding: 14px; text-align: left; color: var(--ink); width: 100%; }
.mb-story + .mb-story { border-top: 1px solid var(--line); }
.mb-story i { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; font-style: normal; font: 800 15px/1 var(--ui-display); color: var(--accent); background: color-mix(in srgb, var(--accent) 12%, var(--surface)); }
.mb-story span { font: 500 15.5px/21px var(--ui-font); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.mb-story:active { background: var(--fill); }
.mb-story:first-child span { font: 700 17px/23px var(--ui-font); -webkit-line-clamp: 4; }

/* on this day */
.mb-otd { margin: 0 var(--side); padding: 16px; border-radius: 20px; background: color-mix(in srgb, var(--sun) 14%, var(--surface)); box-shadow: var(--shadow); }
.mb-otd b { display: block; font: 800 30px/1 var(--ui-display); letter-spacing: -0.02em; color: color-mix(in srgb, var(--sun) 70%, #5a3a00); }
.mb-otd p { margin: 8px 0 0; font: 500 16px/22px var(--ui-font); }
.mb-otd .more { margin-top: 12px; padding-top: 12px; border-top: 1px solid color-mix(in srgb, var(--sun) 30%, transparent); font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.mb-otd .more em { font-style: normal; font-weight: 700; color: var(--ink); margin-right: 6px; }

/* money */
.mb-money { margin: 0 var(--side); display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.mb-rate { padding: 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--shadow); min-width: 0; }
.mb-rate small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-rate b { display: block; margin-top: 4px; font: 800 19px/24px var(--ui-display); letter-spacing: -0.01em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-rate em { display: block; font-style: normal; font: 600 12px/16px var(--ui-font); color: var(--ink3); margin-top: 2px; }
.mb-rate em.up { color: var(--good); } .mb-rate em.dn { color: var(--bad); }

/* tech */
.mb-tech { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); }
.mb-ti { display: flex; gap: 12px; padding: 13px 14px; align-items: flex-start; }
.mb-ti + .mb-ti { border-top: 1px solid var(--line); }
.mb-ti b { flex: 1; min-width: 0; font: 600 15px/20px var(--ui-font); }
.mb-ti small { flex: none; font: 600 12px/18px var(--ui-font); color: var(--ink3); white-space: nowrap; display: flex; align-items: center; gap: 3px; }
.mb-ti small svg { width: 13px; height: 13px; }

/* word of the day */
.mb-word { margin: 0 var(--side); padding: 18px; border-radius: 20px; background: var(--ink); color: var(--bg); }
.mb-word h3 { margin: 0; font: 700 32px/1.1 Georgia, 'Times New Roman', serif; letter-spacing: -0.01em; }
.mb-word .ph { margin-top: 4px; font: 500 14px/18px var(--ui-font); opacity: .7; }
.mb-word .pt { margin-top: 12px; font: 700 12px/16px var(--ui-font); opacity: .6; }
.mb-word p { margin: 4px 0 0; font: 500 16px/22px var(--ui-font); }
.mb-word .eg { margin-top: 8px; font: italic 500 15px/21px var(--ui-font); opacity: .75; }
.mb-word .say { margin-top: 12px; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px; border-radius: 17px; background: color-mix(in srgb, var(--bg) 16%, transparent); color: var(--bg); font: 600 14px/1 var(--ui-font); }
.mb-word .say svg { width: 16px; height: 16px; }

.mb-src { margin: 26px var(--side) 0; font: 500 12px/17px var(--ui-font); color: var(--ink3); text-align: center; }
.mb-skel { height: 64px; margin: 0 var(--side); border-radius: 20px; background: linear-gradient(90deg, var(--fill) 0%, var(--fill2) 50%, var(--fill) 100%); background-size: 200% 100%; animation: mb-shim 1.4s linear infinite; }
@keyframes mb-shim { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.mb-off { margin: 0 var(--side); padding: 14px 16px; border-radius: 18px; background: var(--fill); font: 500 14px/20px var(--ui-font); color: var(--ink2); }

/* the week ahead, and finding a place */
.mb-days { display: grid; grid-template-columns: minmax(0, 1fr); }
.mb-dayrow { display: grid; grid-template-columns: 52px 36px 40px minmax(0, 1fr) 40px; align-items: center; gap: 8px; padding: 11px 0; font: 600 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.mb-dayrow + .mb-dayrow { border-top: 1px solid var(--line); }
.mb-dayrow .ic { display: flex; flex-direction: column; align-items: center; }
.mb-dayrow svg { width: 32px; height: 32px; display: block; }
.mb-dayrow .lo { color: var(--ink3); text-align: right; }
.mb-dayrow .bar { height: 6px; border-radius: 3px; background: var(--fill2); position: relative; }
.mb-dayrow .bar i { position: absolute; top: 0; bottom: 0; border-radius: 3px; background: linear-gradient(90deg, #6fb6f2, #f2a93b); }
.mb-dayrow .rain { display: block; font: 600 11px/14px var(--ui-font); color: #3a87d6; }
.mb-places { margin-top: 10px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.mb-place { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: var(--fill); text-align: left; color: var(--ink); width: 100%; }
.mb-place svg { width: 18px; height: 18px; color: var(--accent); flex: none; }
.mb-place b { display: block; font: 600 16px/20px var(--ui-font); }
.mb-place small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.mb-read p { font: 500 17px/25px var(--ui-font); margin: 6px 0 0; }
.mb-read small { display: block; margin-top: 14px; font: 500 13px/18px var(--ui-font); color: var(--ink3); }
@media (prefers-reduced-motion: reduce) { .mb-skel { animation: none; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll" id="home-scroll"><div class="mb-in">
      <div class="mb-top"><div style="min-width:0"><p id="h-date"></p><h1 class="ui-largetitle" id="h-hello">Good morning</h1></div><div class="acts"><button class="ui-roundbtn" type="button" id="h-refresh" aria-label="Refresh"></button><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div></div>
      <div id="wx"></div>
      <div class="mb-sec"><div class="mb-sh"><h2>Your day</h2><span id="d-s"></span></div><div class="mb-day" id="day"></div></div>
      <div class="mb-sec" data-f="news"><div class="mb-sh"><h2>Headlines</h2><span id="n-s"></span></div><div id="news"></div></div>
      <div class="mb-sec" data-f="otd"><div class="mb-sh"><h2>On this day</h2><span id="o-s"></span></div><div id="otd"></div></div>
      <div class="mb-sec" data-f="money"><div class="mb-sh"><h2>Money</h2><span id="m-s"></span></div><div id="money"></div></div>
      <div class="mb-sec" data-f="tech"><div class="mb-sh"><h2>Tech</h2><span>Most talked about</span></div><div id="tech"></div></div>
      <div class="mb-sec" data-f="word"><div class="mb-sh"><h2>Word of the day</h2><span id="w-s"></span></div><div id="word"></div></div>
      <p class="mb-src" id="src"></p>
    </div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your morning, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="mb-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-place"><span class="ui-row-main"><span class="ui-row-title">Your place</span><span class="ui-row-sub" id="st-place-s"></span></span></button>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Temperature</h3></div><div class="ui-pad"><div class="ui-seg" id="st-temp"><button type="button" data-v="c">°C</button><button type="button" data-v="f">°F</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Your money</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="GBP">£ Pounds</button><button type="button" data-v="USD">$ Dollars</button><button type="button" data-v="EUR">€ Euros</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Carry over what's left</span><span class="ui-row-sub">Things not done yesterday come back today</span></span><button class="ui-switch" type="button" role="switch" id="st-carry" aria-label="Carry over what's left"></button></div>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Your place, your list and everything kept in this app. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
    </div></div>
  </section>
</div>

<!-- finding their place -->
<div class="ui-sheet" id="sh-place" hidden role="dialog" aria-label="Your place">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-place">Cancel</button><h2>Your place</h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="pl-q" type="search" autocomplete="off" placeholder="A town or city, like Leeds">
    <div class="mb-places" id="pl-list"></div>
    <div style="height:12px"></div>
  </div></div>
</div>

<!-- the week ahead -->
<div class="ui-sheet" id="sh-week" hidden role="dialog" aria-label="The week ahead">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="wk-t">The week ahead</h2><button class="ui-navbtn" type="button" data-close="sh-week">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><div class="mb-days" id="wk-list"></div><p class="mb-src" style="margin:14px 0 4px">From Open-Meteo</p></div></div>
</div>

<!-- one story -->
<div class="ui-sheet" id="sh-read" hidden role="dialog" aria-label="The story">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="rd-t">Headline</h2><button class="ui-navbtn" type="button" data-close="sh-read">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad mb-read" id="rd-body"></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'brief:v1', host = window.host || null;
  var can = function () { return !!(host && typeof host.web === 'function'); };
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var DEMO = root.getAttribute('data-demo') === '1';

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ temp: 'c', cur: 'GBP', carry: true }, S.set || {});
  S.place = S.place && typeof S.place === 'object' ? S.place : null;
  S.day = S.day && typeof S.day === 'object' ? S.day : { date: '', items: [] };
  S.cache = S.cache && typeof S.cache === 'object' ? S.cache : {};
  var save = function () { UI.store.set(KEY, S); };

  /* ---------- example content, for a look at it only ---------- */
  if (DEMO && !S.place) {
    S.place = { name: 'Leeds', region: 'England', country: 'United Kingdom', lat: 53.8, lon: -1.55 };
    var hr = new Date().getHours(), hours = [], kinds = ['partly', 'partly', 'cloud', 'cloud', 'drizzle', 'rain', 'cloud', 'partly', 'clear', 'clear', 'clear', 'clear'];
    for (var i = 0; i < 24; i++) hours.push({ time: ('0' + ((hr + i) % 24)).slice(-2) + ':00', temp: Math.round(6 + 4 * Math.sin((hr + i - 9) / 24 * Math.PI * 2)), rain: [5, 5, 15, 30, 55, 70, 40, 15, 5, 0, 0, 0][i % 12], kind: kinds[i % 12] });
    var dd = [['partly', 9, 3, 20], ['rain', 8, 4, 80], ['cloud', 7, 2, 30], ['clear', 6, -1, 0], ['snow', 3, -2, 60], ['partly', 5, 0, 10], ['clear', 7, 1, 0]], days = [];
    for (var j = 0; j < 7; j++) { var dt = new Date(); dt.setDate(dt.getDate() + j); days.push({ date: ymd(dt), kind: dd[j][0], text: '', hi: dd[j][1], lo: dd[j][2], rain: dd[j][3], sunrise: '08:18', sunset: '15:47' }); }
    S.cache.wx = { at: Date.now() - 6 * 6e4, v: { now: { temp: 7, feels: 4, kind: 'partly', text: 'Partly cloudy', wind: 14, day: true }, hours: hours, days: days } };
    S.cache.news = { at: Date.now() - 20 * 6e4, v: { items: [
      { text: 'Heavy snow is forecast across northern England and Scotland this weekend, with travel warnings in place for high roads and rail lines.' },
      { text: 'A new survey finds more people are walking or cycling to work than at any time in the last ten years.' },
      { text: 'Scientists report a promising early result for a vaccine against a common winter virus in young children.' },
      { text: 'The national football team names a young squad for its spring friendlies.' },
      { text: 'A deep-sea expedition photographs a species of glowing squid never seen alive before.' }
    ], onthisday: [{ year: 1773, text: 'A crowd in Boston throws a cargo of tea into the harbour in a protest over taxes.' }, { year: 1903, text: 'The first air-conditioned theatre opens to the public.' }, { year: 1998, text: 'A space probe sends back its first close photographs of a distant moon.' }] } };
    S.cache.money = { at: Date.now() - 40 * 6e4, v: { rates: { USD: 1.268, EUR: 1.203 }, btc: { price: 74120, change24h: 1.8 } } };
    S.cache.tech = { at: Date.now() - 30 * 6e4, v: { items: [{ title: 'A tiny open-source text editor that fits in a single file', points: 812 }, { title: 'How a small team rebuilt their search in a weekend', points: 640 }, { title: 'Show: a pocket synthesiser made from a calculator', points: 455 }] } };
    S.day = { date: ymd(new Date()), items: [{ id: uid(), t: 'Reply to the landlord about the boiler', done: true }, { id: uid(), t: 'Book a haircut', done: false }, { id: uid(), t: 'Pick up a birthday card for Mum', done: false, carried: true }] };
    save();
  }

  /* ---------- weather drawings ---------- */
  function wxArt(kind, day, light) {
    var sun = '<circle cx="30" cy="26" r="11" fill="#ffd15c"/><g stroke="#ffd15c" stroke-width="3.2" stroke-linecap="round"><path d="M30 6v5M30 41v5M10 26h5M45 26h5M15.9 11.9l3.5 3.5M40.6 36.6l3.5 3.5M15.9 40.1l3.5-3.5M40.6 15.4l3.5-3.5"/></g>';
    var moon = '<path d="M38 12a15 15 0 1 0 8 26 12 12 0 1 1-8-26z" fill="#f4eecb"/>';
    var cloud = function (x, y, c) { return '<path d="M' + (x + 8) + ' ' + (y + 22) + 'h28a10 10 0 0 0 0-20 13 13 0 0 0-25-3A10 10 0 0 0 ' + (x + 8) + ' ' + (y + 22) + 'z" fill="' + c + '"/>'; };
    // on a light page the clouds are grey and the rain a deeper blue, or they would vanish
    var CL = light ? '#c3cedb' : '#ffffff', CS = light ? '#9aa7b8' : '#c9cfdc';
    var drops = '<g stroke="' + (light ? '#3a87d6' : '#9fd0ff') + '" stroke-width="3.2" stroke-linecap="round"><path d="M24 50l-3 7M34 50l-3 7M44 50l-3 7"/></g>';
    var snow = '<g fill="' + (light ? '#8fb3d9' : '#fff') + '"><circle cx="22" cy="53" r="2.6"/><circle cx="33" cy="56" r="2.6"/><circle cx="44" cy="53" r="2.6"/></g>';
    var bolt = '<path d="M35 44l-8 12h7l-4 10 11-14h-7l4-8z" fill="#ffd15c"/>';
    var body;
    if (kind === 'clear') body = day ? sun : moon;
    else if (kind === 'partly') body = (day ? '<g transform="translate(6 -4) scale(.85)">' + sun + '</g>' : '<g transform="translate(6 -4) scale(.85)">' + moon + '</g>') + cloud(10, 22, CL);
    else if (kind === 'fog') body = cloud(10, 14, light ? '#cfd8e3' : '#e6ecf3') + '<g stroke="' + (light ? '#cfd8e3' : '#e6ecf3') + '" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M14 46h36M20 54h28"/></g>';
    else body = cloud(10, 16, kind === 'storm' ? CS : CL) + (kind === 'snow' ? snow : kind === 'storm' ? bolt : drops);
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + body + '</svg>';
  }
  var KIND_TEXT = { clear: 'Clear', partly: 'Partly cloudy', cloud: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', storm: 'Thunder' };
  var tC = function (c) { return c == null ? '–' : S.set.temp === 'f' ? Math.round(c * 9 / 5 + 32) : Math.round(c); };
  var ago = function (at) { var m = Math.round((Date.now() - at) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };

  /* ---------- the page ---------- */
  function hello() {
    var h = new Date().getHours();
    $('#h-hello').textContent = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    $('#h-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  }
  function renderWx() {
    var el = $('#wx');
    if (!S.place) {
      el.innerHTML = '<div class="mb-where"><svg class="art" viewBox="0 0 72 56" aria-hidden="true"><circle cx="26" cy="22" r="12" fill="#ffd15c"/><path d="M18 46h38a11 11 0 0 0 0-22 14 14 0 0 0-27-2 11 11 0 0 0-11 24z" fill="#cfe2fb"/></svg><h3>Where are you?</h3><p>For the weather where you are each morning.</p><button class="ui-btn block" type="button" id="wx-set">' + icon('search') + ' Find my town</button></div>';
      $('#wx-set').onclick = openPlace; return;
    }
    var c = S.cache.wx, v = c && c.v;
    if (!v || !v.now) { el.innerHTML = can() ? '<div class="mb-skel" style="height:220px;margin-top:16px"></div>' : '<div class="mb-off" style="margin-top:16px">The weather comes in when this app runs inside Everything.</div>'; return; }
    var now = v.now, d0 = (v.days || [])[0] || {}, k = now.kind || 'cloud', night = now.day === false;
    var hrs = (v.hours || []).slice(0, 12).map(function (h, i) { var hn = +String(h.time).slice(0, 2), isDay = hn >= 7 && hn < 17; return '<div class="mb-hour"><small>' + (i ? esc(h.time) : 'Now') + '</small>' + wxArt(h.kind, isDay) + '<b>' + tC(h.temp) + '°</b><em>' + (h.rain >= 20 ? h.rain + '%' : '') + '</em></div>'; }).join('');
    el.innerHTML = '<button class="mb-wx" type="button" id="wx-open" data-k="' + esc(k) + '"' + (night ? ' data-night' : '') + '>' +
      '<div class="mb-wx-head"><span>' + icon('home') + esc(S.place.name) + '</span><small>' + ago(c.at) + '</small></div>' +
      '<div class="mb-wx-main"><div class="mb-wx-t">' + tC(now.temp) + '°</div><div class="mb-wx-art">' + wxArt(k, !night) + '</div></div>' +
      '<div class="mb-wx-line">' + esc(now.text || KIND_TEXT[k] || '') + '<small>High ' + tC(d0.hi) + '°, low ' + tC(d0.lo) + '°' + (d0.rain >= 20 ? ', ' + d0.rain + '% chance of rain' : '') + '</small></div>' +
      '<div class="mb-hours">' + hrs + '</div>' +
      '<div class="mb-wx-foot"><span>Feels like<b>' + tC(now.feels) + '°</b></span><span>Wind<b>' + Math.round(now.wind || 0) + ' km/h</b></span><span>Sunrise<b>' + esc(d0.sunrise || '–') + '</b></span><span>Sunset<b>' + esc(d0.sunset || '–') + '</b></span></div></button>';
    $('#wx-open').onclick = openWeek;
  }
  function openWeek() {
    var v = S.cache.wx && S.cache.wx.v; if (!v) return;
    var ds = v.days || [], lo = Math.min.apply(null, ds.map(function (d) { return d.lo; })), hi = Math.max.apply(null, ds.map(function (d) { return d.hi; })), span = Math.max(1, hi - lo);
    $('#wk-t').textContent = S.place ? S.place.name : 'The week ahead';
    $('#wk-list').innerHTML = ds.map(function (d, i) {
      var name = i === 0 ? 'Today' : new Date(d.date + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' });
      return '<div class="mb-dayrow"><span>' + name + '</span><span class="ic">' + wxArt(d.kind, true, true) + (d.rain >= 20 ? '<span class="rain">' + d.rain + '%</span>' : '') + '</span><span class="lo">' + tC(d.lo) + '°</span><span class="bar"><i style="left:' + ((d.lo - lo) / span * 100).toFixed(1) + '%;right:' + ((hi - d.hi) / span * 100).toFixed(1) + '%"></i></span><span>' + tC(d.hi) + '°</span></div>';
    }).join('');
    UI.sheet('sh-week');
  }

  /* your day: a few things, ticked off; what is left of yesterday comes back */
  function dayRoll() {
    var t = ymd(new Date());
    if (S.day.date === t) return;
    var left = S.set.carry ? (S.day.items || []).filter(function (x) { return !x.done; }).map(function (x) { return Object.assign({}, x, { carried: true }); }) : [];
    S.day = { date: t, items: left }; save();
  }
  var GONE = {}, goneT = 0; // things just removed: an undo row stays in their place for a few seconds
  function renderDay() {
    dayRoll();
    var now = Date.now(); Object.keys(GONE).forEach(function (id) { if (now - GONE[id].t > 4500) delete GONE[id]; });
    var items = S.day.items, done = items.filter(function (x) { return x.done; }).length, rows = items.map(function (x) { return { x: x }; });
    Object.keys(GONE).forEach(function (id) { var g = GONE[id]; rows.splice(Math.min(g.i, rows.length), 0, { g: g, id: id }); });
    $('#d-s').textContent = items.length ? done + ' of ' + items.length + ' done' : '';
    $('#day').innerHTML = rows.map(function (o) { if (o.g) return '<div class="mb-task gone" data-gone="' + o.id + '"><span>Removed</span><button type="button" data-undo>Undo</button></div>'; var x = o.x; return '<div class="mb-task' + (x.done ? ' done' : '') + '" data-id="' + x.id + '"><button class="mb-tick" type="button" data-tick aria-label="' + (x.done ? 'Not done yet' : 'Done') + '">' + icon('check') + '</button><b>' + esc(x.t) + (x.carried && !x.done ? '<small>From yesterday</small>' : '') + '</b><button class="x" type="button" data-x aria-label="Remove">' + icon('close') + '</button></div>'; }).join('') +
      '<label class="mb-add">' + icon('add') + '<input id="d-new" type="text" maxlength="80" enterkeyhint="done" placeholder="' + (items.length ? 'Something else today' : 'What do you want done today?') + '"></label>';
    $$('#day [data-tick]').forEach(function (b) { b.onclick = function () { var x = itemOf(b); x.done = !x.done; save(); renderDay(); if (x.done && S.day.items.every(function (y) { return y.done; })) UI.toast('All done for today'); }; });
    $$('#day [data-x]').forEach(function (b) { b.onclick = function () { var x = itemOf(b), i = S.day.items.indexOf(x); S.day.items.splice(i, 1); save(); GONE[x.id] = { x: x, i: i, t: Date.now() }; renderDay(); clearTimeout(goneT); goneT = setTimeout(renderDay, 4600); }; });
    $$('#day [data-undo]').forEach(function (b) { b.onclick = function () { var id = b.closest('[data-gone]').getAttribute('data-gone'), g = GONE[id]; if (!g) return; delete GONE[id]; S.day.items.splice(Math.min(g.i, S.day.items.length), 0, g.x); save(); renderDay(); }; });
    var inp = $('#d-new');
    inp.onkeydown = function (e) { if (e.key === 'Enter') { var t = inp.value.trim(); if (!t) return; S.day.items.push({ id: uid(), t: t.slice(0, 80), done: false }); save(); renderDay(); var n = $('#d-new'); if (n) n.focus(); } };
  }
  var itemOf = function (el) { var id = el.closest('[data-id]').getAttribute('data-id'); return S.day.items.filter(function (x) { return x.id === id; })[0]; };

  function renderNews() {
    var c = S.cache.news, v = c && c.v, items = v ? v.items || [] : [];
    $('#n-s').textContent = c ? 'From Wikipedia · ' + ago(c.at) : '';
    if (!items.length) { $('#news').innerHTML = can() ? '<div class="mb-skel" style="height:220px"></div>' : '<div class="mb-off">Headlines come in when this app runs inside Everything.</div>'; }
    else {
      $('#news').innerHTML = '<div class="mb-news">' + items.slice(0, 5).map(function (n, i) { return '<button class="mb-story" type="button" data-n="' + i + '"><i>' + (i + 1) + '</i><span>' + esc(n.text) + '</span></button>'; }).join('') + '</div>';
      $$('#news [data-n]').forEach(function (b) { b.onclick = function () { var n = items[+b.getAttribute('data-n')]; $('#rd-t').textContent = 'Headline'; $('#rd-body').innerHTML = '<p>' + esc(n.text) + '</p><small>From Wikipedia’s In the news, ' + new Date(c.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '</small>'; UI.sheet('sh-read'); }; });
    }
    var od = v ? (v.onthisday || []) : [];
    $('#o-s').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    if (!od.length) { $('#otd').innerHTML = can() ? '<div class="mb-skel" style="height:120px"></div>' : '<div class="mb-off">This day in history comes in when this app runs inside Everything.</div>'; return; }
    var first = od[0], rest = od.slice(1, 3);
    $('#otd').innerHTML = '<div class="mb-otd"><b>' + esc(first.year) + '</b><p>' + esc(first.text) + '</p>' + (rest.length ? '<div class="more">' + rest.map(function (o) { return '<div><em>' + esc(o.year) + '</em>' + esc(o.text) + '</div>'; }).join('') + '</div>' : '') + '</div>';
  }
  function renderMoney() {
    var c = S.cache.money, v = c && c.v, cur = S.set.cur, sym = { GBP: '£', USD: '$', EUR: '€' };
    $('#m-s').textContent = c ? ago(c.at) : '';
    if (!v || !v.rates) { $('#money').innerHTML = can() ? '<div class="mb-skel" style="height:84px"></div>' : '<div class="mb-off">Rates come in when this app runs inside Everything.</div>'; return; }
    var others = ['GBP', 'USD', 'EUR'].filter(function (x) { return x !== cur; });
    var cells = others.map(function (o) { var r = v.rates[o]; return '<div class="mb-rate"><small>' + sym[cur] + '1 in ' + o + '</small><b>' + (r ? sym[o] + r.toFixed(3) : '–') + '</b><em>' + o + ' per ' + cur + '</em></div>'; });
    var b = v.btc; cells.push('<div class="mb-rate"><small>Bitcoin</small><b>' + (b && b.price ? sym[cur] + Math.round(b.price).toLocaleString('en-GB') : '–') + '</b><em class="' + (b && b.change24h > 0 ? 'up' : b && b.change24h < 0 ? 'dn' : '') + '">' + (b && b.change24h != null ? (b.change24h > 0 ? '+' : '') + b.change24h.toFixed(1) + '% today' : '') + '</em></div>');
    $('#money').innerHTML = '<div class="mb-money">' + cells.join('') + '</div>';
  }
  function renderTech() {
    var c = S.cache.tech, v = c && c.v, items = v ? v.items || [] : [];
    if (!items.length) { $('#tech').innerHTML = can() ? '<div class="mb-skel" style="height:150px"></div>' : '<div class="mb-off">Tech stories come in when this app runs inside Everything.</div>'; return; }
    $('#tech').innerHTML = '<div class="mb-tech">' + items.slice(0, 3).map(function (t) { return '<div class="mb-ti"><b>' + esc(t.title) + '</b><small>' + icon('chat') + (t.points || 0) + '</small></div>'; }).join('') + '</div>';
  }

  /* a word for each day of the year, in order; its meaning is looked up */
  var WORDS = ['serendipity', 'ephemeral', 'sonder', 'petrichor', 'halcyon', 'eloquent', 'luminous', 'quixotic', 'ineffable', 'mellifluous', 'sanguine', 'ebullient', 'lucid', 'wistful', 'resilient', 'gregarious', 'nostalgia', 'meander', 'reverie', 'tenacious', 'whimsical', 'zenith', 'candour', 'effervescent', 'felicity', 'gossamer', 'harbinger', 'idyllic', 'jubilant', 'kindred', 'labyrinth', 'nebulous', 'oblivion', 'panacea', 'quintessential', 'resplendent', 'solace', 'tranquil', 'ubiquitous', 'vivacious', 'zeal', 'aplomb', 'benevolent', 'cacophony', 'dulcet', 'epiphany', 'forlorn', 'gallant', 'hubris', 'incandescent', 'juxtapose', 'languid', 'magnanimous', 'nonchalant', 'opulent', 'paradigm', 'quandary', 'rhetoric', 'sagacious', 'tenuous', 'unfettered', 'vicarious', 'wanderlust', 'zephyr', 'ardent', 'bucolic', 'clandestine', 'diligent', 'enigma', 'fastidious', 'garrulous', 'hiatus', 'impetus', 'jovial', 'kaleidoscope', 'lethargic', 'mercurial', 'nuance', 'oscillate', 'pensive', 'quaint', 'rapport', 'scintillating', 'trepidation', 'unwavering', 'verbose', 'whittle', 'yearn', 'zealous', 'astute', 'brevity', 'cogent', 'demure', 'elated', 'fervent', 'gratitude', 'humble', 'insatiable', 'jaunty', 'keen', 'lament', 'meticulous', 'nimble', 'ominous', 'plethora', 'quell', 'robust', 'serene', 'tactile', 'uncanny', 'vestige', 'wily', 'yonder', 'zest'];
  async function wordToday() {
    var n = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1)) / 864e5), w = WORDS[n % WORDS.length];
    if (S.cache.word && S.cache.word.w === w) return;
    if (DEMO) { S.cache.word = { w: w, v: { word: w, phonetic: '', meanings: [{ part: 'noun', defs: [{ text: 'The happy chance of finding something good without looking for it.', example: 'By pure serendipity, they met again on the same train.' }] }] } }; S.cache.word.v.word = 'serendipity'; S.cache.word.w = w; return; }
    if (!can()) return;
    try { var r = await host.web('define', { word: w }); if (r && r.meanings) { S.cache.word = { w: w, v: r }; save(); renderWord(); } } catch (e) { /* fine */ }
  }
  function renderWord() {
    var c = S.cache.word, v = c && c.v;
    $('#w-s').textContent = '';
    if (!v || !v.meanings || !v.meanings.length) { $('#word').innerHTML = can() ? '<div class="mb-skel" style="height:140px"></div>' : '<div class="mb-off">The word of the day comes in when this app runs inside Everything.</div>'; return; }
    var m = v.meanings[0], d = (m.defs || [])[0] || {};
    $('#word').innerHTML = '<div class="mb-word"><h3>' + esc(v.word) + '</h3>' + (v.phonetic ? '<div class="ph">' + esc(v.phonetic) + '</div>' : '') + '<div class="pt">' + esc(m.part || '') + '</div><p>' + esc(d.text || '') + '</p>' + (d.example ? '<div class="eg">“' + esc(d.example) + '”</div>' : '') + (UI.canSay() ? '<button class="say" type="button" id="w-say">' + icon('speaker') + ' Say it</button>' : '') + '</div>';
    var sb = $('#w-say'); if (sb) sb.onclick = function () { UI.say(v.word, 'en-GB'); };
  }
  function renderSrc() {
    var bits = ['Weather from Open-Meteo'];
    $('#src').hidden = !(UI.on('news') || UI.on('otd') || UI.on('money') || UI.on('tech') || UI.on('word'));
    if (UI.on('news') || UI.on('otd')) bits.push('headlines and history from Wikipedia');
    if (UI.on('money')) bits.push('rates from the ECB and CoinGecko');
    if (UI.on('tech')) bits.push('tech from Hacker News');
    $('#src').textContent = bits.join(', ') + '.';
  }
  function render() { hello(); renderWx(); renderDay(); renderNews(); renderMoney(); renderTech(); renderWord(); renderSrc(); }

  /* ---------- fetching, kept for a while so the page opens at once ---------- */
  var busy = false;
  async function fetchAll(force) {
    if (!can() || busy || DEMO) return; busy = true;
    var fresh = function (k, mins) { return !force && S.cache[k] && Date.now() - S.cache[k].at < mins * 6e4; }, jobs = [];
    if (S.place && !fresh('wx', 15)) jobs.push(host.web('weather', { lat: S.place.lat, lon: S.place.lon }).then(function (r) { if (r && r.now) { S.cache.wx = { at: Date.now(), v: r }; renderWx(); } }));
    if ((UI.on('news') || UI.on('otd')) && !fresh('news', 30)) jobs.push(host.web('news', {}).then(function (r) { if (r && (r.items || r.onthisday)) { S.cache.news = { at: Date.now(), v: r }; renderNews(); } }));
    if (UI.on('money') && !fresh('money', 60)) jobs.push(Promise.all([host.web('fx', { from: S.set.cur, to: 'GBP,USD,EUR' }), host.web('crypto', { ids: 'bitcoin', vs: S.set.cur.toLowerCase() })]).then(function (rr) { var fx = rr[0], cg = rr[1]; if (fx && fx.rates) { S.cache.money = { at: Date.now(), v: { rates: fx.rates, btc: cg && cg.prices && cg.prices.bitcoin } }; renderMoney(); } }));
    if (UI.on('tech') && !fresh('tech', 30)) jobs.push(host.web('tech', {}).then(function (r) { if (r && r.items) { S.cache.tech = { at: Date.now(), v: r }; renderTech(); } }));
    if (UI.on('word')) jobs.push(wordToday());
    try { await Promise.all(jobs.map(function (p) { return p.catch(function () { return null; }); })); } finally { busy = false; save(); }
  }

  /* ---------- their place ---------- */
  var plT = 0;
  function openPlace() { $('#pl-q').value = ''; $('#pl-list').innerHTML = ''; UI.sheet('sh-place'); setTimeout(function () { $('#pl-q').focus(); }, 320); }
  $('#pl-q').oninput = function () {
    clearTimeout(plT); var q = this.value.trim();
    if (q.length < 2) { $('#pl-list').innerHTML = ''; return; }
    if (!can()) { $('#pl-list').innerHTML = '<div class="mb-off" style="margin:0">Finding a place works when this app runs inside Everything.</div>'; return; }
    plT = setTimeout(async function () {
      var r = null; try { r = await host.web('place', { q: q }); } catch (e) { r = null; }
      var ps = r && r.places || [];
      $('#pl-list').innerHTML = ps.length ? ps.slice(0, 6).map(function (p, i) { return '<button class="mb-place" type="button" data-p="' + i + '">' + icon('home') + '<span><b>' + esc(p.name) + '</b><small>' + esc([p.region, p.country].filter(Boolean).join(', ')) + '</small></span></button>'; }).join('') : '<div class="mb-off" style="margin:0">No place by that name. Try a bigger town nearby.</div>';
      $$('#pl-list [data-p]').forEach(function (b) { b.onclick = function () { var p = ps[+b.getAttribute('data-p')]; S.place = { name: p.name, region: p.region || '', country: p.country || '', lat: p.lat, lon: p.lon }; delete S.cache.wx; save(); UI.close('sh-place'); renderWx(); renderSet(); fetchAll(); UI.toast('Weather for ' + p.name); }; });
    }, 350);
  };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-place-s').textContent = S.place ? S.place.name + (S.place.country ? ', ' + S.place.country : '') : 'Not set';
    $$('#st-temp [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.temp); b.onclick = function () { S.set.temp = b.getAttribute('data-v'); save(); renderSet(); renderWx(); }; });
    $$('#st-cur [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.cur); b.onclick = function () { S.set.cur = b.getAttribute('data-v'); delete S.cache.money; save(); renderSet(); renderMoney(); fetchAll(); }; });
    UI.sw($('#st-carry'), S.set.carry);
  }
  $('#st-place').onclick = openPlace;
  $('#st-carry').onclick = function () { S.set.carry = !S.set.carry; save(); renderSet(); };
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S); S = { set: { temp: 'c', cur: 'GBP', carry: true }, place: null, day: { date: '', items: [] }, cache: {} }; save(); render(); renderSet(); UI.toast('Everything deleted', { undo: function () { S = JSON.parse(was); save(); render(); renderSet(); } }); };

  /* ---------- moving around ---------- */
  $('#h-refresh').innerHTML = icon('repeat');
  $('#h-refresh').onclick = async function () { var b = this; b.disabled = true; await fetchAll(true); b.disabled = false; render(); if (can()) UI.toast('Up to date'); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { hello(); renderDay(); fetchAll(); } });
  try { if (DEMO) await wordToday(); render(); } catch (e) { console.error(e); }
  UI.show('home');
  fetchAll();
})();
<\/script>
</body>
</html>
`;export{e as default};