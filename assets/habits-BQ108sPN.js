var e=`<!doctype html>
<!-- NAME: Habits
IDEA: Tick off today's habits in one tap, and count the days since you quit.
SHORT: Tick off your habits each day
PALETTE: #f0f8f4, #1e7a5a, #ffffff, #111815, #f27a2b
MODEL: Habit Tracker, HabitKit, Streaks, I Am Sober -->
<html lang="en" data-seed="#1e7a5a" data-mood="light" data-corners="round" data-density="airy" data-setlook="cards" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f0f8f4">
<title>Habits</title>
<script type="application/json" id="ui-features">
[
{
"id": "week",
"label": "Your week",
"say": "The last seven days as rings at the top",
"icon": "calendar",
"hide": "#week"
},
{
"id": "sum",
"label": "Today's ring",
"say": "A ring that fills as you tick off the day",
"icon": "target",
"hide": "#sum"
},
{
"id": "quit",
"label": "Quitting things",
"say": "Count the days since you stopped something",
"icon": "flag",
"hide": "#quit-sec, #first-quit, #e-kind-wrap"
},
{
"id": "stats",
"label": "Progress and awards",
"say": "Weeks, months and a year of your habits",
"icon": "trophy",
"hide": "[data-tab=stats]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(17, 24, 21, .04), 0 8px 24px rgba(17, 24, 21, .07); }
.hb-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }

/* the title row, with its buttons beside the title */
.hb-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.hb-top .ui-largetitle { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.hb-rbtn { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); box-shadow: 0 6px 16px color-mix(in srgb, var(--accent) 32%, transparent); transition: transform var(--t-tick) var(--ease); }
.hb-rbtn:active { transform: scale(.9); transition-duration: 60ms; }
.hb-rbtn svg.ui-i { width: 24px; height: 24px; }

/* the last seven days */
.hb-week { display: grid; grid-template-columns: repeat(7, 1fr); padding: 14px calc(var(--side) - 6px) 0; }
.hb-day { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 4px 0; }
.hb-day > b { font: 600 12px/16px var(--ui-font); color: var(--ink3); }
.hb-day .hb-dr { position: relative; width: 40px; height: 40px; display: grid; place-items: center; transition: transform var(--t-tick) var(--ease); }
.hb-day:active .hb-dr { transform: scale(.9); transition-duration: 60ms; }
.hb-day .hb-dr span { position: relative; font: 600 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.hb-day.sel > b { color: var(--accent); font-weight: 800; }
.hb-day.sel .hb-dr::before { content: ""; position: absolute; inset: 5px; border-radius: 50%; background: var(--accent); }
.hb-day.sel .hb-dr span { color: var(--accent-ink); }
svg.hb-r { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
svg.hb-r circle { fill: none; }
svg.hb-r .t { stroke: var(--fill); }
svg.hb-r .b { stroke: var(--accent); stroke-linecap: round; transition: stroke-dashoffset 520ms var(--ease); }

/* today's summary */
.hb-sum { position: relative; display: flex; align-items: center; gap: 18px; margin: 18px var(--side) 0; padding: 18px 18px 18px 20px; border-radius: var(--r-card); background: var(--accent); color: var(--accent-ink); overflow: hidden; }
.hb-sum .rg { position: relative; width: 78px; height: 78px; flex: none; display: grid; place-items: center; }
.hb-sum .rg svg.hb-r .t { stroke: color-mix(in srgb, var(--accent-ink) 22%, transparent); }
.hb-sum .rg svg.hb-r .b { stroke: var(--accent-ink); }
.hb-sum .rg b { position: relative; font: 800 21px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.hb-sum .rg b small { font: 700 13px/1 var(--ui-font); opacity: .7; }
.hb-sum h2 { font: 800 21px/26px var(--ui-display); letter-spacing: -0.015em; margin: 0; color: var(--accent-ink); }
.hb-sum p { font: 500 14px/19px var(--ui-font); margin: 4px 0 0; color: color-mix(in srgb, var(--accent-ink) 84%, transparent); }
.hb-sum .art { position: absolute; right: -18px; bottom: -22px; width: 132px; height: 112px; pointer-events: none; opacity: .95; }
.hb-sum .txt { position: relative; z-index: 1; min-width: 0; padding-right: 58px; }
.hb-sum p.run { display: flex; align-items: center; gap: 5px; margin-top: 8px; font-weight: 700; color: var(--accent-ink); }
.hb-sum p.run span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-sum p.run svg.ui-i { width: 16px; height: 16px; flex: none; color: #ffd56b; }

/* a habit's card, with its months as squares */
.hb-sec { margin-top: 30px; }
.hb-sechead { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.hb-sechead h2 { font: 800 20px/25px var(--ui-display); letter-spacing: -0.015em; margin: 0; }
.hb-sechead span { font: 500 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.hb-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 0 var(--side); }
@media (min-width: 760px) { .hb-list { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.hb-card { display: block; width: 100%; padding: 14px 14px 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: left; cursor: pointer; transition: transform var(--t-tick) var(--ease), opacity var(--t-row) linear; }
.hb-card:active { transform: scale(.985); transition-duration: 60ms; }
.hb-card.off { opacity: .55; }
.hb-row { display: flex; align-items: center; gap: 12px; }
.hb-ic { width: 44px; height: 44px; border-radius: 14px; flex: none; display: grid; place-items: center; background: var(--hc-soft); color: var(--hc); }
.hb-ic svg.ui-i { width: 23px; height: 23px; }
.hb-name { display: block; font: 700 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-sub { display: flex; align-items: center; gap: 4px; margin-top: 2px; font: 500 13px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.hb-sub svg.ui-i { width: 15px; height: 15px; color: var(--hc); }
.hb-sub b { color: var(--hc); font-weight: 700; }
.hb-check { position: relative; width: 46px; height: 46px; border-radius: 15px; flex: none; margin-left: auto; display: grid; place-items: center; color: var(--hc); background: var(--hc-soft); transition: background var(--t-row) var(--ease), color var(--t-row) var(--ease), transform var(--t-tick) var(--ease); }
.hb-check:active { transform: scale(.88); transition-duration: 70ms; }
.hb-check svg.ui-i { width: 24px; height: 24px; stroke-width: 2.4; }
.hb-check b { font: 800 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.hb-card.done .hb-check { background: var(--hc); color: #fff; }
.hb-card.pop .hb-check { animation: hb-pop 440ms var(--ease); }
@keyframes hb-pop { 40% { transform: scale(1.16); } 100% { transform: scale(1); } }
.hb-heat { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, auto); gap: 3px; margin-top: 14px; }
.hb-heat i { display: block; aspect-ratio: 1; border-radius: 3px; background: var(--hc-faint); }
.hb-heat i.d { background: var(--hc); }
.hb-heat i.x { background: transparent; }
.hb-heat i.now { border-radius: 50%; }
.hb-heat.big { margin-top: 0; }

/* quitting */
.hb-quit { display: block; width: 100%; padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: left; transition: transform var(--t-tick) var(--ease); }
.hb-quit:active { transform: scale(.985); transition-duration: 60ms; }
.hb-qn { display: flex; align-items: baseline; gap: 8px; margin-top: 14px; }
.hb-qn b { font: 800 46px/1 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; color: var(--ink); }
.hb-qn span { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.hb-qn em { margin-left: auto; font: 700 15px/20px var(--ui-font); font-style: normal; color: var(--hc); }
.hb-medals { display: flex; gap: 4px; margin-top: 12px; }
.hb-medal { flex: 1; min-width: 0; text-align: center; }
.hb-medal svg { width: 100%; max-width: 42px; height: auto; display: block; margin: 0 auto; }
.hb-medal span { display: block; font: 600 10px/13px var(--ui-font); color: var(--ink3); margin-top: 4px; white-space: nowrap; }
.hb-medal.got span { color: var(--ink2); }
.hb-medal.next span { color: var(--hc); }

/* first open */
.hb-first { padding: 4px var(--side) 0; text-align: center; }
.hb-first .art { width: 220px; height: 170px; display: block; margin: 0 auto; }
.hb-first h2 { font: 800 26px/31px var(--ui-display); letter-spacing: -0.02em; margin: 6px 0 0; }
.hb-first p { font: 400 16px/22px var(--ui-font); color: var(--ink2); margin: 8px auto 0; max-width: 310px; }
.hb-first .acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
.hb-pop { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
@media (min-width: 760px) { .hb-pop { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.hb-popr { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 12px 12px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; transition: transform var(--t-tick) var(--ease); }
.hb-popr:active { transform: scale(.985); transition-duration: 60ms; }
.hb-popr .add { margin-left: auto; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); flex: none; }

/* progress */
.hb-seg { padding: 14px var(--side) 0; }
.hb-figs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 16px var(--side) 0; padding: 16px 6px; background: var(--surface); border-radius: 22px; box-shadow: var(--lift); }
.hb-fig { text-align: center; min-width: 0; }
.hb-fig + .hb-fig { border-left: 1px solid var(--line); }
.hb-fig b { display: block; font: 800 22px/26px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.hb-fig span { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.hb-panel { margin: 0 var(--side); padding: 16px; background: var(--surface); border-radius: 22px; box-shadow: var(--lift); }
.hb-bars { display: flex; align-items: flex-end; gap: 6px; height: 150px; padding-top: 6px; }
.hb-bar { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 6px; }
.hb-bar i { display: block; width: 100%; max-width: 30px; border-radius: 7px 7px 4px 4px; background: var(--accent); min-height: 4px; transition: height 520ms var(--ease); }
.hb-bar i.low { background: var(--accent-soft); }
.hb-bar span { font: 600 11px/14px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.hb-bar.now span { color: var(--accent); }
.hb-axis { display: flex; justify-content: space-between; font: 500 11px/14px var(--ui-font); color: var(--ink3); margin-bottom: 8px; }
.hb-grid { display: grid; gap: 12px 5px; align-items: center; }
.hb-grid .h { display: flex; align-items: center; gap: 8px; min-width: 0; font: 600 13px/17px var(--ui-font); cursor: pointer; }
.hb-grid .h > span { min-width: 0; }
.hb-grid .h b { display: block; font: inherit; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-grid .h small { display: block; font: 600 12px/15px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.hb-grid .h i { width: 26px; height: 26px; border-radius: 8px; flex: none; display: grid; place-items: center; background: var(--hc-soft); color: var(--hc); }
.hb-grid .h i svg.ui-i { width: 15px; height: 15px; }
.hb-grid .c { width: 20px; height: 20px; border-radius: 6px; background: var(--hc-faint); justify-self: center; }
.hb-grid .c.d { background: var(--hc); }
.hb-grid .c.n { background: transparent; box-shadow: inset 0 0 0 1.5px var(--fill); }
.hb-grid .w { font: 600 11px/14px var(--ui-font); color: var(--ink3); text-align: center; }
.hb-grid .p { font: 700 13px/18px var(--ui-font); text-align: right; font-variant-numeric: tabular-nums; color: var(--ink2); }
.hb-year { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, auto); gap: 3px; }
.hb-year i { display: block; aspect-ratio: 1; border-radius: 3px; background: var(--fill); }
.hb-year i.l1 { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); }
.hb-year i.l2 { background: color-mix(in srgb, var(--accent) 58%, var(--surface)); }
.hb-year i.l3 { background: var(--accent); }
.hb-year i.x { background: transparent; }
.hb-key { display: flex; align-items: center; justify-content: flex-end; gap: 4px; margin-top: 10px; font: 500 11px/14px var(--ui-font); color: var(--ink3); }
.hb-key i { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
.hb-awards { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); gap: 16px 8px; }
.hb-award { text-align: center; min-width: 0; }
.hb-award svg { width: 100%; max-width: 62px; height: auto; display: block; margin: 0 auto; }
.hb-award b { display: block; font: 700 12px/15px var(--ui-font); margin-top: 6px; }
.hb-award span { display: block; font: 500 11px/14px var(--ui-font); color: var(--ink3); margin-top: 1px; }
.hb-award.locked svg { filter: grayscale(1); opacity: .3; }

/* one habit */
.hb-dethead { display: flex; align-items: center; gap: 14px; padding: 4px var(--side) 0; }
.hb-dethead .hb-ic { width: 58px; height: 58px; border-radius: 18px; }
.hb-dethead .hb-ic svg.ui-i { width: 30px; height: 30px; }
.hb-dethead h1 { margin: 0; overflow-wrap: anywhere; }
.hb-dethead p { margin: 3px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.hb-hero { margin: 20px var(--side) 0; padding: 20px; border-radius: 24px; background: var(--hc); color: #fff; position: relative; overflow: hidden; }
.hb-hero .n { display: flex; align-items: baseline; gap: 10px; }
.hb-hero .n b { font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.hb-hero .n span { font: 700 17px/22px var(--ui-font); opacity: .9; }
.hb-hero p { margin: 8px 0 0; font: 500 14px/19px var(--ui-font); opacity: .86; position: relative; }
.hb-hero .fl { position: absolute; right: 14px; top: 14px; width: 70px; height: 70px; opacity: .22; }
.hb-hero .fl svg.ui-i { width: 70px; height: 70px; stroke-width: 1.6; }
.hb-hero .bar { height: 8px; border-radius: 4px; background: rgba(255, 255, 255, .25); margin-top: 16px; overflow: hidden; position: relative; }
.hb-hero .bar i { display: block; height: 100%; border-radius: 4px; background: #fff; transition: width 600ms var(--ease); }
.hb-detfigs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 14px var(--side) 0; padding: 14px 4px; background: var(--surface); border-radius: 22px; box-shadow: var(--lift); }
.hb-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px var(--side) 0; }
.hb-msgrid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px 6px; }
.hb-msgrid .hb-medal svg { max-width: 48px; }
.hb-msgrid .hb-medal span { font-size: 11px; line-height: 14px; white-space: normal; }
#habit, #quit { --accent: var(--hc); --accent-soft: var(--hc-soft); --accent-ink: #fff; }

/* making a habit */
.hb-colors { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
.hb-colors button { aspect-ratio: 1; border-radius: 50%; transition: transform var(--t-tick) var(--ease), box-shadow var(--t-tick) linear; }
.hb-colors button:active { transform: scale(.9); }
.hb-colors button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px currentColor; }
.hb-icons { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
.hb-icons button { aspect-ratio: 1; border-radius: 14px; display: grid; place-items: center; background: var(--fill); color: var(--ink2); transition: background var(--t-tick) linear, color var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.hb-icons button:active { transform: scale(.92); }
.hb-icons button.on { background: var(--hc-soft); color: var(--hc); box-shadow: inset 0 0 0 2px var(--hc); }
.hb-days { display: flex; gap: 6px; padding: 12px var(--side) 0; }
.hb-days .ui-chip { flex: 1; justify-content: center; padding: 0; height: 40px; }
.hb-sugg { display: flex; gap: 8px; overflow-x: auto; padding: 0 var(--side) 4px; scrollbar-width: none; }
.hb-sugg::-webkit-scrollbar { display: none; }
.hb-sugg .ui-chip { flex: none; white-space: nowrap; }
.hb-money { display: flex; align-items: center; gap: 8px; padding: 0 var(--side); }
.hb-money span { font: 600 17px/22px var(--ui-font); color: var(--ink2); }
.hb-money input { flex: 1; }
#e-name { width: 100%; border: 0; outline: 0; background: none; font: 400 17px/22px var(--ui-font); color: var(--ink); padding: 0; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <header class="ui-nav float" id="home-nav">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title" id="home-navt">Today</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-add aria-label="New habit"></button></div>
    </header>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-top"><div style="min-width:0"><h1 class="ui-largetitle" id="home-title">Today</h1><p id="home-date"></p></div><button class="hb-rbtn" type="button" data-add aria-label="New habit"></button></div>
        <div id="home-body">
          <div class="hb-week" id="week"></div>
          <div class="hb-sum" id="sum"></div>
          <div class="hb-sec" id="build-sec"><div class="hb-sechead"><h2>Habits</h2><span id="build-count"></span></div><div class="hb-list" id="cards"></div></div>
          <div class="hb-sec" id="quit-sec"><div class="hb-sechead"><h2>Quitting</h2><span id="quit-count"></span></div><div class="hb-list" id="quits"></div></div>
          <div style="height:24px"></div>
        </div>
        <div id="first" hidden>
          <div class="hb-first"><div id="first-art"></div><h2>Start your first habit</h2><p>Build something up a little at a time, or count the days since you stopped something.</p>
            <div class="acts"><button class="ui-btn" type="button" id="first-build">Build a habit</button><button class="ui-btn tinted" type="button" id="first-quit">Quit a habit</button></div></div>
          <div class="hb-sec"><div class="hb-sechead"><h2>Popular habits</h2><span>One tap to add</span></div><div class="hb-pop" id="popular"></div></div>
          <div style="height:24px"></div>
        </div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="done"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="stats"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="stats" hidden>
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title">Progress</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-top"><div><h1 class="ui-largetitle">Progress</h1><p id="st-sub"></p></div></div>
        <div class="hb-seg"><div class="ui-seg" id="st-period"><button type="button" data-v="7">7 days</button><button type="button" data-v="30">30 days</button><button type="button" data-v="365">Year</button></div></div>
        <div id="st-body">
          <div class="hb-figs" id="st-figs"></div>
          <div class="hb-sec"><div class="hb-sechead"><h2 id="st-bars-t">Each day</h2><span id="st-bars-s"></span></div><div class="hb-panel"><div class="hb-bars" id="st-bars"></div></div></div>
          <div class="hb-sec"><div class="hb-sechead"><h2>This week</h2><span>Tap a habit for more</span></div><div class="hb-panel"><div class="hb-grid" id="st-grid"></div></div></div>
          <div class="hb-sec"><div class="hb-sechead"><h2>Last 6 months</h2><span id="st-year-s"></span></div><div class="hb-panel"><div class="hb-year" id="st-year"></div><div class="hb-key">Less <i style="background:var(--fill)"></i><i style="background:color-mix(in srgb,var(--accent) 30%,var(--surface))"></i><i style="background:color-mix(in srgb,var(--accent) 58%,var(--surface))"></i><i style="background:var(--accent)"></i> More</div></div></div>
        </div>
        <div class="hb-sec"><div class="hb-sechead"><h2>Achievements</h2><span id="aw-n"></span></div><div class="hb-panel"><div class="hb-awards" id="awards"></div></div></div>
        <div style="height:24px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="done"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="stats"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- a habit being built -->
  <section class="ui-screen" id="habit" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title" id="h-nav"></div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" id="h-edit">Edit</button></div>
    </header>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-dethead"><span class="hb-ic" id="h-ic"></span><div style="min-width:0"><h1 class="ui-title1" id="h-name"></h1><p id="h-freq"></p></div></div>
        <div class="hb-hero"><span class="fl" id="h-fl"></span><div class="n"><b id="h-streak">0</b><span id="h-streak-l"></span></div><p id="h-next"></p><div class="bar"><i id="h-bar"></i></div></div>
        <div class="hb-detfigs" id="h-figs"></div>
        <div class="hb-sec"><div class="hb-sechead"><h2>Last 6 months</h2><span id="h-heat-s"></span></div><div class="hb-panel" id="h-heat"></div></div>
        <div class="hb-sec"><div class="hb-sechead"><h2>History</h2><span>Tap a day to change it</span></div><div class="hb-panel" style="padding:8px 4px 6px"><div id="h-cal"></div></div></div>
        <div class="hb-sec"><div class="hb-sechead"><h2>By day of the week</h2></div><div class="hb-panel"><div class="hb-bars" id="h-wd" style="height:120px"></div></div></div>
        
      </div>
    </div>
    <div class="ui-bar clear"><button class="ui-btn block" type="button" id="h-done"></button></div>
  </section>

  <!-- a habit being quit -->
  <section class="ui-screen" id="quit" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title" id="q-nav"></div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" id="q-edit">Edit</button></div>
    </header>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-dethead"><span class="hb-ic" id="q-ic"></span><div style="min-width:0"><h1 class="ui-title1" id="q-name"></h1><p id="q-since"></p></div></div>
        <div class="hb-hero"><div class="n"><b id="q-days">0</b><span id="q-days-l"></span></div><p id="q-clock"></p><div class="bar"><i id="q-bar"></i></div><p id="q-ms" style="margin-top:8px"></p></div>
        <div class="hb-acts"><button class="ui-btn tinted" type="button" id="q-urge">I rode out an urge</button><button class="ui-btn gray" type="button" id="q-slip">I slipped</button></div>
        <div class="hb-detfigs" id="q-figs"></div>
        <div class="hb-sec"><div class="hb-sechead"><h2>Milestones</h2><span id="q-ms-n"></span></div><div class="hb-panel"><div class="hb-msgrid" id="q-medals"></div></div></div>
        <div class="hb-sec"><div class="hb-sechead"><h2>Days free</h2></div><div class="hb-panel" style="padding:8px 4px 6px"><div id="q-cal"></div></div></div>
        <div class="hb-sec"><div class="hb-sechead"><h2>Slips</h2></div><div class="ui-list" id="q-slips" style="box-shadow:var(--lift);border-radius:22px"></div></div>
        <div style="height:32px"></div>
      </div>
    </div>
  </section>

</div>

<!-- make or change a habit -->
<div class="ui-sheet full" id="edit" hidden role="dialog" aria-label="Habit">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-title">New habit</h2><button class="ui-navbtn strong" type="button" id="e-save">Add</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" id="e-kind-wrap" style="margin-top:6px"><div class="ui-seg" id="e-kind"><button type="button" data-v="build">Build a habit</button><button type="button" data-v="quit">Quit a habit</button></div></div>
    <div class="ui-section" style="margin-top:18px" id="e-sugg-wrap"><div class="hb-sugg" id="e-sugg"></div></div>
    <div class="ui-section" style="margin-top:14px"><div class="ui-list"><label class="ui-row"><span class="hb-ic" id="e-ic" style="width:36px;height:36px;border-radius:11px"></span><span class="ui-row-main"><input id="e-name" type="text" maxlength="40" autocomplete="off"></span></label></div></div>
    <div class="ui-section" style="margin-top:26px"><div class="ui-section-head"><h3 class="ui-headline">Colour</h3></div><div class="hb-colors" id="e-colors"></div></div>
    <div class="ui-section" style="margin-top:26px"><div class="ui-section-head"><h3 class="ui-headline">Icon</h3></div><div class="hb-icons" id="e-icons"></div></div>
    <div class="ui-section" style="margin-top:26px" id="e-build">
      <div class="ui-section-head"><h3 class="ui-headline">How often</h3></div>
      <div class="ui-pad"><div class="ui-seg" id="e-freq"><button type="button" data-v="daily">Every day</button><button type="button" data-v="days">Some days</button><button type="button" data-v="weekly">Times a week</button></div></div>
      <div class="hb-days" id="e-days"></div>
      <div class="ui-section" style="margin-top:14px" id="e-times"><div class="ui-list"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Times a week</span></span><div class="ui-stepper"><button type="button" id="e-n-dn" aria-label="Fewer"></button><span id="e-n">3</span><button type="button" id="e-n-up" aria-label="More"></button></div></div></div></div>
    </div>
    <div class="ui-section" style="margin-top:26px" id="e-quit">
      <div id="e-when-wrap">
        <div class="ui-section-head"><h3 class="ui-headline">When was the last time?</h3></div>
        <div class="ui-pad"><div class="ui-chips" id="e-when"><button class="ui-chip" type="button" data-v="now">Today</button><button class="ui-chip" type="button" data-v="y">Yesterday</button><button class="ui-chip" type="button" data-v="pick">Pick a day</button></div></div>
        <div class="ui-pad" style="margin-top:12px" id="e-date-wrap"><input class="ui-input" id="e-date" type="date"></div>
      </div>
      <div class="ui-section-head" style="margin-top:24px"><h3 class="ui-headline">What it cost you a day</h3><span class="ui-footnote">Optional</span></div>
      <div class="hb-money"><span>£</span><input class="ui-input" id="e-cost" type="number" inputmode="decimal" min="0" step="0.01" placeholder="For money saved, like 5.50"></div>
    </div>
    <div class="ui-section" style="margin-top:36px" id="e-del-sec"><div class="ui-list"><button class="ui-row center" type="button" id="e-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete habit</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'habits:v2', DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var wd = function (k) { return (parse(k).getDay() + 6) % 7 + 1; }; // Monday 1 to Sunday 7
  var monday = function (k) { return add(k, 1 - wd(k)); };
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var today = function () { return ymd(new Date()); };
  var money = function (n) { return '£' + (n >= 100 ? Math.round(n).toLocaleString('en-GB') : n.toFixed(2)); };
  var ICONS = ['book', 'walk', 'dumbbell', 'leaf', 'drop', 'bed', 'pen', 'pill', 'heart', 'sun', 'nosmoke', 'glass', 'phone', 'target', 'moon', 'flame', 'clock', 'timer'];
  var COLORS = ['#1f9d6b', '#3b7bf0', '#8a63f2', '#e5508a', '#f27a2b', '#d99a00', '#0fa3b5', '#e5484d'];
  var WD = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  var POPULAR = [
    ['build', 'Drink 8 glasses of water', 'drop', '#3b7bf0'], ['build', 'Read 20 pages', 'book', '#8a63f2'], ['build', 'Walk 8,000 steps', 'walk', '#1f9d6b'],
    ['build', 'Stretch for 10 minutes', 'heart', '#e5508a'], ['build', 'In bed by 11', 'bed', '#0fa3b5'], ['build', 'Journal', 'pen', '#d99a00'],
    ['quit', 'Vaping', 'nosmoke', '#f27a2b'], ['quit', 'Phone in bed', 'phone', '#e5484d']
  ];
  var hexA = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  var tone = function (h) { var c = h.color || COLORS[0]; return '--hc:' + c + ';--hc-soft:' + hexA(c, .13) + ';--hc-faint:' + hexA(c, .09); };
  var paint = function (el, h) { var c = h.color || COLORS[0]; el.style.setProperty('--hc', c); el.style.setProperty('--hc-soft', hexA(c, .13)); el.style.setProperty('--hc-faint', hexA(c, .09)); };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.habits);
  if (fresh) S = { habits: [], done: {}, slips: {}, urges: {}, ach: {} };
  ['done', 'slips', 'urges', 'ach'].forEach(function (k) { S[k] = S[k] || {}; });
  var save = function () { UI.store.set(KEY, S); };
  // Their habits, if they typed some in while the app was being made (window.host.imported): one each, every day.
  if (fresh) {
    try {
      var guess = function (n) { n = n.toLowerCase(); return /water|drink|hydrat/.test(n) ? 'drop' : /read|book/.test(n) ? 'book' : /walk|step|run|jog/.test(n) ? 'walk' : /gym|lift|workout|train|exercise|push|press/.test(n) ? 'dumbbell' : /sleep|bed/.test(n) ? 'bed' : /meditat|breath|calm|yoga/.test(n) ? 'leaf' : /journal|write|diary/.test(n) ? 'pen' : /pill|vitamin|medic|tablet/.test(n) ? 'pill' : /phone|screen|social/.test(n) ? 'phone' : /sun|outside|morning/.test(n) ? 'sun' : 'target'; };
      (host && Array.isArray(host.imported) ? host.imported : []).forEach(function (list) {
        (list.rows || []).slice(0, 30).forEach(function (r) {
          var name = Object.keys(r).map(function (k) { return r[k]; }).filter(function (v) { return typeof v === 'string' && v.trim(); })[0];
          if (!name) return;
          var h = { id: uid(), name: String(name).trim().slice(0, 40), icon: guess(String(name)), color: COLORS[S.habits.length % COLORS.length], kind: 'build', freq: 'daily', days: [1, 2, 3, 4, 5], n: 3, start: today(), made: Date.now() };
          S.habits.push(h); S.done[h.id] = {};
        });
      });
      if (S.habits.length) save();
    } catch (e) { /* nothing brought */ }
  }
  if (fresh && !S.habits.length && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var t = today(), now = Date.now(), seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var mk = function (name, ic, kind, color, f) { var h = Object.assign({ id: uid(), name: name, icon: ic, kind: kind, color: color, start: add(t, -190), made: now - 190 * DAY }, f || {}); S.habits.push(h); S.done[h.id] = {}; return h; };
    var read = mk('Read 20 pages', 'book', 'build', '#8a63f2', { freq: 'daily' });
    for (var i = 1; i <= 11; i++) S.done[read.id][add(t, -i)] = 1;
    for (i = 13; i <= 190; i++) if (rnd() < (i > 120 ? 0.55 : 0.78)) S.done[read.id][add(t, -i)] = 1;
    var walk = mk('Walk 8,000 steps', 'walk', 'build', '#1f9d6b', { freq: 'daily' });
    for (i = 0; i <= 4; i++) S.done[walk.id][add(t, -i)] = 1;
    for (i = 6; i <= 190; i++) if (!(i > 100 && i < 112) && rnd() < 0.84) S.done[walk.id][add(t, -i)] = 1;
    var water = mk('Drink 8 glasses of water', 'drop', 'build', '#3b7bf0', { freq: 'daily', start: add(t, -80) });
    for (i = 2; i <= 80; i++) if (rnd() < (i > 50 ? 0.5 : 0.8)) S.done[water.id][add(t, -i)] = 1;
    var gym = mk('Gym', 'dumbbell', 'build', '#f27a2b', { freq: 'weekly', n: 3 });
    var mon = monday(t);
    [0, 2].forEach(function (d) { if (add(mon, d) <= t) S.done[gym.id][add(mon, d)] = 1; });
    for (var w = 1; w <= 27; w++) [0, 2, 4].forEach(function (d) { if (!(w % 6 === 4 && d === 4)) S.done[gym.id][add(mon, d - 7 * w)] = 1; });
    var med = mk('Meditate 10 minutes', 'leaf', 'build', '#0fa3b5', { freq: 'days', days: [1, 2, 3, 4, 5] });
    for (i = 1; i <= 190; i++) { var k = add(t, -i); if (wd(k) <= 5 && (i < 4 || rnd() < 0.82)) S.done[med.id][k] = 1; }
    var vape = mk('Vaping', 'nosmoke', 'quit', '#e5484d', { since: now - 62 * DAY, cost: 4.5 });
    S.slips[vape.id] = [now - 41 * DAY - 3 * 36e5, now - 26 * DAY + 2 * 36e5, now - 12 * DAY - 5.5 * 36e5];
    S.urges[vape.id] = []; for (i = 0; i < 18; i++) S.urges[vape.id].push(now - (i * 3.3 + 0.4) * DAY);
    S.urges[vape.id].sort();
  }

  /* ---------- the sums ---------- */
  var hById = function (id) { return S.habits.find(function (h) { return h.id === id; }); };
  var done = function (h, k) { return !!(S.done[h.id] && S.done[h.id][k]); };
  var due = function (h, k) { return h.freq === 'days' ? (h.days || []).indexOf(wd(k)) >= 0 : true; };
  var weekCount = function (h, k) { var m = monday(k), n = 0; for (var i = 0; i < 7; i++) if (done(h, add(m, i))) n++; return n; };
  function streak(h) {
    var t = today(), n = 0, k;
    if (h.freq === 'weekly') {
      k = monday(t); if (weekCount(h, k) >= h.n) n++;
      for (k = add(k, -7); k >= monday(h.start); k = add(k, -7)) { if (weekCount(h, k) >= h.n) n++; else break; }
      return n;
    }
    k = due(h, t) && !done(h, t) ? add(t, -1) : t;
    for (var i = 0; i < 1500 && k >= h.start; i++, k = add(k, -1)) { if (!due(h, k)) continue; if (done(h, k)) n++; else break; }
    return n;
  }
  function best(h) {
    var t = today(), run = 0, top = 0, k;
    if (h.freq === 'weekly') { for (k = monday(h.start); k <= t; k = add(k, 7)) { if (weekCount(h, k) >= h.n) { run++; top = Math.max(top, run); } else if (k !== monday(t)) run = 0; } return top; }
    for (k = h.start; k <= t; k = add(k, 1)) { if (!due(h, k)) continue; if (done(h, k)) { run++; top = Math.max(top, run); } else if (k !== t) run = 0; }
    return top;
  }
  // share of the due days done between two days; today only counts once it is done
  function rate(h, from, to) {
    var t = today(), dueN = 0, n = 0, k = from < h.start ? h.start : from;
    if (h.freq === 'weekly') { for (; k <= to; k = add(k, 1)) if (done(h, k)) n++; var weeks = Math.max(1, Math.round((parse(to) - parse(from < h.start ? h.start : from)) / DAY / 7 + 0.5)); return Math.min(1, n / (h.n * weeks)); }
    for (; k <= to; k = add(k, 1)) { if (!due(h, k) || (k === t && !done(h, k))) continue; dueN++; if (done(h, k)) n++; }
    return dueN ? n / dueN : 0;
  }
  var total = function (h) { return Object.keys(S.done[h.id] || {}).length; };
  var freqText = function (h) { return h.freq === 'weekly' ? plural(h.n, 'time') + ' a week' : h.freq === 'days' ? (h.days || []).length === 5 && (h.days || []).every(function (d) { return d <= 5; }) ? 'Weekdays' : (h.days || []).map(function (d) { return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d - 1]; }).join(', ') : 'Every day'; };
  var builds = function () { return S.habits.filter(function (h) { return h.kind === 'build'; }); };
  var quits = function () { return S.habits.filter(function (h) { return h.kind === 'quit'; }); };
  var dueOn = function (k) { return builds().filter(function (h) { return h.freq !== 'weekly' && due(h, k) && k >= h.start; }); };
  var dayFrac = function (k) { var hs = dueOn(k); return hs.length ? hs.filter(function (h) { return done(h, k); }).length / hs.length : 0; };
  // quitting
  var lastStart = function (h) { var s = S.slips[h.id] || []; return s.length ? Math.max(h.since, s[s.length - 1]) : h.since; };
  var daysFree = function (h) { return Math.max(0, Math.round((parse(today()) - parse(ymd(new Date(lastStart(h))))) / DAY)); };
  var daysAll = function (h) { return Math.max(0, Math.round((parse(today()) - parse(ymd(new Date(h.since)))) / DAY)); };
  function bestRun(h) {
    var pts = [h.since].concat(S.slips[h.id] || []).concat([Date.now()]), top = 0;
    for (var i = 1; i < pts.length; i++) top = Math.max(top, Math.round((parse(ymd(new Date(pts[i]))) - parse(ymd(new Date(pts[i - 1])))) / DAY));
    return top;
  }
  var MS = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730];
  var msName = function (n) { return n === 1 ? '1 day' : n < 7 ? n + ' days' : n === 7 ? '1 week' : n === 14 ? '2 weeks' : n === 30 ? '1 month' : n === 60 ? '2 months' : n === 90 ? '3 months' : n === 180 ? '6 months' : n === 365 ? '1 year' : (n / 365) + ' years'; };
  var msShort = function (n) { return n < 7 ? n + 'd' : n < 30 ? (n / 7) + 'w' : n < 365 ? (n / 30) + 'm' : (n / 365) + 'y'; };
  function milestone(days) { var next = MS.find(function (m) { return m > days; }) || days + 365, prev = MS.filter(function (m) { return m <= days; }).pop() || 0; return { next: next, frac: (days - prev) / (next - prev), left: next - days }; }
  var nextText = function (m) { return msName(m.next) + ' free ' + (m.left === 1 ? 'tomorrow' : 'on ' + nice(add(today(), m.left))); };
  var saved = function (h) { if (!h.cost) return 0; return h.cost * Math.max(0, (Date.now() - h.since) / DAY - (S.slips[h.id] || []).length); };

  /* ---------- drawings, all our own ---------- */
  var ring = function (cls, size, w, f) { var r = (size - w) / 2, c = 2 * Math.PI * r; return '<svg class="hb-r ' + cls + '" viewBox="0 0 ' + size + ' ' + size + '"><circle class="t" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + w + '"/><circle class="b" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + w + '" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + (c * (1 - Math.max(0, Math.min(1, f)))).toFixed(2) + '"/></svg>'; };
  var setRing = function (svg, f) { var b = svg.querySelector('.b'), c = parseFloat(b.getAttribute('stroke-dasharray')); b.setAttribute('stroke-dashoffset', (c * (1 - Math.max(0, Math.min(1, f)))).toFixed(2)); };
  // a sprout that has more leaves the more of today is done
  var sprout = function (f) {
    var leaves = f >= 1 ? 4 : f >= .66 ? 3 : f >= .33 ? 2 : 1;
    var L = [
      '<path d="M66 70c-14-2-22-11-24-24 13 1 22 9 24 24z" fill="#9be3c2"/>',
      '<path d="M66 62c12-4 21-13 22-27-13 2-21 12-22 27z" fill="#c9f2dd"/>',
      '<path d="M66 50c-10-3-16-11-16-22 11 2 16 10 16 22z" fill="#9be3c2"/>',
      '<path d="M66 42c8-5 12-13 11-23-10 3-13 12-11 23z" fill="#fff"/>'
    ].slice(0, leaves).join('');
    return '<svg class="art" viewBox="0 0 132 112" aria-hidden="true"><circle cx="100" cy="24" r="16" fill="#ffd56b" opacity=".9"/><g class="ui-sway"><path d="M66 92V' + (leaves >= 4 ? 30 : leaves >= 3 ? 42 : leaves >= 2 ? 54 : 64) + '" stroke="#c9f2dd" stroke-width="4" stroke-linecap="round"/>' + L + '</g>' +
      '<path d="M44 84h44l-6 28H50z" fill="#f27a2b"/><rect x="40" y="78" width="52" height="11" rx="4" fill="#ff9a52"/></svg>';
  };
  var potArt = function () {
    return '<svg class="art" viewBox="0 0 220 170" aria-hidden="true"><circle cx="110" cy="92" r="72" fill="var(--accent-soft)"/><circle cx="160" cy="44" r="20" fill="#ffd56b"/>' +
      '<g class="ui-sway"><path d="M110 132V64" stroke="#1f9d6b" stroke-width="5" stroke-linecap="round"/><path d="M110 104c-20-3-31-16-33-34 18 1 31 13 33 34z" fill="#1f9d6b"/><path d="M110 92c17-5 29-18 31-38-18 3-29 17-31 38z" fill="#4fc28e"/><path d="M110 74c-13-4-20-14-20-28 14 3 20 13 20 28z" fill="#8fdcb6"/></g>' +
      '<path d="M80 128h60l-8 34H88z" fill="#f27a2b"/><rect x="74" y="120" width="72" height="14" rx="6" fill="#ff9a52"/><path d="M52 150h116" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/></svg>';
  };
  // a medal for a milestone or an achievement
  var medal = function (color, inner, got) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h10l4 16-10 4z" fill="' + (got ? hexA(color, .55) : '#d7dcd9') + '"/><path d="M44 4H34l-4 16 10 4z" fill="' + (got ? hexA(color, .8) : '#c9cfcb') + '"/><circle cx="32" cy="38" r="22" fill="' + (got ? color : '#e3e7e4') + '"/><circle cx="32" cy="38" r="16" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>' + inner + '</svg>';
  };
  var medalText = function (t, got) { return '<text x="32" y="' + (t.length > 2 ? 42.5 : 43.5) + '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="' + (t.length > 2 ? 12 : 15) + '" font-weight="800" fill="' + (got ? '#fff' : '#9aa39e') + '">' + t + '</text>'; };
  var AWARDS = [
    ['first', 'First habit', 'Add a habit', '#1f9d6b', function () { return builds().length > 0; }, 'M24 40l6 6 12-13'],
    ['perfect', 'Perfect day', 'Do every habit due', '#3b7bf0', function () { for (var i = 0; i < 400; i++) { var k = add(today(), -i); if (dueOn(k).length && dayFrac(k) === 1) return true; } return false; }, 'M32 26l3.5 7.5 8 1-6 5.5 1.6 8-7.1-4-7.1 4 1.6-8-6-5.5 8-1z'],
    ['run7', '7-day run', '7 in a row', '#f27a2b', function () { return builds().some(function (h) { return best(h) >= 7 && h.freq !== 'weekly'; }); }, '7'],
    ['run30', '30-day run', '30 in a row', '#e5508a', function () { return builds().some(function (h) { return best(h) >= 30 && h.freq !== 'weekly'; }); }, '30'],
    ['week', 'Perfect week', 'Every habit, 7 days', '#8a63f2', function () { for (var i = 0; i < 60; i++) { var ok = true, any = false; for (var j = 0; j < 7; j++) { var k = add(today(), -(i + j)); if (dueOn(k).length) { any = true; if (dayFrac(k) < 1) { ok = false; break; } } } if (ok && any) return true; } return false; }, 'M22 31h20v14H22zM22 31l10-8 10 8'],
    ['hundred', '100 check-ins', 'Across all habits', '#d99a00', function () { return builds().reduce(function (n, h) { return n + total(h); }, 0) >= 100; }, '100'],
    ['free30', 'A month free', 'Quit for 30 days', '#0fa3b5', function () { return quits().some(function (h) { return bestRun(h) >= 30; }); }, '1m'],
    ['urges', 'Urge surfer', 'Ride out 10 urges', '#e5484d', function () { return quits().some(function (h) { return (S.urges[h.id] || []).length >= 10; }); }, 'M20 42c4-6 8-6 12 0s8 6 12 0']
  ];
  function awardSvg(a, got) {
    var mark = a[5];
    var inner = /^M/.test(mark) ? '<path d="' + mark + '" fill="' + (/z$/i.test(mark) && a[0] === 'perfect' ? (got ? '#fff' : '#9aa39e') : 'none') + '" stroke="' + (got ? '#fff' : '#9aa39e') + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' : medalText(mark, got);
    return medal(a[3], inner, got);
  }
  if (fresh && root.getAttribute('data-demo') === '1') { AWARDS.forEach(function (a, i) { if (a[4]()) S.ach[a[0]] = Date.now() - (60 - i * 7) * DAY; }); save(); }
  function checkAwards() {
    var now = Date.now(), fresh1 = null;
    AWARDS.forEach(function (a) { if (!S.ach[a[0]] && a[4]()) { S.ach[a[0]] = now; fresh1 = fresh1 || a[1]; } });
    if (fresh1) { save(); UI.toast('New achievement: ' + fresh1); }
  }

  /* ---------- today ---------- */
  var sel = today();
  var cardSub = function (h, k) {
    var st = streak(h), fl = icon('flame');
    if (h.freq === 'weekly') return weekCount(h, k) + ' of ' + h.n + ' this week' + (st ? ' · ' + fl + '<b>' + st + '</b> ' + (st === 1 ? 'week' : 'weeks') : '');
    if (!due(h, k)) return 'Not due ' + (k === today() ? 'today' : 'this day') + ' · ' + freqText(h);
    return (st ? fl + '<b>' + st + '</b> ' + (st === 1 ? 'day' : 'days') + ' · ' : '') + freqText(h);
  };
  var heat = function (h, weeks, cls) {
    var t = today(), start = add(monday(t), -7 * (weeks - 1)), out = '';
    for (var w = 0; w < weeks; w++) for (var d = 0; d < 7; d++) {
      var k = add(start, w * 7 + d), c = k > t ? 'x' : done(h, k) ? 'd' : '';
      out += '<i class="' + c + (k === t ? ' now' : '') + '"></i>';
    }
    return '<div class="' + (cls || 'hb-heat') + '" style="grid-template-columns:repeat(' + weeks + ',minmax(0,1fr))">' + out + '</div>';
  };
  function renderHome() {
    checkAwards();
    var has = S.habits.length > 0, t = today();
    $('#home-body').hidden = !has; $('#first').hidden = has;
    var title = sel === t ? 'Today' : sel === add(t, -1) ? 'Yesterday' : nice(sel, { weekday: 'long' });
    $('#home-title').textContent = title; $('#home-navt').textContent = title;
    $('#home-date').textContent = nice(sel, { weekday: 'long', day: 'numeric', month: 'long' });
    if (!has) { $('#first-art').innerHTML = potArt(); renderPopular(); return; }
    $('#week').innerHTML = [6, 5, 4, 3, 2, 1, 0].map(function (back) {
      var k = add(t, -back);
      return '<button type="button" class="hb-day' + (k === sel ? ' sel' : '') + '" data-k="' + k + '" aria-label="' + esc(nice(k, { weekday: 'long', day: 'numeric', month: 'long' })) + '"><b>' + WD[wd(k) - 1] + '</b><span class="hb-dr">' + ring('', 40, 3.5, dayFrac(k)) + '<span>' + parse(k).getDate() + '</span></span></button>';
    }).join('');
    $$('#week .hb-day').forEach(function (b) { b.onclick = function () { sel = b.getAttribute('data-k'); renderHome(); }; });
    renderSum();
    var bs = builds().slice().sort(function (a, b) { return (due(b, sel) ? 1 : 0) - (due(a, sel) ? 1 : 0); });
    $('#build-sec').hidden = !bs.length;
    $('#cards').innerHTML = bs.map(function (h) {
      var d = done(h, sel), wk = h.freq === 'weekly';
      return '<div class="hb-card' + (d ? ' done' : '') + (!due(h, sel) ? ' off' : '') + '" data-h="' + h.id + '" role="button" tabindex="0" style="' + tone(h) + '"><div class="hb-row"><span class="hb-ic">' + icon(h.icon) + '</span><span style="min-width:0"><span class="hb-name">' + esc(h.name) + '</span><span class="hb-sub">' + cardSub(h, sel) + '</span></span><button type="button" class="hb-check" data-tick="' + h.id + '" aria-label="Done: ' + esc(h.name) + '">' + (wk && !d ? '<b>' + weekCount(h, sel) + '/' + h.n + '</b>' : icon('check')) + '</button></div>' + heat(h, 22) + '</div>';
    }).join('');
    $$('#cards [data-tick]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); tick(b.getAttribute('data-tick')); }; });
    $$('#cards .hb-card').forEach(function (el) { el.onclick = function () { openHabit(el.getAttribute('data-h')); }; });
    countLine();
    var qs = quits();
    $('#quit-sec').hidden = !qs.length;
    $('#quit-count').textContent = qs.length > 1 ? plural(qs.length, 'habit') : '';
    $('#quits').innerHTML = qs.map(function (h) {
      var n = daysFree(h), m2 = milestone(n), sv = saved(h);
      var medals = MS.slice(0, 7).map(function (m) { var got = n >= m, next = m === m2.next; return '<span class="hb-medal' + (got ? ' got' : '') + (next ? ' next' : '') + '" title="' + msName(m) + '">' + medal(h.color || COLORS[0], medalText(msShort(m), got), got) + '</span>'; }).join('');
      return '<button type="button" class="hb-quit" data-q="' + h.id + '" style="' + tone(h) + '"><span class="hb-row"><span class="hb-ic">' + icon(h.icon) + '</span><span style="min-width:0"><span class="hb-name">' + esc(h.name) + '</span><span class="hb-sub">Next: ' + esc(nextText(m2)) + '</span></span></span><span class="hb-qn"><b>' + n + '</b><span>' + (n === 1 ? 'day' : 'days') + ' free</span>' + (sv ? '<em>' + money(sv) + ' saved</em>' : '') + '</span><span class="hb-medals">' + medals + '</span></button>';
    }).join('');
    $$('#quits [data-q]').forEach(function (b) { b.onclick = function () { openQuit(b.getAttribute('data-q')); }; });
  }
  function renderSum() {
    var t = today(), hs = dueOn(sel), n = hs.filter(function (h) { return done(h, sel); }).length, f = hs.length ? n / hs.length : 0, left = hs.length - n;
    var runs = builds().map(function (h) { return [h, streak(h)]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
    var line = !hs.length ? 'Nothing due ' + (sel === t ? 'today' : 'this day') + '.' : left === 0 ? (sel === t ? 'Every habit done today.' : 'Everything done that day.') : sel === t ? plural(left, 'habit') + ' to go today.' : plural(left, 'habit') + ' not done that day.';
    var run = runs && runs[1] > 1 ? 'Longest run: ' + plural(runs[1], runs[0].freq === 'weekly' ? 'week' : 'day') : '';
    $('#sum').innerHTML = '<span class="rg">' + ring('', 78, 8, f) + '<b>' + n + '<small>/' + hs.length + '</small></b></span><div class="txt"><h2>' + (hs.length && !left ? 'All done' : n + ' of ' + hs.length + ' done') + '</h2><p>' + esc(line) + '</p>' + (run ? '<p class="run">' + icon('flame') + '<span>' + esc(run) + '</span></p>' : '') + '</div>' + sprout(f);
  }
  function countLine() {
    var dueHs = builds().filter(function (h) { return h.freq === 'weekly' ? true : due(h, sel); });
    var n = dueHs.filter(function (h) { return done(h, sel); }).length;
    $('#build-count').textContent = dueHs.length ? n + ' of ' + dueHs.length + ' done' : '';
  }
  function tick(id) {
    var h = hById(id), k = sel; if (!h) return;
    var log = S.done[h.id] || (S.done[h.id] = {});
    var was = !!log[k];
    if (was) delete log[k]; else log[k] = 1;
    if (k < h.start) h.start = k;
    save();
    var el = $('#cards [data-h="' + id + '"]');
    if (el) {
      el.classList.toggle('done', !was);
      el.querySelector('.hb-sub').innerHTML = cardSub(h, k);
      var c = el.querySelector('.hb-check'); c.innerHTML = h.freq === 'weekly' && was ? '<b>' + weekCount(h, k) + '/' + h.n + '</b>' : icon('check');
      var cell = el.querySelectorAll('.hb-heat i'), start = add(monday(today()), -7 * 21), idx = Math.round((parse(k) - parse(start)) / DAY);
      if (cell[idx]) cell[idx].classList.toggle('d', !was);
      if (!was) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    }
    var day = $('#week [data-k="' + k + '"] svg'); if (day) setRing(day, dayFrac(k));
    countLine(); renderSum();
    checkAwards();
  }
  function renderPopular() {
    $('#popular').innerHTML = POPULAR.map(function (p, i) { var h = { color: p[3] }; return '<button type="button" class="hb-popr" data-p="' + i + '" style="' + tone(h) + '"><span class="hb-ic">' + icon(p[2]) + '</span><span style="min-width:0"><span class="hb-name">' + (p[0] === 'quit' ? 'Quit: ' : '') + esc(p[1]) + '</span><span class="hb-sub">' + (p[0] === 'quit' ? 'Count the days free' : 'Every day') + '</span></span><span class="add">' + icon('add', 'sm') + '</span></button>'; }).join('');
    $$('#popular [data-p]').forEach(function (b) { b.onclick = function () { var p = POPULAR[+b.getAttribute('data-p')]; if (p[0] === 'quit') { openEdit(null, 'quit', { name: p[1], icon: p[2], color: p[3] }); return; } var h = { id: uid(), name: p[1], icon: p[2], color: p[3], kind: 'build', freq: 'daily', days: [1, 2, 3, 4, 5], n: 3, start: today(), made: Date.now() }; S.habits.push(h); S.done[h.id] = {}; save(); renderHome(); UI.toast('Added ' + p[1], { undo: function () { S.habits.splice(S.habits.indexOf(h), 1); save(); renderHome(); } }); }; });
  }

  /* ---------- progress ---------- */
  var period = 7;
  function renderStats() {
    checkAwards();
    var t = today(), bs = builds();
    $$('#st-period button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === period); b.onclick = function () { period = +b.getAttribute('data-v'); renderStats(); }; });
    $('#st-body').hidden = !bs.length;
    $('#st-sub').textContent = bs.length ? (period === 365 ? 'This year' : 'The last ' + period + ' days') : 'Add a habit to see your progress';
    var from = add(t, -(period - 1));
    var perfect = 0, checks = 0, dueAll = 0, doneAll = 0;
    for (var k = from; k <= t; k = add(k, 1)) {
      var hs = dueOn(k).filter(function (h) { return !(k === t && !done(h, k)); });
      if (hs.length) { var dn = hs.filter(function (h) { return done(h, k); }).length; dueAll += hs.length; doneAll += dn; if (dn === hs.length) perfect++; }
      bs.forEach(function (h) { if (done(h, k)) checks++; });
    }
    var topRun = bs.reduce(function (m, h) { return Math.max(m, h.freq === 'weekly' ? 0 : best(h)); }, 0);
    $('#st-figs').innerHTML = [[dueAll ? Math.round(doneAll / dueAll * 100) + '%' : '0%', 'Done'], [perfect, perfect === 1 ? 'Perfect day' : 'Perfect days'], [checks, 'Check-ins'], [topRun, 'Best run']].map(function (f) { return '<div class="hb-fig"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    // bars: a day each, or a month each for the year
    var bars = [];
    if (period === 365) {
      for (var m = 11; m >= 0; m--) {
        var d0 = new Date(); d0.setDate(1); d0.setMonth(d0.getMonth() - m); var a = ymd(d0), e0 = new Date(d0.getFullYear(), d0.getMonth() + 1, 0), b = ymd(e0) > t ? t : ymd(e0);
        var du = 0, dn2 = 0; for (var kk = a; kk <= b; kk = add(kk, 1)) { var hs2 = dueOn(kk).filter(function (h) { return !(kk === t && !done(h, kk)); }); du += hs2.length; dn2 += hs2.filter(function (h) { return done(h, kk); }).length; }
        bars.push({ f: du ? dn2 / du : 0, l: d0.toLocaleDateString('en-GB', { month: 'narrow' }), now: m === 0 });
      }
      $('#st-bars-t').textContent = 'Each month';
    } else {
      for (var i = period - 1; i >= 0; i--) { var kd = add(t, -i); bars.push({ f: dayFrac(kd), l: period === 7 ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][wd(kd) - 1] : (i % 5 === 0 ? String(parse(kd).getDate()) : ''), now: i === 0 }); }
      $('#st-bars-t').textContent = 'Each day';
    }
    $('#st-bars-s').textContent = '% of habits done';
    $('#st-bars').style.gap = period === 30 ? '3px' : '6px';
    $('#st-bars').innerHTML = bars.map(function (b) { return '<div class="hb-bar' + (b.now ? ' now' : '') + '"><i class="' + (b.f < .5 ? 'low' : '') + '" style="height:' + Math.max(3, Math.round(b.f * 100)) + '%"></i><span>' + b.l + '</span></div>'; }).join('');
    // this week as a grid of habits and days
    var days = [6, 5, 4, 3, 2, 1, 0].map(function (b) { return add(t, -b); });
    $('#st-grid').style.gridTemplateColumns = 'minmax(0, 1fr) repeat(7, 20px)';
    $('#st-grid').innerHTML = '<span></span>' + days.map(function (k) { return '<span class="w">' + WD[wd(k) - 1] + '</span>'; }).join('') +
      bs.map(function (h) {
        return '<span class="h" data-h="' + h.id + '" style="' + tone(h) + '"><i>' + icon(h.icon) + '</i><span><b>' + esc(h.name) + '</b><small>' + Math.round(rate(h, days[0], t) * 100) + '% this week</small></span></span>' + days.map(function (k) { return '<span class="c ' + (done(h, k) ? 'd' : !due(h, k) || h.freq === 'weekly' ? 'n' : '') + '" style="' + tone(h) + '"></span>'; }).join('');
      }).join('');
    $$('#st-grid .h').forEach(function (el) { el.onclick = function () { openHabit(el.getAttribute('data-h')); }; });
    // the last six months, all habits together
    var weeks = 26, start = add(monday(t), -7 * (weeks - 1)), cells = '', active = 0;
    for (var w = 0; w < weeks; w++) for (var d = 0; d < 7; d++) {
      var ky = add(start, w * 7 + d);
      if (ky > t) { cells += '<i class="x"></i>'; continue; }
      var fr = dayFrac(ky); if (fr > 0) active++;
      cells += '<i class="' + (fr >= .99 ? 'l3' : fr >= .5 ? 'l2' : fr > 0 ? 'l1' : '') + '"></i>';
    }
    $('#st-year').style.gridTemplateColumns = 'repeat(' + weeks + ', minmax(0, 1fr))';
    $('#st-year').innerHTML = cells;
    $('#st-year-s').textContent = plural(active, 'active day');
    var got = AWARDS.filter(function (a) { return S.ach[a[0]]; }).length;
    $('#aw-n').textContent = got + ' of ' + AWARDS.length;
    $('#awards').innerHTML = AWARDS.map(function (a) { var on = S.ach[a[0]]; return '<div class="hb-award' + (on ? '' : ' locked') + '">' + awardSvg(a, !!on) + '<b>' + a[1] + '</b><span>' + (on ? new Date(on).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : a[2]) + '</span></div>'; }).join('');
  }

  /* ---------- one habit being built ---------- */
  var curH = null;
  function openHabit(id) { curH = hById(id); if (!curH) return; renderHabit(); UI.push('habit'); }
  function renderHabit() {
    var h = curH, t = today(), st = streak(h), weekly = h.freq === 'weekly', bst = best(h);
    paint($('#habit'), h);
    $('#h-ic').innerHTML = icon(h.icon); $('#h-name').textContent = h.name; $('#h-nav').textContent = h.name; $('#h-freq').textContent = freqText(h) + ' · since ' + nice(h.start, { day: 'numeric', month: 'short' });
    $('#h-fl').innerHTML = icon('flame');
    UI.count($('#h-streak'), st);
    $('#h-streak-l').textContent = weekly ? (st === 1 ? 'week in a row' : 'weeks in a row') : (st === 1 ? 'day in a row' : 'days in a row');
    var goal = st < bst ? bst + 1 : [7, 14, 21, 30, 50, 75, 100, 150, 200, 365].find(function (g) { return g > st; }) || st + 100;
    $('#h-next').textContent = st && st >= bst ? 'Your best run yet. Next goal: ' + goal + '.' : bst ? (bst - st + 1) + ' more to beat your best of ' + bst + '.' : 'Do it today to start a run.';
    requestAnimationFrame(function () { $('#h-bar').style.width = Math.round(Math.min(1, st / goal) * 100) + '%'; });
    var monthStart = t.slice(0, 8) + '01';
    $('#h-figs').innerHTML = [[bst, 'Best run'], [Math.round(rate(h, monthStart, t) * 100) + '%', 'This month'], [total(h), 'Times in all']].map(function (f) { return '<div class="hb-fig"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    $('#h-heat').innerHTML = heat(h, 26, 'hb-heat big');
    var since6 = add(t, -182), n6 = 0; for (var k = since6; k <= t; k = add(k, 1)) if (done(h, k)) n6++;
    $('#h-heat-s').textContent = plural(n6, 'time');
    UI.calendar($('#h-cal'), { month: curH._month || new Date(), mark: function (k) { return k < h.start ? '' : done(h, k) ? 'on' : ''; }, onTap: function (k) { if (k < h.start) { h.start = k; } var log = S.done[h.id] || (S.done[h.id] = {}); var was = !!log[k]; if (was) delete log[k]; else log[k] = 1; save(); keepMonth(); renderHabit(); UI.toast((was ? 'Unmarked ' : 'Marked ') + nice(k), { undo: function () { if (was) log[k] = 1; else delete log[k]; save(); keepMonth(); renderHabit(); } }); } });
    var byWd = [0, 0, 0, 0, 0, 0, 0]; Object.keys(S.done[h.id] || {}).forEach(function (k) { byWd[wd(k) - 1]++; });
    var top = Math.max.apply(null, byWd) || 1;
    $('#h-wd').innerHTML = byWd.map(function (n, i) { return '<div class="hb-bar"><i style="height:' + Math.max(3, Math.round(n / top * 100)) + '%;background:var(--hc)' + (n / top < .5 ? ';opacity:.4' : '') + '"></i><span>' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] + '</span></div>'; }).join('');
    var d = done(h, t);
    var btn = $('#h-done'); btn.className = 'ui-btn block' + (d ? ' tinted' : ''); btn.innerHTML = d ? icon('check', 'sm') + 'Done today' : 'Mark today done';
  }
  function keepMonth() { var b = $('#h-cal .ui-cal-head b'); if (b) curH._month = new Date(b.textContent + ' 1'); }
  $('#h-done').onclick = function () { var h = curH, k = today(), log = S.done[h.id] || (S.done[h.id] = {}); if (log[k]) delete log[k]; else log[k] = 1; save(); renderHabit(); renderHome(); checkAwards(); };
  $('#h-edit').onclick = function () { openEdit(curH); };

  /* ---------- one habit being quit ---------- */
  var curQ = null, qTimer = 0;
  function openQuit(id) { curQ = hById(id); if (!curQ) return; renderQuit(); UI.push('quit'); }
  function renderQuit() {
    var h = curQ, n = daysFree(h), ls = lastStart(h), m = milestone(n), slips = S.slips[h.id] || [], urges = S.urges[h.id] || [];
    paint($('#quit'), h);
    $('#q-ic').innerHTML = icon(h.icon); $('#q-name').textContent = h.name; $('#q-nav').textContent = h.name;
    var lsk = ymd(new Date(ls));
    $('#q-since').textContent = 'Free since ' + nice(lsk, { weekday: 'short', day: 'numeric', month: 'short' }) + (h.exact !== false || slips.length ? ', ' + clock(ls) : '');
    UI.count($('#q-days'), n);
    $('#q-days-l').textContent = (n === 1 ? 'day' : 'days') + ' free';
    var ms = Date.now() - ls, hrs = Math.floor(ms / 36e5) % 24, mins = Math.floor(ms / 6e4) % 60;
    $('#q-clock').textContent = 'and ' + plural(hrs, 'hour') + ', ' + plural(mins, 'minute');
    requestAnimationFrame(function () { $('#q-bar').style.width = Math.round(m.frac * 100) + '%'; });
    $('#q-ms').textContent = 'Next: ' + nextText(m);
    var sv = saved(h);
    $('#q-figs').innerHTML = [[sv ? money(sv) : bestRun(h), sv ? 'Saved' : 'Best run'], [urges.length, 'Urges beaten'], [slips.length, slips.length === 1 ? 'Slip' : 'Slips']].map(function (f) { return '<div class="hb-fig"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    var gotN = MS.filter(function (x) { return x <= n; }).length;
    $('#q-ms-n').textContent = gotN + ' of ' + MS.length;
    $('#q-medals').innerHTML = MS.map(function (x) { var got = n >= x, next = x === m.next; return '<span class="hb-medal' + (got ? ' got' : '') + (next ? ' next' : '') + '">' + medal(h.color || COLORS[0], medalText(msShort(x), got), got) + '<span>' + msName(x) + '</span></span>'; }).join('');
    var slipDays = {}; slips.forEach(function (s) { slipDays[ymd(new Date(s))] = 1; });
    var startK = ymd(new Date(h.since)), t = today();
    UI.calendar($('#q-cal'), { month: curQ._month || new Date(), mark: function (k) { return slipDays[k] ? 'miss' : k >= startK && k <= t ? 'part' : ''; } });
    $('#q-slips').innerHTML = slips.length ? slips.slice().reverse().map(function (s) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(nice(ymd(new Date(s)), { weekday: 'long', day: 'numeric', month: 'long' })) + '</span></span><span class="ui-row-value">' + clock(s) + '</span></div>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-sub">No slips. Any you log are kept here, so you can see when they happen.</span></span></div>';
    clearInterval(qTimer); qTimer = setInterval(function () { if (UI.top() === 'quit') renderQuitClock(); else clearInterval(qTimer); }, 20000);
  }
  function renderQuitClock() { var ls = lastStart(curQ), ms = Date.now() - ls; $('#q-clock').textContent = 'and ' + plural(Math.floor(ms / 36e5) % 24, 'hour') + ', ' + plural(Math.floor(ms / 6e4) % 60, 'minute'); if (String(daysFree(curQ)) !== $('#q-days').getAttribute('data-n')) renderQuit(); }
  $('#q-urge').onclick = function () {
    var a = S.urges[curQ.id] || (S.urges[curQ.id] = []); a.push(Date.now()); save(); renderQuit(); renderHome();
    UI.toast('Well done. ' + plural(a.length, 'urge') + ' ridden out.', { undo: function () { a.pop(); save(); renderQuit(); renderHome(); } });
  };
  $('#q-slip').onclick = function () {
    var a = S.slips[curQ.id] || (S.slips[curQ.id] = []), before = daysFree(curQ); a.push(Date.now()); save(); renderQuit(); renderHome();
    UI.toast(before ? 'Logged. Your ' + plural(before, 'day') + ' still count. Starting again.' : 'Logged. Starting again.', { undo: function () { a.pop(); save(); renderQuit(); renderHome(); }, ms: 5000 });
  };
  $('#q-edit').onclick = function () { openEdit(curQ); };

  /* ---------- make or change a habit ---------- */
  var E = null;
  function openEdit(h, kind, preset) {
    E = h ? { h: h, kind: h.kind, name: h.name, icon: h.icon, color: h.color || COLORS[0], freq: h.freq || 'daily', days: (h.days || [1, 2, 3, 4, 5]).slice(), n: h.n || 3, when: 'keep', cost: h.cost || '' }
          : Object.assign({ kind: kind || 'build', name: '', icon: kind === 'quit' ? 'nosmoke' : 'book', color: kind === 'quit' ? (['#e5484d', '#f27a2b', '#8a63f2', '#0fa3b5'].find(function (c) { return !quits().some(function (q) { return q.color === c; }); }) || '#e5484d') : COLORS[S.habits.length % COLORS.length], freq: 'daily', days: [1, 2, 3, 4, 5], n: 3, when: 'now', cost: '' }, preset || {});
    $('#e-title').textContent = h ? 'Edit habit' : 'New habit'; $('#e-save').textContent = h ? 'Save' : 'Add';
    $('#e-kind-wrap').hidden = !!h; $('#e-del-sec').hidden = !h;
    $('#e-name').value = E.name; $('#e-cost').value = E.cost;
    $('#e-date').max = today(); $('#e-date').value = '';
    renderEdit(); UI.sheet('edit');
    if (!h && !preset) setTimeout(function () { try { $('#e-name').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 450);
  }
  function renderEdit() {
    var q = E.kind === 'quit';
    paint($('#edit'), E);
    $$('#e-kind button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.kind); });
    $('#e-name').placeholder = q ? 'What you are quitting, like Vaping' : 'Name, like Read 20 pages';
    $('#e-ic').innerHTML = icon(E.icon);
    $('#e-sugg-wrap').hidden = !!E.h;
    $('#e-sugg').innerHTML = POPULAR.filter(function (p) { return p[0] === E.kind; }).map(function (p) { return '<button class="ui-chip" type="button" data-s="' + esc(p[1]) + '">' + icon(p[2], 'sm') + esc(p[1]) + '</button>'; }).join('');
    $$('#e-sugg .ui-chip').forEach(function (b) { b.onclick = function () { var p = POPULAR.find(function (x) { return x[1] === b.getAttribute('data-s'); }); E.name = p[1]; E.icon = p[2]; E.color = p[3]; $('#e-name').value = p[1]; renderEdit(); }; });
    $('#e-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (c === E.color ? 'on' : '') + '" style="background:' + c + ';color:' + c + '" aria-label="Colour"></button>'; }).join('');
    $$('#e-colors button').forEach(function (b) { b.onclick = function () { E.color = b.getAttribute('data-c'); renderEdit(); }; });
    $('#e-icons').innerHTML = ICONS.map(function (n) { return '<button type="button" data-i="' + n + '" class="' + (n === E.icon ? 'on' : '') + '" aria-label="' + n + '">' + icon(n) + '</button>'; }).join('');
    $$('#e-icons button').forEach(function (b) { b.onclick = function () { E.icon = b.getAttribute('data-i'); renderEdit(); }; });
    $('#e-build').hidden = q; $('#e-quit').hidden = !q; $('#e-when-wrap').hidden = !!E.h;
    $$('#e-freq button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.freq); b.onclick = function () { E.freq = b.getAttribute('data-v'); renderEdit(); }; });
    $('#e-days').hidden = E.freq !== 'days'; $('#e-times').hidden = E.freq !== 'weekly';
    $('#e-days').innerHTML = WD.map(function (w, i) { return '<button type="button" class="ui-chip' + (E.days.indexOf(i + 1) >= 0 ? ' on' : '') + '" data-d="' + (i + 1) + '">' + w + '</button>'; }).join('');
    $$('#e-days .ui-chip').forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), i = E.days.indexOf(d); if (i >= 0) { if (E.days.length > 1) E.days.splice(i, 1); } else E.days.push(d); E.days.sort(); renderEdit(); }; });
    $('#e-n').textContent = E.n;
    $$('#e-when .ui-chip').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.when); b.onclick = function () { E.when = b.getAttribute('data-v'); renderEdit(); if (E.when === 'pick') setTimeout(function () { try { $('#e-date').showPicker(); } catch (e) { $('#e-date').focus(); } }, 50); }; });
    $('#e-date-wrap').hidden = E.when !== 'pick';
  }
  $$('#e-kind button').forEach(function (b) { b.onclick = function () { E.kind = b.getAttribute('data-v'); if (E.kind === 'quit' && E.icon === 'book') { E.icon = 'nosmoke'; E.color = ['#e5484d', '#f27a2b', '#8a63f2', '#0fa3b5'].find(function (c) { return !quits().some(function (q) { return q.color === c; }); }) || '#e5484d'; } if (E.kind === 'build' && E.icon === 'nosmoke') { E.icon = 'book'; E.color = COLORS[0]; } renderEdit(); }; });
  $('#e-name').oninput = function () { E.name = this.value; };
  $('#e-cost').oninput = function () { E.cost = this.value; };
  $('#e-n-dn').innerHTML = '<svg class="ui-i sm" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>'; $('#e-n-up').innerHTML = icon('add', 'sm');
  $('#e-n-dn').onclick = function () { E.n = Math.max(1, E.n - 1); $('#e-n').textContent = E.n; };
  $('#e-n-up').onclick = function () { E.n = Math.min(7, E.n + 1); $('#e-n').textContent = E.n; };
  $('#e-cancel').onclick = function () { UI.close('edit'); };
  $('#e-save').onclick = function () {
    var name = (E.name || '').trim();
    if (!name) { $('#e-name').focus(); UI.toast(E.kind === 'quit' ? 'Say what you are quitting first.' : 'Give the habit a name first.'); return; }
    var since = Date.now(), exact = true, cost = parseFloat(E.cost) > 0 ? Math.round(parseFloat(E.cost) * 100) / 100 : 0;
    if (E.kind === 'quit' && !E.h) {
      if (E.when === 'y') { since = parse(add(today(), -1)).getTime(); exact = false; }
      if (E.when === 'pick') { var v = $('#e-date').value; if (!v) { UI.toast('Pick the day it last happened.'); return; } since = parse(v).getTime(); exact = false; }
    }
    if (E.h) { Object.assign(E.h, { name: name, icon: E.icon, color: E.color, freq: E.freq, days: E.days.slice(), n: E.n }); if (E.h.kind === 'quit') E.h.cost = cost; }
    else { var h = { id: uid(), name: name, icon: E.icon, color: E.color, kind: E.kind, start: today(), made: Date.now() }; if (E.kind === 'build') Object.assign(h, { freq: E.freq, days: E.days.slice(), n: E.n }); else Object.assign(h, { since: since, exact: exact, cost: cost }); S.habits.push(h); S.done[h.id] = {}; }
    save(); UI.close('edit'); renderHome();
    if (UI.top() === 'habit') renderHabit(); if (UI.top() === 'quit') renderQuit(); if (UI.top() === 'stats') renderStats();
  };
  $('#e-del').onclick = function () {
    var h = E.h, i = S.habits.indexOf(h); S.habits.splice(i, 1); save(); UI.close('edit');
    if (UI.top() === 'habit' || UI.top() === 'quit') UI.pop();
    renderHome();
    UI.toast('Deleted ' + h.name, { undo: function () { S.habits.splice(i, 0, h); save(); renderHome(); } });
  };

  /* ---------- wiring ---------- */
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openEdit(null, 'build'); }; });
  $('#first-build').onclick = function () { openEdit(null, 'build'); };
  $('#first-quit').onclick = function () { openEdit(null, 'quit'); };
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'stats') renderStats(); else renderHome(); UI.show(to); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); if (UI.top() === 'stats') renderStats(); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && sel !== today() && !document.querySelector('.hb-day.sel')) { sel = today(); renderHome(); } });
  renderHome(); UI.show('home');
})();
<\/script>
<!--IDEAS: Add a note to a day | Show which weekday I miss most | Group my habits into morning and evening-->
</body>
</html>
`;export{e as default};