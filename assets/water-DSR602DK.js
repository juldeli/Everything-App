var e=`<!doctype html>
<!-- NAME: Water
IDEA: Tap a cup to log a drink and watch the glass fill in the colours of what you drank; caffeine, sugar and challenges too.
SHORT: Drink enough, one tap a cup
PALETTE: #146aa8, #1e8fd6, #ffffff, #0e2a3d, #5fd0f0
MODEL: Water Reminder - Daily Tracker, Waterllama, WaterMinder, Plant Nanny -->
<html lang="en" data-seed="#1e8fd6" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#146aa8">
<title>Water</title>
<script type="application/json" id="ui-features">
[
{
"id": "streak",
"label": "Streak",
"say": "Days in a row, with a freeze for one missed day a week",
"icon": "flame",
"hide": "#streak"
},
{
"id": "hist",
"label": "History",
"say": "Your week, your month and what you drink",
"icon": "chart",
"hide": "[data-tab=hist]"
},
{
"id": "chal",
"label": "Challenges",
"say": "A few days of one small change, like a fizz-free week",
"icon": "trophy",
"hide": "[data-tab=chal], #chnow"
},
{
"id": "nut",
"label": "Caffeine and sugar",
"say": "What your drinks add up to, against the NHS's limits",
"icon": "bolt",
"hide": "#nut, #h-caf-w, #s-caff-w"
},
{
"id": "boost",
"label": "Hot days and exercise",
"say": "Raise today's goal when it's hot or you've trained",
"icon": "sun",
"hide": "#boost"
},
{
"id": "usual",
"label": "Your usual drinks",
"say": "The drinks you have most, one tap each",
"icon": "cup",
"hide": "#usual"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --dots: #ff8a3d; --dots-ink: #fff; --aqua: #5fd0f0; --deep: #1e8fd6; --lift: 0 1px 2px rgba(14, 42, 61, .05), 0 10px 26px rgba(14, 42, 61, .08); }
:root:not([data-dark]) { --bg: #eef7fc; }
.wa-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.wa-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.wa-top h1 { margin: 0; }
.wa-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
/* days in a row: this week as dots, and how many (pick B, 21 December 2026) */
.wa-run { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 12px var(--side) 0; }
.wa-streak { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; margin-top: -2px; border-radius: 14px; background: var(--surface); box-shadow: var(--lift); font: 700 15px/1 var(--ui-font); color: var(--ink); }
.wa-streak svg.ui-i { width: 17px; height: 17px; color: var(--dots); }

/* the glass: the main thing, filled to today's share */
.wa-hero { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 8px; padding: 6px var(--side) 0; }
.wa-num b { display: block; font: 800 56px/1 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; color: var(--ink); }
.wa-num b small { font-size: 22px; font-weight: 700; color: var(--ink2); margin-left: 3px; letter-spacing: 0; }
.wa-num span { display: block; margin-top: 6px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.wa-num span:first-child { margin: 0 0 4px; }
.wa-num .pct { display: inline-flex; margin-top: 12px; height: 30px; align-items: center; padding: 0 12px; border-radius: 15px; background: color-mix(in srgb, var(--deep) 14%, transparent); color: var(--deep); font: 800 15px/1 var(--ui-font); }
.wa-num .pct.done { background: var(--deep); color: #fff; }
.wa-glass { width: min(150px, 38vw); aspect-ratio: 150 / 210; position: relative; }
.wa-glass svg { width: 100%; height: 100%; display: block; overflow: visible; }
/* on a short phone a smaller glass keeps "Drinks today" clear of the note that comes up after a tap (22 December 2026) */
@media (max-height: 699px) { .wa-glass { width: 108px; } }
@media (prefers-reduced-motion: no-preference) { .wa-glass .wave { animation: wa-wave 3.2s linear infinite; } .wa-glass .wave2 { animation-duration: 4.6s; animation-direction: reverse; } }
@keyframes wa-wave { to { transform: translateX(-80px); } }
.wa-glass .level { transition: transform 700ms cubic-bezier(.32, .72, 0, 1); }
:root[data-dark] .wa-glass .shine { opacity: .14; }

/* cups, one tap each */
.wa-cups { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 18px var(--side) 0; }
.wa-cup { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); color: var(--ink); }
.wa-cup:active { transform: scale(.94); transition-duration: 60ms; }
.wa-cup svg { width: 30px; height: 36px; }
.wa-cup b { font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.wa-cup small { font: 500 12px/14px var(--ui-font); color: var(--ink2); }
.wa-cup.add { background: var(--deep); color: #fff; }
.wa-cup.add small { color: rgba(255, 255, 255, .85); }
.wa-cup.pop { animation: wa-pop var(--m-bouncy); }
@keyframes wa-pop { from { transform: scale(.9); } }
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
.wa-types { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.wa-types button { padding: 8px 2px 7px; border-radius: 14px; background: var(--fill); display: flex; flex-direction: column; align-items: center; gap: 3px; font: 600 11px/13px var(--ui-font); color: var(--ink); }
.wa-types button.on { background: color-mix(in srgb, var(--dc) 22%, var(--fill)); box-shadow: inset 0 0 0 2px var(--dc); }
.wa-types svg { width: 24px; height: 26px; color: var(--dc); }
.wa-amt { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 16px 0 10px; }
.wa-amt .ui-iconbtn { width: 52px; height: 52px; border-radius: 50%; background: var(--fill); }
.wa-amt b { min-width: 130px; text-align: center; font: 800 46px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.wa-amt b small { font-size: 18px; color: var(--ink2); margin-left: 3px; }
.wa-lab { display: block; margin: 14px 0 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }

/* 17 December 2026: as deep as the leaders of the kind */
.wa-boostrow { display: flex; gap: 8px; padding: 14px var(--side) 0; }
.wa-boostrow:empty { display: none; }
.wa-boost { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); font: 600 14px/1 var(--ui-font); color: var(--ink); white-space: nowrap; transition: background var(--t-tick) linear, color var(--t-tick) linear; }
.wa-boost svg.ui-i { width: 17px; height: 17px; color: var(--ink2); }
.wa-boost small { font: 600 12px/1 var(--ui-font); color: var(--ink3); }
.wa-boost.on { background: var(--deep); color: #fff; }
.wa-boost.on svg.ui-i, .wa-boost.on small { color: rgba(255, 255, 255, .85); }
.wa-boost:active { transform: scale(.96); }
.wa-sh2 { margin: 22px 0 10px; }
.wa-sh2 h3 { margin: 0; font: 700 17px/22px var(--ui-font); }
.wa-usual { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
.wa-us { display: grid; grid-template-columns: 34px minmax(0, 1fr) 18px; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.wa-us .ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; background: color-mix(in srgb, var(--dc) 18%, transparent); color: var(--dc); }
.wa-us .ic svg { width: 20px; height: 22px; }
.wa-us b { display: block; font: 600 14px/18px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wa-us small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.wa-us > svg.ui-i { width: 18px; height: 18px; color: var(--deep); }
.wa-us:active { transform: scale(.97); }
.wa-us.pop { animation: wa-pop var(--m-bouncy); }
.wa-nut { display: flex; align-items: center; gap: 14px; width: calc(100% - 2 * var(--side)); margin: 14px var(--side) 0; padding: 12px 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.wa-nut .h { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; }
.wa-nut .h svg { width: 46px; height: 46px; flex: none; }
.wa-nut b { display: block; font: 800 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; }
.wa-nut b small { font: 600 13px/1 var(--ui-font); color: var(--ink2); }
.wa-nut .h > span > small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.wa-nut > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); flex: none; }
.wa-chnow { display: grid; grid-template-columns: 40px minmax(0, 1fr) 16px; align-items: center; gap: 12px; width: calc(100% - 2 * var(--side)); margin: 14px var(--side) 0; padding: 10px 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.wa-chnow .art svg { width: 40px; height: 40px; display: block; }
.wa-chnow b { display: block; font: 600 15px/20px var(--ui-font); }
.wa-chnow small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.wa-chnow > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.wa-nutfigs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.wa-nutfigs div { padding: 14px; border-radius: 16px; background: var(--fill); }
.wa-nutfigs b { display: block; font: 800 26px/30px var(--ui-display); font-variant-numeric: tabular-nums; }
.wa-nutfigs span { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
#nut-body .wa-list { box-shadow: none; background: var(--fill); }
#nut-body .wa-row { background: transparent; }
.wa-dknut { min-height: 18px; margin: 10px 0 0; text-align: center; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.wa-types button span { display: block; text-align: center; padding: 0 2px; }
.wa-hseg { margin: 0 var(--side) 12px; }
.wa-lg { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 6px 12px; margin-top: 10px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.wa-lg.two { grid-template-columns: repeat(2, auto); }
.wa-lg:empty { display: none; }
.wa-lg i { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
#h-caf .ui-bars-col.over i { background: var(--bad); }

/* challenges, each with our own badge */
.wa-chs { display: grid; gap: 10px; padding: 0 var(--side); }
.wa-ch { padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.wa-ch .top { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 12px; align-items: center; }
.wa-ch .art svg { width: 52px; height: 52px; display: block; }
.wa-ch .top b { display: block; font: 700 17px/22px var(--ui-font); }
.wa-ch .top small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.wa-ch .mid { margin-top: 12px; }
.wa-ch .mid b { font: 700 15px/20px var(--ui-font); }
.wa-ch .mid small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.wa-dots { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 6px; margin-top: 10px; }
.wa-dots.many { grid-template-columns: repeat(11, minmax(0, 1fr)); gap: 5px; }
.wa-dots i { display: block; width: 100%; max-width: 22px; aspect-ratio: 1; border-radius: 50%; background: var(--fill); }
.wa-dots i.met { background: var(--deep); }
.wa-dots i.missed { background: var(--bad); }
.wa-dots i.open { background: color-mix(in srgb, var(--deep) 25%, var(--fill)); }
.wa-dots i.now { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--deep); }
.wa-ch .acts { display: flex; gap: 8px; margin-top: 14px; }
.wa-try .art svg { width: 40px; height: 40px; display: block; }
.wa-try .go { flex: none; height: 32px; padding: 0 14px; border-radius: 16px; display: inline-flex; align-items: center; background: color-mix(in srgb, var(--deep) 14%, transparent); color: var(--deep); font: 700 14px/1 var(--ui-font); }
.wa-list .wa-try + .wa-try { box-shadow: inset 0 .5px 0 var(--line); }
.wa-won { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.wa-won .b { padding: 12px 6px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: center; }
.wa-won .b svg { width: 52px; height: 52px; display: block; margin: 0 auto 6px; }
.wa-won .b b { display: block; font: 600 13px/17px var(--ui-font); }
.wa-won .b small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
/* the small way to where a fact comes from: as high as a finger, in line with the words above it */
.wa-srcb { display: block; min-height: 44px; margin: 0 0 -8px; padding: 0 12px 0 0; font: 600 14px/19px var(--ui-font); color: var(--accent); }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root:not([data-dark]) { --bg: #f3f9fd; }
:root { --sky1: color-mix(in oklab, var(--accent) 74%, #0a2a48); --sky2: color-mix(in oklab, var(--accent) 88%, #0f4a78); --sky3: color-mix(in oklab, var(--accent) 45%, #dff4ff); }
:root { --c-a: color-mix(in oklab, var(--accent) 92%, #fff); --c-b: color-mix(in oklab, var(--accent) 90%, #0a2a48); --c-c: color-mix(in oklab, var(--accent) 74%, #0a2a48); --c-d: color-mix(in oklab, var(--accent) 58%, #0a2a48); --c-e: color-mix(in oklab, var(--accent) 42%, #0a2a48); }
:root[data-dark] { --sky1: color-mix(in oklab, var(--accent) 40%, #061524); --sky2: color-mix(in oklab, var(--accent) 48%, #061524); --sky3: color-mix(in oklab, var(--accent) 60%, #0a2238); }
.wa-sky { background-color: var(--sky1); background-image: linear-gradient(180deg, var(--sky1) 0, var(--sky2) 42%, var(--sky3) 100%); box-shadow: 0 -300px 0 var(--sky1); padding-bottom: 46px; }
#home .wa-top h1, #home .wa-top p, #home .wa-num b, #home .wa-num b small, #home .wa-num span { color: #fff; }
#home .wa-top p, #home .wa-num span { opacity: .95; }
#home .wa-run { --ink2: #fff; --ink3: rgba(255, 255, 255, .85); --ink: #fff; }
#home .wa-streak { color: var(--deep); background: #fff; }
#home .wa-hero { grid-template-columns: 1fr; justify-items: center; padding-top: 2px; gap: 26px; text-align: center; }
#home .wa-num { display: flex; flex-direction: column; align-items: center; }
.wa-num b { font-size: 60px; }
.wa-num .pct { display: none; }
.wa-glass { width: min(124px, 31vw); }
@media (max-height: 699px) { .wa-glass { width: 118px; } #home .wa-hero { gap: 26px; } .wa-num b { font-size: 48px; } }
.wa-panel { position: relative; margin-top: -30px; padding: 18px 0 4px; border-radius: 30px 30px 0 0; background: var(--bg); }
.wa-panel .wa-cups { margin-top: 0; }
.wa-panel .wa-boostrow { margin-top: 16px; }
/* on an ordinary iPhone too, once the row of days stands above the glass (24 December 2026) */
@media (max-height: 810px) { .wa-glass { width: 116px; } #home .wa-hero { gap: 18px; } .wa-sky { padding-bottom: 40px; } .wa-panel .wa-boostrow { margin-top: 8px; } .wa-panel .wa-sec { margin-top: 24px; } }
@media (max-height: 699px) { .wa-glass { width: 108px; } #home .wa-hero { gap: 18px; } .wa-num b { font-size: 48px; } }
.wa-cups { gap: 10px; }
.wa-cup { padding: 14px 4px 12px; border-radius: 22px; color: #fff; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), 0 8px 18px -8px rgba(14, 42, 61, .45); }
.wa-cup small { color: #fff; opacity: .95; }
.wa-cup svg { width: 34px; height: 40px; }
.wa-cup.c0 { background: linear-gradient(170deg, var(--c-a), var(--c-b)); }
.wa-cup.c1 { background: linear-gradient(170deg, var(--c-b), var(--c-c)); }
.wa-cup.c2 { background: linear-gradient(170deg, var(--c-c), var(--c-d)); }
.wa-cup.c3 { background: linear-gradient(170deg, var(--c-d), var(--c-e)); }
.wa-us { background: linear-gradient(150deg, color-mix(in srgb, var(--dc) 13%, var(--surface)), var(--surface) 70%) !important; }
.wa-us .ic, .wa-row .ic { background: linear-gradient(160deg, color-mix(in srgb, var(--dc) 78%, #fff), var(--dc)) !important; color: #fff !important; }
.wa-us .ic svg [stroke="currentColor"], .wa-row .ic svg [stroke="currentColor"] { stroke: #fff; }
.wa-us .ic svg [fill]:not([fill="none"]), .wa-row .ic svg [fill]:not([fill="none"]) { fill: rgba(255, 255, 255, .62); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll">
      <div class="wa-in">
        <div class="wa-sky" data-top><div class="wa-top"><div><h1 class="ui-largetitle">Today</h1><p id="home-date"></p></div></div>
        <div class="wa-run" id="streak" hidden><div id="run-dots"></div><span class="wa-streak" id="run-n"></span></div>
        <div class="wa-hero"><div class="wa-num" id="num" data-roll></div><div class="wa-glass" id="glass"></div></div>
        </div><div class="wa-panel">
        <div class="wa-cups" id="cups"></div>
        <div class="wa-boostrow" id="boost"></div>
        <div id="usual"></div>
        <div id="nut"></div>
        <div id="chnow"></div>
        <div class="wa-sec"><div class="wa-sh"><h2>Drinks today</h2><span id="d-s"></span></div><div class="wa-list" id="list"></div></div>
        </div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab" type="button" data-tab="chal"><span data-ti="trophy"></span>Challenges</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- History -->
  <section class="ui-screen has-tabbar" id="hist" hidden>
    <div class="ui-scroll">
      <div class="wa-in">
        <div class="wa-top"><div><h1 class="ui-largetitle">History</h1><p id="h-sub"></p></div></div>
        <div class="wa-sec" style="margin-top:18px"><div class="wa-figs" id="h-figs"></div></div>
        <div class="wa-sec"><div class="wa-sh"><h2 id="h7-t">Last 7 days</h2><span id="h7-s"></span></div><div class="ui-seg wa-hseg" id="h-seg"><button type="button" data-n="7" class="on" aria-pressed="true">Week</button><button type="button" data-n="30" aria-pressed="false">Month</button></div><div class="wa-month"><div id="h7"></div><div class="wa-lg" id="h7-lg"></div></div></div>
        <div class="wa-sec"><div class="wa-month"><div class="wa-mhead"><button class="ui-iconbtn" type="button" id="m-prev" aria-label="Month before"></button><span id="m-lab"></span><button class="ui-iconbtn" type="button" id="m-next" aria-label="Month after"></button></div><div class="wa-cal" id="cal"></div></div></div>
        <div class="wa-sec" id="h-caf-w" hidden><div class="wa-sh"><h2>Caffeine</h2><span id="h-caf-s"></span></div><div class="wa-month"><div id="h-caf"></div></div></div>
        <div class="wa-sec"><div class="wa-sh"><h2>What you drink</h2><span>Last 30 days</span></div><div class="wa-list" id="h-mix"></div></div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab" type="button" data-tab="chal"><span data-ti="trophy"></span>Challenges</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Challenges -->
  <section class="ui-screen has-tabbar" id="chal" hidden>
    <div class="ui-scroll">
      <div class="wa-in">
        <div class="wa-top"><div><h1 class="ui-largetitle">Challenges</h1><p id="c-sub"></p></div></div>
        <div class="wa-sec" style="margin-top:18px" id="c-now"></div>
        <div class="wa-sec" id="c-try"></div>
        <div class="wa-sec" id="c-won"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab on" type="button" data-tab="chal"><span data-ti="trophy"></span>Challenges</button>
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
          <button class="ui-row" type="button" id="s-cups"><span class="ui-row-main"><span class="ui-row-title">Cups on Today</span></span><span class="ui-row-value" id="s-cups-v" style="font-size:15px"></span></button>
        </div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Units</h3></div><div class="ui-pad"><div class="ui-seg" id="s-unit"><button type="button" data-v="ml">ml</button><button type="button" data-v="oz">fl oz</button></div></div></div>
        <div class="ui-section" id="s-caff-w" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Caffeine limit</h3></div><div class="ui-pad"><div class="ui-seg" id="s-caff"><button type="button" data-c="400">400 mg</button><button type="button" data-c="200">200 mg</button><button type="button" data-c="0">Off</button></div></div><p class="ui-footnote" style="padding:8px var(--side) 0;margin:0">Up to 400 mg a day is not a worry for healthy adults, says the European Food Safety Authority. If you're pregnant, the NHS says no more than 200 mg.</p></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the health facts here come from</span></span></button>
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every drink</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every drink you logged. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="ui-footnote" style="padding:14px var(--side) 0">The NHS says to aim for 6 to 8 glasses a day, and that you may need more when it is hot, when you are active for a long time, or when you are ill. Water, milk, tea and coffee all count. "Hot day" and "I exercised" each add 500 ml: a round number of ours, so change your goal if it doesn't suit you. This is a log, not medical advice. If your doctor has told you how much to drink, keep to that.</p>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
      <button class="ui-tab" type="button" data-tab="chal"><span data-ti="trophy"></span>Challenges</button>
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
    <p class="wa-dknut" id="dk-nut"></p>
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
    <span class="wa-lab">Or start from what dietitians say</span>
    <div class="ui-chips" id="gl-adv" style="flex-wrap:wrap"></div>
    <p class="ui-footnote" style="margin:12px 0 0">The British Dietetic Association's averages for drinks in a day, from age 14. An estimate, not medical advice: you may need more in the heat or when you exercise. If your doctor has set you a limit, keep to it.</p>
    <button class="wa-srcb" type="button" data-srcs>Sources</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- caffeine and sugar today -->
<div class="ui-sheet" id="sh-nut" hidden role="dialog" aria-label="Caffeine and sugar">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Caffeine and sugar</h2><button class="ui-navbtn" type="button" data-close="sh-nut">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="nut-body"></div><div style="height:18px"></div></div>
</div>

<!-- where the health facts here come from (22 December 2026). The pages are named in the list below it, and our own page opens them:
     their addresses are in src/lib/sources.ts, never in here -->
<div class="ui-sheet" id="sh-src" hidden role="dialog" aria-label="Sources">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Sources</h2><button class="ui-navbtn strong" type="button" data-close="sh-src">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad" id="src-say" style="margin:0 0 12px"></p><div class="ui-list" id="src-list"></div><div style="height:20px"></div></div>
</div>

<!-- cups -->
<div class="ui-sheet" id="sh-cups" hidden role="dialog" aria-label="Your cups">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="cp-cancel">Cancel</button><h2>Your cups</h2><button class="ui-navbtn strong" type="button" id="cp-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><p class="ui-footnote" style="margin:0 0 12px">The sizes you drink most, in ml. One tap on Today adds one.</p><div id="cp-list"></div><div style="height:18px"></div></div></div>
</div>

<script type="application/json" id="ui-sources">
[
{"id":"nhs-drinks","by":"NHS","title":"Water, drinks and hydration","for":"6 to 8 glasses a day, what counts, and 150 ml of juice"},
{"id":"bda-fluid","by":"British Dietetic Association","title":"Fluid (water and drinks) and hydration","for":"How much to drink in a day"},
{"id":"efsa-caffeine","by":"European Food Safety Authority","title":"Caffeine","for":"400 mg a day for healthy adults, and an espresso"},
{"id":"nhs-pregnancy-foods","by":"NHS","title":"Foods to avoid in pregnancy","for":"200 mg a day when pregnant, and the caffeine in tea, coffee, cola and energy drinks"},
{"id":"nhs-sugar","by":"NHS","title":"Sugar: the facts","for":"30 g of free sugars a day"}
]
<\/script>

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
  var today = function () { return ymd(new Date()); };
  var addDays = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };

  // every kind of drink: name, colour, how it's drawn, caffeine (mg per 100 ml) and free sugars (g per 100 ml), usual size.
  // The caffeine is the NHS's (a cup of instant coffee 100 mg, black or green tea 75, a can of cola 40, a 250 ml energy
  // drink 80) and for an espresso the European Food Safety Authority's (60 ml, 80 mg); a latte is one espresso in milk. Green
  // tea was counted at under half of that until 22 December 2026, which is the wrong way to be out for somebody pregnant.
  var KINDS = [
    ['water', 'Water', '#1e8fd6', 'glass', 0, 0, 250], ['sparkling', 'Sparkling water', '#4fb6e8', 'bottle', 0, 0, 330],
    ['tea', 'Tea', '#b5743a', 'mug', 30, 0, 250], ['green', 'Green tea', '#7fae3a', 'mug', 30, 0, 250],
    ['coffee', 'Coffee', '#6f4a2f', 'mug', 40, 0, 250], ['espresso', 'Espresso', '#4a2f1d', 'cup', 210, 0, 30],
    ['latte', 'Latte', '#c69c6d', 'mug', 22, 0, 300], ['decaf', 'Decaf coffee', '#8b6a52', 'mug', 1, 0, 250],
    ['choc', 'Hot chocolate', '#7b4a32', 'mug', 2, 7, 250], ['milk', 'Milk', '#8aa0b4', 'glass', 0, 0, 250],
    ['juice', 'Juice', '#f29d24', 'glass', 0, 9, 150], ['smoothie', 'Smoothie', '#c2549c', 'glass', 0, 10, 250],
    ['squash', 'Squash', '#e0567a', 'glass', 0, 0, 250], ['soda', 'Fizzy drink', '#3fb07e', 'can', 0, 8, 330],
    ['cola', 'Cola', '#8a3b2a', 'can', 12, 10.6, 330], ['diet', 'Diet cola', '#5c6670', 'can', 12, 0, 330],
    ['energy', 'Energy drink', '#b8c41f', 'can', 32, 11, 250], ['sports', 'Sports drink', '#3fa0d0', 'bottle', 0, 6, 500],
    ['other', 'Other', '#7d6bd6', 'glass', 0, 0, 250]
  ];
  var TYPES = {}; KINDS.forEach(function (x) { TYPES[x[0]] = { id: x[0], name: x[1], c: x[2], sh: x[3], caf: x[4], sug: x[5], def: x[6] }; });
  var kind = function (k) { return TYPES[k] || TYPES.other; };
  var FIZZ = ['soda', 'cola', 'diet', 'energy'], JUICY = ['juice', 'smoothie'];
  var nutOn = function () { return !UI.on || UI.on('nut'); };

  // our own drawings of each drink: a glass, a mug, a small cup, a can or a bottle
  function cupArt(k, fill) {
    var T = kind(k), c = T.c, f = fill == null ? .6 : fill;
    if (T.sh === 'mug') return '<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M5 9h17v16a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 ' + (31 - 20 * f).toFixed(1) + 'h15v-2 V25a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5z" fill="' + c + '" opacity=".85"/><path d="M22 13h2.5a3.5 3.5 0 0 1 0 7H22" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 3c-1 1.5 1 2.5 0 4M15 3c-1 1.5 1 2.5 0 4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/></svg>';
    if (T.sh === 'cup') return '<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M7 15h14v5a7 7 0 0 1-14 0z" fill="' + c + '" opacity=".9"/><path d="M7 15h14v5a7 7 0 0 1-14 0z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M21 17h2a3 3 0 0 1 0 6h-2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 31h20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 6c-1 1.5 1 2.5 0 4M17 6c-1 1.5 1 2.5 0 4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/></svg>';
    if (T.sh === 'can') return '<svg viewBox="0 0 30 36" aria-hidden="true"><rect x="8" y="5" width="14" height="27" rx="3" fill="' + c + '" opacity=".88"/><rect x="8" y="5" width="14" height="27" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 9h10M10 28h10" stroke="currentColor" stroke-width="1.3" opacity=".5"/><path d="M12.5 14v9" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></svg>';
    if (T.sh === 'bottle') return '<svg viewBox="0 0 30 36" aria-hidden="true"><clipPath id="cb' + k + '"><path d="M12 3h6v5l3 4v20a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V12l3-4z"/></clipPath><rect x="0" y="' + (34 - 22 * f).toFixed(1) + '" width="30" height="36" fill="' + c + '" opacity=".85" clip-path="url(#cb' + k + ')"/><path d="M12 3h6v5l3 4v20a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V12l3-4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    var y = (33 - 24 * f).toFixed(1);
    return '<svg viewBox="0 0 30 36" aria-hidden="true"><clipPath id="cl' + k + '"><path d="M6 6h18l-2.2 26a2 2 0 0 1-2 1.8h-9.6a2 2 0 0 1-2-1.8z"/></clipPath><rect x="0" y="' + y + '" width="30" height="36" fill="' + c + '" opacity=".85" clip-path="url(#cl' + k + ')"/><path d="M6 6h18l-2.2 26a2 2 0 0 1-2 1.8h-9.6a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  }
  // the glass on Today: it fills in layers, one colour for each drink, in the order you had them
  function glass() {
    var wave = function (cls, dy, fill, op) { var d = 'M-80 ' + dy; for (var x = -80; x < 240; x += 40) d += ' q10 -7 20 0 t20 0'; d += ' V230 H-80 Z'; return '<path class="' + cls + '" d="' + d + '" fill="' + fill + '" opacity="' + op + '"/>'; };
    return '<svg viewBox="0 0 150 210" aria-hidden="true"><defs><linearGradient id="wg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="230"></linearGradient>' +
      '<clipPath id="gc"><path d="M14 10h122l-12 186a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z"/></clipPath></defs>' +
      '<defs><linearGradient id="gb" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".22" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".38"/></linearGradient>' +
      '<linearGradient id="gs" x1="0" x2="1"><stop offset="0" stop-color="#06263c" stop-opacity=".26"/><stop offset=".2" stop-color="#06263c" stop-opacity="0"/><stop offset=".72" stop-color="#06263c" stop-opacity="0"/><stop offset="1" stop-color="#06263c" stop-opacity=".3"/></linearGradient>' +
      '<linearGradient id="gk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8f7a"/><stop offset="1" stop-color="#e2553f"/></linearGradient>' +
      '<radialGradient id="gf"><stop offset="0" stop-color="#03263d" stop-opacity=".42"/><stop offset="1" stop-color="#03263d" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="80" cy="212" rx="88" ry="15" fill="url(#gf)"/>' +
      '<path d="M78 192L106-8l20-9" fill="none" stroke="url(#gk)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M14 10h122l-12 186a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z" fill="url(#gb)"/>' +
      '<g clip-path="url(#gc)"><g class="level" style="transform:translateY(204px)">' + wave('wave wave2', 4, 'var(--aqua)', .45) + wave('wave', 8, 'url(#wg)', 1) +
      '<circle cx="50" cy="60" r="3" fill="#fff" opacity=".5"/><circle cx="96" cy="96" r="2" fill="#fff" opacity=".45"/><circle cx="70" cy="140" r="2.5" fill="#fff" opacity=".4"/></g></g>' +
      '<path d="M14 10h122l-12 186a10 10 0 0 1-10 9H36a10 10 0 0 1-10-9z" fill="url(#gs)"/>' +
      '<path d="M26 194h98l-.4 4a9 9 0 0 1-9 8H35a9 9 0 0 1-9-8z" fill="#fff" opacity=".42"/>' +
      '<path d="M14 10l12 186a10 10 0 0 0 10 9h78a10 10 0 0 0 10-9l12-186" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<ellipse cx="75" cy="10" rx="61" ry="7.5" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".95" stroke-width="2.5"/>' +
      '<path class="shine" d="M27 34l8.6 134" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".62"/><path d="M41 30l2 30" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>' +
      '<g transform="translate(22 6) rotate(-14)"><circle r="23" fill="#f6b21b"/><circle r="20" fill="#fff6d6"/><circle r="17.6" fill="#ffd64a"/>' + [0, 60, 120].map(function (a) { return '<path d="M-17.6 0h35.2" stroke="#fff6d6" stroke-width="2.4" transform="rotate(' + a + ')"/>'; }).join('') + '<circle r="2.2" fill="#fff6d6"/></g>' +
      [.25, .5, .75].map(function (m) { var y = 196 - m * 172; return '<path d="M114 ' + y.toFixed(1) + 'h12" stroke="#fff" stroke-opacity=".8" stroke-width="2.5" stroke-linecap="round"/>'; }).join('') +
      '<g class="done" transform="translate(118 0)" style="display:none"><circle cx="16" cy="16" r="15" fill="#ffc83d"/><path d="M9 16l5 5 9-10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.goal = S.goal || 2000; S.unit = S.unit || 'ml'; S.drinks = Array.isArray(S.drinks) ? S.drinks : []; S.cups = Array.isArray(S.cups) && S.cups.length === 4 ? S.cups : [150, 250, 330, 500];
  S.boost = S.boost && typeof S.boost === 'object' ? S.boost : {}; S.ch = S.ch && typeof S.ch === 'object' ? S.ch : {}; S.won = Array.isArray(S.won) ? S.won : [];
  S.caff = typeof S.caff === 'number' ? S.caff : 400; S.prof = S.prof && typeof S.prof === 'object' ? S.prof : {};
  var IDX = null;
  var save = function () { IDX = null; UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), seed = 11, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }, kinds = ['water', 'water', 'water', 'tea', 'coffee', 'water', 'juice', 'water', 'squash', 'latte', 'water', 'cola', 'sparkling'];
    for (var d = 40; d >= 0; d--) {
      if (d === 1 || (d > 11 && d < 15)) continue; // yesterday was missed, so its freeze shows; three days off ended the run before
      var day = new Date(now - d * DAY), n = d === 0 ? 4 : 5 + Math.floor(rnd() * 4);
      if (d === 12 || d === 27) n = 3;
      for (var i = 0; i < n; i++) { var t = new Date(day); t.setHours(7 + Math.floor(i * 13 / n), Math.floor(rnd() * 59), 0, 0); if (t.getTime() > now - 10 * MIN) continue; var k = i === 0 ? 'water' : kinds[Math.floor(rnd() * kinds.length)]; if (d < 5 && FIZZ.indexOf(k) >= 0) k = 'water'; S.drinks.push({ id: uid(), t: t.getTime(), ml: k === 'cola' ? 330 : [250, 330, 250, 500, 150][Math.floor(rnd() * 5)], k: k }); }
    }
    S.boost[ymd(new Date(now - 3 * DAY))] = { hot: 1 }; S.boost[ymd(new Date(now - 6 * DAY))] = { ex: 1 };
    S.ch.fizzfree = { start: ymd(new Date(now - 3 * DAY)) };
    S.won.push({ id: 'morning', on: ymd(new Date(now - 15 * DAY)) });
  }

  /* ---------- reading ---------- */
  var amt = function (ml) { return S.unit === 'oz' ? (Math.round(ml / OZ * 10) / 10) + ' fl oz' : Math.round(ml).toLocaleString('en-GB') + ' ml'; };
  var amtN = function (ml) { return S.unit === 'oz' ? String(Math.round(ml / OZ * 10) / 10) : Math.round(ml).toLocaleString('en-GB'); };
  var unitL = function () { return S.unit === 'oz' ? 'fl oz' : 'ml'; };
  function idx() { if (!IDX) { IDX = {}; S.drinks.forEach(function (d) { var k = ymd(new Date(d.t)); (IDX[k] = IDX[k] || []).push(d); }); } return IDX; }
  function drinksOn(k) { return idx()[k] || []; }
  function dayTotal(k) { return drinksOn(k).reduce(function (s, d) { return s + d.ml; }, 0); }
  // today's goal rises on a hot day or after exercise (500 ml is our own round number: settings says so)
  function goalFor(k) { var b = S.boost[k] || {}; return S.goal + (b.hot ? 500 : 0) + (b.ex ? 500 : 0); }
  function caffeineOn(k) { return Math.round(drinksOn(k).reduce(function (s, d) { return s + kind(d.k).caf * d.ml / 100; }, 0)); }
  function sugarOn(k) { return Math.round(drinksOn(k).reduce(function (s, d) { return s + kind(d.k).sug * d.ml / 100; }, 0)); }
  // days in a row with a drink logged; the kit gives one missed day a week a freeze (22 December 2026)
  function run() { return UI.streak(Object.keys(idx())); }
  function ring(frac, size, w, col) {
    var r = (size - w) / 2, C = 2 * Math.PI * r;
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" style="stroke:var(--fill)" stroke-width="' + w + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" style="stroke:' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - Math.max(0, Math.min(1, frac)))).toFixed(2) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>';
  }

  /* ---------- today ---------- */
  function paintGlass() {
    var g = $('#glass'); if (!g.firstChild) g.innerHTML = glass();
    var k = today(), list = drinksOn(k).slice().sort(function (a, b) { return a.t - b.t; }), total = list.reduce(function (s, d) { return s + d.ml; }, 0), f = total / goalFor(k), F = Math.min(1, f), lv = 196 - F * 172;
    var L = []; list.forEach(function (d) { var last = L[L.length - 1]; if (last && last.k === d.k) last.ml += d.ml; else L.push({ k: d.k, ml: d.ml }); });
    var cum = [0]; L.forEach(function (x, i) { cum.push(cum[i] + x.ml); });
    var Y = function (c) { return Math.max(0, Math.min(230, 196 - (total ? c / total : 0) * F * 172 - lv)); }, stops = '';
    if (L.length <= 1) { var c0 = L.length ? kind(L[0].k).c : '#1e8fd6'; stops = '<stop offset="0" stop-color="' + (L.length && L[0].k !== 'water' ? c0 : '#6fd6f4') + '"/><stop offset="1" stop-color="' + c0 + '"/>'; }
    else for (var i = L.length - 1; i >= 0; i--) { var col = kind(L[i].k).c, a = i === L.length - 1 ? 0 : Y(cum[i + 1]), b = i === 0 ? 230 : Y(cum[i]); stops += '<stop offset="' + (a / 230).toFixed(4) + '" stop-color="' + col + '"/><stop offset="' + (b / 230).toFixed(4) + '" stop-color="' + col + '"/>'; }
    g.querySelector('#wg').innerHTML = stops;
    g.querySelector('.level').style.transform = 'translateY(' + (total ? lv : 204).toFixed(1) + 'px)';
    g.querySelector('.wave2').style.fill = L.length ? kind(L[L.length - 1].k).c : '';
    g.querySelector('.done').style.display = f >= 1 ? '' : 'none';
  }
  function renderHome() {
    checkChallenges();
    var k = today(), tot = dayTotal(k), goal = goalFor(k), f = tot / goal, left = goal - tot, b = S.boost[k] || {};
    $('#home-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var r = run(); $('#streak').hidden = !r.total; UI.dots($('#run-dots'), r, { icon: 'flame' });
    $('#run-n').hidden = !r.n; $('#run-n').innerHTML = icon('flame') + r.n + (r.n === 1 ? ' day' : ' days');
    // until the first drink of the day the big number is the goal, never a zero (pick A, 21 December 2026)
    $('#num').innerHTML = !tot ? '<span>Today\\'s goal</span><b>' + amtN(goal) + '<small>' + unitL() + '</small></b><span>Tap a glass to start</span>' : '<b>' + amtN(tot) + '<small>' + unitL() + '</small></b><span>' + (left > 0 ? amt(left) + ' to go of ' + amt(goal) : 'Goal of ' + amt(goal) + ' reached') + '</span><span class="pct' + (f >= 1 ? ' done' : '') + '">' + Math.round(f * 100) + '%</span>';
    $('#boost').innerHTML = [['hot', 'sun', 'Hot day'], ['ex', 'walk', 'I exercised']].map(function (x) { var on = !!b[x[0]]; return '<button class="wa-boost' + (on ? ' on' : '') + '" type="button" data-b="' + x[0] + '" aria-pressed="' + on + '">' + icon(x[1]) + x[2] + '<small>+' + amtN(500) + '</small></button>'; }).join('');
    $$('#boost [data-b]').forEach(function (bt) { bt.onclick = function () { var id = bt.getAttribute('data-b'), cur = Object.assign({}, S.boost[k] || {}); if (cur[id]) delete cur[id]; else cur[id] = 1; if (Object.keys(cur).length) S.boost[k] = cur; else delete S.boost[k]; save(); renderHome(); UI.toast('Today\\'s goal: ' + amt(goalFor(k))); }; });
    paintGlass();
    $('#cups').innerHTML = S.cups.map(function (ml, i) { return '<button class="wa-cup c' + i + '" type="button" data-cup="' + i + '">' + cupArt('water', .25 + i * .2) + '<b>' + amtN(ml) + '</b><small>' + unitL() + '</small></button>'; }).join('');
    $$('#cups [data-cup]').forEach(function (bt) { bt.onclick = function () { addDrink(S.cups[+bt.getAttribute('data-cup')], 'water', bt); }; });
    renderUsual(); renderNut(k); renderChNow();
    var list = drinksOn(k).slice().sort(function (a, b2) { return b2.t - a.t; });
    $('#d-s').textContent = list.length ? list.length + (list.length === 1 ? ' drink' : ' drinks') : '';
    var addRow = '<button class="wa-row" type="button" id="add-other"><span class="ic" style="--dc:var(--deep)">' + icon('add') + '</span><span class="m"><b>Another drink</b><small>Tea, coffee, juice, any size</small></span></button>';
    $('#list').innerHTML = addRow + list.map(function (d) { var T = kind(d.k); return '<div class="ui-swipe wa-sw" data-id="' + d.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row wa-row" type="button" data-d="' + d.id + '"><span class="ic" style="--dc:' + T.c + '">' + cupArt(d.k, .7) + '</span><span class="m"><b>' + esc(T.name) + '</b><small>' + amt(d.ml) + (T.caf ? ', ' + Math.round(T.caf * d.ml / 100) + ' mg caffeine' : '') + '</small></span><time>' + hm(d.t) + '</time></button></div>'; }).join('');
    $('#add-other').onclick = function () { openDrink(null); };
    $$('#list [data-d]').forEach(function (bt) { bt.onclick = function () { openDrink(S.drinks.filter(function (x) { return x.id === bt.getAttribute('data-d'); })[0]); }; });
    $$('#list .wa-sw').forEach(function (w) { UI.swipeRow(w, function () { removeDrink(w.getAttribute('data-id')); }); });
    fitGlass();
  }
  // your usual drinks, one tap each: the kinds and sizes you have most, other than your cups
  function renderUsual() {
    var count = {}, from = Date.now() - 30 * DAY;
    S.drinks.forEach(function (d) { if (d.t < from || (d.k === 'water' && S.cups.indexOf(d.ml) >= 0)) return; var key = d.k + ':' + d.ml; count[key] = (count[key] || 0) + 1; });
    var top = Object.keys(count).filter(function (x) { return count[x] >= 2; }).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 4);
    $('#usual').innerHTML = top.length ? '<div class="wa-sh wa-sh2"><h3>Your usual</h3></div><div class="wa-usual">' + top.map(function (x) { var p = x.split(':'), T = kind(p[0]); return '<button type="button" class="wa-us" data-k="' + p[0] + '" data-ml="' + p[1] + '" style="--dc:' + T.c + '"><span class="ic">' + cupArt(p[0], .7) + '</span><span class="m"><b>' + esc(T.name) + '</b><small>' + amt(+p[1]) + '</small></span>' + icon('add') + '</button>'; }).join('') + '</div>' : '';
    $$('#usual [data-k]').forEach(function (bt) { bt.onclick = function () { addDrink(+bt.getAttribute('data-ml'), bt.getAttribute('data-k'), bt); }; });
  }
  // caffeine and sugar from today's drinks, against the limits in Sources
  function renderNut(k) {
    var caf = caffeineOn(k), sug = sugarOn(k), el = $('#nut');
    if ((!caf && !sug) || !nutOn()) { el.innerHTML = ''; return; }
    var half = function (v, max, name, unit, col) { return '<div class="h">' + ring(v / max, 46, 5, v > max ? 'var(--bad)' : col) + '<span><b>' + v + '<small> ' + unit + '</small></b><small>' + name + ', of ' + max + ' ' + unit + '</small></span></div>'; };
    el.innerHTML = '<button type="button" class="wa-nut" id="nut-open">' + (S.caff ? half(caf, S.caff, 'Caffeine', 'mg', '#6f4a2f') : '') + half(sug, 30, 'Sugar', 'g', '#f29d24') + icon('forward') + '</button>';
    $('#nut-open').onclick = openNut;
  }
  function openNut() {
    var k = today(), list = drinksOn(k).filter(function (d) { var T = kind(d.k); return T.caf || T.sug; }).sort(function (a, b) { return a.t - b.t; });
    $('#nut-body').innerHTML = '<div class="wa-nutfigs"><div><b>' + caffeineOn(k) + ' mg</b><span>Caffeine today</span></div><div><b>' + sugarOn(k) + ' g</b><span>Sugar from drinks</span></div></div>' +
      (list.length ? '<div class="wa-list" style="margin:16px 0 0">' + list.map(function (d) { var T = kind(d.k), c = Math.round(T.caf * d.ml / 100), s = Math.round(T.sug * d.ml / 100); return '<div class="wa-row"><span class="ic" style="--dc:' + T.c + '">' + cupArt(d.k, .7) + '</span><span class="m"><b>' + esc(T.name) + ', ' + amt(d.ml) + '</b><small>' + [c ? c + ' mg caffeine' : '', s ? s + ' g sugar' : ''].filter(Boolean).join(', ') + '</small></span><time>' + hm(d.t) + '</time></div>'; }).join('') + '</div>' : '') +
      '<p class="ui-footnote" style="margin:16px 0 0">An estimate from average amounts: drinks vary, and squash is counted as no added sugar. Up to 400 mg of caffeine a day is not a worry for healthy adults, says the European Food Safety Authority. If you\\'re pregnant, the NHS says no more than 200 mg. For sugar, the NHS says adults should have no more than 30 g of free sugars a day, and no more than 150 ml of fruit juice and smoothies. Not medical advice.</p>' +
      '<button class="wa-srcb" type="button" data-srcs>Sources</button>';
    $('#nut-body [data-srcs]').onclick = openSources;
    UI.sheet('sh-nut');
  }
  // A page fits or scrolls by a real amount, never a few points (16 December: a third drink made today's page give by
  // 9 points). When it would only just spill over, the glass gives up those few points instead. Measured after the
  // kit has trimmed the page's bottom padding, and worked out from the glass's full size, so it never jumps.
  var fitT = 0;
  function fitGlass() {
    clearTimeout(fitT);
    fitT = setTimeout(function () {
      var sc = $('#home .ui-scroll'), g = $('#glass'); if (!sc || !g || !sc.offsetParent) return;
      var full = innerHeight < 700 ? 118 : Math.min(172, innerWidth * 0.43), now = g.getBoundingClientRect().width || full;
      var over = sc.scrollHeight - sc.clientHeight + (full - now) * 1.4;
      var w = over > 0 && over < 60 ? Math.max(Math.min(96, full), Math.floor(full - over / 1.4 - 2)) : 0;
      if (Math.abs((w || full) - now) > 0.5) g.style.width = w ? w + 'px' : '';
    }, 120);
  }
  window.addEventListener('resize', fitGlass);
  function addDrink(ml, k, btn) {
    var day = today(), before = dayTotal(day), was = run(), d = { id: uid(), t: Date.now(), ml: ml, k: k };
    S.drinks.push(d); save(); reached(was);
    if (btn) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); dropFrom(btn, kind(k).c); }
    renderHome();
    var after = dayTotal(day), caf = caffeineOn(day);
    if (before < goalFor(day) && after >= goalFor(day)) UI.reached('#num b');
    UI.toast(before < goalFor(day) && after >= goalFor(day) ? 'Goal reached. Well done.' : nutOn() && S.caff && kind(k).caf && caf > S.caff ? 'That\\'s ' + caf + ' mg of caffeine today, over ' + S.caff + ' mg' : '+' + amt(ml) + ' ' + kind(k).name.toLowerCase(), { undo: function () { S.drinks = S.drinks.filter(function (x) { return x !== d; }); save(); renderHome(); } });
  }
  // the small sheet at 3, 7, 30 and 100 days in a row, once each
  function reached(was) { if (UI.on('streak')) UI.milestone(was, run(), { icon: 'flame' }); }
  // a drop falls from the cup into the glass
  function dropFrom(btn, col) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var a = btn.getBoundingClientRect(), g = $('#glass').getBoundingClientRect(), el = document.createElement('div');
    el.className = 'wa-drop'; el.innerHTML = '<svg viewBox="0 0 256 256" fill="' + (col || '#1e8fd6') + '" aria-hidden="true"><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75Zm9.85,105.59a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/></svg>';
    el.style.left = (a.left + a.width / 2 - 9) + 'px'; el.style.top = (a.top - 6) + 'px'; document.body.appendChild(el);
    var dx = g.left + g.width / 2 - (a.left + a.width / 2), dy = g.top + g.height * .45 - a.top;
    try { el.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .2 - 50) + 'px) scale(1)', opacity: 1, offset: .35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.7)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.4,0,.7,1)' }).onfinish = function () { el.remove(); }; } catch (e) { el.remove(); }
  }
  function removeDrink(id) {
    var i = S.drinks.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var d = S.drinks[i];
    S.drinks.splice(i, 1); save(); renderHome(); if (UI.top() === 'hist') renderHist();
    UI.toast(kind(d.k).name + ' deleted', { undo: function () { S.drinks.push(d); save(); renderHome(); } });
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
    $('#dk-types').innerHTML = KINDS.map(function (x) { var k = x[0]; return '<button type="button" data-k="' + k + '" class="' + (DK.k === k ? 'on' : '') + '" aria-pressed="' + (DK.k === k) + '" style="--dc:' + TYPES[k].c + '">' + cupArt(k, .7) + '<span>' + esc(TYPES[k].name) + '</span></button>'; }).join('');
    $$('#dk-types [data-k]').forEach(function (b) { b.onclick = function () { var nk = b.getAttribute('data-k'); if (!DK.d && Math.abs(DK.ml - kind(DK.k).def) < 1) DK.ml = kind(nk).def; DK.k = nk; paintDrink(); }; });
    $('#dk-amt').innerHTML = amtN(DK.ml) + '<small>' + unitL() + '</small>';
    var T = kind(DK.k), c = Math.round(T.caf * DK.ml / 100), s = Math.round(T.sug * DK.ml / 100);
    $('#dk-nut').textContent = (c || s) && nutOn() ? 'About ' + [c ? c + ' mg of caffeine' : '', s ? s + ' g of sugar' : ''].filter(Boolean).join(' and ') : '';
    var pre = S.unit === 'oz' ? [1, 6, 8, 12, 16, 20] : [30, 150, 250, 330, 500, 750];
    if (S.unit !== 'oz' && DK.k !== 'espresso') pre = pre.slice(1);
    $('#dk-pre').innerHTML = pre.map(function (p) { var ml = S.unit === 'oz' ? p * OZ : p; return '<button class="ui-chip' + (Math.abs(DK.ml - ml) < 1 ? ' on' : '') + '" type="button" data-ml="' + ml + '">' + p + ' ' + unitL() + '</button>'; }).join('');
    $$('#dk-pre [data-ml]').forEach(function (b) { b.onclick = function () { DK.ml = +b.getAttribute('data-ml'); paintDrink(); }; });
  }
  $('#dk-m').innerHTML = icon('minus'); $('#dk-p').innerHTML = icon('add');
  $('#dk-m').onclick = function () { var st = S.unit === 'oz' ? OZ : DK.ml <= 50 ? 5 : 25; DK.ml = Math.max(S.unit === 'oz' ? OZ : 10, DK.ml - st); paintDrink(); };
  $('#dk-p').onclick = function () { var st = S.unit === 'oz' ? OZ : DK.ml < 50 ? 5 : 25; DK.ml = Math.min(2000, DK.ml + st); paintDrink(); };
  $('#dk-cancel').onclick = function () { UI.close('sh-drink'); };
  $('#dk-save').onclick = function () {
    var t = new Date($('#dk-when').value).getTime(); if (!isFinite(t)) t = Date.now();
    if (t > Date.now() + MIN) { UI.need('#dk-when', 'That is in the future'); return; }
    if (DK.d) { DK.d.k = DK.k; DK.d.ml = Math.round(DK.ml); DK.d.t = t; save(); UI.close('sh-drink'); renderHome(); if (UI.top() === 'hist') renderHist(); UI.toast('Saved'); return; }
    UI.close('sh-drink'); if (Math.abs(t - Date.now()) < 2 * MIN) addDrink(Math.round(DK.ml), DK.k, null); else { var was = run(); S.drinks.push({ id: uid(), t: t, ml: Math.round(DK.ml), k: DK.k }); save(); renderHome(); UI.toast('Added at ' + hm(t)); reached(was); }
  };
  $('#dk-del').onclick = function () { var id = DK.d.id; UI.close('sh-drink'); removeDrink(id); };

  /* ---------- history ---------- */
  var M = new Date(); M.setDate(1);
  var HV = { n: 7 };
  function renderHist() {
    var all = S.drinks, days = {}; all.forEach(function (d) { var k = ymd(new Date(d.t)); days[k] = (days[k] || 0) + d.ml; });
    var keys = Object.keys(days), hit = keys.filter(function (k) { return days[k] >= goalFor(k); }).length;
    var r = run(), two = UI.on('streak') ? [[r.n, r.n === 1 ? 'day in a row' : 'days in a row'], [r.best, 'best run']] : [[keys.length, keys.length === 1 ? 'day logged' : 'days logged'], [hit, 'days at your goal']];
    var last30 = 0, n30 = 0; for (var j = 0; j < 30; j++) { var v = days[ymd(new Date(Date.now() - j * DAY))]; if (v) { last30 += v; n30++; } }
    $('#h-sub').textContent = keys.length ? 'Goal reached on ' + hit + ' of ' + keys.length + ' days' : 'Your days show here';
    $('#h-figs').innerHTML = two.map(function (x) { return '<div class="wa-fig"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '<div class="wa-fig"><b>' + (n30 ? amtN(last30 / n30) : '–') + '</b><span>' + unitL() + ' a day, 30 days</span></div>';
    // each day's bar made of what you drank, in each drink's colour
    var items = [], sum = 0, used = {};
    for (var w = HV.n - 1; w >= 0; w--) {
      var dd = new Date(Date.now() - w * DAY), tk = ymd(dd), per = {}, tv = 0;
      drinksOn(tk).forEach(function (x) { per[x.k] = (per[x.k] || 0) + x.ml; tv += x.ml; used[x.k] = 1; });
      sum += tv;
      items.push({ label: HV.n === 7 ? (w === 0 ? 'Today' : dd.toLocaleDateString('en-GB', { weekday: 'short' })) : String(dd.getDate()), v: S.unit === 'oz' ? tv / OZ : tv, parts: KINDS.filter(function (x) { return per[x[0]]; }).map(function (x) { return { v: per[x[0]], color: x[2] }; }) });
    }
    UI.bars($('#h7'), { items: items, goal: S.unit === 'oz' ? S.goal / OZ : S.goal, goalLabel: 'Goal', fmt: function (v) { return Math.round(v) + ' ' + unitL(); }, height: 130, every: HV.n === 7 ? 1 : 5 });
    var lg = KINDS.filter(function (x) { return used[x[0]]; }).slice(0, 6); $('#h7-lg').classList.toggle('two', lg.length === 4);
    $('#h7-lg').innerHTML = lg.map(function (x) { return '<span><i style="background:' + x[2] + '"></i>' + esc(x[1]) + '</span>'; }).join('');
    $('#h7-s').textContent = 'About ' + amtN(sum / HV.n) + ' ' + unitL() + ' a day';
    renderCal(days);
    // caffeine a day, against your limit
    var cafItems = [], anyCaf = false; for (var c = 6; c >= 0; c--) { var ck = ymd(new Date(Date.now() - c * DAY)), cv = caffeineOn(ck); if (cv) anyCaf = true; cafItems.push({ label: c === 0 ? 'Today' : parse(ck).toLocaleDateString('en-GB', { weekday: 'short' }), v: cv, cls: S.caff && cv > S.caff ? 'over' : '' }); }
    if (!nutOn()) anyCaf = false;
    $('#h-caf-w').hidden = !anyCaf;
    if (anyCaf) { UI.bars($('#h-caf'), { items: cafItems, goal: S.caff || 0, goalLabel: S.caff ? S.caff + ' mg' : '', fmt: function (v) { return Math.round(v) + ' mg'; }, height: 110 }); $('#h-caf-s').textContent = 'About ' + Math.round(cafItems.reduce(function (s, x) { return s + x.v; }, 0) / 7) + ' mg a day'; }
    var mix = {}, tot = 0; all.forEach(function (x) { if (Date.now() - x.t < 30 * DAY) { mix[x.k] = (mix[x.k] || 0) + x.ml; tot += x.ml; } });
    var ks = Object.keys(mix).sort(function (a, b) { return mix[b] - mix[a]; });
    $('#h-mix').innerHTML = ks.length ? ks.map(function (k) { var T = kind(k); return '<div class="wa-row"><span class="ic" style="--dc:' + T.c + '">' + cupArt(k, .7) + '</span><span class="m"><b>' + esc(T.name) + '</b><small>' + amt(mix[k]) + '</small></span><time>' + Math.round(mix[k] / tot * 100) + '%</time></div>'; }).join('') : '<div class="wa-none">Nothing in the last 30 days.</div>';
  }
  $$('#h-seg [data-n]').forEach(function (b) { b.onclick = function () { HV.n = +b.getAttribute('data-n'); $$('#h-seg [data-n]').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); $('#h7-t').textContent = HV.n === 7 ? 'Last 7 days' : 'Last 30 days'; renderHist(); }; });
  function renderCal(days) {
    var y = M.getFullYear(), m = M.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = ymd(), html = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<i>' + x + '</i>'; }).join('');
    for (var b = 0; b < first; b++) html += '<span class="blank"></span>';
    for (var i = 1; i <= n; i++) { var k = ymd(new Date(y, m, i)), v = days[k] || 0, g = goalFor(k), p = Math.min(100, Math.round(v / g * 100)); html += '<span class="' + (k > t ? 'fut' : v >= g ? 'hit' : '') + '" style="--p:' + p + '" title="' + (v ? amt(v) : 'Nothing') + '"><b>' + i + '</b></span>'; }
    $('#cal').innerHTML = html; $('#m-lab').textContent = M.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var now = new Date(); $('#m-next').disabled = y === now.getFullYear() && m === now.getMonth(); $('#m-next').style.opacity = $('#m-next').disabled ? .3 : 1;
  }
  $('#m-prev').innerHTML = icon('back'); $('#m-next').innerHTML = icon('forward');
  $('#m-prev').onclick = function () { M.setMonth(M.getMonth() - 1); renderHist(); };
  $('#m-next').onclick = function () { var now = new Date(); if (M.getFullYear() === now.getFullYear() && M.getMonth() === now.getMonth()) return; M.setMonth(M.getMonth() + 1); renderHist(); };

  /* ---------- challenges: a few days of one small change ---------- */
  var CH = [
    { id: 'habit21', name: '21-day habit', sub: 'Reach your goal 21 days in a row', days: 21, art: 'drop' },
    { id: 'morning', name: 'Morning glass', sub: 'A drink before 9am, 10 days running', days: 10, art: 'sun' },
    { id: 'waterfirst', name: 'Water first', sub: 'Start every day with water, 7 days', days: 7, art: 'first' },
    { id: 'fizzfree', name: 'Fizz-free week', sub: 'No fizzy, cola or energy drinks for 7 days', days: 7, art: 'fizz' },
    { id: 'lowcaf', name: 'Caffeine cut', sub: 'Under 200 mg of caffeine a day, 10 days', days: 10, art: 'bean' },
    { id: 'juice150', name: 'Juice under 150', sub: 'At most 150 ml of juice or smoothie a day, 7 days', days: 7, art: 'orange' }
  ];
  var CHOF = {}; CH.forEach(function (c) { CHOF[c.id] = c; });
  function badge(art) {
    var bg = { drop: '#d6eefa', sun: '#fff1d6', first: '#e4f1ff', fizz: '#e3f6ec', bean: '#f3e6dc', orange: '#fff0db' }[art] || '#eee', g = '';
    if (art === 'drop') g = '<path d="M24 9s-11 12-11 19a11 11 0 0 0 22 0C35 21 24 9 24 9z" fill="#1e8fd6"/><path d="M19 28a5 5 0 0 0 5 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>';
    else if (art === 'sun') g = '<clipPath id="bsun"><rect x="0" y="0" width="48" height="31"/></clipPath><circle cx="24" cy="31" r="9" fill="#f5a623" clip-path="url(#bsun)"/>' + [0, 1, 2, 3, 4].map(function (i) { var a = Math.PI * (1 + i / 4); return '<path d="M' + (24 + Math.cos(a) * 12).toFixed(1) + ' ' + (31 + Math.sin(a) * 12).toFixed(1) + 'L' + (24 + Math.cos(a) * 16).toFixed(1) + ' ' + (31 + Math.sin(a) * 16).toFixed(1) + '" stroke="#f5a623" stroke-width="2.4" stroke-linecap="round"/>'; }).join('') + '<path d="M9 32h30" stroke="#e08c10" stroke-width="2.4" stroke-linecap="round"/>';
    else if (art === 'first') g = '<path d="M16 11h16l-2 25a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2z" fill="#9fd3f5" stroke="#1e8fd6" stroke-width="2" stroke-linejoin="round"/><path d="M22 18l3-2v14" fill="none" stroke="#0e2a3d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
    else if (art === 'fizz') g = '<rect x="17" y="11" width="14" height="26" rx="3" fill="#3fb07e"/><path d="M21 16v12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M12 36L36 12" stroke="#d64545" stroke-width="3.4" stroke-linecap="round"/>';
    else if (art === 'bean') g = '<ellipse cx="24" cy="24" rx="9" ry="12.5" transform="rotate(25 24 24)" fill="#6f4a2f"/><path d="M20 14c6 5 2 15 8 20" stroke="#f3e6dc" stroke-width="2" fill="none" stroke-linecap="round"/>';
    else if (art === 'orange') g = '<circle cx="24" cy="24" r="13" fill="#f29d24"/><circle cx="24" cy="24" r="10" fill="#ffc46b"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { var a = i * Math.PI / 3; return '<path d="M24 24L' + (24 + Math.cos(a) * 10).toFixed(1) + ' ' + (24 + Math.sin(a) * 10).toFixed(1) + '" stroke="#f29d24" stroke-width="1.6"/>'; }).join('') + '<circle cx="24" cy="24" r="2" fill="#f29d24"/>';
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="' + bg + '"/>' + g + '</svg>';
  }
  function dayState(id, k) {
    var past = k < today(), list = drinksOn(k).slice().sort(function (a, b) { return a.t - b.t; });
    if (id === 'habit21') return dayTotal(k) >= goalFor(k) ? 'met' : past ? 'missed' : 'open';
    if (id === 'morning') { var early = list.some(function (d) { return new Date(d.t).getHours() < 9; }); return early ? 'met' : (past || new Date().getHours() >= 9) ? 'missed' : 'open'; }
    if (id === 'waterfirst') { if (!list.length) return past ? 'missed' : 'open'; return list[0].k === 'water' || list[0].k === 'sparkling' ? 'met' : 'missed'; }
    if (id === 'fizzfree') return list.some(function (d) { return FIZZ.indexOf(d.k) >= 0; }) ? 'missed' : past ? 'met' : 'open';
    if (id === 'lowcaf') return caffeineOn(k) >= 200 ? 'missed' : past ? 'met' : 'open';
    if (id === 'juice150') return list.reduce(function (s, d) { return s + (JUICY.indexOf(d.k) >= 0 ? d.ml : 0); }, 0) > 150 ? 'missed' : past ? 'met' : 'open';
    return 'open';
  }
  function progress(ch) {
    var st = S.ch[ch.id]; if (!st) return null;
    var days = [], met = 0, failed = null, k = st.start, t = today();
    while (k <= t && days.length < ch.days) { var s = dayState(ch.id, k); days.push({ k: k, s: s }); if (s === 'met') met++; else if (s === 'missed') { failed = k; break; } k = addDays(k, 1); }
    return { days: days, met: met, failed: failed, done: met >= ch.days, start: st.start };
  }
  function checkChallenges() {
    var won = [];
    CH.forEach(function (ch) { var p = progress(ch); if (p && p.done) { S.won.push({ id: ch.id, on: p.days[p.days.length - 1].k }); delete S.ch[ch.id]; won.push(ch); } });
    if (won.length) { save(); setTimeout(function () { UI.toast('Challenge done: ' + won[0].name + '. Well done.'); }, 600); }
  }
  function startChallenge(id) {
    var t = today(); S.ch[id] = { start: dayState(id, t) === 'missed' ? addDays(t, 1) : t }; save(); renderChal(); renderHome();
    UI.toast(S.ch[id].start === t ? CHOF[id].name + ' starts today' : CHOF[id].name + ' starts tomorrow');
  }
  function dots(ch, p) {
    var out = ''; for (var i = 0; i < ch.days; i++) { var k = addDays(p.start, i), d = p.days[i], s = d ? d.s : 'fut'; out += '<i class="' + s + (k === today() ? ' now' : '') + '" title="' + esc(nice(k)) + '"></i>'; }
    return '<span class="wa-dots' + (ch.days > 10 ? ' many' : '') + '">' + out + '</span>';
  }
  function renderChNow() {
    var act = CH.filter(function (c) { return S.ch[c.id]; })[0], el = $('#chnow'); if (!el) return;
    if (!act) { el.innerHTML = ''; return; }
    var p = progress(act), line = p.failed ? 'Missed on ' + nice(p.failed, { weekday: 'long' }) : p.start > today() ? 'Starts tomorrow' : 'Day ' + Math.min(act.days, p.days.length) + ' of ' + act.days + (p.days.length && p.days[p.days.length - 1].s === 'open' ? ', ' + hint(act.id) : '');
    el.innerHTML = '<button type="button" class="wa-chnow" id="chnow-go"><span class="art">' + badge(act.art) + '</span><span class="m"><b>' + esc(act.name) + '</b><small>' + esc(line) + '</small></span>' + icon('forward') + '</button>';
    $('#chnow-go').onclick = function () { renderChal(); UI.show('chal'); };
  }
  function hint(id) { return { habit21: 'reach your goal today', morning: 'have a drink before 9am', waterfirst: 'start with water', fizzfree: 'none today so far', lowcaf: caffeineOn(today()) + ' mg so far', juice150: 'under 150 ml so far' }[id] || ''; }
  function renderChal() {
    checkChallenges();
    var act = CH.filter(function (c) { return S.ch[c.id]; }), rest = CH.filter(function (c) { return !S.ch[c.id]; });
    $('#c-sub').textContent = S.won.length ? plural(S.won.length, 'challenge') + ' done' : 'Small changes, a few days at a time';
    $('#c-now').innerHTML = act.length ? '<div class="wa-sh"><h2>Doing now</h2></div><div class="wa-chs">' + act.map(function (c) {
      var p = progress(c), head = p.failed ? 'Missed on ' + nice(p.failed, { weekday: 'long' }) : p.start > today() ? 'Starts tomorrow' : 'Day ' + Math.min(c.days, p.days.length) + ' of ' + c.days;
      return '<div class="wa-ch"><div class="top"><span class="art">' + badge(c.art) + '</span><span class="m"><b>' + esc(c.name) + '</b><small>' + esc(c.sub) + '</small></span></div><div class="mid"><b>' + esc(head) + '</b>' + (p.days.length && !p.failed && p.days[p.days.length - 1].s === 'open' ? '<small>Today: ' + esc(hint(c.id)) + '</small>' : '') + '</div>' + dots(c, p) +
        '<div class="acts">' + (p.failed ? '<button class="ui-btn sm" type="button" data-again="' + c.id + '">Try again</button>' : '') + '<button class="ui-btn gray sm" type="button" data-stop="' + c.id + '">Stop</button></div></div>';
    }).join('') + '</div>' : '';
    $('#c-try').innerHTML = rest.length ? '<div class="wa-sh"><h2>' + (act.length ? 'Try another' : 'Pick one') + '</h2></div><div class="wa-list">' + rest.map(function (c) { var n = S.won.filter(function (w) { return w.id === c.id; }).length; return '<button type="button" class="wa-row wa-try" data-start="' + c.id + '"><span class="art">' + badge(c.art) + '</span><span class="m"><b>' + esc(c.name) + '</b><small>' + esc(c.sub) + (n ? ', done ' + (n === 1 ? 'once' : n + ' times') : '') + '</small></span><span class="go">Start</span></button>'; }).join('') + '</div>' : '';
    $('#c-won').innerHTML = S.won.length ? '<div class="wa-sh"><h2>Done</h2><span>' + S.won.length + '</span></div><div class="wa-won">' + S.won.slice().reverse().map(function (w) { var c = CHOF[w.id]; return c ? '<div class="b">' + badge(c.art) + '<b>' + esc(c.name) + '</b><small>' + esc(nice(w.on, { day: 'numeric', month: 'short' })) + '</small></div>' : ''; }).join('') + '</div>' : '';
    $$('#c-try [data-start]').forEach(function (b) { b.onclick = function () { startChallenge(b.getAttribute('data-start')); }; });
    $$('#c-now [data-again]').forEach(function (b) { b.onclick = function () { startChallenge(b.getAttribute('data-again')); }; });
    $$('#c-now [data-stop]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-stop'), keep = S.ch[id]; delete S.ch[id]; save(); renderChal(); renderHome(); UI.toast('Stopped ' + CHOF[id].name, { undo: function () { S.ch[id] = keep; save(); renderChal(); renderHome(); } }); }; });
  }
  var plural = function (n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#s-goal-v').textContent = amt(S.goal); $('#s-cups-v').textContent = S.cups.map(amtN).join(', ');
    $$('#s-unit [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.unit); b.onclick = function () { S.unit = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
    $$('#s-caff [data-c]').forEach(function (b) { var on = +b.getAttribute('data-c') === S.caff; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = function () { S.caff = +b.getAttribute('data-c'); save(); renderSet(); renderHome(); }; });
  }
  var GL = 2000;
  $('#s-goal').onclick = function () { GL = S.goal; paintGoal(); UI.sheet('sh-goal'); };
  function paintGoal() {
    $('#gl-amt').innerHTML = amtN(GL) + '<small>' + unitL() + '</small>';
    $('#gl-pre').innerHTML = [1500, 2000, 2500, 3000].map(function (v) { return '<button class="ui-chip' + (GL === v ? ' on' : '') + '" type="button" data-g="' + v + '">' + amt(v) + '</button>'; }).join('');
    $$('#gl-pre [data-g]').forEach(function (b) { b.onclick = function () { GL = +b.getAttribute('data-g'); paintGoal(); }; });
    $('#gl-adv').innerHTML = ADVISED.map(function (x) { return '<button class="ui-chip' + (GL === x[1] ? ' on' : '') + '" type="button" data-adv="' + x[1] + '">' + x[0] + ', ' + amt(x[1]) + '</button>'; }).join('');
    $$('#gl-adv [data-adv]').forEach(function (b) { b.onclick = function () { GL = +b.getAttribute('data-adv'); paintGoal(); }; });
  }
  // what dietitians say drinks should come to in a day: the British Dietetic Association's averages (1,600 ml for women and
  // 2,000 for men from 14 up, 300 more when pregnant, 600 to 700 more when breastfeeding). It was a sum of 33 ml for each
  // kilo with more for exercise until 22 December 2026, and no health body we could find says that sum. A weight typed in for
  // it stays where it was saved and is not used.
  var ADVISED = [['Women', 1600], ['Men', 2000], ['Pregnant', 1900], ['Breastfeeding', 2200]];
  $('#gl-m').innerHTML = icon('minus'); $('#gl-p').innerHTML = icon('add');
  $('#gl-m').onclick = function () { GL = Math.max(1000, GL - 100); paintGoal(); };
  $('#gl-p').onclick = function () { GL = Math.min(5000, GL + 100); paintGoal(); };
  $('#gl-cancel').onclick = function () { UI.close('sh-goal'); };
  $('#gl-save').onclick = function () { S.goal = GL; save(); UI.close('sh-goal'); renderSet(); renderHome(); UI.toast('Goal: ' + amt(GL)); };
  $('#s-cups').onclick = function () {
    $('#cp-list').innerHTML = S.cups.map(function (ml, i) { return '<span class="wa-lab"' + (i ? '' : ' style="margin-top:0"') + '>Cup ' + (i + 1) + ', ml</span><input enterkeyhint="done" class="ui-input" type="number" inputmode="numeric" min="25" max="2000" data-cp="' + i + '" value="' + Math.round(ml) + '">'; }).join('');
    UI.sheet('sh-cups');
  };
  $('#cp-cancel').onclick = function () { UI.close('sh-cups'); };
  $('#cp-save').onclick = function () {
    var vals = $$('#cp-list [data-cp]').map(function (i) { return parseInt(i.value, 10); }), bad = vals.findIndex(function (v) { return !(v >= 25 && v <= 2000); });
    if (bad >= 0) { UI.need($$('#cp-list [data-cp]')[bad], 'Each cup is 25 to 2,000 ml'); return; }
    S.cups = vals.sort(function (a, b) { return a - b; }); save(); UI.close('sh-cups'); renderSet(); renderHome(); UI.toast('Cups saved');
  };
  $('#s-copy').onclick = function () {
    var rows = ['When,Drink,ml,Caffeine (mg),Sugar (g)'].concat(S.drinks.slice().sort(function (a, b) { return a.t - b.t; }).map(function (d) { var T = kind(d.k); return local(d.t).replace('T', ' ') + ',' + T.name + ',' + d.ml + ',' + Math.round(T.caf * d.ml / 100) + ',' + Math.round(T.sug * d.ml / 100); }));
    UI.copy(rows.join('\\n'), 'Copied ' + S.drinks.length + ' drinks');
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S.drinks = []; S.boost = {}; S.ch = {}; S.won = []; save(); renderSet(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderSet(); renderHome(); } });
  };

  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is added up from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }
  $('#s-src').onclick = openSources; $$('[data-srcs]').forEach(function (b) { b.onclick = openSources; });

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'hist') renderHist(); else if (to === 'set') renderSet(); else if (to === 'chal') renderChal(); else renderHome(); UI.show(to); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};