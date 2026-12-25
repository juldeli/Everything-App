var e=`<!doctype html>
<!-- NAME: Period Tracker
IDEA: When your next period is due, and how you feel through your cycle.
SHORT: Know when your period's due
PALETTE: #c22f58, #e5446d, #ffffff, #2b1520, #7c5cf0
MODEL: Flo, Clue, Period Tracker My Cycle, Stardust -->
<html lang="en" data-seed="#e5446d" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-kit="1"
  data-pin="bg:#fff4f6;surface:#ffffff;surface2:#ffffff;ink:#2b1520">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fff4f6">
<title>Period Tracker</title>
<script type="application/json" id="ui-features">
[
{
"id": "log",
"label": "Symptoms and moods",
"say": "Log cramps, energy, mood and more each day",
"icon": "heart",
"hide": ".pd-sechead:has(#today-n), #quick, #logged"
},
{
"id": "fert",
"label": "Fertile window",
"say": "Estimated fertile days, once you switch them on in Settings",
"icon": "leaf",
"hide": ".ui-row:has([data-sw=fert])"
},
{
"id": "phase",
"label": "Your phase explained",
"say": "What usually happens in this part of your cycle",
"icon": "note",
"hide": "#phase"
},
{
"id": "ins",
"label": "Insights",
"say": "Every cycle compared, and a summary for the doctor",
"icon": "chart",
"hide": "[data-tab=ins]"
},
{
"id": "temp",
"label": "Temperature",
"say": "Your temperature each morning, as a line",
"icon": "sun",
"hide": ".ui-row:has([data-sw=bbt])"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --per: #d6365f; --per-soft: #fde3ea; --fert: #1ea995; --fert-soft: #dcf5f1; --ovu: #7c5cf0; --ovu-soft: #ece6ff; --lift: 0 1px 2px rgba(43, 21, 32, .04), 0 8px 22px rgba(43, 21, 32, .06); }
:root[data-dark] { --per-soft: color-mix(in srgb, var(--per) 26%, var(--surface)); --fert-soft: color-mix(in srgb, var(--fert) 24%, var(--surface)); --ovu-soft: color-mix(in srgb, var(--ovu) 26%, var(--surface)); --lift: none; }
.pd-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.pd-card { background: var(--surface); border-radius: var(--r-card); box-shadow: var(--lift); margin: 12px var(--side) 0; }

/* the top row */
.pd-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 6px; }
.pd-top h1 { margin: 0; min-width: 0; font: 800 26px/32px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pd-top .ui-roundbtn { width: 36px; height: 36px; box-shadow: var(--lift); }
.pd-top .ui-roundbtn svg.ui-i { width: 20px; height: 20px; }
.pd-date { padding: 0 var(--side); margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }

/* the week along the top, marked by phase */
.pd-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); padding: 14px calc(var(--side) - 6px) 4px; }
.pd-wd { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.pd-wd b { font: 600 12px/16px var(--ui-font); color: var(--ink3); }
.pd-wd.today b { color: var(--ink); }
.pd-wd span { position: relative; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; font: 600 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.pd-wd.per span { background: var(--per); color: #fff; }
.pd-wd.pred span { box-shadow: inset 0 0 0 1.6px var(--per); color: var(--per); background: transparent; }
.pd-wd.pred span::before { content: ""; position: absolute; inset: 0; border-radius: 50%; border: 1.6px dashed var(--per); opacity: 0; }
.pd-wd.fert span { color: color-mix(in oklab, var(--fert) 72%, var(--ink)); background: var(--fert-soft); }
.pd-wd.ovu span { color: #fff; background: var(--ovu); }
.pd-wd.today span::after { content: ""; position: absolute; bottom: -7px; width: 5px; height: 5px; border-radius: 50%; background: var(--ink); }
.pd-wd.logged span i { position: absolute; top: 3px; right: 3px; width: 6px; height: 6px; border-radius: 50%; background: var(--ink); box-shadow: 0 0 0 2px var(--bg); }

/* the cycle ring */
.pd-hero { position: relative; display: grid; place-items: center; margin: 10px auto 0; width: min(318px, calc(100vw - 2 * var(--side))); aspect-ratio: 1; }
.pd-hero svg.ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.pd-hero .glow { position: absolute; inset: 12%; border-radius: 50%; background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--k, var(--per)) 22%, var(--surface)) 0%, color-mix(in srgb, var(--k, var(--per)) 10%, var(--surface)) 62%, var(--surface) 100%); box-shadow: var(--lift); }
:root[data-dark] .pd-hero .glow { background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--k, var(--per)) 34%, var(--surface)) 0%, var(--surface) 100%); }
.pd-hcore { position: relative; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; padding: 0 18%; }
.pd-hcore small { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.pd-hcore strong { font: 800 46px/1.02 var(--ui-display); letter-spacing: -0.035em; color: var(--k, var(--per)); font-variant-numeric: tabular-nums; }
.pd-hcore p { margin: 2px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pd-hcore .ui-btn { margin-top: 12px; height: 40px; padding: 0 18px; font-size: 15px; background: var(--k, var(--per)); color: #fff; box-shadow: 0 3px 8px rgba(0, 0, 0, .16); }
.pd-legend { display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; padding: 14px var(--side) 0; }
.pd-legend span { display: inline-flex; align-items: center; gap: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.pd-legend i { width: 9px; height: 9px; border-radius: 50%; }

/* the first open */
.pd-setup { padding: 22px 20px 20px; }
.pd-setup h2 { margin: 0; font: 800 24px/30px var(--ui-display); letter-spacing: -0.02em; }
.pd-setup > p { margin: 6px 0 18px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.pd-q { margin-top: 18px; }
.pd-q > b { display: block; font: 600 16px/21px var(--ui-font); margin-bottom: 10px; }
.pd-q .ui-chips { flex-wrap: wrap; }
.pd-q .row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.pd-q .row span { font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.pd-setup .ui-btn.block { margin-top: 22px; }
.pd-art { display: grid; place-items: center; margin: -4px 0 6px; }
.pd-art svg { width: 128px; height: 96px; }

/* today */
.pd-sechead { display: flex; align-items: baseline; justify-content: space-between; padding: 26px var(--side) 8px; }
.pd-sechead h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.02em; }
.pd-sechead span { font: 500 13px/16px var(--ui-font); color: var(--ink2); }
.pd-quick { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
.pd-qb { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 8px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); font: 600 12.5px/16px var(--ui-font); transition: transform var(--t-tick) var(--ease); min-width: 0; }
.pd-qb:active { transform: scale(.94); transition-duration: 60ms; }
.pd-qb .t { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; }
.pd-qb .t svg { width: 30px; height: 30px; }
.pd-qb.on { box-shadow: inset 0 0 0 2px var(--k), var(--lift); }
.pd-qb em { font-style: normal; font: 500 11px/14px var(--ui-font); color: var(--ink2); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 4px; }
.pd-logged { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px var(--side) 0; }
.pd-tagchip { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px 0 6px; border-radius: 999px; background: var(--surface); box-shadow: var(--lift); font: 600 13px/1 var(--ui-font); }
.pd-tagchip svg { width: 20px; height: 20px; }
.pd-figs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.pd-fig { padding: 16px 16px 14px; min-width: 0; }
.pd-fig + .pd-fig { border-left: .5px solid var(--line); }
.pd-fig small { display: block; font: 500 13px/16px var(--ui-font); color: var(--ink2); }
.pd-fig b { display: block; margin-top: 6px; font: 700 24px/28px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.pd-fig b em { font: 600 15px/1 var(--ui-font); font-style: normal; color: var(--ink2); margin-left: 3px; letter-spacing: 0; }
.pd-fig .ui-tag { margin-top: 8px; }
.pd-rows .pd-row { display: flex; align-items: center; gap: 12px; padding: 13px 16px; border-top: .5px solid var(--line); }
.pd-card > .pd-rows:first-child > .pd-row:first-child { border-top: 0; }
.pd-row .dot { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; flex: none; }
.pd-row .dot svg.ui-i { width: 18px; height: 18px; }
.pd-row .m { flex: 1; min-width: 0; }
.pd-row .m b { display: block; font: 600 15px/20px var(--ui-font); }
.pd-row .m span { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.pd-row .v { font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
.pd-phase { padding: 16px; display: flex; gap: 14px; align-items: flex-start; }
.pd-phase .pic { width: 52px; height: 52px; border-radius: 16px; display: grid; place-items: center; flex: none; }
.pd-phase .pic svg { width: 32px; height: 32px; }
.pd-phase b { display: block; font: 700 17px/22px var(--ui-font); }
.pd-phase p { margin: 3px 0 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.pd-note { padding: 14px calc(var(--side) + 4px) 0; font: 400 12px/17px var(--ui-font); color: var(--ink3); }

/* the calendar */
.pd-cal { padding: 12px 0 6px; }
.pd-cal .ui-cal-d { height: 46px; }
.pd-cal .ui-cal-d span { position: relative; width: 38px; height: 38px; }
.pd-cal .ui-cal-d.per span { background: var(--per); color: #fff; font-weight: 600; }
.pd-cal .ui-cal-d.pred span { border: 1.6px dashed var(--per); color: var(--per); font-weight: 600; }
.pd-cal .ui-cal-d.fert span { background: var(--fert-soft); color: color-mix(in oklab, var(--fert) 72%, var(--ink)); font-weight: 600; }
.pd-cal .ui-cal-d.ovu span { background: var(--ovu); color: #fff; font-weight: 700; }
.pd-cal .ui-cal-d.logged span::after { content: ""; position: absolute; bottom: 3px; left: 50%; width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: currentColor; opacity: .7; }
.pd-cal.editing .ui-cal-d:not([disabled]) span { box-shadow: inset 0 0 0 1px var(--line); }
.pd-cal.editing .ui-cal-d.per span { box-shadow: none; }
.pd-edit { margin: 0 var(--side); padding: 12px 14px; border-radius: 14px; background: var(--per-soft); color: var(--per); font: 600 14px/19px var(--ui-font); display: flex; align-items: center; gap: 10px; }
.pd-edit svg.ui-i { width: 20px; height: 20px; flex: none; }
.pd-day { padding: 16px; }
.pd-day h3 { margin: 0; font: 700 18px/23px var(--ui-font); }
.pd-day > p { margin: 3px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pd-day .acts { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
.pd-day .acts .ui-btn { height: 40px; font-size: 15px; padding: 0 16px; }

/* insights */
.pd-hist { padding: 4px 0 6px; }
.pd-cyc { padding: 12px 16px; }
.pd-cyc + .pd-cyc { border-top: .5px solid var(--line); }
.pd-cyc .top { display: flex; justify-content: space-between; gap: 10px; font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.pd-cyc .top span { color: var(--ink2); font-weight: 500; }
.pd-bar { position: relative; height: 12px; margin-top: 9px; border-radius: 6px; background: var(--fill); overflow: hidden; }
.pd-bar i { position: absolute; top: 0; bottom: 0; border-radius: 6px; }
.pd-bar i.p { background: var(--per); }
.pd-bar i.f { background: color-mix(in srgb, var(--fert) 45%, var(--fill)); }
.pd-bar i.o { width: 12px; background: var(--ovu); border-radius: 50%; }
.pd-bar.now { background: repeating-linear-gradient(90deg, var(--fill) 0 6px, transparent 6px 9px); }
.pd-symp { display: flex; align-items: center; gap: 12px; padding: 10px 16px; }
.pd-symp + .pd-symp { border-top: .5px solid var(--line); }
.pd-symp .t { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; flex: none; }
.pd-symp .t svg { width: 24px; height: 24px; }
.pd-symp .m { flex: 1; min-width: 0; }
.pd-symp .m b { display: block; font: 600 15px/20px var(--ui-font); }
.pd-symp .m span { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.pd-symp .ui-progress { width: 70px; height: 6px; }
.pd-symp .ui-progress > i { background: var(--k); }
.pd-empty { display: flex; align-items: center; gap: 14px; padding: 16px; }
.pd-empty svg { width: 64px; height: 64px; flex: none; }
.pd-empty p { margin: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* logging a day */
.pd-lgroup { padding: 18px var(--side) 0; }
.pd-lgroup > b { display: flex; align-items: baseline; justify-content: space-between; font: 700 17px/22px var(--ui-font); margin-bottom: 12px; }
.pd-lgroup > b small { font: 500 13px/16px var(--ui-font); color: var(--ink2); }
.pd-opts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px 6px; }
.pd-opt { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; font: 500 12px/15px var(--ui-font); color: var(--ink2); text-align: center; }
.pd-opt .t { position: relative; width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: var(--k-soft, var(--fill)); transition: transform var(--t-tick) var(--ease), box-shadow var(--t-tick) linear; }
.pd-opt .t svg { width: 32px; height: 32px; }
.pd-opt:active .t { transform: scale(.9); transition-duration: 60ms; }
.pd-opt.on { color: var(--ink); font-weight: 700; }
.pd-opt.on .t { box-shadow: 0 0 0 2.5px var(--k); }
.pd-opt.on .t::after { content: ""; position: absolute; right: -2px; bottom: -2px; width: 20px; height: 20px; border-radius: 50%; background: var(--k) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4L18 8' stroke='white' stroke-width='3' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center / 14px no-repeat; box-shadow: 0 0 0 2px var(--surface2); }
.pd-temp { display: flex; align-items: center; gap: 10px; }
.pd-temp input { flex: 1; min-width: 0; }
.pd-temp span { font: 600 17px/22px var(--ui-font); color: var(--ink2); }

/* settings */
.pd-set .ui-row-value { font-variant-numeric: tabular-nums; }
.pd-set .ui-seg { width: auto; min-width: 120px; }
.pd-set .ui-section-head h3 { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 0; }
.pd-foot { padding: 14px calc(var(--side) + 4px) 0; font: 400 13px/18px var(--ui-font); color: var(--ink3); }

/* 17 December 2026: cards for the day */
.pd-cards { display: flex; gap: 10px; overflow-x: auto; padding: 14px var(--side) 24px; margin-bottom: -20px; scrollbar-width: none; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); }
.pd-cards::-webkit-scrollbar { display: none; }
.pd-ic { flex: none; width: 232px; min-height: 140px; padding: 14px 16px; border-radius: 22px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .04), 0 8px 24px rgba(0, 0, 0, .06); text-align: left; color: var(--ink); scroll-snap-align: start; display: flex; flex-direction: column; gap: 3px; }
.pd-ic:active { transform: scale(.98); transition-duration: 60ms; }
.pd-ic:only-child { flex: 1; width: auto; min-height: 0; }
.pd-ic small { display: flex; align-items: center; gap: 6px; font: 600 13px/17px var(--ui-font); color: var(--k); }
.pd-ic small::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--k); }
.pd-ic b { font: 800 19px/24px var(--ui-display); letter-spacing: -0.01em; }
.pd-ic span { font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pd-gp { margin: 0; padding: 14px 16px; font: 500 15px/21px var(--ui-font); color: var(--ink); }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root { --b1: color-mix(in oklab, var(--accent) 78%, #5a0a2c); --b2: color-mix(in oklab, var(--accent) 90%, #5a0a2c); --b3: color-mix(in oklab, var(--accent) 58%, #ffd9c2); }
.pd-band { padding-bottom: 46px; background-color: var(--b1); background-image: radial-gradient(80% 60% at 92% 42%, rgba(255, 214, 190, .34), transparent 70%), linear-gradient(170deg, var(--b1), var(--b2) 50%, var(--b3)); box-shadow: 0 -300px 0 var(--b1); }
.pd-band .pd-top h1, .pd-band .pd-date { color: #fff; }
.pd-band .pd-top .ui-roundbtn { background: rgba(255, 255, 255, .22); color: #fff; box-shadow: none; }
.pd-band .pd-wd b, .pd-band .pd-wd.today b { color: #fff; }
.pd-band .pd-wd span { color: #fff; }
.pd-band .pd-wd.per span { background: #fff; color: var(--per); }
.pd-band .pd-wd.pred span { color: #fff; box-shadow: inset 0 0 0 1.6px #fff; }
.pd-band .pd-wd.fert span { background: var(--fert-soft); color: color-mix(in oklab, var(--fert) 60%, #0c3029); }
.pd-band .pd-wd.today span { background: rgba(255, 255, 255, .26); }
.pd-band .pd-wd.today.per span { background: #fff; }
.pd-band .pd-wd.today span::after { background: #fff; }
.pd-band .pd-wd.logged span i { background: #fff; box-shadow: none; }
.pd-band .pd-hero { margin-top: 20px; width: min(310px, calc(100vw - 2 * var(--side) - 16px)); }
.pd-band .pd-hero::before { content: ''; position: absolute; inset: -8px; border-radius: 50%; background: radial-gradient(circle at 50% 22%, var(--surface), color-mix(in srgb, var(--accent) 9%, var(--surface))); box-shadow: 0 2px 6px rgba(40, 8, 22, .16), 0 26px 50px -16px rgba(40, 8, 22, .55), inset 0 2px 0 rgba(255, 255, 255, .9); }
.pd-band .pd-hero .glow { inset: 13%; }
.pd-band .pd-hcore .ui-btn { background: linear-gradient(170deg, color-mix(in srgb, var(--k, var(--per)) 88%, #fff), var(--k, var(--per))); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .35), 0 8px 16px -6px rgba(40, 8, 22, .5); }
.pd-band .pd-legend { padding-top: 26px; }
/* the first open is one card: nothing under it, and the colour goes on to the foot of the screen */
.pd-band:has(.pd-setup) { padding-bottom: 4px; box-shadow: 0 -300px 0 var(--b1), 0 160px 0 var(--b3); }
.pd-band:has(.pd-setup) + #home-more { display: none; }
.pd-band .pd-legend span { color: #fff; font-weight: 600; }
.pd-band .pd-legend i { box-shadow: 0 0 0 2px #fff; }
#home-more { position: relative; margin-top: -26px; border-radius: 28px 28px 0 0; background: var(--bg); }
#home-more .pd-sechead:first-child { padding-top: 24px; }
.pd-card, .pd-qb { box-shadow: 0 1px 2px rgba(43, 21, 32, .05), 0 12px 26px -12px rgba(43, 21, 32, .2); }
.pd-qb { padding: 14px 6px 12px; border-radius: 20px; background: linear-gradient(170deg, color-mix(in srgb, var(--k) 24%, var(--surface)), color-mix(in srgb, var(--k) 8%, var(--surface))); }
.pd-qb .t { width: 50px; height: 50px; background: var(--surface) !important; box-shadow: 0 5px 10px -4px rgba(43, 21, 32, .28); }
.pd-qb .t svg { width: 34px; height: 34px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title" data-appname>Period Tracker</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="pd-in">
        <div class="pd-band" data-top><div class="pd-top"><h1 class="ui-largetitle" data-appname>Period Tracker</h1><button class="ui-roundbtn" type="button" id="open-set" aria-label="Settings"></button></div>
        <p class="pd-date" id="today-date"></p>
        <div class="pd-week" id="week"></div>
        <div id="hero"></div>
        <div id="legend"></div></div>
        <div id="home-more">
          <div class="pd-sechead"><h2>How are you today?</h2><span id="today-n"></span></div>
          <div class="pd-quick" id="quick"></div>
          <div class="pd-logged" id="logged"></div>
          <div class="pd-cards" id="cards"></div>
          <div class="pd-sechead"><h2>Your cycle</h2><span id="cyc-day"></span></div>
          <div class="pd-card" id="cycle"></div>
          <div class="pd-card" id="phase"></div>
          <p class="pd-note">Predictions are estimates from your own dates. They can't tell you when you can or can't get pregnant, so don't use them as contraception.</p>
        </div>
        <div style="height:24px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <!-- Calendar -->
  <section class="ui-screen has-tabbar" id="cal" hidden>
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title">Calendar</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="pd-in">
        <div class="ui-titlebar"><h1 class="ui-largetitle">Calendar</h1><div class="acts"><button class="ui-btn md tinted" type="button" id="edit-btn" style="height:36px;padding:0 14px;font-size:15px">Edit period</button></div></div>
        <div class="pd-edit" id="edit-note" hidden style="margin-top:12px"></div>
        <div class="pd-card pd-cal" id="calbox"><div id="calgrid"></div></div>
        <div class="pd-legend" id="cal-legend"></div>
        <div class="pd-card pd-day" id="day"></div>
        <div style="height:24px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <!-- Insights -->
  <section class="ui-screen has-tabbar" id="ins" hidden>
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title">Insights</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="pd-in">
        <div class="ui-titlebar"><h1 class="ui-largetitle">Insights</h1></div>
        <div class="pd-card" id="ins-figs"></div>
        <div class="pd-sechead"><h2>Your cycles</h2><span id="ins-hist-n"></span></div>
        <div class="pd-card pd-hist" id="ins-hist"></div>
        <div class="pd-legend" id="ins-legend"></div>
        <div class="pd-sechead"><h2>What you log most</h2><span id="ins-symp-n"></span></div>
        <div class="pd-card" id="ins-symp"></div>
        <div id="ins-more"></div>
        <div class="ui-section" style="margin-top:22px"><div class="ui-list" style="box-shadow:var(--lift)"><button class="ui-row has-icon" type="button" id="open-report"><span class="ui-row-icon"></span><span class="ui-row-main"><span class="ui-row-title">A summary for your doctor</span><span class="ui-row-sub">Your dates, lengths and symptoms to copy</span></span></button></div></div>
        <div style="height:24px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="drop"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab on" type="button" data-tab="ins"><span data-ti="chart"></span>Insights</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Private, on this phone only" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Settings</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="pd-in pd-set">
        <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section"><div class="ui-section-head"><h3>Your cycle</h3></div><div class="ui-list" id="s-cycle"></div><p class="ui-section-foot ui-footnote">Used until you've logged a few periods. After that, your next period is the first day of your last one plus the average of your last six cycles. It's an estimate.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3>Showing</h3></div><div class="ui-list" id="s-show"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3>What you track</h3></div><div class="ui-list" id="s-track"></div><p class="ui-section-foot ui-footnote">Only what's switched on shows when you log a day.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3>Your data</h3></div><div class="ui-list" id="s-data"></div></div>
        <p class="pd-foot">Everything stays on your phone. Predictions are estimates, not medical advice, and never a way to prevent pregnancy. If your periods are very painful, very heavy, or stop, talk to your GP.</p>
        <div style="height:24px"></div>
      </div>
    </div>
  </section>

</div>

<!-- logging a day -->
<div class="ui-sheet full" id="log" hidden role="dialog" aria-label="Log your day">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="log-title">Today</h2><button class="ui-navbtn strong" type="button" data-close="log">Done</button></div>
  <div class="ui-sheet-body" id="log-body"></div>
</div>

<!-- a summary for the doctor -->
<div class="ui-sheet full" id="report" hidden role="dialog" aria-label="A summary for your doctor">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>For your doctor</h2><button class="ui-navbtn strong" type="button" data-close="report">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad">Copy this and paste it into a message, or show it at your appointment.</p><div class="ui-pad" style="margin-top:10px"><textarea class="ui-input" id="report-text" rows="16" readonly style="width:100%;font:400 13px/18px var(--ui-font);resize:none"></textarea></div><div class="ui-pad" style="margin-top:14px"><button class="ui-btn block" type="button" id="report-copy">Copy</button></div></div>
</div>
<!-- where the health facts here come from (22 December 2026). The pages are named in the list below it, and our own page opens them:
     their addresses are in src/lib/sources.ts, never in here -->
<div class="ui-sheet" id="sh-src" hidden role="dialog" aria-label="Sources">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Sources</h2><button class="ui-navbtn strong" type="button" data-close="sh-src">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad" id="src-say" style="margin:0 0 12px"></p><div class="ui-list" id="src-list"></div><div style="height:20px"></div></div>
</div>
<script type="application/json" id="ui-sources">
[
{"id":"nhs-periods","by":"NHS","title":"Periods","for":"How long a cycle and a period usually last"},
{"id":"nhs-irregular-periods","by":"NHS","title":"Irregular periods","for":"What is usual, how days are counted, and when to see a GP"},
{"id":"nhs-cycle","by":"NHS","title":"Periods and fertility in the menstrual cycle","for":"What happens in each part of the cycle, and when an egg is released"},
{"id":"nhs-period-pain","by":"NHS","title":"Period pain","for":"Easing cramps, and when to get help"},
{"id":"nhs-pms","by":"NHS","title":"PMS (premenstrual syndrome)","for":"How some people feel before a period"},
{"id":"nhs-period-problems","by":"NHS","title":"Period problems","for":"When PMS usually starts"},
{"id":"nhs-missed-periods","by":"NHS","title":"Missed or late periods","for":"When to see a GP about them"},
{"id":"nhs-headaches","by":"NHS","title":"Headaches","for":"Easing a headache"},
{"id":"nhs-bloating","by":"NHS","title":"Bloating","for":"Easing bloating"},
{"id":"nhs-back-pain","by":"NHS","title":"Back pain","for":"Easing backache"},
{"id":"nhs-breast-pain","by":"NHS","title":"Breast pain","for":"Easing sore breasts"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'periods:v1', DAY = 864e5;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var today = function () { return ymd(new Date()); };
  var diff = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };
  var num = function (v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(n) ? n : 0; };
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var mean = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };

  /* ---------- drawings (our own) ---------- */
  var drop = function (fill, level, extra) {
    var id = 'pdd' + Math.random().toString(36).slice(2, 7), y = 27 - level * 21;
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="M16 4.5c4.6 6 8.6 10.4 8.6 15.4a8.6 8.6 0 0 1-17.2 0c0-5 4-9.4 8.6-15.4z"/></clipPath></defs>' +
      '<path d="M16 4.5c4.6 6 8.6 10.4 8.6 15.4a8.6 8.6 0 0 1-17.2 0c0-5 4-9.4 8.6-15.4z" fill="#fff" stroke="' + fill + '" stroke-width="1.8"/>' +
      (level ? '<rect x="0" y="' + y + '" width="32" height="32" fill="' + fill + '" clip-path="url(#' + id + ')"/>' : '') + (extra || '') + '</svg>';
  };
  var face = function (mouth, eyes, extra) { return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.5" fill="#ffd25c"/><circle cx="16" cy="16" r="12.5" fill="none" stroke="#f2b632" stroke-width="1"/>' + (eyes || '<circle cx="12" cy="14" r="1.6" fill="#4a2c1d"/><circle cx="20" cy="14" r="1.6" fill="#4a2c1d"/>') + '<path d="' + mouth + '" fill="none" stroke="#4a2c1d" stroke-width="1.8" stroke-linecap="round"/>' + (extra || '') + '</svg>'; };
  var glyph = function (inner) { return '<svg viewBox="0 0 32 32" aria-hidden="true">' + inner + '</svg>'; };
  var O = '#e9733a', OL = '#ffd9bf', T = '#1ea995', TL = '#c9f0e9';
  var FLOW = [
    ['spot', 'Spotting', drop('#e5446d', 0, '<circle cx="16" cy="21" r="2.4" fill="#e5446d"/>')],
    ['light', 'Light', drop('#e5446d', 0.34)],
    ['med', 'Medium', drop('#e5446d', 0.64)],
    ['heavy', 'Heavy', drop('#e5446d', 1, '<path d="M25.5 3.5c1.6 2 3 3.5 3 5.2a3 3 0 0 1-6 0c0-1.7 1.4-3.2 3-5.2z" fill="#e5446d"/>')]
  ];
  var SYMP = [
    ['cramps', 'Cramps', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M96,240l16-80L48,136,160,16,144,96l64,24Z" opacity="0.2"/><path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/></svg>'],
    ['head', 'Headache', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M240,124a48,48,0,0,1-32,45.27h0V176a40,40,0,0,1-80,0,40,40,0,0,1-80,0v-6.73h0a48,48,0,0,1,0-90.54V72a40,40,0,0,1,80,0,40,40,0,0,1,80,0v6.73A48,48,0,0,1,240,124Z" opacity="0.2"/><path d="M248,124a56.11,56.11,0,0,0-32-50.61V72a48,48,0,0,0-88-26.49A48,48,0,0,0,40,72v1.39a56,56,0,0,0,0,101.2V176a48,48,0,0,0,88,26.49A48,48,0,0,0,216,176v-1.41A56.09,56.09,0,0,0,248,124ZM88,208a32,32,0,0,1-31.81-28.56A55.87,55.87,0,0,0,64,180h8a8,8,0,0,0,0-16H64A40,40,0,0,1,50.67,86.27,8,8,0,0,0,56,78.73V72a32,32,0,0,1,64,0v68.26A47.8,47.8,0,0,0,88,128a8,8,0,0,0,0,16,32,32,0,0,1,0,64Zm104-44h-8a8,8,0,0,0,0,16h8a55.87,55.87,0,0,0,7.81-.56A32,32,0,1,1,168,144a8,8,0,0,0,0-16,47.8,47.8,0,0,0-32,12.26V72a32,32,0,0,1,64,0v6.73a8,8,0,0,0,5.33,7.54A40,40,0,0,1,192,164Zm16-52a8,8,0,0,1-8,8h-4a36,36,0,0,1-36-36V80a8,8,0,0,1,16,0v4a20,20,0,0,0,20,20h4A8,8,0,0,1,208,112ZM60,120H56a8,8,0,0,1,0-16h4A20,20,0,0,0,80,84V80a8,8,0,0,1,16,0v4A36,36,0,0,1,60,120Z"/></svg>'],
    ['bloat', 'Bloating', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M137.89,199.13h0L152,232H104l14.09-32.87h0C78.59,192.18,48,144.83,48,104a80,80,0,0,1,160,0C208,144.83,177.41,192.18,137.89,199.13Z" opacity="0.2"/><path d="M128,16a88.1,88.1,0,0,0-88,88c0,23.43,9.4,49.42,25.13,69.5,12.08,15.41,26.5,26,41.91,31.09L96.65,228.85A8,8,0,0,0,104,240h48a8,8,0,0,0,7.35-11.15L149,204.59c15.4-5.07,29.83-15.68,41.91-31.09C206.6,153.42,216,127.43,216,104A88.1,88.1,0,0,0,128,16Zm11.87,208H116.13l6.94-16.19c1.64.12,3.28.19,4.93.19s3.29-.07,4.93-.19Zm38.4-60.37C163.94,181.93,146.09,192,128,192s-35.94-10.07-50.27-28.37C64.12,146.27,56,124,56,104a72,72,0,0,1,144,0C200,124,191.88,146.27,178.27,163.63Zm-1-59.74A8.52,8.52,0,0,1,176,104a8,8,0,0,1-7.88-6.68,41.29,41.29,0,0,0-33.43-33.43,8,8,0,1,1,2.64-15.78,57.5,57.5,0,0,1,46.57,46.57A8,8,0,0,1,177.32,103.89Z"/></svg>'],
    ['tender', 'Tender breasts', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M206.63,94.63,173.25,128,128,82.75l33.37-33.38a32,32,0,0,1,45.26,45.26ZM49.37,161.37a32,32,0,0,0,45.26,45.26L128,173.25,82.75,128ZM82.75,128,128,82.75,94.63,49.37A32,32,0,0,0,49.37,94.63Zm90.5,0L128,173.25l33.37,33.38a32,32,0,0,0,45.26-45.26Z" opacity="0.2"/><path d="M184.57,128l27.71-27.72a40,40,0,1,0-56.56-56.56L128,71.43,100.28,43.72a40,40,0,1,0-56.56,56.56L71.43,128,43.72,155.72a40,40,0,1,0,56.56,56.56L128,184.57l27.72,27.71a40,40,0,1,0,56.56-56.56ZM167,55A24,24,0,1,1,201,89l-27.72,27.72L139.31,82.75Zm-5.09,73L128,161.94,94.06,128,128,94.06ZM55,89h0A24,24,0,1,1,89,55l27.72,27.72L82.75,116.69ZM89,201A24,24,0,1,1,55,167l27.72-27.72,33.94,33.94Zm112,0A24,24,0,0,1,167,201l-27.72-27.72,33.94-33.94L201,167A24,24,0,0,1,201,201Zm-85-73a12,12,0,1,1,12,12A12,12,0,0,1,116,128Z"/></svg>'],
    ['acne', 'Spots', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48Z" opacity="0.2"/><path d="M72,60A12,12,0,1,1,60,48,12,12,0,0,1,72,60Zm56-12a12,12,0,1,0,12,12A12,12,0,0,0,128,48Zm68,24a12,12,0,1,0-12-12A12,12,0,0,0,196,72ZM60,116a12,12,0,1,0,12,12A12,12,0,0,0,60,116Zm68,0a12,12,0,1,0,12,12A12,12,0,0,0,128,116Zm68,0a12,12,0,1,0,12,12A12,12,0,0,0,196,116ZM60,184a12,12,0,1,0,12,12A12,12,0,0,0,60,184Zm68,0a12,12,0,1,0,12,12A12,12,0,0,0,128,184Zm68,0a12,12,0,1,0,12,12A12,12,0,0,0,196,184Z"/></svg>'],
    ['back', 'Backache', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M225.09,102.44a28,28,0,0,1-35.92,5.3,8,8,0,0,0-10,1.07l-70.38,70.38a8,8,0,0,0-1.07,10,28,28,0,1,1-51.42,10.51,28,28,0,1,1,10.51-51.42,8,8,0,0,0,10-1.07l70.38-70.38a8,8,0,0,0,1.07-10,28,28,0,1,1,51.42-10.51,28,28,0,0,1,25.41,46.12Z" opacity="0.2"/><path d="M231.67,60.89a35.82,35.82,0,0,0-23.82-12.74,36,36,0,1,0-66.37,22.92.25.25,0,0,1,0,.08L71.17,141.51s0,0-.1,0a36,36,0,1,0-22.92,66.37,36,36,0,1,0,66.37-22.92.54.54,0,0,1,0-.08l70.35-70.36s0,0,.1,0a36,36,0,0,0,46.74-53.63ZM219.1,97.16a20,20,0,0,1-25.67,3.8,16,16,0,0,0-19.88,2.19l-70.4,70.4A16,16,0,0,0,101,193.43a20,20,0,1,1-36.75,7.5,8,8,0,0,0-7.91-9.24,8.5,8.5,0,0,0-1.23.1A20,20,0,1,1,62.57,155a16,16,0,0,0,19.88-2.19l70.4-70.4A16,16,0,0,0,155,62.57a20,20,0,1,1,36.75-7.5,8,8,0,0,0,9.14,9.14,20,20,0,0,1,18.17,33Z"/></svg>'],
    ['tired', 'Tired', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M216,80v96a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V80A16,16,0,0,1,32,64H200A16,16,0,0,1,216,80Z" opacity="0.2"/><path d="M200,56H32A24,24,0,0,0,8,80v96a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56Zm8,120a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H200a8,8,0,0,1,8,8ZM64,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm192,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Z"/></svg>'],
    ['crave', 'Cravings', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96,48,48,0,0,0,48,48A48,48,0,0,0,224,128Z" opacity="0.2"/><path d="M164.49,163.51a12,12,0,1,1-17,0A12,12,0,0,1,164.49,163.51Zm-81-8a12,12,0,1,0,17,0A12,12,0,0,0,83.51,155.51Zm9-39a12,12,0,1,0-17,0A12,12,0,0,0,92.49,116.49Zm48-1a12,12,0,1,0,0,17A12,12,0,0,0,140.49,115.51ZM232,128A104,104,0,1,1,128,24a8,8,0,0,1,8,8,40,40,0,0,0,40,40,8,8,0,0,1,8,8,40,40,0,0,0,40,40A8,8,0,0,1,232,128Zm-16.31,7.39A56.13,56.13,0,0,1,168.5,87.5a56.13,56.13,0,0,1-47.89-47.19,88,88,0,1,0,95.08,95.08Z"/></svg>'],
    ['nausea', 'Feeling sick', UI.face('sick', O)],
    ['sleep', 'Bad sleep', '<svg viewBox="0 0 256 256" fill="' + O + '" aria-hidden="true"><path d="M210.69,158.18A88,88,0,1,1,97.82,45.31,96.08,96.08,0,0,0,192,160,96.78,96.78,0,0,0,210.69,158.18Z" opacity="0.2"/><path d="M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z"/></svg>']
  ];
  var closed = '<path d="M10.2 14.2c1-1.2 2.6-1.2 3.6 0M18.2 14.2c1-1.2 2.6-1.2 3.6 0" fill="none" stroke="#4a2c1d" stroke-width="1.6" stroke-linecap="round"/>';
  var MOOD = [
    ['happy', 'Happy', UI.face('good', '#f2b632')],
    ['calm', 'Calm', UI.face('calm', '#f2b632')],
    ['energy', 'Energetic', UI.face('great', '#f2b632')],
    ['sens', 'Sensitive', UI.face('low', '#f2b632')],
    ['sad', 'Sad', UI.face('sad', '#f2b632')],
    ['anx', 'Anxious', UI.face('worried', '#f2b632')],
    ['cross', 'Irritable', UI.face('cross', '#f2b632')],
    ['low', 'Low', UI.face('flat', '#f2b632')]
  ];
  var DIS = [
    ['none', 'None', '<svg viewBox="0 0 256 256" fill="' + T + '" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm88,104a87.56,87.56,0,0,1-20.41,56.28L71.72,60.4A88,88,0,0,1,216,128ZM40,128A87.56,87.56,0,0,1,60.41,71.72L184.28,195.6A88,88,0,0,1,40,128Z"/></svg>'],
    ['sticky', 'Sticky', '<svg viewBox="0 0 256 256" fill="' + T + '" aria-hidden="true"><path d="M208,144a80,80,0,0,1-80,80V16S208,72,208,144Z" opacity="0.2"/><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM56,144c0-50,42.26-92.71,64-111.4V215.54A72.08,72.08,0,0,1,56,144Zm80,71.54V32.6C157.74,51.29,200,94,200,144A72.08,72.08,0,0,1,136,215.54Z"/></svg>'],
    ['creamy', 'Creamy', '<svg viewBox="0 0 256 256" fill="' + T + '" aria-hidden="true"><path d="M208,144a80,80,0,0,1-160,0,100.8,100.8,0,0,1,1.3-16H206.7A100.8,100.8,0,0,1,208,144Z" opacity="0.2"/><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM128,26c14.16,11.1,56.86,47.74,68.84,94H59.16C71.14,73.76,113.84,37.12,128,26Zm0,190a72.08,72.08,0,0,1-72-72q0-4,.36-8H199.64q.36,4,.36,8A72.08,72.08,0,0,1,128,216Z"/></svg>'],
    ['egg', 'Egg white', '<svg viewBox="0 0 256 256" fill="' + T + '" aria-hidden="true"><path d="M208,152a80,80,0,0,1-160,0C48,88,96,24,128,24S208,88,208,152Z" opacity="0.2"/><path d="M186.66,59.56C168.47,32.29,146.54,16,128,16S87.53,32.29,69.34,59.56C50.7,87.54,40,121.23,40,152a88,88,0,0,0,176,0C216,121.23,205.3,87.54,186.66,59.56ZM128,224a72.08,72.08,0,0,1-72-72c0-27.69,9.72-58.15,26.66-83.56C97.19,46.64,115.41,32,128,32c9.5,0,22.2,8.33,34.1,21.78L122,98.67a8,8,0,0,0,4,13.09l24.6,6.15-6.5,32.52a8,8,0,0,0,6.27,9.41A7.77,7.77,0,0,0,152,160a8,8,0,0,0,7.83-6.43l8-40a8,8,0,0,0-5.9-9.33l-19.16-4.79L172.1,66.6c.42.61.83,1.22,1.24,1.84C190.28,93.85,200,124.31,200,152A72.08,72.08,0,0,1,128,224Z"/></svg>'],
    ['watery', 'Watery', '<svg viewBox="0 0 256 256" fill="' + T + '" aria-hidden="true"><path d="M208,144a80,80,0,0,1-160,0c0-72,80-128,80-128S208,72,208,144Z" opacity="0.2"/><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM128,216a72.08,72.08,0,0,1-72-72c0-57.23,55.47-105,72-118,16.53,13,72,60.75,72,118A72.08,72.08,0,0,1,128,216Zm55.89-62.66a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/></svg>']
  ];
  var PU = '#7c5cf0', PUL = '#e6defd', BL = '#3b7bf0', BLL = '#dbe6ff', GR = '#1f9d6b', GRL = '#d3f2e4', PK = '#e5508a', PKL = '#fbd9e7';
  var bolt = function (n) { return { 1: '<svg viewBox="0 0 256 256" fill="' + PU + '" aria-hidden="true"><path d="M216,80v96a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V80A16,16,0,0,1,32,64H200A16,16,0,0,1,216,80Z" opacity="0.2"/><path d="M200,56H32A24,24,0,0,0,8,80v96a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56Zm8,120a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H200a8,8,0,0,1,8,8ZM64,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm192,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Z"/></svg>', 2: '<svg viewBox="0 0 256 256" fill="' + PU + '" aria-hidden="true"><path d="M216,80v96a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V80A16,16,0,0,1,32,64H200A16,16,0,0,1,216,80Z" opacity="0.2"/><path d="M200,56H32A24,24,0,0,0,8,80v96a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56Zm8,120a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H200a8,8,0,0,1,8,8ZM104,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM64,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm192,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Z"/></svg>', 3: '<svg viewBox="0 0 256 256" fill="' + PU + '" aria-hidden="true"><path d="M216,80v96a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V80A16,16,0,0,1,32,64H200A16,16,0,0,1,216,80Z" opacity="0.2"/><path d="M200,56H32A24,24,0,0,0,8,80v96a24,24,0,0,0,24,24H200a24,24,0,0,0,24-24V80A24,24,0,0,0,200,56Zm8,120a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H200a8,8,0,0,1,8,8ZM184,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm-40,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm-40,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM64,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Zm192,0v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0Z"/></svg>' }[n]; };
  var moon = function (n) { return { 1: '<svg viewBox="0 0 256 256" fill="' + BL + '" aria-hidden="true"><path d="M80,128a24,24,0,1,1-24-24A24,24,0,0,1,80,128Zm72-24a24,24,0,1,0,24,24A24,24,0,0,0,152,104Z" opacity="0.2"/><path d="M176,32c-20.61,0-38.28,18.16-48,45.85C118.28,50.16,100.61,32,80,32c-31.4,0-56,42.17-56,96s24.6,96,56,96c20.61,0,38.28-18.16,48-45.85,9.72,27.69,27.39,45.85,48,45.85,31.4,0,56-42.17,56-96S207.4,32,176,32ZM106.92,186.39C99.43,200.12,89.62,208,80,208s-19.43-7.88-26.92-21.61a104.81,104.81,0,0,1-10.24-29.23,32,32,0,1,0,0-58.32A104.81,104.81,0,0,1,53.08,69.61C60.57,55.88,70.38,48,80,48s19.43,7.88,26.92,21.61C115.35,85.07,120,105.81,120,128S115.35,170.93,106.92,186.39ZM40,128a16,16,0,1,1,16,16A16,16,0,0,1,40,128Zm162.92,58.39C195.43,200.12,185.62,208,176,208s-19.43-7.88-26.92-21.61a104.81,104.81,0,0,1-10.24-29.23,32,32,0,1,0,0-58.32,104.81,104.81,0,0,1,10.24-29.23C156.57,55.88,166.38,48,176,48s19.43,7.88,26.92,21.61C211.35,85.07,216,105.81,216,128S211.35,170.93,202.92,186.39ZM136,128a16,16,0,1,1,16,16A16,16,0,0,1,136,128Z"/></svg>', 2: '<svg viewBox="0 0 256 256" fill="' + BL + '" aria-hidden="true"><path d="M227.89,147.89A96,96,0,1,1,108.11,28.11,96.09,96.09,0,0,0,227.89,147.89Z" opacity="0.2"/><path d="M233.54,142.23a8,8,0,0,0-8-2,88.08,88.08,0,0,1-109.8-109.8,8,8,0,0,0-10-10,104.84,104.84,0,0,0-52.91,37A104,104,0,0,0,136,224a103.09,103.09,0,0,0,62.52-20.88,104.84,104.84,0,0,0,37-52.91A8,8,0,0,0,233.54,142.23ZM188.9,190.34A88,88,0,0,1,65.66,67.11a89,89,0,0,1,31.4-26A106,106,0,0,0,96,56,104.11,104.11,0,0,0,200,160a106,106,0,0,0,14.92-1.06A89,89,0,0,1,188.9,190.34Z"/></svg>', 3: '<svg viewBox="0 0 256 256" fill="' + BL + '" aria-hidden="true"><path d="M210.69,158.18A88,88,0,1,1,97.82,45.31,96.08,96.08,0,0,0,192,160,96.78,96.78,0,0,0,210.69,158.18Z" opacity="0.2"/><path d="M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z"/></svg>' }[n]; };
  var skin = function (k) { return { clear: '<svg viewBox="0 0 256 256" fill="' + GR + '" aria-hidden="true"><path d="M194.82,151.43l-55.09,20.3-20.3,55.09a7.92,7.92,0,0,1-14.86,0l-20.3-55.09-55.09-20.3a7.92,7.92,0,0,1,0-14.86l55.09-20.3,20.3-55.09a7.92,7.92,0,0,1,14.86,0l20.3,55.09,55.09,20.3A7.92,7.92,0,0,1,194.82,151.43Z" opacity="0.2"/><path d="M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z"/></svg>', oily: '<svg viewBox="0 0 256 256" fill="' + GR + '" aria-hidden="true"><path d="M208,144a80,80,0,0,1-160,0c0-72,80-128,80-128S208,72,208,144Z" opacity="0.2"/><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM128,216a72.08,72.08,0,0,1-72-72c0-57.23,55.47-105,72-118,16.53,13,72,60.75,72,118A72.08,72.08,0,0,1,128,216Zm55.89-62.66a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/></svg>', dry: '<svg viewBox="0 0 256 256" fill="' + GR + '" aria-hidden="true"><path d="M184,128a56,56,0,1,1-56-56A56,56,0,0,1,184,128Z" opacity="0.2"/><path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm72,88a64,64,0,1,1-64-64A64.07,64.07,0,0,1,192,128Zm-16,0a48,48,0,1,0-48,48A48.05,48.05,0,0,0,176,128ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/></svg>' }[k]; };
  var tummy = function (k) { return glyph('<path d="M8 6c-2 6-2 14 3 19 3 2.5 7 2.5 10 0 5-5 5-13 3-19" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' + (k === 'nausea' ? '<path d="M11 17c1.2-1.2 2.4-1.2 3.6 0s2.4 1.2 3.6 0 2.4-1.2 3.6 0" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' : k === 'const' ? '<path d="M12 16c0-2 2-3 4-2.4s2 3 0 3.6-3 2-1.4 3.4 4 .4 4-1.6" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' : k === 'diarr' ? '<path d="M11 14c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0M11 19c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' : '<circle cx="13" cy="16" r="2.4" fill="none" stroke="' + O + '" stroke-width="1.6"/><circle cx="18.5" cy="19.5" r="1.8" fill="none" stroke="' + O + '" stroke-width="1.6"/><circle cx="19" cy="13" r="1.4" fill="none" stroke="' + O + '" stroke-width="1.6"/>')); };
  var stick = function (pos, kind) { return glyph('<rect x="11" y="3.5" width="10" height="25" rx="5" fill="' + (kind === 'ov' ? TL : PKL) + '" stroke="' + (kind === 'ov' ? T : PK) + '" stroke-width="1.8"/><rect x="13.5" y="10" width="5" height="10" rx="1.5" fill="#fff"/><path d="M13.5 13h5' + (pos ? 'M13.5 17h5' : '') + '" stroke="' + (kind === 'ov' ? T : PK) + '" stroke-width="1.8"/>'); };
  var pill = function (k) { return { taken: '<svg viewBox="0 0 256 256" fill="' + PU + '" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg>', late: '<svg viewBox="0 0 256 256" fill="' + PU + '" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z"/></svg>', miss: '<svg viewBox="0 0 256 256" fill="' + PU + '" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M165.66,101.66,139.31,128l26.35,26.34a8,8,0,0,1-11.32,11.32L128,139.31l-26.34,26.35a8,8,0,0,1-11.32-11.32L116.69,128,90.34,101.66a8,8,0,0,1,11.32-11.32L128,116.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg>' }[k]; };
  var food = function (k) { return { sweet: '<svg viewBox="0 0 256 256" fill="' + PK + '" aria-hidden="true"><path d="M224,128a96,96,0,1,1-96-96,48,48,0,0,0,48,48A48,48,0,0,0,224,128Z" opacity="0.2"/><path d="M164.49,163.51a12,12,0,1,1-17,0A12,12,0,0,1,164.49,163.51Zm-81-8a12,12,0,1,0,17,0A12,12,0,0,0,83.51,155.51Zm9-39a12,12,0,1,0-17,0A12,12,0,0,0,92.49,116.49Zm48-1a12,12,0,1,0,0,17A12,12,0,0,0,140.49,115.51ZM232,128A104,104,0,1,1,128,24a8,8,0,0,1,8,8,40,40,0,0,0,40,40,8,8,0,0,1,8,8,40,40,0,0,0,40,40A8,8,0,0,1,232,128Zm-16.31,7.39A56.13,56.13,0,0,1,168.5,87.5a56.13,56.13,0,0,1-47.89-47.19,88,88,0,1,0,95.08,95.08Z"/></svg>', salty: '<svg viewBox="0 0 256 256" fill="' + PK + '" aria-hidden="true"><path d="M88,96l16,120H70.34a8,8,0,0,1-7.79-6.17L32,80Zm80,0L152,216h33.66a8,8,0,0,0,7.79-6.17L224,80Z" opacity="0.2"/><path d="M229.52,74.21a8,8,0,0,0-7.13-2A44,44,0,0,0,168,41.67a44,44,0,0,0-80,0,44,44,0,0,0-54.4,30.51,8,8,0,0,0-9.4,9.65L54.76,211.67A16,16,0,0,0,70.34,224H185.66a16,16,0,0,0,15.58-12.33L231.79,81.83A8,8,0,0,0,229.52,74.21ZM76,56a27.68,27.68,0,0,1,13.11,3.26,8,8,0,0,0,11.56-5.34,28,28,0,0,1,54.66,0,8,8,0,0,0,11.56,5.34A28,28,0,0,1,207,76.54l-38.56,11-34.49-13.8a16,16,0,0,0-11.88,0L87.57,87.56,49,76.54A28,28,0,0,1,76,56Zm83.25,45.11L145,208H111L96.75,101.11,128,88.62ZM42.91,91.44l37.85,10.81L94.86,208H70.34ZM185.66,208H161.14l14.1-105.75,37.85-10.81Z"/></svg>', carb: '<svg viewBox="0 0 256 256" fill="' + PK + '" aria-hidden="true"><path d="M208,111v89a8,8,0,0,1-8,8H144a8,8,0,0,0,8-8V111a32,32,0,0,0-8-63h56a32,32,0,0,1,8,63Z" opacity="0.2"/><path d="M240,80a40,40,0,0,0-40-40H48a40,40,0,0,0-16,76.65V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V116.65A40.06,40.06,0,0,0,240,80ZM48,120a8,8,0,0,0,0-16,24,24,0,0,1,0-48h96a24,24,0,0,1,0,48,8,8,0,0,0,0,16v80H48Zm152-16a8,8,0,0,0,0,16v80H160V116.65A40,40,0,0,0,176,56h24a24,24,0,0,1,0,48Z"/></svg>' }[k]; };
  var ENERGY = [['enlow', 'Low', bolt(1)], ['enok', 'Okay', bolt(2)], ['enhigh', 'Full of it', bolt(3)]];
  var SLEEP = [['slbad', 'Badly', moon(1)], ['slok', 'Okay', moon(2)], ['slwell', 'Well', moon(3)]];
  var SKIN = [['skclear', 'Clear', skin('clear')], ['skoily', 'Oily', skin('oily')], ['skdry', 'Dry', skin('dry')]];
  var CRAVE = [['crsweet', 'Sweet', food('sweet')], ['crsalty', 'Salty', food('salty')], ['crcarb', 'Carbs', food('carb')]];
  var GUT = [['gnausea', 'Nausea', tummy('nausea')], ['gconst', 'Constipated', tummy('const')], ['gdiarr', 'Diarrhoea', tummy('diarr')], ['ggas', 'Wind', tummy('gas')]];
  var TESTS = [['ovpos', 'Ovulation test: positive', stick(true, 'ov')], ['ovneg', 'Ovulation test: negative', stick(false, 'ov')], ['prpos', 'Pregnancy test: positive', stick(true, 'pr')], ['prneg', 'Pregnancy test: negative', stick(false, 'pr')]];
  var PILL = [['pilltaken', 'Took it', pill('taken')], ['pilllate', 'Took it late', pill('late')], ['pillmiss', 'Missed it', pill('miss')]];
  // what can be tracked, in the order the day's sheet shows it (they choose)
  var TRACK = [['sym', 'Symptoms', 'Cramps, headaches and more'], ['mood', 'Mood', 'How you feel'], ['dis', 'Discharge', 'What it\\'s like'], ['energy', 'Energy', 'Low, okay or full of it'], ['sleep', 'Sleep', 'How you slept'], ['skin', 'Skin', 'Clear, oily or dry'], ['crave', 'Cravings', 'Sweet, salty, carbs'], ['gut', 'Digestion', 'Nausea, constipation and more'], ['tests', 'Tests', 'Ovulation and pregnancy tests'], ['pill', 'The pill', 'Took it, late, or missed']];
  var ALL = {}; FLOW.concat(SYMP, MOOD, DIS, ENERGY, SLEEP, SKIN, CRAVE, GUT, TESTS, PILL).forEach(function (x) { ALL[x[0]] = x; });
  var ART = {
    cal: '<svg viewBox="0 0 128 96" aria-hidden="true"><g class="ui-bob">' + UI.obj3('calendar', 128, 96, .95) + '</g></svg>',
    empty: '<svg viewBox="0 0 64 64" aria-hidden="true">' + UI.obj3('blood-drop', 64, 64, .9) + '</svg>',
    phase: {
      per: '<svg viewBox="0 0 256 256" fill="#e5446d" aria-hidden="true"><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75Zm9.85,105.59a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/></svg>',
      fol: '<svg viewBox="0 0 256 256" fill="#1ea995" aria-hidden="true"><path d="M205.41,159.07a60.9,60.9,0,0,1-31.83,8.86,71.71,71.71,0,0,1-27.36-5.66A55.55,55.55,0,0,0,136,194.51V224a8,8,0,0,1-8.53,8,8.18,8.18,0,0,1-7.47-8.25V211.31L81.38,172.69A52.5,52.5,0,0,1,63.44,176a45.82,45.82,0,0,1-23.92-6.67C17.73,156.09,6,125.62,8.27,87.79a8,8,0,0,1,7.52-7.52c37.83-2.23,68.3,9.46,81.5,31.25A46,46,0,0,1,103.74,140a4,4,0,0,1-6.89,2.43l-19.2-20.1a8,8,0,0,0-11.31,11.31l53.88,55.25c.06-.78.13-1.56.21-2.33a68.56,68.56,0,0,1,18.64-39.46l50.59-53.46a8,8,0,0,0-11.31-11.32l-49,51.82a4,4,0,0,1-6.78-1.74c-4.74-17.48-2.65-34.88,6.4-49.82,17.86-29.48,59.42-45.26,111.18-42.22a8,8,0,0,1,7.52,7.52C250.67,99.65,234.89,141.21,205.41,159.07Z"/></svg>',
      ovu: '<svg viewBox="0 0 256 256" fill="#7c5cf0" aria-hidden="true"><path d="M120,40V16a8,8,0,0,1,16,0V40a8,8,0,0,1-16,0Zm8,24a64,64,0,1,0,64,64A64.07,64.07,0,0,0,128,64ZM58.34,69.66A8,8,0,0,0,69.66,58.34l-16-16A8,8,0,0,0,42.34,53.66Zm0,116.68-16,16a8,8,0,0,0,11.32,11.32l16-16a8,8,0,0,0-11.32-11.32ZM192,72a8,8,0,0,0,5.66-2.34l16-16a8,8,0,0,0-11.32-11.32l-16,16A8,8,0,0,0,192,72Zm5.66,114.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32-11.32ZM48,128a8,8,0,0,0-8-8H16a8,8,0,0,0,0,16H40A8,8,0,0,0,48,128Zm80,80a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V216A8,8,0,0,0,128,208Zm112-88H216a8,8,0,0,0,0,16h24a8,8,0,0,0,0-16Z"/></svg>',
      lut: '<svg viewBox="0 0 256 256" fill="#e9a23b" aria-hidden="true"><path d="M235.54,150.21a104.84,104.84,0,0,1-37,52.91A104,104,0,0,1,32,120,103.09,103.09,0,0,1,52.88,57.48a104.84,104.84,0,0,1,52.91-37,8,8,0,0,1,10,10,88.08,88.08,0,0,0,109.8,109.8,8,8,0,0,1,10,10Z"/></svg>'
    }
  };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.periods);
  if (fresh) S = {};
  S.periods = Array.isArray(S.periods) ? S.periods.filter(function (p) { return p && /^\\d{4}-\\d\\d-\\d\\d$/.test(p.s); }) : [];
  S.logs = S.logs && typeof S.logs === 'object' ? S.logs : {};
  // Guessed days of the egg are off until somebody switches them on in Settings (22 December 2026). Whoever had them keeps them: what is
  // saved says so, and a save from before that was kept had them on.
  S.set = Object.assign({ cycle: 28, len: 5, luteal: 14, temp: 'c', fert: !fresh, bbt: false }, S.set || {});
  S.set.track = Object.assign({ sym: true, mood: true, dis: true, energy: true, sleep: true, skin: false, crave: false, gut: false, tests: false, pill: false }, S.set.track || {});
  // The App Store version guesses none of them (row R13 of the server's rules.ts, 22 December 2026): there the part is off for good (DEAD in
  // src/lib/features.ts), and what stands between two marks like these is not in the iPhone app at all (vite.config.ts).
  var guess = false;
  /*lines>*/
  guess = UI.on('fert');
  /*<lines*/
  if (!guess) S.set.fert = false;
  if (!UI.on('temp')) S.set.bbt = false;
  S.setup = !!S.setup;
  var save = function () { UI.store.set(KEY, S); };

  // Periods they brought in while the app was being made (window.host.imported): each row with a date is a start, and a
  // second date its end.
  if (fresh) {
    try {
      (host && Array.isArray(host.imported) ? host.imported : []).forEach(function (list) {
        (list.rows || []).slice(0, 400).forEach(function (r) {
          var ds = Object.keys(r).map(function (k) { return String(r[k] || ''); }).filter(function (v) { return /^\\d{4}-\\d\\d-\\d\\d/.test(v); }).map(function (v) { return v.slice(0, 10); }).sort();
          if (!ds.length || ds[0] > today()) return;
          S.periods.push({ s: ds[0], e: ds[1] && diff(ds[0], ds[1]) >= 0 && diff(ds[0], ds[1]) < 15 ? ds[1] : add(ds[0], S.set.len - 1) });
        });
      });
      if (S.periods.length) { S.setup = true; tidy(); save(); }
    } catch (e) { /* nothing brought */ }
  }
  if (fresh && !S.periods.length && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var t = today(), seed = 5, start = add(t, -11), lens = [29, 27, 30, 28, 31, 28, 29];
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var starts = [start]; lens.forEach(function (n) { starts.unshift(add(starts[0], -n)); });
    starts.forEach(function (s, i) {
      var n = i === starts.length - 1 ? 5 : 4 + Math.round(rnd() * 2);
      S.periods.push({ s: s, e: add(s, n - 1) });
      for (var d = 0; d < n; d++) { var k = add(s, d); S.logs[k] = { flow: d === 0 ? 'med' : d === 1 ? 'heavy' : d < 3 ? 'med' : 'light', sym: d < 2 ? ['cramps'].concat(rnd() < 0.5 ? ['tired'] : []).concat(rnd() < 0.3 ? ['back'] : []) : [], mood: d === 0 && rnd() < 0.6 ? ['sens'] : [] }; }
      var nx = starts[i + 1]; if (!nx) return;
      [-4, -3, -2].forEach(function (b) { if (rnd() < 0.55) { var k = add(nx, b); S.logs[k] = { sym: ['bloat'].concat(rnd() < 0.5 ? ['crave'] : []).concat(rnd() < 0.3 ? ['tender'] : []), mood: rnd() < 0.5 ? ['cross'] : ['low'] }; } });
      var ov = add(nx, -14); if (rnd() < 0.7) S.logs[ov] = { dis: 'egg', mood: ['energy'] };
    });
    S.logs[add(t, -2)] = { mood: ['happy'], dis: 'creamy' };
    S.setup = true;
  }

  /* ---------- the sums ---------- */
  function tidy() {
    S.periods.sort(function (a, b) { return a.s < b.s ? -1 : a.s > b.s ? 1 : 0; });
    var out = [];
    S.periods.forEach(function (p) {
      var prev = out[out.length - 1];
      if (prev && prev.e && add(prev.e, 1) >= p.s) { if (!p.e || p.e > prev.e) prev.e = p.e; return; }
      if (prev && !prev.e && p.s <= add(prev.s, avgLenOf(out) - 1)) return;
      out.push({ s: p.s, e: p.e || null });
    });
    S.periods = out;
  }
  function avgLenOf(list) { var d = list.filter(function (p) { return p.e; }).map(function (p) { return diff(p.s, p.e) + 1; }).filter(function (n) { return n >= 2 && n <= 14; }).slice(-6); return d.length ? Math.round(mean(d)) : S.set.len; }
  var avgLen = function () { return avgLenOf(S.periods); };
  function cycles() { var P = S.periods, out = []; for (var i = 1; i < P.length; i++) out.push({ s: P[i - 1].s, e: P[i - 1].e, next: P[i].s, len: diff(P[i - 1].s, P[i].s) }); return out; }
  var goodCycles = function () { return cycles().filter(function (c) { return c.len >= 18 && c.len <= 50; }); };
  var avgCycle = function () { var c = goodCycles().slice(-6).map(function (x) { return x.len; }); return c.length ? Math.round(mean(c)) : S.set.cycle; };
  var ownData = function () { return goodCycles().length >= 2; };
  var irregular = function () { var c = goodCycles().slice(-6).map(function (x) { return x.len; }); return c.length >= 3 && Math.max.apply(null, c) - Math.min.apply(null, c) > 7; };
  var last = function () { return S.periods[S.periods.length - 1] || null; };
  var endOf = function (p) { return p.e || add(p.s, avgLen() - 1); };
  // An ongoing period that has run its usual length is taken as having ended then.
  function settle() { var t = today(), ch = false; S.periods.forEach(function (p) { if (!p.e && add(p.s, avgLen() - 1) < t) { p.e = add(p.s, avgLen() - 1); ch = true; } }); if (ch) save(); }
  settle();

  // Every day's mark: a period day, a predicted one, or one of the days around the egg (estimated).
  var MK = null;
  function marks() {
    if (MK) return MK;
    var M = {}, t = today(), len = avgLen(), cyc = avgCycle(), L = S.set.luteal, lp = last(), i, k;
    S.periods.forEach(function (p) { var e = endOf(p); for (k = p.s; k <= e; k = add(k, 1)) M[k] = p.e || k <= t ? 'per' : 'pred'; });
    var R = { M: M, next: null, late: 0, cyc: cyc, len: len };
    if (!lp) return (MK = R);
    var next = add(lp.s, cyc), late = 0;
    if (next < t) { late = diff(next, t); next = t; }
    R.next = next; R.late = late;
    for (var m = 0; m < 4; m++) { var s = add(next, m * cyc); for (i = 0; i < len; i++) { k = add(s, i); if (!M[k] && k >= t) M[k] = 'pred'; } }
    /*lines>*/
    if (S.set.fert) {
      var fert = function (ov) { for (var j = -5; j <= 1; j++) { var kk = add(ov, j); if (!M[kk]) M[kk] = j === 0 ? 'ovu' : 'fert'; } };
      for (i = 1; i < S.periods.length; i++) fert(add(S.periods[i].s, -L));
      for (m = late ? 1 : 0; m < 4; m++) fert(add(next, m * cyc - L));
    }
    /*<lines*/
    return (MK = R);
  }
  var refresh = function () { MK = null; };
  function status() {
    var t = today(), R = marks(), lp = last(), len = R.len;
    if (!lp) return { kind: 'none' };
    var p = S.periods.filter(function (x) { return x.s <= t && t <= endOf(x); }).pop();
    if (p) return { kind: 'period', n: diff(p.s, t) + 1, p: p, end: endOf(p) };
    var cd = diff(lp.s, t) + 1, ovu = add(R.next, -S.set.luteal), toNext = diff(t, R.next), toOvu = diff(t, ovu);
    if (R.late > 0) return { kind: 'late', n: R.late, cd: cd };
    if (toNext === 0) return { kind: 'due', cd: cd };
    /*lines>*/
    if (S.set.fert && toOvu === 0) return { kind: 'ovu', cd: cd, toNext: toNext };
    if (S.set.fert && R.M[t] === 'fert') return { kind: 'fert', cd: cd, toOvu: toOvu, toNext: toNext };
    /*<lines*/
    return { kind: 'wait', cd: cd, toNext: toNext, toOvu: toOvu, ovu: ovu };
  }
  function phaseOf(k) {
    var R = marks(), m = R.M[k];
    if (m === 'per') return 'per';
    if (m === 'ovu' || m === 'fert') return 'ovu';
    var lp = S.periods.filter(function (p) { return p.s <= k; }).pop(); if (!lp) return '';
    var nx = S.periods.filter(function (p) { return p.s > k; })[0], next = nx ? nx.s : R.next || add(lp.s, R.cyc);
    return k < add(next, -S.set.luteal) ? 'fol' : 'lut';
  }
  var logOf = function (k) { return S.logs[k] || null; };
  var hasLog = function (k) { var l = S.logs[k]; return !!(l && (l.flow || (l.sym && l.sym.length) || (l.mood && l.mood.length) || l.dis || l.temp || l.note)); };
  function logBits(k) { var l = logOf(k) || {}, out = []; if (l.flow) out.push(l.flow); ['sym', 'mood'].forEach(function (g) { (l[g] || []).forEach(function (s) { out.push(s); }); }); ['dis', 'energy', 'sleep', 'pill'].forEach(function (g) { if (l[g]) out.push(l[g]); }); ['skin', 'crave', 'gut', 'tests'].forEach(function (g) { (l[g] || []).forEach(function (s) { out.push(s); }); }); return out.filter(function (x) { return ALL[x]; }); }

  /* ---------- changing period days ---------- */
  function startPeriod(k) {
    k = k || today();
    var lp = last();
    if (lp && lp.s <= k && k <= endOf(lp)) return;
    S.periods.push({ s: k, e: null }); tidy(); S.setup = true;
    var l = S.logs[k] || (S.logs[k] = {}); if (!l.flow) l.flow = 'med';
    save(); refresh();
  }
  function endPeriod(k) { var p = S.periods.filter(function (x) { return x.s <= k && k <= endOf(x); }).pop(); if (!p) return; p.e = k; save(); refresh(); }
  function isPer(k) { return S.periods.some(function (p) { return p.s <= k && k <= (p.e || (k <= today() ? add(p.s, avgLen() - 1) : p.s)); }); }
  function togglePer(k) {
    var t = today(), len = avgLen(), open = S.periods.some(function (p) { return !p.e && add(p.s, len - 1) >= t; });
    S.periods.forEach(function (p) { if (!p.e) p.e = add(p.s, len - 1) < t ? add(p.s, len - 1) : t; });
    var at = -1; S.periods.forEach(function (p, i) { if (p.s <= k && k <= p.e) at = i; });
    if (at >= 0) {
      var p = S.periods[at];
      if (p.s === p.e) S.periods.splice(at, 1);
      else if (k === p.s) p.s = add(k, 1);
      else if (k === p.e) p.e = add(k, -1);
      else { S.periods.splice(at + 1, 0, { s: add(k, 1), e: p.e }); p.e = add(k, -1); }
      if (S.logs[k] && S.logs[k].flow && S.logs[k].flow !== 'spot') delete S.logs[k].flow;
    } else {
      S.periods.push({ s: k, e: k });
      var l = S.logs[k] || (S.logs[k] = {}); if (!l.flow) l.flow = 'med';
    }
    tidy();
    // A period still going stays open: it isn't ended just because a day was changed.
    if (open) S.periods.forEach(function (p) { if (p.e === t) p.e = null; });
    S.setup = true; save(); refresh();
  }

  /* ---------- Today ---------- */
  var PH = {
    per: ['Your period', 'Bleeding is usually heaviest in the first two days, and cramps are common. Warmth and gentle exercise can help.', 'per', 'var(--per-soft)'],
    fol: ['After your period', 'Oestrogen is rising, and your body is getting ready to release an egg.', 'fol', 'var(--fert-soft)'],
    /*lines>*/
    ovu: ['Fertile window', 'Around when an egg is released. The NHS says that is hard to pinpoint, so these days are only an estimate from your dates.', 'ovu', 'var(--ovu-soft)'],
    /*<lines*/
    lut: ['Before your period', 'Some people get PMS in the two weeks before a period: bloating, sore breasts, tiredness or low mood.', 'lut', 'color-mix(in srgb,#e9a23b 16%,var(--surface))']
  };
  function chips(bits) { return bits.map(function (b) { var x = ALL[b]; return '<span class="pd-tagchip">' + x[2] + x[1] + '</span>'; }).join(''); }
  function ringSVG() {
    var lp = last(); if (!lp) return '';
    var R = marks(), t = today(), s0 = lp.s, C = Math.max(R.cyc, diff(s0, t) + 1, 21), N = Math.min(C, 60), r = 146, out = '';
    var dot = Math.max(2.6, Math.min(5.2, 330 / N / 2.3));
    for (var d = 0; d < N; d++) {
      var k = add(s0, d), m = R.M[k], a = -Math.PI / 2 + d / N * 2 * Math.PI, x = (160 + r * Math.cos(a)).toFixed(1), y = (160 + r * Math.sin(a)).toFixed(1);
      var col = m === 'per' ? '#e5446d' : m === 'pred' ? '#f3a3b8' : m === 'ovu' ? '#7c5cf0' : m === 'fert' ? '#4fc8b7' : '';
      var fill = col ? 'fill="' + col + '"' : 'style="fill:var(--fill2)"';
      if (k === t) out += '<circle cx="' + x + '" cy="' + y + '" r="11.5" style="fill:var(--surface)" stroke="' + (col || '#b9a9b0') + '" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="' + (col || '#b9a9b0') + '"/>';
      else out += '<circle cx="' + x + '" cy="' + y + '" r="' + dot.toFixed(1) + '" ' + fill + (k > t ? ' opacity=".55"' : '') + '/>';
    }
    return '<svg class="ring" viewBox="0 0 320 320" aria-hidden="true">' + out + '</svg>';
  }
  function heroHTML(st) {
    var k = 'var(--per)', small, big, p, btn, act;
    if (st.kind === 'none') { small = 'Your next period'; big = 'Not yet'; p = 'Log your period when it starts, and it works out the rest.'; btn = 'Period started'; act = 'start'; }
    else if (st.kind === 'period') { small = 'Period'; big = 'Day ' + st.n; p = st.p.e ? 'Logged until ' + nice(st.p.e, { weekday: 'long' }) : 'Usually ends around ' + nice(st.end, { weekday: 'long' }); btn = st.p.e ? 'Edit period' : 'My period ended'; act = st.p.e ? 'edit' : 'end'; }
    else if (st.kind === 'late') { small = 'Period late by'; big = st.n === 1 ? '1 day' : st.n + ' days'; p = 'Cycles can vary. Log it when it starts.'; btn = 'Period started'; act = 'start'; }
    else if (st.kind === 'due') { small = 'Period due'; big = 'Today'; p = 'Cycle day ' + st.cd; btn = 'Period started'; act = 'start'; }
    /*lines>*/
    else if (st.kind === 'ovu') { k = 'var(--ovu)'; small = 'Ovulation'; big = 'Today'; p = 'An estimate. Period in ' + plural(st.toNext, 'day') + '.'; btn = 'Log today'; act = 'log'; }
    else if (st.kind === 'fert') { k = 'var(--fert)'; small = st.toOvu > 0 ? 'Ovulation in' : 'Fertile window'; big = st.toOvu > 0 ? plural(st.toOvu, 'day') : 'Last day'; p = 'Fertile window. Period in ' + plural(st.toNext, 'day') + '.'; btn = 'Log today'; act = 'log'; }
    /*<lines*/
    else { small = 'Period in'; big = plural(st.toNext, 'day'); p = /*lines>*/S.set.fert && st.toOvu > 0 ? 'Ovulation in ' + plural(st.toOvu, 'day') : /*<lines*/'Cycle day ' + st.cd; btn = 'Period started'; act = 'start'; }
    return '<div class="pd-hero" style="--k:' + k + '"><div class="glow"></div>' + ringSVG() + '<div class="pd-hcore"><small>' + small + '</small><strong>' + big + '</strong><p>' + p + '</p><button class="ui-btn" type="button" data-act="' + act + '">' + btn + '</button></div></div>';
  }
  function legendHTML() {
    return '<span><i style="background:#e5446d"></i>Period</span><span><i style="background:#f3a3b8"></i>Expected</span>' /*lines>*/+ (S.set.fert ? '<span><i style="background:#4fc8b7"></i>Fertile</span><span><i style="background:#7c5cf0"></i>Ovulation</span>' : '')/*<lines*/;
  }
  function heroAct(act) {
    var t = today();
    if (act === 'start') { startPeriod(t); renderAll(); UI.toast('Period started. Feel better soon.', { undo: function () { S.periods = S.periods.filter(function (p) { return p.s !== t; }); if (S.logs[t]) delete S.logs[t].flow; save(); refresh(); renderAll(); } }); }
    else if (act === 'end') { var st = status(), before = st.p ? st.p.e : null, p = st.p; endPeriod(t); renderAll(); UI.toast('Period ended today', { undo: function () { if (p) p.e = before; save(); refresh(); renderAll(); } }); }
    else if (act === 'edit') { CAL.edit = true; CAL.month = parse(t); renderCal(); UI.show('cal'); }
    else openLog(t);
  }
  var SU = { when: null, pick: '', len: 5, cyc: 28 };
  function renderSetup() {
    var step = function (id, v) { return '<div class="ui-stepper"><button type="button" data-st="' + id + '" data-d="-1" aria-label="Fewer">' + icon('minus', 'sm') + '</button><span id="su-' + id + '" style="min-width:64px">' + v + ' days</span><button type="button" data-st="' + id + '" data-d="1" aria-label="More">' + icon('add', 'sm') + '</button></div>'; };
    $('#hero').innerHTML = '<div class="pd-card pd-setup"><div class="pd-art">' + ART.cal + '</div><h2>Let\\'s get to know your cycle</h2><p>Three quick taps and it can estimate when your next period is due.</p>' +
      '<div class="pd-q"><b>When did your last period start?</b><div class="ui-chips" id="su-when">' + [['0', 'Today'], ['1', 'Yesterday'], ['pick', 'Pick a day'], ['none', 'I don\\'t know']].map(function (o) { return '<button class="ui-chip' + (SU.when === o[0] ? ' on' : '') + '" type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      '<div style="margin-top:10px" id="su-pick-wrap"' + (SU.when === 'pick' ? '' : ' hidden') + '><input class="ui-input" type="date" id="su-pick" max="' + today() + '" value="' + SU.pick + '"></div></div>' +
      '<div class="pd-q"><div class="row"><b style="margin:0">How long does it last?</b>' + step('len', SU.len) + '</div></div>' +
      '<div class="pd-q"><div class="row"><b style="margin:0">How long is your cycle?</b>' + step('cyc', SU.cyc) + '</div><p class="ui-footnote" style="margin-top:8px">From the first day of one period to the first day of the next. Not sure? The average is around 28 days.</p></div>' +
      '<button class="ui-btn block" type="button" id="su-go"' + (SU.when && (SU.when !== 'pick' || SU.pick) ? '' : ' disabled') + '>Start tracking</button></div>';
    $$('#su-when [data-v]').forEach(function (b) { b.onclick = function () { SU.when = b.getAttribute('data-v'); renderSetup(); if (SU.when === 'pick') setTimeout(function () { try { $('#su-pick').showPicker(); } catch (e) { /* fine */ } }, 50); }; });
    $('#su-pick').onchange = function () { SU.pick = this.value && this.value <= today() ? this.value : ''; $('#su-go').disabled = !SU.pick; };
    $$('[data-st]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-st'), d = +b.getAttribute('data-d'); if (id === 'len') SU.len = Math.max(2, Math.min(10, SU.len + d)); else SU.cyc = Math.max(21, Math.min(45, SU.cyc + d)); $('#su-' + id).textContent = SU[id] + ' days'; }; });
    $('#su-go').onclick = function () {
      S.set.len = SU.len; S.set.cycle = SU.cyc;
      if (SU.when && SU.when !== 'none') {
        var s = SU.when === 'pick' ? SU.pick : add(today(), -num(SU.when));
        if (s && s <= today()) { var e = add(s, SU.len - 1); S.periods.push({ s: s, e: e < today() ? e : null }); var l = S.logs[s] || (S.logs[s] = {}); if (!l.flow) l.flow = 'med'; }
      }
      S.setup = true; tidy(); save(); refresh(); renderAll();
    };
  }
  function renderHome() {
    refresh(); settle();
    var t = today(), R = marks(), i, k;
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Period Tracker'; });
    $('#today-date').textContent = nice(t, { weekday: 'long', day: 'numeric', month: 'long' });
    var w = '';
    for (i = -3; i <= 3; i++) { k = add(t, i); var m = R.M[k] || '', d = parse(k); w += '<button class="pd-wd ' + m + (i === 0 ? ' today' : '') + (hasLog(k) && m !== 'per' ? ' logged' : '') + '" type="button" data-wd="' + k + '" aria-label="' + nice(k, { weekday: 'long', day: 'numeric', month: 'long' }) + '"><b>' + 'SMTWTFS'[d.getDay()] + '</b><span>' + d.getDate() + (hasLog(k) && m !== 'per' ? '<i></i>' : '') + '</span></button>'; }
    $('#week').innerHTML = w;
    $$('#week [data-wd]').forEach(function (b) { b.onclick = function () { var kk = b.getAttribute('data-wd'); if (kk <= today()) openLog(kk); else { CAL.sel = kk; CAL.month = parse(kk); renderCal(); UI.show('cal'); } }; });
    if (!S.setup) { renderSetup(); $('#home-more').hidden = true; $('#legend').innerHTML = ''; return; }
    $('#home-more').hidden = false;
    var st = status();
    $('#hero').innerHTML = heroHTML(st);
    $('#legend').innerHTML = last() ? '<div class="pd-legend">' + legendHTML() + '</div>' : '';
    $$('#hero [data-act]').forEach(function (b) { b.onclick = function () { heroAct(b.getAttribute('data-act')); }; });

    // how are you today
    var l = logOf(t) || {};
    var Q = [['flow', 'Period', FLOW[2][2], '#e5446d', l.flow ? ALL[l.flow][1] : ''], ['sym', 'Symptoms', SYMP[0][2], '#e9733a', l.sym && l.sym.length ? l.sym.length + ' logged' : ''], ['mood', 'Mood', MOOD[0][2], '#f2b632', l.mood && l.mood.length ? ALL[l.mood[0]][1] + (l.mood.length > 1 ? ' +' + (l.mood.length - 1) : '') : ''], ['dis', 'Discharge', DIS[3][2], '#1ea995', l.dis ? ALL[l.dis][1] : '']];
    $('#quick').innerHTML = Q.map(function (q) { return '<button class="pd-qb' + (q[4] ? ' on' : '') + '" type="button" data-q="' + q[0] + '" style="--k:' + q[3] + '"><span class="t" style="background:color-mix(in srgb,' + q[3] + ' 14%,var(--surface))">' + q[2] + '</span>' + q[1] + (q[4] ? '<em>' + esc(q[4]) + '</em>' : '') + '</button>'; }).join('');
    $$('#quick [data-q]').forEach(function (b) { b.onclick = function () { openLog(t, b.getAttribute('data-q')); }; });
    var bits = logBits(t);
    $('#logged').innerHTML = chips(bits) + (l.temp ? '<span class="pd-tagchip" style="padding-left:11px">' + l.temp + '°' + (S.set.temp === 'f' ? 'F' : 'C') + '</span>' : '') + (l.note ? '<span class="pd-tagchip" style="padding-left:11px">Note</span>' : '');
    $('#today-n').textContent = bits.length ? plural(bits.length, 'thing') + ' logged' : '';
    renderCards(t, l);

    // your cycle
    var lp = last(), cyc = R.cyc, len = R.len, own = ownData();
    $('#cyc-day').textContent = lp && st.kind !== 'none' ? 'Day ' + (diff(lp.s, t) + 1) : '';
    var tag = own ? (irregular() ? '<span class="ui-tag warn">Varies a lot</span>' : '<span class="ui-tag good">Steady</span>') : '<span class="ui-tag">From your settings</span>';
    var rows = '';
    if (lp) {
      var nx = R.next, ovu = add(nx, -S.set.luteal); if (ovu < t && !R.late) ovu = add(ovu, R.cyc);
      rows += row('#e5446d', 'drop', 'Next period', R.late ? 'Late by ' + plural(R.late, 'day') : diff(t, nx) === 0 ? 'Due today' : nice(nx, { weekday: 'long', day: 'numeric', month: 'short' }), R.late ? '' : diff(t, nx) > 0 ? 'in ' + plural(diff(t, nx), 'day') : '');
    /*lines>*/
      if (S.set.fert && !R.late) rows += row('#1ea995', 'leaf', 'Fertile window', nice(add(ovu, -5), { day: 'numeric', month: 'short' }) + ' to ' + nice(add(ovu, 1), { day: 'numeric', month: 'short' }), 'Ovulation ' + nice(ovu, { weekday: 'short' }));
    /*<lines*/
    }
    $('#cycle').innerHTML = '<div class="pd-figs"><div class="pd-fig"><small>Cycle length</small><b>' + cyc + '<em>days</em></b>' + tag + '</div><div class="pd-fig"><small>Period length</small><b>' + len + '<em>days</em></b>' + (own ? '<span class="ui-tag">Average</span>' : '') + '</div></div>' + (rows ? '<div class="pd-rows">' + rows + '</div>' : '');
    var ph = lp ? phaseOf(t) : '';
    $('#phase').hidden = !ph;
    if (ph) { var P = PH[ph]; $('#phase').innerHTML = '<div class="pd-phase"><span class="pic" style="background:' + P[3] + '">' + ART.phase[P[2]] + '</span><div><b>' + P[0] + '</b><p>' + P[1] + '</p></div></div>'; }
  }
  // Ways to feel better, each from the NHS's page on it (Sources), in our own words.
  var EASE = {
    cramps: ['Easing cramps', 'A warm bath, a heat pad or hot water bottle on your tummy, gentle exercise like walking or swimming, and painkillers such as paracetamol or ibuprofen can help. Check the label.'],
    head: ['Easing a headache', 'Drink plenty of water, don\\'t skip meals and try to relax. Painkillers such as paracetamol or ibuprofen can help. Check the label.'],
    bloat: ['Easing bloating', 'Smaller meals more often, plenty of water and some exercise can help.'],
    tired: ['When you\\'re tired', 'Plenty of sleep, regular exercise and smaller meals more often can help.'],
    back: ['Easing backache', 'Staying active, gentle stretches and a heat pack or hot water bottle wrapped in a tea towel can help.'],
    tender: ['Sore breasts', 'A properly fitted bra in the day and a soft one to sleep in can help.']
  };
  function renderCards(t, l) {
    var el = $('#cards'); if (!el) return;
    var cards = [], ph = last() ? phaseOf(t) : '';
    var sym = (l.sym || []).filter(function (s) { return EASE[s]; })[0];
    if (sym) cards.push('<button class="pd-ic" type="button" data-cd="ease" data-s="' + sym + '" style="--k:#e9733a"><small>Feel better</small><b>' + EASE[sym][0] + '</b><span>' + EASE[sym][1] + '</span></button>');
    else if (ph && !UI.on('phase')) cards.push('<button class="pd-ic" type="button" data-cd="phase" style="--k:#e5446d"><small>Your body today</small><b>' + PH[ph][0] + '</b><span>' + PH[ph][1] + '</span></button>');
    var tracked = TRACK.filter(function (x) { return S.set.track[x[0]]; }).length;
    cards.push('<button class="pd-ic" type="button" data-cd="track" style="--k:#3b7bf0"><small>Track more</small><b>' + tracked + ' of ' + TRACK.length + ' things</b><span>Choose what you log each day: sleep, skin, tests, the pill and more.</span></button>');
    el.innerHTML = cards.join('');
    $$('#cards [data-cd]').forEach(function (b) { b.onclick = function () { var w = b.getAttribute('data-cd'); if (w === 'track') { renderSet(); UI.push('set'); setTimeout(function () { var x = $('#s-track'), sc = $('#set .ui-scroll'); if (x && sc) sc.scrollTo({ top: Math.max(0, x.offsetTop - 60), behavior: 'smooth' }); }, 380); } else openLog(today(), w === 'ease' ? 'sym' : null); }; });
  }
  function row(col, ic, title, value, sub) { return '<div class="pd-row"><span class="dot" style="background:color-mix(in srgb,' + col + ' 14%,var(--surface));color:' + col + '">' + icon(ic) + '</span><div class="m"><b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div><div class="v">' + value + '</div></div>'; }

  /* ---------- the calendar ---------- */
  var CAL = { month: parse(today()), sel: today(), edit: false, o: null };
  function renderCal() {
    refresh(); var R = marks(), t = today();
    if (CAL.o) CAL.month = CAL.o.month;
    $('#calbox').classList.toggle('editing', CAL.edit);
    $('#edit-btn').textContent = CAL.edit ? 'Done' : 'Edit period';
    $('#edit-note').hidden = !CAL.edit;
    $('#edit-note').innerHTML = icon('edit') + '<span>Tap each day you had your period. Tap one again to take it off.</span>';
    CAL.o = { month: CAL.month, future: true, tapFuture: !CAL.edit, sel: CAL.edit ? null : CAL.sel,
      mark: function (k) { return (R.M[k] || '') + (hasLog(k) && R.M[k] !== 'per' ? ' logged' : ''); },
      onTap: function (k) { if (CAL.edit) { if (k > today()) return; togglePer(k); renderCal(); return; } CAL.sel = k; renderCal(); } };
    UI.calendar($('#calgrid'), CAL.o);
    $('#cal-legend').innerHTML = legendHTML();
    var k = CAL.sel, m = R.M[k], bits = logBits(k), past = k <= t, sub = '';
    var pp = S.periods.filter(function (p) { return p.s <= k && k <= endOf(p); }).pop();
    if (m === 'per' && pp) sub = 'Period day ' + (diff(pp.s, k) + 1);
    else if (m === 'pred') sub = 'Period expected';
    /*lines>*/
    else if (m === 'ovu') sub = 'Ovulation, an estimate';
    else if (m === 'fert') sub = 'Fertile window, an estimate';
    /*<lines*/
    else { var lp = S.periods.filter(function (p) { return p.s <= k; }).pop(); if (lp) sub = 'Cycle day ' + (diff(lp.s, k) + 1); }
    var l = logOf(k) || {};
    $('#day').innerHTML = '<h3>' + (k === t ? 'Today' : nice(k, { weekday: 'long', day: 'numeric', month: 'long' })) + '</h3><p>' + (sub || (past ? 'Nothing logged' : '')) + '</p>' +
      (bits.length || l.note ? '<div class="pd-logged" style="padding:12px 0 0">' + chips(bits) + (l.note ? '<span class="pd-tagchip" style="padding-left:11px">' + esc(l.note.slice(0, 40)) + (l.note.length > 40 ? '…' : '') + '</span>' : '') + '</div>' : '') +
      (past ? '<div class="acts"><button class="ui-btn" type="button" id="day-log">' + (bits.length ? 'Change' : 'Log this day') + '</button><button class="ui-btn gray" type="button" id="day-per">' + (isPer(k) ? 'Not a period day' : 'Period day') + '</button></div>' : '<p class="ui-footnote" style="margin-top:10px">Predictions move as you log more periods.</p>');
    if ($('#day-log')) $('#day-log').onclick = function () { openLog(k); };
    if ($('#day-per')) $('#day-per').onclick = function () { togglePer(k); renderCal(); renderHome(); };
  }

  /* ---------- insights ---------- */
  function renderIns() {
    setTimeout(renderMore, 0);
    refresh(); var R = marks(), cs = goodCycles(), t = today(), lens = cs.map(function (c) { return c.len; });
    var own = ownData(), tag = own ? (irregular() ? '<span class="ui-tag warn">Varies a lot</span>' : '<span class="ui-tag good">Steady</span>') : '<span class="ui-tag">Not enough yet</span>';
    $('#ins-figs').innerHTML = '<div class="pd-figs"><div class="pd-fig"><small>Average cycle</small><b>' + R.cyc + '<em>days</em></b>' + tag + '</div><div class="pd-fig"><small>Average period</small><b>' + R.len + '<em>days</em></b></div></div>' +
      (lens.length ? '<div class="pd-rows">' + row('#e5446d', 'chart', 'Shortest and longest', Math.min.apply(null, lens) + ' to ' + Math.max.apply(null, lens) + ' days', 'From ' + plural(lens.length, 'cycle')) + '</div>' : '');
    var H = $('#ins-hist'), list = cycles().slice(-12).reverse(), lp = last();
    $('#ins-hist-n').textContent = list.length ? plural(list.length, 'cycle') : '';
    if (!lp) { H.innerHTML = '<div class="pd-empty">' + ART.empty + '<p>Log a couple of periods and your cycles show up here, with their lengths side by side.</p></div>'; $('#ins-legend').innerHTML = ''; }
    else {
      var scale = Math.max(35, R.cyc, Math.max.apply(null, list.map(function (c) { return c.len; }).concat([0])), diff(lp.s, t) + 1), L = S.set.luteal;
      var bar = function (s, plen, len, next, now) {
        var b = '<div class="pd-bar' + (now ? ' now' : '') + '">';
    /*lines>*/
        if (S.set.fert && next) { var ov = diff(s, add(next, -L)); b += '<i class="f" style="left:' + ((ov - 5) / scale * 100).toFixed(1) + '%;width:' + (7 / scale * 100).toFixed(1) + '%"></i><i class="o" style="left:calc(' + (ov / scale * 100).toFixed(1) + '% - 6px)"></i>'; }
    /*<lines*/
        return b + '<i class="p" style="left:0;width:' + (plen / scale * 100).toFixed(1) + '%"></i></div>';
      };
      var cur = '<div class="pd-cyc"><div class="top">Now<span>Day ' + (diff(lp.s, t) + 1) + ' of about ' + R.cyc + '</span></div>' + bar(lp.s, diff(lp.s, endOf(lp)) + 1, R.cyc, R.late ? null : R.next, true) + '</div>';
      H.innerHTML = cur + list.map(function (c) { return '<div class="pd-cyc"><div class="top">' + nice(c.s, { day: 'numeric', month: 'short' }) + ' to ' + nice(add(c.next, -1), { day: 'numeric', month: 'short' }) + '<span>' + c.len + ' days</span></div>' + bar(c.s, c.e ? diff(c.s, c.e) + 1 : R.len, c.len, c.next) + '</div>'; }).join('');
      $('#ins-legend').innerHTML = '<span><i style="background:#e5446d"></i>Period</span>' /*lines>*/+ (S.set.fert ? '<span><i style="background:#8fdccf"></i>Fertile, estimated</span><span><i style="background:#7c5cf0"></i>Ovulation</span>' : '')/*<lines*/;
    }
    // what they log most, and when
    var tally = {}, when = {};
    Object.keys(S.logs).forEach(function (k) { var l = S.logs[k]; (l.sym || []).concat(l.mood || []).forEach(function (s) { if (!ALL[s]) return; tally[s] = (tally[s] || 0) + 1; var ph = phaseOf(k); if (ph) { when[s] = when[s] || {}; when[s][ph] = (when[s][ph] || 0) + 1; } }); });
    var top = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; }).slice(0, 8), mx = top.length ? tally[top[0]] : 1;
    var WHEN = { per: 'Mostly in your period', fol: 'Mostly after your period', /*lines>*/ovu: 'Mostly around ovulation', /*<lines*/lut: 'Mostly before your period' };
    $('#ins-symp-n').textContent = top.length ? 'All time' : '';
    $('#ins-symp').innerHTML = top.length ? top.map(function (s) {
      var x = ALL[s], w = when[s] || {}, ph = Object.keys(w).sort(function (a, b) { return w[b] - w[a]; })[0], col = SYMP.some(function (y) { return y[0] === s; }) ? '#e9733a' : '#f2b632';
      return '<div class="pd-symp" style="--k:' + col + '"><span class="t" style="background:color-mix(in srgb,' + col + ' 14%,var(--surface))">' + x[2] + '</span><div class="m"><b>' + x[1] + '</b><span>' + plural(tally[s], 'time') + (ph ? ' · ' + WHEN[ph] : '') + '</span></div><div class="ui-progress"><i style="width:' + (tally[s] / mx * 100).toFixed(0) + '%"></i></div></div>';
    }).join('') : '<div class="pd-empty">' + ART.empty + '<p>Log how you feel on a few days, and this shows what comes up most and at which point in your cycle.</p></div>';
  }
  function renderMore() {
    var el = $('#ins-more'); if (!el) return;
    var R = marks(), cs = goodCycles(), html = '', own = ownData();
    var cyc = R.cyc, len = R.len, cOk = cyc >= 21 && cyc <= 35, lOk = len >= 2 && len <= 7;
    html += '<div class="pd-sechead"><h2>What is usual</h2><span>From the NHS</span></div><div class="pd-card"><div class="pd-rows">' +
      row(cOk ? '#1ea995' : '#e9733a', 'calendar', 'Cycle length', cyc + ' days', 'Usual is 21 to 35 days') +
      row(lOk ? '#1ea995' : '#e9733a', 'drop', 'Period length', len + ' days', 'Usual is 2 to 7 days') + '</div>' +
      '<p class="pd-note" style="padding:8px 16px 14px">' + (own ? 'From your own dates.' : 'From your settings until you\\'ve logged a few periods.') + ' A cycle counts from the first day of one period to the day before the next.</p></div>';
    if (S.set.bbt) {
      var pts = Object.keys(S.logs).filter(function (k) { return S.logs[k].temp && diff(k, today()) <= 70; }).sort().map(function (k) { return { t: parse(k).getTime(), v: num(S.logs[k].temp) }; }).filter(function (p) { return p.v > 30; });
      html += '<div class="pd-sechead"><h2>Your temperature</h2><span>' + (pts.length ? 'Last 10 weeks' : '') + '</span></div><div class="pd-card">' + (pts.length >= 2 ? '<div id="ins-temp"></div><p class="pd-note" style="margin:8px 2px 0">Taken first thing, before you get up.</p>' : '<div class="pd-empty">' + ART.empty + '<p>Log your temperature first thing on a few mornings, and the line shows here.</p></div>') + '</div>';
      el.innerHTML = html + gpCard();
      if (pts.length >= 2) UI.line($('#ins-temp'), { points: pts, height: 150, fmt: function (v) { return (Math.round(v * 100) / 100) + '°'; } });
      return;
    }
    el.innerHTML = html + gpCard();
  }
  function gpCard() {
    return '<div class="pd-sechead"><h2>When to see a GP</h2></div><div class="pd-card"><p class="pd-gp">The NHS says to see a GP if your periods become more painful, heavier or irregular, last longer than 7 days, if you bleed between periods or after sex, or if you miss three, one after another. If the pain is severe and painkillers haven\\'t helped, call NHS 111.</p></div>';
  }
  function reportText() {
    var R = marks(), cs = goodCycles(), lines = [], name = document.title || 'Period Tracker';
    lines.push('Period summary (' + name + '), ' + nice(today(), { day: 'numeric', month: 'long', year: 'numeric' }));
    lines.push('');
    lines.push('Average cycle: ' + R.cyc + ' days' + (cs.length ? ' (from ' + plural(cs.length, 'cycle') + ', ' + Math.min.apply(null, cs.map(function (c) { return c.len; })) + ' to ' + Math.max.apply(null, cs.map(function (c) { return c.len; })) + ' days)' : ''));
    lines.push('Average period: ' + R.len + ' days');
    var lp = last(); if (lp) lines.push('Last period started: ' + nice(lp.s, { weekday: 'long', day: 'numeric', month: 'long' }));
    lines.push('');
    lines.push('Recent periods:');
    S.periods.slice(-8).reverse().forEach(function (p) { var e = endOf(p); lines.push('- ' + nice(p.s, { day: 'numeric', month: 'short', year: 'numeric' }) + ' to ' + nice(e, { day: 'numeric', month: 'short' }) + ' (' + plural(diff(p.s, e) + 1, 'day') + ')'); });
    var since = add(today(), -90), tally = {};
    Object.keys(S.logs).filter(function (k) { return k >= since; }).forEach(function (k) { var l = S.logs[k]; (l.sym || []).forEach(function (s) { tally[s] = (tally[s] || 0) + 1; }); if (l.flow === 'heavy') tally.heavy = (tally.heavy || 0) + 1; });
    var keys = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; });
    if (keys.length) { lines.push(''); lines.push('Logged in the last 3 months:'); keys.forEach(function (s) { lines.push('- ' + (s === 'heavy' ? 'Heavy flow' : ALL[s][1]) + ': ' + plural(tally[s], 'day')); }); }
    return lines.join('\\n');
  }

  /* ---------- logging a day ---------- */
  var LD = null, noteT = 0;
  function openLog(k, focus) {
    LD = k; renderLog(); UI.sheet('log', { onClose: function () { LD = null; renderAll(); } });
    if (focus) setTimeout(function () { var el = $('#lg-' + focus), body = $('#log-body'); if (el && body) body.scrollTo({ top: el.offsetTop - 8, behavior: 'smooth' }); }, 380);
  }
  function grid(id, list, on, col, soft) {
    return '<div class="pd-opts">' + list.map(function (x) { return '<button class="pd-opt' + (on(x[0]) ? ' on' : '') + '" type="button" data-g="' + id + '" data-v="' + x[0] + '" style="--k:' + col + ';--k-soft:' + soft + '" aria-pressed="' + (on(x[0]) ? 'true' : 'false') + '"><span class="t">' + x[2] + '</span>' + x[1] + '</button>'; }).join('') + '</div>';
  }
  function renderLog() {
    var k = LD; if (!k) return;
    var l = S.logs[k] || {}, has = function (arr, v) { return (arr || []).indexOf(v) >= 0; }, on = function (g) { return !!S.set.track[g]; };
    $('#log-title').textContent = k === today() ? 'Today' : nice(k, { weekday: 'short', day: 'numeric', month: 'long' });
    var body = $('#log-body'), top = body.scrollTop;
    body.innerHTML =
      '<div class="pd-lgroup" id="lg-flow" style="padding-top:8px"><b>Period<small>' + (isPer(k) ? 'A period day' : 'Tap a flow to mark it a period day') + '</small></b>' + grid('flow', FLOW, function (v) { return l.flow === v; }, '#e5446d', 'var(--per-soft)') + '</div>' +
      (on('sym') ? '<div class="pd-lgroup" id="lg-sym"><b>Symptoms<small>Tap all that fit</small></b>' + grid('sym', SYMP.filter(function (x) { return has(l.sym, x[0]) || !((x[0] === 'crave' && on('crave')) || (x[0] === 'nausea' && on('gut')) || (x[0] === 'sleep' && on('sleep'))); }), function (v) { return has(l.sym, v); }, '#e9733a', 'color-mix(in srgb,#e9733a 13%,var(--surface2))') + '</div>' : '') +
      (on('mood') ? '<div class="pd-lgroup" id="lg-mood"><b>Mood<small>Tap all that fit</small></b>' + grid('mood', MOOD, function (v) { return has(l.mood, v); }, '#f2b632', 'color-mix(in srgb,#f2b632 16%,var(--surface2))') + '</div>' : '') +
      (on('dis') ? '<div class="pd-lgroup" id="lg-dis"><b>Discharge</b>' + grid('dis', DIS, function (v) { return l.dis === v; }, '#1ea995', 'var(--fert-soft)') + '</div>' : '') +
      (on('energy') ? '<div class="pd-lgroup" id="lg-energy"><b>Energy</b>' + grid('energy', ENERGY, function (v) { return l.energy === v; }, PU, 'color-mix(in srgb,' + PU + ' 13%,var(--surface2))') + '</div>' : '') +
      (on('sleep') ? '<div class="pd-lgroup" id="lg-sleep"><b>Sleep<small>How you slept last night</small></b>' + grid('sleep', SLEEP, function (v) { return l.sleep === v; }, BL, 'color-mix(in srgb,' + BL + ' 13%,var(--surface2))') + '</div>' : '') +
      (on('skin') ? '<div class="pd-lgroup" id="lg-skin"><b>Skin</b>' + grid('skin', SKIN, function (v) { return has(l.skin, v); }, GR, 'color-mix(in srgb,' + GR + ' 13%,var(--surface2))') + '</div>' : '') +
      (on('crave') ? '<div class="pd-lgroup" id="lg-crave"><b>Cravings</b>' + grid('crave', CRAVE, function (v) { return has(l.crave, v); }, PK, 'color-mix(in srgb,' + PK + ' 13%,var(--surface2))') + '</div>' : '') +
      (on('gut') ? '<div class="pd-lgroup" id="lg-gut"><b>Digestion</b>' + grid('gut', GUT, function (v) { return has(l.gut, v); }, '#e9733a', 'color-mix(in srgb,#e9733a 13%,var(--surface2))') + '</div>' : '') +
      (on('tests') ? '<div class="pd-lgroup" id="lg-tests"><b>Tests</b>' + grid('tests', TESTS, function (v) { return has(l.tests, v); }, '#1ea995', 'var(--fert-soft)') + '</div>' : '') +
      (on('pill') ? '<div class="pd-lgroup" id="lg-pill"><b>The pill</b>' + grid('pill', PILL, function (v) { return l.pill === v; }, PU, 'color-mix(in srgb,' + PU + ' 13%,var(--surface2))') + '</div>' : '') +
      (S.set.bbt ? '<div class="pd-lgroup"><b>Temperature<small>Taken first thing</small></b><div class="ui-list" style="margin:0;border-radius:14px"><label class="ui-row pd-temp"><input enterkeyhint="done" id="lg-temp" inputmode="decimal" placeholder="' + (S.set.temp === 'f' ? '97.7' : '36.5') + '" value="' + (l.temp || '') + '"><span>°' + (S.set.temp === 'f' ? 'F' : 'C') + '</span></label></div></div>' : '') +
      '<div class="pd-lgroup"><b>Notes</b><div class="ui-list" style="margin:0;border-radius:14px"><label class="ui-row" style="align-items:flex-start;min-height:88px"><textarea id="lg-note" rows="3" maxlength="400" placeholder="Anything else about today"></textarea></label></div></div><div class="ui-pad" style="margin-top:6px"><button class="ui-btn gray block" type="button" id="lg-choose">Choose what you track</button></div><div style="height:28px"></div>';
    body.scrollTop = top;
    $('#lg-note').value = l.note || '';
    $('#lg-choose').onclick = function () { UI.close('log'); setTimeout(function () { renderSet(); UI.push('set'); setTimeout(function () { var el = $('#s-track'), sc = $('#set .ui-scroll'); if (el && sc) sc.scrollTo({ top: Math.max(0, el.offsetTop - 60), behavior: 'smooth' }); }, 360); }, 260); };
    $$('#log-body [data-g]').forEach(function (b) {
      b.onclick = function () {
        var g = b.getAttribute('data-g'), v = b.getAttribute('data-v'), L = S.logs[k] || (S.logs[k] = {});
        if (g === 'flow') {
          if (L.flow === v) delete L.flow; else { L.flow = v; if (v !== 'spot' && !isPer(k)) togglePer(k); }
        } else if (['dis', 'energy', 'sleep', 'pill'].indexOf(g) >= 0) { if (L[g] === v) delete L[g]; else L[g] = v; }
        else if (g === 'tests') { var ta = L.tests || (L.tests = []), ti = ta.indexOf(v), pair = v.slice(0, 2); if (ti >= 0) ta.splice(ti, 1); else { L.tests = ta.filter(function (x) { return x.slice(0, 2) !== pair; }); L.tests.push(v); } }
        else { var a = L[g] || (L[g] = []), i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); }
        clean(k); save(); refresh(); renderLog();
        if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) { /* fine */ }
      };
    });
    $('#lg-note').oninput = function () { var v = this.value; clearTimeout(noteT); noteT = setTimeout(function () { var L = S.logs[k] || (S.logs[k] = {}); if (v.trim()) L.note = v.trim(); else delete L.note; clean(k); save(); }, 400); };
    if ($('#lg-temp')) $('#lg-temp').oninput = function () { var v = num(this.value), L = S.logs[k] || (S.logs[k] = {}); if (v >= 30 && v <= 110) L.temp = Math.round(v * 100) / 100; else delete L.temp; clean(k); save(); };
  }
  function clean(k) { var l = S.logs[k]; if (!l) return; ['sym', 'mood', 'skin', 'crave', 'gut', 'tests'].forEach(function (g) { if (l[g] && !l[g].length) delete l[g]; }); if (!Object.keys(l).length) delete S.logs[k]; }

  /* ---------- settings ---------- */
  function renderSet() {
    var step = function (title, id, v, lo, hi, sub) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span>' + (sub ? '<span class="ui-row-sub">' + sub + '</span>' : '') + '</span><div class="ui-stepper"><button type="button" data-st="' + id + '" data-d="-1" data-lo="' + lo + '" aria-label="Fewer">' + icon('minus', 'sm') + '</button><span style="min-width:62px">' + v + ' days</span><button type="button" data-st="' + id + '" data-d="1" data-hi="' + hi + '" aria-label="More">' + icon('add', 'sm') + '</button></div></div>'; };
    var sw = function (title, id, sub) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span>' + (sub ? '<span class="ui-row-sub">' + sub + '</span>' : '') + '</span><button class="ui-switch" type="button" role="switch" data-sw="' + id + '" aria-label="' + title + '" aria-checked="' + (S.set[id] ? 'true' : 'false') + '"></button></div>'; };
    $('#s-track').innerHTML = TRACK.map(function (t) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + t[1] + '</span><span class="ui-row-sub">' + t[2] + '</span></span><button class="ui-switch" type="button" role="switch" data-tk="' + t[0] + '" aria-label="Track ' + t[1].toLowerCase() + '" aria-checked="' + (S.set.track[t[0]] ? 'true' : 'false') + '"></button></div>'; }).join('');
    $$('#s-track [data-tk]').forEach(function (b) { b.onclick = function () { var g = b.getAttribute('data-tk'); S.set.track[g] = !S.set.track[g]; UI.sw(b, S.set.track[g]); save(); }; });
    $('#s-cycle').innerHTML = step('Cycle length', 'cycle', S.set.cycle, 21, 45) + step('Period length', 'len', S.set.len, 2, 10) /*lines>*/+ (S.set.fert ? step('After ovulation', 'luteal', S.set.luteal, 10, 16, 'The NHS says around 10 to 16 days. This counts 14 unless you change it.') : '')/*<lines*/;
    $('#s-show').innerHTML = /*lines>*/sw('Fertile window and ovulation', 'fert', 'Estimates, never a way to avoid pregnancy') + /*<lines*/sw('Temperature', 'bbt', 'Taken when you wake up') + (S.set.bbt ? '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Temperature in</span></span><div class="ui-seg" id="s-temp"><button type="button" data-v="c"' + (S.set.temp === 'c' ? ' class="on"' : '') + '>°C</button><button type="button" data-v="f"' + (S.set.temp === 'f' ? ' class="on"' : '') + '>°F</button></div></div>' : '');
    $('#s-data').innerHTML = '<button class="ui-row" type="button" id="s-report"><span class="ui-row-main"><span class="ui-row-title">A summary for your doctor</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row center" type="button" id="s-wipe" data-confirm="Every period and every day you logged. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>';
    $$('#set [data-st]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-st'), d = +b.getAttribute('data-d'), lo = { cycle: 21, len: 2, luteal: 10 }[id], hi = { cycle: 45, len: 10, luteal: 16 }[id]; S.set[id] = Math.max(lo, Math.min(hi, S.set[id] + d)); save(); refresh(); renderSet(); renderAll(); }; });
    $$('#set [data-sw]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-sw'); S.set[id] = !S.set[id]; save(); refresh(); renderSet(); renderAll(); }; });
    $$('#s-temp [data-v]').forEach(function (b) { b.onclick = function () { S.set.temp = b.getAttribute('data-v'); save(); renderSet(); }; });
    $('#s-report').onclick = openReport; $('#s-src').onclick = openSources;
    $('#s-wipe').onclick = function () {
      var keep = JSON.parse(JSON.stringify(S));
      S.periods = []; S.logs = {}; S.setup = false; save(); refresh(); renderSet(); renderAll();
      UI.toast('Everything deleted', { undo: function () { S = keep; save(); refresh(); renderSet(); renderAll(); }, ms: 6000 });
    };
  }
  function openReport() { $('#report-text').value = reportText(); UI.sheet('report'); }


  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is worked out from the dates you put in. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }

  /* ---------- wiring ---------- */
  function renderAll() { renderHome(); if (UI.top() === 'cal') renderCal(); if (UI.top() === 'ins') renderIns(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $('#open-set').innerHTML = icon('settings');
  $('#open-report .ui-row-icon').innerHTML = icon('copy');
  $('#open-set').onclick = function () { renderSet(); UI.push('set'); };
  $('#open-report').onclick = openReport;
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#edit-btn').onclick = function () { CAL.edit = !CAL.edit; if (!CAL.edit) { renderHome(); UI.toast('Period days saved'); } renderCal(); };
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (CAL.edit && to !== 'cal') CAL.edit = false;
      if (to === 'cal') renderCal(); else if (to === 'ins') renderIns(); else renderHome();
      UI.show(to);
    };
  });
  $('#report-copy').onclick = async function () {
    var t = $('#report-text'), ok = false;
    try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { try { t.focus(); t.select(); ok = document.execCommand('copy'); } catch (x) { ok = false; } }
    UI.toast(ok ? 'Copied' : 'Select the text and copy it');
  };
  var lastT = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; var t = today(); if (t !== lastT) { lastT = t; if (CAL.sel < t) CAL.sel = t; refresh(); renderAll(); } });
  renderHome(); UI.show('home');
})();
<\/script>
<!--IDEAS: Show my cycle lengths as a chart | Mark the days I took painkillers | Add my notes to the summary for my doctor-->
</body>
</html>
`;export{e as default};