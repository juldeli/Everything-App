var e=`<!doctype html>
<!-- NAME: Savings Goals
IDEA: Each thing you're saving for as a jar that fills up, how much to put in each week or month to get there by your date, every payment in and out, and challenges like the 52-week one.
SHORT: Watch each goal fill up
PALETTE: #f3f6f4, #12805c, #ffffff, #14211b, #f3b23c
MODEL: Money Goals, Loot, Piggy Goals, Savings Goals -->
<html lang="en" data-seed="#12805c" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1"
  data-pin="bg:#f3f6f4;surface:#ffffff;surface2:#ffffff;ink:#14211b;ink2:#5a6a62;ink3:#97a49d;line:#e1e8e4;fill:#e9efeb;fill2:#dbe4df;accent:#12805c;accent-soft:#dff1e9;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f3f6f4">
<title>Savings Goals</title>
<script type="application/json" id="ui-features">
[
{"id":"plan","label":"A plan for each goal","say":"How much to put in each week or month to get there by your date","icon":"calendar","hide":"[data-f~=plan]"},
{"id":"sched","label":"A schedule to tick off","say":"Each week's payment, ticked when it's in","icon":"check","hide":"[data-f~=sched]"},
{"id":"chal","label":"Challenges","say":"The 52-week challenge and the penny a day","icon":"trophy","hide":"[data-f~=chal]"},
{"id":"total","label":"All goals together","say":"What you've saved across every goal","icon":"coin","hide":"[data-f~=total]"},
{"id":"miles","label":"Milestones","say":"A badge at a quarter, half and three quarters","icon":"star","hide":"[data-f~=miles]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --gold: #f3b23c; }
.sv-in { max-width: 720px; margin: 0 auto; }
.sv-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.sv-top .acts { display: flex; gap: 10px; margin-bottom: 4px; flex: none; }
.sv-sec { margin-top: 26px; }
.sv-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 10px; }
.sv-sh h2 { margin: 0; font: 700 21px/26px var(--ui-display); letter-spacing: -0.015em; }
.sv-sh span, .sv-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.sv-sh button { color: var(--accent); }

/* all goals together */
.sv-total { margin: 14px var(--side) 0; padding: 18px; border-radius: 24px; color: #fff; background: linear-gradient(160deg, #18946b, #0f6e4f 60%, #0b5a40); position: relative; overflow: hidden; }
.sv-total small { display: block; font: 600 14px/18px var(--ui-font); opacity: .85; }
.sv-total b { display: block; font: 800 46px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; margin-top: 4px; }
.sv-total span { display: block; font: 500 15px/20px var(--ui-font); opacity: .9; margin-top: 2px; }
.sv-total .bar { height: 8px; border-radius: 4px; background: rgba(255, 255, 255, .22); margin-top: 14px; overflow: hidden; }
.sv-total .bar i { display: block; height: 100%; border-radius: 4px; background: var(--gold); transition: width var(--t-row) var(--ease); }
.sv-total svg.coins { position: absolute; right: -6px; top: -4px; width: 120px; height: 96px; opacity: .9; }

/* a goal as a card with its jar */
.sv-goals { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.sv-g { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 14px; align-items: center; padding: 14px 16px 14px 12px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); width: 100%; }
.sv-g:active { transform: scale(.99); }
.sv-g svg.jar { width: 84px; height: 100px; }
.sv-g b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-g strong { display: block; font: 800 28px/1.1 var(--ui-display); letter-spacing: -0.025em; font-variant-numeric: tabular-nums; margin-top: 2px; }
.sv-g small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-g .bar { height: 7px; border-radius: 4px; background: var(--fill); margin: 8px 0 6px; overflow: hidden; }
.sv-g .bar i { display: block; height: 100%; border-radius: 4px; }
.sv-g .hint { font: 600 13px/17px var(--ui-font); color: var(--accent); }
.sv-g .hint.warn { color: var(--warn); }
.sv-g.done .hint { color: #8a6100; }

/* a goal's own page */
.sv-hero { margin: 4px var(--side) 0; padding: 18px 16px 18px; border-radius: 26px; text-align: center; position: relative; overflow: hidden; }
.sv-hero svg.jar { width: 150px; height: 178px; display: block; margin: 0 auto; }
.sv-hero h1 { margin: 6px 0 0; }
.sv-hero .amt { font: 800 44px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; margin-top: 8px; }
.sv-hero p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sv-hero .bar { height: 10px; border-radius: 5px; background: rgba(0, 0, 0, .07); margin: 14px 6px 0; overflow: hidden; }
.sv-hero .bar i { display: block; height: 100%; border-radius: 5px; transition: width var(--t-row) var(--ease); }
.sv-btns { margin: 16px var(--side) 0; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 10px; }
.sv-plan { margin: 0 var(--side); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); }
.sv-plan .big { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.sv-plan .big b { font: 800 30px/1.1 var(--ui-display); letter-spacing: -0.025em; font-variant-numeric: tabular-nums; color: var(--accent); }
.sv-plan .big span { font: 600 16px/21px var(--ui-font); color: var(--ink2); }
.sv-plan p { margin: 6px 0 12px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.sv-plan p strong { color: var(--ink); font-weight: 600; }
.sv-sched { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sv-sr { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 58px; width: 100%; text-align: left; color: var(--ink); }
.sv-sr + .sv-sr { border-top: 1px solid var(--line); }
.sv-sr .ring { width: 34px; height: 34px; flex: none; }
.sv-sr div { flex: 1; min-width: 0; }
.sv-sr b { display: block; font: 600 15px/20px var(--ui-font); }
.sv-sr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-sr em { font-style: normal; font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sv-sr.now { background: var(--accent-soft); }
.sv-sr.past em { color: var(--ink3); }
.sv-hist { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sv-hr { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 56px; background: var(--surface); }
.ui-swipe + .ui-swipe .sv-hr { border-top: 1px solid var(--line); }
.sv-hr i { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--accent-soft); color: var(--accent); }
.sv-hr i.out { background: var(--bad-soft); color: var(--bad); }
.sv-hr i svg { width: 17px; height: 17px; }
.sv-hr div { flex: 1; min-width: 0; }
.sv-hr b { display: block; font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-hr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-hr em { font-style: normal; font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--accent); white-space: nowrap; }
.sv-hr em.out { color: var(--bad); }
.sv-miles { margin: 0 var(--side); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; text-align: center; }
.sv-miles svg { width: 54px; height: 54px; display: block; margin: 0 auto; }
.sv-miles b { display: block; font: 600 13px/17px var(--ui-font); margin-top: 4px; }
.sv-miles small { display: block; font: 500 11px/15px var(--ui-font); color: var(--ink3); }
.sv-miles .off svg { opacity: .3; filter: grayscale(1); }
.sv-miles .off b { color: var(--ink3); }

/* the first open, and challenges */
.sv-hello { margin: 18px var(--side) 0; padding: 18px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); }
.sv-hello svg.art { display: block; width: 100%; height: 140px; }
.sv-hello h3 { margin: 12px 0 4px; font: 700 21px/26px var(--ui-display); }
.sv-hello p { margin: 0 0 14px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.sv-ideas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.sv-idea { display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 16px; background: var(--fill); text-align: left; color: var(--ink); font: 600 15px/19px var(--ui-font); min-width: 0; }
.sv-idea span.ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; flex: none; color: #fff; }
.sv-idea span.ic svg { width: 20px; height: 20px; }
.sv-chal { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; }
.sv-ch { padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); display: flex; flex-direction: column; gap: 4px; }
.sv-ch .ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; background: color-mix(in srgb, var(--gold) 24%, var(--surface)); color: #8a6100; margin-bottom: 6px; }
.sv-ch .ic svg { width: 22px; height: 22px; }
.sv-ch b { font: 700 16px/21px var(--ui-font); }
.sv-ch small { font: 400 13px/18px var(--ui-font); color: var(--ink2); }

/* sheets */
.sv-lab { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 20px 4px 8px; }
.sv-amtbox { display: flex; align-items: baseline; justify-content: center; gap: 4px; padding: 10px 0 4px; }
.sv-amtbox span { font: 700 40px/1 var(--ui-display); color: var(--ink3); }
.sv-amtbox input { width: 2.4ch; max-width: 78%; border: 0; outline: 0; background: none; text-align: center; font: 800 56px/1.1 var(--ui-display); letter-spacing: -0.035em; color: var(--ink); font-variant-numeric: tabular-nums; }
.sv-amtbox input::placeholder { color: var(--fill2); }
.sv-pics { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
.sv-pic { aspect-ratio: 1; border-radius: 14px; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.sv-pic svg { width: 24px; height: 24px; }
.sv-pic.on { background: var(--c, var(--accent)); color: #fff; }
.sv-cols { display: flex; flex-wrap: wrap; gap: 10px; }
.sv-col { width: 36px; height: 36px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 0 #fff; transition: box-shadow var(--t-tick) linear; }
.sv-col.on { box-shadow: inset 0 0 0 3px #fff, 0 0 0 2px var(--c); }
.sv-help { margin: 8px 4px 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sv-help strong { color: var(--accent); font-weight: 700; }
.sv-explain { margin: 10px var(--side) 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sv-act { margin: 26px var(--side) 0; display: flex; flex-direction: column; gap: 10px; }
.sv-done { margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 18px; background: color-mix(in srgb, var(--gold) 18%, var(--surface)); color: #6b4a00; font: 600 15px/21px var(--ui-font); display: flex; gap: 10px; align-items: center; }
.sv-done svg { width: 22px; height: 22px; flex: none; }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="sv-in">
      <div class="sv-top"><h1 class="ui-largetitle">Your goals</h1><div class="acts"><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button><button class="ui-roundbtn fill" type="button" id="h-add" aria-label="New goal"></button></div></div>
      <div id="h-body"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="gl" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="gl-t"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="gl-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="sv-in" id="gl-body"></div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your goals, kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Money</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="£">£ Pounds</button><button type="button" data-v="$">$ Dollars</button><button type="button" data-v="€">€ Euros</button></div></div></div>
      <div class="ui-section"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show finished goals</span><span class="ui-row-sub">Goals you reached, at the end of the list</span></span><button class="ui-switch" type="button" role="switch" id="st-fin" aria-label="Show finished goals"></button></div>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my goals</span><span class="ui-row-sub">Every payment in and out, as a spreadsheet</span></span></button>
        <button class="ui-row danger" type="button" id="st-wipe" data-confirm="Every goal and every payment in and out. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>
      </div></div>
      <p class="sv-explain" style="margin-top:16px">This keeps count of what you put aside. It can’t see or move money in your bank.</p>
    </div></div>
  </section>
</div>

<div class="ui-sheet full" id="sh-goal" hidden role="dialog" aria-label="A goal">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-goal">Cancel</button><h2 id="gf-t">New goal</h2><button class="ui-navbtn strong" type="button" id="gf-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="gf-body"></div></div>
</div>

<div class="ui-sheet" id="sh-money" hidden role="dialog" aria-label="Money in or out">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-money">Cancel</button><h2 id="mf-t">Add money</h2><button class="ui-navbtn strong" type="button" id="mf-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="mf-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Your goals">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Close</button><h2>Your goals</h2><button class="ui-navbtn strong" type="button" id="tx-copy">Copy</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;height:auto;padding:12px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'savings:v1';
  var DEMO = root.getAttribute('data-demo') === '1';
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (k, n) { var d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return ymd(d); };
  var between = function (a, b) { return Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5); };
  var nice = function (k, o) { return new Date(k + 'T12:00').toLocaleDateString('en-GB', o || { day: 'numeric', month: 'long', year: 'numeric' }); };

  /* ---------- pictures for goals, drawn ---------- */
  var PICS = {
    plane: '<path d="M3 13.5l7.2-1.6 4.6-7.6c.5-.8 1.8-.6 1.8.4l-1.3 6.2 5.2-1.1c.9-.2 1.6.7 1.2 1.5l-.4.8-6.6 2.6-1.5 5.7-1.7.4.1-4.8-5.8 2.3-.9-.7z"/>',
    car: '<path d="M4 15.5l1.6-5.1c.3-.9 1.1-1.4 2-1.4h8.8c.9 0 1.7.5 2 1.4l1.6 5.1V19H4z"/><circle cx="7.5" cy="16" r="1.3"/><circle cx="16.5" cy="16" r="1.3"/><path d="M5 12.5h14"/>',
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18v3H3zM12 9v11"/><path d="M12 9c-1-3-5-4.4-5.6-2s3 2 5.6 2c2.6 0 6.1.4 5.6-2S13 6 12 9z"/>',
    ring: '<circle cx="12" cy="14.5" r="5.5"/><path d="M9.5 9.5L8 6l2-2h4l2 2-1.5 3.5"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19l-1.5-3.5h-16z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6.5a2 2 0 0 1-4 0"/><path d="M12 3v-.5"/>',
    baby: '<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.2c.9.7 2.1.7 3 0"/><path d="M6 21c.6-3.5 3.1-5.5 6-5.5s5.4 2 6 5.5"/>',
    cap: '<path d="M2.5 9L12 5l9.5 4-9.5 4z"/><path d="M6.5 10.8v4.4c3.5 2.5 7.5 2.5 11 0v-4.4"/><path d="M21.5 9v5"/>',
    paw: '<circle cx="7.5" cy="9" r="2"/><circle cx="12" cy="6.5" r="2"/><circle cx="16.5" cy="9" r="2"/><path d="M12 12c-3 0-5.5 3.6-5.5 5.6 0 1.6 1.4 2.4 3 2l2.5-.7 2.5.7c1.6.4 3-.4 3-2C17.5 15.6 15 12 12 12z"/>',
    bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3.5 7M9 6.5h3"/>',
    music: '<path d="M9 18V5.5l11-2.5V15"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15" r="2.5"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
    coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    up: '<path d="M12 19V6M7 11l5-5 5 5"/>', down: '<path d="M12 5v13M7 13l5 5 5-5"/>'
  };
  function pic(n, cls) { return '<svg class="' + (cls || 'ui-i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PICS[n] || PICS.star) + '</svg>'; }
  var COLS = ['#12805c', '#2f6fd6', '#e0603a', '#8a55d6', '#e0a11b', '#d6457a', '#1b9aaa', '#5f6b75'];
  // the jar: glass, a lid, and coins and notes up to how full it is, in the goal's colour
  function jar(frac, col, cls, pid) {
    var f = Math.max(0, Math.min(1, frac || 0)), top = 30, bot = 112, h = (bot - top) * f, y = bot - h, id = 'jc' + (pid || Math.random().toString(36).slice(2, 7));
    var coins = '';
    for (var row = 0; row < 6; row++) { var cy = bot - 8 - row * 13; if (cy < y + 4) break; for (var i = 0; i < 4; i++) { var cx = 22 + i * 16 + (row % 2 ? 8 : 0); if (cx > 78) continue; coins += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="7.5" ry="3.4" fill="#f3c24f" stroke="#c99520" stroke-width="1"/>'; } }
    var note = f > 0.06 ? '<rect x="28" y="' + Math.max(y + 2, top + 6).toFixed(1) + '" width="40" height="15" rx="2" transform="rotate(-8 48 ' + (y + 9).toFixed(1) + ')" fill="' + col + '" opacity=".85"/><circle cx="48" cy="' + (Math.max(y + 2, top + 6) + 7.5).toFixed(1) + '" r="4" fill="#fff" opacity=".5" transform="rotate(-8 48 ' + (y + 9).toFixed(1) + ')"/>' : '';
    return '<svg class="' + (cls || 'jar') + '" viewBox="0 0 96 120" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M18 30h60c4 0 6 2.5 6 6v70c0 6-4 10-10 10H22c-6 0-10-4-10-10V36c0-3.5 2-6 6-6z"/></clipPath></defs>' +
      '<rect x="22" y="14" width="52" height="12" rx="4" fill="' + col + '"/><rect x="26" y="24" width="44" height="7" rx="2" fill="' + col + '" opacity=".7"/>' +
      '<path d="M18 30h60c4 0 6 2.5 6 6v70c0 6-4 10-10 10H22c-6 0-10-4-10-10V36c0-3.5 2-6 6-6z" fill="' + col + '" fill-opacity=".08" stroke="' + col + '" stroke-opacity=".45" stroke-width="2"/>' +
      '<g clip-path="url(#' + id + ')"><rect x="0" y="' + y.toFixed(1) + '" width="96" height="' + (h + 4).toFixed(1) + '" fill="' + col + '" fill-opacity=".16"/>' + coins + note + '</g>' +
      '<path d="M22 40v58" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ cur: '£', fin: true }, S.set || {});
  S.goals = Array.isArray(S.goals) ? S.goals : [];
  var save = function () { UI.store.set(KEY, S); };
  var cur = function () { return S.set.cur || '£'; };
  var money = function (v, dp) { var n = Math.abs(v), s = n >= 10000 || dp === 0 || (Math.round(n) === n && dp !== 2) ? Math.round(n).toLocaleString('en-GB') : n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return (v < 0 ? '−' : '') + cur() + s; };

  /* ---------- example content, for a look at it only ---------- */
  if (DEMO && !S.goals.length) {
    var t0 = today(), pays = function (start, n, every, amt, out) { var list = []; for (var i = 0; i < n; i++) list.push({ id: uid(), d: addDays(start, i * every), v: typeof amt === 'function' ? amt(i) : amt, note: '' }); if (out) list.push(out); return list; };
    S.goals = [
      { id: 'g1', name: 'Summer in Portugal', pic: 'plane', col: COLS[1], target: 1800, date: addDays(t0, 196), freq: 'week', start: addDays(t0, -84), pays: pays(addDays(t0, -84), 12, 7, 45).concat([{ id: uid(), d: addDays(t0, -40), v: 150, note: 'Birthday money' }]) },
      { id: 'g2', name: 'Rainy day fund', pic: 'umbrella', col: COLS[0], target: 3000, date: null, freq: 'month', start: addDays(t0, -200), pays: pays(addDays(t0, -200), 7, 30, 250, { id: uid(), d: addDays(t0, -23), v: -180, note: 'Boiler repair' }) },
      { id: 'g3', name: 'New laptop', pic: 'laptop', col: COLS[3], target: 900, date: addDays(t0, 70), freq: 'week', start: addDays(t0, -60), pays: pays(addDays(t0, -60), 7, 7, 40) },
      { id: 'g4', name: '52-week challenge', pic: 'trophy', col: COLS[4], target: 1378, date: null, freq: 'week', kind: 'w52', start: addDays(t0, -63), pays: pays(addDays(t0, -63), 9, 7, function (i) { return i + 1; }) },
      { id: 'g5', name: 'Concert tickets', pic: 'music', col: COLS[5], target: 160, date: addDays(t0, -12), freq: 'week', start: addDays(t0, -70), pays: pays(addDays(t0, -70), 8, 7, 20), fin: addDays(t0, -14) }
    ];
    save();
  }

  /* ---------- the sums for a goal ---------- */
  var FREQ = { week: [7, 'a week', 'Weekly'], fort: [14, 'a fortnight', 'Fortnightly'], month: [30.44, 'a month', 'Monthly'] };
  function saved(g) { return Math.round(g.pays.reduce(function (a, p) { return a + p.v; }, 0) * 100) / 100; }
  function frac(g) { return g.target ? Math.max(0, saved(g) / g.target) : null; }
  function done(g) { return !!g.target && saved(g) >= g.target; }
  function gById(id) { return S.goals.filter(function (g) { return g.id === id; })[0] || null; }
  // what to put in each week, fortnight or month to get there by the date
  function perPeriod(g) {
    if (g.kind === 'w52' || g.kind === 'p365' || !g.target || !g.date) return null;
    var left = g.target - saved(g), days = between(today(), g.date); if (left <= 0) return 0; if (days <= 0) return left;
    var n = Math.max(1, Math.ceil(days / FREQ[g.freq || 'week'][0])); return Math.ceil(left / n * 100) / 100;
  }
  // a goal without a date: when it gets there at the pace of the last two months
  function eta(g) {
    if (!g.target || done(g)) return null;
    var since = addDays(today(), -60), ins = g.pays.filter(function (p) { return p.d >= since; }).reduce(function (a, p) { return a + p.v; }, 0);
    if (ins <= 0) return null; var perDay = ins / 60, left = g.target - saved(g); return addDays(today(), Math.ceil(left / perDay));
  }
  // the 52-week challenge: week n, put in n; the penny a day: day n, put in n pence
  function chalDue(g, i) { return g.kind === 'w52' ? i + 1 : g.kind === 'p365' ? (i + 1) / 100 : 0; }
  function periods(g) {
    var len = g.kind === 'p365' ? 1 : FREQ[g.freq || 'week'][0], out = [], start = g.start || today(), n = g.kind === 'w52' ? 52 : g.kind === 'p365' ? 365 : 0;
    if (!n) { var end = g.date || addDays(today(), 7 * 12); n = Math.max(1, Math.min(104, Math.ceil(between(start, end) / len))); }
    var per = perPeriod(g);
    for (var i = 0; i < n; i++) { var a = addDays(start, Math.round(i * len)), b = addDays(start, Math.round((i + 1) * len)); var got = g.pays.filter(function (p) { return p.d >= a && p.d < b && p.v > 0; }).reduce(function (x, p) { return x + p.v; }, 0); out.push({ i: i, a: a, b: b, due: g.kind ? chalDue(g, i) : per, got: got }); }
    return out;
  }
  function hint(g) {
    if (done(g)) return ['done', 'Goal reached' + (g.fin ? ' on ' + nice(g.fin, { day: 'numeric', month: 'short' }) : '')];
    if (g.kind) { var ps = periods(g), now = ps.filter(function (p) { return p.a <= today() && today() < p.b; })[0]; return now ? ['', (g.kind === 'w52' ? 'Week ' : 'Day ') + (now.i + 1) + ': put in ' + money(now.due, now.due % 1 ? 2 : 0)] : ['', 'Challenge done']; }
    var per = perPeriod(g);
    if (per != null && UI.on('plan')) { var days = between(today(), g.date); return days < 0 ? ['warn', 'Your date has passed'] : ['', 'Save ' + money(per, 2) + ' ' + FREQ[g.freq || 'week'][1]]; }
    var e = eta(g); if (e && UI.on('plan')) return ['', 'At this pace: ' + nice(e, { month: 'short', year: 'numeric' })];
    return ['', g.target ? money(g.target - saved(g)) + ' to go' : 'Saving with no limit'];
  }

  /* ---------- home ---------- */
  function renderHome() {
    var list = S.goals.filter(function (g) { return !done(g); }), fin = S.goals.filter(done), html = '';
    if (!S.goals.length) {
      html += '<div class="sv-hello"><svg class="art" viewBox="0 0 320 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect width="320" height="140" rx="20" fill="var(--accent-soft)"/><g transform="translate(58 16) scale(.92)">' + jar(0.25, COLS[1], '', 'a').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><g transform="translate(128 6) scale(1.08)">' + jar(0.62, COLS[0], '', 'b').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g><g transform="translate(214 20) scale(.88)">' + jar(0.9, COLS[4], '', 'c').replace(/^<svg[^>]*>|<\\/svg>$/g, '') + '</g></svg>' +
        '<h3>What are you saving for?</h3><p>Each goal is a jar that fills up as you put money in. Give it a date, and you’ll see what to put aside each week.</p><div class="sv-ideas">' +
        [['plane', 'A holiday', 1], ['umbrella', 'Rainy day fund', 0], ['car', 'A car', 2], ['home', 'A home', 3], ['gift', 'Christmas', 5], ['laptop', 'Something new', 6]].map(function (x) { return '<button type="button" class="sv-idea" data-idea="' + x[0] + '|' + esc(x[1]) + '|' + x[2] + '"><span class="ic" style="background:' + COLS[x[2]] + '">' + pic(x[0]) + '</span>' + esc(x[1]) + '</button>'; }).join('') + '</div></div>';
      html += chalHtml();
    } else {
      if (UI.on('total')) {
        var tot = S.goals.reduce(function (a, g) { return a + Math.max(0, saved(g)); }, 0), tgt = S.goals.filter(function (g) { return g.target; }).reduce(function (a, g) { return a + g.target; }, 0), tsv = S.goals.filter(function (g) { return g.target; }).reduce(function (a, g) { return a + Math.min(g.target, Math.max(0, saved(g))); }, 0);
        html += '<div class="sv-total" data-f="total"><svg class="coins" viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="78" cy="70" rx="22" ry="9" fill="#f3c24f" stroke="#c99520"/><ellipse cx="78" cy="62" rx="22" ry="9" fill="#f3c24f" stroke="#c99520"/><ellipse cx="78" cy="54" rx="22" ry="9" fill="#f6cf62" stroke="#c99520"/><ellipse cx="44" cy="74" rx="18" ry="7.5" fill="#f3c24f" stroke="#c99520"/><ellipse cx="44" cy="67" rx="18" ry="7.5" fill="#f6cf62" stroke="#c99520"/><ellipse cx="102" cy="30" rx="13" ry="13" fill="#f6cf62" stroke="#c99520"/><text x="102" y="35" text-anchor="middle" font-size="14" font-weight="800" fill="#b8860b" font-family="-apple-system,system-ui">' + esc(cur()) + '</text></svg>' +
          '<small>Saved, across ' + S.goals.length + ' goal' + (S.goals.length === 1 ? '' : 's') + '</small><b>' + money(tot) + '</b><span>' + (tgt ? Math.round(tsv / tgt * 100) + '% of the way to ' + money(tgt) : 'Keep going') + '</span>' + (tgt ? '<div class="bar"><i style="width:' + Math.min(100, tsv / tgt * 100) + '%"></i></div>' : '') + '</div>';
      }
      if (list.length) html += '<div class="sv-sec" style="margin-top:' + (UI.on('total') ? 26 : 16) + 'px"><div class="sv-sh"><h2>Saving for</h2><span>' + list.length + '</span></div><div class="sv-goals">' + list.map(goalCard).join('') + '</div></div>';
      if (fin.length && S.set.fin) html += '<div class="sv-sec"><div class="sv-sh"><h2>Reached</h2><span>' + fin.length + '</span></div><div class="sv-goals">' + fin.map(goalCard).join('') + '</div></div>';
      if (!S.goals.some(function (g) { return g.kind; })) html += chalHtml();
    }
    $('#h-body').innerHTML = html + '<div style="height:20px"></div>';
    $$('#h-body [data-g]').forEach(function (b) { b.onclick = function () { openGoal(b.getAttribute('data-g')); }; });
    $$('#h-body [data-idea]').forEach(function (b) { b.onclick = function () { var x = b.getAttribute('data-idea').split('|'); openGoalForm(null, { name: x[1], pic: x[0], col: COLS[+x[2]] }); }; });
    $$('#h-body [data-chal]').forEach(function (b) { b.onclick = function () { startChallenge(b.getAttribute('data-chal')); }; });
  }
  function goalCard(g) {
    var f = frac(g), s = saved(g), h = hint(g);
    return '<button type="button" class="sv-g' + (done(g) ? ' done' : '') + '" data-g="' + g.id + '">' + jar(f == null ? 0.35 : f, g.col, 'jar', g.id) + '<div><b>' + esc(g.name) + '</b><strong>' + money(s) + '</strong><small>' + (g.target ? 'of ' + money(g.target) + (g.date ? ' · by ' + nice(g.date, { day: 'numeric', month: 'short', year: g.date.slice(0, 4) !== today().slice(0, 4) ? 'numeric' : undefined }) : '') : 'No target') + '</small>' + (g.target ? '<div class="bar"><i style="width:' + Math.min(100, f * 100) + '%;background:' + g.col + '"></i></div>' : '') + '<span class="hint ' + h[0] + '">' + esc(h[1]) + '</span></div></button>';
  }
  function chalHtml() {
    return '<div class="sv-sec" data-f="chal"><div class="sv-sh"><h2>Try a challenge</h2></div><div class="sv-chal"><button type="button" class="sv-ch" data-chal="w52"><span class="ic">' + pic('trophy') + '</span><b>52-week challenge</b><small>Week 1 put in ' + money(1) + ', week 2 ' + money(2) + ', and so on. ' + money(1378) + ' in a year.</small></button><button type="button" class="sv-ch" data-chal="p365"><span class="ic">' + pic('coin') + '</span><b>A penny a day</b><small>Day 1 a penny, day 2 two pence, up to ' + money(3.65, 2) + '. ' + money(667.95, 2) + ' in a year.</small></button></div></div>';
  }
  function startChallenge(k) {
    var g = { id: uid(), name: k === 'w52' ? '52-week challenge' : 'A penny a day', pic: k === 'w52' ? 'trophy' : 'coin', col: COLS[4], target: k === 'w52' ? 1378 : 667.95, date: addDays(today(), k === 'w52' ? 364 : 365), freq: k === 'w52' ? 'week' : 'week', kind: k, start: today(), pays: [] };
    S.goals.push(g); save(); renderHome(); openGoal(g.id);
    UI.toast('Challenge started. Week one is ' + money(k === 'w52' ? 1 : 0.07, 2) + '.');
  }

  /* ---------- a goal's own page ---------- */
  var GL = null;
  function openGoal(id) { GL = id; renderGoal(); UI.push('gl'); }
  function renderGoal() {
    var g = gById(GL); if (!g) return;
    var s = saved(g), f = frac(g), per = perPeriod(g), html = '';
    $('#gl-t').textContent = g.name;
    html += '<div class="sv-hero" style="background:linear-gradient(180deg,' + g.col + '1f,' + g.col + '08)">' + jar(f == null ? 0.35 : f, g.col, 'jar', 'h' + g.id) + '<h1 class="ui-title1">' + esc(g.name) + '</h1><div class="amt">' + money(s) + '</div><p>' + (g.target ? (done(g) ? 'Goal reached' : money(g.target - s) + ' to go of ' + money(g.target)) + (g.date && !done(g) ? ' · ' + (between(today(), g.date) >= 0 ? between(today(), g.date) + ' days left' : 'date passed') : '') : 'Saving with no limit') + '</p>' + (g.target ? '<div class="bar"><i style="width:' + Math.min(100, f * 100) + '%;background:' + g.col + '"></i></div>' : '') + '</div>';
    if (done(g)) html += '<div class="sv-done">' + pic('trophy') + '<span>You did it. ' + money(g.target) + ' saved for ' + esc(g.name) + '.</span></div>';
    html += '<div class="sv-btns"><button class="ui-btn" type="button" id="gl-in" style="background:' + g.col + '">' + icon('add') + 'Add money</button><button class="ui-btn gray" type="button" id="gl-out">Take out</button></div>';
    if (!g.kind && g.target && !done(g)) {
      if (g.date && per != null) html += '<div class="sv-sec" data-f="plan"><div class="sv-sh"><h2>Your plan</h2></div><div class="sv-plan"><div class="big"><b>' + money(per, 2) + '</b><span>' + FREQ[g.freq || 'week'][1] + '</span></div><p>Put that aside ' + FREQ[g.freq || 'week'][1] + ' and you’ll have <strong>' + money(g.target) + '</strong> by <strong>' + nice(g.date) + '</strong>.</p><div class="ui-seg" id="gl-freq"><button type="button" data-v="week"' + (g.freq === 'week' ? ' class="on"' : '') + '>Weekly</button><button type="button" data-v="fort"' + (g.freq === 'fort' ? ' class="on"' : '') + '>Fortnightly</button><button type="button" data-v="month"' + (g.freq === 'month' ? ' class="on"' : '') + '>Monthly</button></div></div></div>';
      else { var e = eta(g); html += '<div class="sv-sec" data-f="plan"><div class="sv-sh"><h2>When you’ll get there</h2></div><div class="sv-plan"><div class="big"><b>' + (e ? nice(e, { month: 'long', year: 'numeric' }) : '–') + '</b></div><p>' + (e ? 'At the pace of your last two months. Give it a date, and you’ll see what to put in each week.' : 'Put some money in, and this shows when you’ll get there at that pace.') + '</p><button class="ui-btn tinted block" type="button" id="gl-date">Give it a date</button></div></div>'; }
    }
    if ((g.kind || (g.date && per != null)) && !done(g)) {
      var ps = periods(g), t = today(), ci = ps.findIndex(function (p) { return p.a <= t && t < p.b; }), from = Math.max(0, ci - 2), show = ps.slice(from, from + 6);
      if (show.length) html += '<div class="sv-sec" data-f="sched"><div class="sv-sh"><h2>' + (g.kind ? 'Each ' + (g.kind === 'w52' ? 'week' : 'day') : 'Each ' + (g.freq === 'month' ? 'month' : g.freq === 'fort' ? 'fortnight' : 'week')) + '</h2><span>' + ps.filter(function (p) { return p.due && p.got >= p.due - 0.004; }).length + ' of ' + ps.length + ' done</span></div><div class="sv-sched">' + show.map(function (p) {
        var fr = p.due ? Math.min(1, p.got / p.due) : 0, ok = p.due && p.got >= p.due - 0.004, isNow = p.a <= t && t < p.b, past = p.b <= t, r = 14, c = 2 * Math.PI * r;
        return '<button type="button" class="sv-sr' + (isNow ? ' now' : '') + (past ? ' past' : '') + '" data-due="' + p.i + '"><svg class="ring" viewBox="0 0 34 34"><circle cx="17" cy="17" r="' + r + '" fill="none" stroke="var(--fill2)" stroke-width="3.5"/>' + (fr ? '<circle cx="17" cy="17" r="' + r + '" fill="none" stroke="' + g.col + '" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - fr)).toFixed(1) + '" transform="rotate(-90 17 17)"/>' : '') + (ok ? '<path d="M11 17.5l4 4 8-9" fill="none" stroke="' + g.col + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</svg><div><b>' + (g.kind === 'w52' ? 'Week ' + (p.i + 1) : g.kind === 'p365' ? 'Day ' + (p.i + 1) : nice(p.a, { day: 'numeric', month: 'short' })) + (isNow ? ' · now' : '') + '</b><small>' + (p.got ? money(p.got, 2) + ' put in' : past ? 'Nothing put in' : isNow ? 'Tap to put it in' : 'Coming up') + '</small></div><em>' + money(p.due, 2) + '</em></button>';
      }).join('') + '</div></div>';
    }
    if (UI.on('miles') && g.target) {
      var M = [[0.25, 'A quarter'], [0.5, 'Halfway'], [0.75, 'Three quarters'], [1, 'There']];
      html += '<div class="sv-sec" data-f="miles"><div class="sv-sh"><h2>Milestones</h2></div><div class="sv-miles">' + M.map(function (m) { var on = f >= m[0], when = on ? whenReached(g, m[0]) : null; return '<div class="' + (on ? '' : 'off') + '"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24" fill="' + (on ? g.col : '#c9d1cc') + '"/><circle cx="27" cy="27" r="18" fill="#fff" opacity=".22"/><text x="27" y="32.5" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="-apple-system,system-ui">' + Math.round(m[0] * 100) + '%</text></svg><b>' + m[1] + '</b><small>' + (when ? nice(when, { day: 'numeric', month: 'short' }) : 'Not yet') + '</small></div>'; }).join('') + '</div></div>';
    }
    var hist = g.pays.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    html += '<div class="sv-sec"><div class="sv-sh"><h2>In and out</h2><span>' + hist.length + '</span></div>' + (hist.length ? '<div class="sv-hist" id="gl-hist">' + hist.slice(0, 30).map(function (p) { return '<div class="ui-swipe" data-pay="' + p.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row"><div class="sv-hr"><i class="' + (p.v < 0 ? 'out' : '') + '">' + pic(p.v < 0 ? 'down' : 'up') + '</i><div><b>' + esc(p.note || (p.v < 0 ? 'Taken out' : 'Put in')) + '</b><small>' + nice(p.d, { weekday: 'short', day: 'numeric', month: 'short' }) + '</small></div><em class="' + (p.v < 0 ? 'out' : '') + '">' + (p.v < 0 ? '−' : '+') + money(Math.abs(p.v), 2) + '</em></div></div></div>'; }).join('') + '</div><p class="sv-explain">Swipe one left to delete it.</p>' : '<p class="sv-explain">Nothing in yet. Tap Add money when you put some aside.</p>') + '</div>';
    html += '<div class="sv-act"><button class="ui-btn danger block" type="button" id="gl-del" data-confirm="This goal and every payment in and out of it. You can undo it straight after.">Delete this goal</button></div><div style="height:28px"></div>';
    $('#gl-body').innerHTML = html;
    $('#gl-in').onclick = function () { openMoney(g.id, 1); };
    $('#gl-out').onclick = function () { openMoney(g.id, -1); };
    $$('#gl-freq [data-v]').forEach(function (b) { b.onclick = function () { g.freq = b.getAttribute('data-v'); save(); renderGoal(); renderHome(); }; });
    var gd = $('#gl-date'); if (gd) gd.onclick = function () { openGoalForm(g.id); };
    $$('#gl-body [data-due]').forEach(function (b) { b.onclick = function () { var p = periods(g)[+b.getAttribute('data-due')]; if (!p) return; var left = Math.max(0, Math.round((p.due - p.got) * 100) / 100); openMoney(g.id, 1, left || p.due, p.a <= today() ? (today() < p.b ? today() : addDays(p.b, -1)) : today()); }; });
    $$('#gl-hist [data-pay]').forEach(function (row) { UI.swipeRow(row, function () { var id = row.getAttribute('data-pay'), i = g.pays.findIndex(function (p) { return p.id === id; }); if (i < 0) return; var was = g.pays.splice(i, 1)[0]; save(); renderGoal(); renderHome(); UI.toast('Deleted', { undo: function () { g.pays.splice(i, 0, was); save(); renderGoal(); renderHome(); } }); }); });
    $('#gl-del').onclick = function () { var i = S.goals.indexOf(g); S.goals.splice(i, 1); save(); UI.pop(); renderHome(); UI.toast('Goal deleted', { undo: function () { S.goals.splice(i, 0, g); save(); renderHome(); } }); };
  }
  function whenReached(g, m) { var run = 0, list = g.pays.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }); for (var i = 0; i < list.length; i++) { run += list[i].v; if (run >= g.target * m) return list[i].d; } return null; }
  $('#gl-edit').onclick = function () { openGoalForm(GL); };

  /* ---------- money in or out ---------- */
  var MF = null;
  function openMoney(gid, sign, amt, day) {
    var g = gById(gid); if (!g) return;
    MF = { gid: gid, sign: sign, v: amt ? String(amt) : '', note: '', d: day || today() };
    $('#mf-t').textContent = sign > 0 ? 'Add money' : 'Take money out'; $('#mf-save').textContent = sign > 0 ? 'Add' : 'Take out';
    renderMoney(); UI.sheet('sh-money'); setTimeout(function () { var i = $('#mf-v'); if (i) i.focus(); }, 320);
  }
  function renderMoney() {
    var g = gById(MF.gid), per = perPeriod(g), quick = [];
    if (MF.sign > 0) { if (per) quick.push(per); [5, 10, 20, 50].forEach(function (q) { if (quick.indexOf(q) < 0) quick.push(q); }); }
    else quick = [10, 20, 50, 100];
    var html = '<div class="sv-amtbox"><span>' + esc(cur()) + '</span><input id="mf-v" type="text" inputmode="decimal" maxlength="9" placeholder="0" value="' + esc(MF.v) + '" aria-label="Amount"></div>' +
      '<div class="ui-chips" style="justify-content:center">' + quick.slice(0, 5).map(function (q) { return '<button type="button" class="ui-chip" data-q="' + q + '">' + money(q, q % 1 ? 2 : 0) + '</button>'; }).join('') + '</div>' +
      '<div class="sv-lab">' + (MF.sign > 0 ? 'Where it came from (if you like)' : 'What it was for (if you like)') + '</div><input class="ui-input" id="mf-note" type="text" maxlength="40" placeholder="' + (MF.sign > 0 ? 'Like birthday money' : 'Like a car repair') + '" value="' + esc(MF.note) + '">' +
      '<div class="sv-lab">When</div><div class="ui-chips"><button type="button" class="ui-chip' + (MF.d === today() ? ' on' : '') + '" data-md="' + today() + '">Today</button><button type="button" class="ui-chip' + (MF.d === addDays(today(), -1) ? ' on' : '') + '" data-md="' + addDays(today(), -1) + '">Yesterday</button><input class="ui-input" type="date" id="mf-d" value="' + MF.d + '" max="' + today() + '" style="width:auto;flex:1;min-width:140px;height:34px"></div><div style="height:14px"></div>';
    $('#mf-body').innerHTML = html;
    var fit = function () { var i = $('#mf-v'); i.style.width = Math.max(1.4, (i.value || '0').length + 0.4) + 'ch'; };
    fit();
    $('#mf-v').oninput = function () { MF.v = this.value; fit(); };
    $('#mf-note').oninput = function () { MF.note = this.value; };
    $$('#mf-body [data-q]').forEach(function (b) { b.onclick = function () { MF.v = b.getAttribute('data-q'); $('#mf-v').value = MF.v; fit(); }; });
    $$('#mf-body [data-md]').forEach(function (b) { b.onclick = function () { MF.d = b.getAttribute('data-md'); renderMoney(); }; });
    $('#mf-d').onchange = function () { if (this.value) { MF.d = this.value > today() ? today() : this.value; renderMoney(); } };
  }
  $('#mf-save').onclick = function () {
    var g = gById(MF.gid), v = parseFloat(String(MF.v).replace(/[^0-9.,]/g, '').replace(',', '.'));
    if (!isFinite(v) || v <= 0) { UI.need($('#mf-v'), 'How much?'); return; }
    v = Math.round(v * 100) / 100;
    if (MF.sign < 0 && v > saved(g)) { UI.need($('#mf-v'), 'There’s ' + money(saved(g), 2) + ' in this goal'); return; }
    var was = done(g), before = frac(g) || 0;
    g.pays.push({ id: uid(), d: MF.d, v: MF.sign * v, note: (MF.note || '').trim() });
    if (!was && done(g)) g.fin = today(); if (was && !done(g)) g.fin = null;
    save(); UI.close('sh-money'); renderGoal(); renderHome();
    var after = frac(g) || 0, hit = [0.25, 0.5, 0.75].filter(function (m) { return before < m && after >= m; }).pop();
    UI.toast(!was && done(g) ? 'Goal reached. Well done.' : MF.sign > 0 ? '+' + money(v, 2) + ' to ' + g.name + (hit && UI.on('miles') ? '. ' + Math.round(hit * 100) + '% there' : '') : money(v, 2) + ' taken out');
  };

  /* ---------- a goal: new or changed ---------- */
  var GF = null;
  function openGoalForm(id, pre) {
    var g = id ? gById(id) : null;
    GF = g ? JSON.parse(JSON.stringify(g)) : Object.assign({ id: null, name: '', pic: 'star', col: COLS[0], target: null, date: null, freq: 'week', start: today(), pays: [], first: '' }, pre || {});
    GF.isNew = !g; GF.noLimit = !!g && !g.target; GF.hasDate = !!GF.date;
    $('#gf-t').textContent = g ? 'Edit goal' : 'New goal';
    renderGF(); UI.sheet('sh-goal');
  }
  function renderGF() {
    var p = GF, body = $('#gf-body'), sc = body.parentNode, y = sc.scrollTop;
    var per = null;
    if (!p.noLimit && p.target && p.hasDate && p.date) { var left = p.target - (p.isNew ? (+p.first || 0) : p.pays.reduce(function (a, x) { return a + x.v; }, 0)), days = between(today(), p.date); if (left > 0 && days > 0) per = Math.ceil(left / Math.max(1, Math.ceil(days / FREQ[p.freq][0])) * 100) / 100; }
    var html = '<div class="sv-lab" style="margin-top:6px">What you’re saving for</div><input class="ui-input" id="gf-name" type="text" maxlength="32" placeholder="Like a summer holiday" value="' + esc(p.name) + '">' +
      '<div class="sv-lab">A picture</div><div class="sv-pics" style="--c:' + p.col + '">' + ['plane', 'car', 'home', 'gift', 'ring', 'laptop', 'phone', 'umbrella', 'baby', 'cap', 'paw', 'bike', 'music', 'star', 'coin', 'trophy'].slice(0, 12).map(function (k) { return '<button type="button" class="sv-pic' + (p.pic === k ? ' on' : '') + '" data-pic="' + k + '" aria-label="' + k + '">' + pic(k) + '</button>'; }).join('') + '</div>' +
      '<div class="sv-lab">Its colour</div><div class="sv-cols">' + COLS.map(function (c) { return '<button type="button" class="sv-col' + (p.col === c ? ' on' : '') + '" data-col="' + c + '" style="--c:' + c + '" aria-label="Colour"></button>'; }).join('') + '</div>' +
      '<div class="sv-lab">How much</div><div class="ui-seg" id="gf-lim"><button type="button" data-v="1"' + (!p.noLimit ? ' class="on"' : '') + '>A set amount</button><button type="button" data-v="0"' + (p.noLimit ? ' class="on"' : '') + '>No limit</button></div>' +
      (!p.noLimit ? '<input class="ui-input" id="gf-target" type="text" inputmode="decimal" maxlength="9" placeholder="' + esc(cur()) + ' How much in all" value="' + (p.target ? esc(p.target) : '') + '" style="margin-top:10px">' : '') +
      (!p.noLimit ? '<div data-f="plan"><div class="sv-lab">By when</div><div class="ui-chips"><button type="button" class="ui-chip' + (!p.hasDate ? ' on' : '') + '" data-hd="0">No date</button><button type="button" class="ui-chip' + (p.hasDate ? ' on' : '') + '" data-hd="1">Pick a date</button></div>' + (p.hasDate ? '<input class="ui-input" type="date" id="gf-date" value="' + (p.date || addDays(today(), 180)) + '" min="' + addDays(today(), 1) + '" style="margin-top:10px">' : '') +
        (p.hasDate ? '<div class="sv-lab">How often you put money in</div><div class="ui-seg" id="gf-freq"><button type="button" data-v="week"' + (p.freq === 'week' ? ' class="on"' : '') + '>Weekly</button><button type="button" data-v="fort"' + (p.freq === 'fort' ? ' class="on"' : '') + '>Fortnightly</button><button type="button" data-v="month"' + (p.freq === 'month' ? ' class="on"' : '') + '>Monthly</button></div>' + (per ? '<p class="sv-help">That’s <strong>' + money(per, 2) + ' ' + FREQ[p.freq][1] + '</strong> to get there.</p>' : '') : '') + '</div>' : '') +
      (p.isNew ? '<div class="sv-lab">Already put aside (if you have)</div><input class="ui-input" id="gf-first" type="text" inputmode="decimal" maxlength="9" placeholder="' + esc(cur()) + '0" value="' + esc(p.first || '') + '">' : '') + '<div style="height:20px"></div>';
    body.innerHTML = html; sc.scrollTop = y;
    $('#gf-name').oninput = function () { p.name = this.value; };
    $$('[data-pic]', body).forEach(function (b) { b.onclick = function () { p.pic = b.getAttribute('data-pic'); renderGF(); }; });
    $$('[data-col]', body).forEach(function (b) { b.onclick = function () { p.col = b.getAttribute('data-col'); renderGF(); }; });
    $$('#gf-lim [data-v]', body).forEach(function (b) { b.onclick = function () { p.noLimit = b.getAttribute('data-v') === '0'; renderGF(); }; });
    var t = $('#gf-target'); if (t) t.oninput = function () { var v = parseFloat(this.value.replace(/[^0-9.,]/g, '').replace(',', '.')); p.target = isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null; var h = $('.sv-help', body); if (h || p.hasDate) { clearTimeout(t._t); t._t = setTimeout(function () { renderGF(); var n = $('#gf-target'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 700); } };
    $$('[data-hd]', body).forEach(function (b) { b.onclick = function () { p.hasDate = b.getAttribute('data-hd') === '1'; if (p.hasDate && !p.date) p.date = addDays(today(), 180); renderGF(); }; });
    var d = $('#gf-date'); if (d) d.onchange = function () { if (d.value) { p.date = d.value <= today() ? addDays(today(), 1) : d.value; renderGF(); } };
    $$('#gf-freq [data-v]', body).forEach(function (b) { b.onclick = function () { p.freq = b.getAttribute('data-v'); renderGF(); }; });
    var f = $('#gf-first'); if (f) f.oninput = function () { p.first = this.value; };
  }
  $('#gf-save').onclick = function () {
    var p = GF;
    if (!(p.name || '').trim()) { UI.need($('#gf-name'), 'What are you saving for?'); return; }
    if (!p.noLimit && !p.target) { UI.need($('#gf-target'), 'How much in all?'); return; }
    var g = p.isNew ? { id: uid(), pays: [], start: today() } : gById(p.id);
    g.name = p.name.trim(); g.pic = p.pic; g.col = p.col; g.target = p.noLimit ? null : p.target; g.date = !p.noLimit && p.hasDate ? p.date : null; g.freq = p.freq || 'week';
    if (p.isNew) { var first = parseFloat(String(p.first || '').replace(/[^0-9.,]/g, '').replace(',', '.')); if (isFinite(first) && first > 0) g.pays.push({ id: uid(), d: today(), v: Math.round(first * 100) / 100, note: 'Already put aside' }); S.goals.push(g); }
    if (done(g) && !g.fin) g.fin = today(); if (!done(g)) g.fin = null;
    save(); UI.close('sh-goal'); renderHome(); if (UI.top() === 'gl') renderGoal(); else if (p.isNew) openGoal(g.id);
    UI.toast(p.isNew ? g.name + ' added' : 'Saved');
  };

  /* ---------- settings ---------- */
  function renderSet() { $$('#st-cur [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === cur()); }); UI.sw($('#st-fin'), !!S.set.fin); }
  $$('#st-cur [data-v]').forEach(function (b) { b.onclick = function () { S.set.cur = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  $('#st-fin').onclick = function () { S.set.fin = !S.set.fin; save(); UI.sw(this, S.set.fin); renderHome(); };
  $('#st-copy').onclick = function () {
    var lines = ['goal\\ttarget\\tby\\tdate\\tin or out\\tamount\\tnote'];
    S.goals.forEach(function (g) { g.pays.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (p) { lines.push([g.name, g.target || '', g.date || '', p.d, p.v < 0 ? 'out' : 'in', Math.abs(p.v).toFixed(2), p.note || ''].join('\\t')); }); if (!g.pays.length) lines.push([g.name, g.target || '', g.date || '', '', '', '', ''].join('\\t')); });
    $('#tx-text').value = lines.join('\\n'); UI.sheet('sh-text');
  };
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { UI.toast(ok ? 'Copied' : 'Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };
  $('#st-wipe').onclick = function () { var keep = JSON.stringify(S); S.goals = []; save(); UI.pop(); renderHome(); UI.toast('Everything deleted', { undo: function () { S = JSON.parse(keep); save(); renderHome(); } }); };

  /* ---------- moving around ---------- */
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#h-add').innerHTML = icon('add'); $('#h-add').onclick = function () { openGoalForm(null); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { renderHome(); if (UI.top() === 'gl') renderGoal(); } });
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};