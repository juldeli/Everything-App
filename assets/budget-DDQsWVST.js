var e=`<!doctype html>
<!-- NAME: Budget
IDEA: Give every pound a job, log spending in a tap, and see what's left.
SHORT: Give every pound a job
PALETTE: #f5f6f8, #3d4fd6, #ffffff, #121826, #21a35a
MODEL: YNAB, Emma, Spending Tracker -->
<html lang="en" data-seed="#3d4fd6" data-mood="light" data-corners="soft" data-density="regular" data-setlook="band" data-kit="1"
  data-pin="bg:#f5f6f8;surface:#ffffff;surface2:#ffffff;ink:#121826;ink2:#5f6675;ink3:#a0a6b3;line:#e4e6eb;fill:#edeff3;fill2:#e0e3e9;accent:#3d4fd6;accent-soft:#e8ebfb;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f5f6f8">
<title>Budget</title>
<script type="application/json" id="ui-features">
[
{
"id": "bills",
"label": "Bills",
"say": "What's due and when, paid in one tap",
"icon": "calendar",
"hide": "[data-tab=bl]"
},
{
"id": "reports",
"label": "Reports",
"say": "Where your money went, month by month",
"icon": "chart",
"hide": "[data-tab=rp]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --money: #1f9d57; --money-soft: #dcf3e5; --under: #d48a12; --under-soft: #fbefd6; --over: #e0434b; --over-soft: #fbe1e2; --lift: 0 1px 2px rgba(18, 24, 38, .04), 0 8px 22px rgba(18, 24, 38, .06); }
:root[data-dark] { --money-soft: color-mix(in srgb, var(--money) 24%, var(--surface)); --under-soft: color-mix(in srgb, var(--under) 24%, var(--surface)); --over-soft: color-mix(in srgb, var(--over) 24%, var(--surface)); --lift: none; }
.bg-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.bg-card { background: var(--surface); border-radius: var(--r-card); box-shadow: var(--lift); }
.bg-pnote { margin: 8px var(--side) 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.bg-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 4px; }
.bg-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-top .acts { display: flex; gap: 8px; flex: none; }
.bg-top .ui-roundbtn { width: 36px; height: 36px; box-shadow: var(--lift); }
.bg-top .ui-roundbtn svg.ui-i { width: 20px; height: 20px; }
.bg-month { display: flex; align-items: center; justify-content: space-between; padding: 0 calc(var(--side) - 8px); }
.bg-month b { font: 700 17px/22px var(--ui-font); }
.bg-h { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 24px var(--side) 10px; }
.bg-h h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.01em; }
.bg-h > span { font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bg-h > button { font: 500 16px/20px var(--ui-font); color: var(--accent); }
.num { font-variant-numeric: tabular-nums; }

/* the month at a glance (Emma's "left of") */
.bg-hero { display: flex; align-items: center; gap: 16px; margin: 10px var(--side) 0; padding: 16px 18px; }
.bg-hero .ui-ring > div { align-content: center; }
.bg-hero .ui-ring b { display: block; font: 800 17px/20px var(--ui-display); font-variant-numeric: tabular-nums; }
.bg-hero .ui-ring small { display: block; font: 500 11px/13px var(--ui-font); color: var(--ink2); }
.bg-hero .t { min-width: 0; }
.bg-hero .t b { display: block; font: 800 30px/34px var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bg-hero .t small { display: block; margin-top: 2px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bg-hero .t span { display: block; margin-top: 6px; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bg-start { margin: 10px var(--side) 0; padding: 22px 18px 18px; text-align: center; }
.bg-start svg.art { width: 140px; height: auto; display: block; margin: 0 auto 10px; }
.bg-start h3 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.02em; }
.bg-start p { margin: 6px auto 0; max-width: 300px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.bg-loose { display: flex; align-items: center; gap: 10px; width: calc(100% - 2 * var(--side)); margin: 10px var(--side) 0; padding: 12px 14px; text-align: left; }
.bg-loose > span:nth-child(2) { flex: 1; font: 600 15px/20px var(--ui-font); }

/* ready to assign */
.bg-rta { display: flex; align-items: center; gap: 12px; margin: 10px var(--side) 0; padding: 14px 14px 14px 18px; border-radius: 18px; background: var(--money); color: #fff; }
.bg-rta.zero { background: var(--fill); color: var(--ink); }
.bg-rta.neg { background: var(--over); }
.bg-rta div { flex: 1; min-width: 0; }
.bg-rta b { display: block; font: 800 28px/32px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.bg-rta small { display: block; margin-top: 2px; font: 600 14px/18px var(--ui-font); opacity: .9; }
.bg-rta .ui-btn { flex: none; height: 38px; padding: 0 16px; background: rgba(255, 255, 255, .22); color: inherit; font-size: 15px; }
.bg-rta.zero .ui-btn { background: var(--surface); color: var(--accent); }

/* groups and categories */
.bg-group { margin: 14px var(--side) 0; overflow: hidden; }
.bg-ghead { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 14px 6px; text-align: left; }
.bg-ghead svg.chev { width: 16px; height: 16px; color: var(--ink3); transition: transform var(--t-row) var(--ease); }
.bg-group.shut .bg-ghead { padding-bottom: 12px; }
.bg-group.shut .bg-ghead svg.chev { transform: rotate(-90deg); }
.bg-ghead b { flex: 1; min-width: 0; font: 700 15px/20px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-ghead span { font: 600 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bg-cat { position: relative; display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 14px; text-align: left; transition: background var(--t-tick) linear; }
.bg-cat + .bg-cat::before { content: ""; position: absolute; top: 0; right: 0; left: 62px; height: .5px; background: var(--line); }
.bg-cat:active { background: var(--fill); transition-duration: 0ms; }
.bg-cat .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.bg-cat .ic svg.ui-i { width: 19px; height: 19px; }
.bg-cat b { display: block; font: 500 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-cat small { display: block; margin-top: 1px; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-cat small.o { color: var(--over); font-weight: 600; } .bg-cat small.u { color: var(--under); font-weight: 600; }
.bg-cat .bar { display: block; height: 4px; margin-top: 6px; border-radius: 2px; background: var(--fill); overflow: hidden; }
.bg-cat .bar i { display: block; height: 100%; border-radius: 2px; background: var(--money); }
.bg-cat .bar i.u { background: var(--under); }
.bg-cat .bar i.o { background: var(--over); }
.pill { display: inline-flex; align-items: center; height: 28px; padding: 0 10px; border-radius: 14px; font: 700 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; background: var(--fill); color: var(--ink2); }
.pill.ok { background: var(--money-soft); color: var(--money); }
.pill.u { background: var(--under-soft); color: var(--under); }
.pill.o { background: var(--over-soft); color: var(--over); }
.bg-addcat { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 14px 14px; font: 500 15px/20px var(--ui-font); color: var(--accent); }
.bg-addcat svg.ui-i { width: 18px; height: 18px; }

/* transactions */
.bg-day { display: flex; align-items: baseline; justify-content: space-between; padding: 20px var(--side) 6px; }
.bg-day h3 { margin: 0; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bg-day span { font: 600 13px/17px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.bg-txl { margin: 0 var(--side); overflow: hidden; }
.bg-tx { position: relative; display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 60px; padding: 8px 14px; background: var(--surface); text-align: left; width: 100%; }
:root[data-dark] .bg-tx { background: var(--surface); }
.bg-sw + .bg-sw .bg-tx::before { content: ""; position: absolute; top: 0; right: 0; left: 64px; height: .5px; background: var(--line); }
.bg-tx .ic { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.bg-tx .ic svg.ui-i { width: 19px; height: 19px; }
.bg-tx .ic.in { background: var(--money-soft); color: var(--money); }
.bg-tx .ic.q { background: var(--under-soft); color: var(--under); }
.bg-tx b { display: block; font: 500 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-tx small { display: block; margin-top: 1px; font: 400 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-tx .amt { font: 600 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.bg-tx .amt.in { color: var(--money); }
.bg-sw { position: relative; }

/* the add sheet: a big number and a grid of categories */
.bg-kind { margin: 2px var(--side) 0; }
.bg-amount { display: flex; align-items: baseline; justify-content: center; gap: 2px; padding: 18px var(--side) 4px; }
.bg-amount span { font: 700 34px/1 var(--ui-display); color: var(--ink2); }
.bg-amount input { width: 4ch; max-width: 9ch; min-width: 0; border: 0; outline: 0; background: none; text-align: center; padding: 0; color: var(--ink); font: 800 56px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.bg-amount input::placeholder { color: var(--ink3); }
.bg-fields { margin: 20px var(--side) 0; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
:root[data-dark] .bg-fields { background: var(--fill); }
.bg-f { position: relative; display: flex; align-items: center; gap: 12px; min-height: 50px; padding: 0 14px; }
.bg-f + .bg-f::before { content: ""; position: absolute; top: 0; left: 14px; right: 0; height: .5px; background: var(--line); }
.bg-f span { flex: none; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.bg-f input { flex: 1; min-width: 0; height: 50px; border: 0; outline: 0; background: none; text-align: right; color: var(--ink); font: 400 16px/21px var(--ui-font); padding: 0; }
.bg-f input::placeholder { color: var(--ink3); }
.bg-catgrid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
.bg-cg { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 10px 2px 8px; border-radius: 14px; background: var(--surface); box-shadow: var(--lift); font: 500 12px/15px var(--ui-font); color: var(--ink2); text-align: center; transition: background var(--t-tick) linear, color var(--t-tick) linear, transform var(--t-tick) var(--ease); }
:root[data-dark] .bg-cg { background: var(--fill); }
.bg-cg span.ic { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.bg-cg span.ic svg.ui-i { width: 18px; height: 18px; }
.bg-cg.on { background: var(--accent); color: var(--accent-ink); }
.bg-cg.on span.ic { background: rgba(255, 255, 255, .22); color: var(--accent-ink); }
.bg-cg:active { transform: scale(.95); transition-duration: 60ms; }
.bg-cg .nm { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 30px; }
.bg-cg em.o { color: var(--over); }
.bg-cg em { font-style: normal; font: 600 11px/14px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.bg-cg.on em { color: rgba(255, 255, 255, .8); }
.bg-save { padding: 18px var(--side) 6px; }
.bg-save .ui-btn { width: 100%; height: 50px; font-size: 17px; }

/* a category */
.bg-chero { padding: 6px var(--side) 0; text-align: center; }
.bg-chero small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.bg-chero b { display: block; margin-top: 2px; font: 800 40px/46px var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bg-chero b.ok { color: var(--money); } .bg-chero b.o { color: var(--over); }
.bg-cfig { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 16px var(--side) 0; text-align: center; }
.bg-cfig div { padding: 10px 4px; border-radius: 14px; background: var(--fill); }
.bg-cfig small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.bg-cfig b { display: block; margin-top: 2px; font: 700 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.bg-assign { display: flex; align-items: center; gap: 10px; margin: 16px var(--side) 0; padding: 10px 14px; border-radius: 14px; background: var(--surface); box-shadow: var(--lift); }
:root[data-dark] .bg-assign { background: var(--fill); }
.bg-assign span { flex: 1; font: 600 15px/20px var(--ui-font); }
.bg-assign input { width: 120px; border: 0; outline: 0; background: transparent; text-align: right; color: var(--ink); font: 700 22px/28px var(--ui-font); font-variant-numeric: tabular-nums; }
.bg-quick { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px var(--side) 0; }
.bg-rec { display: flex; gap: 8px; overflow-x: auto; padding: 8px var(--side) 2px; scrollbar-width: none; }
.bg-rec::-webkit-scrollbar { display: none; }
.bg-rec .ui-chip { flex: none; }
.bg-target { margin: 16px var(--side) 0; padding: 12px 14px; border-radius: 14px; background: var(--fill); }
.bg-target b { display: block; font: 600 15px/20px var(--ui-font); }
.bg-target small { display: block; margin-top: 2px; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.bg-target .bar { height: 8px; margin-top: 10px; border-radius: 4px; background: var(--fill2); overflow: hidden; }
.bg-target .bar i { display: block; height: 100%; background: var(--money); border-radius: 4px; }

/* spending */
.bg-figs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 14px var(--side) 0; }
.bg-fig small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.bg-fig b { display: block; font: 700 20px/26px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.bg-fig b.ok { color: var(--money); } .bg-fig b.o { color: var(--over); }
.bg-donut { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 16px; align-items: center; margin: 0 var(--side); padding: 16px; }
.bg-donut .d { position: relative; width: 132px; height: 132px; }
.bg-donut .d svg { width: 132px; height: 132px; transform: rotate(-90deg); }
.bg-donut .d div { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
.bg-donut .d div b { font: 800 18px/22px var(--ui-display); font-variant-numeric: tabular-nums; }
.bg-donut .d div small { font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.bg-leg { display: grid; gap: 8px; min-width: 0; }
.bg-leg div { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 8px; align-items: center; font: 500 13px/18px var(--ui-font); }
.bg-leg i { width: 10px; height: 10px; border-radius: 3px; }
.bg-leg span:nth-child(2) { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-leg span:last-child { color: var(--ink2); font-variant-numeric: tabular-nums; }
.bg-chart { margin: 0 var(--side); padding: 16px 12px 10px; }
.bg-tops { margin: 0 var(--side); padding: 6px 0; }
.bg-topr { display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 8px 14px; }
.bg-topr .ic { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); }
.bg-topr .ic svg.ui-i { width: 17px; height: 17px; }
.bg-topr b { display: block; font: 600 15px/20px var(--ui-font); }
.bg-topr .bar { display: block; height: 5px; margin-top: 5px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.bg-topr .bar i { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.bg-topr em { font-style: normal; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.bg-topr small { display: block; text-align: right; font: 500 12px/16px var(--ui-font); color: var(--ink3); }

/* bills */
.bg-billsum { margin: 10px var(--side) 0; padding: 16px 18px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.bg-billsum small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.bg-billsum b { display: block; font: 800 28px/32px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.bg-bill { position: relative; display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; min-height: 64px; padding: 8px 14px; width: 100%; text-align: left; }
.bg-bill + .bg-bill::before { content: ""; position: absolute; top: 0; right: 0; left: 66px; height: .5px; background: var(--line); }
.bg-bill .lg { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; font: 800 17px/1 var(--ui-display); color: #fff; }
.bg-bill b { display: block; font: 500 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bg-bill small { display: block; margin-top: 1px; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.bg-bill small.due { color: var(--under); font-weight: 600; }
.bg-bill .r { text-align: right; }
.bg-bill .r span { display: block; font: 600 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.bg-bill .r em { font-style: normal; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.bg-paid { display: block; margin: 4px 0 0 auto; height: 26px; padding: 0 12px; border-radius: 13px; background: var(--accent); color: var(--accent-ink); font: 600 13px/1 var(--ui-font); }

.bg-empty { text-align: center; padding: 26px 30px 0; }
.bg-empty svg.art { width: 140px; height: auto; display: block; margin: 0 auto 12px; }
.bg-empty h3 { margin: 0; font: 700 20px/25px var(--ui-display); }
.bg-empty p { margin: 6px auto 0; max-width: 300px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.bg-empty .ui-btn { margin-top: 16px; }
.bg-sbody { padding: 4px var(--side) 0; }
.bg-sbody label.lb { display: block; margin-top: 16px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.bg-sbody .ui-input { margin-top: 6px; }
@media (min-width: 640px) { .bg-catgrid { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Plan -->
  <section class="ui-screen has-tabbar" id="pl">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title" data-appname>Budget</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bg-in">
        <div class="bg-top"><h1 class="ui-largetitle"><span data-appname>Budget</span></h1><div class="acts"><button class="ui-roundbtn" type="button" id="open-set" aria-label="Settings"></button></div></div>
        <div class="bg-month"><button class="ui-iconbtn bare" type="button" id="m-prev" aria-label="Month before"></button><b id="m-label"></b><button class="ui-iconbtn bare" type="button" id="m-next" aria-label="Month after"></button></div>
        <div id="rta"></div>
        <div id="groups"></div>
      </div>
    </div>
    <button class="ui-fab" type="button" data-add aria-label="Add a transaction"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="pl"><span data-ti="wallet"></span>Plan</button>
      <button class="ui-tab" type="button" data-tab="tx"><span data-ti="receipt"></span>Spending</button>
      <button class="ui-tab" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab" type="button" data-tab="bl"><span data-ti="calendar"></span>Bills</button>
    </nav>
  </section>

  <!-- Transactions -->
  <section class="ui-screen has-tabbar" id="tx" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Spending</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bg-in">
        <div class="bg-top"><h1 class="ui-largetitle">Spending</h1><div class="acts"><button class="ui-roundbtn" type="button" id="tx-in" aria-label="Bring in a bank statement" hidden></button></div></div>
        <label class="ui-search"><span data-i="search"></span><input type="search" id="tx-q" placeholder="Search payees and notes" autocomplete="off" enterkeyhint="search"></label>
        <div id="tx-list"></div>
      </div>
    </div>
    <button class="ui-fab" type="button" data-add aria-label="Add a transaction"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="pl"><span data-ti="wallet"></span>Plan</button>
      <button class="ui-tab on" type="button" data-tab="tx"><span data-ti="receipt"></span>Spending</button>
      <button class="ui-tab" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab" type="button" data-tab="bl"><span data-ti="calendar"></span>Bills</button>
    </nav>
  </section>

  <!-- Reports -->
  <section class="ui-screen has-tabbar" id="rp" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Reports</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bg-in">
        <div class="bg-top"><h1 class="ui-largetitle">Reports</h1></div>
        <div class="bg-month"><button class="ui-iconbtn bare" type="button" id="r-prev" aria-label="Month before"></button><b id="r-label"></b><button class="ui-iconbtn bare" type="button" id="r-next" aria-label="Month after"></button></div>
        <div class="bg-figs" id="r-figs"></div>
        <div class="bg-h"><h2>Where it went</h2></div>
        <div class="bg-card bg-donut" id="r-donut"></div>
        <div class="bg-h"><h2>Each day</h2><span id="r-avg"></span></div>
        <div class="bg-card bg-chart"><div id="r-days"></div></div>
        <div class="bg-h"><h2>Six months</h2></div>
        <div class="bg-card bg-chart"><div id="r-months"></div></div>
        <div class="bg-h"><h2>Biggest spends</h2></div>
        <div class="bg-card bg-tops" id="r-payees"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="pl"><span data-ti="wallet"></span>Plan</button>
      <button class="ui-tab" type="button" data-tab="tx"><span data-ti="receipt"></span>Spending</button>
      <button class="ui-tab on" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab" type="button" data-tab="bl"><span data-ti="calendar"></span>Bills</button>
    </nav>
  </section>

  <!-- Bills -->
  <section class="ui-screen has-tabbar" id="bl" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Bills</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bg-in">
        <div class="bg-top"><h1 class="ui-largetitle">Bills</h1><div class="acts"><button class="ui-roundbtn" type="button" id="bill-add" aria-label="Add a bill"></button></div></div>
        <div id="bills"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="pl"><span data-ti="wallet"></span>Plan</button>
      <button class="ui-tab" type="button" data-tab="tx"><span data-ti="receipt"></span>Spending</button>
      <button class="ui-tab" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab on" type="button" data-tab="bl"><span data-ti="calendar"></span>Bills</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Nothing is connected to your bank" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bg-in">
        <div style="padding:2px var(--side) 0"><h1 style="margin:0;font:800 28px/34px var(--ui-display);letter-spacing:-0.02em">Settings</h1></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Money</h3></div><div class="ui-list" id="s-money"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your budget</h3></div><div class="ui-list" id="s-data"></div><p class="ui-section-foot ui-footnote">Everything stays on this phone. Nothing is connected to your bank: you add spending yourself, or bring in a statement.</p></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

</div>

<div class="ui-sheet full" id="sh-add" hidden role="dialog" aria-labelledby="ad-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-add">Cancel</button><h2 id="ad-t">Add</h2><button class="ui-navbtn" type="button" id="ad-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body" id="ad-body"></div>
</div>

<div class="ui-sheet full" id="sh-cat" hidden role="dialog" aria-labelledby="ct-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="ct-t"></h2><button class="ui-navbtn" type="button" data-close="sh-cat">Done</button></div>
  <div class="ui-sheet-body" id="ct-body"></div>
</div>

<div class="ui-sheet" id="sh-bill" hidden role="dialog" aria-labelledby="bi-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-bill">Cancel</button><h2 id="bi-t">New bill</h2><button class="ui-navbtn" type="button" id="bi-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="bg-sbody" id="bi-body"></div></div>
</div>

<div class="ui-sheet" id="sh-name" hidden role="dialog" aria-labelledby="nm-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-name">Cancel</button><h2 id="nm-t">New category</h2><button class="ui-navbtn" type="button" id="nm-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="bg-sbody" id="nm-body"></div></div>
</div>

<div class="ui-sheet" id="sh-menu" hidden role="dialog" aria-labelledby="mn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mn-t"></h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-list" id="mn-list"></div></div>
</div>

<div class="ui-sheet" id="sh-ask" hidden role="dialog" aria-labelledby="ak-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body">
    <div style="padding:6px var(--side) 0;text-align:center"><h3 id="ak-t" style="margin:6px 0 0;font:700 20px/25px var(--ui-display)"></h3><p id="ak-p" style="margin:8px auto 0;max-width:320px;font:400 15px/21px var(--ui-font);color:var(--ink2)"></p></div>
    <div style="display:grid;gap:10px;padding:22px var(--side) 6px"><button class="ui-btn block" type="button" id="ak-ok" style="height:50px"></button><button class="ui-btn gray block" type="button" id="ak-no" style="height:50px">Cancel</button></div>
  </div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy your spending">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2>Your spending</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'budget:v1', DAY = 864e5;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var mOf = function (d) { return String(d).slice(0, 7); };
  var mAdd = function (m, n) { var d = parse(m + '-01'); d.setMonth(d.getMonth() + n); return ymd(d).slice(0, 7); };
  var mName = function (m, long) { return parse(m + '-01').toLocaleDateString('en-GB', long === false ? { month: 'short' } : { month: 'long', year: 'numeric' }); };
  var num = function (v) { if (v == null || v === '') return null; var s = String(v).replace(/[£$€,\\s]/g, '').replace(/^\\((.*)\\)$/, '-$1').replace('−', '-'); var n = parseFloat(s); return isFinite(n) ? n : null; };
  var r2 = function (n) { return Math.round(n * 100) / 100; };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.groups);
  if (fresh) S = {};
  var C = function (name, ic) { return { id: uid(), name: name, ic: ic }; };
  if (!Array.isArray(S.groups)) S.groups = [
    { id: uid(), name: 'Bills', cats: [C('Rent or mortgage', 'home'), C('Council tax', 'receipt'), C('Energy', 'bolt'), C('Phone and internet', 'phone'), C('Subscriptions', 'tv')] },
    { id: uid(), name: 'Everyday', cats: [C('Groceries', 'cart'), C('Eating out', 'fork'), C('Transport', 'car'), C('Personal care', 'drop'), C('Clothes', 'shirt')] },
    { id: uid(), name: 'Fun', cats: [C('Going out', 'glass'), C('Hobbies', 'game'), C('Gifts', 'gift')] },
    { id: uid(), name: 'Saving', cats: [C('Rainy day fund', 'umbrella'), C('Holiday', 'luggage')] }
  ];
  S.assign = S.assign && typeof S.assign === 'object' ? S.assign : {};
  S.tx = Array.isArray(S.tx) ? S.tx.filter(function (t) { return t && t.d && isFinite(t.amt); }) : [];
  S.bills = Array.isArray(S.bills) ? S.bills : [];
  S.set = Object.assign({ cur: '£' }, S.set || {});
  S.fold = S.fold && typeof S.fold === 'object' ? S.fold : {};
  var save = function () { UI.store.set(KEY, S); };
  var cats = function () { var out = []; S.groups.forEach(function (g) { g.cats.forEach(function (c) { out.push(c); }); }); return out; };
  var catOf = function (id) { return cats().filter(function (c) { return c.id === id; })[0] || null; };
  // savings: a group called Saving or Savings, or a category saving towards a total
  var saving = function (c) { var g = groupOf(c.id); return !!(g && /^sav/i.test(g.name)) || !!(c.target && c.target.kind === 'by'); };
  var groupOf = function (id) { return S.groups.filter(function (g) { return g.cats.some(function (c) { return c.id === id; }); })[0] || null; };

  /* ---------- money in words ---------- */
  var money = function (n, o) {
    o = o || {}; var neg = n < -0.004, a = Math.abs(r2(n)), d = o.whole ? (a >= 1000 || a % 1 === 0 ? 0 : 2) : 2;
    return (neg ? '\\u2212' : o.plus && n > 0 ? '+' : '') + S.set.cur + a.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  // a big amount box is as wide as what is in it, so the currency sign sits right beside the number
  var fitAmt = function (inp) { var v = String(inp.value || inp.placeholder || '0'), w = 0; for (var i = 0; i < v.length; i++) w += /[0-9]/.test(v[i]) ? 1 : /[.,]/.test(v[i]) ? 0.42 : 0.9; inp.style.width = Math.max(1.2, Math.min(9, w + 0.2)) + 'ch'; };
  var monthLong = function (m) { return parse(m + '-01').toLocaleDateString('en-GB', { month: 'long' }); };
  var unit = function () { return { '£': 'pound', '$': 'dollar', '€': 'euro' }[S.set.cur] || 'pound'; };

  /* ---------- the plan, YNAB's way: every pound you have gets a job; what's left over rolls into next month ---------- */
  var assigned = function (m, id) { return (S.assign[m] && +S.assign[m][id]) || 0; };
  function spentIn(m, id) { var s = 0; S.tx.forEach(function (t) { if (t.cat === id && mOf(t.d) === m) s += t.amt; }); return -s; }
  function available(m, id) {
    var a = 0;
    Object.keys(S.assign).forEach(function (mm) { if (mm <= m) a += +(S.assign[mm][id] || 0); });
    S.tx.forEach(function (t) { if (t.cat === id && mOf(t.d) <= m) a += t.amt; });
    return r2(a);
  }
  function income(m) { var s = 0; S.tx.forEach(function (t) { if (t.cat === 'income' && (!m || mOf(t.d) <= m)) s += t.amt; }); return s; }
  // ready to assign: all the money that's come in, less all that's been given a job, up to this month
  function ready(m) {
    var a = 0; Object.keys(S.assign).forEach(function (mm) { if (mm <= m) Object.keys(S.assign[mm]).forEach(function (id) { a += +S.assign[mm][id] || 0; }); });
    // spending with no category still comes out of what you have
    var loose = 0; S.tx.forEach(function (t) { if (!t.cat && mOf(t.d) <= m) loose += t.amt; });
    return r2(income(m) - a + loose);
  }
  // what a target asks for this month
  function needed(c, m) {
    var t = c.target, need = 0;
    if (t && t.amt > 0) {
      if (t.kind === 'month') need = t.amt;
      else { var left = Math.max(0, t.amt - available(mAdd(m, -1), c.id)), months = Math.max(1, monthsBetween(m, t.by || m) + 1); need = r2(left / months); }
    }
    return r2(Math.max(need, billsIn(m, c.id)));
  }
  function monthsBetween(a, b) { var A = parse(a + '-01'), B = parse(b + '-01'); return (B.getFullYear() - A.getFullYear()) * 12 + B.getMonth() - A.getMonth(); }
  function state(c, m) {
    var av = available(m, c.id), need = needed(c, m), as = assigned(m, c.id);
    if (av < 0) return 'o';
    if (need > 0 && as + 0.001 < need) return 'u';
    return av > 0 ? 'ok' : '';
  }

  /* ---------- drawings (our own) ---------- */
  var ART = {
    jar: '<svg class="art" viewBox="0 0 140 110" aria-hidden="true"><rect x="42" y="14" width="56" height="12" rx="5" style="fill:var(--fill2)"/><path d="M46 26h48c6 0 10 6 10 12v52c0 8-6 14-14 14H50c-8 0-14-6-14-14V38c0-6 4-12 10-12z" style="fill:var(--surface);stroke:var(--fill2)" stroke-width="3"/><g style="fill:var(--money)"><ellipse cx="70" cy="92" rx="24" ry="5"/><rect x="46" y="80" width="48" height="12"/><ellipse cx="70" cy="80" rx="24" ry="5" opacity=".7"/><ellipse cx="70" cy="74" rx="20" ry="4.5"/><rect x="50" y="64" width="40" height="10"/><ellipse cx="70" cy="64" rx="20" ry="4.5" opacity=".7"/></g><g class="ui-bob"><circle cx="104" cy="34" r="14" style="fill:var(--under)"/><path d="M106 28.5a3.5 3.5 0 0 0-6.2 2.2V39M97.5 34h5.5M97.5 39h9" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g></svg>'
  };
  var colourOf = function (s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return ['#3d4fd6', '#d6453d', '#1f9d57', '#d48a12', '#8b5cf6', '#0f9fb5', '#db2777', '#4b5563'][h % 8]; };

  /* ---------- the Plan ---------- */
  var V = { m: mOf(today()) };
  function renderPlan() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Budget'; });
    var m = V.m, rta = ready(m), now = mOf(today());
    $('#m-label').textContent = mName(m);
    var nx = $('#m-next'); nx.disabled = m >= mAdd(now, 1); nx.style.opacity = nx.disabled ? '.3' : '';
    var hasIn = S.tx.some(function (t) { return t.cat === 'income'; }), top = '', left = 0, spent = 0;
    cats().forEach(function (c) { if (saving(c)) return; left += available(m, c.id); spent += Math.max(0, spentIn(m, c.id)); });
    left = r2(left); spent = r2(spent);
    if (!hasIn && !Object.keys(S.assign).length) {
      top = '<div class="bg-card bg-start">' + ART.jar + '<h3>Start with what you have</h3><p>Add up the money in your accounts right now. Then give every ' + unit() + ' of it a job below.</p>' +
        '<div class="bg-amount" style="padding-top:12px"><span>' + esc(S.set.cur) + '</span><input id="start-in" inputmode="decimal" enterkeyhint="done" placeholder="0" aria-label="Money you have now"></div>' +
        '<button class="ui-btn" type="button" id="start-go" style="height:48px;padding:0 26px;margin-top:6px">Start my budget</button>' + (canImport() ? '<div><button class="ui-btn plain" type="button" data-import style="margin-top:4px">Or bring in a bank statement</button></div>' : '') + '</div>';
    } else {
      var of = r2(left + spent);
      if (of > 0.005) top += '<div class="bg-card bg-hero"><div class="ui-ring" id="hero-ring"><div><b>' + Math.round(Math.min(1, Math.max(0, spent / of)) * 100) + '%</b><small>spent</small></div></div><div class="t"><b' + (left < 0 ? ' style="color:var(--over)"' : '') + '>' + money(left) + '</b><small>' + (left < 0 ? 'over' : 'left to spend') + ' in ' + esc(parse(m + '-01').toLocaleDateString('en-GB', { month: 'long' })) + '</small><span>' + money(spent) + ' spent of ' + money(of) + '</span></div></div>';
      var zero = Math.abs(rta) < 0.005;
      top += '<div class="bg-rta' + (zero ? ' zero' : rta < 0 ? ' neg' : '') + '"><div><b>' + money(Math.abs(rta)) + '</b><small>' + (zero ? 'Every ' + unit() + ' has a job' : rta > 0 ? 'Ready to assign' : 'More given out than you have') + '</small></div>' +
        (rta > 0.005 ? '<button class="ui-btn" type="button" id="auto">Assign</button>' : '<button class="ui-btn" type="button" data-add-in>Add money</button>') + '</div>';
      var loose = S.tx.filter(function (t) { return !t.cat; }).length;
      if (loose) top += '<button class="bg-card bg-loose" type="button" id="loose"><span class="pill u">' + loose + '</span><span>' + (loose === 1 ? 'A payment needs a category' : 'Payments need a category') + '</span>' + icon('forward', 'ui-chev') + '</button>';
    }
    $('#rta').innerHTML = top;
    var hr = $('#hero-ring'); if (hr) UI.ring(hr, (left + spent) > 0 ? Math.max(0, spent) / (left + spent) : 0, 86, 9, left < 0 ? 'var(--over)' : null);
    var si = $('#start-in'); if (si) { fitAmt(si); si.addEventListener('input', function () { fitAmt(si); }); }
    var sg = $('#start-go'); if (sg) sg.onclick = function () { var v = num($('#start-in').value); if (!(v > 0)) { UI.need('#start-in'); return; } S.tx.push({ id: uid(), at: Date.now(), d: today(), amt: r2(v), cat: 'income', payee: 'Starting balance', note: '', start: 1 }); save(); renderAll(); UI.toast('Now give it jobs: tap a category'); };
    var a = $('#auto'); if (a) a.onclick = autoAssign;
    $$('#rta [data-add-in]').forEach(function (b) { b.onclick = function () { openAdd(null, 'in'); }; });
    $$('#rta [data-import]').forEach(function (b) { b.onclick = importStatement; });
    var lo = $('#loose'); if (lo) lo.onclick = function () { TV.q = ''; $('#tx-q').value = ''; TV.loose = true; renderTx(); UI.show('tx'); };
    $('#groups').innerHTML = S.groups.map(function (g) {
      var gv = 0; g.cats.forEach(function (c) { gv += available(m, c.id); });
      var shut = !!S.fold[g.id];
      return '<div class="bg-card bg-group' + (shut ? ' shut' : '') + '"><button type="button" class="bg-ghead" data-g="' + g.id + '" aria-expanded="' + (!shut) + '">' + icon('down', 'chev') + '<b>' + esc(g.name) + '</b><span>' + money(gv, { whole: true }) + '</span></button>' + (shut ? '' :
        g.cats.map(function (c) {
          var as = assigned(m, c.id), sp = spentIn(m, c.id), av = available(m, c.id), st = state(c, m), need = needed(c, m), have = r2(av + sp);
          var frac = have > 0 ? Math.min(1, Math.max(0, sp) / have) : sp > 0 ? 1 : 0, sub = '', cls = '';
          if (av < -0.004) { sub = 'Overspent by ' + money(-av); cls = 'o'; }
          else if (st === 'u') { sub = money(r2(need - as)) + ' more needed'; cls = 'u'; }
          else if (sp > 0 && av < 0.005) sub = 'All spent';
          else if (sp > 0) sub = 'Spent ' + money(sp) + ' of ' + money(have);
          else if (need > 0 && as + 0.005 >= need) sub = 'Funded';
          else if (as > 0) sub = money(as) + ' assigned';
          return '<button type="button" class="bg-cat" data-cat="' + c.id + '"><span class="ic">' + icon(c.ic || 'list') + '</span><span style="min-width:0"><b>' + esc(c.name) + '</b>' + (sub ? '<small class="' + cls + '">' + esc(sub) + '</small>' : '') +
            (have > 0 || sp > 0 ? '<span class="bar"><i class="' + (st === 'o' ? 'o' : st === 'u' ? 'u' : '') + '" style="width:' + Math.round(frac * 100) + '%"></i></span>' : '') + '</span><span class="pill ' + st + '">' + money(av) + '</span></button>';
        }).join('') + '<button type="button" class="bg-addcat" data-newcat="' + g.id + '">' + icon('add') + 'Add a category</button>') + '</div>';
    }).join('') + '<div style="padding:14px var(--side) 0"><button class="ui-btn gray block" type="button" id="new-group">' + icon('add', 'sm') + ' New group</button></div>';
    $$('#groups [data-g]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-g'); if (S.fold[id]) delete S.fold[id]; else S.fold[id] = true; save(); renderPlan(); }; });
    $$('#groups [data-cat]').forEach(function (b) { b.onclick = function () { openCat(b.getAttribute('data-cat')); }; });
    $$('#groups [data-newcat]').forEach(function (b) { b.onclick = function () { nameSheet({ t: 'New category', group: b.getAttribute('data-newcat') }); }; });
    $('#new-group').onclick = function () { nameSheet({ t: 'New group', newGroup: true }); };
  }
  // fill what targets ask for first, then whatever is left stays ready to assign
  function autoAssign() {
    var m = V.m, rta = ready(m), list = [];
    cats().forEach(function (c) { var need = r2(needed(c, m) - assigned(m, c.id)); if (need > 0) list.push([c, need]); });
    if (!list.length) { menu('Give it a job', cats().slice(0, 12).map(function (c) { return { i: c.ic || 'list', t: c.name, on: function () { openCat(c.id); }, later: true }; })); return; }
    var done = 0, total = 0;
    list.forEach(function (p) { if (rta <= 0.005) return; var g = Math.min(p[1], rta); S.assign[m] = S.assign[m] || {}; S.assign[m][p[0].id] = r2(assigned(m, p[0].id) + g); rta = r2(rta - g); done++; total += g; });
    save(); renderAll(); UI.toast(money(total) + ' assigned to ' + plural(done, 'target'));
  }
  $('#m-prev').onclick = function () { V.m = mAdd(V.m, -1); renderPlan(); };
  $('#m-next').onclick = function () { V.m = mAdd(V.m, 1); renderPlan(); };

  /* ---------- a small menu, a yes-or-no, a name ---------- */
  function menu(title, items) {
    $('#mn-t').textContent = title || '';
    $('#mn-list').innerHTML = items.map(function (it, i) { return '<button type="button" class="ui-row' + (it.danger ? ' danger' : '') + '" data-mi="' + i + '"><span class="ui-row-icon"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(it.i) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(it.t) + '</span>' + (it.sub ? '<span class="ui-row-sub">' + esc(it.sub) + '</span>' : '') + '</span></button>'; }).join('');
    $$('#mn-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, it.later ? 260 : 0); }; });
    UI.sheet('sh-menu');
  }
  function ask(o) {
    $('#ak-t').textContent = o.t; $('#ak-p').textContent = o.p || '';
    var ok = $('#ak-ok'); ok.textContent = o.ok; ok.className = 'ui-btn block' + (o.danger ? ' danger' : ''); ok.style.height = '50px';
    ok.onclick = function () { UI.close('sh-ask'); if (o.onOk) setTimeout(o.onOk, 240); };
    $('#ak-no').onclick = function () { UI.close('sh-ask'); };
    UI.sheet('sh-ask');
  }
  var ICONS = ['home', 'receipt', 'bolt', 'phone', 'tv', 'cart', 'fork', 'car', 'drop', 'shirt', 'glass', 'game', 'gift', 'umbrella', 'luggage', 'target', 'heart', 'book', 'dumbbell', 'people', 'cup', 'music', 'leaf', 'briefcase', 'wallet', 'pill', 'star', 'list'];
  var NM = null;
  function nameSheet(o) {
    NM = o; var c = o.cat || null;
    $('#nm-t').textContent = o.t;
    $('#nm-body').innerHTML = '<input class="ui-input" id="nm-in" maxlength="32" placeholder="' + (o.newGroup ? 'Like Kids, or Car' : 'Like Petrol, or Netflix') + '" value="' + esc(c ? c.name : o.group && o.rename ? (S.groups.filter(function (g) { return g.id === o.group; })[0] || {}).name || '' : '') + '" autocomplete="off" style="height:50px;font:600 18px/24px var(--ui-font)">' +
      (o.newGroup || o.rename ? '' : '<label class="lb">Icon</label><div class="ui-chips" style="margin-top:8px" id="nm-ic">' + ICONS.map(function (k, i) { return '<button type="button" class="ui-chip' + ((c ? c.ic : 'list') === k ? ' on' : '') + '" data-ic="' + k + '" aria-label="' + k + '" style="width:44px;padding:0;justify-content:center">' + icon(k, 'sm') + '</button>'; }).join('') + '</div>') + '<div style="height:16px"></div>';
    NM.ic = c ? c.ic : 'list';
    $$('#nm-body [data-ic]').forEach(function (b) { b.onclick = function () { NM.ic = b.getAttribute('data-ic'); $$('#nm-body [data-ic]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    UI.sheet('sh-name'); setTimeout(function () { $('#nm-in').focus(); }, 380);
  }
  $('#nm-save').onclick = function () {
    var v = ($('#nm-in').value || '').trim().slice(0, 32); if (!v) { UI.need('#nm-in', 'Give it a name'); return; }
    if (NM.newGroup) S.groups.push({ id: uid(), name: v, cats: [] });
    else if (NM.rename) { var g = S.groups.filter(function (x) { return x.id === NM.group; })[0]; if (g) g.name = v; }
    else if (NM.cat) { NM.cat.name = v; NM.cat.ic = NM.ic; }
    else { var gg = S.groups.filter(function (x) { return x.id === NM.group; })[0]; if (gg) gg.cats.push({ id: uid(), name: v, ic: NM.ic }); }
    save(); UI.close('sh-name'); renderAll(); if (NM.cat && $('#sh-cat').classList.contains('is-open')) openCat(NM.cat.id);
  };

  /* ---------- a payment row (spending list, a category) ---------- */
  var txOf = function (id) { return S.tx.filter(function (t) { return t.id === id; })[0] || null; };
  var byNew = function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : (b.at || 0) - (a.at || 0); };
  var dayName = function (d) {
    var n = Math.round((parse(today()) - parse(d)) / DAY);
    if (n === 0) return 'Today'; if (n === 1) return 'Yesterday';
    return parse(d).toLocaleDateString('en-GB', n > 0 && n < 7 ? { weekday: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' });
  };
  function txRow(t) {
    var c = t.cat && t.cat !== 'income' ? catOf(t.cat) : null, inc = t.amt > 0;
    var ic = t.cat === 'income' ? '<span class="ic in">' + icon('import') + '</span>' : !c ? '<span class="ic q">' + icon('receipt') + '</span>' : '<span class="ic">' + icon(c.ic || 'list') + '</span>';
    var name = t.payee || (c ? c.name : t.cat === 'income' ? 'Money in' : 'Spending');
    var sub = (t.cat === 'income' ? 'Ready to assign' : c ? c.name : 'Needs a category') + (t.note ? ', ' + t.note : '');
    return '<div class="ui-swipe bg-sw" data-tx="' + t.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row bg-tx" role="button" tabindex="0">' + ic +
      '<span style="min-width:0"><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></span><span class="amt' + (inc ? ' in' : '') + '">' + (inc ? '+' : '') + money(Math.abs(t.amt)) + '</span></div></div>';
  }
  function wireTx(scope) {
    $$(scope + ' [data-tx]').forEach(function (w) {
      var id = w.getAttribute('data-tx');
      UI.swipeRow(w, function () { delTx(id); });
      var row = w.querySelector('.bg-tx');
      row.onclick = function () { var t = txOf(id); if (t) openAdd(t); };
      row.onkeydown = function (e) { if (e.key === 'Enter') row.click(); };
    });
  }
  function delTx(id) {
    var i = -1; S.tx.forEach(function (t, k) { if (t.id === id) i = k; }); if (i < 0) return;
    var gone = S.tx.splice(i, 1)[0]; save(); renderAll();
    UI.toast('Deleted', { undo: function () { S.tx.push(gone); save(); renderAll(); } });
  }

  /* ---------- a category: what it has, give it money, move money, a target (YNAB's category screen) ---------- */
  var CV = { id: null, editT: null, move: null };
  function openCat(id) {
    if (!catOf(id)) return;
    CV.id = id; CV.editT = null; CV.move = null; renderCat();
    if (!$('#sh-cat').classList.contains('is-open')) UI.sheet('sh-cat', { onClose: function () { CV.id = null; } });
  }
  function putAssign(m, id, v) { v = r2(v || 0); S.assign[m] = S.assign[m] || {}; if (v) S.assign[m][id] = v; else delete S.assign[m][id]; if (!Object.keys(S.assign[m]).length) delete S.assign[m]; }
  function rowB(ic, t, id, danger, sub) { return '<button type="button" class="ui-row' + (danger ? ' danger' : '') + '" id="' + id + '"><span class="ui-row-icon"' + (danger ? ' style="color:var(--bad)"' : '') + '>' + icon(ic) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (danger ? ' style="color:var(--bad)"' : '') + '>' + esc(t) + '</span>' + (sub ? '<span class="ui-row-sub">' + esc(sub) + '</span>' : '') + '</span>' + (danger ? '' : icon('forward', 'ui-chev')) + '</button>'; }
  function renderCat() {
    var c = catOf(CV.id); if (!c) { UI.close('sh-cat'); return; }
    var m = V.m, prev = available(mAdd(m, -1), c.id), as = assigned(m, c.id), sp = spentIn(m, c.id), av = available(m, c.id), need = needed(c, m);
    var lastM = spentIn(mAdd(m, -1), c.id), avg = r2((lastM + spentIn(mAdd(m, -2), c.id) + spentIn(mAdd(m, -3), c.id)) / 3);
    var quick = [];
    if (av < 0) quick.push({ t: 'Cover the ' + money(-av), v: r2(as - av) });
    if (need > 0 && Math.abs(need - as) > 0.005) quick.push({ t: 'What it needs, ' + money(need), v: need });
    if (lastM > 0 && Math.abs(lastM - as) > 0.005) quick.push({ t: 'Spent last month, ' + money(lastM), v: lastM });
    if (avg > 0 && Math.abs(avg - lastM) > 0.5 && Math.abs(avg - as) > 0.005) quick.push({ t: 'Average spent, ' + money(avg), v: avg });
    if (as) quick.push({ t: 'Clear', v: 0 });
    $('#ct-t').textContent = c.name;
    var lines = S.tx.filter(function (t) { return t.cat === c.id && mOf(t.d) === m; }).sort(byNew);
    $('#ct-body').innerHTML =
      '<div class="bg-chero"><small>' + (av < 0 ? 'Overspent' : 'Available') + '</small><b class="' + (av < 0 ? 'o' : av > 0 ? 'ok' : '') + '">' + money(av) + '</b></div>' +
      '<div class="bg-cfig"><div><small>From last month</small><b>' + money(prev) + '</b></div><div><small>Assigned</small><b>' + money(as) + '</b></div><div><small>Spent</small><b>' + money(sp) + '</b></div></div>' +
      '<label class="bg-assign"><span>Assigned in ' + esc(monthLong(m)) + '</span><input id="ct-as" inputmode="decimal" enterkeyhint="done" value="' + (as ? as.toFixed(2) : '') + '" placeholder="0.00" aria-label="Assigned this month"></label>' +
      (quick.length ? '<div class="bg-quick">' + quick.map(function (q, i) { return '<button type="button" class="ui-chip" data-q="' + i + '">' + esc(q.t) + '</button>'; }).join('') + '</div>' : '') +
      targetHtml(c, m) + moveHtml(c, m) +
      '<div class="bg-h"><h2>' + esc(monthLong(m)) + '</h2><span>' + plural(lines.length, 'payment') + '</span></div>' +
      (lines.length ? '<div class="bg-card bg-txl" id="ct-tx">' + lines.slice(0, 60).map(txRow).join('') + '</div>' : '<p class="bg-pnote" style="margin-top:0">Nothing spent here in ' + esc(monthLong(m)) + ' yet.</p>') +
      '<div class="ui-section"><div class="ui-list">' + rowB('edit', 'Rename or change icon', 'ct-ren') + rowB('delete', 'Delete category', 'ct-del', true) + '</div></div><div style="height:28px"></div>';
    var inp = $('#ct-as');
    var put = function (v, note) { putAssign(m, c.id, v); save(); renderPlan(); renderCat(); if (note) UI.toast(note); };
    inp.addEventListener('change', function () { var v = num(inp.value); put(v == null ? 0 : v); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.blur(); });
    $$('#ct-body [data-q]').forEach(function (b) { b.onclick = function () { var q = quick[+b.getAttribute('data-q')]; put(q.v, q.v ? money(q.v) + ' assigned to ' + c.name : null); }; });
    wireTx('#ct-tx');
    wireTarget(c, m); wireMove(c, m);
    $('#ct-ren').onclick = function () { nameSheet({ t: 'Edit category', cat: c }); };
    $('#ct-del').onclick = function () {
      var used = S.tx.filter(function (t) { return t.cat === c.id; }).length;
      ask({ t: 'Delete ' + c.name + '?', p: used ? 'Its ' + plural(used, 'payment') + ' will need a new category. The money you gave it goes back to Ready to assign.' : 'The money you gave it goes back to Ready to assign.', ok: 'Delete', danger: true, onOk: function () { delCat(c.id); } });
    };
  }
  function delCat(id) {
    var keep = clone({ groups: S.groups, assign: S.assign, tx: S.tx, bills: S.bills });
    S.groups.forEach(function (g) { g.cats = g.cats.filter(function (c) { return c.id !== id; }); });
    Object.keys(S.assign).forEach(function (m) { delete S.assign[m][id]; if (!Object.keys(S.assign[m]).length) delete S.assign[m]; });
    S.tx.forEach(function (t) { if (t.cat === id) t.cat = null; });
    S.bills.forEach(function (b) { if (b.cat === id) b.cat = null; });
    save(); UI.close('sh-cat'); renderAll();
    UI.toast('Category deleted', { undo: function () { S.groups = keep.groups; S.assign = keep.assign; S.tx = keep.tx; S.bills = keep.bills; save(); renderAll(); } });
  }

  // targets: a set amount every month, or a total by a month (YNAB's "Fill up to … by …")
  function targetHtml(c, m) {
    var t = c.target;
    if (CV.editT) {
      var k = CV.editT.kind;
      return '<div class="bg-h"><h2>Target</h2><button type="button" id="tg-x">Cancel</button></div>' +
        '<div class="bg-card" style="margin:0 var(--side);padding:14px"><div class="ui-seg" id="tg-k"><button type="button" data-v="month"' + (k === 'month' ? ' class="on"' : '') + '>Every month</button><button type="button" data-v="by"' + (k === 'by' ? ' class="on"' : '') + '>A total by a date</button></div>' +
        '<div style="display:grid;grid-template-columns:' + (k === 'by' ? '1fr 1fr' : '1fr') + ';gap:10px;margin-top:12px"><input class="ui-input" id="tg-amt" inputmode="decimal" placeholder="' + (k === 'by' ? 'Total, like 900' : 'Each month, like 50') + '" value="' + (t && t.kind === k ? t.amt.toFixed(2) : '') + '" aria-label="Target amount">' +
        (k === 'by' ? '<input class="ui-input" id="tg-by" type="month" value="' + (t && t.by ? t.by : mAdd(m, 6)) + '" min="' + m + '" aria-label="By when">' : '') + '</div>' +
        '<button class="ui-btn block" type="button" id="tg-go" style="margin-top:12px;height:46px">Save target</button></div>';
    }
    if (!t) return '';
    var as = assigned(m, c.id), av = available(m, c.id), need = needed(c, m), f, head, line;
    if (t.kind === 'month') { f = t.amt ? as / t.amt : 0; head = money(t.amt) + ' every month'; line = as + 0.005 >= t.amt ? 'Done for ' + monthLong(m) : money(r2(t.amt - as)) + ' more to assign this month'; }
    else {
      f = t.amt ? Math.max(0, av) / t.amt : 0; head = money(t.amt) + ' by ' + parse(t.by + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      line = av + 0.005 >= t.amt ? 'You have reached it' : as + 0.005 >= need ? 'On track. ' + money(Math.max(0, av)) + ' saved so far' : money(r2(need - as)) + ' more this month keeps you on track';
    }
    return '<div class="bg-h"><h2>Target</h2><button type="button" id="tg-ed">Change</button></div><div class="bg-target" style="margin-top:0"><b>' + esc(head) + '</b><small>' + esc(line) + '</small><div class="bar"><i style="width:' + Math.round(Math.min(1, f) * 100) + '%"></i></div></div>';
  }
  function wireTarget(c, m) {
    var x = $('#tg-x'); if (x) x.onclick = function () { CV.editT = null; renderCat(); };
    var ed = $('#tg-ed'); if (ed) ed.onclick = function () { menu('Target', [{ i: 'edit', t: 'Change target', on: function () { CV.editT = { kind: c.target.kind }; renderCat(); } }, { i: 'delete', t: 'Remove target', danger: true, on: function () { var was = c.target; delete c.target; save(); renderAll(); UI.toast('Target removed', { undo: function () { c.target = was; save(); renderAll(); } }); } }]); };
    $$('#tg-k button').forEach(function (b) { b.onclick = function () { CV.editT = { kind: b.getAttribute('data-v') }; renderCat(); }; });
    var go = $('#tg-go'); if (!go) return;
    go.onclick = function () {
      var v = num($('#tg-amt').value), by = $('#tg-by') ? $('#tg-by').value : '';
      if (!(v > 0)) { UI.need('#tg-amt'); return; }
      if (CV.editT.kind === 'by' && !/^\\d{4}-\\d{2}$/.test(by)) by = mAdd(m, 6);
      c.target = CV.editT.kind === 'by' ? { kind: 'by', amt: r2(v), by: by < m ? m : by } : { kind: 'month', amt: r2(v) };
      CV.editT = null; save(); renderAll(); UI.toast('Target saved');
    };
  }

  // moving money between categories: assigned this month goes down in one and up in the other
  function moveHtml(c, m) {
    if (!CV.move) return '<div class="ui-section" style="margin-top:18px"><div class="ui-list">' + rowB('swap', 'Move money', 'ct-mv', false, 'Give some to another category, or take some') + (c.target || CV.editT ? '' : rowB('target', 'Set a target', 'ct-tg', false, 'An amount every month, or a total by a date')) + '</div></div>';
    var mv = CV.move, others = cats().filter(function (o) { return o.id !== c.id; });
    return '<div class="bg-h"><h2>Move money</h2><button type="button" id="mv-x">Cancel</button></div><div class="bg-card" style="margin:0 var(--side);padding:14px">' +
      '<div class="ui-seg" id="mv-dir"><button type="button" data-v="to"' + (mv.dir === 'to' ? ' class="on"' : '') + '>Give to</button><button type="button" data-v="from"' + (mv.dir === 'from' ? ' class="on"' : '') + '>Take from</button></div>' +
      '<input class="ui-input" id="mv-amt" inputmode="decimal" placeholder="Amount" value="' + (mv.amt ? mv.amt : '') + '" style="margin-top:12px" aria-label="Amount to move">' +
      '<div class="ui-chips" style="margin-top:12px" id="mv-cats">' + others.map(function (o) { return '<button type="button" class="ui-chip' + (mv.other === o.id ? ' on' : '') + '" data-o="' + o.id + '">' + esc(o.name) + ' <span class="num" style="opacity:.7">' + money(available(m, o.id), { whole: true }) + '</span></button>'; }).join('') + '</div>' +
      '<button class="ui-btn block" type="button" id="mv-go" style="margin-top:14px;height:46px">Move</button></div>';
  }
  function wireMove(c, m) {
    var open = $('#ct-mv'); if (open) open.onclick = function () { CV.move = { dir: available(m, c.id) < 0 ? 'from' : 'to', other: null, amt: '' }; renderCat(); setTimeout(function () { var a = $('#mv-amt'); if (a) a.focus(); }, 60); };
    var tg = $('#ct-tg'); if (tg) tg.onclick = function () { CV.editT = { kind: 'month' }; renderCat(); };
    var x = $('#mv-x'); if (x) x.onclick = function () { CV.move = null; renderCat(); };
    if (!CV.move) return;
    var keepAmt = function () { CV.move.amt = $('#mv-amt').value; };
    $$('#mv-dir button').forEach(function (b) { b.onclick = function () { keepAmt(); CV.move.dir = b.getAttribute('data-v'); renderCat(); }; });
    $$('#mv-cats [data-o]').forEach(function (b) { b.onclick = function () { keepAmt(); CV.move.other = b.getAttribute('data-o'); $$('#mv-cats [data-o]').forEach(function (z) { z.classList.toggle('on', z === b); }); }; });
    $('#mv-go').onclick = function () {
      var v = num($('#mv-amt').value), o = catOf(CV.move.other);
      if (!(v > 0)) { UI.need('#mv-amt'); return; }
      if (!o) { var cs = $('#mv-cats'); cs.classList.remove('ui-shake'); void cs.offsetWidth; cs.classList.add('ui-shake'); UI.toast('Pick a category'); return; }
      var from = CV.move.dir === 'to' ? c : o, to = CV.move.dir === 'to' ? o : c;
      putAssign(m, from.id, assigned(m, from.id) - v); putAssign(m, to.id, assigned(m, to.id) + v);
      CV.move = null; save(); renderAll(); UI.toast(money(v) + ' moved from ' + from.name + ' to ' + to.name);
    };
  }

  /* ---------- adding a payment: a big number, a grid of categories (Spending Tracker's entry, YNAB's categories) ---------- */
  var AD = null;
  function payeeMemo() { var m = {}; S.tx.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (a.at || 0) - (b.at || 0); }).forEach(function (t) { if (t.payee && t.cat) m[t.payee.toLowerCase()] = t.cat; }); return m; }
  function openAdd(t, kind) {
    AD = t ? { id: t.id, kind: t.amt > 0 ? 'in' : 'out', cat: t.cat === 'income' ? null : t.cat, amt: Math.abs(t.amt).toFixed(2), payee: t.payee || '', d: t.d, note: t.note || '' }
      : { id: null, kind: kind || 'out', cat: null, amt: '', payee: '', d: today(), note: '' };
    $('#ad-t').textContent = t ? 'Edit' : AD.kind === 'in' ? 'Money in' : 'Add spending';
    renderAdd();
    UI.sheet('sh-add');
    if (!t) setTimeout(function () { var a = $('#ad-amt'); if (a) a.focus(); }, 380);
  }
  function renderAdd() {
    var m = V.m, recent = [], seen = {};
    S.tx.slice().sort(byNew).forEach(function (x) { var k = (x.payee || '').toLowerCase(); if (!k || seen[k] || recent.length >= 6 || (x.amt > 0) !== (AD.kind === 'in')) return; seen[k] = 1; recent.push(x.payee); });
    var tiles = (AD.kind === 'in' ? [{ id: '', name: 'Ready to assign', ic: 'import' }] : []).concat(cats());
    $('#ad-body').innerHTML =
      '<div class="ui-seg bg-kind" id="ad-k"><button type="button" data-v="out"' + (AD.kind === 'out' ? ' class="on"' : '') + '>Spent</button><button type="button" data-v="in"' + (AD.kind === 'in' ? ' class="on"' : '') + '>Money in</button></div>' +
      '<div class="bg-amount"><span>' + esc(S.set.cur) + '</span><input id="ad-amt" inputmode="decimal" enterkeyhint="done" placeholder="0.00" value="' + esc(AD.amt) + '" aria-label="Amount"></div>' +
      (recent.length && !AD.id ? '<div class="bg-rec" id="ad-rec">' + recent.map(function (p, i) { return '<button type="button" class="ui-chip" data-p="' + i + '">' + esc(p) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="bg-h"><h2>' + (AD.kind === 'in' ? 'Where it goes' : 'Category') + '</h2><span id="ad-left"></span></div>' +
      '<div class="bg-catgrid" id="ad-cats">' + tiles.map(function (c) {
        var on = AD.kind === 'in' ? (AD.cat || '') === c.id : AD.cat === c.id, av = c.id ? available(m, c.id) : ready(m);
        return '<button type="button" class="bg-cg' + (on ? ' on' : '') + '" data-c="' + c.id + '"><span class="ic">' + icon(c.ic || 'list') + '</span><span class="nm">' + esc(c.name) + '</span><em>' + money(av, { whole: true }) + '</em></button>';
      }).join('') + '</div>' +
      '<div class="bg-fields"><label class="bg-f"><span>' + (AD.kind === 'in' ? 'From' : 'Paid to') + '</span><input id="ad-payee" maxlength="40" autocomplete="off" enterkeyhint="next" placeholder="' + (AD.kind === 'in' ? 'Like Salary' : 'Like Supermarket') + '" value="' + esc(AD.payee) + '"></label>' +
      '<label class="bg-f"><span>Date</span><input id="ad-d" type="date" value="' + esc(AD.d) + '"></label>' +
      '<label class="bg-f"><span>Note</span><input id="ad-note" maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="Optional" value="' + esc(AD.note) + '"></label></div>' +
      '<div class="bg-save"><button class="ui-btn block" type="button" id="ad-go">' + (AD.id ? 'Save changes' : AD.kind === 'in' ? 'Add money' : 'Add spending') + '</button>' +
      (AD.id ? '<button class="ui-btn plain block" type="button" id="ad-del" style="margin-top:8px;color:var(--bad)">Delete</button>' : '') + '</div><div style="height:20px"></div>';
    var keep = function () { AD.amt = $('#ad-amt').value; AD.payee = $('#ad-payee').value; AD.d = $('#ad-d').value; AD.note = $('#ad-note').value; };
    $$('#ad-k button').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-v'); if (k === AD.kind) return; keep(); AD.kind = k; AD.cat = null; if (!AD.id) $('#ad-t').textContent = k === 'in' ? 'Money in' : 'Add spending'; renderAdd(); }; });
    $$('#ad-cats [data-c]').forEach(function (b) { b.onclick = function () { AD.cat = b.getAttribute('data-c') || null; $$('#ad-cats [data-c]').forEach(function (z) { z.classList.toggle('on', z === b); }); leftNote(); }; });
    $$('#ad-rec [data-p]').forEach(function (b) {
      b.onclick = function () { var p = recent[+b.getAttribute('data-p')]; $('#ad-payee').value = p; var c = payeeMemo()[p.toLowerCase()]; if (c && c !== 'income' && catOf(c)) { AD.cat = c; $$('#ad-cats [data-c]').forEach(function (z) { z.classList.toggle('on', z.getAttribute('data-c') === c); }); leftNote(); } };
    });
    $('#ad-payee').addEventListener('change', function () { if (AD.cat) return; var c = payeeMemo()[$('#ad-payee').value.trim().toLowerCase()]; if (c && c !== 'income' && catOf(c)) { AD.cat = c; $$('#ad-cats [data-c]').forEach(function (z) { z.classList.toggle('on', z.getAttribute('data-c') === c); }); leftNote(); } });
    fitAmt($('#ad-amt'));
    $('#ad-amt').addEventListener('input', function () { fitAmt($('#ad-amt')); leftNote(); });
    $('#ad-amt').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#ad-amt').blur(); });
    $('#ad-go').onclick = saveAdd;
    var del = $('#ad-del'); if (del) del.onclick = function () { var id = AD.id; UI.close('sh-add'); setTimeout(function () { delTx(id); }, 200); };
    leftNote();
  }
  // under the grid: what the picked category will have left after this
  function leftNote() {
    var el = $('#ad-left'); if (!el) return;
    if (AD.kind !== 'out' || !AD.cat || !catOf(AD.cat)) { el.textContent = ''; return; }
    var t = AD.id ? txOf(AD.id) : null, d = ($('#ad-d') && $('#ad-d').value) || today(), v = num($('#ad-amt').value) || 0;
    var left = available(mOf(d), AD.cat) - v + (t && t.cat === AD.cat && mOf(t.d) <= mOf(d) ? -t.amt : 0);
    el.textContent = left < 0 ? money(-left) + ' over' : money(left) + ' left';
    el.style.color = left < 0 ? 'var(--over)' : '';
  }
  function saveAdd() {
    var v = num($('#ad-amt').value);
    if (!(v > 0)) { var a = $('.bg-amount'); a.classList.remove('ui-shake'); void a.offsetWidth; a.classList.add('ui-shake'); UI.need('#ad-amt'); return; }
    if (AD.kind === 'out' && !AD.cat) { var g = $('#ad-cats'); g.classList.remove('ui-shake'); void g.offsetWidth; g.classList.add('ui-shake'); UI.toast('Pick a category'); return; }
    var t = AD.id ? txOf(AD.id) : null, wasLoose = t && !t.cat;
    if (!t) { t = { id: uid(), at: Date.now() }; S.tx.push(t); }
    t.d = /^\\d{4}-\\d{2}-\\d{2}$/.test($('#ad-d').value) ? $('#ad-d').value : today();
    t.amt = AD.kind === 'out' ? -r2(v) : r2(v);
    t.cat = AD.kind === 'in' ? (AD.cat || 'income') : AD.cat;
    t.payee = ($('#ad-payee').value || '').trim().slice(0, 40);
    t.note = ($('#ad-note').value || '').trim().slice(0, 80);
    // the same payee, still waiting for a category, goes in the same place (with undo)
    var also = [];
    if (wasLoose && t.cat && t.payee) S.tx.forEach(function (x) { if (!x.cat && x.id !== t.id && (x.payee || '').toLowerCase() === t.payee.toLowerCase() && (x.amt > 0) === (t.amt > 0)) also.push(x); });
    also.forEach(function (x) { x.cat = t.cat; });
    save(); UI.close('sh-add'); renderAll();
    var c = catOf(t.cat);
    if (also.length) UI.toast(plural(also.length, 'more payment') + ' to ' + t.payee + ' put in ' + (c ? c.name : 'Ready to assign'), { undo: function () { also.forEach(function (x) { x.cat = null; }); save(); renderAll(); } });
    else if (t.cat === 'income') UI.toast(money(t.amt) + ' ready to assign');
    else if (c && t.amt < 0) { var left = available(mOf(t.d), c.id); UI.toast(left < 0 ? c.name + ' is ' + money(-left) + ' over. Move money to cover it' : money(left) + ' left in ' + c.name); }
    else UI.toast('Saved');
  }

  /* ---------- Spending: every payment by day, search, swipe to delete ---------- */
  var TV = { q: '', loose: false, n: 150 };
  function renderTx() {
    var q = TV.q.trim().toLowerCase();
    var all = S.tx.filter(function (t) {
      if (TV.loose && t.cat) return false;
      if (!q) return true;
      var c = catOf(t.cat);
      return ((t.payee || '') + ' ' + (t.note || '') + ' ' + (c ? c.name : t.cat === 'income' ? 'money in ready to assign' : 'needs a category')).toLowerCase().indexOf(q) >= 0;
    }).sort(byNew);
    var list = all.slice(0, TV.n), html = '';
    if (TV.loose) html += '<div class="ui-chips" style="padding:10px var(--side) 0"><button type="button" class="ui-chip on" id="tx-unloose">Needs a category ' + icon('x', 'sm') + '</button></div>';
    if (!S.tx.length) {
      html += '<div class="bg-empty">' + ART.jar + '<h3>Nothing spent yet</h3><p>Add what you spend as you go. It takes a second, and your plan updates as you do.</p><button class="ui-btn" type="button" data-add2 style="height:48px;padding:0 26px">Add spending</button>' +
        (canImport() ? '<div><button class="ui-btn plain" type="button" data-import style="margin-top:6px">Bring in a bank statement</button></div>' : '') + '</div>';
    } else if (!list.length) {
      html += '<p class="bg-pnote" style="margin:22px var(--side) 0;text-align:center">' + (q ? 'Nothing matches “' + esc(TV.q.trim()) + '”.' : 'Every payment has a category.') + '</p>';
    } else {
      var day = null, chunk = [];
      var flush = function () {
        if (!chunk.length) return;
        var out = 0; chunk.forEach(function (t) { if (t.amt < 0) out -= t.amt; });
        html += '<div class="bg-day"><h3>' + esc(dayName(day)) + '</h3><span>' + (out ? money(out) : '') + '</span></div><div class="bg-card bg-txl">' + chunk.map(txRow).join('') + '</div>';
        chunk = [];
      };
      list.forEach(function (t) { if (t.d !== day) { flush(); day = t.d; } chunk.push(t); });
      flush();
      if (all.length > list.length) html += '<div style="padding:16px var(--side) 0"><button class="ui-btn gray block" type="button" id="tx-more">Show more</button></div>';
    }
    $('#tx-list').innerHTML = html;
    wireTx('#tx-list');
    var un = $('#tx-unloose'); if (un) un.onclick = function () { TV.loose = false; renderTx(); };
    var more = $('#tx-more'); if (more) more.onclick = function () { TV.n += 150; renderTx(); };
    $$('#tx-list [data-add2]').forEach(function (b) { b.onclick = function () { openAdd(null, 'out'); }; });
    $$('#tx-list [data-import]').forEach(function (b) { b.onclick = importStatement; });
    var bi = $('#tx-in'); if (bi) bi.hidden = !canImport();
  }
  $('#tx-q').addEventListener('input', function () { TV.q = $('#tx-q').value; TV.n = 150; renderTx(); });

  /* ---------- Bills: what's coming up, mark it paid (Emma's subscriptions, Spending Tracker's repeating) ---------- */
  var EVERY = { week: 'Weekly', '4weeks': 'Every 4 weeks', month: 'Monthly', year: 'Yearly' };
  function step(d, every, dom, back) {
    var x = parse(d), s = back ? -1 : 1;
    if (every === 'week') x.setDate(x.getDate() + 7 * s);
    else if (every === '4weeks') x.setDate(x.getDate() + 28 * s);
    else { var mo = x.getMonth() + (every === 'year' ? 12 : 1) * s, y = x.getFullYear(), day = dom || x.getDate(); x = new Date(y, mo, Math.min(day, new Date(y, mo + 1, 0).getDate())); }
    return ymd(x);
  }
  var perMonth = function (b) { return b.every === 'week' ? b.amt * 52 / 12 : b.every === '4weeks' ? b.amt * 13 / 12 : b.every === 'year' ? b.amt / 12 : b.amt; };
  // how much a category's bills ask for in a month (used by the plan, like a target)
  function billsIn(m, id) {
    var s = 0;
    S.bills.forEach(function (b) {
      if (b.cat !== id || !b.next) return;
      var x = b.next, guard = 0;
      while (mOf(x) > m && guard++ < 400) x = step(x, b.every, b.dom, true);
      while (mOf(x) < m && guard++ < 800) x = step(x, b.every, b.dom);
      while (mOf(x) === m && guard++ < 900) { s += b.amt; x = step(x, b.every, b.dom); }
    });
    return r2(s);
  }
  function dueText(b) {
    var n = Math.round((parse(b.next) - parse(today())) / DAY);
    if (n < 0) return { t: 'Overdue by ' + plural(-n, 'day'), soon: true };
    if (n === 0) return { t: 'Due today', soon: true };
    if (n === 1) return { t: 'Due tomorrow', soon: true };
    if (n < 7) return { t: 'Due ' + parse(b.next).toLocaleDateString('en-GB', { weekday: 'long' }), soon: true };
    return { t: 'Due ' + parse(b.next).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), soon: false };
  }
  function renderBills() {
    var list = S.bills.slice().sort(function (a, b) { return a.next < b.next ? -1 : a.next > b.next ? 1 : 0; });
    var soon = 0, month = 0, end = ymd(new Date(Date.now() + 30 * DAY));
    list.forEach(function (b) { month += perMonth(b); var x = b.next, g = 0; while (x <= end && g++ < 60) { soon += b.amt; x = step(x, b.every, b.dom); } });
    if (!list.length) {
      $('#bills').innerHTML = '<div class="bg-empty"><svg class="art" viewBox="0 0 140 110" aria-hidden="true"><rect x="28" y="18" width="84" height="80" rx="12" style="fill:var(--surface);stroke:var(--fill2)" stroke-width="3"/><rect x="28" y="18" width="84" height="20" rx="10" style="fill:var(--accent)"/><rect x="28" y="30" width="84" height="8" style="fill:var(--accent)"/><g style="fill:var(--fill2)"><rect x="40" y="48" width="12" height="10" rx="3"/><rect x="58" y="48" width="12" height="10" rx="3"/><rect x="76" y="48" width="12" height="10" rx="3"/><rect x="40" y="64" width="12" height="10" rx="3"/><rect x="76" y="64" width="12" height="10" rx="3"/><rect x="40" y="80" width="12" height="10" rx="3"/><rect x="58" y="80" width="12" height="10" rx="3"/></g><rect x="58" y="64" width="12" height="10" rx="3" style="fill:var(--under)"/><circle cx="106" cy="88" r="15" style="fill:var(--money)"/><path d="m99.5 88 4.5 4.5 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<h3>Never miss a bill</h3><p>Add rent, phone, streaming and the rest. You see what is due, and the plan knows what to set aside.</p></div>' +
        '<div class="ui-chips" style="justify-content:center;padding:14px var(--side) 0">' + ['Rent', 'Council tax', 'Energy', 'Phone', 'Streaming', 'Gym', 'Insurance', 'Something else'].map(function (n) { return '<button type="button" class="ui-chip" data-qb="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>';
      $$('#bills [data-qb]').forEach(function (b) { b.onclick = function () { var n = b.getAttribute('data-qb'); openBill(null, n === 'Something else' ? '' : n); }; });
      return;
    }
    $('#bills').innerHTML = '<div class="bg-card bg-billsum"><div><small>Due in the next 30 days</small><b>' + money(soon) + '</b></div><div style="text-align:right"><small>Each month, about</small><b style="font-size:20px;line-height:26px">' + money(month) + '</b></div></div>' +
      '<div class="bg-h"><h2>Coming up</h2><span>' + plural(list.length, 'bill') + '</span></div><div class="bg-card bg-txl">' + list.map(function (b) {
        var due = dueText(b), c = catOf(b.cat);
        return '<div class="ui-swipe bg-sw" data-bill="' + b.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row bg-bill" role="button" tabindex="0" style="background:var(--surface)"><span class="lg" style="background:' + colourOf(b.name) + '">' + esc((b.name || '?').charAt(0).toUpperCase()) + '</span>' +
          '<span style="min-width:0"><b>' + esc(b.name) + '</b><small class="' + (due.soon ? 'due' : '') + '">' + esc(due.t) + (c ? ', ' + esc(c.name) : '') + '</small></span>' +
          '<span class="r"><span>' + money(b.amt) + '</span>' + (due.soon ? '<button type="button" class="bg-paid" data-pay="' + b.id + '">Paid</button>' : '<em>' + esc(EVERY[b.every] || 'Monthly') + '</em>') + '</span></div></div>';
      }).join('') + '</div><p class="bg-pnote" style="margin:12px var(--side) 0">Tap Paid when a bill goes out: it is added to your spending and its next date moves on.</p>';
    $$('#bills [data-bill]').forEach(function (w) {
      var id = w.getAttribute('data-bill');
      UI.swipeRow(w, function () { var i = -1; S.bills.forEach(function (b, k) { if (b.id === id) i = k; }); if (i < 0) return; var gone = S.bills.splice(i, 1)[0]; save(); renderAll(); UI.toast(gone.name + ' deleted', { undo: function () { S.bills.splice(i, 0, gone); save(); renderAll(); } }); });
      w.querySelector('.bg-bill').onclick = function (e) { if (e.target.closest('[data-pay]')) return; openBill(S.bills.filter(function (b) { return b.id === id; })[0]); };
    });
    $$('#bills [data-pay]').forEach(function (btn) { btn.onclick = function (e) { e.stopPropagation(); payBill(btn.getAttribute('data-pay')); }; });
  }
  function payBill(id) {
    var b = S.bills.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    var was = b.next, t = { id: uid(), at: Date.now(), d: today() < b.next ? today() : b.next, amt: -b.amt, cat: b.cat && catOf(b.cat) ? b.cat : null, payee: b.name, note: '', bill: b.id };
    S.tx.push(t); b.next = step(b.next, b.every, b.dom); save(); renderAll();
    UI.toast('Paid. Next one ' + parse(b.next).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), { undo: function () { S.tx = S.tx.filter(function (x) { return x.id !== t.id; }); b.next = was; save(); renderAll(); } });
  }
  var BV = null;
  function openBill(b, name) {
    BV = b ? { id: b.id, every: b.every || 'month', cat: b.cat || null } : { id: null, every: 'month', cat: null };
    if (!b && name) { var guess = cats().filter(function (c) { var n = c.name.toLowerCase(), w = name.toLowerCase(); return n.indexOf(w) >= 0 || (w === 'streaming' && /subscri/.test(n)) || (w === 'rent' && /rent|mortgage/.test(n)) || (w === 'gym' && /hobb|fit|gym/.test(n)) || (w === 'phone' && /phone/.test(n)); })[0]; if (guess) BV.cat = guess.id; }
    $('#bi-t').textContent = b ? 'Edit bill' : 'New bill';
    $('#bi-body').innerHTML = '<input class="ui-input" id="bi-n" maxlength="32" placeholder="Name, like Rent" value="' + esc(b ? b.name : name || '') + '" autocomplete="off" style="height:50px;font:600 18px/24px var(--ui-font)" aria-label="Bill name">' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"><input class="ui-input" id="bi-a" inputmode="decimal" placeholder="Amount" value="' + (b ? b.amt.toFixed(2) : '') + '" aria-label="Amount"><input class="ui-input" id="bi-d" type="date" value="' + (b ? b.next : today()) + '" aria-label="Next due"></div>' +
      '<label class="lb">How often</label><div class="ui-seg" id="bi-e" style="margin-top:8px">' + ['week', '4weeks', 'month', 'year'].map(function (k) { return '<button type="button" data-v="' + k + '"' + (BV.every === k ? ' class="on"' : '') + '>' + { week: 'Week', '4weeks': '4 weeks', month: 'Month', year: 'Year' }[k] + '</button>'; }).join('') + '</div>' +
      '<label class="lb">Comes out of</label><div class="ui-chips" id="bi-c" style="margin-top:8px">' + cats().map(function (c) { return '<button type="button" class="ui-chip' + (BV.cat === c.id ? ' on' : '') + '" data-c="' + c.id + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
      (b ? '<button class="ui-btn plain block" type="button" id="bi-del" style="margin-top:16px;color:var(--bad)">Delete bill</button>' : '') + '<div style="height:18px"></div>';
    $$('#bi-e button').forEach(function (x) { x.onclick = function () { BV.every = x.getAttribute('data-v'); $$('#bi-e button').forEach(function (z) { z.classList.toggle('on', z === x); }); }; });
    $$('#bi-c [data-c]').forEach(function (x) { x.onclick = function () { var id = x.getAttribute('data-c'); BV.cat = BV.cat === id ? null : id; $$('#bi-c [data-c]').forEach(function (z) { z.classList.toggle('on', z.getAttribute('data-c') === BV.cat); }); }; });
    var del = $('#bi-del'); if (del) del.onclick = function () { UI.close('sh-bill'); var i = -1; S.bills.forEach(function (x, k) { if (x.id === BV.id) i = k; }); if (i < 0) return; var gone = S.bills.splice(i, 1)[0]; save(); renderAll(); UI.toast(gone.name + ' deleted', { undo: function () { S.bills.splice(i, 0, gone); save(); renderAll(); } }); };
    UI.sheet('sh-bill');
    if (!b) setTimeout(function () { $(name ? '#bi-a' : '#bi-n').focus(); }, 380);
  }
  $('#bi-save').onclick = function () {
    var n = ($('#bi-n').value || '').trim().slice(0, 32), a = num($('#bi-a').value), d = $('#bi-d').value;
    if (!n) { UI.need('#bi-n', 'Give the bill a name'); return; }
    if (!(a > 0)) { UI.need('#bi-a', 'Add how much it is'); return; }
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(d)) d = today();
    var b = BV.id ? S.bills.filter(function (x) { return x.id === BV.id; })[0] : null;
    if (!b) { b = { id: uid() }; S.bills.push(b); }
    b.name = n; b.amt = r2(a); b.next = d; b.dom = +d.slice(8, 10); b.every = BV.every; b.cat = BV.cat;
    save(); UI.close('sh-bill'); renderAll(); UI.toast(n + ' saved');
  };

  /* ---------- Reports: where it went, each day, six months, biggest spends ---------- */
  var RV = { m: mOf(today()) };
  var SLICE = ['var(--accent)', '#1f9d57', '#d48a12', '#e0434b', '#8b5cf6', '#0f9fb5', '#a0a6b3'];
  function spendOf(m) {
    var byCat = {}, byDay = {}, byPay = {}, inc = 0;
    S.tx.forEach(function (t) {
      if (mOf(t.d) !== m) return;
      if (t.cat === 'income') { inc += t.amt; return; }
      var k = t.cat || 'none'; byCat[k] = (byCat[k] || 0) - t.amt; byDay[t.d] = (byDay[t.d] || 0) - t.amt;
      if (t.amt < 0) { var p = (t.payee || 'Spending').trim(), pk = p.toLowerCase(); var e = byPay[pk] || (byPay[pk] = { name: p, v: 0, n: 0, cat: t.cat }); e.v -= t.amt; e.n++; }
    });
    var out = 0; Object.keys(byCat).forEach(function (k) { if (byCat[k] > 0) out += byCat[k]; });
    return { byCat: byCat, byDay: byDay, byPay: byPay, inc: r2(inc), out: r2(out) };
  }
  function renderReports() {
    var m = RV.m, now = mOf(today()), R = spendOf(m);
    $('#r-label').textContent = mName(m);
    $('#r-next').disabled = m >= now; $('#r-next').style.opacity = m >= now ? '.3' : '';
    var left = r2(R.inc - R.out);
    $('#r-figs').innerHTML = '<div class="bg-fig"><small>Spent</small><b>' + money(R.out, { whole: true }) + '</b></div><div class="bg-fig"><small>Came in</small><b>' + money(R.inc, { whole: true }) + '</b></div><div class="bg-fig"><small>' + (left < 0 ? 'Short by' : 'Left over') + '</small><b class="' + (left < 0 ? 'o' : left > 0 ? 'ok' : '') + '">' + money(Math.abs(left), { whole: true }) + '</b></div>';
    // the donut: the six biggest categories, then everything else
    var parts = Object.keys(R.byCat).filter(function (k) { return R.byCat[k] > 0.005; }).map(function (k) { var c = catOf(k); return { name: c ? c.name : 'Needs a category', v: R.byCat[k], ic: c ? c.ic : 'receipt', id: k }; }).sort(function (a, b) { return b.v - a.v; });
    if (parts.length > 7) { var rest = parts.slice(6).reduce(function (s, p) { return s + p.v; }, 0); parts = parts.slice(0, 6).concat([{ name: 'Everything else', v: rest, ic: 'more', id: '' }]); }
    if (!parts.length) $('#r-donut').innerHTML = '<p class="bg-pnote" style="grid-column:1/-1;margin:0;text-align:center">Nothing spent in ' + esc(mName(m, false)) + '.</p>';
    else {
      var r = 60, C = 2 * Math.PI * r, off = 0, gap = parts.length > 1 ? 2.5 : 0, segs = '';
      parts.forEach(function (p, i) { var len = Math.max(0.5, p.v / R.out * C - gap); segs += '<circle cx="75" cy="75" r="' + r + '" fill="none" stroke-width="20" style="stroke:' + SLICE[i] + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>'; off += p.v / R.out * C; });
      $('#r-donut').innerHTML = '<div class="d"><svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="60" fill="none" stroke-width="20" style="stroke:var(--fill)"/>' + segs + '</svg><div><b>' + money(R.out, { whole: true }) + '</b><small>spent</small></div></div>' +
        '<div class="bg-leg">' + parts.map(function (p, i) { return '<div' + (p.id && p.id !== 'none' ? ' data-rc="' + p.id + '" role="button" tabindex="0"' : '') + '><i style="background:' + SLICE[i] + '"></i><span>' + esc(p.name) + '</span><span>' + Math.round(p.v / R.out * 100) + '%</span></div>'; }).join('') + '</div>';
      $$('#r-donut [data-rc]').forEach(function (el) { el.onclick = function () { V.m = m; renderPlan(); openCat(el.getAttribute('data-rc')); }; });
    }
    // each day of the month
    var n = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate(), days = [];
    for (var d = 1; d <= n; d++) { var k = m + '-' + (d < 10 ? '0' : '') + d; days.push({ label: String(d), v: Math.max(0, R.byDay[k] || 0), cls: k > today() ? 'dim' : '' }); }
    var gone = m === now ? +today().slice(8, 10) : n;
    $('#r-avg').textContent = R.out ? money(R.out / gone) + ' a day' : '';
    UI.bars($('#r-days'), { items: days, fmt: function (v) { return money(v, { whole: true }); }, every: 5, height: 120 });
    // six months
    var ms = []; for (var i = 5; i >= 0; i--) { var mm = mAdd(m, -i), sp = spendOf(mm); ms.push({ label: mName(mm, false), v: sp.out, cls: mm === m ? '' : 'dim' }); }
    UI.bars($('#r-months'), { items: ms, fmt: function (v) { return money(v, { whole: true }); }, height: 130 });
    // the biggest spends, by who was paid
    var pays = Object.keys(R.byPay).map(function (k) { return R.byPay[k]; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5), top = pays.length ? pays[0].v : 1;
    $('#r-payees').innerHTML = pays.length ? pays.map(function (p) { var c = catOf(p.cat); return '<div class="bg-topr"><span class="ic">' + icon(c ? c.ic : 'receipt') + '</span><span style="min-width:0"><b>' + esc(p.name) + '</b><span class="bar"><i style="width:' + Math.max(4, Math.round(p.v / top * 100)) + '%"></i></span></span><span><em>' + money(p.v) + '</em><small>' + (p.n === 1 ? 'once' : p.n + ' times') + '</small></span></div>'; }).join('')
      : '<p class="bg-pnote" style="margin:8px 14px;text-align:center">Nothing yet.</p>';
  }
  $('#r-prev').onclick = function () { RV.m = mAdd(RV.m, -1); renderReports(); };
  $('#r-next').onclick = function () { if (RV.m < mOf(today())) { RV.m = mAdd(RV.m, 1); renderReports(); } };

  /* ---------- Settings ---------- */
  function renderSet() {
    $('#s-money').innerHTML = '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('wallet') + '</span><span class="ui-row-main"><span class="ui-row-title">Currency</span></span><span class="ui-seg" id="s-cur" style="width:140px">' + ['£', '$', '€'].map(function (k) { return '<button type="button" data-v="' + k + '"' + (S.set.cur === k ? ' class="on"' : '') + '>' + k + '</button>'; }).join('') + '</span></div>';
    $$('#s-cur button').forEach(function (b) { b.onclick = function () { S.set.cur = b.getAttribute('data-v'); save(); renderSet(); renderAll(); }; });
    $('#s-data').innerHTML = (canImport() ? rowB('import', 'Bring in a bank statement', 's-imp', false, 'A CSV or spreadsheet from your banking app') : '') + rowB('copy', 'Copy your spending', 's-copy', false, 'As a spreadsheet, to paste anywhere') + rowB('edit', 'Rename a group', 's-ren') + rowB('delete', 'Start again', 's-wipe', true);
    var imp = $('#s-imp'); if (imp) imp.onclick = importStatement;
    $('#s-copy').onclick = function () {
      var rows = [['Date', 'Paid to or from', 'Category', 'Amount', 'Note']].concat(S.tx.slice().sort(byNew).map(function (t) { var c = catOf(t.cat); return [t.d, t.payee || '', t.cat === 'income' ? 'Ready to assign' : c ? c.name : '', t.amt.toFixed(2), t.note || '']; }));
      $('#tx-text').value = rows.map(function (r) { return r.map(function (v) { v = String(v); return /[",\\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\\n');
      UI.sheet('sh-text');
    };
    $('#s-ren').onclick = function () { menu('Rename a group', S.groups.map(function (g) { return { i: 'edit', t: g.name, later: true, on: function () { nameSheet({ t: 'Rename group', rename: true, group: g.id }); } }; })); };
    $('#s-wipe').onclick = function () {
      ask({ t: 'Start again?', p: 'This clears every payment, bill and plan on this phone. You can undo it straight after.', ok: 'Start again', danger: true, onOk: function () {
        var keep = clone(S); S.tx = []; S.assign = {}; S.bills = []; S.groups.forEach(function (g) { g.cats.forEach(function (c) { delete c.target; }); }); save(); UI.pop(); renderAll();
        UI.toast('Cleared', { undo: function () { S = keep; save(); renderAll(); }, ms: 6000 });
      } });
    };
  }
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { if (!ok) UI.toast('Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };

  /* ---------- bringing in a bank statement ---------- */
  var canImport = function () { return !!(host && typeof host.importRows === 'function'); };
  var FIELDS = [
    { id: 'date', label: 'Date', type: 'date', need: true, hints: ['date', 'transaction date', 'posted date', 'booking date', 'completed date', 'value date', 'started date'] },
    { id: 'payee', label: 'Paid to or from', type: 'text', need: true, hints: ['description', 'payee', 'merchant', 'name', 'details', 'narrative', 'counter party', 'transaction description'] },
    { id: 'amount', label: 'Amount', type: 'number', need: false, hints: ['amount', 'value', 'amount (gbp)', 'transaction amount', 'local amount'] },
    { id: 'out', label: 'Money out', type: 'number', need: false, hints: ['money out', 'paid out', 'debit', 'debit amount', 'withdrawals', 'out'] },
    { id: 'in', label: 'Money in', type: 'number', need: false, hints: ['money in', 'paid in', 'credit', 'credit amount', 'deposits', 'in'] },
    { id: 'category', label: 'Category', type: 'text', need: false, hints: ['category', 'spending category', 'tag'] },
    { id: 'note', label: 'Note', type: 'text', need: false, hints: ['notes', 'note', 'memo', 'reference'] }
  ];
  function dayOf(v) {
    if (v == null || v === '') return null; var s = String(v).trim(), m;
    if ((m = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(s))) return m[1] + '-' + m[2] + '-' + m[3];
    if ((m = /^(\\d{1,2})[\\/.\\-](\\d{1,2})[\\/.\\-](\\d{2,4})/.exec(s))) { var y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return ymd(new Date(y, +m[2] - 1, +m[1])); }
    var t = Date.parse(s); return isFinite(t) ? ymd(new Date(t)) : null;
  }
  function addRows(rows) {
    var have = {}; S.tx.forEach(function (t) { have[t.d + '|' + t.amt + '|' + (t.payee || '').toLowerCase()] = 1; });
    var named = {}; cats().forEach(function (c) { named[c.name.toLowerCase()] = c.id; });
    var memo = payeeMemo(), n = 0, base = Date.now();
    (rows || []).slice(0, 20000).forEach(function (r, i) {
      if (!r || typeof r !== 'object') return;
      var keys = Object.keys(r), pick = function (re, not) { var k = keys.filter(function (x) { return re.test(x) && !(not && not.test(x)); })[0]; return k == null ? null : r[k]; };
      var d = dayOf(pick(/date|day|when|posted/i)); if (!d) return;
      var payee = String(pick(/payee|desc|merchant|name|detail|narr|counter|who|shop|store|where/i, /date|amount|categ|note|memo/i) || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
      var amt = num(pick(/amount|value|total|^amt$|price|cost/i, /out|debit|credit|paid|^in$/i));
      if (amt == null) { var o = num(pick(/out|debit|withdraw|spent/i)), ii = num(pick(/^in$|money.?in|credit|deposit|paid.?in|received/i)); if (o == null && ii == null) return; amt = (ii || 0) - Math.abs(o || 0); }
      amt = r2(amt); if (!amt) return;
      var key = d + '|' + amt + '|' + payee.toLowerCase(); if (have[key]) return; have[key] = 1;
      var cn = String(pick(/categ|tag|^type$/i) || '').trim().toLowerCase(), cat = named[cn] || null;
      if (!cat) cat = amt > 0 ? 'income' : memo[payee.toLowerCase()] && memo[payee.toLowerCase()] !== 'income' ? memo[payee.toLowerCase()] : null;
      S.tx.push({ id: uid(), at: base + i, d: d, amt: amt, cat: cat, payee: payee || (amt > 0 ? 'Money in' : 'Spending'), note: String(pick(/note|memo/i) || '').slice(0, 80) });
      n++;
    });
    return n;
  }
  async function importStatement() {
    if (!canImport()) return;
    var r = null;
    try { r = await host.importRows({ what: 'your bank statement', from: 'In your banking app, open your transactions or statements and export them as a CSV or spreadsheet. Choose the file here, or copy the rows and paste them.', fields: FIELDS }); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.rows)) return;
    var n = addRows(r.rows); save(); renderAll();
    var loose = S.tx.filter(function (t) { return !t.cat; }).length;
    UI.toast(n ? plural(n, 'payment') + ' brought in' + (loose ? '. Give the new ones a category from the plan' : '') : 'Nothing new to bring in', { ms: 5000 });
  }
  // rows brought in while the app was being made
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0;
    lists.forEach(function (l) { n += addRows(l && l.rows); });
    if (n) setTimeout(function () { UI.toast(plural(n, 'payment') + ' brought in'); }, 600);
  }

  /* ---------- an example month, only for a preview ---------- */
  function demo() {
    var seed = 11, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var id = {}; cats().forEach(function (c) { id[c.name] = c.id; });
    var now = today(), at = 0, mm = mOf(now);
    var add = function (d, amt, cat, payee, note, start) { if (d > now) return; var t = { id: uid(), at: ++at, d: d, amt: r2(amt), cat: cat, payee: payee, note: note || '' }; if (start) t.start = 1; S.tx.push(t); };
    var plan = { 'Rent or mortgage': 795, 'Council tax': 128, 'Energy': 85, 'Phone and internet': 54, 'Subscriptions': 22.98, 'Groceries': 290, 'Eating out': 85, 'Transport': 95, 'Personal care': 30, 'Clothes': 40, 'Going out': 55, 'Hobbies': 50, 'Gifts': 50, 'Rainy day fund': 200, 'Holiday': 110 };
    var start = mAdd(mm, -4);
    add(start + '-01', 84.6, 'income', 'Starting balance', '', true);
    for (var k = 0; k <= 4; k++) {
      var m = mAdd(start, k), dec = m.slice(5) === '12', last = k === 4;
      var D = function (d) { return m + '-' + (d < 10 ? '0' : '') + d; };
      add(D(1), 2040, 'income', 'Salary');
      add(D(1), -795, id['Rent or mortgage'], 'Rent'); add(D(3), -128, id['Council tax'], 'Council tax'); add(D(12), -85, id['Energy'], 'Energy');
      add(D(18), -32, id['Phone and internet'], 'Phone'); add(D(7), -22, id['Phone and internet'], 'Broadband');
      add(D(5), -10.99, id['Subscriptions'], 'TV streaming'); add(D(9), -11.99, id['Subscriptions'], 'Music streaming');
      add(D(2), -68, id['Transport'], 'Monthly bus pass'); add(D(20), -29.99, id['Hobbies'], 'Gym');
      for (var w = 0; w < 4; w++) {
        var sd = 2 + w * 7;
        add(D(sd), -(48 + Math.round(rnd() * 2400) / 100), id['Groceries'], 'Supermarket');
        if (rnd() < .7) add(D(sd + 3), -(3.5 + Math.round(rnd() * 800) / 100), id['Groceries'], 'Corner shop');
        if (rnd() < .7) add(D(sd + 1), -(3.2 + Math.round(rnd() * 150) / 100), id['Eating out'], 'Café', rnd() < .3 ? 'With Sam' : '');
        if (rnd() < .5) add(D(sd + 4), -(14 + Math.round(rnd() * 1600) / 100), id['Eating out'], rnd() < .5 ? 'Pizza place' : 'Noodle bar');
        if (rnd() < .4) add(D(sd + 5), -(9 + Math.round(rnd() * 2000) / 100), id['Going out'], rnd() < .5 ? 'Cinema' : 'Pub');
        if (rnd() < .3) add(D(sd + 2), -(4.6 + Math.round(rnd() * 900) / 100), id['Transport'], 'Train');
      }
      add(D(10), -(6.4 + Math.round(rnd() * 600) / 100), id['Personal care'], 'Pharmacy');
      if (k % 2 === 0) add(D(23), -18, id['Personal care'], 'Barber');
      if (k === 1 || k === 3) add(D(15), -(32 + Math.round(rnd() * 2600) / 100), id['Clothes'], 'Clothes shop');
      add(D(17), -(8.99 + Math.round(rnd() * 800) / 100), id['Hobbies'], 'Bookshop');
      if (dec) { add(D(6), -34.5, id['Gifts'], 'Toy shop', 'For Mia'); add(D(11), -28, id['Gifts'], 'Bookshop', 'Mum'); add(D(13), -42, id['Gifts'], 'Department store', 'Dad'); }
      else if (rnd() < .6) add(D(21), -(12 + Math.round(rnd() * 1600) / 100), id['Gifts'], 'Card shop');
    }
    // this month: a dinner out that tips Eating out over, so the plan shows how to cover it
    add(now, -38.4, id['Eating out'], 'Noodle bar', 'Friday dinner');
    // past months were given what they needed, rounded up; this month has the plan; savings get theirs every month
    for (var j = 0; j <= 4; j++) {
      var mj = mAdd(start, j), cur = j === 4; S.assign[mj] = {};
      cats().forEach(function (c) {
        var n = c.name, v;
        if (n === 'Rainy day fund') v = 200; else if (n === 'Holiday') v = cur ? 60 : 110;
        else if (cur) v = n === 'Gifts' && mj.slice(5) === '12' ? 140 : plan[n] || 0;
        else v = Math.ceil(spentIn(mj, c.id) / 5) * 5;
        if (v) S.assign[mj][c.id] = v;
      });
    }
    // whatever is left over went to the rainy day fund, leaving a little ready to assign
    var spare = ready(mm); S.assign[start][id['Rainy day fund']] = r2(200 + spare - 46.85);
    S.groups.forEach(function (g) { g.cats.forEach(function (c) { if (c.name === 'Rainy day fund') c.target = { kind: 'month', amt: 200 }; if (c.name === 'Holiday') c.target = { kind: 'by', amt: 900, by: mAdd(mm, 6) }; }); });
    var bill = function (name, amt, day, cat) { var d = mm + '-' + (day < 10 ? '0' : '') + day; if (d <= now) d = step(d, 'month', day); S.bills.push({ id: uid(), name: name, amt: amt, next: d, dom: day, every: 'month', cat: id[cat] || null }); };
    bill('Rent', 795, 1, 'Rent or mortgage'); bill('Council tax', 128, 3, 'Council tax'); bill('Energy', 85, 12, 'Energy'); bill('Phone', 32, 18, 'Phone and internet'); bill('Broadband', 22, 7, 'Phone and internet');
    bill('TV streaming', 10.99, 5, 'Subscriptions'); bill('Music streaming', 11.99, 9, 'Subscriptions'); bill('Gym', 29.99, 20, 'Hobbies');
    S.bills.push({ id: uid(), name: 'TV licence', amt: 174.5, next: (+mm.slice(0, 4) + 1) + '-04-01', dom: 1, every: 'year', cat: id['Subscriptions'] });
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.tx.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  function renderAll() {
    renderPlan();
    var t = UI.top(); if (t === 'tx') renderTx(); else if (t === 'rp') renderReports(); else if (t === 'bl') renderBills(); else if (t === 'set') renderSet();
    if (CV.id && $('#sh-cat').classList.contains('is-open')) renderCat();
  }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-i]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-i')); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-back]').forEach(function (b) { b.innerHTML = icon('back'); b.setAttribute('aria-label', 'Back'); b.onclick = function () { UI.pop(); }; });
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openAdd(null, 'out'); }; });
  $('#open-set').innerHTML = icon('settings'); $('#open-set').onclick = function () { renderSet(); UI.push('set'); };
  $('#bill-add').innerHTML = icon('add'); $('#bill-add').onclick = function () { openBill(null, ''); };
  $('#m-prev').innerHTML = icon('back'); $('#m-next').innerHTML = icon('forward'); $('#r-prev').innerHTML = icon('back'); $('#r-next').innerHTML = icon('forward');
  $('#ad-save').onclick = saveAdd;
  $('#tx-in').innerHTML = icon('import'); $('#tx-in').onclick = importStatement; $('#tx-in').hidden = !canImport();
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'tx') renderTx(); else if (to === 'rp') { RV.m = V.m <= mOf(today()) ? V.m : mOf(today()); renderReports(); } else if (to === 'bl') renderBills(); else renderPlan();
      UI.show(to);
    };
  });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); renderAll(); } });
  renderPlan(); UI.show('pl');
})();
<\/script>
<!--IDEAS: Split one payment across two categories | Show how many days are left until payday | Add a monthly note on what went well-->
</body>
</html>
`;export{e as default};