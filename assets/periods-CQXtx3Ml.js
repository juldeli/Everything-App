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
    ['cramps', 'Cramps', glyph('<path d="M6 19c2.4 5 6.2 7.5 10 7.5s7.6-2.5 10-7.5" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/><path d="M17.5 4.5 11 15h5l-1.5 8 7-11h-5z" fill="' + O + '"/>')],
    ['head', 'Headache', glyph('<path d="M9 27v-4.5c-2.6-1.6-4-4.4-4-7.6C5 9.7 9.3 5.5 15 5.5c5.3 0 9.5 3.9 9.5 9 0 1 .9 2.4 1.9 3.8.4.6 0 1.4-.7 1.5l-1.7.2v2.6c0 1.3-1 2.4-2.4 2.4H19V27" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 12.5l2.5-2 2 2.4 2.5-2.4 2 2" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>')],
    ['bloat', 'Bloating', glyph('<circle cx="16" cy="17" r="10" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8"/><path d="M11.5 15.5c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0M11.5 20c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0" fill="none" stroke="' + O + '" stroke-width="1.6" stroke-linecap="round"/>')],
    ['tender', 'Tender breasts', glyph('<path d="M4.5 14c0 5 3.2 8 6.8 8 3 0 5-1.6 4.7-4.2M27.5 14c0 5-3.2 8-6.8 8-3 0-5-1.6-4.7-4.2" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/><circle cx="11.3" cy="17" r="1.4" fill="' + O + '"/><circle cx="20.7" cy="17" r="1.4" fill="' + O + '"/>')],
    ['acne', 'Spots', glyph('<circle cx="16" cy="16" r="11" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8"/><circle cx="11" cy="12.5" r="1.7" fill="' + O + '"/><circle cx="20.5" cy="18.5" r="2" fill="' + O + '"/><circle cx="14.5" cy="21" r="1.3" fill="' + O + '"/><circle cx="21" cy="11" r="1.2" fill="' + O + '"/>')],
    ['back', 'Backache', glyph('<rect x="13" y="3.5" width="6" height="4.4" rx="2" fill="' + OL + '" stroke="' + O + '" stroke-width="1.6"/><rect x="12.5" y="9.6" width="7" height="4.4" rx="2" fill="' + O + '"/><rect x="12.5" y="15.7" width="7" height="4.4" rx="2" fill="' + OL + '" stroke="' + O + '" stroke-width="1.6"/><rect x="13" y="21.8" width="6" height="4.4" rx="2" fill="' + OL + '" stroke="' + O + '" stroke-width="1.6"/><path d="M8 11.8h2M22 11.8h2" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>')],
    ['tired', 'Tired', glyph('<rect x="4" y="10" width="21" height="12" rx="3" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8"/><rect x="6.5" y="12.5" width="4.5" height="7" rx="1.2" fill="' + O + '"/><path d="M25 14v4h1.5a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1z" fill="' + O + '"/>')],
    ['crave', 'Cravings', glyph('<rect x="7" y="5" width="18" height="22" rx="3" fill="#8a5a3b"/><path d="M7 12.3h18M7 19.6h18M16 5v22" stroke="#6b4329" stroke-width="1.6"/><path d="M7 22h18v2a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z" fill="' + OL + '"/><path d="M7 21.5l3-1.5 3 1.8 3-1.8 3 1.8 3-1.8 3 1.5" fill="none" stroke="' + O + '" stroke-width="1.5" stroke-linejoin="round"/>')],
    ['nausea', 'Feeling sick', glyph('<circle cx="16" cy="16" r="11" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8"/><path d="M16 16.2c0-1.4 1.1-2.4 2.4-2.4s2.6 1.2 2.6 2.8c0 2.8-2.4 5-5.4 5s-5.6-2.6-5.6-6.2 2.8-6.6 6.6-6.6" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>')],
    ['sleep', 'Bad sleep', glyph('<path d="M22.5 20.5A9.5 9.5 0 1 1 13 7.2a7.6 7.6 0 0 0 9.5 13.3z" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M20 5.5h4.5L20 10h4.5" fill="none" stroke="' + O + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>')]
  ];
  var closed = '<path d="M10.2 14.2c1-1.2 2.6-1.2 3.6 0M18.2 14.2c1-1.2 2.6-1.2 3.6 0" fill="none" stroke="#4a2c1d" stroke-width="1.6" stroke-linecap="round"/>';
  var MOOD = [
    ['happy', 'Happy', face('M11 18.5c2.6 3 7.4 3 10 0')],
    ['calm', 'Calm', face('M12 19.2c2.2 1.6 5.8 1.6 8 0', closed)],
    ['energy', 'Energetic', face('M11 18c0 3.2 2.2 5 5 5s5-1.8 5-5z', null, '<path d="M26.5 4.5v4M24.5 6.5h4" stroke="#f2b632" stroke-width="1.6" stroke-linecap="round"/>')],
    ['sens', 'Sensitive', face('M12.5 20.5c2-1.4 5-1.4 7 0', null, '<path d="M21.5 17c1 1.6 1.4 2.6 1.4 3.4a1.4 1.4 0 0 1-2.8 0c0-.8.4-1.8 1.4-3.4z" fill="#5aa9f0"/>')],
    ['sad', 'Sad', face('M11.5 21.5c2.6-2.8 6.4-2.8 9 0', '<path d="M10.5 12.6l3.2 1.4M21.5 12.6l-3.2 1.4" stroke="#4a2c1d" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="15.4" r="1.5" fill="#4a2c1d"/><circle cx="20" cy="15.4" r="1.5" fill="#4a2c1d"/>')],
    ['anx', 'Anxious', face('M11 20.5c1-1 2-1 3 0s2 1 3 0 2-1 3 0', '<path d="M10 11.2c1-.8 2.4-1 3.6-.6M22 11.2c-1-.8-2.4-1-3.6-.6" stroke="#4a2c1d" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="14.6" r="1.6" fill="#4a2c1d"/><circle cx="20" cy="14.6" r="1.6" fill="#4a2c1d"/>')],
    ['cross', 'Irritable', face('M12 21c2.4-1.6 5.6-1.6 8 0', '<path d="M9.8 11.6l4 1.8M22.2 11.6l-4 1.8" stroke="#4a2c1d" stroke-width="1.8" stroke-linecap="round"/><circle cx="12.4" cy="15.2" r="1.5" fill="#4a2c1d"/><circle cx="19.6" cy="15.2" r="1.5" fill="#4a2c1d"/>')],
    ['low', 'Low', face('M12 20.5h8', '<path d="M10.5 14.6h3.6M17.9 14.6h3.6" stroke="#4a2c1d" stroke-width="1.8" stroke-linecap="round"/>')]
  ];
  var DIS = [
    ['none', 'None', glyph('<circle cx="16" cy="16" r="10" fill="' + TL + '" stroke="' + T + '" stroke-width="1.8"/><path d="M9 23 23 9" stroke="' + T + '" stroke-width="1.8" stroke-linecap="round"/>')],
    ['sticky', 'Sticky', glyph('<path d="M16 5c4 5.2 7.4 9 7.4 13.4a7.4 7.4 0 0 1-14.8 0C8.6 14 12 10.2 16 5z" fill="' + TL + '" stroke="' + T + '" stroke-width="1.8"/><circle cx="13" cy="18" r="1.4" fill="' + T + '"/><circle cx="18.5" cy="20.5" r="1.4" fill="' + T + '"/><circle cx="17" cy="15" r="1.1" fill="' + T + '"/>')],
    ['creamy', 'Creamy', glyph('<path d="M16 5c4 5.2 7.4 9 7.4 13.4a7.4 7.4 0 0 1-14.8 0C8.6 14 12 10.2 16 5z" fill="#f4f1e8" stroke="' + T + '" stroke-width="1.8"/><path d="M11.5 19c1.4 1.2 3 1.6 4.5 1.6" fill="none" stroke="' + T + '" stroke-width="1.6" stroke-linecap="round"/>')],
    ['egg', 'Egg white', glyph('<path d="M16 5c4 5.2 7.4 9 7.4 13.4a7.4 7.4 0 0 1-14.8 0C8.6 14 12 10.2 16 5z" fill="#fff" stroke="' + T + '" stroke-width="1.8"/><path d="M12 17c0-1.8 1-3.4 2.2-4.4" fill="none" stroke="' + T + '" stroke-width="1.6" stroke-linecap="round"/><path d="M8 27c2.6-1.6 5.4-1.6 8 0s5.4 1.6 8 0" fill="none" stroke="' + T + '" stroke-width="1.6" stroke-linecap="round"/>')],
    ['watery', 'Watery', glyph('<path d="M11 6c2.6 3.4 4.8 5.8 4.8 8.7a4.8 4.8 0 0 1-9.6 0C6.2 11.8 8.4 9.4 11 6zM21.5 12c2.6 3.4 4.8 5.8 4.8 8.7a4.8 4.8 0 0 1-9.6 0c0-2.9 2.2-5.3 4.8-8.7z" fill="' + TL + '" stroke="' + T + '" stroke-width="1.8"/>')]
  ];
  var PU = '#7c5cf0', PUL = '#e6defd', BL = '#3b7bf0', BLL = '#dbe6ff', GR = '#1f9d6b', GRL = '#d3f2e4', PK = '#e5508a', PKL = '#fbd9e7';
  var bolt = function (n) { return glyph('<circle cx="16" cy="16" r="12" fill="' + PUL + '"/><path d="M17.5 5 9.5 17.5h6l-1.5 9.5 8.5-13h-6z" fill="' + (n > 1 ? PU : 'none') + '" stroke="' + PU + '" stroke-width="1.8" stroke-linejoin="round"' + (n === 1 ? ' stroke-dasharray="3 2.4"' : '') + '/>' + (n > 2 ? '<path d="M5 9l2.5 1.5M27 9l-2.5 1.5M4.5 22l2.6-.8M27.5 22l-2.6-.8" stroke="' + PU + '" stroke-width="1.8" stroke-linecap="round"/>' : '') + ''); };
  var moon = function (n) { return glyph('<circle cx="16" cy="16" r="12" fill="' + BLL + '"/><path d="M19.5 7.5a9 9 0 1 0 5 15.2A9.5 9.5 0 0 1 19.5 7.5z" fill="' + BL + '"/>' + (n === 1 ? '<path d="M7 7l5 5M12 7l-5 5" stroke="' + BL + '" stroke-width="1.8" stroke-linecap="round"/>' : n === 3 ? '<path d="M8 8.5l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z" fill="#ffd25c"/>' : '') + ''); };
  var skin = function (k) { return glyph('<circle cx="16" cy="16" r="11" fill="' + GRL + '" stroke="' + GR + '" stroke-width="1.8"/>' + (k === 'clear' ? '<path d="M10.5 11.5c1-1.6 2.6-2.5 4.4-2.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>' : k === 'oily' ? '<path d="M12 9.5c1.4 1.9 2.6 3.2 2.6 4.8a2.6 2.6 0 0 1-5.2 0c0-1.6 1.2-2.9 2.6-4.8zM20 15.5c1.2 1.6 2.2 2.7 2.2 4a2.2 2.2 0 0 1-4.4 0c0-1.3 1-2.4 2.2-4z" fill="' + GR + '"/>' : '<path d="M9 13l3 2-2 3 3 2M19 9l1 3 3 1-1 3M18 21l2-1 1 2" fill="none" stroke="' + GR + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>')); };
  var tummy = function (k) { return glyph('<path d="M8 6c-2 6-2 14 3 19 3 2.5 7 2.5 10 0 5-5 5-13 3-19" fill="' + OL + '" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' + (k === 'nausea' ? '<path d="M11 17c1.2-1.2 2.4-1.2 3.6 0s2.4 1.2 3.6 0 2.4-1.2 3.6 0" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' : k === 'const' ? '<path d="M12 16c0-2 2-3 4-2.4s2 3 0 3.6-3 2-1.4 3.4 4 .4 4-1.6" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' : k === 'diarr' ? '<path d="M11 14c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0M11 19c1.6 1.6 3.4 1.6 5 0s3.4-1.6 5 0" fill="none" stroke="' + O + '" stroke-width="1.8" stroke-linecap="round"/>' : '<circle cx="13" cy="16" r="2.4" fill="none" stroke="' + O + '" stroke-width="1.6"/><circle cx="18.5" cy="19.5" r="1.8" fill="none" stroke="' + O + '" stroke-width="1.6"/><circle cx="19" cy="13" r="1.4" fill="none" stroke="' + O + '" stroke-width="1.6"/>')); };
  var stick = function (pos, kind) { return glyph('<rect x="11" y="3.5" width="10" height="25" rx="5" fill="' + (kind === 'ov' ? TL : PKL) + '" stroke="' + (kind === 'ov' ? T : PK) + '" stroke-width="1.8"/><rect x="13.5" y="10" width="5" height="10" rx="1.5" fill="#fff"/><path d="M13.5 13h5' + (pos ? 'M13.5 17h5' : '') + '" stroke="' + (kind === 'ov' ? T : PK) + '" stroke-width="1.8"/>'); };
  var pill = function (k) { return glyph('<rect x="5" y="11" width="22" height="10" rx="5" fill="' + PUL + '" stroke="' + PU + '" stroke-width="1.8" transform="rotate(-35 16 16)"/><path d="M16 9.6 20.4 22" stroke="' + PU + '" stroke-width="1.6" transform="rotate(-35 16 16) translate(0 0)"/>' + (k === 'taken' ? '<circle cx="24" cy="24" r="5.5" fill="' + GR + '"/><path d="M21.6 24l1.7 1.7 3-3.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' : k === 'late' ? '<circle cx="24" cy="24" r="5.5" fill="#f2b632"/><path d="M24 21.4V24l1.8 1.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>' : '<circle cx="24" cy="24" r="5.5" fill="#e5484d"/><path d="M22 22l4 4M26 22l-4 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>')); };
  var food = function (k) { return glyph('<circle cx="16" cy="16" r="12" fill="' + PKL + '"/>' + (k === 'sweet' ? '<circle cx="16" cy="16" r="5" fill="' + PK + '"/><path d="M11 16 6 12.5v7zM21 16l5-3.5v7z" fill="' + PK + '"/>' : k === 'salty' ? '<path d="M12.5 12h7l1 13h-9z" fill="#fff" stroke="' + PK + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 12c0-3 1.5-4.5 3-4.5s3 1.5 3 4.5" fill="' + PK + '"/><circle cx="14.6" cy="9.5" r=".8" fill="#fff"/><circle cx="17.4" cy="9.5" r=".8" fill="#fff"/>' : '<path d="M8.5 14c0-3.6 3.4-6 7.5-6s7.5 2.4 7.5 6c0 1.4-.9 2.2-1.8 2.4V24H10.3v-7.6C9.4 16.2 8.5 15.4 8.5 14z" fill="#f6c987" stroke="' + PK + '" stroke-width="1.8" stroke-linejoin="round"/>')); };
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
    cal: '<svg viewBox="0 0 128 96" aria-hidden="true"><ellipse cx="64" cy="90" rx="44" ry="4" fill="#000" opacity=".05"/><rect x="22" y="14" width="68" height="70" rx="12" fill="#fff" stroke="#f3c6d3" stroke-width="2"/><path d="M22 26a12 12 0 0 1 12-12h44a12 12 0 0 1 12 12v8H22z" fill="#e5446d"/><path d="M38 8v12M74 8v12" stroke="#b72e52" stroke-width="4" stroke-linecap="round"/>' +
      [0, 1, 2, 3, 4].map(function (c) { return [0, 1, 2].map(function (r) { var x = 32 + c * 12, y = 44 + r * 12, k = r * 5 + c; return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="' + (k >= 5 && k <= 8 ? '#e5446d' : k === 12 ? '#7c5cf0' : k === 11 || k === 13 ? '#9be3d8' : '#f1e3e8') + '"/>'; }).join(''); }).join('') +
      '<g class="ui-bob"><path d="M102 22c5.6 7.4 10.4 12.6 10.4 18.6a10.4 10.4 0 0 1-20.8 0c0-6 4.8-11.2 10.4-18.6z" fill="#e5446d"/><path d="M97.5 41c0 2.6 1.6 4.8 4 5.8" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/></g>' +
      '<g transform="translate(12 66)"><circle cx="0" cy="0" r="4" fill="#ffd25c"/><circle cx="0" cy="-7" r="4.4" fill="#f7a8bf"/><circle cx="6.6" cy="-2.2" r="4.4" fill="#f7a8bf"/><circle cx="4.1" cy="5.7" r="4.4" fill="#f7a8bf"/><circle cx="-4.1" cy="5.7" r="4.4" fill="#f7a8bf"/><circle cx="-6.6" cy="-2.2" r="4.4" fill="#f7a8bf"/><circle cx="0" cy="0" r="3.2" fill="#ffd25c"/></g></svg>',
    empty: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" style="fill:var(--per-soft)"/><path d="M32 14c5.4 7 10 12.2 10 18a10 10 0 0 1-20 0c0-5.8 4.6-11 10-18z" fill="#e5446d"/><path d="M27.6 33c0 2.6 1.6 4.8 4 5.8" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".7"/></svg>',
    phase: {
      per: '<svg viewBox="0 0 32 32"><path d="M16 4c4.6 6 8.6 10.4 8.6 15.4a8.6 8.6 0 0 1-17.2 0c0-5 4-9.4 8.6-15.4z" fill="#e5446d"/></svg>',
      fol: '<svg viewBox="0 0 32 32"><path d="M16 27V14" stroke="#1ea995" stroke-width="2.2" stroke-linecap="round"/><path d="M16 17c-6.4.6-9.6-2.6-9.6-8.6 6 0 9.6 2.6 9.6 8.6zM16 14.5c.4-5.4 3.4-8.4 9.6-8.4 0 5.6-3.4 8.6-9.6 8.4z" fill="#1ea995"/></svg>',
      ovu: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="6.5" fill="#7c5cf0"/><circle cx="16" cy="16" r="11" fill="none" stroke="#7c5cf0" stroke-width="1.8" stroke-dasharray="3 3.4"/></svg>',
      lut: '<svg viewBox="0 0 32 32"><path d="M22.5 21.5A9.5 9.5 0 1 1 13 8.2a7.6 7.6 0 0 0 9.5 13.3z" fill="#e9a23b"/></svg>'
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