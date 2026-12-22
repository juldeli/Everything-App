var e=`<!doctype html>
<!-- NAME: Habits
IDEA: Tick off today's habits in one tap, count glasses, pages or minutes, and watch every day add up.
SHORT: Tick off your habits each day
PALETTE: #f0f8f4, #1e7a5a, #ffffff, #111815, #f27a2b
MODEL: Habit Tracker, HabitKit, Streaks, Habitify -->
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
"id": "parts",
"label": "Morning, afternoon and evening",
"say": "Habits grouped by the time of day you do them",
"icon": "sun",
"hide": "#e-part-sec, #filter"
},
{
"id": "notes",
"label": "A note each day",
"say": "Write how it went, and see it on the habit's page",
"icon": "note",
"hide": ".hb-notes, #l-note-sec, #d-note"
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
.hb-rbtn { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); box-shadow: 0 3px 8px rgba(0, 0, 0, .16); transition: transform var(--t-tick) var(--ease); }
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
.hb-sum p { font: 500 14px/19px var(--ui-font); margin: 4px 0 0; color: var(--accent-ink); }
.hb-sum .art { position: absolute; right: 6px; bottom: -3px; width: 112px; height: 95px; pointer-events: none; opacity: .95; }
.hb-sum .txt { position: relative; z-index: 1; min-width: 0; padding-right: 76px; }
.hb-sum p.run { display: flex; align-items: center; gap: 5px; margin-top: 8px; font-weight: 700; color: var(--accent-ink); }
.hb-sum p.run span { min-width: 0; text-wrap: balance; }
.hb-sum p.run span i { display: block; font: 600 12px/16px var(--ui-font); font-style: normal; opacity: .8; }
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
.hb-sub b { color: color-mix(in oklab, var(--hc) 66%, var(--ink)); font-weight: 700; }
.hb-check { position: relative; width: 46px; height: 46px; border-radius: 15px; flex: none; margin-left: auto; display: grid; place-items: center; color: var(--hc); background: var(--hc-soft); transition: background var(--t-row) var(--ease), color var(--t-row) var(--ease), transform var(--t-tick) var(--ease); }
.hb-check:active { transform: scale(.88); transition-duration: 70ms; }
.hb-check svg.ui-i { width: 24px; height: 24px; stroke-width: 2.4; }
.hb-check b { font: 800 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.hb-card.done .hb-check { background: var(--hd, var(--hc)); color: var(--hk, #fff); }
.hb-card.pop .hb-check { animation: hb-pop 440ms var(--ease); }
@keyframes hb-pop { 40% { transform: scale(1.16); } 100% { transform: scale(1); } }
.hb-heat { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, auto); gap: 3px; margin-top: 14px; }
.hb-heat i { display: block; aspect-ratio: 1; border-radius: 3px; background: var(--hc-faint); }
.hb-heat i.d { background: var(--hc); }
.hb-heat i.x { background: transparent; box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--hc) 12%, transparent); }
.hb-heat i.now { box-shadow: 0 0 0 1.5px var(--surface), 0 0 0 3px color-mix(in srgb, var(--hc) 70%, var(--ink)); }
.hb-heat.big { margin-top: 0; }

/* quitting */
.hb-quit { display: block; width: 100%; padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: left; transition: transform var(--t-tick) var(--ease); }
.hb-quit:active { transform: scale(.985); transition-duration: 60ms; }
.hb-qn { display: flex; align-items: baseline; gap: 8px; margin-top: 14px; }
.hb-qn b { font: 800 46px/1 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; color: var(--ink); }
.hb-qn span { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.hb-qn em { margin-left: auto; font: 700 15px/20px var(--ui-font); font-style: normal; color: color-mix(in oklab, var(--hc) 66%, var(--ink)); }
.hb-medals { display: flex; gap: 4px; margin-top: 12px; }
.hb-medal { flex: 1; min-width: 0; text-align: center; }
.hb-medal svg { width: 100%; max-width: 42px; height: auto; display: block; margin: 0 auto; }
.hb-medal span { display: block; font: 600 10px/13px var(--ui-font); color: var(--ink3); margin-top: 4px; white-space: nowrap; }
.hb-medal.got span { color: var(--ink2); }
.hb-medal.next span { color: color-mix(in oklab, var(--hc) 66%, var(--ink)); }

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
.hb-hero { margin: 20px var(--side) 0; padding: 20px; border-radius: 24px; background: var(--hd, var(--hc)); color: var(--hk, #fff); position: relative; overflow: hidden; }
.hb-hero .n { display: flex; align-items: baseline; gap: 10px; }
.hb-hero .n b { font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.hb-hero .n span { font: 700 17px/22px var(--ui-font); opacity: .9; }
.hb-hero p { margin: 8px 0 0; font: 500 14px/19px var(--ui-font); position: relative; }
.hb-hero .fl { position: absolute; right: 14px; top: 14px; width: 70px; height: 70px; opacity: .22; }
.hb-hero .fl svg.ui-i { width: 70px; height: 70px; stroke-width: 1.6; }
.hb-hero .bar { height: 8px; border-radius: 4px; background: rgba(255, 255, 255, .25); margin-top: 16px; overflow: hidden; position: relative; }
.hb-hero .bar i { display: block; height: 100%; border-radius: 4px; background: #fff; transition: width 600ms var(--ease); }
.hb-detfigs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 14px var(--side) 0; padding: 14px 4px; background: var(--surface); border-radius: 22px; box-shadow: var(--lift); }
.hb-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px var(--side) 0; }
.hb-msgrid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px 6px; }
.hb-msgrid .hb-medal svg { max-width: 48px; }
.hb-msgrid .hb-medal span { font-size: 11px; line-height: 14px; white-space: normal; }
#habit, #quit { --accent: var(--hd, var(--hc)); --accent-soft: var(--hc-soft); --accent-ink: var(--hk, #fff); }
/* words in the habit's colour on its pale tint are mixed with the ink, so an amber or yellow habit's buttons read */
#habit .ui-btn.tinted, #quit .ui-btn.tinted { color: color-mix(in oklab, var(--hc) 60%, var(--ink)); }
#habit .ui-nav .ui-navbtn, #quit .ui-nav .ui-navbtn { color: color-mix(in oklab, var(--hc) 60%, var(--ink)); }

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
#e-part button { font-size: 14px; } /* four names side by side: "Any time" had no room round it */
.hb-days .ui-chip { flex: 1; justify-content: center; padding: 0; height: 40px; }
.hb-sugg { display: flex; gap: 8px; overflow-x: auto; padding: 0 var(--side) 4px; scrollbar-width: none; }
.hb-sugg::-webkit-scrollbar { display: none; }
.hb-sugg .ui-chip { flex: none; white-space: nowrap; }
.hb-money { display: flex; align-items: center; gap: 8px; padding: 0 var(--side); }
.hb-money span { font: 600 17px/22px var(--ui-font); color: var(--ink2); }
.hb-money input { flex: 1; }
#e-name { width: 100%; border: 0; outline: 0; background: none; font: 400 17px/22px var(--ui-font); color: var(--ink); padding: 0; }

/* ---------- 0.55: the calorie standard (17 December 2026) ---------- */
.hb-topacts { display: flex; gap: 10px; flex: none; }
.hb-gear { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.hb-gear svg.ui-i { width: 22px; height: 22px; }
.hb-gear:active { transform: scale(.9); transition-duration: 60ms; }
#week { padding-top: 16px; }
#filter { margin-top: 18px; }
/* today's habits: a row that fills with its colour as the day's goal is reached */
.hb-group { margin-top: 22px; }
.hb-gh { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.hb-gh h2 { display: flex; align-items: center; gap: 8px; margin: 0; font: 800 20px/25px var(--ui-display); letter-spacing: -0.015em; }
.hb-gh h2 svg.ui-i { width: 20px; height: 20px; color: var(--ink2); }
.hb-gh span { font: 500 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.hb-items { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
@media (min-width: 760px) { .hb-items { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.hb-it { position: relative; min-width: 0; }
.hb-tr { position: relative; isolation: isolate; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 72px; padding: 12px 72px 12px 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); overflow: hidden; text-align: left; color: var(--ink); transition: background var(--t-row) var(--ease), color var(--t-row) linear; }
.hb-tr:active { transform: scale(.985); transition-duration: 60ms; }
.hb-tr .fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0; z-index: -1; background: var(--hc-soft); transition: width 460ms var(--ease); }
.hb-tr .tx { flex: 1; min-width: 0; }
.hb-tr .nm { display: block; font: 700 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-tr small { display: flex; align-items: center; gap: 4px; margin-top: 2px; font: 500 13px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; }
.hb-tr small > span { overflow: hidden; text-overflow: ellipsis; }
.hb-tr small svg.ui-i { width: 15px; height: 15px; flex: none; color: var(--hc); }
.hb-tr small b { color: color-mix(in oklab, var(--hc) 66%, var(--ink)); font-weight: 700; }
.hb-it.done .hb-tr { background: var(--hd, var(--hc)); color: var(--hk, #fff); }
.hb-it.done .hb-tr small, .hb-it.done .hb-tr small b, .hb-it.done .hb-tr small svg.ui-i { color: var(--hk, #fff); }
.hb-it.done .hb-tr .hb-ic { background: rgba(255, 255, 255, .2); color: var(--hk, #fff); }
.hb-it.skip .hb-tr { background: var(--fill); box-shadow: none; }
.hb-it.skip .hb-tr .nm { color: var(--ink2); }
.hb-it.rest .hb-tr { opacity: .62; }
.hb-act { position: absolute; right: 12px; top: 13px; width: 46px; height: 46px; border-radius: 15px; display: grid; place-items: center; background: var(--hc-soft); color: color-mix(in srgb, var(--hc) 55%, var(--ink)); font: 800 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; transition: transform var(--t-tick) var(--ease), background var(--t-row) linear; }
.hb-act:active { transform: scale(.86); transition-duration: 70ms; }
.hb-act svg.ui-i { width: 24px; height: 24px; stroke-width: 2.4; }
.hb-it.done .hb-act { background: #fff; color: var(--hd, var(--hc)); }
.hb-it.pop .hb-act { animation: hb-pop 440ms var(--ease); }
.hb-it.skip .hb-act { background: var(--surface); color: var(--ink3); }
.hb-donefold { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 14px var(--side) 0; width: calc(100% - var(--side) * 2); height: 40px; border-radius: 20px; color: var(--ink2); font: 600 15px/20px var(--ui-font); background: var(--fill); }
.hb-donefold svg.ui-i { width: 16px; height: 16px; transition: transform var(--t-row) var(--ease); }
.hb-donefold.open svg.ui-i { transform: rotate(180deg); }
.hb-none { margin: 22px var(--side) 0; padding: 22px 18px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: center; }
.hb-none svg.art { width: 120px; height: 92px; display: block; margin: 0 auto 6px; }
.hb-none b { display: block; font: 700 17px/22px var(--ui-font); }
.hb-none p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
/* your habits: as cards, or the last seven days as a grid to fill in */
.hb-oseg { margin: 18px var(--side) 0; }
.hb-heat i.p { background: color-mix(in srgb, var(--hc) 42%, var(--surface)); }
.hb-heat i.s { background: transparent; box-shadow: inset 0 0 0 1px var(--fill2); }
.hb-wk { margin: 0 var(--side); padding: 14px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
/* a habit's name has a line of its own above its seven squares: beside them it had 25 points left on a small iPhone (22 December 2026) */
.hb-wk .row { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); align-items: center; gap: 4px; padding: 10px 0; }
.hb-wk .row > .nm { grid-column: 1 / -1; margin-bottom: 4px; }
.hb-wk .row.head > :first-child { display: none; }
.hb-wk .row + .row { border-top: .5px solid var(--line); }
.hb-wk .row.head { padding-top: 0; }
.hb-wk .row.head span { font: 600 11px/14px var(--ui-font); color: var(--ink3); text-align: center; }
.hb-wk .row.head span.t { color: var(--accent); }
.hb-wk .nm { display: flex; align-items: center; gap: 8px; min-width: 0; font: 600 14px/18px var(--ui-font); }
.hb-wk .nm i { width: 26px; height: 26px; border-radius: 8px; flex: none; display: grid; place-items: center; background: var(--hc-soft); color: var(--hc); }
.hb-wk .nm i svg.ui-i { width: 15px; height: 15px; }
.hb-wk .nm span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-wk button.c { width: 100%; height: 40px; border-radius: 11px; display: grid; place-items: center; background: var(--hc-faint); color: #fff; font: 700 11px/1 var(--ui-font); }
.hb-wk button.c svg.ui-i { width: 16px; height: 16px; stroke-width: 2.6; }
.hb-wk button.c.d { background: var(--hd, var(--hc)); color: var(--hk, #fff); }
.hb-wk button.c.p { background: color-mix(in srgb, var(--hc) 45%, var(--surface)); }
.hb-wk button.c.z { background: var(--dots-ice); color: var(--dots-cold); }
.hb-wk button.c.s { background: transparent; box-shadow: inset 0 0 0 1.5px var(--fill2); color: var(--ink3); }
.hb-wk span.c { width: 100%; height: 40px; border-radius: 11px; box-shadow: inset 0 0 0 1.5px var(--fill); }
/* progress */
.hb-pseg { margin: 18px var(--side) 0; }
.hb-score { display: flex; align-items: center; gap: 18px; margin: 18px var(--side) 0; padding: 18px; border-radius: 24px; background: var(--surface); box-shadow: var(--lift); }
.hb-score .rg { position: relative; width: 92px; height: 92px; flex: none; display: grid; place-items: center; }
.hb-score .rg b { position: relative; font: 800 26px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.hb-score .rg b small { font: 700 14px/1 var(--ui-font); color: var(--ink2); }
.hb-score h2 { margin: 0; font: 800 20px/25px var(--ui-display); letter-spacing: -0.015em; }
.hb-score p { margin: 4px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.hb-perf { display: flex; height: 14px; border-radius: 7px; overflow: hidden; background: var(--fill); }
.hb-perf i { display: block; height: 100%; }
.hb-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 12px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.hb-legend span { display: inline-flex; align-items: center; gap: 6px; font-variant-numeric: tabular-nums; }
.hb-legend i { width: 10px; height: 10px; border-radius: 3px; }
.hb-rank { display: grid; gap: 12px; }
.hb-rank > div { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 10px; }
.hb-rank i.ic { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; background: var(--hc-soft); color: var(--hc); }
.hb-rank i.ic svg.ui-i { width: 15px; height: 15px; }
.hb-rank .nm { min-width: 0; font: 600 15px/19px var(--ui-font); }
.hb-rank .nm span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hb-rank .nm em { display: block; height: 6px; margin-top: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.hb-rank .nm em u { display: block; height: 100%; border-radius: 3px; background: var(--hc); text-decoration: none; }
.hb-rank b { font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink2); }
/* a habit's page */
.hb-dband { margin: 18px var(--side) 0; padding: 18px 20px; border-radius: 24px; background: var(--hd, var(--hc)); color: var(--hk, #fff); position: relative; overflow: hidden; }
.hb-dband .n { display: flex; align-items: baseline; gap: 8px; }
.hb-dband .n b { font: 800 56px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.hb-dband .n span { font: 700 17px/22px var(--ui-font); opacity: .9; }
.hb-dband p { margin: 8px 0 0; font: 500 14px/19px var(--ui-font); opacity: .9; position: relative; }
.hb-dband svg.fl { position: absolute; right: -6px; top: -6px; width: 108px; height: 108px; opacity: .2; }
/* this week as dots, on the habit's own colour (pick B, 21 December 2026) */
.hb-dband .ui-dots { --dots: var(--hk, #fff); --dots-ink: var(--hd, var(--hc)); --dots-ice: color-mix(in srgb, var(--hk, #fff) 24%, transparent); --dots-cold: var(--hk, #fff); --dots-w: 28px; margin: 16px 0 12px; position: relative; }
.hb-dband .ui-dots b, .hb-dband .ui-dots .now b { color: inherit; }
.hb-dband .ui-dots .missed i { box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--hk, #fff) 50%, transparent); }
.hb-dband .ui-dots .next i::before, .hb-dband .ui-dots .before i::before, .hb-dband .ui-dots .off i::before { background: color-mix(in srgb, var(--hk, #fff) 50%, transparent); }
.hb-dacts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px var(--side) 0; }
.ui-cal-d.done span { background: var(--hd, var(--hc, var(--accent))); color: var(--hk, #fff); font-weight: 700; border-radius: 50%; }
.ui-cal-d.part span { background: color-mix(in srgb, var(--hc, var(--accent)) 30%, transparent); color: var(--ink); font-weight: 700; border-radius: 50%; }
.ui-cal-d.skip span { box-shadow: inset 0 0 0 1.5px var(--ink3); color: var(--ink2); border-radius: 50%; }
.ui-cal-d.slip span { background: color-mix(in srgb, var(--bad) 16%, transparent); color: var(--bad); font-weight: 700; border-radius: 50%; }
.ui-cal-d.free span { background: var(--hc-soft, var(--accent-soft)); color: color-mix(in oklab, var(--hc, var(--accent)) 60%, var(--ink)); font-weight: 700; border-radius: 50%; }
.hb-notes .ui-row-sub { white-space: normal; }
/* logging an amount or a time */
.hb-logh { display: flex; align-items: center; gap: 12px; padding: 2px var(--side) 0; }
.hb-logh .hb-ic { width: 46px; height: 46px; }
.hb-logh > div > b { display: block; font: 700 18px/23px var(--ui-font); }
.hb-logh > div > span { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.hb-amt { display: flex; align-items: center; justify-content: center; gap: 22px; margin-top: 24px; }
.hb-amt .v { min-width: 120px; text-align: center; }
.hb-amt .v b { display: block; font: 800 56px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: var(--ink); }
.hb-amt .v span { display: block; margin-top: 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.hb-amt button { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; background: var(--hc-soft); color: var(--hc); }
.hb-amt button svg.ui-i { width: 26px; height: 26px; stroke-width: 2.4; }
.hb-amt button:active { transform: scale(.9); transition-duration: 60ms; }
.hb-amtbar { height: 10px; margin: 20px var(--side) 0; border-radius: 5px; background: var(--hc-faint); overflow: hidden; }
.hb-amtbar i { display: block; height: 100%; border-radius: 5px; background: var(--hc); transition: width 360ms var(--ease); }
.hb-quick { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 16px var(--side) 0; }
/* the timer */
.hb-timer { position: relative; width: 236px; height: 236px; margin: 22px auto 0; display: grid; place-items: center; }
.hb-timer svg.hb-r .b { stroke: var(--hc); }
.hb-timer svg.hb-r .t { stroke: var(--hc-faint); }
.hb-timer .in { position: relative; text-align: center; }
.hb-timer .in b { display: block; font: 800 48px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.hb-timer .in span { display: block; margin-top: 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.hb-tacts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 22px var(--side) 0; }
.hb-seg3 { padding: 0 var(--side); }
.hb-goal { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 var(--side); }
.hb-goal b { font: 800 30px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.hb-goal small { display: block; margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.hb-unit { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; padding: 12px var(--side) 0; }
.hb-unit label span { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 0 0 6px 4px; }
.hb-unit .ui-input { width: 100%; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll" id="home-scroll">
      <div class="hb-in">
        <div class="hb-top"><div style="min-width:0"><h1 class="ui-largetitle" id="day-t">Today</h1><p id="day-s"></p></div><div class="hb-topacts"><button class="hb-gear" type="button" id="gear" aria-label="Settings"></button><button class="hb-rbtn" type="button" id="add" aria-label="New habit"></button></div></div>
        <div id="home-body">
          <div class="ui-week" id="week"></div>
          <div class="hb-sum" id="sum"></div>
          <div class="ui-chips scroll" id="filter"></div>
          <div id="list"></div>
          <div class="hb-sec" id="quit-sec"><div class="hb-sechead"><h2>Quitting</h2><span id="quit-n"></span></div><div class="hb-list" id="quits"></div></div>
        </div>
        <div id="first" hidden>
          <div class="hb-first"><span id="first-art"></span><h2>Start your first habit</h2><p>Build something up a little at a time, or count the days since you stopped something.</p>
            <div class="acts"><button class="ui-btn" type="button" id="first-build">Build a habit</button><button class="ui-btn tinted" type="button" id="first-quit">Quit a habit</button></div></div>
          <div class="hb-sec"><div class="hb-sechead"><h2>Popular habits</h2><span>One tap to add</span></div><div class="hb-pop" id="popular"></div></div>
        </div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="done"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="over"><span data-ti="calendar"></span>Habits</button>
      <button class="ui-tab" type="button" data-tab="stats"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Your habits -->
  <section class="ui-screen has-tabbar" id="over" hidden>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-top"><div style="min-width:0"><h1 class="ui-largetitle">Your habits</h1><p id="o-sub"></p></div><div class="hb-topacts"><button class="hb-rbtn" type="button" id="o-add" aria-label="New habit"></button></div></div>
        <div class="hb-oseg"><div class="ui-seg" data-panes="o-panes"><button type="button" class="on">20 weeks</button><button type="button">Last 7 days</button></div></div>
        <div id="o-panes">
          <div class="ui-pane"><div class="hb-list" id="o-cards" style="margin-top:16px"></div></div>
          <div class="ui-pane" hidden><p class="hb-note" id="o-wk-say" style="padding:16px var(--side) 10px;margin:0;font:500 14px/19px var(--ui-font);color:var(--ink2)">Tap a square to fill in a day you missed.</p><div class="hb-wk" id="o-wk"></div><div id="o-wk-none"></div></div>
        </div>
        <div class="hb-sec" id="o-arch-sec" hidden><div class="hb-sechead"><h2>Archived</h2><span id="o-arch-n"></span></div><div class="ui-list" id="o-arch" style="margin:0 var(--side);border-radius:22px;box-shadow:var(--lift);overflow:hidden"></div></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="done"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="over"><span data-ti="calendar"></span>Habits</button>
      <button class="ui-tab" type="button" data-tab="stats"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="stats" hidden>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-top"><div style="min-width:0"><h1 class="ui-largetitle">Progress</h1><p id="p-sub"></p></div></div>
        <div class="hb-pseg"><div class="ui-seg" id="p-range"><button type="button" data-v="7" class="on">Week</button><button type="button" data-v="30">Month</button><button type="button" data-v="365">Year</button></div></div>
        <div id="p-body"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="done"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="over"><span data-ti="calendar"></span>Habits</button>
      <button class="ui-tab on" type="button" data-tab="stats"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- A habit -->
  <section class="ui-screen" id="habit" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title" id="d-nav"></div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" id="d-edit">Edit</button></div>
    </header>
    <div class="ui-scroll">
      <div class="hb-in" id="d-body"></div>
    </div>
  </section>

  <!-- Something being quit -->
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
        <div class="hb-sec"><div class="hb-sechead"><h2>Slips</h2></div><div class="ui-list" id="q-slips" style="box-shadow:var(--lift);border-radius:22px;margin:0 var(--side);overflow:hidden"></div></div>
        <div style="height:32px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Kept on this phone" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Settings</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="hb-in">
        <div class="hb-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Today</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show finished habits</span><span class="ui-row-sub">Off tucks them away at the bottom</span></span><button class="ui-switch" type="button" role="switch" id="s-done" aria-label="Show finished habits"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Week starts on</span></span><div class="ui-seg" id="s-week" style="width:170px"><button type="button" data-v="1">Monday</button><button type="button" data-v="0">Sunday</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Your habits</h3></div><div class="ui-list" id="s-habits"></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my history</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every habit, every day you ticked, your notes and awards. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

</div>

<!-- make or change a habit -->
<div class="ui-sheet full" id="edit" hidden role="dialog" aria-label="Habit">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-title">New habit</h2><button class="ui-navbtn strong" type="button" id="e-save">Add</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" id="e-kind-wrap" style="margin-top:6px"><div class="ui-seg" id="e-kind"><button type="button" data-v="build" class="on">Build a habit</button><button type="button" data-v="quit">Quit something</button></div></div>
    <div class="ui-section" style="margin-top:16px"><div class="ui-list"><label class="ui-row"><span class="hb-ic" id="e-ic" style="width:36px;height:36px;border-radius:11px"></span><span class="ui-row-main"><input enterkeyhint="done" id="e-name" class="ui-plain" type="text" maxlength="40" autocomplete="off" placeholder="Read 20 pages" style="font:600 17px/22px var(--ui-font);width:100%;border:0;background:none;color:var(--ink);outline:none"></span></label></div></div>
    <div class="hb-sugg" id="e-sugg" style="margin-top:12px"></div>
    <div id="e-build">
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">How you'll track it</h3></div><div class="hb-seg3"><div class="ui-seg" id="e-type"><button type="button" data-v="check" class="on">Tick it off</button><button type="button" data-v="count">Count</button><button type="button" data-v="time">Time it</button></div></div></div>
      <div class="ui-section" style="margin-top:18px" id="e-goal-sec"><div class="hb-goal"><div><b id="e-goal">8</b><small id="e-goal-s">glasses a day</small></div><div class="ui-stepper"><button type="button" id="e-goal-m" aria-label="Less"></button><button type="button" id="e-goal-p" aria-label="More"></button></div></div>
        <div class="hb-unit" id="e-unit-row"><label><span>Counted in</span><input enterkeyhint="done" class="ui-input" id="e-unit" type="text" maxlength="14" autocomplete="off" placeholder="glasses"></label><label><span>Each tap adds</span><input enterkeyhint="done" class="ui-input" id="e-step" type="number" inputmode="decimal" min="0.1" step="any" placeholder="1"></label></div>
      </div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">How often</h3></div><div class="hb-seg3"><div class="ui-seg" id="e-freq"><button type="button" data-v="daily" class="on">Every day</button><button type="button" data-v="days">Some days</button><button type="button" data-v="weekly">A week</button></div></div>
        <div class="hb-days" id="e-days"></div>
        <div class="hb-goal" id="e-n-row" style="margin-top:14px"><div><b id="e-n">3</b><small>times a week</small></div><div class="ui-stepper"><button type="button" id="e-n-m" aria-label="Fewer"></button><button type="button" id="e-n-p" aria-label="More"></button></div></div>
      </div>
      <div class="ui-section" style="margin-top:24px" id="e-part-sec"><div class="ui-section-head"><h3 class="ui-headline">When in the day</h3></div><div class="hb-seg3"><div class="ui-seg" id="e-part"><button type="button" data-v="any" class="on">Any time</button><button type="button" data-v="morning">Morning</button><button type="button" data-v="afternoon">Afternoon</button><button type="button" data-v="evening">Evening</button></div></div></div>
    </div>
    <div id="e-quit" hidden>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">When was the last time?</h3></div><div class="ui-pad"><div class="ui-chips" id="e-when"><button class="ui-chip" type="button" data-v="now">Just now</button><button class="ui-chip" type="button" data-v="y">Yesterday</button><button class="ui-chip" type="button" data-v="pick">Pick a day</button></div></div><div class="ui-pad" style="margin-top:10px" id="e-date-wrap" hidden><input class="ui-input" id="e-date" type="date"></div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">What it cost you each day</h3><span class="ui-footnote">Optional</span></div><div class="hb-money"><span>£</span><input enterkeyhint="done" class="ui-input" id="e-cost" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g. 6.50"></div></div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Icon</h3></div><div class="hb-icons" id="e-icons"></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Colour</h3></div><div class="hb-colors" id="e-colors"></div></div>
    <div class="ui-section" style="margin-top:34px" id="e-del-sec"><div class="ui-list"><button class="ui-row center" type="button" id="e-arch"><span class="ui-row-main"><span class="ui-row-title">Archive this habit</span></span></button><button class="ui-row center" type="button" id="e-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete this habit</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- an amount for a day -->
<div class="ui-sheet" id="log" hidden role="dialog" aria-label="Log">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="l-day"></h2><button class="ui-navbtn strong" type="button" id="l-ok">Done</button></div>
  <div class="ui-sheet-body">
    <div class="hb-logh"><span class="hb-ic" id="l-ic"></span><div style="min-width:0"><b id="l-name"></b><span id="l-goal"></span></div></div>
    <div class="hb-amt"><button type="button" id="l-m" aria-label="Less"></button><div class="v"><b id="l-v">0</b><span id="l-u"></span></div><button type="button" id="l-p" aria-label="More"></button></div>
    <div class="hb-amtbar"><i id="l-bar"></i></div>
    <div class="hb-quick" id="l-quick"></div>
    <div class="ui-pad" id="l-check" style="margin-top:22px" hidden><button class="ui-btn block" type="button" id="l-tick">Mark as done</button></div>
    <div class="ui-section" style="margin-top:20px" id="l-note-sec"><div class="ui-section-head"><h3 class="ui-headline">A note</h3><span class="ui-footnote">Optional</span></div><div class="ui-pad"><textarea class="ui-input" id="l-note" rows="2" maxlength="300" placeholder="How did it go?" style="height:auto;padding-top:12px"></textarea></div></div>
    <div class="hb-dacts" style="padding-top:16px"><button class="ui-btn gray" type="button" id="l-skip">Skip this day</button><button class="ui-btn gray" type="button" id="l-more">See it all</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a timer -->
<div class="ui-sheet full" id="timer" hidden role="dialog" aria-label="Timer">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-close">Close</button><h2 id="t-name"></h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body">
    <div class="hb-timer" id="t-ring"><div class="in"><b id="t-left">10:00</b><span id="t-sub"></span></div></div>
    <div class="hb-tacts"><button class="ui-btn block" type="button" id="t-go">Start</button><button class="ui-btn gray block" type="button" id="t-reset">Start again</button></div>
    <p class="hb-note" id="t-say" style="padding:16px var(--side) 0;margin:0;text-align:center;font:500 14px/19px var(--ui-font);color:var(--ink2)"></p>
    <div class="ui-pad" style="margin-top:16px"><button class="ui-btn tinted block" type="button" id="t-done">Mark as done</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a note -->
<div class="ui-sheet" id="note" hidden role="dialog" aria-label="A note">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="n-cancel">Cancel</button><h2 id="n-day">A note</h2><button class="ui-navbtn strong" type="button" id="n-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><textarea class="ui-input" id="n-text" rows="4" maxlength="300" placeholder="How did it go?" style="height:auto;padding-top:12px"></textarea></div>
    <div class="ui-pad" style="margin-top:14px" id="n-del-wrap"><button class="ui-btn gray block" type="button" id="n-del">Delete this note</button></div>
    <div style="height:20px"></div>
  </div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'habits:v2', DAY = 864e5;
  function hbIc(h) { var d = window.UI && UI.pic ? UI.pic(h.name) : ''; return d ? '<span class="hb-ic is-pic">' + d + '</span>' : '<span class="hb-ic">' + icon(h.icon) + '</span>'; }
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var plural = function (n, w, ws) { return n.toLocaleString('en-GB') + ' ' + (n === 1 ? w : ws || w + 's'); };
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var wd = function (k) { return (parse(k).getDay() + 6) % 7 + 1; }; // Monday 1 to Sunday 7
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var today = function () { return ymd(new Date()); };
  var money = function (n) { return '£' + (n >= 100 ? Math.round(n).toLocaleString('en-GB') : n.toFixed(2)); };
  var num = function (v) { return (Math.round(v * 10) / 10).toLocaleString('en-GB'); }; // 8,000 steps, as the calorie app writes them
  var ICONS = ['book', 'walk', 'dumbbell', 'leaf', 'drop', 'bed', 'pen', 'pill', 'heart', 'sun', 'nosmoke', 'glass', 'phone', 'target', 'moon', 'flame', 'clock', 'timer', 'music', 'cup', 'fork', 'cart', 'wallet', 'people'];
  var COLORS = ['#1f9d6b', '#3b7bf0', '#8a63f2', '#e5508a', '#f27a2b', '#d99a00', '#0fa3b5', '#e5484d'];
  var PARTS = [['morning', 'Morning', 'sun'], ['afternoon', 'Afternoon', 'clock'], ['evening', 'Evening', 'moon'], ['any', 'Any time', 'repeat']];
  // One tap adds them, already set up the way most people do them.
  var POPULAR = [
    { kind: 'build', name: 'Drink water', icon: 'drop', color: '#3b7bf0', type: 'count', goal: 8, unit: 'glasses', part: 'any' },
    { kind: 'build', name: 'Read', icon: 'book', color: '#8a63f2', type: 'count', goal: 20, unit: 'pages', step: 5, part: 'evening' },
    { kind: 'build', name: 'Walk', icon: 'walk', color: '#1f9d6b', type: 'count', goal: 8000, unit: 'steps', step: 1000, part: 'any' },
    { kind: 'build', name: 'Meditate', icon: 'leaf', color: '#0fa3b5', type: 'time', goal: 10, part: 'morning' },
    { kind: 'build', name: 'Stretch', icon: 'heart', color: '#e5508a', type: 'time', goal: 10, part: 'morning' },
    { kind: 'build', name: 'Make my bed', icon: 'bed', color: '#d99a00', type: 'check', part: 'morning' },
    { kind: 'build', name: 'Journal', icon: 'pen', color: '#f27a2b', type: 'check', part: 'evening' },
    { kind: 'build', name: 'Gym', icon: 'dumbbell', color: '#e5484d', type: 'check', freq: 'weekly', n: 3, part: 'any' },
    { kind: 'quit', name: 'Vaping', icon: 'nosmoke', color: '#f27a2b' },
    { kind: 'quit', name: 'Phone in bed', icon: 'phone', color: '#e5484d' }
  ];
  var SUGG = [['Drink water', 'drop', 'count', 8, 'glasses'], ['Read', 'book', 'count', 20, 'pages'], ['Walk', 'walk', 'count', 8000, 'steps'], ['Meditate', 'leaf', 'time', 10, ''], ['Gym', 'dumbbell', 'check', 0, ''], ['Vitamins', 'pill', 'check', 0, ''], ['No sugar', 'cup', 'check', 0, ''], ['Practise guitar', 'music', 'time', 20, ''], ['In bed by 11', 'bed', 'check', 0, ''], ['Journal', 'pen', 'check', 0, '']];
  // a new habit starts in the colour used least so far; pink and red are only ever picked by hand, as red reads as a warning
  var newColor = function () { var used = {}; S.habits.forEach(function (h) { used[h.color] = (used[h.color] || 0) + 1; }); return COLORS.filter(function (c) { return c !== '#e5508a' && c !== '#e5484d'; }).sort(function (a, b) { return (used[a] || 0) - (used[b] || 0); })[0]; };
  var hexA = function (hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
  // A finished habit fills with its colour, and its words must read on it: a light colour is deepened a little, and one
  // that would turn muddy to carry white (yellow) carries dark words instead.
  function lum(h) { var v = parseInt(String(h).slice(1, 7), 16); return [v >> 16, (v >> 8) & 255, v & 255].map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce(function (a, c, i) { return a + c * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function onWhite(h) { return 1.05 / (lum(h) + 0.05); }
  function darker(h, k) { var v = parseInt(String(h).slice(1, 7), 16); return '#' + [v >> 16, (v >> 8) & 255, v & 255].map(function (c) { return ('0' + Math.round(c * (1 - k)).toString(16)).slice(-2); }).join(''); }
  var DEEP = {};
  function deep(h) { if (!/^#[0-9a-f]{6}$/i.test(h || '')) return h; if (DEEP[h]) return DEEP[h]; var k = 0, c = h; while (onWhite(c) < 4.6 && k < 0.4) { k += 0.03; c = darker(h, k); } return (DEEP[h] = onWhite(c) >= 4.5 ? c : h); }
  function inkOn(h) { return /^#[0-9a-f]{6}$/i.test(h || '') && onWhite(deep(h)) < 4.5 ? '#1d1d1f' : '#fff'; }
  var tone = function (h) { var c = h.color || COLORS[0]; return '--hc:' + c + ';--hc-soft:' + hexA(c, .14) + ';--hc-faint:' + hexA(c, .09) + ';--hd:' + deep(c) + ';--hk:' + inkOn(c); };
  var paint = function (el, h) { var c = h.color || COLORS[0]; el.style.setProperty('--hc', c); el.style.setProperty('--hc-soft', hexA(c, .14)); el.style.setProperty('--hc-faint', hexA(c, .09)); el.style.setProperty('--hd', deep(c)); el.style.setProperty('--hk', inkOn(c)); };
  var guess = function (n) { n = String(n || '').toLowerCase(); return /water|drink|hydrat/.test(n) ? 'drop' : /read|book/.test(n) ? 'book' : /walk|step|run|jog/.test(n) ? 'walk' : /gym|lift|workout|train|exercise|push|press/.test(n) ? 'dumbbell' : /sleep|bed/.test(n) ? 'bed' : /meditat|breath|calm|yoga|stretch/.test(n) ? 'leaf' : /journal|write|diary/.test(n) ? 'pen' : /pill|vitamin|medic|tablet/.test(n) ? 'pill' : /phone|screen|social/.test(n) ? 'phone' : /sun|outside|morning/.test(n) ? 'sun' : /guitar|piano|music|sing/.test(n) ? 'music' : /cook|eat|meal|veg|fruit/.test(n) ? 'fork' : /save|money|spend/.test(n) ? 'wallet' : 'target'; };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.habits);
  if (fresh) S = { habits: [], done: {}, slips: {}, urges: {}, ach: {} };
  ['done', 'slips', 'urges', 'ach', 'notes'].forEach(function (k) { S[k] = S[k] || {}; });
  if (S.showDone == null) S.showDone = true;
  if (S.weekStart == null) S.weekStart = 1;
  var save = function () { UI.store.set(KEY, S); };
  // Older habits were all ticked off, with no time of day.
  S.habits.forEach(function (h, i) { if (!h.type) h.type = 'check'; if (!h.part) h.part = 'any'; if (h.order == null) h.order = i; });
  // Their habits, if they typed some in while the app was being made (window.host.imported): one each, every day.
  if (fresh) {
    try {
      (host && Array.isArray(host.imported) ? host.imported : []).forEach(function (list) {
        (list.rows || []).slice(0, 30).forEach(function (r) {
          var name = Object.keys(r).map(function (k) { return r[k]; }).filter(function (v) { return typeof v === 'string' && v.trim(); })[0];
          if (!name) return;
          var h = { id: uid(), name: String(name).trim().slice(0, 40), icon: guess(name), color: newColor(), kind: 'build', type: 'check', freq: 'daily', days: [1, 2, 3, 4, 5], n: 3, part: 'any', start: today(), made: Date.now(), order: S.habits.length };
          S.habits.push(h); S.done[h.id] = {};
        });
      });
    } catch (e) { /* nothing brought */ }
  }
  if (fresh && !S.habits.length && root.getAttribute('data-demo') === '1') demo();
  if (fresh) save();

  function demo() {
    var t = today(), now = Date.now(), seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var mk = function (o) { var h = Object.assign({ id: uid(), kind: 'build', type: 'check', freq: 'daily', days: [1, 2, 3, 4, 5], n: 3, part: 'any', made: now, order: S.habits.length }, o); S.habits.push(h); S.done[h.id] = {}; return h; };
    var water = mk({ name: 'Drink water', icon: 'drop', color: '#3b7bf0', type: 'count', goal: 8, unit: 'glasses', step: 1, start: add(t, -150) });
    var read = mk({ name: 'Read', icon: 'book', color: '#8a63f2', type: 'count', goal: 20, unit: 'pages', step: 5, part: 'evening', start: add(t, -170) });
    var med = mk({ name: 'Meditate', icon: 'leaf', color: '#0fa3b5', type: 'time', goal: 10, part: 'morning', freq: 'days', days: [1, 2, 3, 4, 5], start: add(t, -120) });
    var bed = mk({ name: 'Make my bed', icon: 'bed', color: '#d99a00', type: 'check', part: 'morning', start: add(t, -90) });
    var gym = mk({ name: 'Gym', icon: 'dumbbell', color: '#f27a2b', type: 'check', freq: 'weekly', n: 3, start: add(t, -160) });
    var walk = mk({ name: 'Walk', icon: 'walk', color: '#1f9d6b', type: 'count', goal: 8000, unit: 'steps', step: 1000, part: 'afternoon', start: add(t, -140) });
    for (var i = 1; i < 180; i++) {
      var k = add(t, -i);
      if (k >= water.start && rnd() < .8) S.done[water.id][k] = rnd() < .85 ? 8 : 5;
      if (k >= read.start && rnd() < (i < 12 ? .98 : .72)) S.done[read.id][k] = rnd() < .8 ? 20 + Math.round(rnd() * 10) : 10;
      if (k >= med.start && wd(k) <= 5 && rnd() < .8) S.done[med.id][k] = 10;
      if (k >= bed.start && rnd() < .7) S.done[bed.id][k] = true;
      if (k >= gym.start && [1, 3, 5].indexOf(wd(k)) >= 0 && rnd() < .82) S.done[gym.id][k] = true;
      if (k >= walk.start && rnd() < .75) S.done[walk.id][k] = rnd() < .8 ? 8000 + Math.round(rnd() * 4) * 500 : 5000;
    }
    for (var j = 1; j <= 11; j++) S.done[read.id][add(t, -j)] = 22;
    S.done[water.id][t] = 3; S.done[med.id][t] = 10; S.done[walk.id][t] = 2000;
    S.done[bed.id][add(t, -4)] = 's';
    S.notes[read.id] = {}; S.notes[read.id][add(t, -1)] = 'Finished the second part. Couldn\\'t put it down.'; S.notes[read.id][add(t, -5)] = 'Only managed a chapter on the train.';
    S.notes[water.id] = {}; S.notes[water.id][add(t, -2)] = 'Hot day, easy.';
    var vape = mk({ kind: 'quit', name: 'Vaping', icon: 'nosmoke', color: '#e5484d', since: now - 12 * DAY - 5 * 36e5, cost: 4.5, start: add(t, -40) });
    S.slips[vape.id] = [now - 26 * DAY]; S.urges[vape.id] = [now - 2 * DAY, now - 5 * DAY, now - 9 * DAY];
  }

  /* ---------- working things out ---------- */
  var hById = function (id) { return S.habits.filter(function (h) { return h.id === id; })[0] || null; };
  var live = function () { return S.habits.filter(function (h) { return !h.archived; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); };
  var builds = function () { return live().filter(function (h) { return h.kind === 'build'; }); };
  var quits = function () { return live().filter(function (h) { return h.kind === 'quit'; }); };
  var goalOf = function (h) { return h.type === 'count' || h.type === 'time' ? Math.max(.1, +h.goal || 1) : 1; };
  var stepOf = function (h) { return h.type === 'time' ? 1 : Math.max(.1, +h.step || 1); };
  var unitOf = function (h) { return h.type === 'time' ? 'min' : String(h.unit || '').trim() || 'times'; };
  var raw = function (h, k) { return (S.done[h.id] || {})[k]; };
  var amt = function (h, k) { var v = raw(h, k); return v === true ? goalOf(h) : typeof v === 'number' ? v : 0; };
  var done = function (h, k) { return amt(h, k) >= goalOf(h) - 1e-9; };
  var skipped = function (h, k) { return raw(h, k) === 's'; };
  var frac = function (h, k) { return Math.min(1, amt(h, k) / goalOf(h)); };
  var setAmt = function (h, k, v) { var d = S.done[h.id] = S.done[h.id] || {}; if (v === 's') d[k] = 's'; else if (!(v > 0)) delete d[k]; else d[k] = h.type === 'check' ? true : Math.round(v * 100) / 100; };
  var wkStart = function (k) { var back = (parse(k).getDay() - S.weekStart + 7) % 7; return add(k, -back); };
  var weekCount = function (h, ws) { var n = 0; for (var i = 0; i < 7; i++) if (done(h, add(ws, i))) n++; return n; };
  // due: is this a day the habit is meant for? A skipped day is not, so it never breaks a run.
  var due = function (h, k) { if (k < h.start || skipped(h, k)) return false; if (h.freq === 'days') return (h.days || []).indexOf(wd(k)) >= 0; return true; };
  // How many in a row. Days come from the kit, where a freeze covers one missed day a week (22 December 2026); a skipped
  // day, or one the habit is not for, neither counts nor breaks. A habit for so many times a week counts whole weeks.
  function run(h) {
    if (h.freq === 'weekly') {
      var t = today(), w = wkStart(t), n = 0, top = 0;
      for (var k = wkStart(h.start); k <= t; k = add(k, 7)) { if (weekCount(h, k) >= h.n) { n++; top = Math.max(top, n); } else if (k !== w) n = 0; }
      return { n: n, best: top };
    }
    return UI.streak(Object.keys(S.done[h.id] || {}).filter(function (k) { return due(h, k) && done(h, k); }), { off: function (k) { return !due(h, k); } });
  }
  function streak(h) { return run(h).n; }
  function best(h) { return run(h).best; }
  // the share of the due days done between two days; today only counts once it is done
  function rate(h, from, to) {
    var t = today(), dueN = 0, n = 0, k = from < h.start ? h.start : from;
    if (h.freq === 'weekly') { for (; k <= to; k = add(k, 1)) if (done(h, k)) n++; var weeks = Math.max(1, Math.round((parse(to) - parse(from < h.start ? h.start : from)) / DAY / 7 + 0.5)); return Math.min(1, n / (h.n * weeks)); }
    for (; k <= to; k = add(k, 1)) { if (!due(h, k) || (k === t && !done(h, k))) continue; dueN++; if (done(h, k)) n++; }
    return dueN ? n / dueN : 0;
  }
  var total = function (h) { var d = S.done[h.id] || {}; return Object.keys(d).filter(function (k) { return done(h, k); }).length; };
  var sumAmt = function (h) { var d = S.done[h.id] || {}, s = 0; Object.keys(d).forEach(function (k) { s += amt(h, k); }); return s; };
  var WDN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var freqText = function (h) { return h.freq === 'weekly' ? plural(h.n, 'time') + ' a week' : h.freq === 'days' ? (h.days || []).length === 5 && (h.days || []).every(function (d) { return d <= 5; }) ? 'Weekdays' : (h.days || []).length === 2 && h.days.indexOf(6) >= 0 && h.days.indexOf(7) >= 0 ? 'Weekends' : (h.days || []).map(function (d) { return WDN[d - 1]; }).join(', ') : 'Every day'; };
  var goalText = function (h) { return h.type === 'count' ? num(goalOf(h)) + ' ' + unitOf(h) : h.type === 'time' ? num(goalOf(h)) + ' min' : ''; };
  // a day: what share of the habits due that day was done (counts and times count in part)
  var dueOn = function (k) { return builds().filter(function (h) { return h.freq !== 'weekly' && due(h, k); }); };
  var dayScore = function (k) { var hs = dueOn(k); if (!hs.length) return null; return hs.reduce(function (s, h) { return s + frac(h, k); }, 0) / hs.length; };
  var dayFrac = function (k) { var hs = dueOn(k); return hs.length ? hs.filter(function (h) { return done(h, k); }).length / hs.length : 0; };
  // quitting
  var lastStart = function (h) { var s = S.slips[h.id] || []; return s.length ? Math.max(h.since, s[s.length - 1]) : h.since; };
  var daysFree = function (h) { return Math.max(0, Math.round((parse(today()) - parse(ymd(new Date(lastStart(h))))) / DAY)); };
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
  var setRing = function (svg, f) { var b = svg && svg.querySelector('.b'); if (!b) return; var c = parseFloat(b.getAttribute('stroke-dasharray')); b.setAttribute('stroke-dashoffset', (c * (1 - Math.max(0, Math.min(1, f)))).toFixed(2)); };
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
    return '<svg class="art" viewBox="0 0 220 170" aria-hidden="true"><circle cx="110" cy="92" r="72" style="fill:var(--accent-soft)"/><circle cx="160" cy="44" r="20" fill="#ffd56b"/>' +
      '<g class="ui-sway"><path d="M110 132V64" stroke="#1f9d6b" stroke-width="5" stroke-linecap="round"/><path d="M110 104c-20-3-31-16-33-34 18 1 31 13 33 34z" fill="#1f9d6b"/><path d="M110 92c17-5 29-18 31-38-18 3-29 17-31 38z" fill="#4fc28e"/><path d="M110 74c-13-4-20-14-20-28 14 3 20 13 20 28z" fill="#8fdcb6"/></g>' +
      '<path d="M80 128h60l-8 34H88z" fill="#f27a2b"/><rect x="74" y="120" width="72" height="14" rx="6" fill="#ff9a52"/><path d="M52 150h116" style="stroke:var(--line)" stroke-width="3" stroke-linecap="round"/></svg>';
  };
  var restArt = function () { // a day with nothing due: a hammock between two trees
    return '<svg class="art" viewBox="0 0 120 92" aria-hidden="true"><circle cx="92" cy="22" r="11" fill="#ffd56b"/><path d="M22 84V38M98 84V44" stroke="#8a6a52" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="32" r="14" fill="#4fc28e"/><circle cx="98" cy="38" r="13" fill="#1f9d6b"/><path d="M24 54c14 22 58 24 72 2" fill="none" stroke="#f27a2b" stroke-width="5" stroke-linecap="round"/><path d="M12 86h96" style="stroke:var(--line)" stroke-width="3" stroke-linecap="round"/></svg>';
  };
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
  // a run the freeze now joins up has its award from the start: nothing pops up on opening, nothing is saved until you do something
  [['run7', 7], ['run30', 30]].forEach(function (a) { if (!fresh && !S.ach[a[0]] && builds().some(function (h) { return h.freq !== 'weekly' && best(h) >= a[1]; })) S.ach[a[0]] = Date.now(); });
  if (fresh && root.getAttribute('data-demo') === '1') { AWARDS.forEach(function (a, i) { if (a[4]()) S.ach[a[0]] = Date.now() - (60 - i * 7) * DAY; }); save(); }
  function checkAwards() {
    var now = Date.now(), got = null;
    AWARDS.forEach(function (a) { if (!S.ach[a[0]] && a[4]()) { S.ach[a[0]] = now; got = got || a[1]; } });
    if (got) { save(); UI.toast('New award: ' + got); }
  }

  /* ---------- today ---------- */
  var sel = today(), partOn = 'all', doneOpen = false;
  var shownOn = function (k) { return builds().filter(function (h) { return k >= h.start && (h.freq === 'weekly' || due(h, k) || skipped(h, k)); }); };
  var isDoneOn = function (h, k) { return done(h, k) || (h.freq === 'weekly' && weekCount(h, wkStart(k)) >= h.n); };
  function heat(h, weeks) {
    var t = today(), start = add(wkStart(t), -7 * (weeks - 1)), out = '';
    for (var w = 0; w < weeks; w++) for (var d = 0; d < 7; d++) {
      var k = add(start, w * 7 + d), c = k > t || k < h.start ? 'x' : done(h, k) ? 'd' : skipped(h, k) ? 's' : amt(h, k) > 0 ? 'p' : '';
      out += '<i class="' + c + (k === t ? ' now' : '') + '"></i>';
    }
    return '<div class="hb-heat" style="grid-template-columns:repeat(' + weeks + ',minmax(0,1fr))">' + out + '</div>';
  }
  function actHTML(h, k) {
    var dn = isDoneOn(h, k) && (h.freq !== 'weekly' || done(h, k)), sk = skipped(h, k);
    if (sk) return icon('repeat');
    if (dn) return icon('done');
    if (h.type === 'count') { var s = stepOf(h); return '+' + (s >= 1000 ? num(s / 1000) + 'k' : num(s)); }
    if (h.type === 'time') return icon('play');
    return '<span style="width:20px;height:20px;border-radius:7px;box-shadow:inset 0 0 0 2.4px currentColor;display:block"></span>';
  }
  function rowHTML(h, k) {
    var a = amt(h, k), g = goalOf(h), dn = isDoneOn(h, k), sk = skipped(h, k), st = streak(h), f = h.type === 'check' ? (done(h, k) ? 1 : 0) : frac(h, k), sub;
    if (sk) sub = 'Skipped, your run is safe';
    else if (h.type === 'count') sub = num(a) + ' of ' + num(g) + ' ' + esc(unitOf(h));
    else if (h.type === 'time') sub = num(a) + ' of ' + num(g) + ' min';
    else if (h.freq === 'weekly') sub = weekCount(h, wkStart(k)) + ' of ' + h.n + ' this week';
    else sub = freqText(h);
    var fl = st ? '<span style="display:inline-flex;align-items:center;gap:3px;flex:none">' + icon('flame') + '<b>' + st + '</b></span><span>&nbsp;·&nbsp;</span>' : '';
    var lab = sk ? 'Unskip ' + h.name : dn && done(h, k) ? (h.type === 'check' ? 'Untick ' + h.name : 'Change ' + h.name) : h.type === 'count' ? 'Add ' + num(stepOf(h)) + ' ' + (stepOf(h) === 1 ? unitOf(h).replace(/(ch|sh|x|ss)es$/, '$1').replace(/([^aeiou])ies$/, '$1y').replace(/([^s])s$/, '$1') : unitOf(h)) : h.type === 'time' ? 'Start the timer for ' + h.name : 'Tick off ' + h.name;
    return '<div class="hb-it' + (dn ? ' done' : '') + (sk ? ' skip' : '') + '" data-h="' + h.id + '" style="' + tone(h) + '"><button class="hb-tr" type="button" data-log="' + h.id + '"><span class="fill" style="width:' + (dn ? 100 : f * 100).toFixed(1) + '%"></span>' + hbIc(h) + '<span class="tx"><span class="nm">' + esc(h.name) + '</span><small>' + fl + '<span>' + sub + '</span></small></span></button><button class="hb-act" type="button" data-act="' + h.id + '" aria-label="' + esc(lab) + '">' + actHTML(h, k) + '</button></div>';
  }
  function renderHome() {
    checkAwards();
    var has = live().length > 0, t = today();
    if (sel > t) sel = t;
    $('#home-body').hidden = !has; $('#first').hidden = has;
    $('#day-t').textContent = !has || sel === t ? 'Today' : sel === add(t, -1) ? 'Yesterday' : nice(sel, { weekday: 'long' });
    $('#day-s').textContent = sel === t || sel === add(t, -1) || !has ? nice(sel, { weekday: 'long', day: 'numeric', month: 'long' }) : nice(sel, { day: 'numeric', month: 'long', year: 'numeric' });
    if (!has) { $('#first-art').innerHTML = potArt(); renderPopular(); return; }
    var first = live().reduce(function (m, h) { return h.start < m ? h.start : m; }, t);
    UI.week($('#week'), { sel: sel, end: t, frac: function (k) { if (k < first) return null; var s = dayScore(k); return s == null ? null : s; }, onTap: function (k) { sel = k; renderHome(); } });
    renderSum(); renderFilter(); renderList(); renderQuits();
  }
  function renderSum() {
    var hs = shownOn(sel).filter(function (h) { return !skipped(h, sel); }), n = hs.length, d = hs.filter(function (h) { return isDoneOn(h, sel); }).length, f = n ? d / n : 0;
    var lead = builds().map(function (h) { return [h, streak(h)]; }).sort(function (a, b) { return b[1] - a[1]; })[0];
    var el = $('#sum');
    if (!n) { el.innerHTML = '<div class="txt" style="padding-right:0"><h2>Nothing due ' + (sel === today() ? 'today' : 'this day') + '</h2><p>A day off. Your runs are safe.</p></div>' + restArt(); return; }
    // until something is logged today it shows the day's target, never 0 of 6 (pick A, 21 December 2026)
    var start = sel === today() && hs.every(function (h) { return !amt(h, sel); });
    el.innerHTML = '<div class="rg">' + ring('', 78, 8, f) + '<b>' + (start ? n : d + '<small>/' + n + '</small>') + '</b></div><div class="txt"><h2>' + (d === n ? 'All done' + (sel === today() ? ' for today' : '') : start ? n + ' to do' : d + ' of ' + n + ' done') + '</h2><p>' + (d === n ? 'Every habit ticked off. Well done.' : start ? 'Tick one off to start.' : plural(n - d, 'habit') + ' to go' + (sel === today() ? ' today.' : '.')) + '</p>' +
      (lead && lead[1] ? '<p class="run">' + icon('flame') + '<span><i>' + esc(lead[0].name) + '</i>' + plural(lead[1], lead[0].freq === 'weekly' ? 'week' : 'day') + ' in a row</span></p>' : '') + '</div>' + sprout(f);
  }
  function renderFilter() {
    var el = $('#filter'), used = {}; builds().forEach(function (h) { used[h.part || 'any'] = 1; });
    var parts = PARTS.filter(function (p) { return used[p[0]]; });
    if (!UI.on('parts') || parts.length < 2) { el.innerHTML = ''; el.hidden = true; partOn = 'all'; return; }
    el.hidden = false; if (partOn !== 'all' && !used[partOn]) partOn = 'all';
    el.innerHTML = '<button class="ui-chip' + (partOn === 'all' ? ' on' : '') + '" type="button" data-p="all">All</button>' + parts.map(function (p) { return '<button class="ui-chip' + (partOn === p[0] ? ' on' : '') + '" type="button" data-p="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    el.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { partOn = b.getAttribute('data-p'); renderFilter(); renderList(); renderQuits(); }; });
  }
  function renderList() {
    var hs = shownOn(sel), el = $('#list');
    if (partOn !== 'all') hs = hs.filter(function (h) { return (h.part || 'any') === partOn; });
    var open = hs.filter(function (h) { return S.showDone || !isDoneOn(h, sel); }), tucked = hs.filter(function (h) { return !S.showDone && isDoneOn(h, sel); });
    var html = '';
    if (!hs.length) html = '<div class="hb-none">' + restArt() + '<b>Nothing here ' + (sel === today() ? 'today' : 'this day') + '</b><p>' + (partOn === 'all' ? 'No habits are due. Add one with the plus.' : 'No habits at this time of day.') + '</p></div>';
    else if (UI.on('parts') && partOn === 'all' && PARTS.filter(function (p) { return open.some(function (h) { return (h.part || 'any') === p[0]; }); }).length > 1) {
      PARTS.forEach(function (p) {
        var g = open.filter(function (h) { return (h.part || 'any') === p[0]; }); if (!g.length) return;
        html += '<div class="hb-group"><div class="hb-gh"><h2>' + icon(p[2]) + p[1] + '</h2><span>' + g.filter(function (h) { return isDoneOn(h, sel); }).length + ' of ' + g.length + '</span></div><div class="hb-items">' + g.map(function (h) { return rowHTML(h, sel); }).join('') + '</div></div>';
      });
    } else if (open.length) html = '<div class="hb-group"><div class="hb-gh"><h2>Habits</h2><span>' + open.filter(function (h) { return isDoneOn(h, sel); }).length + ' of ' + open.length + ' done</span></div><div class="hb-items">' + open.map(function (h) { return rowHTML(h, sel); }).join('') + '</div></div>';
    if (tucked.length) html += '<button class="hb-donefold' + (doneOpen ? ' open' : '') + '" type="button" id="fold">' + (doneOpen ? 'Hide' : 'Show') + ' ' + plural(tucked.length, 'finished habit') + icon('down') + '</button>' + (doneOpen ? '<div class="hb-group"><div class="hb-items">' + tucked.map(function (h) { return rowHTML(h, sel); }).join('') + '</div></div>' : '');
    el.innerHTML = html;
    if ($('#fold')) $('#fold').onclick = function () { doneOpen = !doneOpen; renderList(); };
    el.querySelectorAll('[data-log]').forEach(function (b) { b.onclick = function () { openLog(hById(b.getAttribute('data-log')), sel); }; });
    el.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { act(hById(b.getAttribute('data-act')), sel, b.closest('.hb-it')); }; });
  }
  function act(h, k, row) {
    if (!h) return;
    if (skipped(h, k)) { setAmt(h, k, 0); save(); renderHome(); UI.toast('Back on for ' + (k === today() ? 'today' : nice(k))); return; }
    if (done(h, k) && h.type !== 'check') { openLog(h, k); return; }
    if (h.type === 'time' && !done(h, k)) { openTimer(h, k); return; }
    var was = raw(h, k), before = streak(h);
    if (h.type === 'check') setAmt(h, k, done(h, k) ? 0 : 1); else setAmt(h, k, amt(h, k) + stepOf(h));
    save(); renderHome(); if (UI.top() === 'habit') renderHabit();
    var r = document.querySelector('.hb-it[data-h="' + h.id + '"]'); if (r && done(h, k)) { r.classList.add('pop'); try { if (host && host.haptic) host.haptic('light'); } catch (e) { /* fine */ } }
    var undo = function () { var d = S.done[h.id] = S.done[h.id] || {}; if (was === undefined) delete d[k]; else d[k] = was; save(); renderHome(); };
    if (h.type === 'count') UI.toast(done(h, k) ? h.name + ': goal reached. ' + num(amt(h, k)) + ' ' + unitOf(h) + '.' : num(amt(h, k)) + ' of ' + num(goalOf(h)) + ' ' + unitOf(h), { undo: undo });
    else if (done(h, k)) { var st = streak(h); if (st > before && st > 1) UI.toast(st + ' ' + (h.freq === 'weekly' ? 'weeks' : 'days') + ' in a row. Keep it going.', { undo: undo }); }
  }
  function renderPopular() {
    $('#popular').innerHTML = POPULAR.filter(function (p) { return p.kind === 'build' || UI.on('quit'); }).map(function (p, i) {
      return '<button class="hb-popr" type="button" data-pop="' + POPULAR.indexOf(p) + '" style="' + tone(p) + '">' + hbIc(p) + '<span style="min-width:0;flex:1"><span class="hb-name">' + esc(p.kind === 'quit' ? 'Quit ' + p.name.toLowerCase() : p.name) + '</span><span class="hb-sub">' + (p.kind === 'quit' ? 'Count the days since' : p.type === 'count' ? num(p.goal) + ' ' + p.unit + ' a day' : p.type === 'time' ? p.goal + ' minutes a day' : p.freq === 'weekly' ? p.n + ' times a week' : 'Every day') + '</span></span><span class="add">' + icon('add') + '</span></button>';
    }).join('');
    $$('#popular [data-pop]').forEach(function (b) { b.onclick = function () { var p = POPULAR[+b.getAttribute('data-pop')]; if (p.kind === 'quit') { openEdit(null, 'quit', p); return; } addHabit(p); }; });
  }
  function addHabit(p) {
    var h = { id: uid(), kind: 'build', name: p.name, icon: p.icon, color: p.color, type: p.type || 'check', goal: p.goal || 1, unit: p.unit || '', step: p.step || 1, freq: p.freq || 'daily', days: [1, 2, 3, 4, 5], n: p.n || 3, part: p.part || 'any', start: today(), made: Date.now(), order: S.habits.length };
    S.habits.push(h); S.done[h.id] = {}; save(); renderHome();
    UI.toast('Added ' + h.name, { undo: function () { S.habits.splice(S.habits.indexOf(h), 1); delete S.done[h.id]; save(); renderHome(); } });
  }
  function renderQuits() {
    var qs = quits(), sec = $('#quit-sec'); sec.hidden = !qs.length || !UI.on('quit') || partOn !== 'all'; if (sec.hidden) return;
    $('#quit-n').textContent = qs.length > 1 ? plural(qs.length, 'thing') : '';
    $('#quits').innerHTML = qs.map(function (h) {
      var n = daysFree(h), m = milestone(n), sv = saved(h);
      return '<button class="hb-quit" type="button" data-q="' + h.id + '" style="' + tone(h) + '"><span style="display:flex;align-items:center;gap:12px">' + hbIc(h) + '<span style="min-width:0;flex:1"><span class="hb-name">' + esc(h.name) + '</span><span class="hb-sub">Next: ' + esc(nextText(m)) + '</span></span></span><span class="hb-qn"><b>' + n + '</b><span>' + (n === 1 ? 'day' : 'days') + ' free</span>' + (sv ? '<em>' + money(sv) + ' saved</em>' : '') + '</span>' +
        '<span class="hb-medals">' + MS.slice(0, 7).map(function (x) { var got = Math.max(n, bestRun(h)) >= x; return '<span class="hb-medal' + (got ? ' got' : '') + (!got && x === m.next ? ' next' : '') + '">' + medal(h.color || COLORS[0], medalText(msShort(x), got), got) + '</span>'; }).join('') + '</span></button>';
    }).join('');
    $$('#quits [data-q]').forEach(function (b) { b.onclick = function () { openQuit(b.getAttribute('data-q')); }; });
  }

  /* ---------- your habits ---------- */
  function renderOver() {
    var bs = builds(), arch = S.habits.filter(function (h) { return h.archived; }), t = today();
    $('#o-sub').textContent = [bs.length ? plural(bs.length, 'habit') : '', quits().length && UI.on('quit') ? plural(quits().length, 'thing') + ' quit' : ''].filter(Boolean).join(', ');
    $('#o-cards').innerHTML = bs.length ? bs.map(function (h) {
      var st = streak(h), r = Math.round(rate(h, add(t, -29), t) * 100);
      return '<button class="hb-card" type="button" data-open="' + h.id + '" style="' + tone(h) + '"><span style="display:flex;align-items:center;gap:12px">' + hbIc(h) + '<span style="min-width:0;flex:1"><span class="hb-name">' + esc(h.name) + '</span><span class="hb-sub">' + (st ? icon('flame') + '<b>' + st + '</b>&nbsp;· ' : '') + esc(freqText(h)) + (goalText(h) ? ', ' + esc(goalText(h)) : '') + '</span></span><span class="hb-pct" style="font:700 15px/20px var(--ui-font);color:color-mix(in oklab, var(--hc) 66%, var(--ink));font-variant-numeric:tabular-nums">' + r + '%</span></span>' + heat(h, 20) + '</button>';
    }).join('') + (UI.on('quit') ? quits().map(function (h) { var n = daysFree(h); return '<button class="hb-card" type="button" data-q="' + h.id + '" style="' + tone(h) + '"><span style="display:flex;align-items:center;gap:12px">' + hbIc(h) + '<span style="min-width:0;flex:1"><span class="hb-name">' + esc(h.name) + '</span><span class="hb-sub">' + plural(n, 'day') + ' free, best ' + plural(bestRun(h), 'day') + '</span></span></span></button>'; }).join('') : '') : '<div class="hb-none">' + restArt() + '<b>No habits yet</b><p>Add one with the plus.</p></div>';
    $$('#o-cards [data-open]').forEach(function (b) { b.onclick = function () { openHabit(b.getAttribute('data-open')); }; });
    $$('#o-cards [data-q]').forEach(function (b) { b.onclick = function () { openQuit(b.getAttribute('data-q')); }; });
    // the last seven days as a grid, to fill in
    var days = []; for (var i = 6; i >= 0; i--) days.push(add(t, -i));
    $('#o-wk').hidden = $('#o-wk-say').hidden = !bs.length; $('#o-wk-none').innerHTML = bs.length ? '' : '<div class="hb-none">' + restArt() + '<b>No habits yet</b><p>Add one with the plus.</p></div>';
    $('#o-wk').innerHTML = bs.length ? '<div class="row head"><span></span>' + days.map(function (k) { return '<span class="' + (k === t ? 't' : '') + '">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'][wd(k) - 1] + '<br>' + parse(k).getDate() + '</span>'; }).join('') + '</div>' +
      bs.map(function (h) {
        var rr = run(h);
        return '<div class="row" style="' + tone(h) + '"><span class="nm"><i>' + icon(h.icon) + '</i><span>' + esc(h.name) + '</span></span>' + days.map(function (k) {
          if (k < h.start) return '<span class="c"></span>';
          var c = done(h, k) ? 'd' : skipped(h, k) ? 's' : amt(h, k) > 0 ? 'p' : rr.state && rr.state(k) === 'freeze' ? 'z' : '';
          return '<button class="c ' + c + '" type="button" data-wk="' + h.id + '|' + k + '" aria-label="' + esc(h.name) + ', ' + nice(k, { weekday: 'long', day: 'numeric', month: 'long' }) + '">' + (c === 'd' ? icon('done') : c === 'z' ? icon('snow') : '') + '</button>';
        }).join('') + '</div>';
      }).join('') : '';
    $$('#o-wk [data-wk]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-wk').split('|'), h = hById(p[0]); if (h.type !== 'check' || skipped(h, p[1])) { openLog(h, p[1]); return; } setAmt(h, p[1], done(h, p[1]) ? 0 : 1); save(); renderOver(); }; });
    $('#o-arch-sec').hidden = !arch.length; $('#o-arch-n').textContent = arch.length ? plural(arch.length, 'habit') : '';
    $('#o-arch').innerHTML = arch.map(function (h) { return '<div class="ui-row" style="' + tone(h) + '"><span class="hb-ic" style="width:32px;height:32px;border-radius:10px">' + icon(h.icon) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(h.name) + '</span><span class="ui-row-sub">' + plural(total(h), 'day') + ' done</span></span><button class="ui-btn sm tinted" type="button" data-unarch="' + h.id + '">Bring back</button></div>'; }).join('');
    $$('#o-arch [data-unarch]').forEach(function (b) { b.onclick = function () { var h = hById(b.getAttribute('data-unarch')); h.archived = false; save(); renderOver(); UI.toast(h.name + ' is back on Today'); }; });
  }

  /* ---------- progress ---------- */
  var range = 7;
  $$('#p-range button').forEach(function (b) { b.onclick = function () { range = +b.getAttribute('data-v'); renderStats(); }; });
  function renderStats() {
    $$('#p-range button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === range); });
    var t = today(), from = add(t, -(range - 1)), bs = builds(), body = $('#p-body'), html = '';
    $('#p-sub').textContent = range === 7 ? 'The last seven days' : range === 30 ? 'The last 30 days' : 'The last year';
    if (!bs.some(total)) { body.innerHTML = '<div class="hb-none">' + restArt() + '<b>Nothing to show yet</b><p>' + (bs.length ? 'Tick one off' : 'Add a habit') + ', and your weeks and months show up here.</p></div>'; return; }
    var scores = [], perfect = 0, partial = 0, missed = 0, checks = 0;
    for (var k = from; k <= t; k = add(k, 1)) { var s = dayScore(k); scores.push([k, s]); if (s == null) continue; if (k === t && s < 1) continue; if (s >= 1) perfect++; else if (s > 0) partial++; else missed++; }
    bs.forEach(function (h) { for (var d = from; d <= t; d = add(d, 1)) if (done(h, d)) checks++; });
    var counted = scores.filter(function (x) { return x[1] != null && !(x[0] === t && x[1] < 1); }), avg = counted.length ? counted.reduce(function (a, x) { return a + x[1]; }, 0) / counted.length : 0;
    var pFrom = add(from, -range), prev = []; for (var q = pFrom; q < from; q = add(q, 1)) { var ps = dayScore(q); if (ps != null) prev.push(ps); }
    var pavg = prev.length ? prev.reduce(function (a, b) { return a + b; }, 0) / prev.length : null, diff = pavg == null ? null : Math.round((avg - pavg) * 100);
    html += '<div class="hb-score"><div class="rg">' + ring('', 92, 9, avg) + '<b>' + (counted.length ? Math.round(avg * 100) + '<small>%</small>' : '–') + '</b></div><div style="min-width:0"><h2>Your average day</h2><p>' + (!counted.length ? 'Your first whole day shows here tomorrow.' : diff == null ? 'How much of each day\\'s habits you did.' : diff === 0 ? 'The same as the ' + (range === 7 ? 'week' : range === 30 ? 'month' : 'year') + ' before.' : (diff > 0 ? 'Up ' : 'Down ') + Math.abs(diff) + '% on the ' + (range === 7 ? 'week' : range === 30 ? 'month' : 'year') + ' before.') + '</p></div></div>';
    var bestNow = bs.map(function (h) { return best(h); }).reduce(function (a, b) { return Math.max(a, b); }, 0);
    html += '<div class="hb-figs">' + [[perfect, perfect === 1 ? 'Perfect day' : 'Perfect days'], [checks, 'Done'], [bestNow, 'Best run'], [bs.length, bs.length === 1 ? 'Habit' : 'Habits']].map(function (f) { return '<div class="hb-fig"><b>' + f[0].toLocaleString('en-GB') + '</b><span>' + f[1] + '</span></div>'; }).join('') + '</div>';
    html += '<div class="hb-sec"><div class="hb-sechead"><h2>' + (range === 365 ? 'Each month' : 'Each day') + '</h2><span>How much was done</span></div><div class="hb-panel"><div id="p-bars"></div></div></div>';
    var all = perfect + partial + missed || 1;
    html += '<div class="hb-sec"><div class="hb-sechead"><h2>Your days</h2><span>' + plural(perfect + partial + missed, 'day') + '</span></div><div class="hb-panel"><div class="hb-perf"><i style="width:' + (perfect / all * 100).toFixed(1) + '%;background:var(--accent)"></i><i style="width:' + (partial / all * 100).toFixed(1) + '%;background:color-mix(in srgb, var(--accent) 40%, var(--surface))"></i><i style="width:' + (missed / all * 100).toFixed(1) + '%;background:var(--fill2)"></i></div><div class="hb-legend"><span><i style="background:var(--accent)"></i>' + perfect + ' perfect</span><span><i style="background:color-mix(in srgb, var(--accent) 40%, var(--surface))"></i>' + partial + ' in part</span><span><i style="background:var(--fill2)"></i>' + missed + ' missed</span></div></div></div>';
    html += '<div class="hb-sec"><div class="hb-sechead"><h2>By day of the week</h2></div><div class="hb-panel"><div id="p-wd"></div></div></div>';
    var ranked = bs.map(function (h) { return [h, rate(h, from, t)]; }).sort(function (a, b) { return b[1] - a[1]; });
    html += '<div class="hb-sec"><div class="hb-sechead"><h2>Your habits</h2><span>Done when due</span></div><div class="hb-panel"><div class="hb-rank">' + ranked.map(function (x) { var p = Math.round(x[1] * 100); return '<div style="' + tone(x[0]) + '"><i class="ic">' + icon(x[0].icon) + '</i><span class="nm"><span>' + esc(x[0].name) + '</span><em><u style="width:' + p + '%"></u></em></span><b>' + p + '%</b></div>'; }).join('') + '</div></div></div>';
    html += '<div class="hb-sec"><div class="hb-sechead"><h2>Awards</h2><span>' + AWARDS.filter(function (a) { return S.ach[a[0]]; }).length + ' of ' + AWARDS.length + '</span></div><div class="hb-panel"><div class="hb-awards">' + AWARDS.map(function (a) { var got = !!S.ach[a[0]]; return '<div class="hb-award' + (got ? '' : ' locked') + '">' + awardSvg(a, got) + '<b>' + a[1] + '</b><span>' + (got ? nice(ymd(new Date(S.ach[a[0]])), { day: 'numeric', month: 'short' }) : a[2]) + '</span></div>'; }).join('') + '</div></div></div>';
    body.innerHTML = html;
    var items;
    if (range === 365) { items = []; for (var mth = 11; mth >= 0; mth--) { var d0 = new Date(); d0.setDate(1); d0.setMonth(d0.getMonth() - mth); var y = d0.getFullYear(), mo = d0.getMonth(), acc = [], kk; for (var dd = 1; dd <= 31; dd++) { var dt = new Date(y, mo, dd); if (dt.getMonth() !== mo) break; kk = ymd(dt); if (kk > t) break; var sc = dayScore(kk); if (sc != null && !(kk === t && sc < 1)) acc.push(sc); } items.push({ label: d0.toLocaleDateString('en-GB', { month: 'narrow' }), v: acc.length ? Math.round(acc.reduce(function (a, b) { return a + b; }, 0) / acc.length * 100) : 0 }); } }
    else items = scores.map(function (x) { return { label: range === 7 ? nice(x[0], { weekday: 'short' }) : String(parse(x[0]).getDate()), v: x[1] == null ? 0 : Math.round(x[1] * 100) }; });
    UI.bars($('#p-bars'), { items: items, height: 140, every: range === 30 ? 5 : 1, fmt: function (v) { return Math.round(v) + '%'; } });
    var wdS = [[], [], [], [], [], [], []]; scores.forEach(function (x) { if (x[1] != null && !(x[0] === t && x[1] < 1)) wdS[wd(x[0]) - 1].push(x[1]); });
    UI.bars($('#p-wd'), { items: WDN.map(function (n, i) { var a = wdS[i]; return { label: n, v: a.length ? Math.round(a.reduce(function (p, c) { return p + c; }, 0) / a.length * 100) : 0 }; }), height: 120, fmt: function (v) { return Math.round(v) + '%'; } });
  }

  /* ---------- a habit's page ---------- */
  var cur = null, dMonth = null;
  function openHabit(id) { cur = hById(id); if (!cur) return; dMonth = null; renderHabit(); UI.push('habit'); }
  function renderHabit() {
    var h = cur; if (!h || S.habits.indexOf(h) < 0) return;
    var t = today(), r = run(h), st = r.n, bst = r.best, none = !total(h), r30 = Math.round(rate(h, add(t, -29), t) * 100), wk = h.freq === 'weekly', body = $('#d-body');
    paint($('#habit'), h); $('#d-nav').textContent = h.name;
    var notes = S.notes[h.id] || {}, nk = Object.keys(notes).filter(function (k) { return notes[k]; }).sort().reverse();
    var tdn = done(h, t), tsk = skipped(h, t);
    var html = '<div class="hb-dethead">' + hbIc(h) + '<div style="min-width:0"><h1 class="ui-title1">' + esc(h.name) + '</h1><p>' + esc(freqText(h)) + (goalText(h) ? ', ' + esc(goalText(h)) : '') + (h.part && h.part !== 'any' ? ', ' + PARTS.filter(function (p) { return p[0] === h.part; })[0][1].toLowerCase() : '') + '</p></div></div>' +
      '<div class="hb-dband"><svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 1 2 2 3 3 3 0-3-1-5 0-8z" fill="#fff"/></svg><div class="n">' + (none ? '<b>' + (wk ? 'Week 1' : 'Day 1') + '</b>' : st || !bst ? '<b>' + st + '</b><span>' + (wk ? (st === 1 ? 'week' : 'weeks') : (st === 1 ? 'day' : 'days')) + ' in a row</span>' : '<b>' + bst + '</b><span>' + (wk ? (bst === 1 ? 'week' : 'weeks') : (bst === 1 ? 'day' : 'days')) + ', your best run</span>') + '</div>' +
      (wk ? '' : '<div id="d-dots"></div>') + '<p>' + (none ? 'It starts the first time you do it.' : st && r.note ? esc(r.note) + '.' : st || !bst ? 'Best run ' + plural(bst, wk ? 'week' : 'day') + ', and ' + r30 + '% of the last 30 days.' : 'Do it ' + (wk ? 'this week' : 'today') + ' to start a new one.') + '</p></div>' +
      '<div class="hb-dacts"><button class="ui-btn tinted" type="button" id="d-log">' + (h.type === 'check' ? (tdn ? 'Done today' : 'Tick off today') : h.type === 'time' ? (tdn ? 'Change today' : 'Start the timer') : 'Log today') + '</button><button class="ui-btn gray" type="button" id="d-skip">' + (tsk ? 'Unskip today' : 'Skip today') + '</button></div>' +
      (none ? '' : '<div class="hb-figs">' + [[total(h), 'Done'], [r30 + '%', 'Last 30 days'], [bst, 'Best run'], h.type === 'check' ? [Math.round(rate(h, h.start, t) * 100) + '%', 'All time'] : [num(sumAmt(h)), h.type === 'time' ? 'Minutes' : unitOf(h).slice(0, 12)]].map(function (f) { return '<div class="hb-fig"><b>' + (typeof f[0] === 'number' ? f[0].toLocaleString('en-GB') : f[0]) + '</b><span>' + esc(f[1]) + '</span></div>'; }).join('') + '</div>') +
      '<div class="hb-sec"><div class="hb-sechead"><h2>Your days</h2><span>Tap a day to change it</span></div><div class="hb-panel" style="padding:8px 4px 6px"><div id="d-cal"></div></div></div>' +
      (h.type !== 'check' ? '<div class="hb-sec"><div class="hb-sechead"><h2>The last two weeks</h2><span>Goal ' + esc(goalText(h)) + '</span></div><div class="hb-panel"><div id="d-amt"></div></div></div>' : '') +
      '<div class="hb-sec"><div class="hb-sechead"><h2>By day of the week</h2><span>Times done</span></div><div class="hb-panel"><div id="d-wd"></div></div></div>' +
      '<div class="hb-sec"><div class="hb-sechead"><h2>Last 6 months</h2><span>' + plural(total(h), 'day') + '</span></div><div class="hb-panel">' + heat(h, 26) + '</div></div>' +
      '<div class="hb-sec hb-notes"><div class="hb-sechead"><h2>Notes</h2><span>' + (nk.length ? plural(nk.length, 'note') : '') + '</span></div><div class="ui-list" style="margin:0 var(--side);border-radius:22px;box-shadow:var(--lift);overflow:hidden">' + nk.slice(0, 20).map(function (k) { return '<button class="ui-row" type="button" data-note="' + k + '"><span class="ui-row-main"><span class="ui-row-title">' + nice(k, { weekday: 'long', day: 'numeric', month: 'long' }) + '</span><span class="ui-row-sub">' + esc(notes[k]) + '</span></span></button>'; }).join('') + '<button class="ui-row" type="button" id="d-note"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">' + (notes[t] ? 'Change today\\'s note' : 'Add a note for today') + '</span></span></button></div></div>';
    body.innerHTML = html;
    if (!wk) UI.dots($('#d-dots'), r, { icon: 'flame' });
    UI.calendar($('#d-cal'), { month: dMonth || new Date(), mark: function (k) { if (k < h.start || k > t) return ''; return done(h, k) ? 'done' : skipped(h, k) ? 'skip' : amt(h, k) > 0 ? 'part' : r.state && r.state(k) === 'freeze' ? 'frz' : ''; }, onTap: function (k) { if (k < h.start) { UI.toast('That\\'s before you started this habit.'); return; } openLog(h, k); } });
    if ($('#d-amt')) { var it = []; for (var i = 13; i >= 0; i--) { var k = add(t, -i); it.push({ label: nice(k, { weekday: 'narrow' }), v: amt(h, k), cls: done(h, k) ? '' : 'low' }); } UI.bars($('#d-amt'), { items: it, goal: goalOf(h), goalLabel: 'Goal', height: 130, fmt: function (v) { return num(v); } }); }
    var wdc = [0, 0, 0, 0, 0, 0, 0]; Object.keys(S.done[h.id] || {}).forEach(function (k) { if (done(h, k)) wdc[wd(k) - 1]++; });
    UI.bars($('#d-wd'), { items: WDN.map(function (n, i) { return { label: n, v: wdc[i] }; }), height: 110 });
    $('#d-log').onclick = function () { if (h.type === 'check') { act(h, t); } else if (h.type === 'time' && !tdn) openTimer(h, t); else openLog(h, t); };
    $('#d-skip').onclick = function () { var was = raw(h, t); setAmt(h, t, tsk ? 0 : 's'); save(); renderHabit(); renderHome(); UI.toast(tsk ? 'Back on for today' : 'Skipped today. Your run is safe.', { undo: function () { var d = S.done[h.id] = S.done[h.id] || {}; if (was === undefined) delete d[t]; else d[t] = was; save(); renderHabit(); renderHome(); } }); };
    $$('#d-body [data-note]').forEach(function (b) { b.onclick = function () { openNote(h, b.getAttribute('data-note')); }; });
    $('#d-note').onclick = function () { openNote(h, t); };
  }
  $('#d-edit').onclick = function () { if (cur) openEdit(cur); };

  /* ---------- something being quit ---------- */
  var curQ = null, qTimer = 0;
  function openQuit(id) { curQ = hById(id); if (!curQ) return; renderQuit(); UI.push('quit'); }
  function renderQuit() {
    var h = curQ; if (!h) return;
    var n = daysFree(h), ls = lastStart(h), m = milestone(n), slips = S.slips[h.id] || [], urges = S.urges[h.id] || [];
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
    var sv = saved(h), best = Math.max(n, bestRun(h));
    $('#q-figs').innerHTML = [[sv ? money(sv) : bestRun(h), sv ? 'Saved' : 'Best run'], [urges.length, 'Urges beaten'], [slips.length, slips.length === 1 ? 'Slip' : 'Slips']].map(function (f) { return '<div class="hb-fig"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    $('#q-ms-n').textContent = MS.filter(function (x) { return x <= best; }).length + ' of ' + MS.length; // a slip starts the count again and takes no medal back (22 December 2026)
    $('#q-medals').innerHTML = MS.map(function (x) { var got = best >= x, next = !got && x === m.next; return '<span class="hb-medal' + (got ? ' got' : '') + (next ? ' next' : '') + '">' + medal(h.color || COLORS[0], medalText(msShort(x), got), got) + '<span>' + msName(x) + '</span></span>'; }).join('');
    var slipDays = {}; slips.forEach(function (s) { slipDays[ymd(new Date(s))] = 1; });
    var startK = ymd(new Date(h.since)), t = today();
    UI.calendar($('#q-cal'), { month: h._month || new Date(), mark: function (k) { return slipDays[k] ? 'slip' : k >= startK && k <= t ? 'free' : ''; } });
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
  $('#q-edit').onclick = function () { if (curQ) openEdit(curQ); };

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#s-done'), S.showDone);
    $$('#s-week button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.weekStart); });
    var hs = live();
    $('#s-habits').innerHTML = hs.map(function (h, i) {
      return '<div class="ui-row" style="' + tone(h) + '"><span class="hb-ic" style="width:32px;height:32px;border-radius:10px">' + icon(h.icon) + '</span><button class="ui-row-main" type="button" data-se="' + h.id + '" style="text-align:left;background:none;color:inherit"><span class="ui-row-title">' + esc(h.name) + '</span><span class="ui-row-sub">' + (h.kind === 'quit' ? 'Quitting' : esc(freqText(h))) + '</span></button>' +
        '<button class="ui-iconbtn bare" type="button" data-up="' + h.id + '" aria-label="Move ' + esc(h.name) + ' up"' + (i ? '' : ' disabled style="opacity:.3"') + '>' + icon('back').replace('class="ui-i"', 'class="ui-i" style="transform:rotate(90deg)"') + '</button></div>';
    }).join('') || '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-sub">No habits yet.</span></span></div>';
    $$('#s-habits [data-se]').forEach(function (b) { b.onclick = function () { openEdit(hById(b.getAttribute('data-se'))); }; });
    $$('#s-habits [data-up]').forEach(function (b) { b.onclick = function () { var l = live(), i = l.indexOf(hById(b.getAttribute('data-up'))); if (i < 1) return; l.forEach(function (x, j) { x.order = j; }); l[i].order = i - 1; l[i - 1].order = i; save(); renderSet(); renderHome(); }; });
  }
  $('#s-done').onclick = function () { S.showDone = !S.showDone; save(); renderSet(); renderHome(); };
  $$('#s-week button').forEach(function (b) { b.onclick = function () { S.weekStart = +b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  $('#s-copy').onclick = function () {
    var lines = ['Date,Habit,Amount,Done,Note'];
    S.habits.forEach(function (h) { var d = S.done[h.id] || {}, nt = S.notes[h.id] || {}; Object.keys(d).sort().forEach(function (k) { lines.push([k, '"' + h.name.replace(/"/g, '""') + '"', d[k] === 's' ? 'skipped' : num(amt(h, k)), done(h, k) ? 'yes' : 'no', '"' + String(nt[k] || '').replace(/"/g, '""') + '"'].join(',')); }); });
    try { navigator.clipboard.writeText(lines.join('\\n')).then(function () { UI.toast('Copied. Paste it into a spreadsheet.'); }, function () { UI.toast('Couldn\\'t copy here'); }); } catch (e) { UI.toast('Couldn\\'t copy here'); }
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S));
    S = { habits: [], done: {}, slips: {}, urges: {}, ach: {}, notes: {}, showDone: old.showDone, weekStart: old.weekStart }; save();
    UI.pop(); UI.show('home'); sel = today(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderHome(); } });
  };

  /* ---------- make or change a habit ---------- */
  var E = null;
  var goalStep = function (g, type) { return type === 'time' ? (g < 5 ? 1 : 5) : g < 10 ? 1 : g < 50 ? 5 : g < 200 ? 10 : g < 1000 ? 50 : 500; };
  function openEdit(h, kind, preset) {
    var isNew = !h, p = preset || null;
    E = { h: h, kind: h ? h.kind : kind || 'build', icon: h ? h.icon : p ? p.icon : 'target', color: h ? h.color : p ? p.color : newColor(), type: h ? h.type || 'check' : 'check', goal: h && h.goal || 8, step: h && h.step || 1, freq: h ? h.freq || 'daily' : 'daily', days: h ? (h.days || [1, 2, 3, 4, 5]).slice() : [1, 2, 3, 4, 5], n: h && h.n || 3, part: h ? h.part || 'any' : 'any', when: isNew ? 'now' : '', iconSet: !!(h || p) };
    $('#e-title').textContent = isNew ? (E.kind === 'quit' ? 'Quit something' : 'New habit') : 'Edit habit';
    $('#e-save').textContent = isNew ? 'Add' : 'Save';
    $('#e-name').value = h ? h.name : p ? p.name : '';
    $('#e-unit').value = h ? h.unit || '' : ''; $('#e-step').value = h && h.step && h.step !== 1 ? h.step : '';
    $('#e-date').value = h && h.kind === 'quit' ? ymd(new Date(h.since)) : today(); $('#e-date').max = today();
    $('#e-cost').value = h && h.cost ? h.cost : '';
    $('#e-del-sec').hidden = isNew;
    paintEdit(); UI.sheet('edit');
  }
  function paintEdit() {
    var q = E.kind === 'quit';
    $$('#e-kind button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.kind); });
    $('#e-kind-wrap').style.display = E.h ? 'none' : '';
    $('#e-build').hidden = q; $('#e-quit').hidden = !q;
    $('#e-name').placeholder = q ? 'Vaping' : 'Read 20 pages';
    paint($('#edit'), E); $('#e-ic').innerHTML = icon(E.icon);
    $('#e-sugg').innerHTML = q ? '' : SUGG.map(function (s, i) { return '<button class="ui-chip" type="button" data-sg="' + i + '">' + esc(s[0]) + '</button>'; }).join('');
    $('#e-sugg').hidden = q || !!E.h;
    $$('#e-sugg [data-sg]').forEach(function (b) { b.onclick = function () { var s = SUGG[+b.getAttribute('data-sg')]; $('#e-name').value = s[0]; E.icon = s[1]; E.iconSet = true; E.type = s[2]; if (s[3]) E.goal = s[3]; $('#e-unit').value = s[4]; if (s[2] === 'count' && s[3] >= 1000) $('#e-step').value = 1000; paintEdit(); }; });
    $$('#e-type button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.type); });
    $('#e-goal-sec').hidden = E.type === 'check';
    $('#e-goal').textContent = num(E.goal);
    var u = $('#e-unit').value.trim() || 'times';
    $('#e-goal-s').textContent = E.type === 'time' ? (E.goal === 1 ? 'minute' : 'minutes') + (E.freq === 'weekly' ? ' each time' : ' a day') : u + (E.freq === 'weekly' ? ' each time' : ' a day');
    $('#e-unit-row').hidden = E.type !== 'count';
    $('#e-goal-m').disabled = E.goal <= 1;
    $$('#e-freq button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.freq); });
    $('#e-days').hidden = E.freq !== 'days'; $('#e-n-row').hidden = E.freq !== 'weekly';
    $('#e-days').innerHTML = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (d, i) { return '<button class="ui-chip' + (E.days.indexOf(i + 1) >= 0 ? ' on' : '') + '" type="button" data-d="' + (i + 1) + '" aria-label="' + WDN[i] + '">' + d + '</button>'; }).join('');
    $$('#e-days [data-d]').forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), i = E.days.indexOf(d); if (i >= 0) E.days.splice(i, 1); else E.days.push(d); E.days.sort(); paintEdit(); }; });
    $('#e-n').textContent = E.n; $('#e-n-m').disabled = E.n <= 1; $('#e-n-p').disabled = E.n >= 7;
    $$('#e-part button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.part); });
    $$('#e-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.when); });
    $('#e-date-wrap').hidden = !(E.when === 'pick' || (!E.when && E.h));
    $('#e-icons').innerHTML = ICONS.map(function (ic) { return '<button type="button" data-ic="' + ic + '" class="' + (ic === E.icon ? 'on' : '') + '" aria-label="Icon ' + ic + '">' + icon(ic) + '</button>'; }).join('');
    $$('#e-icons [data-ic]').forEach(function (b) { b.onclick = function () { E.icon = b.getAttribute('data-ic'); E.iconSet = true; paintEdit(); }; });
    $('#e-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (c === E.color ? 'on' : '') + '" style="background:' + c + ';color:' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('');
    $$('#e-colors [data-c]').forEach(function (b) { b.onclick = function () { E.color = b.getAttribute('data-c'); paintEdit(); }; });
  }
  $('#e-goal-m').innerHTML = icon('minus'); $('#e-goal-p').innerHTML = icon('add'); $('#e-n-m').innerHTML = icon('minus'); $('#e-n-p').innerHTML = icon('add');
  $('#e-goal-m').onclick = function () { var s = goalStep(E.goal - 1, E.type); E.goal = Math.max(1, Math.round((E.goal - s) / s) * s || 1); paintEdit(); };
  $('#e-goal-p').onclick = function () { var s = goalStep(E.goal, E.type); E.goal = Math.min(100000, Math.round((E.goal + s) / s) * s); paintEdit(); };
  $('#e-n-m').onclick = function () { E.n = Math.max(1, E.n - 1); paintEdit(); };
  $('#e-n-p').onclick = function () { E.n = Math.min(7, E.n + 1); paintEdit(); };
  $$('#e-kind button').forEach(function (b) { b.onclick = function () { E.kind = b.getAttribute('data-v'); $('#e-title').textContent = E.kind === 'quit' ? 'Quit something' : 'New habit'; paintEdit(); }; });
  $$('#e-type button').forEach(function (b) { b.onclick = function () { E.type = b.getAttribute('data-v'); if (E.type === 'time' && E.goal > 120) E.goal = 10; paintEdit(); }; });
  $$('#e-freq button').forEach(function (b) { b.onclick = function () { E.freq = b.getAttribute('data-v'); paintEdit(); }; });
  $$('#e-part button').forEach(function (b) { b.onclick = function () { E.part = b.getAttribute('data-v'); paintEdit(); }; });
  $$('#e-when [data-v]').forEach(function (b) { b.onclick = function () { E.when = b.getAttribute('data-v'); paintEdit(); }; });
  $('#e-unit').oninput = function () { $('#e-goal-s').textContent = ($('#e-unit').value.trim() || 'times') + (E.freq === 'weekly' ? ' each time' : ' a day'); };
  $('#e-name').oninput = function () { if (!E.iconSet) { E.icon = guess($('#e-name').value); $('#e-ic').innerHTML = icon(E.icon); } };
  $('#e-cancel').onclick = function () { UI.close('edit'); };
  $('#e-save').onclick = function () {
    var name = $('#e-name').value.trim(); if (!name) { UI.need('#e-name', E.kind === 'quit' ? 'Say what you\\'re quitting first.' : 'Give your habit a name first.'); return; }
    var isNew = !E.h, h = E.h || { id: uid(), start: today(), made: Date.now(), order: S.habits.length };
    if (E.kind === 'build' && E.freq === 'days' && !E.days.length) { UI.need('#e-days', 'Pick at least one day.'); return; }
    var since = null;
    if (E.kind === 'quit') {
      if (E.when === 'now') since = Date.now(); else if (E.when === 'y') since = Date.now() - DAY;
      else if (E.when === 'pick' || (!E.when && E.h)) { var v = $('#e-date').value; if (!v) { UI.need('#e-date', 'Pick the day it last happened.'); return; } if (v > today()) { UI.need('#e-date', 'That\\'s still to come. Pick a day that has passed.'); return; } since = v === today() ? Date.now() : parse(v).getTime() + 12 * 36e5; }
    }
    h.kind = E.kind; h.name = name.slice(0, 40); h.icon = E.icon; h.color = E.color;
    if (E.kind === 'build') {
      h.type = E.type; h.goal = E.type === 'check' ? 1 : E.goal; h.unit = E.type === 'count' ? $('#e-unit').value.trim().slice(0, 14) : '';
      var st = parseFloat($('#e-step').value); h.step = E.type === 'count' && st > 0 ? Math.min(st, h.goal) : 1;
      h.freq = E.freq; h.days = E.days.slice(); h.n = E.n; h.part = E.part;
    } else { if (since != null && (isNew || since !== h.since)) { h.since = since; h.exact = E.when === 'now'; } h.cost = Math.max(0, parseFloat($('#e-cost').value) || 0); h.type = 'check'; h.part = 'any'; }
    if (isNew) { S.habits.push(h); S.done[h.id] = S.done[h.id] || {}; }
    save(); UI.close('edit'); renderAll();
    if (isNew) UI.toast(E.kind === 'quit' ? 'Counting the days. You\\'ve got this.' : 'Added ' + h.name, { undo: function () { S.habits.splice(S.habits.indexOf(h), 1); delete S.done[h.id]; save(); renderAll(); } });
    else UI.toast('Saved');
  };
  $('#e-arch').onclick = function () {
    var h = E.h; if (!h) return; h.archived = true; save(); UI.close('edit'); if (UI.top() === 'habit' || UI.top() === 'quit') UI.pop(); renderAll();
    UI.toast(h.name + ' archived. Find it under Your habits.', { undo: function () { h.archived = false; save(); renderAll(); } });
  };
  $('#e-del').setAttribute('data-confirm', 'This habit, and every day you ticked it. You can undo it straight after.');
  $('#e-del').onclick = function () {
    var h = E.h; if (!h) return; var i = S.habits.indexOf(h), d = S.done[h.id], nt = S.notes[h.id];
    S.habits.splice(i, 1); delete S.done[h.id]; delete S.notes[h.id]; save(); UI.close('edit'); if (UI.top() === 'habit' || UI.top() === 'quit') UI.pop(); renderAll();
    UI.toast('Deleted ' + h.name, { undo: function () { S.habits.splice(i, 0, h); S.done[h.id] = d; if (nt) S.notes[h.id] = nt; save(); renderAll(); } });
  };

  /* ---------- a day: an amount, a tick, a note ---------- */
  var L = null;
  function openLog(h, k) {
    if (!h) return; L = { h: h, k: k };
    paint($('#log'), h);
    $('#l-day').textContent = k === today() ? 'Today' : k === add(today(), -1) ? 'Yesterday' : nice(k);
    $('#l-ic').innerHTML = icon(h.icon); $('#l-name').textContent = h.name;
    $('#l-note').value = (S.notes[h.id] || {})[k] || '';
    paintLog(); UI.sheet('log', { onClose: keepNote });
  }
  function paintLog() {
    var h = L.h, k = L.k, a = amt(h, k), g = goalOf(h), chk = h.type === 'check', st = streak(h), sk = skipped(h, k);
    $('#l-goal').textContent = (chk ? freqText(h) : 'Goal ' + goalText(h) + (h.freq === 'weekly' ? ' each time' : ' a day')) + (st ? ', ' + plural(st, h.freq === 'weekly' ? 'week' : 'day') + ' in a row' : '');
    $('.hb-amt').hidden = chk; $('.hb-amtbar').hidden = chk; $('#l-quick').hidden = chk; $('#l-check').hidden = !chk;
    if (chk) { $('#l-tick').textContent = done(h, k) ? 'Done. Tap to undo' : 'Mark as done'; $('#l-tick').className = 'ui-btn block' + (done(h, k) ? ' tinted' : ''); }
    else {
      $('#l-v').textContent = num(a); $('#l-u').textContent = 'of ' + num(g) + ' ' + (h.type === 'time' ? 'minutes' : unitOf(h));
      $('#l-bar').style.width = Math.min(100, a / g * 100).toFixed(1) + '%';
      $('#l-m').disabled = a <= 0;
      var s = stepOf(h), q = h.type === 'time' ? [[5, '+5 min'], [15, '+15 min']] : [[s, '+' + num(s)], [s * 5, '+' + num(s * 5)]];
      if (a < g) q.push([g - a, a > 0 ? 'Fill the rest' : 'All of it']);
      if (h.type === 'time' && a < g) q.push(['timer', 'Start the timer']);
      $('#l-quick').innerHTML = q.map(function (x, i) { return '<button class="ui-chip" type="button" data-q="' + i + '">' + esc(x[1]) + '</button>'; }).join('');
      $$('#l-quick [data-q]').forEach(function (b) { b.onclick = function () { var x = q[+b.getAttribute('data-q')]; if (x[0] === 'timer') { UI.close('log'); setTimeout(function () { openTimer(h, k); }, 260); return; } logTo(Math.max(0, amt(h, k) + x[0])); }; });
    }
    $('#l-skip').textContent = sk ? 'Unskip this day' : 'Skip this day';
  }
  function logTo(v) {
    var h = L.h, k = L.k, wasDone = done(h, k); setAmt(h, k, v); save(); paintLog(); renderAll(true);
    if (!wasDone && done(h, k)) { var st = streak(h); UI.toast(h.name + ' done' + (st > 1 ? '. ' + st + ' in a row.' : '.')); }
  }
  $('#l-m').innerHTML = icon('minus'); $('#l-p').innerHTML = icon('add');
  $('#l-m').onclick = function () { logTo(Math.max(0, amt(L.h, L.k) - stepOf(L.h))); };
  $('#l-p').onclick = function () { logTo(amt(L.h, L.k) + stepOf(L.h)); };
  $('#l-tick').onclick = function () { logTo(done(L.h, L.k) ? 0 : 1); };
  $('#l-skip').onclick = function () { var h = L.h, k = L.k, sk = skipped(h, k); setAmt(h, k, sk ? 0 : 's'); save(); paintLog(); renderAll(true); UI.toast(sk ? 'Back on' : 'Skipped. Your run is safe.'); };
  $('#l-more').onclick = function () { var h = L.h; UI.close('log'); setTimeout(function () { if (UI.top() === 'habit' && cur === h) return; openHabit(h.id); }, 240); };
  $('#l-ok').onclick = function () { UI.close('log'); };
  function keepNote() {
    if (!L) return; var h = L.h, k = L.k, v = $('#l-note').value.trim().slice(0, 300), nt = S.notes[h.id] = S.notes[h.id] || {};
    if ((nt[k] || '') === v) return; if (v) nt[k] = v; else delete nt[k]; save(); if (UI.top() === 'habit') renderHabit();
  }

  /* ---------- a timer ---------- */
  var T = { h: null, k: null, run: false, end: 0, left: 0, base: 0, tick: 0 };
  function openTimer(h, k) {
    T.h = h; T.k = k; T.base = amt(h, k); T.left = Math.max(0, (goalOf(h) - T.base) * 6e4); T.run = false;
    paint($('#timer'), h); $('#t-name').textContent = h.name;
    $('#t-ring').querySelector('svg') && $('#t-ring').querySelector('svg').remove();
    $('#t-ring').insertAdjacentHTML('afterbegin', ring('', 236, 14, T.base / goalOf(h)));
    $('#t-say').textContent = T.base > 0 ? num(T.base) + ' of ' + num(goalOf(h)) + ' minutes done today.' : 'The minutes count towards today, even if you stop early.';
    paintTimer(); UI.sheet('timer', { onClose: pauseTimer });
  }
  function paintTimer() {
    var g = goalOf(T.h) * 6e4, left = T.run ? Math.max(0, T.end - Date.now()) : T.left, m = Math.floor(left / 6e4), s = Math.floor(left % 6e4 / 1e3);
    $('#t-left').textContent = m + ':' + (s < 10 ? '0' : '') + s; $('#t-sub').textContent = T.run ? 'to go' : left < g ? 'paused' : 'of ' + num(goalOf(T.h)) + ' minutes';
    setRing($('#t-ring svg'), 1 - left / g);
    $('#t-go').textContent = T.run ? 'Pause' : left < g - 500 && left > 0 ? 'Carry on' : 'Start';
    if (T.run && left <= 0) finishTimer();
  }
  function chime() { try { var A = window.AudioContext || window.webkitAudioContext, c = new A(); [660, 880].forEach(function (f, i) { var o = c.createOscillator(), gn = c.createGain(); o.frequency.value = f; gn.gain.setValueAtTime(.0001, c.currentTime + i * .22); gn.gain.exponentialRampToValueAtTime(.25, c.currentTime + i * .22 + .02); gn.gain.exponentialRampToValueAtTime(.0001, c.currentTime + i * .22 + .5); o.connect(gn); gn.connect(c.destination); o.start(c.currentTime + i * .22); o.stop(c.currentTime + i * .22 + .55); }); } catch (e) { /* no sound here */ } }
  function finishTimer() {
    clearInterval(T.tick); T.run = false; T.left = 0; setAmt(T.h, T.k, goalOf(T.h)); save(); renderAll(true); chime();
    UI.close('timer'); var st = streak(T.h); UI.toast(T.h.name + ' done' + (st > 1 ? '. ' + st + ' in a row.' : '. Well done.'));
  }
  function pauseTimer() {
    if (!T.h) return; clearInterval(T.tick);
    if (T.run) { T.left = Math.max(0, T.end - Date.now()); T.run = false; }
    var got = Math.round((goalOf(T.h) - T.left / 6e4) * 10) / 10; // the minutes done today, counting what was there before
    if (got > amt(T.h, T.k) + .05) { setAmt(T.h, T.k, got); save(); renderAll(true); }
  }
  $('#t-go').onclick = function () {
    if (T.run) { pauseTimer(); paintTimer(); return; }
    if (T.left <= 0) T.left = Math.max(0, (goalOf(T.h) - amt(T.h, T.k)) * 6e4) || goalOf(T.h) * 6e4;
    T.end = Date.now() + T.left; T.run = true; clearInterval(T.tick); T.tick = setInterval(paintTimer, 250); paintTimer();
  };
  $('#t-reset').onclick = function () { clearInterval(T.tick); T.run = false; T.base = amt(T.h, T.k); T.left = Math.max(0, (goalOf(T.h) - T.base) * 6e4); if (!T.left) T.left = goalOf(T.h) * 6e4; paintTimer(); UI.toast('Ready when you are'); };
  $('#t-done').onclick = function () { clearInterval(T.tick); T.run = false; setAmt(T.h, T.k, goalOf(T.h)); save(); UI.close('timer'); renderAll(true); UI.toast(T.h.name + ' done'); };
  $('#t-close').onclick = function () { UI.close('timer'); };

  /* ---------- a note ---------- */
  var N = null;
  function openNote(h, k) {
    N = { h: h, k: k }; var v = (S.notes[h.id] || {})[k] || '';
    $('#n-day').textContent = k === today() ? 'Today' : nice(k); $('#n-text').value = v; $('#n-del-wrap').hidden = !v; UI.sheet('note');
  }
  $('#n-cancel').onclick = function () { UI.close('note'); };
  $('#n-save').onclick = function () {
    var v = $('#n-text').value.trim().slice(0, 300); if (!v) { UI.need('#n-text', 'Write your note first.'); return; }
    (S.notes[N.h.id] = S.notes[N.h.id] || {})[N.k] = v; save(); UI.close('note'); renderHabit();
  };
  $('#n-del').onclick = function () { var nt = S.notes[N.h.id] || {}, was = nt[N.k]; delete nt[N.k]; save(); UI.close('note'); renderHabit(); UI.toast('Note deleted', { undo: function () { nt[N.k] = was; save(); renderHabit(); } }); };

  /* ---------- moving around ---------- */
  function renderAll(quiet) {
    renderHome();
    var t = UI.top();
    if (t === 'over') renderOver(); else if (t === 'stats') renderStats(); else if (t === 'habit') renderHabit(); else if (t === 'quit') renderQuit(); else if (t === 'set') renderSet();
  }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $('#gear').innerHTML = icon('settings'); $('#add').innerHTML = icon('add'); $('#o-add').innerHTML = icon('add');
  $('#gear').onclick = function () { renderSet(); UI.push('set'); };
  $('#add').onclick = function () { openEdit(null, 'build'); };
  $('#o-add').onclick = function () { openEdit(null, 'build'); };
  $('#first-build').onclick = function () { openEdit(null, 'build'); };
  $('#first-quit').onclick = function () { openEdit(null, 'quit'); };
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'over') renderOver(); else if (to === 'stats') renderStats(); else renderHome();
      UI.show(to);
    };
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (sel > today()) sel = today(); renderAll(); } });
  UI.show('home'); renderHome();
})();
<\/script>
</body>
</html>
`;export{e as default};