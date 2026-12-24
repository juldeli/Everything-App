var e=`<!doctype html>
<!-- NAME: Workout Log
IDEA: Log every set, see last time's numbers, and beat them.
SHORT: Log every set, beat last time
PALETTE: #10182a, #1f7aec, #ffffff, #111318, #22a559
MODEL: Hevy, Strong, Fitbod, Liftoff -->
<html lang="en" data-seed="#1f7aec" data-mood="light" data-corners="soft" data-density="regular" data-setlook="cards" data-kit="1"
  data-pin="bg:#f4f5f7;surface:#ffffff;surface2:#ffffff;ink:#111318;ink2:#666c77;ink3:#a2a7b1;line:#e3e5ea;fill:#eceef2;fill2:#dfe2e8;accent:#1f7aec;accent-soft:#e6effd;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4f5f7">
<title>Workout Log</title>
<script type="application/json" id="ui-features">
[
{
"id": "explore",
"label": "Ready-made routines",
"say": "Twelve ready-made plans to start from, like push pull legs",
"icon": "list",
"hide": "[data-act=explore], #explore"
},
{
"id": "rest",
"label": "Rest timer",
"say": "Counts down between sets, with a sound",
"icon": "timer",
"hide": ".wo-xrest, [data-rtrest], [data-xrest], #lv-rest, #rest-open, .ui-row:has(#s-rest)"
},
{
"id": "lift",
"label": "Warm-ups and plates",
"say": "Warm-up sets worked out for you, and which plates to load",
"icon": "dumbbell",
"hide": ""
},
{
"id": "prog",
"label": "Progress",
"say": "Charts of every lift, and the muscles you worked",
"icon": "chart",
"hide": "[data-tab=prog]"
},
{
"id": "build",
"label": "Build me a workout",
"say": "Shows what you trained longest ago, and builds today's workout from it",
"icon": "sparkle",
"hide": "#build-sec"
},
{
"id": "body",
"label": "Body measurements",
"say": "Waist, chest, arms, body fat and more, each with its own line",
"icon": "ruler",
"hide": "#meas-row, #s-meas"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --done: #22a559; --done-soft: #e3f5e8; --warm: #e8860f; --drop: #8b5cf6; --fail: #e5484d; --gold: #f0aa13; --gold-soft: #fdf2d6; --gold-deep: #b97a06; --wo-lit: var(--accent); --lift: 0 1px 2px rgba(17, 19, 24, .04), 0 8px 22px rgba(17, 19, 24, .06); }
:root[data-dark] { --done-soft: color-mix(in srgb, var(--done) 22%, var(--bg)); --gold-soft: color-mix(in srgb, var(--gold) 20%, var(--surface)); --lift: none; }
.wo-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.wo-card { background: var(--surface); border-radius: var(--r-card); box-shadow: var(--lift); }
.wo-pad { padding-left: var(--side); padding-right: var(--side); }
.wo-strong { font-weight: 600; }
:root.wo-minion .has-tabbar .ui-scroll { padding-bottom: calc(150px + var(--safe-bottom)); }

/* the top row */
.wo-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 14px; }
.wo-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-top .acts { display: flex; gap: 8px; flex: none; }
.wo-top .ui-roundbtn { width: 36px; height: 36px; box-shadow: var(--lift); }
.wo-top .ui-roundbtn svg.ui-i { width: 20px; height: 20px; }

/* section heads */
.wo-h { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 26px var(--side) 10px; }
.wo-h h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.01em; }
.wo-h > span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.wo-h > button { font: 500 16px/20px var(--ui-font); color: var(--accent); min-height: 32px; }
.wo-h .ui-seg { min-width: 168px; }
.wo-h .ui-seg button { height: 28px; font-size: 13px; }

/* the week: a bar that takes a plate for every workout */
.wo-week { display: block; width: calc(100% - 2 * var(--side)); margin: 10px var(--side) 0; padding: 18px 18px 14px; text-align: left; }
.wo-week:active { transform: scale(.985); transition-duration: 60ms; }
.wo-week { transition: transform var(--t-tick) var(--ease); }
.wo-wtop { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.wo-wtop small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.wo-wtop strong { display: block; margin-top: 2px; font: 800 34px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.wo-wtop strong em { font-style: normal; margin-left: 6px; font: 600 17px/22px var(--ui-font); letter-spacing: 0; color: var(--ink2); }
.wo-wtop p { margin: 5px 0 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wo-bar { display: block; width: 100%; height: auto; margin-top: 14px; overflow: visible; }
.wo-bar .pl { transform-box: fill-box; transform-origin: center; }
.wo-bar .pl.new { animation: wo-plate 520ms cubic-bezier(.2, .9, .3, 1.2) both; }
@keyframes wo-plate { from { transform: scaleY(.2); opacity: 0; } to { transform: none; opacity: 1; } }
.wo-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); margin-top: 12px; }
.wo-day { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.wo-day b { font: 600 12px/14px var(--ui-font); color: var(--ink3); }
.wo-day i { width: 9px; height: 9px; border-radius: 50%; background: var(--fill2); }
.wo-day.on i { background: var(--accent); }
.wo-day.today b { color: var(--ink); }
.wo-day.today i { box-shadow: 0 0 0 2px var(--surface), 0 0 0 3.5px var(--ink3); }

/* quick start and routines */
.wo-quick { display: flex; align-items: center; justify-content: center; gap: 8px; width: calc(100% - 2 * var(--side)); height: 54px; margin: 0 var(--side); border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); font: 600 17px/22px var(--ui-font); color: var(--ink); transition: transform var(--t-tick) var(--ease); }
.wo-quick svg.ui-i { color: var(--accent); width: 22px; height: 22px; stroke-width: 2.2; }
.wo-quick:active, .wo-two button:active, .wo-rt:active { transform: scale(.98); transition-duration: 60ms; }
.wo-two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 0 var(--side); }
.wo-two button { display: flex; align-items: center; justify-content: center; gap: 8px; height: 48px; border-radius: 14px; background: var(--surface); box-shadow: var(--lift); font: 600 16px/20px var(--ui-font); transition: transform var(--t-tick) var(--ease); }
.wo-two svg.ui-i { width: 20px; height: 20px; color: var(--accent); }
.wo-rts { display: grid; gap: 12px; padding: 0 var(--side); }
@media (min-width: 640px) { .wo-rts { grid-template-columns: 1fr 1fr; } }
.wo-rt { position: relative; padding: 16px 16px 16px; transition: transform var(--t-tick) var(--ease); }
.wo-rt-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.wo-rt-h b { font: 700 18px/23px var(--ui-font); min-width: 0; }
.wo-rt-h button { flex: none; width: 44px; height: 44px; margin: -11px -12px -11px 0; border-radius: 10px; display: grid; place-items: center; color: var(--ink2); }
.wo-rt-h button:active { background: var(--fill); }
.wo-rt p { margin: 6px 0 14px; font: 400 15px/20px var(--ui-font); color: var(--ink2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.wo-rt .ui-btn { width: 100%; height: 44px; font-size: 16px; }
.wo-rt .meta { display: flex; gap: 14px; margin: -6px 0 14px; font: 500 13px/18px var(--ui-font); color: var(--ink3); }
.wo-rtempty { padding: 22px 20px 20px; text-align: center; }
.wo-rtempty svg.art { width: 132px; height: auto; display: block; margin: 0 auto 10px; }
.wo-rtempty h3 { margin: 0; font: 700 19px/24px var(--ui-display); }
.wo-rtempty p { margin: 6px auto 16px; max-width: 280px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* the workout in progress */
.wo-live { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; background: var(--bg); transform: translateY(100%); transition: transform var(--t-screen) var(--ease-sheet); box-shadow: 0 -8px 30px rgba(0, 0, 0, .12); }
.wo-live.is-open { transform: none; }
.wo-live[hidden] { display: none; }
.wo-lbar { flex: none; position: relative; z-index: 3; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 8px; padding: calc(var(--safe-top) + 6px) var(--side) 8px; background: var(--bg); transition: box-shadow var(--t-tick) linear; }
.wo-lbar.is-scrolled { box-shadow: 0 .5px 0 var(--line); }
.wo-lbar .l { display: flex; align-items: center; gap: 6px; }
.wo-lbar .r { display: flex; justify-content: flex-end; }
.wo-lbar h2 { margin: 0; font: 600 17px/22px var(--ui-font); text-align: center; white-space: nowrap; }
.wo-lbar .ui-btn { height: 36px; padding: 0 16px; font-size: 16px; }
.wo-iconbtn { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; color: var(--ink); background: var(--fill); transition: transform var(--t-tick) var(--ease); }
.wo-iconbtn:active { transform: scale(.9); transition-duration: 60ms; }
.wo-timerbtn { height: 38px; padding: 0 12px 0 10px; border-radius: 19px; display: inline-flex; align-items: center; gap: 6px; background: var(--fill); font: 600 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); transition: background var(--t-tick) linear, color var(--t-tick) linear; }
.wo-timerbtn svg.ui-i { width: 20px; height: 20px; }
.wo-timerbtn.on { background: var(--accent-soft); color: var(--accent); }
.wo-lscroll { flex: 1; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; padding-bottom: calc(110px + var(--safe-bottom)); scrollbar-width: none; }
.wo-lscroll::-webkit-scrollbar { display: none; }
.wo-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 6px var(--side) 2px; }
.wo-stats small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.wo-stats b { display: block; font: 700 19px/25px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.wo-stats b.on { color: var(--accent); }
.wo-lempty { text-align: center; padding: 48px 32px 8px; }
.wo-lempty svg.art { width: 120px; height: auto; display: block; margin: 0 auto 12px; }
.wo-lempty h3 { margin: 0; font: 700 20px/25px var(--ui-display); }
.wo-lempty p { margin: 6px 0 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.wo-lacts { display: grid; gap: 10px; padding: 26px var(--side) 0; }
.wo-lacts .ui-btn { height: 50px; font-size: 17px; }
.wo-lacts .ui-btn.plain { color: var(--bad); height: 44px; }

/* one exercise in a workout */
.wo-xb { margin-top: 22px; }
.wo-xh { display: flex; align-items: center; gap: 12px; padding: 0 var(--side); }
.wo-xic { flex: none; width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
:root[data-dark] .wo-xic { background: var(--fill); }
.wo-xic svg.ui-i { width: 22px; height: 22px; }
.wo-xname { flex: 1; min-width: 0; text-align: left; font: 600 17px/22px var(--ui-font); color: var(--accent); }
.wo-xname:active { opacity: .6; }
.wo-xmore { flex: none; width: 36px; height: 36px; border-radius: 10px; display: grid; place-items: center; color: var(--ink2); }
.wo-xmore:active { background: var(--fill); }
.wo-xnote { display: block; width: calc(100% - 2 * var(--side)); margin: 8px var(--side) 0; padding: 0; border: 0; outline: 0; resize: none; background: transparent; color: var(--ink); font: 400 16px/21px var(--ui-font); overflow: hidden; }
.wo-xnote::placeholder { color: var(--ink3); }
.wo-xrest { display: inline-flex; align-items: center; gap: 6px; margin: 6px var(--side) 0; min-height: 28px; font: 500 14px/18px var(--ui-font); color: var(--accent); font-variant-numeric: tabular-nums; }
.wo-xrest svg.ui-i { width: 17px; height: 17px; }
.wo-sets { margin-top: 6px; }
.wo-sh, .wo-sr { display: grid; grid-template-columns: 40px minmax(0, 1fr) 70px 62px 44px; align-items: center; column-gap: 6px; padding: 0 calc(var(--side) - 6px); }
.wo-sh.k-r, .wo-sr.k-r, .wo-sh.k-t, .wo-sr.k-t { grid-template-columns: 40px minmax(0, 1fr) 80px 44px; }
.wo-sh.k-d, .wo-sr.k-d { grid-template-columns: 40px minmax(0, 1fr) 62px 70px 44px; }
.wo-sh { height: 30px; font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.wo-sh span { text-align: center; }
.wo-sh svg.ui-i { width: 16px; height: 16px; margin: 0 auto; display: block; stroke-width: 2.4; }
.wo-sw { background: var(--bad); }
.wo-sr { min-height: 46px; background: var(--bg); transition: background var(--t-row) var(--ease); }
.wo-sr.done { background: var(--done-soft); }
.wo-sl { justify-self: center; min-width: 30px; height: 30px; padding: 0 6px; border-radius: 8px; display: grid; place-items: center; background: var(--fill); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.wo-sl.w { color: color-mix(in oklab, var(--warm) 62%, var(--ink)); }
.wo-sl.d { color: color-mix(in oklab, var(--drop) 70%, var(--ink)); }
.wo-sl.f { color: color-mix(in oklab, var(--fail) 75%, var(--ink)); }
.wo-sr.done .wo-sl { background: transparent; }
.wo-prev { min-width: 0; height: 34px; padding: 0 2px; font: 400 15px/34px var(--ui-font); color: var(--ink3); text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.wo-prev:not([disabled]):active { color: var(--ink); }
.wo-num { width: 100%; height: 34px; padding: 0 4px; border: 0; outline: 0; border-radius: 8px; background: var(--fill); color: var(--ink); text-align: center; font: 600 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; transition: box-shadow var(--t-tick) linear, background var(--t-tick) linear; -webkit-appearance: none; appearance: none; }
.wo-num::placeholder { color: var(--ink3); font-weight: 500; }
.wo-num:focus { background: var(--surface); box-shadow: 0 0 0 2px var(--accent); }
.wo-sr.done .wo-num { background: transparent; }
.wo-num.shake { animation: wo-shake 320ms ease-out; box-shadow: 0 0 0 2px var(--bad); }
@keyframes wo-shake { 20% { transform: translateX(-4px); } 45% { transform: translateX(4px); } 70% { transform: translateX(-2px); } }
.wo-chkc { position: relative; justify-self: center; }
.wo-chk { width: 38px; height: 34px; border-radius: 8px; display: grid; place-items: center; background: var(--fill); color: var(--ink3); transition: background var(--t-tick) linear, color var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.wo-chk svg.ui-i { width: 20px; height: 20px; stroke-width: 2.6; }
.wo-chk:active { transform: scale(.88); transition-duration: 60ms; }
.wo-sr.done .wo-chk { background: var(--done); color: #fff; }
.wo-sr.pop .wo-chk { animation: wo-pop 360ms cubic-bezier(.2, .9, .3, 1.3); }
@keyframes wo-pop { 0% { transform: scale(.8); } 60% { transform: scale(1.1); } 100% { transform: none; } }
.wo-prb { position: absolute; top: -6px; right: -7px; width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; background: var(--gold); color: #fff; box-shadow: 0 0 0 2px var(--done-soft); pointer-events: none; }
.wo-prb svg.ui-i { width: 12px; height: 12px; stroke-width: 2.6; }
.wo-addset { display: flex; align-items: center; justify-content: center; gap: 6px; width: calc(100% - 2 * var(--side)); height: 36px; margin: 8px var(--side) 0; border-radius: 9px; background: var(--fill); font: 600 15px/20px var(--ui-font); color: var(--ink); }
.wo-addset svg.ui-i { width: 18px; height: 18px; }
.wo-addset:active { background: var(--fill2); }

/* rest timer, along the bottom of a workout */
.wo-rest { position: absolute; left: 12px; right: 12px; bottom: calc(12px + var(--safe-bottom)); z-index: 4; display: flex; align-items: center; gap: 8px; height: 62px; padding: 0 9px 0 16px; overflow: hidden; border-radius: 18px; background: var(--ink); color: var(--bg); box-shadow: 0 10px 30px rgba(0, 0, 0, .22); transform: translateY(160%); transition: transform var(--t-screen) var(--ease-sheet); }
.wo-rest.is-open { transform: none; }
.wo-rest .main { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; text-align: left; color: inherit; height: 100%; }
.wo-rest .main svg.rg { width: 34px; height: 34px; flex: none; transform: rotate(-90deg); }
.wo-rest .main small { display: block; font: 500 12px/15px var(--ui-font); opacity: .66; }
.wo-rest .main b { display: block; font: 700 22px/26px var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-rest .adj { height: 38px; min-width: 46px; padding: 0 8px; border-radius: 11px; background: color-mix(in srgb, var(--bg) 14%, transparent); color: inherit; font: 600 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-rest .adj.skip { background: var(--accent); color: var(--accent-ink); padding: 0 12px; }
.wo-rest .adj:active { opacity: .7; }
.wo-rest.ding { animation: wo-ding 700ms ease-out; }
@keyframes wo-ding { 25% { transform: scale(1.03); } 50% { transform: none; } 75% { transform: scale(1.02); } }

/* the bar that brings a workout back */
.wo-mini { position: absolute; left: 10px; right: 10px; bottom: calc(64px + var(--safe-bottom)); z-index: 7; display: flex; align-items: center; gap: 12px; height: 56px; padding: 0 16px; border-radius: 16px; background: var(--surface); text-align: left; box-shadow: 0 8px 26px rgba(0, 0, 0, .14), 0 0 0 .5px var(--line); animation: wo-up var(--t-screen) var(--ease-sheet) both; }
.wo-mini[hidden] { display: none; }
@keyframes wo-up { from { transform: translateY(30px); opacity: 0; } }
.wo-mini .dot { flex: none; width: 10px; height: 10px; border-radius: 50%; background: var(--done); box-shadow: 0 0 0 4px var(--done-soft); }
.wo-mini .t { flex: 1; min-width: 0; }
.wo-mini b { display: block; font: 600 15px/19px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-mini small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wo-mini .go { flex: none; font: 600 15px/20px var(--ui-font); color: var(--accent); }
.wo-mini:active { transform: scale(.98); }

/* history */
.wo-month { display: flex; align-items: baseline; justify-content: space-between; padding: 22px var(--side) 10px; }
.wo-month h2 { margin: 0; font: 700 18px/23px var(--ui-display); }
.wo-month span { font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.wo-hl { display: grid; gap: 12px; padding: 0 var(--side); }
.wo-hc { display: block; width: 100%; padding: 16px; text-align: left; transition: transform var(--t-tick) var(--ease); }
.wo-hc:active { transform: scale(.985); transition-duration: 60ms; }
.wo-hc h3 { margin: 0; font: 700 17px/22px var(--ui-font); }
.wo-hc time { display: block; margin-top: 2px; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.wo-hst { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 10px; }
.wo-hst span { display: inline-flex; align-items: center; gap: 5px; font: 500 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-hst svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.wo-hst .pr { color: var(--gold-deep); }
:root[data-dark] .wo-hst .pr { color: var(--gold); }
.wo-hst .pr svg.ui-i { color: var(--gold); }
.wo-hex { display: grid; gap: 5px; margin-top: 12px; padding-top: 11px; border-top: .5px solid var(--line); }
.wo-hex div { display: flex; justify-content: space-between; gap: 12px; font: 400 15px/20px var(--ui-font); }
.wo-hex div span:first-child { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-hex div span:last-child { flex: none; color: var(--ink2); font-variant-numeric: tabular-nums; }
.wo-hex .hd { font: 600 13px/17px var(--ui-font); color: var(--ink3); }
.wo-hex .more { color: var(--ink3); }
.wo-empty { text-align: center; padding: 40px 32px 0; }
.wo-empty svg.art { width: 128px; height: auto; display: block; margin: 0 auto 12px; }
.wo-empty h3 { margin: 0; font: 700 20px/25px var(--ui-display); }
.wo-empty p { margin: 6px auto 18px; max-width: 290px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* a past workout */
.wo-wdh { padding: 4px var(--side) 0; }
.wo-wdh h1 { margin: 0; font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; }
.wo-wdh p { margin: 4px 0 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.wo-figs { display: grid; grid-template-columns: repeat(var(--n, 4), minmax(0, 1fr)); gap: 8px; padding: 18px var(--side) 0; }
.wo-fig small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; }
.wo-fig b { display: block; font: 700 21px/27px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.wo-fig b em { font-style: normal; margin-left: 2px; font: 600 14px/18px var(--ui-font); letter-spacing: 0; color: var(--ink2); }
.wo-fig.gold b { color: var(--gold-deep); }
:root[data-dark] .wo-fig.gold b { color: var(--gold); }
.wo-wnote { margin: 16px var(--side) 0; padding: 12px 14px; border-radius: 12px; background: var(--fill); font: 400 15px/21px var(--ui-font); white-space: pre-wrap; }
.wo-dx { margin-top: 24px; }
.wo-dx .wo-xh { margin-bottom: 8px; }
.wo-dtab { margin: 0 var(--side); }
.wo-dtab div { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 38px; padding: 0 12px 0 4px; border-radius: 10px; font: 400 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-dtab div:nth-child(even) { background: var(--fill); }
.wo-dtab div.hd { min-height: 26px; background: none; font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.wo-dtab .lb { text-align: center; font-weight: 700; }
.wo-dtab .lb.w { color: color-mix(in oklab, var(--warm) 62%, var(--ink)); } .wo-dtab .lb.d { color: color-mix(in oklab, var(--drop) 70%, var(--ink)); } .wo-dtab .lb.f { color: color-mix(in oklab, var(--fail) 75%, var(--ink)); }
.wo-dtab em { font-style: normal; color: var(--ink2); font-size: 14px; display: inline-flex; align-items: center; gap: 6px; }
.wo-dtab em svg.ui-i { width: 16px; height: 16px; color: var(--gold); }
.wo-dxnote { margin: 0 var(--side) 8px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* exercises */
.wo-chiprow { display: flex; gap: 8px; overflow-x: auto; padding: 12px var(--side) 6px; scrollbar-width: none; }
.wo-chiprow::-webkit-scrollbar { display: none; }
.wo-chiprow .ui-chip { flex: none; }
.wo-letter { padding: 18px var(--side) 4px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.wo-er { position: relative; display: flex; align-items: center; gap: 12px; width: 100%; min-height: 66px; padding: 10px var(--side); text-align: left; transition: background var(--t-tick) linear; }
.wo-er + .wo-er::before { content: ""; position: absolute; top: 0; right: 0; left: calc(var(--side) + 56px); height: .5px; background: var(--line); }
.wo-er:active { background: var(--fill); transition-duration: 0ms; }
.wo-eqi { flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); transition: background var(--t-tick) linear, color var(--t-tick) linear; }
:root[data-dark] .wo-eqi { background: var(--fill); }
.wo-eqi svg.ui-i { width: 22px; height: 22px; }
.wo-er .tx { flex: 1; min-width: 0; }
.wo-er b { display: block; font: 500 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; }
.wo-er small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-er .ui-chev { flex: none; color: var(--ink3); width: 14px; height: 14px; stroke-width: 2.4; }
.wo-er .pick { flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.8px var(--fill2); color: transparent; transition: background var(--t-tick) linear, box-shadow var(--t-tick) linear; }
.wo-er .pick svg.ui-i { width: 16px; height: 16px; stroke-width: 3; }
.wo-er.sel { background: var(--accent-soft); }
.wo-er.sel .pick { background: var(--accent); box-shadow: none; color: var(--accent-ink); }
.wo-er.sel .wo-eqi { background: var(--accent); color: var(--accent-ink); box-shadow: none; }
.wo-addbar { position: absolute; left: 0; right: 0; bottom: 0; padding: 12px var(--side) calc(12px + var(--safe-bottom)); background: linear-gradient(to top, var(--surface2) 70%, transparent); transform: translateY(120%); transition: transform var(--t-row) var(--ease-sheet); pointer-events: none; }
.wo-addbar.on { transform: none; pointer-events: auto; }
.wo-addbar .ui-btn { width: 100%; height: 50px; font-size: 17px; }
:root[data-dark] .wo-addbar { background: linear-gradient(to top, var(--surface) 70%, transparent); }

/* one exercise */
.wo-exhead { padding: 2px var(--side) 0; }
.wo-exhead h1 { margin: 0; font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; }
.wo-exhead p { margin: 4px 0 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.wo-seg { margin: 16px var(--side) 0; }
.wo-maps { display: flex; justify-content: center; gap: 22px; padding: 20px var(--side) 0; }
.wo-maps figure { margin: 0; text-align: center; }
.wo-maps figcaption { margin-top: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.wo-body { display: block; width: 118px; height: auto; }
.wo-mapsbig .wo-body { width: 132px; }
.wo-body-base { fill: var(--fill2); }
.wo-mleg { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px 16px; padding: 12px var(--side) 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.wo-mleg span { display: inline-flex; align-items: center; gap: 7px; }
.wo-mleg i { width: 11px; height: 11px; border-radius: 3px; background: var(--wo-lit); }
.wo-mleg i.s { opacity: .45; }
.wo-mleg b { font-weight: 600; color: var(--ink); }
.wo-recs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 16px var(--side) 0; }
.wo-rec { padding: 14px 14px 13px; }
.wo-rec .ic { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: var(--gold-soft); color: var(--gold-deep); }
:root[data-dark] .wo-rec .ic { color: var(--gold); }
.wo-rec .ic svg.ui-i { width: 18px; height: 18px; }
.wo-rec small { display: block; margin-top: 10px; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.wo-rec b { display: block; font: 700 22px/28px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.wo-rec b em { font-style: normal; margin-left: 3px; font: 600 14px/18px var(--ui-font); color: var(--ink2); letter-spacing: 0; }
.wo-rec time { display: block; margin-top: 2px; font: 400 13px/17px var(--ui-font); color: var(--ink3); }
.wo-reps { margin: 0 var(--side); }
.wo-reps div { display: grid; grid-template-columns: 70px 1fr auto; align-items: center; gap: 10px; min-height: 40px; padding: 0 12px; border-radius: 10px; font: 400 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-reps div:nth-child(even) { background: var(--fill); }
.wo-reps div.hd { min-height: 26px; background: none; font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.wo-reps span:last-child { color: var(--ink2); font-size: 14px; }
.wo-sess { margin: 0 var(--side) 12px; padding: 14px 14px 10px; }
.wo-sess h3 { display: flex; justify-content: space-between; gap: 10px; margin: 0 0 8px; font: 600 16px/21px var(--ui-font); }
.wo-sess h3 span { font-weight: 400; color: var(--ink2); font-size: 14px; white-space: nowrap; }
.wo-sess .wo-dtab { margin: 0; }
.wo-chartcard { margin: 14px var(--side) 0; padding: 16px 14px 12px; }
.wo-chartcard .big { display: flex; align-items: baseline; gap: 8px; margin: 0 2px 10px; }
.wo-chartcard .big b { font: 800 28px/32px var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.wo-chartcard .big span { font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.wo-chartcard .big .up { color: var(--done); }

/* progress */
.wo-pseg { margin: 0 var(--side) 12px; }
.wo-chart { margin: 0 var(--side); padding: 16px 12px 10px; }
.wo-mapsbig { display: flex; justify-content: center; gap: 26px; padding: 4px var(--side) 0; }
.wo-mapsbig figure { margin: 0; text-align: center; }
.wo-mapsbig figcaption { margin-top: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.wo-mlist { display: grid; gap: 12px; padding: 18px var(--side) 0; }
.wo-mrow { display: grid; grid-template-columns: 96px 1fr 76px; align-items: center; gap: 12px; font: 500 15px/20px var(--ui-font); }
.wo-mrow i { display: block; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.wo-mrow i span { display: block; height: 100%; border-radius: 4px; background: var(--wo-lit); transform-origin: left; animation: wo-grow 520ms var(--ease) both; }
@keyframes wo-grow { from { transform: scaleX(0); } }
.wo-mrow em { font-style: normal; text-align: right; color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.wo-lifts { display: grid; gap: 10px; padding: 0 var(--side); }
.wo-lift { display: grid; grid-template-columns: minmax(0, 1fr) 96px; align-items: center; gap: 12px; width: 100%; padding: 14px 16px; text-align: left; }
.wo-lift b { display: block; font: 600 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-lift small { display: block; margin-top: 2px; font: 400 14px/19px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wo-lift small .up { color: var(--done); font-weight: 600; }
.wo-lift svg { width: 96px; height: 40px; overflow: visible; }
.wo-wlist { margin-top: 12px; }
.wo-wrow { display: flex; align-items: center; justify-content: space-between; min-height: 50px; padding: 0 var(--side); font: 400 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-wrow span:last-child { font-weight: 600; }

/* sheets */
.wo-sbody { padding: 4px var(--side) 0; }
.wo-sbody .ui-input { margin-top: 6px; }
.wo-sbody label.lb { display: block; margin-top: 18px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.wo-trophy { display: block; width: 148px; height: auto; margin: 8px auto 6px; }
.wo-done h2 { margin: 0; text-align: center; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; }
.wo-done > p { margin: 6px 0 0; text-align: center; font: 400 16px/21px var(--ui-font); color: var(--ink2); }
.wo-done .wo-figs { padding-top: 22px; text-align: center; }
.wo-prlist { margin: 18px var(--side) 0; }
.wo-prrow { display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 8px 14px; }
.wo-prrow + .wo-prrow { border-top: .5px solid var(--line); }
.wo-prrow .ic { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--gold-soft); color: var(--gold-deep); }
:root[data-dark] .wo-prrow .ic { color: var(--gold); }
.wo-prrow .ic svg.ui-i { width: 18px; height: 18px; }
.wo-prrow b { display: block; font: 600 15px/20px var(--ui-font); }
.wo-prrow small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wo-cmp { margin: 18px var(--side) 0; padding: 14px 16px; border-radius: 14px; background: var(--fill); font: 400 15px/21px var(--ui-font); text-align: center; }
.wo-cmp b { font-weight: 700; }
.wo-sactions { display: grid; gap: 10px; padding: 24px var(--side) 6px; }
.wo-sactions .ui-btn { height: 50px; font-size: 17px; }
.wo-confirm { padding: 6px var(--side) 0; text-align: center; }
.wo-confirm h3 { margin: 6px 0 0; font: 700 20px/25px var(--ui-display); }
.wo-confirm p { margin: 8px auto 0; max-width: 320px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.wo-mi { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 52px; padding: 0 16px; text-align: left; font: 400 17px/22px var(--ui-font); color: var(--ink); position: relative; }
.wo-mi + .wo-mi::before { content: ""; position: absolute; top: 0; right: 0; left: 52px; height: .5px; background: var(--line); }
.wo-mi:active { background: var(--fill); }
.wo-mi .ic { flex: none; width: 24px; display: grid; place-items: center; color: var(--ink2); }
.wo-mi .ic svg.ui-i { width: 22px; height: 22px; }
.wo-mi .ic b { font: 700 17px/1 var(--ui-font); }
.wo-mi .tx { flex: 1; min-width: 0; }
.wo-mi .tx small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.wo-mi .val { color: var(--ink2); }
.wo-mi.on .val, .wo-mi.on .ic { color: var(--accent); }
.wo-mi.danger, .wo-mi.danger .ic { color: var(--bad); }
.wo-mi .ck { color: var(--accent); }
.wo-mi .ck svg.ui-i { width: 20px; height: 20px; stroke-width: 2.6; }

/* the plate calculator */
.wo-plates { display: block; width: 100%; height: auto; margin: 18px 0 4px; }
.wo-plist { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 10px; }
.wo-plist span { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: 16px; background: var(--fill); font: 600 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-plist i { width: 12px; height: 12px; border-radius: 50%; }
.wo-pnote { margin: 12px 0 0; padding: 0 var(--side); text-align: center; font: 400 14px/19px var(--ui-font); color: var(--ink2); }

/* the big rest timer */
.wo-bigtimer { position: relative; width: min(260px, 70vw); aspect-ratio: 1; margin: 10px auto 0; display: grid; place-items: center; }
.wo-bigtimer svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.wo-bigtimer b { font: 700 58px/1 var(--ui-font); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.wo-bigtimer small { display: block; margin-top: 8px; text-align: center; font: 500 17px/22px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wo-tbtns { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; padding: 22px var(--side) 0; }
.wo-tbtns .ui-btn { height: 48px; }
.wo-tpick { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 18px var(--side) 0; }

.wo-rtname { padding: 8px var(--side) 0; }
.wo-rtname .ui-input { height: 50px; font: 600 20px/26px var(--ui-font); }
.wo-xbtn { display: flex; align-items: center; justify-content: center; gap: 8px; }
.wo-xbtn svg.ui-i { width: 20px; height: 20px; }
.wo-xp h2 { margin: 0; }
.wo-xpg { padding: 24px var(--side) 8px; }
.wo-xpg h2 { margin: 0; font: 700 20px/25px var(--ui-display); }
.wo-xpg p { margin: 3px 0 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.wo-xpbtns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.wo-xpbtns .ui-btn { height: 42px; font-size: 15px; }

@media (prefers-reduced-motion: reduce) {
  .wo-live, .wo-rest, .wo-mini { transition-duration: 1ms; animation: none; }
  .wo-bar .pl.new, .wo-mrow i span, .wo-sr.pop .wo-chk { animation: none; }
}

/* what to train next: each muscle by how long ago it was trained */
.wo-ready { display: grid; grid-template-columns: 118px minmax(0, 1fr); gap: 14px; align-items: center; margin: 0 var(--side); padding: 14px 16px 14px 10px; }
.wo-ready .maps { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
.wo-ready .maps .wo-body { width: 100%; }
.wo-ready h3 { font: 700 17px/22px var(--ui-font); margin: 0; text-wrap: balance; }
.wo-ready p { font: 400 14px/19px var(--ui-font); color: var(--ink2); margin: 4px 0 0; }
.wo-rleg { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 8px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.wo-rleg span { display: inline-flex; align-items: center; gap: 5px; }
.wo-rleg i { width: 9px; height: 9px; border-radius: 3px; }
.wo-ready .ui-btn { margin-top: 12px; height: 40px; padding: 0 16px; font-size: 15px; }
.wo-bdlist { margin: 0 var(--side); overflow: hidden; }
.wo-bdrow { display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 14px; }
.wo-bdrow + .wo-bdrow { border-top: 1px solid var(--line); }
.wo-bdrow .ic { width: 38px; height: 38px; border-radius: 11px; background: var(--accent-soft); color: var(--accent); display: grid; place-items: center; flex: none; }
.wo-bdrow .m { flex: 1; min-width: 0; }
.wo-bdrow .m b { display: block; font: 600 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-bdrow .m small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wo-bdchips { padding: 0 var(--side); }
.wo-bdseg { margin: 0 var(--side); }

/* badges and milestones */
.wo-badges { display: flex; gap: 10px; overflow-x: auto; padding: 14px var(--side) 32px; margin: -14px 0 -26px; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding: 0 var(--side); }
.wo-badges::-webkit-scrollbar { display: none; }
.wo-badge { flex: none; width: 112px; padding: 14px 8px 12px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); text-align: center; scroll-snap-align: start; }
.wo-badge svg { width: 58px; height: 58px; display: block; margin: 0 auto 8px; }
.wo-badge b { display: block; font: 600 13px/17px var(--ui-font); text-wrap: balance; }
.wo-badge small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); margin-top: 2px; }
.wo-badge.locked svg { filter: grayscale(1); opacity: .32; }
.wo-badge .bar { height: 4px; border-radius: 2px; background: var(--fill); margin: 7px 10px 0; overflow: hidden; }
.wo-badge .bar i { display: block; height: 100%; background: var(--accent); border-radius: 2px; }
.wo-newbadge { display: flex; align-items: center; gap: 12px; margin: 14px var(--side) 0; padding: 12px 14px; border-radius: 16px; background: var(--gold-soft); text-align: left; }
.wo-newbadge svg { width: 44px; height: 44px; flex: none; }
.wo-newbadge b { display: block; font: 700 15px/20px var(--ui-font); }
.wo-newbadge small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }

/* rows that open a tool */
.wo-toolrow { display: flex; align-items: center; gap: 14px; width: calc(100% - 2 * var(--side)); margin: 12px var(--side) 0; padding: 13px 14px; text-align: left; transition: transform var(--t-tick) var(--ease); }
.wo-toolrow:active { transform: scale(.985); transition-duration: 60ms; }
.wo-toolrow .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.wo-toolrow b { display: block; font: 600 16px/21px var(--ui-font); }
.wo-toolrow small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.wo-toolrow .ui-chev { margin-left: auto; color: var(--ink3); flex: none; }

/* one-rep max */
.wo-rmin { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px; align-items: end; padding-top: 6px; }
.wo-rmin label > span:first-child { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin-bottom: 6px; }
.wo-rmin .ui-input { font: 700 22px/28px var(--ui-display); height: 52px; }
.wo-rmbig { text-align: center; margin-top: 20px; }
.wo-rmbig small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.wo-rmbig b { display: block; font: 800 44px/50px var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.wo-rmbig b em { font: 600 18px/22px var(--ui-font); font-style: normal; color: var(--ink2); margin-left: 4px; letter-spacing: 0; }
.wo-rmtable { margin-top: 14px; overflow: hidden; }
.wo-rmtable div { display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; align-items: center; padding: 10px 14px; font: 500 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.wo-rmtable div + div { border-top: 1px solid var(--line); }
.wo-rmtable span { color: var(--ink2); }
.wo-rmtable em { font-style: normal; font-size: 13px; color: var(--ink3); }

/* measurements */
.wo-msrow { display: block; width: 100%; padding: 12px 16px; background: var(--surface); text-align: left; }
.wo-msrow b { display: block; font: 600 15px/20px var(--ui-font); }
.wo-msrow span { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.ui-swipe + .ui-swipe .wo-msrow { border-top: 1px solid var(--line); }
.wo-mmgrid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-top: 16px; }
.wo-mmf { display: block; padding: 10px 12px; border-radius: 14px; background: var(--fill); }
.wo-mmf > span:first-child { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.wo-mmf .in { display: flex; align-items: baseline; gap: 4px; }
.wo-mmf input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font: 700 20px/26px var(--ui-display); color: var(--ink); padding: 2px 0 0; font-variant-numeric: tabular-nums; }
.wo-mmf input::placeholder { color: var(--ink3); font-weight: 500; }
.wo-mmf em { font: 500 14px/18px var(--ui-font); font-style: normal; color: var(--ink3); }
.wo-mmdays { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.wo-mmdays input[type=date] { height: 36px; border-radius: 18px; border: 0; background: var(--fill); padding: 0 12px; font: 500 16px/20px var(--ui-font); color: var(--ink); }

/* how to do an exercise */
.wo-how { margin: 0 var(--side); padding: 14px 16px 14px 40px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); font: 400 15px/21px var(--ui-font); }
.wo-how li + li { margin-top: 8px; }
.wo-how li::marker { font-weight: 700; color: var(--accent); }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root { --r1: color-mix(in oklab, var(--accent) 14%, #0b0f1a); --r2: color-mix(in oklab, var(--accent) 34%, #0b0f1a); }
.wo-room { padding-bottom: 44px; color: #fff; background-color: var(--r1); background-image: radial-gradient(75% 60% at 50% 74%, color-mix(in oklab, var(--accent) 62%, #0b0f1a), transparent 72%), linear-gradient(180deg, var(--r1), var(--r2)); box-shadow: 0 -300px 0 var(--r1); }
.wo-room .wo-top { padding-bottom: 6px; }
.wo-room .wo-top h1 { color: #fff; }
.wo-room .wo-top .ui-roundbtn { background: rgba(255, 255, 255, .16); color: #fff; box-shadow: none; }
.wo-room .wo-week { padding: 12px 4px 0; color: #fff; }
.wo-room .wo-wtop small, .wo-room .wo-wtop p { color: rgba(255, 255, 255, .86); }
.wo-room .wo-wtop strong { font-size: 58px; line-height: 1; color: #fff; }
.wo-room .wo-wtop strong em { font-size: 20px; color: #fff; }
.wo-room .wo-bar { margin-top: 26px; filter: drop-shadow(0 16px 12px rgba(0, 0, 0, .55)); }
.wo-room .wo-days { margin-top: 26px; }
.wo-room .wo-day b, .wo-room .wo-day.today b { color: rgba(255, 255, 255, .9); }
.wo-room .wo-day i { width: 11px; height: 11px; background: rgba(255, 255, 255, .26); }
.wo-room .wo-day.on i { background: #fff; }
.wo-room .wo-day.today i { box-shadow: 0 0 0 2.5px var(--r2), 0 0 0 4px #fff; }
.wo-floor { position: relative; margin-top: -24px; border-radius: 28px 28px 0 0; background: var(--bg); }
.wo-floor > div:first-child > .wo-h { padding-top: 24px; }
.wo-card, .wo-quick, .wo-two button { box-shadow: 0 1px 2px rgba(17, 19, 24, .05), 0 14px 28px -14px rgba(17, 19, 24, .24); }
.wo-ready { grid-template-columns: 146px minmax(0, 1fr); padding: 18px 16px 18px 8px; }
.wo-ready .ui-btn { background: linear-gradient(170deg, color-mix(in oklab, var(--accent) 86%, #fff), var(--accent)); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .3), 0 8px 16px -8px rgba(17, 19, 24, .5); }
.wo-quick { color: #fff; background: linear-gradient(170deg, var(--r2), var(--r1)); }
.wo-quick svg.ui-i { color: #fff; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Workout -->
  <section class="ui-screen has-tabbar" id="wk">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title" data-appname>Workout Log</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-room" data-top><div class="wo-top"><h1 class="ui-largetitle"><span data-appname>Workout Log</span></h1><div class="acts"><button class="ui-roundbtn" type="button" id="open-set" aria-label="Settings"></button></div></div>
        <button class="wo-week" type="button" id="week"></button></div>
        <div class="wo-floor">
        <div id="build-sec"><div class="wo-h"><h2>What to train next</h2><span id="ready-sub"></span></div><div class="wo-card wo-ready" id="ready"></div></div>
        <div class="wo-h"><h2>Quick start</h2></div>
        <button class="wo-quick" type="button" id="quick"></button>
        <div class="wo-h"><h2>Routines</h2></div>
        <div class="wo-two"><button type="button" id="new-rt"></button><button type="button" id="explore"></button></div>
        <div class="wo-h"><h2>My routines</h2><span id="my-n"></span></div>
        <div class="wo-rts" id="my-rts"></div>
        </div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="wo-mini" type="button" data-mini hidden></button>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="wk"><span data-ti="barbell"></span>Workout</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="history"></span>History</button>
      <button class="ui-tab" type="button" data-tab="exs"><span data-ti="dumbbell"></span>Exercises</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- History -->
  <section class="ui-screen has-tabbar" id="hist" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">History</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-top"><h1 class="ui-largetitle">History</h1><div class="acts"><button class="ui-roundbtn" type="button" id="open-cal" aria-label="Calendar"></button></div></div>
        <div id="hist-list"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="wo-mini" type="button" data-mini hidden></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="wk"><span data-ti="barbell"></span>Workout</button>
      <button class="ui-tab on" type="button" data-tab="hist"><span data-ti="history"></span>History</button>
      <button class="ui-tab" type="button" data-tab="exs"><span data-ti="dumbbell"></span>Exercises</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Exercises -->
  <section class="ui-screen has-tabbar" id="exs" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Exercises</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-top"><h1 class="ui-largetitle">Exercises</h1><div class="acts"><button class="ui-roundbtn" type="button" id="new-ex" aria-label="Make your own exercise"></button></div></div>
        <label class="ui-search"><span data-i="search"></span><input type="search" id="ex-q" placeholder="Search exercises" autocomplete="off" enterkeyhint="search"></label>
        <div class="wo-chiprow" id="ex-chips"></div>
        <div id="ex-list"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="wo-mini" type="button" data-mini hidden></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="wk"><span data-ti="barbell"></span>Workout</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="history"></span>History</button>
      <button class="ui-tab on" type="button" data-tab="exs"><span data-ti="dumbbell"></span>Exercises</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Progress</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-top"><h1 class="ui-largetitle">Progress</h1><div class="acts"><button class="ui-roundbtn" type="button" id="open-set2" aria-label="Settings"></button></div></div>
        <div class="wo-figs" id="p-figs" style="--n:3"></div>
        <div class="wo-h"><h2>Every week</h2><span id="p-avg"></span></div>
        <div class="ui-seg wo-pseg" id="p-seg"><button type="button" data-v="n" class="on">Workouts</button><button type="button" data-v="time">Time</button><button type="button" data-v="vol">Volume</button><button type="button" data-v="sets">Sets</button></div>
        <div class="wo-card wo-chart"><div id="p-bars"></div></div>
        <div class="wo-h"><h2>Muscles worked</h2><div class="ui-seg" id="m-seg"><button type="button" data-v="7" class="on">7 days</button><button type="button" data-v="30">30 days</button></div></div>
        <div class="wo-mapsbig" id="p-maps"></div>
        <div class="wo-mlist" id="p-mlist"></div>
        <div class="wo-h"><h2>Main lifts</h2><span>One-rep max, estimated</span></div>
        <div class="wo-lifts" id="p-lifts"></div>
        <button class="wo-card wo-toolrow" type="button" id="p-1rm"></button>
        <div class="wo-h"><h2>Badges</h2><span id="p-bn"></span></div>
        <div class="wo-badges" id="p-badges"></div>
        <div class="wo-h"><h2>Body weight</h2><button type="button" id="log-weight">Log weight</button></div>
        <div id="p-weight"></div>
        <button class="wo-card wo-toolrow" type="button" id="meas-row"></button>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="wo-mini" type="button" data-mini hidden></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="wk"><span data-ti="barbell"></span>Workout</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="history"></span>History</button>
      <button class="ui-tab" type="button" data-tab="exs"><span data-ti="dumbbell"></span>Exercises</button>
      <button class="ui-tab on" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- A past workout -->
  <section class="ui-screen" id="wd" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title" id="wd-navt">Workout</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="wd-more" aria-label="More"></button></div></header>
    <div class="ui-scroll"><div class="wo-in" id="wd-body"></div></div>
  </section>

  <!-- One exercise -->
  <section class="ui-screen" id="ex" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title" id="ex-navt"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="ex-more" aria-label="More" hidden></button></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-exhead"><h1 id="ex-name"></h1><p id="ex-sub"></p></div>
        <div class="ui-seg wo-seg" id="ex-seg"><button type="button" data-v="sum" class="on">Summary</button><button type="button" data-v="hist">History</button><button type="button" data-v="chart">Charts</button><button type="button" data-v="rec">Records</button></div>
        <div id="ex-body"></div>
        <div style="height:36px"></div>
      </div>
    </div>
  </section>

  <!-- Body measurements -->
  <section class="ui-screen" id="meas" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Measurements</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="ms-add" aria-label="Log measurements"></button></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-exhead"><h1>Measurements</h1><p>Measure at the same time of day each time, with the tape snug but not tight.</p></div>
        <div class="wo-chiprow" id="ms-chips"></div>
        <div id="ms-main"></div>
        <div class="wo-h"><h2>Every measurement</h2></div>
        <div id="ms-list"></div>
        <div style="height:36px"></div>
      </div>
    </div>
  </section>

  <!-- A routine -->
  <section class="ui-screen" id="rt" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" id="rt-cancel">Cancel</button></div><div class="ui-nav-title" id="rt-title">New routine</div><div class="ui-nav-r"><button class="ui-navbtn wo-strong" type="button" id="rt-save">Save</button></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-rtname"><input class="ui-input" id="rt-name" placeholder="Routine name" maxlength="40" autocomplete="off" enterkeyhint="done"></div>
        <div id="rt-ex"></div>
        <div class="wo-lacts"><button class="ui-btn block wo-xbtn" type="button" id="rt-add"></button></div>
        <div style="height:40px"></div>
      </div>
    </div>
  </section>

  <!-- Ready-made routines -->
  <section class="ui-screen" id="xp" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Explore</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-exhead"><h1>Explore routines</h1><p>Save one to your routines, or start it now.</p></div>
        <div id="xp-list"></div>
        <div style="height:36px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your training, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wo-in">
        <div class="wo-exhead"><h1>Settings</h1></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Units</h3></div><div class="ui-list" id="s-units"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Workouts</h3></div><div class="ui-list" id="s-wk"></div><p class="ui-section-foot ui-footnote">The rest timer starts by itself when you tick a set. Each exercise can have its own.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Barbell</h3></div><div class="ui-list" id="s-bar"></div><p class="ui-section-foot ui-footnote">Used by the plate calculator and for warm-up sets.</p></div>
        <div class="ui-section" id="s-meas"><div class="ui-section-head"><h3 class="ui-footnote">Body</h3></div><div class="ui-list" id="s-body"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your log</h3></div><div class="ui-list" id="s-data"></div><p class="ui-section-foot ui-footnote">The NHS says to work all the major muscles on at least 2 days a week. This is a log, not medical advice: stop if something hurts. What you save stays on this phone.</p></div>
        <div style="height:36px"></div>
      </div>
    </div>
  </section>

  <!-- The workout in progress -->
  <div class="wo-live" id="live" hidden role="dialog" aria-label="Workout in progress">
    <header class="wo-lbar" id="lv-bar">
      <div class="l"><button class="wo-iconbtn" type="button" id="lv-min" aria-label="Hide workout"></button><button class="wo-timerbtn" type="button" id="lv-timer" aria-label="Rest timer"></button></div>
      <h2 id="lv-title">Log workout</h2>
      <div class="r"><button class="ui-btn" type="button" id="lv-finish">Finish</button></div>
    </header>
    <div class="wo-lscroll" id="lv-scroll">
      <div class="wo-in">
        <div class="wo-stats" id="lv-stats"></div>
        <div id="lv-ex"></div>
        <div class="wo-lacts">
          <button class="ui-btn block wo-xbtn" type="button" id="lv-add"></button>
          <button class="ui-btn plain block" type="button" id="lv-discard">Discard workout</button>
        </div>
      </div>
    </div>
    <div class="wo-rest" id="lv-rest" aria-live="polite">
      <button type="button" class="main" id="rest-open"><svg class="rg" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="3.5" opacity=".22"/><circle id="rest-arc" cx="18" cy="18" r="15" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="94.25" stroke-dashoffset="0"/></svg><span><small>Rest</small><b id="rest-t">0:00</b></span></button>
      <button type="button" class="adj" data-radj="-15">−15</button>
      <button type="button" class="adj" data-radj="15">+15</button>
      <button type="button" class="adj skip" id="rest-skip">Skip</button>
    </div>
  </div>

</div>

<div class="ui-sheet" id="sh-menu" hidden role="dialog" aria-labelledby="menu-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="menu-t"></h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-list" id="menu-list"></div></div>
</div>

<div class="ui-sheet" id="sh-confirm" hidden role="dialog" aria-labelledby="cf-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body">
    <div class="wo-confirm"><h3 id="cf-t"></h3><p id="cf-p"></p></div>
    <div class="wo-sactions"><button class="ui-btn block" type="button" id="cf-ok"></button><button class="ui-btn gray block" type="button" id="cf-no"></button></div>
  </div>
</div>

<div class="ui-sheet full" id="sh-add" hidden role="dialog" aria-labelledby="add-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-add">Cancel</button><h2 id="add-t">Add exercises</h2><button class="ui-navbtn" type="button" id="add-new">Create</button></div>
  <div class="ui-sheet-body" style="padding-bottom:110px">
    <label class="ui-search"><span data-i="search"></span><input type="search" id="add-q" placeholder="Search exercises" autocomplete="off" enterkeyhint="search"></label>
    <div class="wo-chiprow" id="add-chips"></div>
    <div id="add-list"></div>
  </div>
  <div class="wo-addbar" id="add-bar"><button class="ui-btn" type="button" id="add-go"></button></div>
</div>

<div class="ui-sheet full" id="sh-save" hidden role="dialog" aria-label="Save workout">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-save">Back</button><h2 id="sv-t">Save workout</h2><span></span></div>
  <div class="ui-sheet-body">
    <div class="wo-sbody">
      <input enterkeyhint="done" class="ui-input" id="sv-name" maxlength="40" placeholder="Workout name" autocomplete="off" style="height:52px;font:600 20px/26px var(--ui-font)">
    </div>
    <div class="wo-figs" id="sv-figs"></div>
    <div class="wo-sbody"><label class="lb" for="sv-note">Note</label><textarea class="ui-input" id="sv-note" rows="3" placeholder="How did it go?" style="min-height:96px"></textarea></div>
    <div class="ui-section" id="sv-upd-wrap" hidden><div class="ui-list"><div class="ui-row"><div class="ui-row-main"><span class="ui-row-title" id="sv-upd-t"></span><span class="ui-row-sub">Next time it starts with today's exercises and sets.</span></div><button class="ui-switch" type="button" role="switch" id="sv-upd" aria-checked="false" aria-label="Update the routine"></button></div></div></div>
    <div class="wo-sactions"><button class="ui-btn block" type="button" id="sv-go">Save workout</button></div>
  </div>
</div>

<div class="ui-sheet" id="sh-done" hidden role="dialog" aria-label="Workout saved">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body"><div class="wo-done" id="done-body"></div></div>
</div>

<div class="ui-sheet" id="sh-xi" hidden role="dialog" aria-labelledby="xi-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="xi-t"></h2><button class="ui-navbtn" type="button" data-close="sh-xi">Done</button></div>
  <div class="ui-sheet-body" id="xi-body"></div>
</div>

<div class="ui-sheet" id="sh-timer" hidden role="dialog" aria-label="Rest timer">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Rest timer</h2><button class="ui-navbtn" type="button" data-close="sh-timer">Done</button></div>
  <div class="ui-sheet-body" id="tm-body"></div>
</div>

<div class="ui-sheet" id="sh-plates" hidden role="dialog" aria-label="Plate calculator">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Plate calculator</h2><button class="ui-navbtn" type="button" data-close="sh-plates">Done</button></div>
  <div class="ui-sheet-body"><div class="wo-sbody" id="pl-body"></div></div>
</div>

<div class="ui-sheet" id="sh-weight" hidden role="dialog" aria-label="Log your weight">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-weight">Cancel</button><h2>Body weight</h2><button class="ui-navbtn wo-strong" type="button" id="bw-save">Save</button></div>
  <div class="ui-sheet-body"><div class="wo-sbody" id="bw-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-newex" hidden role="dialog" aria-label="Make your own exercise">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-newex">Cancel</button><h2 id="nx-t">New exercise</h2><button class="ui-navbtn wo-strong" type="button" id="nx-save">Save</button></div>
  <div class="ui-sheet-body"><div class="wo-sbody" id="nx-body"></div></div>
</div>


<div class="ui-sheet full" id="sh-build" hidden role="dialog" aria-label="Build a workout">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-build">Cancel</button><h2>Build a workout</h2><span></span></div>
  <div class="ui-sheet-body"><div id="bd-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-meas" hidden role="dialog" aria-label="Log measurements">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-meas">Cancel</button><h2>Measurements</h2><button class="ui-navbtn wo-strong" type="button" id="mm-save">Save</button></div>
  <div class="ui-sheet-body"><div class="wo-sbody" id="mm-body"></div></div>
</div>

<div class="ui-sheet" id="sh-1rm" hidden role="dialog" aria-label="One-rep max">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>One-rep max</h2><button class="ui-navbtn" type="button" data-close="sh-1rm">Done</button></div>
  <div class="ui-sheet-body"><div class="wo-sbody"><div class="wo-rmin"><label><span>Weight lifted</span><input enterkeyhint="done" class="ui-input" id="rm-kg" inputmode="decimal" placeholder="0" autocomplete="off"></label><label><span>Reps</span><span class="ui-stepper"><button type="button" id="rm-dn" aria-label="Fewer reps"></button><span id="rm-r">5</span><button type="button" id="rm-up" aria-label="More reps"></button></span></label></div><div id="rm-out"></div><div style="height:12px"></div></div></div>
</div>

<div class="ui-sheet" id="sh-cal" hidden role="dialog" aria-label="Calendar">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Calendar</h2><button class="ui-navbtn" type="button" data-close="sh-cal">Done</button></div>
  <div class="ui-sheet-body"><div class="wo-sbody"><div id="cal-m"></div><p class="wo-pnote" id="cal-n"></p></div></div>
</div>

<div class="ui-sheet full" id="sh-csv" hidden role="dialog" aria-label="Copy your log">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-csv">Done</button><h2>Your log</h2><span></span></div>
  <div class="ui-sheet-body"><div class="wo-sbody"><p class="wo-pnote" style="text-align:left;margin-top:0">One line for every set. Paste it into a spreadsheet.</p><textarea class="ui-input" id="csv-text" rows="12" readonly style="min-height:300px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea><div class="wo-sactions" style="padding-left:0;padding-right:0"><button class="ui-btn block" type="button" id="csv-copy">Copy</button></div></div></div>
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
{"id":"one-rep-max","by":"Wikipedia","title":"One-repetition maximum","for":"The Epley formula"},
{"id":"reynolds-1rm","by":"Journal of Strength and Conditioning Research, 2006","title":"Prediction of one repetition maximum strength","for":"Why 10 reps or fewer"},
{"id":"nhs-activity","by":"NHS","title":"Physical activity guidelines for adults aged 19 to 64","for":"Working all the major muscles on at least 2 days a week"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'workouts:v1', DAY = 864e5, LB = 2.20462, MI = 1.609344;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var num = function (v) { if (v == null || v === '') return null; var n = parseFloat(String(v).replace(',', '.').replace(/[^0-9.\\-]/g, '')); return isFinite(n) ? n : null; };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var today = function () { return ymd(new Date()); };
  var comma = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  var trim = function (n, d) { var f = Math.pow(10, d == null ? 1 : d); return String(Math.round(n * f) / f); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };

  /* ---------- the exercises: name, equipment, how a set is counted (w weight and reps, r reps, t time, d distance and time), muscles ---------- */
  var LIBTXT = 'bench_bb|Bench Press (Barbell)|bb|w|chest|shoulders,triceps\\nbench_db|Bench Press (Dumbbell)|db|w|chest|shoulders,triceps\\nincline_bb|Incline Bench Press (Barbell)|bb|w|chest|shoulders,triceps\\nincline_db|Incline Bench Press (Dumbbell)|db|w|chest|shoulders,triceps\\ndecline_bb|Decline Bench Press (Barbell)|bb|w|chest|triceps\\nchest_press|Chest Press (Machine)|m|w|chest|shoulders,triceps\\nfly_db|Chest Fly (Dumbbell)|db|w|chest|shoulders\\nfly_m|Chest Fly (Machine)|m|w|chest|shoulders\\ncrossover|Cable Crossover|c|w|chest|shoulders\\npushup|Push-up|bw|r|chest|shoulders,triceps,abs\\ndip_chest|Chest Dip|bw|r|chest|triceps,shoulders\\n' +
    'deadlift|Deadlift (Barbell)|bb|w|lower_back,glutes,hamstrings|lats,traps,forearms,quads\\nrow_bb|Bent Over Row (Barbell)|bb|w|upper_back,lats|biceps,lower_back,shoulders\\nrow_db|Dumbbell Row|db|w|lats,upper_back|biceps,shoulders\\nrow_cable|Seated Cable Row|c|w|upper_back,lats|biceps\\ntbar|T-Bar Row|bb|w|upper_back,lats|biceps,lower_back\\npullup|Pull-up|bw|r|lats|biceps,upper_back,forearms\\nchinup|Chin-up|bw|r|lats,biceps|upper_back\\npulldown|Lat Pulldown (Cable)|c|w|lats|biceps,upper_back\\npullover|Pullover (Dumbbell)|db|w|lats|chest,triceps\\nface_pull|Face Pull (Cable)|c|w|shoulders,upper_back|traps\\nshrug_db|Shrug (Dumbbell)|db|w|traps|forearms\\nshrug_bb|Shrug (Barbell)|bb|w|traps|forearms\\nback_ext|Back Extension|bw|r|lower_back|glutes,hamstrings\\nrack_pull|Rack Pull (Barbell)|bb|w|lower_back,traps|glutes,hamstrings,forearms\\n' +
    'ohp|Overhead Press (Barbell)|bb|w|shoulders|triceps,traps,abs\\nohp_db|Shoulder Press (Dumbbell)|db|w|shoulders|triceps\\narnold|Arnold Press (Dumbbell)|db|w|shoulders|triceps\\nohp_m|Shoulder Press (Machine)|m|w|shoulders|triceps\\nlateral|Lateral Raise (Dumbbell)|db|w|shoulders|traps\\nlateral_c|Lateral Raise (Cable)|c|w|shoulders|\\nfront_raise|Front Raise (Dumbbell)|db|w|shoulders|chest\\nrev_fly|Reverse Fly (Dumbbell)|db|w|shoulders,upper_back|traps\\nrev_fly_m|Reverse Fly (Machine)|m|w|shoulders,upper_back|traps\\nupright|Upright Row (Barbell)|bb|w|shoulders,traps|biceps\\n' +
    'curl_bb|Bicep Curl (Barbell)|bb|w|biceps|forearms\\ncurl_db|Bicep Curl (Dumbbell)|db|w|biceps|forearms\\nhammer|Hammer Curl (Dumbbell)|db|w|biceps,forearms|\\npreacher|Preacher Curl (Machine)|m|w|biceps|\\ncurl_c|Bicep Curl (Cable)|c|w|biceps|forearms\\nconc_curl|Concentration Curl (Dumbbell)|db|w|biceps|\\nez_curl|EZ Bar Curl|bb|w|biceps|forearms\\npushdown|Triceps Pushdown (Cable)|c|w|triceps|\\nrope_pd|Rope Pushdown (Cable)|c|w|triceps|\\nskull|Skull Crusher (Barbell)|bb|w|triceps|\\noh_ext|Overhead Triceps Extension (Dumbbell)|db|w|triceps|\\noh_ext_c|Overhead Triceps Extension (Cable)|c|w|triceps|\\ndip|Triceps Dip|bw|r|triceps|chest,shoulders\\ncgbp|Close Grip Bench Press (Barbell)|bb|w|triceps,chest|shoulders\\nkickback|Triceps Kickback (Dumbbell)|db|w|triceps|\\n' +
    'squat|Squat (Barbell)|bb|w|quads,glutes|hamstrings,lower_back,abs\\nfront_squat|Front Squat (Barbell)|bb|w|quads|glutes,abs,upper_back\\ngoblet|Goblet Squat (Dumbbell)|db|w|quads,glutes|abs\\nair_squat|Bodyweight Squat|bw|r|quads,glutes|hamstrings\\nleg_press|Leg Press (Machine)|m|w|quads,glutes|hamstrings\\nhack|Hack Squat (Machine)|m|w|quads|glutes\\nlunge|Lunge (Dumbbell)|db|w|quads,glutes|hamstrings,calves\\nwalk_lunge|Walking Lunge|bw|r|quads,glutes|hamstrings\\nbss|Bulgarian Split Squat (Dumbbell)|db|w|quads,glutes|hamstrings\\nstep_up|Step-up (Dumbbell)|db|w|quads,glutes|calves\\nrdl|Romanian Deadlift (Barbell)|bb|w|hamstrings,glutes|lower_back,forearms\\nrdl_db|Romanian Deadlift (Dumbbell)|db|w|hamstrings,glutes|lower_back\\nleg_ext|Leg Extension (Machine)|m|w|quads|\\nleg_curl|Lying Leg Curl (Machine)|m|w|hamstrings|calves\\nseat_curl|Seated Leg Curl (Machine)|m|w|hamstrings|\\nhip_thrust|Hip Thrust (Barbell)|bb|w|glutes|hamstrings,quads\\nbridge|Glute Bridge|bw|r|glutes|hamstrings\\nkickback_c|Glute Kickback (Cable)|c|w|glutes|hamstrings\\nabduction|Hip Abduction (Machine)|m|w|glutes|\\nadduction|Hip Adduction (Machine)|m|w|quads|\\ncalf|Standing Calf Raise (Machine)|m|w|calves|\\ncalf_seat|Seated Calf Raise (Machine)|m|w|calves|\\nswing|Kettlebell Swing|kb|w|glutes,hamstrings|lower_back,shoulders,forearms\\nclean|Power Clean (Barbell)|bb|w|hamstrings,glutes,traps|quads,shoulders,lower_back\\nthruster|Thruster (Barbell)|bb|w|quads,shoulders|glutes,triceps\\n' +
    'plank|Plank|bw|t|abs|obliques,shoulders\\nside_plank|Side Plank|bw|t|obliques|abs\\ncrunch|Crunch|bw|r|abs|\\nleg_raise|Hanging Leg Raise|bw|r|abs|obliques,forearms\\ncable_crunch|Cable Crunch|c|w|abs|\\ntwist|Russian Twist|bw|r|obliques|abs\\nab_wheel|Ab Wheel Rollout|o|r|abs|lats,shoulders\\ndead_bug|Dead Bug|bw|r|abs|\\nclimber|Mountain Climber|bw|r|abs|shoulders,quads\\nburpee|Burpee|bw|r|quads,chest|shoulders,abs\\n' +
    'run|Running|o|d||quads,hamstrings,calves\\ntreadmill|Treadmill|o|d||quads,calves\\ncycling|Cycling|o|d||quads,calves\\nrowing|Rowing Machine|o|d|upper_back|lats,quads,biceps\\nelliptical|Elliptical|o|d||quads,glutes\\nwalk|Walking|o|d||calves\\nstairs|Stair Climber|o|t||quads,glutes,calves\\nrope|Jump Rope|o|t||calves,shoulders';
  var LIB = {};
  LIBTXT.split('\\n').forEach(function (l) { var p = l.split('|'); LIB[p[0]] = { id: p[0], name: p[1], eq: p[2], k: p[3], p: p[4] ? p[4].split(',') : [], s: p[5] ? p[5].split(',') : [] }; });
  var EQ = { bb: ['Barbell', 'barbell'], db: ['Dumbbell', 'dumbbell'], m: ['Machine', 'machine'], c: ['Cable', 'pulley'], bw: ['Body weight', 'person'], kb: ['Kettlebell', 'kettlebell'], o: ['Other', 'bolt'] };
  var KINDS = { w: 'Weight and reps', r: 'Reps only', t: 'Time', d: 'Distance and time' };
  var MUSCLES = { chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Obliques', traps: 'Traps', upper_back: 'Upper back', lats: 'Lats', lower_back: 'Lower back', glutes: 'Glutes', quads: 'Quads', hamstrings: 'Hamstrings', calves: 'Calves' };
  var GROUPS = [['all', 'All'], ['chest', 'Chest'], ['back', 'Back'], ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['legs', 'Legs'], ['core', 'Core'], ['cardio', 'Cardio']];
  var GROUP_OF = { chest: 'chest', lats: 'back', upper_back: 'back', lower_back: 'back', traps: 'back', shoulders: 'shoulders', biceps: 'arms', triceps: 'arms', forearms: 'arms', quads: 'legs', hamstrings: 'legs', glutes: 'legs', calves: 'legs', abs: 'core', obliques: 'core' };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.log);
  if (fresh) S = {};
  S.log = Array.isArray(S.log) ? S.log.filter(function (w) { return w && Array.isArray(w.ex); }) : [];
  S.routines = Array.isArray(S.routines) ? S.routines.filter(function (r) { return r && Array.isArray(r.ex); }) : [];
  S.custom = S.custom && typeof S.custom === 'object' ? S.custom : {};
  S.body = Array.isArray(S.body) ? S.body : [];
  S.set = Object.assign({ unit: 'kg', dist: 'km', rest: 90, sound: true, goal: 3, bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25], len: 'cm', eq: ['bb', 'db', 'm', 'c', 'kb', 'bw'] }, S.set || {});
  S.meas = Array.isArray(S.meas) ? S.meas.filter(function (m) { return m && m.d; }) : [];
  S.won = S.won && typeof S.won === 'object' ? S.won : {};
  S.active = S.active && typeof S.active === 'object' && Array.isArray(S.active.ex) ? S.active : null;
  var save = function () { UI.store.set(KEY, S); };
  var exOf = function (id) { return LIB[id] || S.custom[id] || { id: id, name: 'Exercise', eq: 'o', k: 'w', p: [], s: [] }; };
  var allEx = function () { return Object.keys(LIB).map(function (k) { return LIB[k]; }).concat(Object.keys(S.custom).map(function (k) { return S.custom[k]; })); };
  var groupOf = function (x) { if (x.k === 'd' || (x.eq === 'o' && x.k === 't')) return 'cardio'; return GROUP_OF[x.p[0]] || GROUP_OF[x.s[0]] || 'other'; };
  var eqIcon = function (x) { return icon(x.k === 'd' ? 'walk' : (EQ[x.eq] || EQ.o)[1]); };
  var musclesText = function (x) { return (x.p.length ? x.p : x.s).slice(0, 2).map(function (m) { return MUSCLES[m] || m; }).join(', ') || (x.k === 'd' ? 'Cardio' : 'Other'); };

  /* ---------- units and words ---------- */
  var wu = function () { return S.set.unit === 'lb' ? 'lb' : 'kg'; };
  var wshow = function (kg) { return kg == null ? '' : trim(S.set.unit === 'lb' ? kg * LB : kg, 1); };
  var wfrom = function (v) { var n = num(v); return n == null ? null : (S.set.unit === 'lb' ? n / LB : n); };
  var du = function () { return S.set.dist === 'mi' ? 'mi' : 'km'; };
  var dshow = function (km) { return km == null ? '' : trim(S.set.dist === 'mi' ? km / MI : km, 2); };
  var dfrom = function (v) { var n = num(v); return n == null ? null : (S.set.dist === 'mi' ? n * MI : n); };
  var tfmt = function (sec) { sec = Math.max(0, Math.round(sec || 0)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
  // typed time: "1:30", or digits read as minutes and seconds ("130" is 1:30, "45" is 45 seconds)
  var tparse = function (v) {
    v = String(v == null ? '' : v).trim(); if (!v) return null;
    if (v.indexOf(':') >= 0) { var p = v.split(':').map(function (x) { return parseInt(x, 10) || 0; }); return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1]; }
    var d = v.replace(/\\D/g, ''); if (!d) return null;
    if (d.length <= 2) return +d;
    return (+d.slice(0, -2)) * 60 + Math.min(59, +d.slice(-2));
  };
  var dur = function (ms) { var m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; };
  var e1rm = function (kg, reps) { if (!(kg > 0) || !(reps > 0)) return 0; return reps === 1 ? kg : kg * (1 + Math.min(reps, 12) / 30); };
  var setText = function (x, s) {
    if (!s) return '';
    if (x.k === 'w') return (s.kg != null ? wshow(s.kg) + ' ' + wu() : '') + (s.reps != null ? ' × ' + s.reps : '');
    if (x.k === 'r') return s.reps != null ? s.reps + ' reps' : '';
    if (x.k === 't') return s.sec != null ? tfmt(s.sec) : '';
    return (s.km != null ? dshow(s.km) + ' ' + du() : '') + (s.sec != null ? (s.km != null ? ' · ' : '') + tfmt(s.sec) : '');
  };
  var setShort = function (x, s) { if (x.k === 'w' && s.kg != null && s.reps != null) return wshow(s.kg) + ' × ' + s.reps; return setText(x, s); };
  var label = function (s, wi) { return s.t === 'w' ? 'W' : s.t === 'd' ? 'D' : s.t === 'f' ? 'F' : String(wi); };
  var restLabel = function (sec) { return !sec ? 'Off' : tfmt(sec); };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' }); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var timeName = function (t) { var h = new Date(t).getHours(); return h < 5 ? 'Night workout' : h < 12 ? 'Morning workout' : h < 17 ? 'Afternoon workout' : h < 22 ? 'Evening workout' : 'Night workout'; };
  var ago = function (t) {
    var d = Math.round((parse(today()) - parse(ymd(new Date(t)))) / DAY);
    return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 7 ? d + ' days ago' : d < 14 ? 'Last week' : d < 60 ? Math.floor(d / 7) + ' weeks ago' : nice(t, { day: 'numeric', month: 'short', year: 'numeric' });
  };

  /* ---------- the body map (our own drawing): front and back, each muscle a shape that can be lit ---------- */
  // Shapes are drawn on the left half of the picture (x < 60) and mirrored. viewBox 0 0 120 252.
  var HEAD = '<ellipse cx="60" cy="19" rx="10.5" ry="13"/>', HAND = 'M18.6 136.5c-2.4 1.6-3.5 4.6-3 7.6.5 3.1 2.2 6 4.6 7.4 1.8 1 3.4.1 3.6-2 .3-3.2.1-6.6-.4-9.6-.4-2.1-2.1-4.6-4.8-3.4z', FOOT = 'M46.4 239h7.4c.9 2.6 1.3 5.4.9 8.2-.2 1.3-1.2 2.3-2.5 2.3h-6.6c-1.7 0-2.6-1.6-1.9-3.1 1.1-2.4 2-4.9 2.7-7.4z';
  var FOREARM = 'M24.2 98.4c-3.3 9.7-5.1 20.1-5.1 30.4 1.9 1 4.1 1.1 6 .4 2.9-9.6 5.2-19.4 7-29.3-2.6-1.6-5.3-2.1-7.9-1.5z';
  var BODY = {
    front: {
      base: [HEAD, '<path d="M53.5 30.5h13l1 9.5h-15z"/>', 'M54.6 41.4h10.8l-.5 5.2h-9.8z', HAND, FOOT, 'M44.9 186.6c2.6-1.1 6.3-1.2 8.9 0 .6 1.5.6 3.2-.2 4.6-2.7 1-5.8 1-8.5 0-.7-1.4-.8-3.1-.2-4.6z', 'M52.2 122.5c2.8 1.6 5.4 2.8 7.8 3.6v12.3c-2.7-.4-5.4-1.9-7.4-4-1.3-3.7-1.4-7.9-.4-11.9z'],
      m: {
        traps: ['M53.4 40.6c-3.2 2.9-7.5 4.6-12.9 5.6 4.1 1.4 8.6 1.6 13 .9z'],
        shoulders: ['M39.4 47.6c-6.7-.4-11.8 3.3-13.3 9.6-.8 3.6-.6 7.7.6 11.4 3.4-4.4 7.4-8.2 12.1-11.2 1.2-3.2 1.4-6.6.6-9.8z'],
        chest: ['M43.1 48.9c5-1.3 10.3-1.6 15.5-1.1.6 7.5.6 15.2-.1 22.6-5.6 3-11.8 3.6-17 .8-1.7-7.4-1.1-15.4 1.6-22.3z'],
        biceps: ['M27.7 72.8c-2.5 6.6-3.6 14-3 21.1 2.8 1.5 6.1 1.3 8.7-.7 2.4-7.3 3.5-15 3.1-22.7-3.1-.4-6.2.4-8.8 2.3z'],
        forearms: [FOREARM],
        abs: ['M51.4 77.3h7.4v11.1h-7.4c-.6-3.7-.6-7.4 0-11.1z', 'M51.2 90.6h7.6v11.4h-7.6c-.5-3.8-.5-7.6 0-11.4z', 'M51.4 104.2h7.4v15.2c-2.7-.6-5.2-1.7-7.1-3.3-.7-3.9-.8-7.9-.3-11.9z'],
        obliques: ['M42.4 75.1c2.6 2 5.1 4.3 7.3 6.8.4 11.4.4 22.8-.2 34.2-3.6-2.3-6.3-5.9-7.3-10.1-1.4-10.2-1.4-20.6.2-30.9z'],
        quads: ['M40 126.4c6.3.6 12.5 3.7 17.9 9.4.5 15.8-1.1 31.7-4.8 47.1-3 .9-6.2.9-9.2 0-4.3-18.7-5.7-38-3.9-56.5z'],
        calves: ['M44.4 194.2c2.9 1 6 1.1 8.9.3 1.5 13.6 1.2 27.4-.9 40.9-1.7.6-3.6.6-5.3 0-3-13.6-3.9-27.5-2.7-41.2z']
      }
    },
    back: {
      base: [HEAD, '<path d="M53.5 30.5h13l1 7h-15z"/>', HAND, FOOT, 'M44.6 186.4c2.8-.6 6.4-.6 9.2 0 .4 1.3.4 2.7-.1 4-3 .6-6.1.6-9 0-.5-1.3-.5-2.7-.1-4z'],
      m: {
        traps: ['M60 37.8v44.6c-2.2-8.5-5.8-16.4-10.8-23.1-3-3.9-6.5-7.3-10.4-10.2 7.8-2.4 15-6.3 21.2-11.3z'],
        shoulders: ['M38.9 47.4c-6.6-.3-11.5 3.4-12.9 9.6-.8 3.6-.6 7.6.5 11.3 3.3-4.3 7.2-8 11.8-11 1.3-3.2 1.5-6.7.6-9.9z'],
        upper_back: ['M41.8 52.3c3.5 2.5 6.6 5.6 9 9.2-2.2 4.4-5.8 7.6-10.1 9.3-1.6-6.1-1.3-12.6 1.1-18.5z'],
        lats: ['M40.6 74.2c4.5-.8 8.9-3.4 12.1-7.2 2.4 6.3 4.5 12.8 5.9 19.5v15.1c-5.1 2.4-9.7 5.9-13.4 10.2-3.6-12.1-5.2-24.8-4.6-37.6z'],
        lower_back: ['M51.9 106.1c2.2-1.4 4.4-2.4 6.7-3.1v20.8c-2.9-.5-5.6-1.6-7.8-3.3-.6-4.8-.2-9.6 1.1-14.4z'],
        triceps: ['M27.9 72.6c-2.6 6.6-3.7 14.1-3.1 21.2 2.8 1.6 6.1 1.4 8.8-.6 2.4-7.4 3.5-15.1 3.1-22.9-3.1-.4-6.2.4-8.8 2.3z'],
        forearms: [FOREARM],
        glutes: ['M41.1 123.8c5.8-1.9 12-1.4 17.5 1.3v21.3c-5.6 3.1-12.4 3.4-18.2.9-2.8-7.4-2.6-16 .7-23.5z'],
        hamstrings: ['M40.3 151.6c5.6 2.1 11.6 2.3 17.3.6.5 10.4-.8 20.8-4 30.7-3 .9-6.2.9-9.2 0-3.4-10.2-4.8-20.8-4.1-31.3z'],
        calves: ['M44.2 193.6c3-.5 6.2-.5 9.2 0 3 8 3.6 16.6 1.6 24.9-.8 3.3-2.7 6.3-5.2 8.6-1.9-1.7-3.3-3.8-4.2-6.1-3-8.8-3.5-18.4-1.4-27.4z']
      }
    }
  };
  // heat: { muscle: 0..1 }; a muscle with no heat stays in the quiet fill
  function bodySvg(side, heat, lbl, tint) {
    heat = heat || {};
    var B = BODY[side], parts = '', lit = '';
    var shape = function (d) { return d.charAt(0) === '<' ? d : '<path d="' + d + '"/>'; };
    B.base.forEach(function (d) { parts += shape(d); });
    Object.keys(B.m).forEach(function (k) { B.m[k].forEach(function (d) { parts += shape(d); }); });
    Object.keys(B.m).forEach(function (k) {
      var h = +heat[k] || 0; if (h <= 0) return;
      var a = Math.round((0.3 + 0.7 * Math.min(1, h)) * 100) / 100;
      B.m[k].forEach(function (d) { lit += shape(d).replace(/^<(\\w+)/, '<$1 style="fill:' + (tint ? tint(k) : 'var(--wo-lit)') + ';opacity:' + a + '"'); });
    });
    var half = '<g class="wo-body-base">' + parts + '</g>' + lit;
    return '<svg class="wo-body" viewBox="0 0 120 252" role="img" aria-label="' + esc(lbl || (side === 'front' ? 'Front' : 'Back')) + '">' + half + '<g transform="translate(120 0) scale(-1 1)">' + half + '</g></svg>';
  }
  var sideOf = { traps: 'b', shoulders: 'fb', chest: 'f', biceps: 'f', forearms: 'fb', abs: 'f', obliques: 'f', quads: 'f', calves: 'fb', upper_back: 'b', lats: 'b', lower_back: 'b', triceps: 'b', glutes: 'b', hamstrings: 'b' };
  function mapsFor(heat, cls) {
    var f = false, b = false;
    Object.keys(heat).forEach(function (k) { if (heat[k] > 0) { if ((sideOf[k] || '').indexOf('f') >= 0) f = true; if ((sideOf[k] || '').indexOf('b') >= 0) b = true; } });
    if (!f && !b) { f = true; b = true; }
    return '<div class="' + (cls || 'wo-maps') + '">' + (f ? '<figure>' + bodySvg('front', heat, 'Muscles worked, front') + '<figcaption>Front</figcaption></figure>' : '') + (b ? '<figure>' + bodySvg('back', heat, 'Muscles worked, back') + '<figcaption>Back</figcaption></figure>' : '') + '</div>';
  }

  /* ---------- drawings (our own) ---------- */
  // the week as a bar: every workout loads a pair of plates, the goal is how many fit
  function barArt(done, goal, fresh) {
    goal = Math.max(1, Math.min(7, goal || 3));
    var cy = 32, hs = [54, 48, 42, 37, 32, 28, 24], s = '<svg class="wo-bar" viewBox="0 0 320 64" aria-hidden="true">';
    s += '<defs><linearGradient id="bst" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".5" stop-color="#aab3c2"/><stop offset="1" stop-color="#5d6779"/></linearGradient><linearGradient id="bpl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in oklab, var(--accent) 62%, #fff)"/><stop offset=".42" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:color-mix(in oklab, var(--accent) 60%, #05070d)"/></linearGradient></defs><rect x="4" y="' + (cy - 3) + '" width="312" height="6" rx="3" fill="url(#bst)"/>';
    for (var k = 0; k < 15; k++) s += '<rect x="' + (117 + k * 6) + '" y="' + (cy - 3) + '" width="2" height="6" style="fill:var(--surface)" opacity=".55"/>';
    s += '<rect x="96" y="' + (cy - 10) + '" width="7" height="20" rx="2.5" fill="url(#bst)"/><rect x="217" y="' + (cy - 10) + '" width="7" height="20" rx="2.5" fill="url(#bst)"/>';
    for (var i = 0; i < goal; i++) {
      var h = hs[i], on = i < done, xs = [94 - (i + 1) * 13 + 1, 226 + i * 13];
      xs.forEach(function (x) {
        if (on) s += '<g class="pl' + (fresh && i === done - 1 ? ' new' : '') + '"><rect x="' + x + '" y="' + (cy - h / 2) + '" width="11" height="' + h + '" rx="3" fill="url(#bpl)"/><rect x="' + (x + 2.5) + '" y="' + (cy - h / 2 + 4) + '" width="2" height="' + (h - 8) + '" rx="1" fill="#fff" opacity=".28"/></g>';
        else s += '<rect x="' + (x + .75) + '" y="' + (cy - h / 2 + .75) + '" width="9.5" height="' + (h - 1.5) + '" rx="2.6" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".34" stroke-width="1.5" stroke-dasharray="3 3"/>';
      });
    }
    return s + '</svg>';
  }
  var ART = {
    plan: '<svg class="art" viewBox="0 0 132 104" aria-hidden="true"><rect x="30" y="10" width="72" height="90" rx="10" style="fill:var(--fill)"/><rect x="50" y="4" width="32" height="14" rx="5" style="fill:var(--fill2)"/><g style="fill:var(--surface)"><rect x="38" y="28" width="56" height="16" rx="5"/><rect x="38" y="50" width="56" height="16" rx="5"/><rect x="38" y="72" width="56" height="16" rx="5"/></g><g style="fill:var(--fill2)"><rect x="44" y="34" width="24" height="4" rx="2"/><rect x="44" y="56" width="30" height="4" rx="2"/><rect x="44" y="78" width="20" height="4" rx="2"/></g><circle cx="84" cy="36" r="5.5" style="fill:var(--done)"/><circle cx="84" cy="58" r="5.5" style="fill:var(--done)"/><circle cx="84" cy="80" r="5.5" style="fill:none;stroke:var(--ink3)" stroke-width="1.5"/><path d="M81.5 36.2l1.8 1.8 3.4-3.6M81.5 58.2l1.8 1.8 3.4-3.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(96 70) rotate(-28)"><rect x="-2" y="-1.5" width="30" height="3" rx="1.5" style="fill:var(--ink3)"/><rect x="2" y="-9" width="5" height="18" rx="2" style="fill:var(--accent)"/><rect x="19" y="-9" width="5" height="18" rx="2" style="fill:var(--accent)"/></g></svg>',
    start: '<svg class="art" viewBox="0 0 120 96" aria-hidden="true"><rect x="8" y="44" width="104" height="8" rx="4" style="fill:var(--fill2)"/><rect x="18" y="22" width="12" height="52" rx="3.5" style="fill:var(--accent)"/><rect x="32" y="28" width="10" height="40" rx="3" style="fill:var(--accent)" opacity=".7"/><rect x="90" y="22" width="12" height="52" rx="3.5" style="fill:var(--accent)"/><rect x="78" y="28" width="10" height="40" rx="3" style="fill:var(--accent)" opacity=".7"/><rect x="44" y="40" width="5" height="16" rx="2" style="fill:var(--ink3)"/><rect x="71" y="40" width="5" height="16" rx="2" style="fill:var(--ink3)"/><rect x="20.5" y="27" width="2.5" height="42" rx="1.2" fill="#fff" opacity=".3"/><rect x="92.5" y="27" width="2.5" height="42" rx="1.2" fill="#fff" opacity=".3"/></svg>',
    history: '<svg class="art" viewBox="0 0 128 100" aria-hidden="true"><rect x="16" y="14" width="96" height="78" rx="12" style="fill:var(--fill)"/><rect x="16" y="14" width="96" height="20" rx="10" style="fill:var(--fill2)"/><g style="fill:var(--surface)"><rect x="26" y="42" width="16" height="14" rx="4"/><rect x="48" y="42" width="16" height="14" rx="4"/><rect x="70" y="42" width="16" height="14" rx="4"/><rect x="92" y="42" width="10" height="14" rx="4"/><rect x="26" y="64" width="16" height="14" rx="4"/><rect x="48" y="64" width="16" height="14" rx="4"/><rect x="70" y="64" width="16" height="14" rx="4"/></g><rect x="48" y="42" width="16" height="14" rx="4" style="fill:var(--accent)"/><rect x="26" y="64" width="16" height="14" rx="4" style="fill:var(--accent)"/><rect x="70" y="64" width="16" height="14" rx="4" style="fill:var(--accent)"/><rect x="34" y="6" width="5" height="14" rx="2.5" style="fill:var(--ink3)"/><rect x="89" y="6" width="5" height="14" rx="2.5" style="fill:var(--ink3)"/></svg>',
    trophy: '<svg class="wo-trophy" viewBox="0 0 160 150" aria-hidden="true"><circle cx="80" cy="74" r="64" style="fill:var(--gold-soft)"/><path d="M58 38H42v8c0 11 7 19 18 20" fill="none" style="stroke:var(--gold)" stroke-width="7" stroke-linecap="round"/><path d="M102 38h16v8c0 11-7 19-18 20" fill="none" style="stroke:var(--gold)" stroke-width="7" stroke-linecap="round"/><path d="M54 30h52v24c0 17-11.6 30-26 30S54 71 54 54z" style="fill:var(--gold)"/><path d="M63 38v16c0 9 4 16.5 10 20.5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/><path d="M80 44.5l3.6 7.3 8 1.2-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.2z" fill="#fff" opacity=".92"/><rect x="74" y="83" width="12" height="16" style="fill:var(--gold-deep)"/><rect x="60" y="98" width="40" height="10" rx="3" style="fill:var(--gold)"/><rect x="52" y="107" width="56" height="13" rx="4" style="fill:var(--gold-deep)"/></svg>'
  };
  // plate colours: the usual competition colours, our own drawing
  var PLATE = { 25: ['#d8383a', 64, 15], 20: ['#2e6ad1', 64, 13], 15: ['#f0be26', 64, 11], 10: ['#2f9e52', 64, 9], 5: ['#f3f3f3', 46, 7], 2.5: ['#d8383a', 36, 6], 1.25: ['#b9bdc6', 30, 5], 45: ['#2e6ad1', 64, 14], 35: ['#f0be26', 64, 12], 0.5: ['#b9bdc6', 24, 4] };
  function plateArt(list) {
    var s = '<svg class="wo-plates" viewBox="0 0 320 80" aria-hidden="true"><rect x="8" y="37" width="150" height="6" rx="3" style="fill:var(--fill2)"/><rect x="150" y="35" width="166" height="10" rx="4" style="fill:var(--ink3)"/><rect x="146" y="26" width="10" height="28" rx="3" style="fill:var(--ink2)"/>';
    var x = 160;
    list.forEach(function (p) { var c = PLATE[p] || ['#b9bdc6', Math.max(24, Math.min(64, 18 + p * 2)), 8]; s += '<rect x="' + x + '" y="' + (40 - c[1] / 2) + '" width="' + c[2] + '" height="' + c[1] + '" rx="2.5" fill="' + c[0] + '"' + (c[0] === '#f3f3f3' ? ' stroke="#c9ccd3" stroke-width="1"' : '') + '/>'; x += c[2] + 2; });
    return s + '</svg>';
  }

  /* ---------- reading the log ---------- */
  var sorted = function () { return S.log.slice().sort(function (a, b) { return b.start - a.start; }); };
  var workSets = function (it) { return it.sets.filter(function (s) { return s.t !== 'w'; }); };
  var doneSets = function (w) { var n = 0; w.ex.forEach(function (it) { it.sets.forEach(function (s) { if (s.done !== false) n++; }); }); return n; };
  var volOf = function (w) { var v = 0; w.ex.forEach(function (it) { var x = exOf(it.e); if (x.k !== 'w') return; it.sets.forEach(function (s) { if (s.done !== false && s.t !== 'w' && s.kg > 0 && s.reps > 0) v += s.kg * s.reps; }); }); return v; };
  var prsIn = function (w) { var n = 0; w.ex.forEach(function (it) { it.sets.forEach(function (s) { if (s.pr && s.pr.length) n++; }); }); return n; };
  var lastWith = function (e, skipId) { var L = sorted(); for (var i = 0; i < L.length; i++) { if (L[i].id === skipId) continue; for (var j = 0; j < L[i].ex.length; j++) if (L[i].ex[j].e === e) return { w: L[i], it: L[i].ex[j] }; } return null; };
  // the set to beat: same kind of set, same place among them, last time this exercise was done
  function prevOf(e, s, idx, skipId, cache) {
    var key = e + '|' + (s.t === 'w' ? 'w' : 'n');
    if (!(key in cache)) { var l = lastWith(e, skipId); cache[key] = l ? l.it.sets.filter(function (x) { return (x.t === 'w') === (s.t === 'w'); }) : []; }
    return cache[key][idx] || null;
  }
  function sessionsOf(e) { var out = []; sorted().forEach(function (w) { w.ex.forEach(function (it) { if (it.e === e && it.sets.length) out.push({ w: w, it: it }); }); }); return out; }
  function recsOf(e, skipId) {
    var x = exOf(e), r = { kg: 0, rm: 0, vol: 0, reps: 0, sec: 0, km: 0, sess: 0, n: 0, at: {}, rep: {} };
    S.log.forEach(function (w) {
      if (w.id === skipId) return;
      w.ex.forEach(function (it) {
        if (it.e !== e) return;
        var sv = 0, any = false;
        it.sets.forEach(function (s) {
          if (s.done === false || s.t === 'w') return; any = true;
          var bump = function (k, v) { if (v > r[k]) { r[k] = v; r.at[k] = w.start; } };
          if (x.k === 'w') {
            if (s.kg > 0 && s.reps > 0) { bump('kg', s.kg); bump('rm', e1rm(s.kg, s.reps)); bump('vol', s.kg * s.reps); sv += s.kg * s.reps; for (var n = 1; n <= Math.min(12, s.reps); n++) if (!r.rep[n] || s.kg > r.rep[n].kg) r.rep[n] = { kg: s.kg, at: w.start, reps: s.reps }; }
            bump('reps', s.reps || 0);
          } else if (x.k === 'r') bump('reps', s.reps || 0);
          else if (x.k === 't') bump('sec', s.sec || 0);
          else { bump('km', s.km || 0); bump('sec', s.sec || 0); }
        });
        if (any) { r.n++; if (sv > r.sess) { r.sess = sv; r.at.sess = w.start; } }
      });
    });
    return r;
  }
  // which records a set beats, given what was best before it
  function beats(x, s, best) {
    var out = [];
    if (x.k === 'w') { if (s.kg > best.kg) out.push('kg'); if (e1rm(s.kg, s.reps) > best.rm + 0.01) out.push('rm'); if (s.kg * s.reps > best.vol) out.push('vol'); }
    else if (x.k === 'r') { if (s.reps > best.reps) out.push('reps'); }
    else if (x.k === 't') { if (s.sec > best.sec) out.push('sec'); }
    else if (s.km > best.km) out.push('km');
    return out;
  }
  var PRNAME = { kg: 'Heaviest weight', rm: 'Best estimated one-rep max', vol: 'Best set volume', reps: 'Most reps', sec: 'Longest time', km: 'Longest distance' };
  var prValue = function (x, k, s) { return k === 'kg' ? wshow(s.kg) + ' ' + wu() : k === 'rm' ? wshow(e1rm(s.kg, s.reps)) + ' ' + wu() : k === 'vol' ? comma(S.set.unit === 'lb' ? s.kg * s.reps * LB : s.kg * s.reps) + ' ' + wu() : k === 'reps' ? s.reps + ' reps' : k === 'sec' ? tfmt(s.sec) : dshow(s.km) + ' ' + du(); };
  // mark the records in a workout, against everything before it in time
  function markPRs(w) {
    var bests = {};
    w.ex.forEach(function (it) {
      var x = exOf(it.e), before = S.log.filter(function (o) { return o.id !== w.id && o.start < w.start; });
      if (!bests[it.e]) {
        var had = false, b = { kg: 0, rm: 0, vol: 0, reps: 0, sec: 0, km: 0 };
        before.forEach(function (o) { o.ex.forEach(function (oi) { if (oi.e !== it.e) return; oi.sets.forEach(function (s) { if (s.done === false || s.t === 'w') return; had = true; if (x.k === 'w' && s.kg > 0 && s.reps > 0) { b.kg = Math.max(b.kg, s.kg); b.rm = Math.max(b.rm, e1rm(s.kg, s.reps)); b.vol = Math.max(b.vol, s.kg * s.reps); } b.reps = Math.max(b.reps, s.reps || 0); b.sec = Math.max(b.sec, s.sec || 0); b.km = Math.max(b.km, s.km || 0); }); }); });
        bests[it.e] = { prior: had, b: b };
      }
      var B = bests[it.e];
      it.sets.forEach(function (s) {
        delete s.pr;
        if (s.done === false || s.t === 'w') return;
        if (B.prior) { var p = beats(x, s, B.b); if (p.length) s.pr = p; }
        if (x.k === 'w' && s.kg > 0 && s.reps > 0) { B.b.kg = Math.max(B.b.kg, s.kg); B.b.rm = Math.max(B.b.rm, e1rm(s.kg, s.reps)); B.b.vol = Math.max(B.b.vol, s.kg * s.reps); }
        B.b.reps = Math.max(B.b.reps, s.reps || 0); B.b.sec = Math.max(B.b.sec, s.sec || 0); B.b.km = Math.max(B.b.km, s.km || 0);
      });
    });
  }

  /* ---------- weeks ---------- */
  var monday = function (t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
  var inWeek = function (t, wk) { return t >= wk && t < wk + 7 * DAY + 3600e3; };
  function weekOf(wk) { return S.log.filter(function (w) { return inWeek(w.start, wk) && new Date(w.start) < new Date(wk + 7 * DAY); }); }
  // how many weeks reached the weekly goal, all told (22 December 2026): lifting needs its rest days, so nothing here counts
  // days, and a week off never takes the number back to nothing
  function goalWeeks() { var by = {}; S.log.forEach(function (w) { var k = monday(w.start); by[k] = (by[k] || 0) + 1; }); return Object.keys(by).filter(function (k) { return by[k] >= S.set.goal; }).length; }

  /* ---------- ready-made routines ---------- */
  var EXPLORE = [
    { g: 'Starting out', line: 'Three full-body days a week. Good for your first months.', items: [
      { n: 'Full body A', ex: [['squat', 3, 8], ['bench_bb', 3, 8], ['row_bb', 3, 8], ['plank', 3, 45]] },
      { n: 'Full body B', ex: [['deadlift', 3, 5], ['ohp', 3, 8], ['pulldown', 3, 10], ['lunge', 2, 10]] }] },
    { g: 'Push, pull, legs', line: 'Each muscle twice a week over six days, or once over three.', items: [
      { n: 'Push', ex: [['bench_bb', 4, 8], ['incline_db', 3, 10], ['ohp_db', 3, 10], ['lateral', 3, 15], ['pushdown', 3, 12]] },
      { n: 'Pull', ex: [['deadlift', 3, 5], ['pulldown', 3, 10], ['row_cable', 3, 10], ['face_pull', 3, 15], ['curl_db', 3, 12]] },
      { n: 'Legs', ex: [['squat', 4, 6], ['rdl', 3, 8], ['leg_press', 3, 10], ['leg_curl', 3, 12], ['calf', 4, 12]] }] },
    { g: 'Upper and lower', line: 'Four days a week, two of each.', items: [
      { n: 'Upper', ex: [['bench_bb', 4, 6], ['row_bb', 4, 8], ['ohp_db', 3, 10], ['pullup', 3, 8], ['curl_bb', 2, 12], ['skull', 2, 12]] },
      { n: 'Lower', ex: [['squat', 4, 6], ['rdl', 3, 8], ['bss', 3, 10], ['leg_curl', 3, 12], ['calf', 3, 15], ['leg_raise', 3, 12]] }] },
    { g: 'Strength, five by five', line: 'Three days a week, A and B in turn. Add a little weight each time.', items: [
      { n: '5 × 5 A', ex: [['squat', 5, 5], ['bench_bb', 5, 5], ['row_bb', 5, 5]] },
      { n: '5 × 5 B', ex: [['squat', 5, 5], ['ohp', 5, 5], ['deadlift', 1, 5]] }] },
    { g: 'Glutes and legs', line: 'Two lower-body days that lead with the glutes.', items: [
      { n: 'Glutes A', ex: [['hip_thrust', 4, 10], ['rdl', 3, 10], ['bss', 3, 10], ['abduction', 3, 15], ['kickback_c', 3, 15]] },
      { n: 'Glutes B', ex: [['squat', 4, 8], ['step_up', 3, 10], ['bridge', 3, 15], ['seat_curl', 3, 12], ['abduction', 3, 20]] }] },
    { g: 'At home', line: 'A pair of dumbbells, or nothing at all.', items: [
      { n: 'Dumbbells only', ex: [['goblet', 3, 10], ['bench_db', 3, 10], ['row_db', 3, 10], ['ohp_db', 3, 10], ['rdl_db', 3, 10], ['plank', 3, 45]] },
      { n: 'No equipment', ex: [['pushup', 3, 12], ['air_squat', 3, 15], ['walk_lunge', 3, 12], ['bridge', 3, 15], ['plank', 3, 45], ['climber', 3, 20]] }] }
  ];
  // a routine from a plan: targets only, never a made-up weight
  function fromPlan(p) {
    return { id: uid(), name: p.n, ex: p.ex.map(function (e) { var x = exOf(e[0]); return { e: e[0], rest: x.k === 'w' && (x.eq === 'bb') ? 120 : S.set.rest, sets: Array.apply(null, Array(e[1])).map(function () { return x.k === 't' ? { t: 'n', sec: e[2] } : { t: 'n', reps: e[2] }; }) }; }) };
  }
  var rtLine = function (r) { return r.ex.map(function (it) { return exOf(it.e).name; }).join(', '); };
  var rtMins = function (r) { var s = 0; r.ex.forEach(function (it) { s += it.sets.length * ((it.rest || S.set.rest) + 40); }); return Math.max(10, Math.round(s / 300) * 5); };

  /* ---------- Workout tab ---------- */
  var lastPlates = -1;
  function renderHome() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Workout Log'; });
    var wk = monday(Date.now()), list = weekOf(wk), goal = S.set.goal, n = list.length, mins = 0, vol = 0;
    list.forEach(function (w) { mins += (w.end - w.start) / 60000; vol += volOf(w); });
    var days = '', L = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], t = today();
    for (var i = 0; i < 7; i++) {
      var key = ymd(new Date(wk + i * DAY + 3600e3)), on = list.some(function (w) { return ymd(new Date(w.start)) === key; });
      days += '<span class="wo-day' + (on ? ' on' : '') + (key === t ? ' today' : '') + '"><b>' + L[i] + '</b><i></i></span>';
    }
    var sub = n ? dur(mins * 60000) + ' · ' + comma(S.set.unit === 'lb' ? vol * LB : vol) + ' ' + wu() + ' lifted' : 'Every workout adds a plate to the bar';
    // until the week's first workout it is the goal, never 0 of 3 (pick A, 21 December 2026)
    $('#week').innerHTML = '<div class="wo-wtop"><div><small>' + (n ? 'This week' : 'This week’s goal') + '</small><strong>' + (n ? n + '<em>of ' + goal + ' workouts</em>' : goal + '<em>' + (goal === 1 ? 'workout' : 'workouts') + '</em>') + '</strong><p>' + esc(sub) + '</p></div></div>' + barArt(n, goal, lastPlates >= 0 && n > lastPlates) + '<div class="wo-days">' + days + '</div>';
    $('#week').setAttribute('aria-label', n ? 'This week: ' + n + ' of ' + goal + ' workouts' : 'This week’s goal: ' + plural(goal, 'workout'));
    lastPlates = n;
    $('#my-n').textContent = S.routines.length ? String(S.routines.length) : '';
    if (!S.routines.length) {
      $('#my-rts').innerHTML = '<div class="wo-card wo-rtempty">' + ART.plan + '<h3>Plan your week</h3><p>Make a routine once, then start it in one tap. Or pick a ready-made one.</p><div class="wo-two" style="padding:0"><button type="button" data-act="new">' + icon('add') + 'New routine</button><button type="button" data-act="explore">' + icon('search') + 'Explore</button></div></div>';
    } else {
      $('#my-rts').innerHTML = S.routines.map(function (r) {
        var last = S.log.filter(function (w) { return w.rid === r.id; }).sort(function (a, b) { return b.start - a.start; })[0];
        return '<div class="wo-card wo-rt"><div class="wo-rt-h"><b>' + esc(r.name) + '</b><button type="button" data-rmore="' + r.id + '" aria-label="More for ' + esc(r.name) + '">' + icon('more') + '</button></div>' +
          '<p>' + esc(rtLine(r)) + '</p><div class="meta"><span>' + plural(r.ex.length, 'exercise') + '</span><span>About ' + rtMins(r) + ' min</span>' + (last ? '<span>' + esc(ago(last.start)) + '</span>' : '') + '</div>' +
          '<button class="ui-btn" type="button" data-rstart="' + r.id + '">Start routine</button></div>';
      }).join('');
    }
    $$('#my-rts [data-act]').forEach(function (b) { b.onclick = b.getAttribute('data-act') === 'new' ? function () { editRoutine(null); } : openExplore; });
    $$('#my-rts [data-rstart]').forEach(function (b) { b.onclick = function () { var r = S.routines.filter(function (x) { return x.id === b.getAttribute('data-rstart'); })[0]; if (r) startWorkout({ routine: r }); }; });
    $$('#my-rts [data-rmore]').forEach(function (b) { b.onclick = function () { routineMenu(b.getAttribute('data-rmore')); }; });
    renderReady();
  }
  function routineMenu(id) {
    var r = S.routines.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    menu(r.name, [
      { i: 'play', t: 'Start routine', on: function () { startWorkout({ routine: r }); } },
      { i: 'edit', t: 'Edit routine', on: function () { editRoutine(r); } },
      { i: 'copy', t: 'Duplicate', on: function () { var c = clone(r); c.id = uid(); c.name = (r.name + ' copy').slice(0, 40); S.routines.splice(S.routines.indexOf(r) + 1, 0, c); save(); renderHome(); UI.toast('Duplicated'); } },
      { i: 'delete', t: 'Delete routine', danger: true, on: function () { var at = S.routines.indexOf(r); S.routines.splice(at, 1); save(); renderHome(); UI.toast('Routine deleted', { undo: function () { S.routines.splice(at, 0, r); save(); renderHome(); } }); } }
    ]);
  }

  /* ---------- a small menu, and a yes-or-no ---------- */
  function menu(title, items) {
    $('#menu-t').textContent = title || '';
    $('#menu-list').innerHTML = items.map(function (it, i) {
      return '<button type="button" class="wo-mi' + (it.danger ? ' danger' : '') + (it.on2 ? ' on' : '') + '" data-mi="' + i + '"><span class="ic">' + (it.html || (it.i ? icon(it.i) : '')) + '</span><span class="tx">' + esc(it.t) + (it.sub ? '<small>' + esc(it.sub) + '</small>' : '') + '</span>' + (it.val != null ? '<span class="val">' + esc(it.val) + '</span>' : '') + (it.check ? '<span class="ck">' + icon('done') + '</span>' : '') + '</button>';
    }).join('');
    $$('#menu-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, it.later ? 260 : 0); }; });
    UI.sheet('sh-menu');
  }
  function ask(o) {
    $('#cf-t').textContent = o.t; $('#cf-p').textContent = o.p || ''; $('#cf-p').hidden = !o.p;
    var ok = $('#cf-ok'), no = $('#cf-no');
    ok.textContent = o.ok; ok.className = 'ui-btn block' + (o.danger ? ' danger' : '');
    no.textContent = o.no || 'Cancel';
    ok.onclick = function () { UI.close('sh-confirm'); if (o.onOk) setTimeout(o.onOk, 240); };
    no.onclick = function () { UI.close('sh-confirm'); if (o.onNo) setTimeout(o.onNo, 240); };
    UI.sheet('sh-confirm');
  }

  /* ---------- Explore ---------- */
  function openExplore() {
    $('#xp-list').innerHTML = EXPLORE.map(function (g, gi) {
      return '<div class="wo-xpg"><h2>' + esc(g.g) + '</h2><p>' + esc(g.line) + '</p></div><div class="wo-rts">' + g.items.map(function (p, pi) {
        var r = fromPlan(p);
        return '<div class="wo-card wo-rt"><div class="wo-rt-h"><b>' + esc(p.n) + '</b></div><p>' + esc(rtLine(r)) + '</p><div class="meta"><span>' + plural(r.ex.length, 'exercise') + '</span><span>About ' + rtMins(r) + ' min</span></div>' +
          '<div class="wo-xpbtns"><button class="ui-btn tinted" type="button" data-xsave="' + gi + ':' + pi + '">Save</button><button class="ui-btn" type="button" data-xgo="' + gi + ':' + pi + '">Start</button></div></div>';
      }).join('') + '</div>';
    }).join('');
    var planAt = function (v) { var p = v.split(':'); return EXPLORE[+p[0]].items[+p[1]]; };
    $$('#xp-list [data-xsave]').forEach(function (b) { b.onclick = function () { var p = planAt(b.getAttribute('data-xsave')); S.routines.push(fromPlan(p)); save(); renderHome(); b.textContent = 'Saved'; b.disabled = true; UI.toast(p.n + ' is in your routines'); }; });
    $$('#xp-list [data-xgo]').forEach(function (b) { b.onclick = function () { var p = planAt(b.getAttribute('data-xgo')); startWorkout({ routine: fromPlan(p), plan: true }); }; });
    UI.push('xp');
  }

  /* ---------- a routine: make it, change it ---------- */
  var RT = null;
  function editRoutine(r) {
    RT = r ? clone(r) : { id: uid(), name: '', ex: [] };
    RT._new = !r;
    $('#rt-title').textContent = r ? 'Edit routine' : 'New routine';
    $('#rt-name').value = RT.name;
    renderRT();
    UI.push('rt');
  }
  function renderRT() {
    var h = '';
    RT.ex.forEach(function (it, i) {
      var x = exOf(it.e), k = x.k;
      h += '<div class="wo-xb"><div class="wo-xh"><span class="wo-xic">' + eqIcon(x) + '</span><span class="wo-xname" style="color:var(--ink)">' + esc(x.name) + '</span><button type="button" class="wo-xmore" data-rtx="' + i + '" aria-label="More for ' + esc(x.name) + '">' + icon('more') + '</button></div>' +
        '<button type="button" class="wo-xrest" data-rtrest="' + i + '">' + icon('timer') + 'Rest: ' + restLabel(it.rest) + '</button><div class="wo-sets">' +
        '<div class="wo-sh k-' + (k === 'w' ? 'd' : k === 'd' ? 'd' : 'r') + '"><span>Set</span><span></span>' + (k === 'w' ? '<span>' + wu() + '</span><span>Reps</span>' : k === 'r' ? '<span>Reps</span>' : k === 't' ? '<span>Time</span>' : '<span>' + du() + '</span><span>Time</span>') + '<span></span></div>';
      var wi = 0;
      it.sets.forEach(function (s, j) {
        if (s.t !== 'w') wi++;
        var lb = label(s, wi), cls = 'wo-sr k-' + (k === 'w' ? 'd' : k === 'd' ? 'd' : 'r');
        h += '<div class="ui-swipe wo-sw" data-rsw="' + i + ':' + j + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row ' + cls + '">' +
          '<button type="button" class="wo-sl ' + s.t + '" data-rtype="' + i + ':' + j + '">' + lb + '</button><span></span>' +
          (k === 'w' ? numIn('kg', i, j, wshow(s.kg), 'rt') + numIn('reps', i, j, s.reps, 'rt') : k === 'r' ? numIn('reps', i, j, s.reps, 'rt') : k === 't' ? numIn('sec', i, j, s.sec != null ? tfmt(s.sec) : '', 'rt') : numIn('km', i, j, dshow(s.km), 'rt') + numIn('sec', i, j, s.sec != null ? tfmt(s.sec) : '', 'rt')) +
          '<span></span></div></div>';
      });
      h += '</div><button type="button" class="wo-addset" data-rtadd="' + i + '">' + icon('add') + 'Add set</button></div>';
    });
    if (!RT.ex.length) h = '<div class="wo-lempty">' + ART.start + '<h3>Add exercises</h3><p>Choose them once. Each time you start, the sets are ready to tick.</p></div>';
    $('#rt-ex').innerHTML = h;
    $$('#rt-ex [data-rsw]').forEach(function (w) { var p = w.getAttribute('data-rsw').split(':'); UI.swipeRow(w, function () { RT.ex[+p[0]].sets.splice(+p[1], 1); renderRT(); }); });
    $$('#rt-ex [data-f]').forEach(function (inp) { inp.oninput = function () { var p = inp.getAttribute('data-s').split(':'), s = RT.ex[+p[0]].sets[+p[1]], f = inp.getAttribute('data-f'); s[f] = readField(f, inp.value); }; });
    $$('#rt-ex [data-rtadd]').forEach(function (b) { b.onclick = function () { var it = RT.ex[+b.getAttribute('data-rtadd')], last = it.sets[it.sets.length - 1]; it.sets.push(last ? clone(Object.assign({}, last, { t: last.t === 'w' ? 'n' : last.t })) : { t: 'n' }); renderRT(); }; });
    $$('#rt-ex [data-rtype]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-rtype').split(':'); typeMenu(RT.ex[+p[0]].sets[+p[1]], function () { renderRT(); }, function () { RT.ex[+p[0]].sets.splice(+p[1], 1); renderRT(); }); }; });
    $$('#rt-ex [data-rtrest]').forEach(function (b) { b.onclick = function () { var it = RT.ex[+b.getAttribute('data-rtrest')]; restMenu(it.rest, function (v) { it.rest = v; renderRT(); }); }; });
    $$('#rt-ex [data-rtx]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-rtx'); exMenu(RT.ex, i, renderRT, true); }; });
  }
  function numIn(f, i, j, v, scope, ph) {
    var mode = f === 'reps' ? 'numeric' : f === 'sec' ? 'numeric' : 'decimal';
    return '<input class="wo-num" data-f="' + f + '" data-s="' + i + ':' + j + '" inputmode="' + mode + '" enterkeyhint="done" autocomplete="off" aria-label="' + ({ kg: 'Weight', reps: 'Reps', sec: 'Time', km: 'Distance' })[f] + '" value="' + esc(v == null ? '' : v) + '"' + (ph != null && ph !== '' ? ' placeholder="' + esc(ph) + '" data-ph="' + esc(ph) + '"' : '') + (f === 'sec' ? ' data-time="1"' : '') + '>';
  }
  function readField(f, v) { if (f === 'kg') return wfrom(v); if (f === 'km') return dfrom(v); if (f === 'sec') return tparse(v); var n = num(v); return n == null ? null : Math.max(0, Math.round(n)); }
  function typeMenu(s, after, remove) {
    var T = [['w', 'W', 'Warm-up set', 'Not counted in records or volume'], ['n', '1', 'Normal set', ''], ['f', 'F', 'Failure set', 'Done until you can\\'t do another rep'], ['d', 'D', 'Drop set', 'Straight after the last, with less weight']];
    menu('Set type', T.map(function (t) { return { html: '<b style="color:' + (t[0] === 'w' ? 'color-mix(in oklab, var(--warm) 62%, var(--ink))' : t[0] === 'f' ? 'color-mix(in oklab, var(--fail) 75%, var(--ink))' : t[0] === 'd' ? 'color-mix(in oklab, var(--drop) 70%, var(--ink))' : 'var(--ink)') + '">' + t[1] + '</b>', t: t[2], sub: t[3], check: s.t === t[0], on: function () { s.t = t[0]; after(); } }; }).concat([{ i: 'delete', t: 'Remove set', danger: true, on: remove }]));
  }
  function restMenu(cur, done) {
    var opts = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300];
    menu('Rest timer', opts.map(function (v) { return { i: v ? 'timer' : 'close', t: v ? tfmt(v) : 'Off', check: (cur || 0) === v, on: function () { done(v); } }; }));
  }
  function exMenu(list, i, after, inRoutine) {
    var it = list[i], x = exOf(it.e), items = [];
    if (!inRoutine) items.push({ i: 'edit', t: 'Add a note', on: function () { var t = document.querySelector('[data-xnote="' + i + '"]'); if (t) t.focus(); }, later: true });
    if (!inRoutine && x.k === 'w' && UI.on('lift')) items.push({ i: 'flame', t: 'Add warm-up sets', sub: 'Lighter sets that build to your first', on: function () { warmups(it); after(); } });
    if (x.eq === 'bb' && UI.on('lift')) items.push({ i: 'barbell', t: 'Plate calculator', on: function () { var s = it.sets.filter(function (z) { return z.t !== 'w'; })[0]; plates(s && s.kg); }, later: true });
    items.push({ i: 'repeat', t: 'Replace exercise', on: function () { pickExercises({ single: true, title: 'Replace exercise', done: function (ids) { it.e = ids[0]; it.sets.forEach(function (s) { delete s.pr; if (!inRoutine) s.done = false; }); after(); if (!inRoutine) save(); } }); }, later: true });
    if (i > 0) items.push({ i: 'back', t: 'Move up', on: function () { list.splice(i - 1, 0, list.splice(i, 1)[0]); after(); if (!inRoutine) save(); } });
    if (i < list.length - 1) items.push({ i: 'down', t: 'Move down', on: function () { list.splice(i + 1, 0, list.splice(i, 1)[0]); after(); if (!inRoutine) save(); } });
    items.push({ i: 'delete', t: 'Remove exercise', danger: true, on: function () { var gone = list.splice(i, 1)[0]; after(); if (!inRoutine) save(); UI.toast(x.name + ' removed', { undo: function () { list.splice(i, 0, gone); after(); if (!inRoutine) save(); } }); } });
    menu(x.name, items);
  }
  // build to the first working set: about 40%, 60% and 80% of it, on plates you can load
  function warmups(it) {
    var first = it.sets.filter(function (s) { return s.t !== 'w'; })[0], top = first && (first.kg || (first._ph && first._ph.kg));
    if (!top) { var p = lastWith(it.e, S.active && S.active.id); if (p) { var w = p.it.sets.filter(function (s) { return s.t !== 'w' && s.kg > 0; })[0]; top = w && w.kg; } }
    if (!top) { UI.toast('Type the weight of your first set, then add warm-ups'); return; }
    var bar = S.set.unit === 'lb' ? S.set.bar / LB : S.set.bar, step = S.set.unit === 'lb' ? 5 / LB : 2.5;
    var round = function (v) { return Math.max(exOf(it.e).eq === 'bb' ? bar : step, Math.round(v / step) * step); };
    var ws = [[0.4, 8], [0.6, 5], [0.8, 3]].map(function (p) { return { t: 'w', kg: round(top * p[0]), reps: p[1] }; }).filter(function (s, k, a) { return s.kg < top && (k === 0 || s.kg > a[k - 1].kg); });
    it.sets = it.sets.filter(function (s) { return s.t !== 'w' || s.done; });
    it.sets.splice.apply(it.sets, [0, 0].concat(ws));
    UI.toast(plural(ws.length, 'warm-up set') + ' added');
  }
  $('#rt-cancel').onclick = function () { UI.pop(); };
  $('#rt-save').onclick = function () {
    RT.name = ($('#rt-name').value || '').trim() || 'My routine';
    if (!RT.ex.length) { UI.toast('Add at least one exercise'); return; }
    var isNew = RT._new; delete RT._new;
    var at = S.routines.map(function (r) { return r.id; }).indexOf(RT.id);
    if (at >= 0) S.routines[at] = RT; else S.routines.push(RT);
    save(); renderHome(); UI.pop(); UI.toast(isNew ? RT.name + ' saved' : 'Routine updated');
  };
  $('#rt-add').innerHTML = icon('add') + 'Add exercises';
  $('#rt-add').onclick = function () { pickExercises({ title: 'Add exercises', done: function (ids) { ids.forEach(function (e) { var x = exOf(e); RT.ex.push({ e: e, rest: x.k === 'w' && x.eq === 'bb' ? 120 : S.set.rest, sets: [0, 1, 2].map(function () { return x.k === 't' ? { t: 'n', sec: 45 } : { t: 'n', reps: x.k === 'd' ? null : 10 }; }) }); }); renderRT(); } }); };

  /* ---------- the workout in progress ---------- */
  function startWorkout(o) {
    o = o || {};
    if (S.active && !S.active.edit) {
      ask({ t: 'A workout is going', p: 'Carry on with it, or throw it away and start this one.', ok: 'Carry on with it', no: 'Discard it and start', onOk: openLive, onNo: function () { S.active = null; stopRest(); startWorkout(o); } });
      return;
    }
    var A = { id: uid(), name: '', start: Date.now(), rid: null, note: '', ex: [], rest: null };
    if (o.routine) {
      A.name = o.routine.name; A.rid = o.plan ? null : o.routine.id;
      A.ex = o.routine.ex.map(function (it) { return { e: it.e, rest: it.rest == null ? S.set.rest : it.rest, note: '', sets: it.sets.map(function (s) { return { t: s.t || 'n', tk: s.kg != null ? s.kg : null, tr: s.reps != null ? s.reps : null, ts: s.sec != null ? s.sec : null, tm: s.km != null ? s.km : null, kg: null, reps: null, sec: null, km: null, done: false }; }) }; });
    } else if (o.again) {
      A.name = o.again.name;
      A.rid = o.again.rid && S.routines.some(function (r) { return r.id === o.again.rid; }) ? o.again.rid : null;
      A.ex = o.again.ex.map(function (it) { return { e: it.e, rest: it.rest == null ? S.set.rest : it.rest, note: '', sets: it.sets.map(function (s) { return { t: s.t || 'n', kg: null, reps: null, sec: null, km: null, done: false }; }) }; });
    }
    S.active = A; save();
    if (UI.top() !== 'wk') UI.show('wk');
    openLive();
    if (!A.ex.length) setTimeout(function () { addToLive(); }, 380);
  }
  function editWorkout(w) {
    if (S.active && !S.active.edit) { UI.toast('Finish the workout that\\'s going first'); return; }
    var A = clone(w); A.edit = true; A.rest = null;
    A.ex.forEach(function (it) { it.sets.forEach(function (s) { s.done = true; }); });
    S.active = A; save(); openLive();
  }
  var liveOpen = false;
  function openLive() {
    if (!S.active) return;
    var L = $('#live'); L.hidden = false; renderLive(); void L.offsetWidth; L.classList.add('is-open'); liveOpen = true; minis();
  }
  function hideLive(after) {
    var L = $('#live'); L.classList.remove('is-open'); liveOpen = false;
    var a = document.activeElement; if (a && L.contains(a)) a.blur();
    setTimeout(function () { if (!liveOpen) L.hidden = true; if (after) after(); }, 380); minis();
  }
  function minis() {
    var A = S.active, show = !!A && !liveOpen && !A.edit;
    root.classList.toggle('wo-minion', show);
    $$('[data-mini]').forEach(function (b) { b.hidden = !show; });
    if (show) tickMini();
  }
  function tickMini() {
    var A = S.active; if (!A) return;
    var r = restLeft(), txt = r > 0 ? 'Rest ' + tfmt(r) : tfmt((Date.now() - A.start) / 1000);
    $$('[data-mini]').forEach(function (b) { b.innerHTML = '<span class="dot"></span><span class="t"><b>' + esc(A.name || timeName(A.start)) + '</b><small>' + txt + '</small></span><span class="go">Resume</span>'; });
  }

  var prevCache = {};
  function renderLive() {
    var A = S.active; if (!A) return;
    prevCache = {};
    $('#lv-title').textContent = A.edit ? 'Edit workout' : 'Log workout';
    $('#lv-finish').textContent = A.edit ? 'Save' : 'Finish';
    $('#lv-discard').textContent = A.edit ? 'Cancel changes' : 'Discard workout';
    $('#lv-timer').hidden = !!A.edit;
    var h = '';
    A.ex.forEach(function (it, i) { h += exBlock(it, i); });
    if (!A.ex.length) h = '<div class="wo-lempty">' + ART.start + '<h3>Add your first exercise</h3><p>Pick from over 90, or make your own. Every set you tick is saved straight away.</p></div>';
    $('#lv-ex').innerHTML = h;
    wireLive(); liveStats(); restUI();
  }
  function exBlock(it, i) {
    var x = exOf(it.e), k = x.k, A = S.active;
    var head = '<span>Set</span><span>Previous</span>' + (k === 'w' ? '<span>' + wu() + '</span><span>Reps</span>' : k === 'r' ? '<span>Reps</span>' : k === 't' ? '<span>Time</span>' : '<span>' + du() + '</span><span>Time</span>') + '<span>' + icon('done') + '</span>';
    var h = '<div class="wo-xb" data-x="' + i + '"><div class="wo-xh"><span class="wo-xic">' + eqIcon(x) + '</span><button type="button" class="wo-xname" data-xinfo="' + i + '">' + esc(x.name) + '</button><button type="button" class="wo-xmore" data-xmore="' + i + '" aria-label="More for ' + esc(x.name) + '">' + icon('more') + '</button></div>' +
      '<textarea class="wo-xnote" data-xnote="' + i + '" rows="1" placeholder="Add notes here" maxlength="300">' + esc(it.note || '') + '</textarea>' +
      (A.edit ? '' : '<button type="button" class="wo-xrest" data-xrest="' + i + '">' + icon('timer') + 'Rest timer: ' + restLabel(it.rest) + '</button>') +
      '<div class="wo-sets"><div class="wo-sh k-' + k + '">' + head + '</div>';
    var wi = 0, wiw = 0;
    it.sets.forEach(function (s, j) {
      var idx = s.t === 'w' ? wiw++ : wi++, lb = label(s, wi), p = prevOf(it.e, s, idx, A.id, prevCache);
      var ph = { kg: p && p.kg != null ? wshow(p.kg) : s.tk != null ? wshow(s.tk) : '', reps: p && p.reps != null ? p.reps : s.tr != null ? s.tr : '', sec: p && p.sec != null ? tfmt(p.sec) : s.ts != null ? tfmt(s.ts) : '', km: p && p.km != null ? dshow(p.km) : s.tm != null ? dshow(s.tm) : '' };
      var val = function (f) { return f === 'kg' ? wshow(s.kg) : f === 'km' ? dshow(s.km) : f === 'sec' ? (s.sec != null ? tfmt(s.sec) : '') : (s[f] == null ? '' : s[f]); };
      var ins = (k === 'w' ? ['kg', 'reps'] : k === 'r' ? ['reps'] : k === 't' ? ['sec'] : ['km', 'sec']).map(function (f) { return numIn(f, i, j, val(f), 'lv', ph[f]); }).join('');
      h += '<div class="ui-swipe wo-sw" data-sw="' + i + ':' + j + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row wo-sr k-' + k + (s.done ? ' done' : '') + '" data-row="' + i + ':' + j + '">' +
        '<button type="button" class="wo-sl ' + s.t + '" data-stype="' + i + ':' + j + '" aria-label="Set ' + lb + ', change type">' + lb + '</button>' +
        '<button type="button" class="wo-prev" data-prev="' + i + ':' + j + '"' + (p ? ' aria-label="Use last time: ' + esc(setText(x, p)) + '"' : ' disabled') + '>' + (p ? esc(setShort(x, p)) : '–') + '</button>' + ins +
        '<span class="wo-chkc"><button type="button" class="wo-chk" data-done="' + i + ':' + j + '" aria-label="Set done" aria-pressed="' + (s.done ? 'true' : 'false') + '">' + icon('done') + '</button>' + (s.pr && s.pr.length ? '<i class="wo-prb">' + icon('medal') + '</i>' : '') + '</span></div></div>';
    });
    return h + '</div><button type="button" class="wo-addset" data-addset="' + i + '">' + icon('add') + 'Add set</button></div>';
  }
  var at = function (v) { var p = String(v).split(':'); return { i: +p[0], j: +p[1] }; };
  function wireLive() {
    var A = S.active, box = $('#lv-ex');
    $$('#lv-ex [data-sw]').forEach(function (w) { var p = at(w.getAttribute('data-sw')); UI.swipeRow(w, function () { var it = A.ex[p.i], gone = it.sets.splice(p.j, 1)[0]; save(); renderLive(); UI.toast('Set deleted', { undo: function () { it.sets.splice(p.j, 0, gone); save(); renderLive(); } }); }); });
    $$('#lv-ex .wo-xnote').forEach(grow);
    box.oninput = function (e) {
      var t = e.target;
      if (t.hasAttribute('data-xnote')) { A.ex[+t.getAttribute('data-xnote')].note = t.value.slice(0, 300); grow(t); save(); return; }
      if (!t.hasAttribute('data-f')) return;
      var p = at(t.getAttribute('data-s')), s = A.ex[p.i].sets[p.j], f = t.getAttribute('data-f');
      if (f !== 'sec') s[f] = readField(f, t.value);
      liveStats(); save();
    };
    box.onchange = function (e) {
      var t = e.target; if (!t.hasAttribute || !t.hasAttribute('data-time')) return;
      var p = at(t.getAttribute('data-s')), s = A.ex[p.i].sets[p.j]; s.sec = tparse(t.value); t.value = s.sec != null ? tfmt(s.sec) : ''; save();
    };
    box.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || !box.contains(b)) return;
      var v;
      if ((v = b.getAttribute('data-done'))) { tick(at(v)); return; }
      if ((v = b.getAttribute('data-prev'))) { var p = at(v), row = b.closest('.wo-sr'); $$('[data-row="' + v + '"] .wo-num').forEach(function (inp) { if (inp.getAttribute('data-ph')) { inp.value = inp.getAttribute('data-ph'); var s = A.ex[p.i].sets[p.j], f = inp.getAttribute('data-f'); s[f] = readField(f, inp.value); } }); liveStats(); save(); if (row) row.classList.add('pop'); setTimeout(function () { if (row) row.classList.remove('pop'); }, 400); return; }
      if ((v = b.getAttribute('data-stype'))) { var q = at(v), it = A.ex[q.i]; typeMenu(it.sets[q.j], function () { save(); renderLive(); }, function () { var gone = it.sets.splice(q.j, 1)[0]; save(); renderLive(); UI.toast('Set deleted', { undo: function () { it.sets.splice(q.j, 0, gone); save(); renderLive(); } }); }); return; }
      if ((v = b.getAttribute('data-addset'))) { var it2 = A.ex[+v], last = it2.sets[it2.sets.length - 1]; it2.sets.push({ t: last && last.t !== 'w' ? last.t : 'n', tk: last ? (last.kg != null ? last.kg : last.tk) : null, tr: last ? (last.reps != null ? last.reps : last.tr) : null, ts: last ? (last.sec != null ? last.sec : last.ts) : null, tm: last ? (last.km != null ? last.km : last.tm) : null, kg: null, reps: null, sec: null, km: null, done: false }); save(); renderLive(); var rows = $$('[data-x="' + v + '"] .wo-sr'); if (rows.length) { var nr = rows[rows.length - 1]; nr.classList.add('pop'); setTimeout(function () { nr.classList.remove('pop'); }, 400); } return; }
      if ((v = b.getAttribute('data-xmore')) != null && v !== '') { exMenu(A.ex, +v, function () { save(); renderLive(); }, false); return; }
      if ((v = b.getAttribute('data-xrest')) != null && v !== '') { var it3 = A.ex[+v]; restMenu(it3.rest, function (sec) { it3.rest = sec; save(); renderLive(); }); return; }
      if ((v = b.getAttribute('data-xinfo')) != null && v !== '') { exInfo(A.ex[+v].e); return; }
    };
  }
  function grow(t) { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 'px'; }
  var needs = { w: ['kg', 'reps'], r: ['reps'], t: ['sec'], d: ['km'] };
  function tick(p) {
    var A = S.active, it = A.ex[p.i], s = it.sets[p.j], x = exOf(it.e), row = $('[data-row="' + p.i + ':' + p.j + '"]');
    unlockSound();
    if (s.done) { s.done = false; delete s.pr; save(); renderRow(p); liveStats(); return; }
    if (row) row.querySelectorAll('.wo-num').forEach(function (inp) {
      var f = inp.getAttribute('data-f');
      if (f === 'sec') { var typed = tparse(inp.value); if (typed != null) s.sec = typed; }
      if ((s[f] == null || s[f] === '') && inp.getAttribute('data-ph')) { inp.value = inp.getAttribute('data-ph'); s[f] = readField(f, inp.value); }
    });
    var miss = needs[x.k].filter(function (f) { return f === 'kg' ? s.kg == null : !(s[f] > 0); });
    if (miss.length) { var inp = row && row.querySelector('[data-f="' + miss[0] + '"]'); if (inp) { inp.focus(); inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); setTimeout(function () { inp.classList.remove('shake'); }, 400); } return; }
    s.done = true;
    // a record? only once there's history to beat
    delete s.pr;
    if (s.t !== 'w' && !A.edit) {
      var r = recsOf(it.e, A.id);
      if (r.n) {
        var best = { kg: r.kg, rm: r.rm, vol: r.vol, reps: r.reps, sec: r.sec, km: r.km };
        A.ex.forEach(function (o, oi) { if (o.e !== it.e) return; o.sets.forEach(function (q, qj) { if ((oi === p.i && qj === p.j) || !q.done || q.t === 'w') return; if (x.k === 'w' && q.kg > 0 && q.reps > 0) { best.kg = Math.max(best.kg, q.kg); best.rm = Math.max(best.rm, e1rm(q.kg, q.reps)); best.vol = Math.max(best.vol, q.kg * q.reps); } best.reps = Math.max(best.reps, q.reps || 0); best.sec = Math.max(best.sec, q.sec || 0); best.km = Math.max(best.km, q.km || 0); }); });
        var pr = beats(x, s, best);
        if (pr.length) { s.pr = pr; UI.toast('New record · ' + PRNAME[pr[0]] + ' ' + prValue(x, pr[0], s)); }
      }
    }
    save(); renderRow(p, true); liveStats();
    if (!A.edit && it.rest > 0 && UI.on('rest')) startRest(it.rest);
  }
  function renderRow(p, pop) {
    var A = S.active, it = A.ex[p.i], s = it.sets[p.j], row = $('[data-row="' + p.i + ':' + p.j + '"]'); if (!row) return;
    row.classList.toggle('done', !!s.done);
    row.querySelector('.wo-chk').setAttribute('aria-pressed', s.done ? 'true' : 'false');
    var c = row.querySelector('.wo-chkc'), pb = c.querySelector('.wo-prb'); if (pb) pb.remove();
    if (s.done && s.pr && s.pr.length) c.insertAdjacentHTML('beforeend', '<i class="wo-prb">' + icon('medal') + '</i>');
    if (pop && s.done) { row.classList.remove('pop'); void row.offsetWidth; row.classList.add('pop'); setTimeout(function () { row.classList.remove('pop'); }, 420); }
  }
  function liveStats() {
    var A = S.active; if (!A) return;
    var vol = 0, sets = 0;
    A.ex.forEach(function (it) { var x = exOf(it.e); it.sets.forEach(function (s) { if (!s.done) return; sets++; if (x.k === 'w' && s.t !== 'w' && s.kg > 0 && s.reps > 0) vol += s.kg * s.reps; }); });
    var el = (A.edit ? (A.end - A.start) : (Date.now() - A.start)) / 1000;
    $('#lv-stats').innerHTML = '<div><small>Duration</small><b id="lv-dur"' + (A.edit ? '' : ' class="on"') + '>' + (A.edit ? dur(el * 1000) : tfmt(el)) + '</b></div><div><small>Volume</small><b>' + comma(S.set.unit === 'lb' ? vol * LB : vol) + ' ' + wu() + '</b></div><div><small>Sets</small><b>' + sets + '</b></div>';
  }
  $('#lv-scroll').addEventListener('scroll', function () { $('#lv-bar').classList.toggle('is-scrolled', this.scrollTop > 4); }, { passive: true });

  /* ---------- rest timer ---------- */
  var audio = null;
  function unlockSound() { if (audio || !S.set.sound) return; try { var C = window.AudioContext || window.webkitAudioContext; if (C) { audio = new C(); if (audio.state === 'suspended') audio.resume(); } } catch (e) { audio = null; } }
  function ding() {
    if (!S.set.sound || !audio) return;
    try { [0, 0.22].forEach(function (d, k) { var o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + d; o.type = 'sine'; o.frequency.value = k ? 1175 : 880; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2); o.connect(g); g.connect(audio.destination); o.start(t0); o.stop(t0 + 0.22); }); } catch (e) { /* no sound here */ }
  }
  function startRest(sec) { S.active.rest = { end: Date.now() + sec * 1000, total: sec }; save(); restUI(); }
  function stopRest() { if (S.active) { S.active.rest = null; save(); } restUI(); }
  function restLeft() { var r = S.active && S.active.rest; return r ? Math.max(0, Math.ceil((r.end - Date.now()) / 1000)) : 0; }
  function restUI() {
    var r = S.active && S.active.rest, left = restLeft(), bar = $('#lv-rest');
    bar.classList.toggle('is-open', !!r && left > 0);
    var tb = $('#lv-timer');
    tb.classList.toggle('on', !!r && left > 0);
    tb.innerHTML = icon('timer') + (r && left > 0 ? '<span>' + tfmt(left) + '</span>' : '');
    if (r && left > 0) { $('#rest-t').textContent = tfmt(left); $('#rest-arc').setAttribute('stroke-dashoffset', String(94.25 * (1 - left / Math.max(1, r.total)))); }
    if ($('#sh-timer').classList.contains('is-open')) bigTimer();
  }
  $$('[data-radj]').forEach(function (b) { b.onclick = function () { var r = S.active && S.active.rest; if (!r) return; var d = +b.getAttribute('data-radj'); r.end += d * 1000; r.total = Math.max(1, r.total + d); if (r.end <= Date.now()) { stopRest(); return; } save(); restUI(); }; });
  $('#rest-skip').onclick = function () { stopRest(); };
  $('#rest-open').onclick = function () { bigTimer(); UI.sheet('sh-timer'); };
  $('#lv-timer').onclick = function () { bigTimer(); UI.sheet('sh-timer'); };
  function bigTimer() {
    var r = S.active && S.active.rest, left = restLeft();
    if (r && left > 0) {
      var C = 2 * Math.PI * 46;
      $('#tm-body').innerHTML = '<div class="wo-bigtimer"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" style="stroke:var(--fill)" stroke-width="5"/><circle cx="50" cy="50" r="46" fill="none" style="stroke:var(--accent)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - left / Math.max(1, r.total))).toFixed(2) + '"/></svg><div><b>' + tfmt(left) + '</b><small>of ' + tfmt(r.total) + '</small></div></div>' +
        '<div class="wo-tbtns"><button class="ui-btn gray" type="button" data-tadj="-10">−10 s</button><button class="ui-btn gray" type="button" data-tadj="10">+10 s</button><button class="ui-btn" type="button" id="tm-skip">Skip</button></div>';
      $$('#tm-body [data-tadj]').forEach(function (b) { b.onclick = function () { var rr = S.active.rest; if (!rr) return; var d = +b.getAttribute('data-tadj'); rr.end += d * 1000; rr.total = Math.max(1, rr.total + d); save(); restUI(); }; });
      $('#tm-skip').onclick = function () { stopRest(); UI.close('sh-timer'); };
    } else {
      $('#tm-body').innerHTML = '<p class="wo-pnote" style="margin:4px var(--side) 0">It starts by itself when you tick a set. Or start one now:</p><div class="wo-tpick">' + [30, 60, 90, 120, 180, 300].map(function (v) { return '<button class="ui-chip" type="button" data-tgo="' + v + '">' + tfmt(v) + '</button>'; }).join('') + '</div>';
      $$('#tm-body [data-tgo]').forEach(function (b) { b.onclick = function () { unlockSound(); if (S.active) startRest(+b.getAttribute('data-tgo')); }; });
    }
  }
  setInterval(function () {
    var A = S.active; if (!A) return;
    if (A.rest && A.rest.end <= Date.now()) { A.rest = null; save(); ding(); if (liveOpen) { var bar = $('#lv-rest'); bar.classList.add('ding'); setTimeout(function () { bar.classList.remove('ding'); }, 800); } UI.toast('Rest is over. Next set.'); restUI(); }
    if (liveOpen) { var d = $('#lv-dur'); if (d && !A.edit) d.textContent = tfmt((Date.now() - A.start) / 1000); if (A.rest) restUI(); }
    else tickMini();
  }, 500);

  /* ---------- minimise, add, finish, discard ---------- */
  $('#lv-min').onclick = function () { hideLive(); };
  $$('[data-mini]').forEach(function (b) { b.onclick = openLive; });
  $('#lv-add').onclick = function () { addToLive(); };
  function addToLive() { pickExercises({ title: 'Add exercises', done: function (ids) { ids.forEach(function (e) { var x = exOf(e), l = lastWith(e, S.active.id), n = l ? Math.max(1, workSets(l.it).length) : 3; S.active.ex.push({ e: e, rest: l && l.it.rest != null ? l.it.rest : (x.k === 'w' && x.eq === 'bb' ? 120 : S.set.rest), note: '', sets: Array.apply(null, Array(n)).map(function () { return { t: 'n', kg: null, reps: null, sec: null, km: null, done: false }; }) }); }); save(); renderLive(); setTimeout(function () { var s = $('#lv-scroll'); s.scrollTo({ top: s.scrollHeight, behavior: 'smooth' }); }, 60); } }); }
  $('#lv-discard').onclick = function () {
    var A = S.active; if (!A) return;
    if (A.edit) { S.active = null; save(); hideLive(); return; }
    ask({ t: 'Discard this workout?', p: 'Nothing from it will be saved.', ok: 'Discard workout', danger: true, no: 'Keep going', onOk: function () { S.active = null; save(); hideLive(function () { renderHome(); }); } });
  };
  $('#lv-finish').onclick = function () {
    var A = S.active; if (!A) return;
    var done = 0, open = 0;
    A.ex.forEach(function (it) { it.sets.forEach(function (s) { if (s.done) done++; else open++; }); });
    if (!done) { ask({ t: 'Nothing ticked yet', p: A.edit ? 'Tick at least one set, or cancel your changes.' : 'Tick the sets you did, or discard this workout.', ok: A.edit ? 'Cancel changes' : 'Discard workout', danger: true, no: 'Keep going', onOk: function () { S.active = null; save(); hideLive(function () { renderHome(); }); } }); return; }
    if (open) { ask({ t: A.edit ? 'Save changes?' : 'Finish workout?', p: (open === 1 ? '1 set isn\\'t ticked. It' : open + ' sets aren\\'t ticked. They') + ' will be left out.', ok: A.edit ? 'Save' : 'Finish', no: 'Keep going', onOk: openSave }); return; }
    openSave();
  };
  function changedFrom(r, A) {
    if (!r) return false;
    var a = A.ex.filter(function (it) { return it.sets.some(function (s) { return s.done; }); });
    if (a.length !== r.ex.length) return true;
    return a.some(function (it, i) { return it.e !== r.ex[i].e || it.sets.filter(function (s) { return s.done; }).length !== r.ex[i].sets.length; });
  }
  function openSave() {
    var A = S.active;
    $('#sv-t').textContent = A.edit ? 'Save changes' : 'Save workout';
    $('#sv-go').textContent = A.edit ? 'Save changes' : 'Save workout';
    $('#sv-name').value = A.name || timeName(A.start);
    $('#sv-note').value = A.note || '';
    var vol = 0, sets = 0, prs = 0;
    A.ex.forEach(function (it) { var x = exOf(it.e); it.sets.forEach(function (s) { if (!s.done) return; sets++; if (s.pr && s.pr.length) prs++; if (x.k === 'w' && s.t !== 'w' && s.kg > 0 && s.reps > 0) vol += s.kg * s.reps; }); });
    var el = A.edit ? A.end - A.start : Date.now() - A.start;
    $('#sv-figs').style.setProperty('--n', prs ? 4 : 3);
    $('#sv-figs').innerHTML = fig('Duration', dur(el)) + fig('Volume', comma(S.set.unit === 'lb' ? vol * LB : vol), wu()) + fig('Sets', sets) + (prs ? fig('Records', prs, '', 'gold') : '');
    var r = A.rid && S.routines.filter(function (x) { return x.id === A.rid; })[0], ch = !A.edit && changedFrom(r, A);
    $('#sv-upd-wrap').hidden = !ch;
    if (ch) { $('#sv-upd-t').textContent = 'Update "' + r.name + '"'; UI.sw($('#sv-upd'), false); }
    UI.sheet('sh-save');
    setTimeout(function () { if (!A.edit && !A.name) { var n = $('#sv-name'); try { n.focus(); n.select(); } catch (e) { /* fine */ } } }, 420);
  }
  $('#sv-upd').onclick = function () { UI.sw(this, this.getAttribute('aria-checked') !== 'true'); };
  function fig(l, v, unit, cls) { return '<div class="wo-fig' + (cls ? ' ' + cls : '') + '"><small>' + esc(l) + '</small><b>' + esc(String(v)) + (unit ? '<em>' + esc(unit) + '</em>' : '') + '</b></div>'; }
  $('#sv-go').onclick = function () {
    var A = S.active; if (!A) return;
    var name = ($('#sv-name').value || '').trim().slice(0, 40) || timeName(A.start), note = ($('#sv-note').value || '').trim().slice(0, 1000);
    var w = { id: A.id, name: name, start: A.start, end: A.edit ? A.end : Date.now(), note: note, rid: A.rid || null, ex: [] };
    A.ex.forEach(function (it) {
      var sets = it.sets.filter(function (s) { return s.done; }).map(function (s) { var o = { t: s.t || 'n' }; ['kg', 'reps', 'sec', 'km'].forEach(function (f) { if (s[f] != null) o[f] = s[f]; }); return o; });
      if (sets.length) w.ex.push({ e: it.e, note: (it.note || '').trim(), rest: it.rest, sets: sets });
    });
    var upd = !$('#sv-upd-wrap').hidden && $('#sv-upd').getAttribute('aria-checked') === 'true';
    if (upd) { var r = S.routines.filter(function (x) { return x.id === A.rid; })[0]; if (r) r.ex = w.ex.map(function (it) { return { e: it.e, rest: it.rest, sets: it.sets.map(function (s) { return { t: s.t, kg: s.kg, reps: s.reps, sec: s.sec, km: s.km }; }) }; }); }
    var was = S.log.map(function (x) { return x.id; }).indexOf(w.id);
    if (was >= 0) S.log[was] = w; else S.log.push(w);
    S.log.sort(function (a, b) { return a.start - b.start; });
    // records, in order, from this workout on
    S.log.forEach(function (o) { if (o.start >= w.start) markPRs(o); });
    S.log.sort(function (a, b) { return b.start - a.start; });
    var edit = A.edit;
    S.active = null; save();
    UI.close('sh-save');
    hideLive(function () { renderAll(); if (edit) { if (UI.top() === 'wd') openWorkout(w.id, true); UI.toast('Workout updated'); } else doneSheet(w); });
  };
  function doneSheet(w) {
    var n = S.log.length, prs = [], vol = volOf(w);
    w.ex.forEach(function (it) { var x = exOf(it.e); it.sets.forEach(function (s) { if (s.pr && s.pr.length) prs.push({ x: x, s: s, k: s.pr[0] }); }); });
    var prev = w.rid ? S.log.filter(function (o) { return o.rid === w.rid && o.id !== w.id && o.start < w.start; }).sort(function (a, b) { return b.start - a.start; })[0] : null;
    var cmp = '';
    if (prev && volOf(prev) > 0 && vol > 0) { var d = vol - volOf(prev), dd = Math.round(Math.abs(S.set.unit === 'lb' ? d * LB : d)); cmp = d > 0 ? '<b>' + comma(dd) + ' ' + wu() + ' more</b> lifted than last time you did ' + esc(w.name) + '.' : d < 0 ? comma(dd) + ' ' + wu() + ' less than last time. Some days are lighter, and that\\'s fine.' : 'The same volume as last time.'; }
    $('#done-body').innerHTML = ART.trophy + '<h2>Workout ' + n + ' done</h2><p>' + esc(w.name) + ' · ' + esc(nice(w.start)) + '</p>' +
      '<div class="wo-figs" style="--n:3">' + fig('Duration', dur(w.end - w.start)) + fig('Volume', comma(S.set.unit === 'lb' ? vol * LB : vol), wu()) + fig('Sets', doneSets(w)) + '</div>' +
      (prs.length ? '<div class="wo-h"><h2>' + plural(prs.length, 'record') + '</h2></div><div class="wo-card wo-prlist" style="margin-top:0">' + prs.slice(0, 6).map(function (p) { return '<div class="wo-prrow"><span class="ic">' + icon('medal') + '</span><span><b>' + esc(p.x.name) + '</b><small>' + esc(PRNAME[p.k]) + ' · ' + esc(prValue(p.x, p.k, p.s)) + '</small></span></div>'; }).join('') + '</div>' : '') +
      (cmp ? '<div class="wo-cmp">' + cmp + '</div>' : '') +
      (function () { var heat = {}; w.ex.forEach(function (it) { var x = exOf(it.e); x.p.forEach(function (m) { heat[m] = 1; }); x.s.forEach(function (m) { if (!heat[m]) heat[m] = .4; }); }); return Object.keys(heat).length ? '<div class="wo-h"><h2>Muscles worked</h2></div>' + mapsFor(heat) : ''; })() +
      newBadges().map(function (b) { return '<div class="wo-newbadge">' + badgeArt(b) + '<span><b>New badge: ' + esc(b.title) + '</b><small>' + esc(b.sub) + '</small></span></div>'; }).join('') +
      '<div class="wo-sactions"><button class="ui-btn block" type="button" id="done-ok">Done</button>' + (!w.rid && !S.routines.some(function (r) { return r.name === w.name; }) ? '<button class="ui-btn gray block" type="button" id="done-rt">Save as a routine</button>' : '') + '</div>';
    $('#done-ok').onclick = function () { UI.close('sh-done'); };
    var dr = $('#done-rt'); if (dr) dr.onclick = function () { saveAsRoutine(w); UI.close('sh-done'); };
    UI.sheet('sh-done');
  }
  function saveAsRoutine(w) {
    var r = { id: uid(), name: w.name, ex: w.ex.map(function (it) { return { e: it.e, rest: it.rest, sets: it.sets.map(function (s) { return { t: s.t, kg: s.kg, reps: s.reps, sec: s.sec, km: s.km }; }) }; }) };
    S.routines.push(r); save(); renderHome(); UI.toast(r.name + ' is in your routines');
  }

  /* ---------- picking exercises ---------- */
  var PK = null;
  function pickExercises(o) {
    PK = { o: o, sel: [], q: '', g: 'all' };
    $('#add-t').textContent = o.title || 'Add exercises';
    $('#add-q').value = '';
    renderPick(); UI.sheet('sh-add');
  }
  function listRows(xs, selected, mode) {
    return xs.map(function (x) {
      var n = mode === 'pick' ? 0 : timesDone(x.id), on = selected && selected.indexOf(x.id) >= 0;
      return '<button type="button" class="wo-er' + (on ? ' sel' : '') + '" data-ex="' + esc(x.id) + '"><span class="wo-eqi">' + eqIcon(x) + '</span><span class="tx"><b>' + esc(x.name) + '</b><small>' + esc(musclesText(x)) + (n ? ' · ' + plural(n, 'time') : '') + '</small></span>' + (mode === 'pick' ? '<span class="pick">' + icon('done') + '</span>' : icon('forward', 'ui-chev')) + '</button>';
    }).join('');
  }
  var timesCache = null;
  function timesDone(id) { if (!timesCache) { timesCache = {}; S.log.forEach(function (w) { w.ex.forEach(function (it) { timesCache[it.e] = (timesCache[it.e] || 0) + 1; }); }); } return timesCache[id] || 0; }
  function filterEx(q, g) {
    q = (q || '').trim().toLowerCase();
    var words = q.split(/\\s+/).filter(Boolean);
    return allEx().filter(function (x) {
      if (g !== 'all' && groupOf(x) !== g) return false;
      if (!words.length) return true;
      var hay = (x.name + ' ' + (EQ[x.eq] || EQ.o)[0] + ' ' + x.p.concat(x.s).map(function (m) { return MUSCLES[m] || m; }).join(' ')).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  function recentIds(n) { var out = []; sorted().forEach(function (w) { w.ex.forEach(function (it) { if (out.indexOf(it.e) < 0) out.push(it.e); }); }); return out.slice(0, n); }
  function chips(el, cur, on) {
    el.innerHTML = GROUPS.map(function (g) { return '<button class="ui-chip' + (g[0] === cur ? ' on' : '') + '" type="button" data-g="' + g[0] + '">' + g[1] + '</button>'; }).join('');
    el.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { on(b.getAttribute('data-g')); }; });
  }
  function renderPick() {
    chips($('#add-chips'), PK.g, function (g) { PK.g = g; renderPick(); });
    var xs = filterEx(PK.q, PK.g), h = '';
    if (!PK.q && PK.g === 'all') {
      var rec = recentIds(6).map(exOf);
      if (rec.length) h += '<div class="wo-letter">Recent</div>' + listRows(rec, PK.sel, 'pick') + '<div class="wo-letter">All exercises</div>';
    }
    h += xs.length ? listRows(xs, PK.sel, 'pick') : '<div class="wo-empty"><h3>No exercise called that</h3><p>Make it yourself. It takes a few seconds.</p><button class="ui-btn" type="button" id="add-make">Create "' + esc(PK.q.slice(0, 30)) + '"</button></div>';
    $('#add-list').innerHTML = h;
    $$('#add-list [data-ex]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-ex');
        if (PK.o.single) { PK.sel = [id]; UI.close('sh-add'); setTimeout(function () { PK.o.done([id]); }, 200); return; }
        var k = PK.sel.indexOf(id); if (k >= 0) PK.sel.splice(k, 1); else PK.sel.push(id);
        $$('#add-list [data-ex="' + id + '"]').forEach(function (r) { r.classList.toggle('sel', PK.sel.indexOf(id) >= 0); });
        pickBar();
      };
    });
    var mk = $('#add-make'); if (mk) mk.onclick = function () { newExercise(PK.q, function (id) { PK.sel.push(id); renderPick(); pickBar(); }); };
    pickBar();
  }
  function pickBar() {
    var n = PK.sel.length, bar = $('#add-bar');
    bar.classList.toggle('on', n > 0 && !PK.o.single);
    $('#add-go').textContent = n === 1 ? 'Add 1 exercise' : 'Add ' + n + ' exercises';
  }
  $('#add-q').oninput = function () { PK.q = this.value; renderPick(); };
  $('#add-go').onclick = function () { var ids = PK.sel.slice(); UI.close('sh-add'); setTimeout(function () { PK.o.done(ids); }, 200); };
  $('#add-new').onclick = function () { newExercise(PK.q, function (id) { if (PK.o.single) { UI.close('sh-add'); setTimeout(function () { PK.o.done([id]); }, 200); return; } PK.sel.push(id); renderPick(); }); };

  /* ---------- your own exercise ---------- */
  var NX = null;
  function newExercise(name, done, edit) {
    NX = edit ? clone(edit) : { id: 'my_' + uid(), name: (name || '').trim().slice(0, 40), eq: 'bb', k: 'w', p: [], s: [], mine: 1 };
    NX._done = done; NX._edit = !!edit;
    $('#nx-t').textContent = edit ? 'Edit exercise' : 'New exercise';
    renderNX(); UI.sheet('sh-newex');
  }
  function renderNX() {
    var opt = function (list, cur, attr) { return '<div class="ui-chips" style="margin-top:8px">' + list.map(function (o) { return '<button class="ui-chip' + (o[0] === cur || (Array.isArray(cur) && cur.indexOf(o[0]) >= 0) ? ' on' : '') + '" type="button" data-' + attr + '="' + o[0] + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; };
    $('#nx-body').innerHTML = '<input enterkeyhint="done" class="ui-input" id="nx-name" maxlength="40" placeholder="Name, like Cable Fly (Low to High)" value="' + esc(NX.name) + '" autocomplete="off" style="height:50px;font:600 18px/24px var(--ui-font)">' +
      '<label class="lb">Equipment</label>' + opt(Object.keys(EQ).map(function (k) { return [k, EQ[k][0]]; }), NX.eq, 'nxe') +
      '<label class="lb">How you count a set</label>' + opt(Object.keys(KINDS).map(function (k) { return [k, KINDS[k]]; }), NX.k, 'nxk') +
      '<label class="lb">Main muscle</label>' + opt(Object.keys(MUSCLES).map(function (k) { return [k, MUSCLES[k]]; }), NX.p, 'nxm') +
      '<label class="lb">Also works</label>' + opt(Object.keys(MUSCLES).map(function (k) { return [k, MUSCLES[k]]; }), NX.s, 'nxs') + '<div style="height:20px"></div>';
    $('#nx-name').oninput = function () { NX.name = this.value; };
    $$('#nx-body [data-nxe]').forEach(function (b) { b.onclick = function () { NX.eq = b.getAttribute('data-nxe'); renderNX(); }; });
    $$('#nx-body [data-nxk]').forEach(function (b) { b.onclick = function () { NX.k = b.getAttribute('data-nxk'); renderNX(); }; });
    $$('#nx-body [data-nxm]').forEach(function (b) { b.onclick = function () { var m = b.getAttribute('data-nxm'); NX.p = NX.p[0] === m ? [] : [m]; NX.s = NX.s.filter(function (z) { return z !== m; }); renderNX(); }; });
    $$('#nx-body [data-nxs]').forEach(function (b) { b.onclick = function () { var m = b.getAttribute('data-nxs'), k = NX.s.indexOf(m); if (NX.p[0] === m) return; if (k >= 0) NX.s.splice(k, 1); else if (NX.s.length < 3) NX.s.push(m); renderNX(); }; });
  }
  $('#nx-save').onclick = function () {
    var name = (NX.name || '').trim().slice(0, 40);
    if (!name) { var n = $('#nx-name'); n.focus(); n.classList.add('shake'); setTimeout(function () { n.classList.remove('shake'); }, 400); return; }
    var clash = allEx().filter(function (x) { return x.name.toLowerCase() === name.toLowerCase() && x.id !== NX.id; })[0];
    if (clash) { UI.toast('There\\'s already one called that'); return; }
    var done = NX._done, x = { id: NX.id, name: name, eq: NX.eq, k: NX.k, p: NX.p.slice(), s: NX.s.slice(), mine: 1 };
    S.custom[x.id] = x; save(); timesCache = null;
    UI.close('sh-newex'); UI.toast(NX._edit ? 'Saved' : name + ' added');
    if (done) setTimeout(function () { done(x.id); }, 200);
  };

  /* ---------- an exercise, from inside a workout ---------- */
  function exInfo(e) {
    var x = exOf(e), heat = {}, r = recsOf(e, S.active && S.active.id), ss = sessionsOf(e).filter(function (o) { return !S.active || o.w.id !== S.active.id; }).slice(0, 3);
    x.p.forEach(function (m) { heat[m] = 1; }); x.s.forEach(function (m) { heat[m] = .4; });
    $('#xi-t').textContent = x.name;
    var recs = x.k === 'w' ? [['kg', r.kg], ['rm', r.rm]] : x.k === 'r' ? [['reps', r.reps]] : x.k === 't' ? [['sec', r.sec]] : [['km', r.km]];
    $('#xi-body').innerHTML = mapsFor(heat) + legend(x) +
      (r.n ? '<div class="wo-recs">' + recs.map(function (p) { return recTile(x, p[0], p[1], r.at[p[0]]); }).join('') + '</div>' : '') +
      (ss.length ? '<div class="wo-h"><h2>Last times</h2></div>' + ss.map(function (o) { return sessCard(x, o); }).join('') : '<p class="wo-pnote" style="margin:20px var(--side) 0">First time doing this one. Whatever you lift today is your record.</p>') + '<div style="height:16px"></div>';
    UI.sheet('sh-xi');
  }
  function legend(x) { return '<div class="wo-mleg">' + (x.p.length ? '<span><i></i>Main: <b>' + esc(x.p.map(function (m) { return MUSCLES[m]; }).join(', ')) + '</b></span>' : '') + (x.s.length ? '<span><i class="s"></i>Also: ' + esc(x.s.map(function (m) { return MUSCLES[m]; }).join(', ')) + '</span>' : '') + '</div>'; }
  function recTile(x, k, v, t) {
    var shown = k === 'kg' || k === 'rm' ? [wshow(v), wu()] : k === 'vol' || k === 'sess' ? [comma(S.set.unit === 'lb' ? v * LB : v), wu()] : k === 'reps' ? [String(v), 'reps'] : k === 'sec' ? [tfmt(v), ''] : [dshow(v), du()];
    var name = k === 'sess' ? 'Best workout volume' : PRNAME[k];
    return '<div class="wo-card wo-rec"><span class="ic">' + icon(k === 'rm' ? 'trophy' : 'medal') + '</span><small>' + esc(name) + '</small><b>' + (v ? esc(shown[0]) + (shown[1] ? '<em>' + esc(shown[1]) + '</em>' : '') : '–') + '</b>' + (t ? '<time>' + esc(nice(t, { day: 'numeric', month: 'short', year: 'numeric' })) + '</time>' : '') + '</div>';
  }
  function setTable(x, sets) {
    var wi = 0, h = '<div class="wo-dtab"><div class="hd"><span style="text-align:center">Set</span><span>' + (x.k === 'w' ? 'Weight and reps' : x.k === 'r' ? 'Reps' : x.k === 't' ? 'Time' : 'Distance and time') + '</span><span>' + (x.k === 'w' ? '1RM' : '') + '</span></div>';
    sets.forEach(function (s) {
      if (s.t !== 'w') wi++;
      h += '<div><span class="lb ' + s.t + '">' + label(s, wi) + '</span><span>' + esc(setText(x, s)) + '</span><em>' + (s.pr && s.pr.length ? icon('medal') : '') + (x.k === 'w' && s.t !== 'w' && s.kg > 0 && s.reps > 0 ? wshow(e1rm(s.kg, s.reps)) : '') + '</em></div>';
    });
    return h + '</div>';
  }
  function sessCard(x, o) { return '<div class="wo-card wo-sess"><h3>' + esc(o.w.name) + '<span>' + esc(nice(o.w.start, { weekday: 'short', day: 'numeric', month: 'short' })) + '</span></h3>' + (o.it.note ? '<p class="wo-dxnote" style="margin:0 0 8px">' + esc(o.it.note) + '</p>' : '') + setTable(x, o.it.sets) + '</div>'; }

  /* ---------- the plate calculator ---------- */
  function plates(kg) {
    var target = kg != null ? (S.set.unit === 'lb' ? kg * LB : kg) : null;
    var draw = function () {
      var bar = +S.set.bar || 0, v = num($('#pl-in') && $('#pl-in').value), avail = (S.set.plates || []).slice().sort(function (a, b) { return b - a; });
      var out = $('#pl-out'); if (!out) return;
      if (v == null || v <= 0) { out.innerHTML = '<p class="wo-pnote">Type the weight you want on the bar.</p>'; return; }
      if (v < bar) { out.innerHTML = '<p class="wo-pnote">That\\'s less than the bar on its own (' + trim(bar) + ' ' + wu() + ').</p>'; return; }
      var side = (v - bar) / 2, list = [], left = side;
      avail.forEach(function (p) { while (left >= p - 1e-9 && list.length < 14) { list.push(p); left = Math.round((left - p) * 1000) / 1000; } });
      var counts = {}; list.forEach(function (p) { counts[p] = (counts[p] || 0) + 1; });
      out.innerHTML = plateArt(list) + '<div class="wo-plist">' + (list.length ? Object.keys(counts).sort(function (a, b) { return b - a; }).map(function (p) { var c = PLATE[p] || ['#b9bdc6']; return '<span><i style="background:' + c[0] + (c[0] === '#f3f3f3' ? ';box-shadow:inset 0 0 0 1px #c9ccd3' : '') + '"></i>' + counts[p] + ' × ' + trim(+p, 2) + '</span>'; }).join('') : '<span>Just the bar</span>') + '</div>' +
        '<p class="wo-pnote">On each side, with a ' + trim(bar) + ' ' + wu() + ' bar.' + (left > 0.001 ? ' ' + trim(left * 2, 2) + ' ' + wu() + ' can\\'t be made with your plates.' : '') + '</p>';
    };
    $('#pl-body').innerHTML = '<div class="ui-bigfield"><input enterkeyhint="done" id="pl-in" inputmode="decimal" placeholder="0" value="' + (target != null ? esc(trim(target, 2)) : '') + '" aria-label="Weight on the bar"><span>' + wu() + '</span></div>' +
      '<div class="ui-chips" style="justify-content:center">' + (S.set.unit === 'lb' ? [45, 35, 25, 15] : [20, 15, 10, 7]).map(function (b) { return '<button class="ui-chip' + (+S.set.bar === b ? ' on' : '') + '" type="button" data-bar="' + b + '">' + b + ' ' + wu() + ' bar</button>'; }).join('') + '</div><div id="pl-out"></div><div style="height:12px"></div>';
    $('#pl-in').oninput = draw;
    $$('#pl-body [data-bar]').forEach(function (b) { b.onclick = function () { S.set.bar = +b.getAttribute('data-bar'); save(); $$('#pl-body [data-bar]').forEach(function (c) { c.classList.toggle('on', c === b); }); draw(); }; });
    draw(); UI.sheet('sh-plates');
  }

  /* ---------- History ---------- */
  function renderHist() {
    var L = sorted();
    if (!L.length) { $('#hist-list').innerHTML = '<div class="wo-empty">' + ART.history + '<h3>No workouts yet</h3><p>Every workout you finish shows up here, with your best set for each exercise.</p><button class="ui-btn" type="button" id="hist-go">Start a workout</button></div>'; $('#hist-go').onclick = function () { UI.show('wk'); renderHome(); setTimeout(function () { startWorkout({}); }, 60); }; return; }
    var h = '', month = '';
    L.forEach(function (w) {
      var m = new Date(w.start).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      if (m !== month) {
        if (month) h += '</div>';
        month = m;
        var cnt = L.filter(function (o) { return new Date(o.start).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) === m; }).length;
        h += '<div class="wo-month"><h2>' + esc(m) + '</h2><span>' + plural(cnt, 'workout') + '</span></div><div class="wo-hl">';
      }
      var prs = prsIn(w), vol = volOf(w);
      h += '<button type="button" class="wo-card wo-hc" data-w="' + w.id + '"><h3>' + esc(w.name) + '</h3><time>' + esc(nice(w.start, { weekday: 'long', day: 'numeric', month: 'long' })) + ' · ' + clock(w.start) + '</time>' +
        '<div class="wo-hst"><span>' + icon('clock') + dur(w.end - w.start) + '</span>' + (vol ? '<span>' + icon('barbell') + comma(S.set.unit === 'lb' ? vol * LB : vol) + ' ' + wu() + '</span>' : '') + '<span>' + icon('done') + plural(doneSets(w), 'set') + '</span>' + (prs ? '<span class="pr">' + icon('medal') + plural(prs, 'record') + '</span>' : '') + '</div>' +
        '<div class="wo-hex"><div class="hd"><span>Exercise</span><span>Best set</span></div>' + w.ex.slice(0, 4).map(function (it) {
          var x = exOf(it.e), work = workSets(it), best = work.slice().sort(function (a, b) { return x.k === 'w' ? e1rm(b.kg, b.reps) - e1rm(a.kg, a.reps) : x.k === 't' ? (b.sec || 0) - (a.sec || 0) : x.k === 'd' ? (b.km || 0) - (a.km || 0) : (b.reps || 0) - (a.reps || 0); })[0];
          return '<div><span>' + it.sets.length + ' × ' + esc(x.name) + '</span><span>' + esc(best ? setText(x, best) : '') + '</span></div>';
        }).join('') + (w.ex.length > 4 ? '<div class="more"><span>' + plural(w.ex.length - 4, 'more exercise') + '</span><span></span></div>' : '') + '</div></button>';
    });
    $('#hist-list').innerHTML = h + '</div>';
    $$('#hist-list [data-w]').forEach(function (b) { b.onclick = function () { openWorkout(b.getAttribute('data-w')); }; });
  }
  function openWorkout(id, quiet) {
    var w = S.log.filter(function (o) { return o.id === id; })[0]; if (!w) return;
    var prs = prsIn(w), vol = volOf(w);
    $('#wd-navt').textContent = w.name;
    $('#wd-body').innerHTML = '<div class="wo-wdh"><h1>' + esc(w.name) + '</h1><p>' + esc(nice(w.start)) + ' · ' + clock(w.start) + '–' + clock(w.end) + '</p></div>' +
      '<div class="wo-figs" style="--n:' + (prs ? 4 : 3) + '">' + fig('Duration', dur(w.end - w.start)) + fig('Volume', comma(S.set.unit === 'lb' ? vol * LB : vol), wu()) + fig('Sets', doneSets(w)) + (prs ? fig('Records', prs, '', 'gold') : '') + '</div>' +
      (w.note ? '<div class="wo-wnote">' + esc(w.note) + '</div>' : '') +
      w.ex.map(function (it) { var x = exOf(it.e); return '<div class="wo-dx"><div class="wo-xh"><span class="wo-xic">' + eqIcon(x) + '</span><button type="button" class="wo-xname" data-openex="' + esc(it.e) + '">' + esc(x.name) + '</button></div>' + (it.note ? '<p class="wo-dxnote">' + esc(it.note) + '</p>' : '') + setTable(x, it.sets) + '</div>'; }).join('') +
      '<div class="wo-lacts"><button class="ui-btn block wo-xbtn" type="button" id="wd-again">' + icon('repeat') + 'Do this workout again</button></div><div style="height:36px"></div>';
    $$('#wd-body [data-openex]').forEach(function (b) { b.onclick = function () { openExercise(b.getAttribute('data-openex')); }; });
    $('#wd-again').onclick = function () { startWorkout({ again: w }); };
    $('#wd-more').onclick = function () {
      menu(w.name, [
        { i: 'edit', t: 'Edit workout', on: function () { editWorkout(w); } },
        { i: 'repeat', t: 'Do it again', on: function () { startWorkout({ again: w }); } },
        { i: 'list', t: 'Save as a routine', on: function () { saveAsRoutine(w); } },
        { i: 'delete', t: 'Delete workout', danger: true, on: function () {
          var at = S.log.indexOf(w); S.log.splice(at, 1); S.log.sort(function (a, b) { return a.start - b.start; }).forEach(function (o) { if (o.start > w.start) markPRs(o); }); S.log.sort(function (a, b) { return b.start - a.start; }); save(); timesCache = null; renderAll(); UI.pop();
          UI.toast('Workout deleted', { undo: function () { S.log.push(w); S.log.sort(function (a, b) { return a.start - b.start; }).forEach(function (o) { if (o.start >= w.start) markPRs(o); }); S.log.sort(function (a, b) { return b.start - a.start; }); save(); timesCache = null; renderAll(); } });
        } }
      ]);
    };
    if (!quiet) UI.push('wd');
  }
  var calMonth = new Date();
  $('#open-cal').onclick = function () {
    var days = {}; S.log.forEach(function (w) { days[ymd(new Date(w.start))] = (days[ymd(new Date(w.start))] || 0) + 1; });
    var draw = function () {
      UI.calendar($('#cal-m'), { month: calMonth, mark: function (k) { return days[k] ? 'on' : ''; }, onTap: function (k) { var w = sorted().filter(function (o) { return ymd(new Date(o.start)) === k; })[0]; if (w) { UI.close('sh-cal'); setTimeout(function () { openWorkout(w.id); }, 260); } } });
      var m = calMonth, cnt = S.log.filter(function (w) { var d = new Date(w.start); return d.getMonth() === m.getMonth() && d.getFullYear() === m.getFullYear(); }).length;
      $('#cal-n').textContent = cnt ? plural(cnt, 'workout') + ' this month. Tap a day to open it.' : 'No workouts this month.';
      $$('#cal-m [data-cal]').forEach(function (b) { var f = b.onclick; b.onclick = function () { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + Number(b.getAttribute('data-cal')), 1); draw(); }; });
    };
    calMonth = new Date(); draw(); UI.sheet('sh-cal');
  };

  /* ---------- Exercises ---------- */
  var EXV = { q: '', g: 'all' };
  function renderExs() {
    chips($('#ex-chips'), EXV.g, function (g) { EXV.g = g; renderExs(); });
    var xs = filterEx(EXV.q, EXV.g), h = '', letter = '';
    if (!EXV.q && EXV.g === 'all') { var rec = recentIds(5).map(exOf); if (rec.length) h += '<div class="wo-letter">Recent</div>' + listRows(rec, null, 'list'); }
    xs.forEach(function (x) { var l = x.name.charAt(0).toUpperCase(); if (l !== letter) { letter = l; h += '<div class="wo-letter">' + esc(l) + '</div>'; } h += listRows([x], null, 'list'); });
    if (!xs.length) h = '<div class="wo-empty"><h3>No exercise called that</h3><p>Make your own and it\\'s here for good.</p><button class="ui-btn" type="button" id="ex-make">Create "' + esc(EXV.q.slice(0, 30)) + '"</button></div>';
    $('#ex-list').innerHTML = h;
    $$('#ex-list [data-ex]').forEach(function (b) { b.onclick = function () { openExercise(b.getAttribute('data-ex')); }; });
    var mk = $('#ex-make'); if (mk) mk.onclick = function () { newExercise(EXV.q, function () { renderExs(); }); };
  }
  $('#ex-q').oninput = function () { EXV.q = this.value; renderExs(); };
  $('#new-ex').onclick = function () { newExercise('', function (id) { renderExs(); openExercise(id); }); };

  var EXP = { e: null, tab: 'sum', metric: null };
  function openExercise(e) { EXP.e = e; EXP.tab = 'sum'; EXP.metric = null; $$('#ex-seg button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === 'sum'); }); renderExercise(); UI.push('ex'); }
  $$('#ex-seg button').forEach(function (b) { b.onclick = function () { EXP.tab = b.getAttribute('data-v'); $$('#ex-seg button').forEach(function (c) { c.classList.toggle('on', c === b); }); renderExercise(); }; });
  function metrics(x) { return x.k === 'w' ? [['rm', 'Best 1RM'], ['kg', 'Heaviest'], ['vol', 'Best set'], ['sess', 'Volume'], ['reps', 'Most reps']] : x.k === 'r' ? [['reps', 'Most reps'], ['total', 'Total reps']] : x.k === 't' ? [['sec', 'Longest']] : [['km', 'Distance'], ['sec', 'Time'], ['pace', 'Pace']]; }
  function seriesOf(x, e, k) {
    return sessionsOf(e).slice().reverse().map(function (o) {
      var work = o.it.sets.filter(function (s) { return s.t !== 'w' && s.done !== false; }), v = 0;
      work.forEach(function (s) {
        var c = k === 'rm' ? e1rm(s.kg, s.reps) : k === 'kg' ? (s.reps > 0 ? s.kg || 0 : 0) : k === 'vol' ? (s.kg || 0) * (s.reps || 0) : k === 'reps' ? s.reps || 0 : k === 'sec' ? s.sec || 0 : k === 'km' ? s.km || 0 : 0;
        if (k === 'sess' || k === 'total') v += k === 'sess' ? (s.kg || 0) * (s.reps || 0) : s.reps || 0; else if (k === 'pace') { if (s.km > 0 && s.sec > 0) { var p = s.sec / s.km; v = v ? Math.min(v, p) : p; } } else v = Math.max(v, c);
      });
      return { t: o.w.start, v: v };
    }).filter(function (p) { return p.v > 0; });
  }
  function shownV(k, v) { return k === 'rm' || k === 'kg' ? wshow(v) : k === 'vol' || k === 'sess' ? comma(S.set.unit === 'lb' ? v * LB : v) : k === 'sec' ? tfmt(v) : k === 'km' ? dshow(v) : k === 'pace' ? tfmt(S.set.dist === 'mi' ? v * MI : v) : String(Math.round(v)); }
  function unitOf(k) { return k === 'rm' || k === 'kg' || k === 'vol' || k === 'sess' ? wu() : k === 'km' ? du() : k === 'pace' ? 'per ' + du() : k === 'reps' || k === 'total' ? 'reps' : ''; }
  function renderExercise() {
    var e = EXP.e, x = exOf(e), r = recsOf(e), ss = sessionsOf(e), body = $('#ex-body'), heat = {};
    $('#ex-name').textContent = x.name; $('#ex-navt').textContent = x.name;
    $('#ex-sub').textContent = (EQ[x.eq] || EQ.o)[0] + ' · ' + musclesText(x) + (r.n ? ' · ' + plural(r.n, 'workout') : '');
    var more = $('#ex-more'); more.hidden = !x.mine; more.innerHTML = icon('more');
    more.onclick = function () { menu(x.name, [{ i: 'edit', t: 'Edit exercise', on: function () { newExercise('', function () { renderExercise(); renderExs(); }, x); }, later: true }, { i: 'delete', t: 'Delete exercise', danger: true, sub: r.n ? 'It stays in the workouts you\\'ve done' : '', on: function () { delete S.custom[e]; save(); renderExs(); UI.pop(); UI.toast(x.name + ' deleted', { undo: function () { S.custom[e] = x; save(); renderExs(); } }); } }]); };
    x.p.forEach(function (m) { heat[m] = 1; }); x.s.forEach(function (m) { heat[m] = .4; });
    if (EXP.tab === 'sum') {
      var last = ss[0], best = x.k === 'w' && r.rm ? wshow(r.rm) : x.k === 'r' && r.reps ? String(r.reps) : x.k === 't' && r.sec ? tfmt(r.sec) : x.k === 'd' && r.km ? dshow(r.km) : '–';
      var bl = x.k === 'w' ? 'Best 1RM' : x.k === 'r' ? 'Most reps' : x.k === 't' ? 'Longest' : 'Longest';
      body.innerHTML = mapsFor(heat) + legend(x) +
        '<div class="wo-figs" style="--n:3">' + fig('Done', r.n, r.n === 1 ? 'time' : 'times') + fig(bl, best, best !== '–' ? (x.k === 'w' ? wu() : x.k === 'd' ? du() : x.k === 'r' ? 'reps' : '') : '') + fig('Last time', last ? ago(last.w.start).replace(' ago', '') : '–') + '</div>' +
        (ss.length > 1 && x.k === 'w' ? chartCard(x, e, 'rm') : '') +
        (HOW[e] ? '<div class="wo-h"><h2>How to do it</h2></div><ol class="wo-how">' + HOW[e].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' : '') +
        (last ? '<div class="wo-h"><h2>Last time</h2><span>' + esc(nice(last.w.start, { weekday: 'short', day: 'numeric', month: 'short' })) + '</span></div>' + sessCard(x, last) : '<div class="wo-empty"><h3>Not done yet</h3><p>Add it to a workout and your sets, charts and records show up here.</p></div>');
      wireChart();
    } else if (EXP.tab === 'hist') {
      body.innerHTML = ss.length ? '<div style="height:16px"></div>' + ss.map(function (o) { return sessCard(x, o); }).join('') : '<div class="wo-empty"><h3>No history yet</h3><p>Every time you do this exercise, its sets are kept here.</p></div>';
    } else if (EXP.tab === 'chart') {
      var ms = metrics(x); if (!EXP.metric || !ms.some(function (m) { return m[0] === EXP.metric; })) EXP.metric = ms[0][0];
      body.innerHTML = '<div class="wo-chiprow" style="padding-top:16px">' + ms.map(function (m) { return '<button class="ui-chip' + (m[0] === EXP.metric ? ' on' : '') + '" type="button" data-metric="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' + chartCard(x, e, EXP.metric, true);
      $$('#ex-body [data-metric]').forEach(function (b) { b.onclick = function () { EXP.metric = b.getAttribute('data-metric'); renderExercise(); }; });
      wireChart();
    } else {
      var recs = x.k === 'w' ? ['kg', 'rm', 'vol', 'sess'] : x.k === 'r' ? ['reps'] : x.k === 't' ? ['sec'] : ['km', 'sec'];
      var rep = '';
      if (x.k === 'w' && r.n) {
        rep = '<div class="wo-h"><h2>Rep records</h2><span>Heaviest you\\'ve lifted</span></div><div class="wo-reps"><div class="hd"><span>Reps</span><span>Weight</span><span>When</span></div>';
        // one row for each set that holds records, covering every rep count it holds
        var runs = [];
        for (var n = 1; n <= 12; n++) { var q = r.rep[n]; if (!q) continue; var lastRun = runs[runs.length - 1]; if (lastRun && lastRun.q.kg === q.kg && lastRun.q.reps === q.reps && lastRun.q.at === q.at) lastRun.to = n; else runs.push({ from: n, to: n, q: q }); }
        runs.forEach(function (u) { rep += '<div><span>' + (u.from === u.to ? plural(u.from, 'rep') : u.from + '–' + u.to + ' reps') + '</span><span>' + wshow(u.q.kg) + ' ' + wu() + ' <span style="color:var(--ink3);font-size:14px">× ' + u.q.reps + '</span></span><span>' + esc(nice(u.q.at, { day: 'numeric', month: 'short' })) + '</span></div>'; });
        rep += '</div>';
      }
      body.innerHTML = r.n ? '<div class="wo-recs">' + recs.map(function (k) { return recTile(x, k, r[k], r.at[k]); }).join('') + '</div>' + rep : '<div class="wo-empty"><h3>No records yet</h3><p>Your heaviest weight, best one-rep max and more, worked out from what you log.</p></div>';
    }
  }
  function chartCard(x, e, k, big) {
    var pts = seriesOf(x, e, k);
    if (pts.length < 2) return '<div class="wo-card wo-chartcard"><p class="wo-pnote" style="margin:0">Log this exercise twice and the line starts.</p></div>';
    var lastV = pts[pts.length - 1].v, first = pts.filter(function (p) { return p.t >= Date.now() - 30 * DAY; })[0] || pts[0], d = lastV - first.v;
    var better = k === 'pace' ? d < 0 : d > 0;
    var title = (metrics(x).filter(function (m) { return m[0] === k; })[0] || ['', ''])[1];
    return '<div class="wo-card wo-chartcard"><div class="big"><b>' + esc(shownV(k, lastV)) + '</b><span>' + esc(unitOf(k)) + '</span>' + (Math.abs(d) > 0.01 && first !== pts[pts.length - 1] ? '<span class="' + (better ? 'up' : '') + '">' + (better ? '↑ ' : '↓ ') + esc(shownV(k, Math.abs(d)) + (unitOf(k) && k !== 'pace' && k !== 'reps' && k !== 'total' ? ' ' + unitOf(k) : '')) + ' since ' + esc(nice(first.t, { day: 'numeric', month: 'short' })) + '</span>' : '') + '</div><div data-chart="' + esc(k) + '" data-e="' + esc(e) + '"></div>' + (big ? '' : '<p class="wo-pnote" style="text-align:left;margin:6px 2px 0">' + esc(title) + ', each workout</p>') + '</div>';
  }
  function wireChart() {
    $$('#ex-body [data-chart]').forEach(function (el) {
      var k = el.getAttribute('data-chart'), e = el.getAttribute('data-e'), x = exOf(e), pts = seriesOf(x, e, k);
      if (pts.length < 2) return;
      var conv = function (v) { return k === 'rm' || k === 'kg' || k === 'vol' || k === 'sess' ? (S.set.unit === 'lb' ? v * LB : v) : k === 'km' ? (S.set.dist === 'mi' ? v / MI : v) : k === 'pace' ? (S.set.dist === 'mi' ? v * MI / 60 : v / 60) : k === 'sec' ? v / 60 : v; };
      UI.line(el, { points: pts.map(function (p) { return { t: p.t, v: conv(p.v) }; }), fmt: function (v) { return k === 'sec' || k === 'pace' ? tfmt(v * 60) : k === 'vol' || k === 'sess' ? comma(v) : trim(v, 1); }, height: 170 });
    });
  }

  /* ---------- Progress ---------- */
  var PV = { m: 'n', days: 7 };
  function renderProg() {
    var all = S.log, now = Date.now(), mon = new Date(); mon.setDate(1); mon.setHours(0, 0, 0, 0);
    var thisMonth = all.filter(function (w) { return w.start >= mon.getTime(); }).length;
    $('#p-figs').hidden = !all.length; // no row of zeros before the first workout
    $('#p-figs').innerHTML = fig('Workouts', all.length) + fig('This month', thisMonth) + fig('Weeks at goal', goalWeeks());
    // twelve weeks
    var items = [], wk0 = monday(now), tot = 0, cnt = 0;
    for (var i = 11; i >= 0; i--) {
      var wk = monday(wk0 - i * 7 * DAY + 3600e3), list = weekOf(wk), v = 0;
      list.forEach(function (w) { v += PV.m === 'n' ? 1 : PV.m === 'time' ? (w.end - w.start) / 60000 : PV.m === 'vol' ? (S.set.unit === 'lb' ? volOf(w) * LB : volOf(w)) : doneSets(w); });
      if (i > 0 || list.length) { tot += v; cnt++; }
      items.push({ label: new Date(wk).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), v: Math.round(v), cls: i === 0 ? 'now' : '' });
    }
    var avg = cnt ? tot / cnt : 0;
    $('#p-avg').textContent = all.length ? 'Average ' + (PV.m === 'n' ? trim(avg, 1) : PV.m === 'time' ? dur(avg * 60000) : PV.m === 'vol' ? comma(avg) + ' ' + wu() : Math.round(avg) + ' sets') : '';
    UI.bars($('#p-bars'), { items: items, every: 3, goal: PV.m === 'n' ? S.set.goal : null, goalLabel: PV.m === 'n' ? 'Goal' : '', fmt: function (v) { return PV.m === 'time' ? dur(v * 60000) : PV.m === 'vol' ? (v >= 1000 ? trim(v / 1000, 1) + 'k' : String(v)) : String(v); }, height: 150 });
    // muscles: a main muscle counts a set, a helping one half
    var since = now - PV.days * DAY, sets = {};
    all.forEach(function (w) { if (w.start < since) return; w.ex.forEach(function (it) { var x = exOf(it.e), n = it.sets.filter(function (s) { return s.t !== 'w' && s.done !== false; }).length; x.p.forEach(function (m) { sets[m] = (sets[m] || 0) + n; }); x.s.forEach(function (m) { sets[m] = (sets[m] || 0) + n / 2; }); }); });
    var top = Math.max.apply(null, [1].concat(Object.keys(sets).map(function (k) { return sets[k]; }))), heat = {};
    Object.keys(sets).forEach(function (k) { heat[k] = sets[k] / top; });
    $('#p-maps').innerHTML = '<figure>' + bodySvg('front', heat, 'Muscles worked, front') + '<figcaption>Front</figcaption></figure><figure>' + bodySvg('back', heat, 'Muscles worked, back') + '<figcaption>Back</figcaption></figure>';
    var ranked = Object.keys(sets).sort(function (a, b) { return sets[b] - sets[a]; }).slice(0, 6);
    $('#p-mlist').innerHTML = ranked.length ? ranked.map(function (k) { return '<div class="wo-mrow"><span>' + esc(MUSCLES[k] || k) + '</span><i><span style="width:' + Math.round(sets[k] / top * 100) + '%"></span></i><em>' + trim(sets[k], 1) + ' sets</em></div>'; }).join('') : '<p class="wo-pnote" style="margin:0">Nothing in the last ' + PV.days + ' days yet. The map lights up as you train.</p>';
    // main lifts: the weight exercises done most
    var counts = {};
    all.forEach(function (w) { w.ex.forEach(function (it) { if (exOf(it.e).k === 'w') counts[it.e] = (counts[it.e] || 0) + 1; }); });
    var lifts = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 3);
    $('#p-lifts').innerHTML = lifts.length ? lifts.map(function (e) {
      var x = exOf(e), pts = seriesOf(x, e, 'rm').slice(-10), last = pts[pts.length - 1], old = pts.filter(function (p) { return p.t >= now - 30 * DAY; })[0] || pts[0], d = last && old ? last.v - old.v : 0;
      return '<button type="button" class="wo-card wo-lift" data-lift="' + esc(e) + '"><span><b>' + esc(x.name) + '</b><small>' + (last ? wshow(last.v) + ' ' + wu() : '–') + (d > 0.05 ? ' · <span class="up">+' + wshow(d) + ' ' + wu() + '</span> in 30 days' : '') + '</small></span>' + spark(pts) + '</button>';
    }).join('') : '<p class="wo-pnote" style="margin:0 var(--side)">Your most-done lifts show here, with how much stronger you\\'re getting.</p>';
    $$('#p-lifts [data-lift]').forEach(function (b) { b.onclick = function () { openExercise(b.getAttribute('data-lift')); }; });
    renderBadges();
    renderWeight();
  }
  function spark(pts) {
    if (pts.length < 2) return '<svg viewBox="0 0 96 40" aria-hidden="true"></svg>';
    var lo = Math.min.apply(null, pts.map(function (p) { return p.v; })), hi = Math.max.apply(null, pts.map(function (p) { return p.v; })), sp = hi - lo || 1;
    var xy = pts.map(function (p, i) { return [(i / (pts.length - 1)) * 92 + 2, 36 - ((p.v - lo) / sp) * 30]; });
    var d = xy.map(function (q, i) { return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '), l = xy[xy.length - 1];
    return '<svg viewBox="0 0 96 40" aria-hidden="true"><path d="' + d + ' L94 40 L2 40 Z" style="fill:var(--accent)" opacity=".1"/><path d="' + d + '" fill="none" style="stroke:var(--accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="3.2" style="fill:var(--accent);stroke:var(--surface)" stroke-width="1.5"/></svg>';
  }
  $$('#p-seg button').forEach(function (b) { b.onclick = function () { PV.m = b.getAttribute('data-v'); $$('#p-seg button').forEach(function (c) { c.classList.toggle('on', c === b); }); renderProg(); }; });
  $$('#m-seg button').forEach(function (b) { b.onclick = function () { PV.days = +b.getAttribute('data-v'); $$('#m-seg button').forEach(function (c) { c.classList.toggle('on', c === b); }); renderProg(); }; });

  /* ---------- body weight ---------- */
  function renderWeight() {
    var L = S.body.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }), el = $('#p-weight');
    if (!L.length) { el.innerHTML = '<div class="wo-card wo-chartcard"><p class="wo-pnote" style="margin:0">Weigh in now and then to see the line. Morning, before breakfast, is steadiest.</p></div>'; return; }
    var last = L[L.length - 1], first = L.filter(function (p) { return parse(p.d) >= Date.now() - 30 * DAY; })[0] || L[0], d = last.kg - first.kg;
    el.innerHTML = '<div class="wo-card wo-chartcard" style="margin-top:0"><div class="big"><b>' + wshow(last.kg) + '</b><span>' + wu() + '</span>' + (L.length > 1 && Math.abs(d) >= 0.05 && first !== last ? '<span>' + (d > 0 ? '+' : '−') + wshow(Math.abs(d)) + ' ' + wu() + ' since ' + esc(nice(parse(first.d).getTime(), { day: 'numeric', month: 'short' })) + '</span>' : '') + '</div><div id="p-wline"></div></div>' +
      '<div class="wo-wlist">' + L.slice().reverse().slice(0, 5).map(function (p) { return '<div class="ui-swipe" data-bw="' + p.d + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row wo-wrow" style="background:var(--bg)"><span>' + esc(nice(parse(p.d).getTime(), { weekday: 'short', day: 'numeric', month: 'short' })) + '</span><span>' + wshow(p.kg) + ' ' + wu() + '</span></div></div>'; }).join('') + '</div>';
    if (L.length > 1) UI.line($('#p-wline'), { points: L.map(function (p) { return { t: parse(p.d).getTime(), v: S.set.unit === 'lb' ? p.kg * LB : p.kg }; }), fmt: function (v) { return trim(v, 1); }, height: 150 });
    $$('#p-weight [data-bw]').forEach(function (w) { UI.swipeRow(w, function () { var d0 = w.getAttribute('data-bw'), at = -1; S.body.forEach(function (p, i) { if (p.d === d0) at = i; }); if (at < 0) return; var gone = S.body.splice(at, 1)[0]; save(); renderWeight(); UI.toast('Weight deleted', { undo: function () { S.body.push(gone); save(); renderWeight(); } }); }); });
  }
  $('#log-weight').onclick = function () {
    var last = S.body.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).pop(), day = today();
    var draw = function () {
      $('#bw-body').innerHTML = '<div class="ui-bigfield"><input enterkeyhint="done" id="bw-in" inputmode="decimal" placeholder="' + (last ? esc(wshow(last.kg)) : '0') + '" aria-label="Your weight"><span>' + wu() + '</span></div><div class="ui-chips" style="justify-content:center;margin-top:6px">' +
        [[today(), 'Today'], [ymd(new Date(Date.now() - DAY)), 'Yesterday']].map(function (o) { return '<button class="ui-chip' + (day === o[0] ? ' on' : '') + '" type="button" data-bwd="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div><p class="wo-pnote">' + (last ? 'Last time: ' + wshow(last.kg) + ' ' + wu() + ', ' + esc(nice(parse(last.d).getTime(), { day: 'numeric', month: 'short' })) : 'Saved only on this phone.') + '</p>';
      $$('#bw-body [data-bwd]').forEach(function (b) { b.onclick = function () { day = b.getAttribute('data-bwd'); var v = $('#bw-in').value; draw(); $('#bw-in').value = v; }; });
    };
    draw();
    $('#bw-save').onclick = function () {
      var kg = wfrom($('#bw-in').value);
      if (!(kg > 20 && kg < 400)) { var i = $('#bw-in'); UI.need(i); return; }
      S.body = S.body.filter(function (p) { return p.d !== day; }); S.body.push({ d: day, kg: Math.round(kg * 100) / 100 }); save();
      UI.close('sh-weight'); renderWeight(); UI.toast('Weight saved');
    };
    UI.sheet('sh-weight');
    setTimeout(function () { var i = $('#bw-in'); if (i) i.focus(); }, 380);
  };

  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "Where the facts and sums here come from. The rest is counted from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }

  /* ---------- Settings ---------- */
  function renderSet() {
    var seg = function (id, opts, cur) { return '<div class="ui-seg" id="' + id + '" style="width:150px">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '"' + (o[0] === cur ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'; };
    $('#s-units').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Weight</span></span>' + seg('s-w', [['kg', 'kg'], ['lb', 'lb']], S.set.unit) + '</div><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Distance</span></span>' + seg('s-d', [['km', 'km'], ['mi', 'miles']], S.set.dist) + '</div>';
    $('#s-wk').innerHTML = '<button class="ui-row" type="button" id="s-rest"><span class="ui-row-main"><span class="ui-row-title">Rest timer for new exercises</span></span><span class="ui-row-value">' + restLabel(S.set.rest) + '</span>' + icon('forward', 'ui-chev') + '</button>' +
      '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound when rest ends</span></span><button class="ui-switch" type="button" role="switch" id="s-sound" aria-label="Sound when rest ends"></button></div>' +
      '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Workouts a week</span><span class="ui-row-sub">Your goal, and the plates on the bar</span></span><span class="ui-stepper"><button type="button" id="g-dn" aria-label="Fewer">' + icon('minus') + '</button><span id="g-v">' + S.set.goal + '</span><button type="button" id="g-up" aria-label="More">' + icon('add') + '</button></span></div>';
    var allPlates = S.set.unit === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25, 0.5];
    $('#s-bar').innerHTML = '<button class="ui-row" type="button" id="s-barw"><span class="ui-row-main"><span class="ui-row-title">Bar weight</span></span><span class="ui-row-value">' + trim(S.set.bar) + ' ' + wu() + '</span>' + icon('forward', 'ui-chev') + '</button>' +
      '<div class="ui-row" style="display:block;padding-top:12px;padding-bottom:14px"><span class="ui-row-title">Plates you have</span><div class="ui-chips" style="margin-top:10px">' + allPlates.map(function (p) { return '<button class="ui-chip' + (S.set.plates.indexOf(p) >= 0 ? ' on' : '') + '" type="button" data-plate="' + p + '">' + p + '</button>'; }).join('') + '</div></div>';
    $('#s-body').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Measurements in</span></span>' + seg('s-l', [['cm', 'cm'], ['in', 'inches']], S.set.len) + '</div><button class="ui-row" type="button" id="s-mopen"><span class="ui-row-main"><span class="ui-row-title">Body measurements</span><span class="ui-row-sub">' + (S.meas.length ? plural(S.meas.length, 'day') + ' measured' : 'Waist, chest, arms, body fat and more') + '</span></span>' + icon('forward', 'ui-chev') + '</button>';
    $$('#s-l button').forEach(function (b) { b.onclick = function () { S.set.len = b.getAttribute('data-v'); save(); renderSet(); }; });
    $('#s-mopen').onclick = openMeas;
    $('#s-data').innerHTML = '<button class="ui-row" type="button" id="s-csv"><span class="ui-row-main"><span class="ui-row-title">Copy your log</span><span class="ui-row-sub">Every set, ready for a spreadsheet</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the facts here come from</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row danger" type="button" id="s-wipe"><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>'; $('#s-src').onclick = openSources;
    UI.sw($('#s-sound'), !!S.set.sound);
    $$('#s-w button').forEach(function (b) { b.onclick = function () { var u = b.getAttribute('data-v'); if (u === S.set.unit) return; var wasDefault = S.set.unit === 'kg' ? S.set.bar === 20 : S.set.bar === 45; S.set.unit = u; S.set.plates = u === 'lb' ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]; if (wasDefault) S.set.bar = u === 'lb' ? 45 : 20; else S.set.bar = Math.round(u === 'lb' ? S.set.bar * LB : S.set.bar / LB); save(); renderSet(); renderAll(); }; });
    $$('#s-d button').forEach(function (b) { b.onclick = function () { S.set.dist = b.getAttribute('data-v'); save(); renderSet(); renderAll(); }; });
    $('#s-rest').onclick = function () { restMenu(S.set.rest, function (v) { S.set.rest = v; save(); renderSet(); }); };
    $('#s-sound').onclick = function () { S.set.sound = !S.set.sound; UI.sw(this, S.set.sound); save(); if (S.set.sound) { unlockSound(); ding(); } };
    $('#g-dn').onclick = function () { S.set.goal = Math.max(1, S.set.goal - 1); $('#g-v').textContent = S.set.goal; save(); renderHome(); };
    $('#g-up').onclick = function () { S.set.goal = Math.min(7, S.set.goal + 1); $('#g-v').textContent = S.set.goal; save(); renderHome(); };
    $('#s-barw').onclick = function () { menu('Bar weight', (S.set.unit === 'lb' ? [45, 35, 25, 15] : [20, 15, 10, 7]).map(function (v) { return { i: 'barbell', t: v + ' ' + wu(), sub: v === 20 || v === 45 ? 'A standard Olympic bar' : v === 15 || v === 35 ? 'A women\\'s Olympic bar' : 'A training or EZ bar', check: +S.set.bar === v, on: function () { S.set.bar = v; save(); renderSet(); } }; })); };
    $$('#s-bar [data-plate]').forEach(function (b) { b.onclick = function () { var p = +b.getAttribute('data-plate'), k = S.set.plates.indexOf(p); if (k >= 0) S.set.plates.splice(k, 1); else S.set.plates.push(p); S.set.plates.sort(function (a, c) { return c - a; }); b.classList.toggle('on', k < 0); save(); }; });
    $('#s-csv').onclick = function () {
      var rows = [['Date', 'Workout', 'Exercise', 'Set', 'Type', 'Weight (' + wu() + ')', 'Reps', 'Time (s)', 'Distance (' + du() + ')', 'Note'].join(',')];
      var q = function (v) { v = v == null ? '' : String(v); return /[",\\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      sorted().slice().reverse().forEach(function (w) { w.ex.forEach(function (it) { var x = exOf(it.e); it.sets.forEach(function (s, j) { rows.push([new Date(w.start).toISOString().slice(0, 16).replace('T', ' '), q(w.name), q(x.name), j + 1, ({ w: 'Warm-up', n: 'Normal', f: 'Failure', d: 'Drop' })[s.t || 'n'], s.kg != null ? wshow(s.kg) : '', s.reps != null ? s.reps : '', s.sec != null ? s.sec : '', s.km != null ? dshow(s.km) : '', q(it.note)].join(',')); }); }); });
      $('#csv-text').value = rows.join('\\n'); UI.sheet('sh-csv');
    };
    $('#s-wipe').onclick = function () {
      ask({ t: 'Delete everything?', p: 'Every workout, routine, exercise you made, weigh-in and measurement. You can undo it straight after.', ok: 'Delete everything', danger: true, onOk: function () {
        var keep = clone(S); S.log = []; S.routines = []; S.custom = {}; S.body = []; S.meas = []; S.won = {}; S.active = null; save(); timesCache = null; renderAll();
        UI.toast('Everything deleted', { undo: function () { Object.keys(keep).forEach(function (k) { S[k] = keep[k]; }); save(); timesCache = null; renderAll(); }, ms: 6000 });
      } });
    };
  }
  $('#csv-copy').onclick = async function () { var t = $('#csv-text'), ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { try { t.focus(); t.select(); ok = document.execCommand('copy'); } catch (x) { ok = false; } } UI.toast(ok ? 'Copied. Paste it into a spreadsheet.' : 'Select the text and copy it'); };

  /* ---------- workouts brought in (a list from another app, or a spreadsheet) ---------- */
  // a day and maybe a time, read as local time; a day with no time is taken as midday
  function stamp(when, time) {
    var s = String(when == null ? '' : when).trim(), m = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})(?:[T ](\\d{1,2}):(\\d{2}))?/);
    var tm = String(time == null ? '' : time).match(/(\\d{1,2}):(\\d{2})\\s*([ap]\\.?m)?/i);
    if (m) {
      var h = 12, mi = 0;
      if (m[4] != null) { h = +m[4]; mi = +m[5]; }
      else if (tm) { h = tm[3] ? +tm[1] % 12 + (/p/i.test(tm[3]) ? 12 : 0) : +tm[1]; mi = +tm[2]; }
      return new Date(+m[1], +m[2] - 1, +m[3], h, mi).getTime();
    }
    var t = Date.parse(s); return isFinite(t) ? t : NaN;
  }
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], made = {}, n = 0;
    var byName = {}; allEx().forEach(function (x) { byName[x.name.toLowerCase().replace(/[^a-z0-9]/g, '')] = x.id; });
    lists.forEach(function (list) {
      (list.rows || []).slice(0, 20000).forEach(function (r) {
        var keys = Object.keys(r), pick = function (re, not) { var k = keys.filter(function (x) { return re.test(x) && !(not && not.test(x)); })[0]; return k == null ? null : r[k]; };
        var name = pick(/exercise|movement|lift/i); if (!name) return;
        var t = stamp(pick(/date|start|day|when/i), pick(/^time$|clock/i)); if (!isFinite(t)) return;
        var wname = String(pick(/workout|title|session|routine/i, /note|exercise/i) || timeName(t)).slice(0, 40);
        var kg = num(pick(/weight|kg|load/i)), lbs = keys.some(function (k) { return /lb/i.test(k); }); if (kg != null && lbs) kg = kg / LB;
        var reps = num(pick(/rep/i)), sec = num(pick(/second|duration/i, /workout/i)), km = num(pick(/distance|km/i)), type = String(pick(/set.?type/i) || '').toLowerCase();
        var key = String(name).toLowerCase().replace(/[^a-z0-9]/g, ''), e = byName[key] || byName[key.replace(/(barbell|dumbbell|machine|cable)$/, '')];
        if (!e) { e = 'my_' + uid(); S.custom[e] = { id: e, name: String(name).trim().slice(0, 40), eq: /dumbbell/i.test(name) ? 'db' : /machine/i.test(name) ? 'm' : /cable/i.test(name) ? 'c' : /barbell/i.test(name) ? 'bb' : 'o', k: kg != null && kg > 0 ? 'w' : km ? 'd' : sec && !reps ? 't' : reps ? (kg != null ? 'w' : 'r') : 'w', p: [], s: [], mine: 1 }; byName[key] = e; }
        var day = ymd(new Date(t)) + '|' + wname, w = made[day];
        if (!w) { w = made[day] = { id: uid(), name: wname, start: t, end: t + 3600e3, note: '', rid: null, ex: [] }; }
        w.start = Math.min(w.start, t);
        var it = w.ex.filter(function (z) { return z.e === e; })[0]; if (!it) { it = { e: e, note: '', rest: S.set.rest, sets: [] }; w.ex.push(it); }
        var s = { t: /warm/.test(type) ? 'w' : /fail/.test(type) ? 'f' : /drop/.test(type) ? 'd' : 'n' }; if (kg != null) s.kg = kg; if (reps != null) s.reps = Math.round(reps); if (sec != null) s.sec = Math.round(sec); if (km != null) s.km = km;
        it.sets.push(s); n++;
      });
    });
    var ws = Object.keys(made).map(function (k) { return made[k]; });
    if (!ws.length) return;
    ws.forEach(function (w) { S.log.push(w); });
    S.log.sort(function (a, b) { return a.start - b.start; }); S.log.forEach(markPRs); S.log.sort(function (a, b) { return b.start - a.start; });
    save(); setTimeout(function () { UI.toast(plural(ws.length, 'workout') + ' brought in'); }, 600);
  }

  /* ---------- example workouts, only for a preview ---------- */
  function demo() {
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var push = fromPlan(EXPLORE[1].items[0]), pull = fromPlan(EXPLORE[1].items[1]), legs = fromPlan(EXPLORE[1].items[2]);
    S.routines = [push, pull, legs];
    var base = { bench_bb: 62.5, incline_db: 22, ohp_db: 18, lateral: 9, pushdown: 25, deadlift: 100, pulldown: 50, row_cable: 50, face_pull: 20, curl_db: 12, squat: 80, rdl: 70, leg_press: 140, leg_curl: 40, calf: 60 };
    var step = { bench_bb: 2.5, incline_db: 2, ohp_db: 2, lateral: 1, pushdown: 2.5, deadlift: 5, pulldown: 2.5, row_cable: 2.5, face_pull: 2.5, curl_db: 1, squat: 2.5, rdl: 2.5, leg_press: 10, leg_curl: 2.5, calf: 5 };
    var plan = [[0, push], [2, pull], [4, legs]], mon = monday(Date.now()), now = Date.now();
    for (var wk = 8; wk >= 0; wk--) {
      plan.concat(wk % 3 === 1 ? [[5, push]] : []).forEach(function (p, pi) {
        var dayStart = mon - wk * 7 * DAY + p[0] * DAY, start = dayStart + (17.5 + rnd() * 2) * 3600e3;
        if (start > now - 2 * 3600e3) return;
        var r = p[1], w = { id: uid(), name: r.name, start: start, end: 0, note: '', rid: r.id, ex: [] }, t = start;
        r.ex.forEach(function (it) {
          var x = exOf(it.e), prog = Math.floor((8 - wk) / 2), kg = base[it.e] + step[it.e] * prog, sets = [];
          if (x.eq === 'bb' && it.e !== 'deadlift') sets.push({ t: 'w', kg: Math.round(kg * 0.5 / 2.5) * 2.5, reps: 8 });
          it.sets.forEach(function (s, j) { var reps = Math.max(3, (s.reps || 8) + (j === 0 ? 1 : 0) - (j === it.sets.length - 1 ? 1 : 0) + (rnd() < 0.25 ? 1 : 0)); sets.push({ t: 'n', kg: kg, reps: reps }); });
          w.ex.push({ e: it.e, note: '', rest: it.rest, sets: sets }); t += sets.length * 150e3;
        });
        w.end = t + 6 * 60e3;
        if (wk === 0 && pi === 0) w.note = 'Felt strong. Bench moved fast.';
        S.log.push(w);
      });
    }
    S.log.sort(function (a, b) { return a.start - b.start; }); S.log.forEach(markPRs); S.log.sort(function (a, b) { return b.start - a.start; });
    var kg = 79.4;
    for (var d = 60; d >= 0; d -= 3) { kg += (rnd() - 0.62) * 0.5; S.body.push({ d: ymd(new Date(Date.now() - d * DAY)), kg: Math.round(kg * 10) / 10 }); }
    [[56, 86.5, 101, 37.5, 17.8], [42, 85.8, 101.5, 37.8, 17.4], [28, 85.1, 102, 38.2, 17], [14, 84.6, 102.4, 38.5, 16.7], [1, 84, 103, 38.9, 16.3]].forEach(function (m) { S.meas.push({ d: ymd(new Date(Date.now() - m[0] * DAY)), waist: m[1], chest: m[2], arms: m[3], fat: m[4] }); });
  }


  /* ---------- how long ago each muscle was trained, from their own log ---------- */
  // A count of time and nothing more (22 December 2026). It said how "rested" each muscle was, from hours for every set that were our
  // own guess: nobody's log can say that. 1 is three days ago or longer, and never trained counts as that.
  var BIG = ['chest', 'lats', 'upper_back', 'shoulders', 'quads', 'hamstrings', 'glutes', 'biceps', 'triceps', 'abs', 'calves', 'lower_back', 'traps', 'forearms', 'obliques'];
  function recovery() {
    var now = Date.now(), out = {};
    BIG.forEach(function (m) { out[m] = 1; });
    S.log.forEach(function (w) {
      var age = (now - (w.end || w.start)) / 3600e3; if (age < 0 || age >= 72) return;
      w.ex.forEach(function (it) { var x = exOf(it.e); if (!it.sets.some(function (st) { return st.t !== 'w' && st.done !== false; })) return; x.p.concat(x.s).forEach(function (m) { if (m in out) out[m] = Math.min(out[m], age / 72); }); });
    });
    return out;
  }
  var restTint = function (r) { return r >= 1 ? 'var(--done)' : r >= 1 / 3 ? 'var(--warm)' : 'var(--fail)'; };
  function renderReady() {
    var sec = $('#build-sec'); sec.hidden = !UI.on('build'); if (sec.hidden) return;
    var rec = recovery(), last = sorted()[0], heat = {};
    BIG.forEach(function (m) { heat[m] = 1; });
    var fresh = BIG.filter(function (m) { return rec[m] >= 1; }), tired = BIG.filter(function (m) { return rec[m] < 1; }).sort(function (a, b) { return rec[a] - rec[b]; });
    var since = last ? Math.round((parse(today()) - parse(ymd(new Date(last.start)))) / DAY) : null;
    var head = since == null ? 'Nothing logged yet' : since === 0 ? 'You trained today' : since === 1 ? 'You trained yesterday' : since + ' days since your last workout';
    var names = tired.slice(0, 2).map(function (m) { return MUSCLES[m].toLowerCase(); });
    var line = !tired.length ? 'Nothing trained in the last 3 days. Pick anything, or let it build you a full-body workout.' : fresh.length + ' of ' + BIG.length + ' muscle groups not trained in the last 3 days. Most recent: ' + (tired.length > 2 ? names.join(', ') + ' and ' + (tired.length - 2) + ' more' : names.join(' and ')) + '.';
    $('#ready-sub').textContent = 'From your log';
    var tint = function (m) { return restTint(rec[m]); };
    $('#ready').innerHTML = '<div class="maps">' + bodySvg('front', heat, 'Front: how long ago each muscle was trained', tint) + bodySvg('back', heat, 'Back: how long ago each muscle was trained', tint) + '</div><div style="min-width:0"><h3>' + esc(head) + '</h3><p>' + esc(line) + '</p><div class="wo-rleg"><span><i style="background:var(--done)"></i>3 days or more</span><span><i style="background:var(--warm)"></i>1 to 3 days</span><span><i style="background:var(--fail)"></i>Last day</span></div><button class="ui-btn" type="button" id="build-go">' + icon('bolt', 'sm') + ' Build a workout</button></div>';
    $('#build-go').onclick = openBuild;
  }

  /* ---------- build me a workout: from the muscles trained longest ago, the time and the kit they have ---------- */
  var FOCUS = [['fresh', 'Least recent'], ['push', 'Push'], ['pull', 'Pull'], ['legs', 'Legs'], ['upper', 'Upper body'], ['full', 'Full body']];
  var FOCUS_M = { push: ['chest', 'shoulders', 'triceps'], pull: ['lats', 'upper_back', 'biceps'], legs: ['quads', 'hamstrings', 'glutes', 'calves'], upper: ['chest', 'lats', 'shoulders', 'upper_back', 'biceps', 'triceps'], full: ['quads', 'chest', 'lats', 'hamstrings', 'shoulders', 'abs'] };
  var EQS = [['bb', 'Barbell'], ['db', 'Dumbbells'], ['m', 'Machines'], ['c', 'Cables'], ['kb', 'Kettlebell'], ['bw', 'Body weight']];
  var BD = { focus: 'fresh', mins: 45, list: [] };
  function bdTargets() {
    if (BD.focus !== 'fresh') return FOCUS_M[BD.focus];
    var rec = recovery(), order = ['chest', 'lats', 'quads', 'shoulders', 'hamstrings', 'upper_back', 'glutes', 'biceps', 'triceps', 'abs', 'calves'];
    var ok = order.filter(function (m) { return rec[m] >= 1; });
    return ok.length >= 3 ? ok : order.slice().sort(function (a, b) { return rec[b] - rec[a]; }).slice(0, 5);
  }
  function bdCands(m, used) {
    return allEx().filter(function (x) { return x.p.indexOf(m) >= 0 && (x.k === 'w' || x.k === 'r') && S.set.eq.indexOf(x.eq) >= 0 && used.indexOf(x.id) < 0; })
      .sort(function (a, b) { return (timesDone(b.id) - timesDone(a.id)) || ((b.p.length + b.s.length) - (a.p.length + a.s.length)) || (a.name < b.name ? -1 : 1); });
  }
  function bdBuild() {
    var n = { 30: 4, 45: 5, 60: 6, 75: 7 }[BD.mins] || 5, ms = bdTargets(), used = [], out = [];
    for (var i = 0; out.length < n && i < n * 4; i++) { var m = ms[i % ms.length], c = bdCands(m, used)[0]; if (c) { used.push(c.id); out.push({ e: c.id, m: m }); } }
    // the big lifts first, then the smaller ones, the core last
    var rank = function (x) { return (x.p.indexOf('abs') >= 0 || x.p.indexOf('obliques') >= 0 ? -100 : 0) + (x.k === 'w' ? 10 : 0) + x.p.length * 2 + x.s.length; };
    out.sort(function (a, b) { return rank(exOf(b.e)) - rank(exOf(a.e)); });
    BD.list = out;
  }
  function planSets(e) {
    var x = exOf(e), last = sessionsOf(e)[0], work = last ? last.it.sets.filter(function (st) { return st.t !== 'w'; }) : [];
    if (work.length) return work.slice(0, 4).map(function (st) { return { t: 'n', kg: st.kg != null ? st.kg : null, reps: st.reps != null ? st.reps : null, sec: st.sec != null ? st.sec : null, km: null }; });
    var n = x.k === 'w' && x.p.length + x.s.length >= 3 ? 4 : 3;
    return Array.apply(null, Array(n)).map(function () { return { t: 'n', kg: null, reps: x.k === 'r' ? 12 : 10, sec: null, km: null }; });
  }
  function planLine(it) {
    var ss = planSets(it.e), had = !!sessionsOf(it.e)[0], top = ss[0] || {};
    return (MUSCLES[it.m] || '') + ' · ' + ss.length + ' sets of ' + (top.reps || 10) + (top.kg != null ? ', ' + wshow(top.kg) + ' ' + wu() + ' last time' : had ? ', as last time' : '');
  }
  function openBuild() { bdBuild(); paintBuild(); UI.sheet('sh-build'); }
  function paintBuild() {
    var chip = function (attr, v, t, on) { return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" ' + attr + '="' + v + '" aria-pressed="' + on + '">' + t + '</button>'; };
    var h = '<div class="wo-h" style="padding-top:8px"><h2>Focus</h2></div><div class="ui-chips wo-bdchips" id="bd-f">' + FOCUS.map(function (f) { return chip('data-bf', f[0], f[1], BD.focus === f[0]); }).join('') + '</div>' +
      '<div class="wo-h"><h2>Time</h2></div><div class="ui-seg wo-bdseg" id="bd-m">' + [30, 45, 60, 75].map(function (m) { return '<button type="button" data-bm="' + m + '"' + (BD.mins === m ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + m + ' min</button>'; }).join('') + '</div>' +
      '<div class="wo-h"><h2>What you have</h2></div><div class="ui-chips wo-bdchips" id="bd-q">' + EQS.map(function (q) { var on = S.set.eq.indexOf(q[0]) >= 0; return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" data-bq="' + q[0] + '" aria-pressed="' + on + '">' + q[1] + '</button>'; }).join('') + '</div>';
    if (BD.list.length) {
      h += '<div class="wo-h"><h2>' + plural(BD.list.length, 'exercise') + '</h2><span>About ' + BD.mins + ' min</span></div><div class="wo-card wo-bdlist">' + BD.list.map(function (it, i) { var x = exOf(it.e); return '<div class="wo-bdrow"><span class="ic">' + eqIcon(x) + '</span><span class="m"><b>' + esc(x.name) + '</b><small>' + esc(planLine(it)) + '</small></span><button class="wo-iconbtn" type="button" data-bswap="' + i + '" aria-label="Swap ' + esc(x.name) + ' for another">' + icon('swap') + '</button></div>'; }).join('') + '</div>' +
        '<p class="wo-pnote">Weights and reps are where you left off. Change anything as you go.</p><div class="wo-sactions"><button class="ui-btn block" type="button" id="bd-start">Start this workout</button><button class="ui-btn gray block" type="button" id="bd-save">Save as a routine</button></div>';
    } else h += '<div class="wo-empty" style="padding-top:24px"><h3>Nothing to build with</h3><p>Pick the kit you have, like dumbbells or body weight, and it builds a workout from it.</p></div>';
    h += '<div style="height:16px"></div>';
    $('#bd-body').innerHTML = h;
    $$('#bd-f [data-bf]').forEach(function (b) { b.onclick = function () { BD.focus = b.getAttribute('data-bf'); bdBuild(); paintBuild(); }; });
    $$('#bd-m [data-bm]').forEach(function (b) { b.onclick = function () { BD.mins = +b.getAttribute('data-bm'); bdBuild(); paintBuild(); }; });
    $$('#bd-q [data-bq]').forEach(function (b) { b.onclick = function () { var q = b.getAttribute('data-bq'), k = S.set.eq.indexOf(q); if (k >= 0) S.set.eq.splice(k, 1); else S.set.eq.push(q); save(); bdBuild(); paintBuild(); }; });
    $$('#bd-body [data-bswap]').forEach(function (b) { b.onclick = function () {
      var i = +b.getAttribute('data-bswap'), it = BD.list[i], used = BD.list.map(function (o) { return o.e; }), c = bdCands(it.m, used)[0];
      if (!c) { var y = allEx().filter(function (x) { return x.p.indexOf(it.m) >= 0 && (x.k === 'w' || x.k === 'r') && S.set.eq.indexOf(x.eq) >= 0 && x.id !== it.e; }); c = y[0]; }
      if (!c) { UI.toast('No other ' + (MUSCLES[it.m] || '').toLowerCase() + ' exercise with your kit'); return; }
      BD.list[i] = { e: c.id, m: it.m }; paintBuild();
    }; });
    var name = BD.focus === 'fresh' ? 'Today\\'s workout' : FOCUS.filter(function (f) { return f[0] === BD.focus; })[0][1];
    var plan = function () { return { id: uid(), name: name, ex: BD.list.map(function (it) { return { e: it.e, rest: S.set.rest, sets: planSets(it.e) }; }) }; };
    var st = $('#bd-start'); if (st) st.onclick = function () { var r = plan(); UI.close('sh-build'); setTimeout(function () { startWorkout({ routine: r, plan: true }); }, 280); };
    var sv = $('#bd-save'); if (sv) sv.onclick = function () { var r = plan(), base = r.name, k = 2; while (S.routines.some(function (x) { return x.name === r.name; })) r.name = base + ' ' + k++; S.routines.push(r); save(); UI.close('sh-build'); renderHome(); UI.toast(r.name + ' is in your routines'); };
  }

  /* ---------- badges: the plate club and milestones ---------- */
  function badgeList() {
    var lb = S.set.unit === 'lb', plates = lb ? [135, 225, 315, 405, 495] : [60, 100, 140, 180, 220], out = [];
    var best = function (e) { var b = 0; S.log.forEach(function (w) { w.ex.forEach(function (it) { if (it.e !== e) return; it.sets.forEach(function (st) { if (st.t !== 'w' && st.done !== false && st.reps > 0 && st.kg > b) b = st.kg; }); }); }); return b; };
    [['bench_bb', 'Bench', [1, 2, 3]], ['squat', 'Squat', [2, 3, 4]], ['deadlift', 'Deadlift', [2, 3, 4, 5]]].forEach(function (L) {
      var b = best(L[0]);
      L[2].forEach(function (n) { var t = lb ? plates[n - 1] / LB : plates[n - 1]; out.push({ id: L[0] + n, kind: 'plate', n: n, title: L[1] + ', ' + plural(n, 'plate'), sub: plates[n - 1] + ' ' + wu(), got: b >= t - 0.05, prog: Math.min(1, b / t) }); });
    });
    var n = S.log.length;
    [1, 10, 25, 50, 100, 250].forEach(function (k) { out.push({ id: 'w' + k, kind: 'count', n: k, title: k === 1 ? 'First workout' : k + ' workouts', sub: k === 1 ? 'The hardest one' : 'Logged', got: n >= k, prog: Math.min(1, n / k) }); });
    var gw = goalWeeks();
    [4, 12, 26].forEach(function (k) { out.push({ id: 's' + k, kind: 'weeks', n: k, title: k + ' weeks at your goal', sub: 'Your weekly goal met', got: gw >= k, prog: Math.min(1, gw / k) }); });
    var vol = 0; S.log.forEach(function (w) { vol += volOf(w); });
    [10000, 100000, 1000000].forEach(function (k) { out.push({ id: 'v' + k, kind: 'vol', n: k / 1000, title: lb ? comma(k * LB) + ' lb lifted' : comma(k / 1000) + (k === 10000 ? ' tonnes' : ' tonnes') + ' lifted', sub: 'In all your workouts', got: vol >= k, prog: Math.min(1, vol / k) }); });
    return out;
  }
  function badgeArt(b) {
    var col = { plate: ['#d8383a', '#ffe1df'], count: ['#2e6ad1', '#dde8fb'], weeks: ['#e8860f', '#fdebd3'], vol: ['#7c5cff', '#e8e0ff'] }[b.kind], c = col[0], t = String(b.n);
    if (b.kind === 'plate') return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="' + col[1] + '"/><circle cx="32" cy="32" r="24" fill="' + c + '"/><circle cx="32" cy="32" r="18.5" fill="none" stroke="#fff" stroke-width="1.6" opacity=".35"/><circle cx="32" cy="32" r="6" fill="#fff" opacity=".9"/><circle cx="32" cy="32" r="3" fill="' + c + '"/><text x="32" y="22" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="9" font-weight="800" fill="#fff">' + t + '</text><text x="32" y="49" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="7" font-weight="700" fill="#fff" opacity=".85">' + (b.n === 1 ? 'PLATE' : 'PLATES') + '</text></svg>';
    if (b.kind === 'weeks') return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="' + col[1] + '"/><path d="M32 9l20 11.6v22.8L32 55 12 43.4V20.6z" fill="' + c + '"/><text x="32" y="35.5" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="16" font-weight="800" fill="#fff">' + t + '</text><text x="32" y="44" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="7" font-weight="700" fill="#fff" opacity=".9">WEEKS</text></svg>';
    if (b.kind === 'vol') return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="' + col[1] + '"/><path d="M20 26h24l5 22H15z" fill="' + c + '"/><path d="M26 26a6 6 0 0 1 12 0" fill="none" stroke="' + c + '" stroke-width="4"/><text x="32" y="43" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="' + (t.length > 3 ? 8 : 10) + '" font-weight="800" fill="#fff">' + (b.n >= 1000 ? '1000' : t) + 't</text></svg>';
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="' + col[1] + '"/><path d="M32 9l20 11.6v22.8L32 55 12 43.4V20.6z" fill="' + c + '"/><text x="32" y="' + (t.length > 2 ? 37 : 38.5) + '" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="' + (t.length > 2 ? 14 : 17) + '" font-weight="800" fill="#fff">' + t + '</text></svg>';
  }
  // a badge the new way of counting weeks hands over is simply there: it is not announced after the next workout as if just earned
  badgeList().forEach(function (b) { if (b.kind === 'weeks' && b.got && !S.won[b.id]) S.won[b.id] = Date.now(); });
  function newBadges() {
    var got = [], now = Date.now();
    badgeList().forEach(function (b) { if (b.got && !S.won[b.id]) { S.won[b.id] = now; got.push(b); } });
    if (got.length) save();
    return got.length > 2 ? got.slice(-2) : got;
  }
  function renderBadges() {
    var all = badgeList(), now = Date.now();
    all.forEach(function (b) { if (b.got && !S.won[b.id]) S.won[b.id] = now; });
    var won = all.filter(function (b) { return b.got; }).sort(function (a, b) { return S.won[b.id] - S.won[a.id]; }), next = all.filter(function (b) { return !b.got; }).sort(function (a, b) { return b.prog - a.prog; });
    $('#p-bn').textContent = won.length + ' of ' + all.length;
    $('#p-badges').innerHTML = won.concat(next).map(function (b) { return '<div class="wo-badge' + (b.got ? '' : ' locked') + '">' + badgeArt(b) + '<b>' + esc(b.title) + '</b><small>' + (b.got ? 'Earned ' + esc(nice(S.won[b.id], { day: 'numeric', month: 'short' })) : esc(b.sub)) + '</small>' + (b.got ? '' : '<div class="bar"><i style="width:' + Math.round(b.prog * 100) + '%"></i></div>') + '</div>'; }).join('');
  }

  /* ---------- the one-rep max calculator ---------- */
  var RM = { kg: null, reps: 5 };
  var PCTS = [[100, 1], [95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [65, 15], [60, 20]];
  function open1rm() {
    if (RM.kg == null) { var top = null; sorted().some(function (w) { return w.ex.some(function (it) { if (exOf(it.e).k !== 'w') return false; it.sets.forEach(function (st) { if (st.t !== 'w' && st.kg > 0 && st.reps > 0 && st.reps <= 12 && (!top || st.kg > top.kg)) top = st; }); return !!top; }); }); if (top) { RM.kg = top.kg; RM.reps = top.reps; } }
    $('#rm-kg').value = RM.kg ? wshow(RM.kg) : ''; $('#rm-kg').placeholder = '0 ' + wu(); paint1rm(); UI.sheet('sh-1rm');
  }
  function paint1rm() {
    $('#rm-r').textContent = RM.reps; $('#rm-dn').disabled = RM.reps <= 1; $('#rm-up').disabled = RM.reps >= 20;
    var est = RM.kg > 0 ? e1rm(RM.kg, RM.reps) : 0;
    $('#rm-out').innerHTML = est ? '<div class="wo-rmbig"><small>Your one-rep max is about</small><b>' + wshow(est) + '<em>' + wu() + '</em></b></div><div class="wo-card wo-rmtable">' + PCTS.map(function (q) { return '<div><span>' + q[0] + '%</span><b>' + wshow(est * q[0] / 100) + ' ' + wu() + '</b><em>about ' + plural(q[1], 'rep') + '</em></div>'; }).join('') + '</div><p class="wo-pnote">An estimate by the Epley formula: the weight, times 1 plus the reps divided by 30. Sums like this are closest for 10 reps or fewer.</p>' : '<p class="wo-pnote" style="margin-top:20px">Put in a weight you lifted and how many reps you did, and it works out the most you could lift once.</p>';
  }
  $('#rm-kg').oninput = function () { RM.kg = wfrom(this.value); paint1rm(); };
  $('#rm-dn').onclick = function () { RM.reps = Math.max(1, RM.reps - 1); paint1rm(); };
  $('#rm-up').onclick = function () { RM.reps = Math.min(20, RM.reps + 1); paint1rm(); };
  $('#rm-dn').innerHTML = icon('minus'); $('#rm-up').innerHTML = icon('add');
  $('#p-1rm').innerHTML = '<span class="ic">' + icon('scale') + '</span><span style="min-width:0"><b>One-rep max calculator</b><small>From any weight and reps</small></span>' + icon('forward', 'ui-chev');
  $('#p-1rm').onclick = open1rm;

  /* ---------- body measurements ---------- */
  var MEAS = [['waist', 'Waist'], ['chest', 'Chest'], ['hips', 'Hips'], ['arms', 'Arms'], ['thighs', 'Thighs'], ['calves', 'Calves'], ['neck', 'Neck'], ['shoulders', 'Shoulders'], ['fat', 'Body fat']];
  var IN = 2.54;
  var lu = function () { return S.set.len === 'in' ? 'in' : 'cm'; };
  var mshow = function (k, v) { return k === 'fat' ? trim(v, 1) : trim(S.set.len === 'in' ? v / IN : v, 1); };
  var munit = function (k) { return k === 'fat' ? '%' : lu(); };
  var mfrom = function (k, v) { var n = num(v); return n == null ? null : k === 'fat' ? n : (S.set.len === 'in' ? n * IN : n); };
  var MS = { k: 'waist' };
  function measPts(k) { return S.meas.filter(function (q) { return q[k] != null; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }
  function openMeas() { if (!measPts(MS.k).length) { var hit = MEAS.filter(function (m) { return measPts(m[0]).length; })[0]; if (hit) MS.k = hit[0]; } renderMeas(); UI.push('meas'); }
  function renderMeas() {
    $('#ms-chips').innerHTML = MEAS.map(function (m) { var on = MS.k === m[0]; return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" data-ms="' + m[0] + '" aria-pressed="' + on + '">' + m[1] + '</button>'; }).join('');
    $$('#ms-chips [data-ms]').forEach(function (b) { b.onclick = function () { MS.k = b.getAttribute('data-ms'); renderMeas(); }; });
    var m = MEAS.filter(function (x) { return x[0] === MS.k; })[0], L = measPts(MS.k);
    if (!L.length) $('#ms-main').innerHTML = '<div class="wo-card wo-chartcard"><p class="wo-pnote" style="margin:0">No ' + m[1].toLowerCase() + ' measurements yet. Tap + to log today’s.</p></div>';
    else {
      var lastP = L[L.length - 1], firstP = L[0], d = lastP[MS.k] - firstP[MS.k];
      $('#ms-main').innerHTML = '<div class="wo-card wo-chartcard"><div class="big"><b>' + mshow(MS.k, lastP[MS.k]) + '</b><span>' + munit(MS.k) + '</span>' + (L.length > 1 && Math.abs(d) >= 0.05 ? '<span>' + (d > 0 ? '+' : '−') + mshow(MS.k, Math.abs(d)) + ' ' + munit(MS.k) + ' since ' + esc(nice(parse(firstP.d).getTime(), { day: 'numeric', month: 'short' })) + '</span>' : '') + '</div><div id="ms-line"></div></div>';
      if (L.length > 1) UI.line($('#ms-line'), { points: L.map(function (q) { return { t: parse(q.d).getTime(), v: +mshow(MS.k, q[MS.k]) }; }), fmt: function (v) { return trim(v, 1); }, height: 150 });
    }
    var rows = S.meas.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    $('#ms-list').innerHTML = rows.length ? '<div class="wo-card" style="margin:0 var(--side);overflow:hidden">' + rows.slice(0, 40).map(function (q) { var items = MEAS.filter(function (x) { return q[x[0]] != null; }).map(function (x) { return x[1] + ' ' + mshow(x[0], q[x[0]]) + (x[0] === 'fat' ? '%' : ' ' + lu()); }); return '<div class="ui-swipe" data-msd="' + q.d + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row wo-msrow" type="button" data-mse="' + q.d + '"><b>' + esc(nice(parse(q.d).getTime(), { weekday: 'short', day: 'numeric', month: 'short' })) + '</b><span>' + esc(items.join(', ')) + '</span></button></div>'; }).join('') + '</div>' : '<p class="wo-pnote">Your measurements show here, newest first.</p>';
    $$('#ms-list [data-mse]').forEach(function (b) { b.onclick = function () { openMeasLog(b.getAttribute('data-mse')); }; });
    $$('#ms-list [data-msd]').forEach(function (w) { UI.swipeRow(w, function () { var d0 = w.getAttribute('data-msd'), at = -1; S.meas.forEach(function (q, i) { if (q.d === d0) at = i; }); if (at < 0) return; var gone = S.meas.splice(at, 1)[0]; save(); renderMeas(); UI.toast('Measurements deleted', { undo: function () { S.meas.push(gone); save(); renderMeas(); } }); }); });
  }
  var MM = null;
  function openMeasLog(day) {
    var had = day ? S.meas.filter(function (q) { return q.d === day; })[0] : null;
    MM = { d: day || today(), v: {} };
    if (had) MEAS.forEach(function (m) { if (had[m[0]] != null) MM.v[m[0]] = mshow(m[0], had[m[0]]); });
    paintMeasLog(); UI.sheet('sh-meas');
  }
  function paintMeasLog() {
    var lastV = {}; MEAS.forEach(function (m) { var L = measPts(m[0]); if (L.length) lastV[m[0]] = L[L.length - 1][m[0]]; });
    var days = [[today(), 'Today'], [ymd(new Date(Date.now() - DAY)), 'Yesterday']];
    $('#mm-body').innerHTML = '<div class="wo-mmdays" id="mm-days">' + days.map(function (o) { var on = MM.d === o[0]; return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" data-mmd="' + o[0] + '" aria-pressed="' + on + '">' + o[1] + '</button>'; }).join('') + '<input type="date" id="mm-date" value="' + MM.d + '" max="' + today() + '" aria-label="The day you measured"></div>' +
      '<div class="wo-mmgrid">' + MEAS.map(function (m) { return '<label class="wo-mmf"><span>' + m[1] + '</span><span class="in"><input enterkeyhint="done" inputmode="decimal" autocomplete="off" data-mm="' + m[0] + '" value="' + esc(MM.v[m[0]] || '') + '" placeholder="' + (lastV[m[0]] != null ? esc(mshow(m[0], lastV[m[0]])) : '0') + '"><em>' + munit(m[0]) + '</em></span></label>'; }).join('') + '</div>' +
      '<p class="wo-pnote">Fill in only what you measured. The grey numbers are your last ones.</p>';
    $$('#mm-body [data-mm]').forEach(function (i) { i.oninput = function () { MM.v[i.getAttribute('data-mm')] = i.value; }; });
    $$('#mm-days [data-mmd]').forEach(function (b) { b.onclick = function () { MM.d = b.getAttribute('data-mmd'); paintMeasLog(); }; });
    $('#mm-date').onchange = function () { if (this.value && this.value <= today()) { MM.d = this.value; paintMeasLog(); } };
  }
  $('#mm-save').onclick = function () {
    var rec = { d: MM.d }, any = false;
    for (var i = 0; i < MEAS.length; i++) {
      var k = MEAS[i][0], v = MM.v[k];
      if (v == null || String(v).trim() === '') continue;
      var n = mfrom(k, v);
      if (n == null || n <= 0 || (k === 'fat' ? n >= 70 : n > 300)) { UI.need('[data-mm="' + k + '"]', 'Check the ' + MEAS[i][1].toLowerCase() + '.'); return; }
      rec[k] = Math.round(n * 10) / 10; any = true;
    }
    if (!any) { UI.need('[data-mm="waist"]', 'Fill in at least one measurement.'); return; }
    S.meas = S.meas.filter(function (q) { return q.d !== MM.d; }); S.meas.push(rec); save(); UI.close('sh-meas'); renderMeas(); UI.toast('Measurements saved');
  };
  $('#ms-add').innerHTML = icon('add'); $('#ms-add').onclick = function () { openMeasLog(null); };
  $('#meas-row').innerHTML = '<span class="ic">' + icon('scale') + '</span><span style="min-width:0"><b>Body measurements</b><small>Waist, chest, arms, body fat and more</small></span>' + icon('forward', 'ui-chev');
  $('#meas-row').onclick = openMeas;

  /* ---------- how to do the most common exercises ---------- */
  var HOW = {
    bench_bb: ['Lie on the bench with your eyes under the bar and your feet flat on the floor.', 'Grip the bar a little wider than your shoulders and lower it to the middle of your chest.', 'Press it back up until your arms are straight, keeping your shoulder blades pulled together.'],
    bench_db: ['Lie on the bench holding a dumbbell over each shoulder.', 'Lower them to the sides of your chest, elbows at about 45 degrees from your body.', 'Press them back up until your arms are straight.'],
    incline_db: ['Set the bench to about 30 degrees and lie back with a dumbbell in each hand.', 'Lower them to your upper chest with control.', 'Press them back up over your shoulders.'],
    pushup: ['Start in a plank with your hands a little wider than your shoulders.', 'Lower your chest to just above the floor, keeping your body in a straight line.', 'Push back up until your arms are straight.'],
    squat: ['Rest the bar across your upper back and stand with your feet about shoulder-width apart.', 'Brace your stomach, then sit down and back, knees in line with your toes.', 'Go as low as you can with a flat back, then push through your whole foot to stand.'],
    goblet: ['Hold a dumbbell upright against your chest with both hands.', 'Squat down between your knees, keeping your chest up.', 'Push through your feet to stand.'],
    deadlift: ['Stand with the bar over the middle of your feet and grip it just outside your legs.', 'With a flat back and your chest up, push the floor away, keeping the bar close to your legs.', 'Stand tall at the top, then lower it the same way, hips back first.'],
    rdl: ['Stand holding the bar at your thighs with your knees slightly bent.', 'Push your hips back and slide the bar down your legs, keeping your back flat.', 'Stop when you feel a stretch in your hamstrings, then stand back up.'],
    ohp: ['Hold the bar at your collarbones, hands just wider than your shoulders.', 'Squeeze your glutes and stomach, then press the bar straight up past your face.', 'Finish with your arms straight overhead, then lower it with control.'],
    ohp_db: ['Sit or stand with a dumbbell at each shoulder, palms facing forward.', 'Press them up until your arms are straight above you.', 'Lower them back to your shoulders slowly.'],
    lateral: ['Stand with a light dumbbell in each hand by your sides.', 'With a slight bend in your elbows, raise your arms out to the sides to shoulder height.', 'Lower them slowly, leading with your elbows rather than your hands.'],
    row_bb: ['Hinge forward from your hips with a flat back, holding the bar at arm’s length.', 'Pull the bar to your lower ribs, squeezing your shoulder blades together.', 'Lower it slowly until your arms are straight.'],
    row_db: ['Put one hand and knee on a bench with your back flat.', 'Pull the dumbbell up to your hip, keeping your elbow close to your side.', 'Lower it until your arm is straight. Do all the reps, then switch sides.'],
    row_cable: ['Sit tall with your feet on the plate and your knees slightly bent.', 'Pull the handle to your stomach, squeezing your shoulder blades together.', 'Let your arms straighten slowly without rounding your back.'],
    pullup: ['Hang from the bar with your hands a little wider than your shoulders, palms facing away.', 'Pull your chest towards the bar, driving your elbows down.', 'Lower yourself all the way down with control.'],
    chinup: ['Hang from the bar with your hands shoulder-width apart, palms facing you.', 'Pull until your chin is over the bar.', 'Lower yourself all the way down with control.'],
    pulldown: ['Sit with your thighs under the pads and grip the bar wider than your shoulders.', 'Pull the bar down to your upper chest, leading with your elbows.', 'Let it back up slowly until your arms are straight.'],
    face_pull: ['Set the rope at face height and step back until your arms are straight.', 'Pull the rope towards your face, pulling the ends apart.', 'Finish with your hands beside your ears, then return slowly.'],
    curl_db: ['Stand with a dumbbell in each hand, palms facing forward.', 'Keep your elbows by your sides and curl the weights up towards your shoulders.', 'Lower them slowly until your arms are straight.'],
    curl_bb: ['Hold the bar with your hands shoulder-width apart, palms facing forward.', 'Keep your elbows still and curl the bar up towards your shoulders.', 'Lower it slowly, without swinging.'],
    hammer: ['Hold the dumbbells by your sides with your palms facing in.', 'Curl them up, keeping your palms facing each other.', 'Lower them slowly.'],
    pushdown: ['Face the cable with the bar at chest height and your elbows tucked in.', 'Push the bar down until your arms are straight.', 'Let it come back up slowly, keeping your elbows still.'],
    skull: ['Lie on a bench holding the bar over your chest with your arms straight.', 'Bend only at the elbows to lower the bar towards your forehead.', 'Straighten your arms to lift it back up.'],
    dip: ['Hold the bars with straight arms and your body upright.', 'Bend your elbows to lower yourself until your upper arms are about level with the floor.', 'Push back up until your arms are straight.'],
    leg_press: ['Sit in the machine with your feet shoulder-width apart on the plate.', 'Lower the plate until your knees are bent to about 90 degrees.', 'Push it back up without locking your knees.'],
    lunge: ['Stand with a dumbbell in each hand.', 'Step forward and lower until both knees are bent to about 90 degrees.', 'Push back to standing, then switch legs.'],
    bss: ['Stand a stride in front of a bench and rest the top of your back foot on it.', 'Lower straight down until your front thigh is about level with the floor.', 'Push through your front foot to stand. Do all the reps, then switch legs.'],
    hip_thrust: ['Sit with your upper back against a bench and the bar across your hips.', 'Push through your heels to lift your hips until your body is straight from shoulders to knees.', 'Squeeze your glutes at the top, then lower slowly.'],
    leg_curl: ['Lie face down on the machine with the pad just above your heels.', 'Curl your heels towards your glutes.', 'Lower slowly.'],
    leg_ext: ['Sit in the machine with the pad on the front of your lower shins.', 'Straighten your legs to lift the weight.', 'Lower slowly.'],
    calf: ['Stand with the balls of your feet on the step and your heels hanging off.', 'Rise up onto your toes as high as you can.', 'Lower your heels below the step for a full stretch.'],
    plank: ['Rest on your forearms and toes, with your elbows under your shoulders.', 'Keep your body in a straight line from head to heels.', 'Brace your stomach and breathe steadily for the time.'],
    crunch: ['Lie on your back with your knees bent and your feet flat.', 'Curl your shoulders off the floor towards your knees.', 'Lower slowly.'],
    leg_raise: ['Hang from a bar with straight arms.', 'Lift your legs in front of you as high as you can, without swinging.', 'Lower them slowly.'],
    swing: ['Stand with your feet wider than your hips and the kettlebell on the floor in front of you.', 'Hike it back between your legs, then snap your hips forward to swing it to chest height.', 'Let it swing back down and go straight into the next one.']
  };

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.log.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  function renderAll() { timesCache = null; renderHome(); renderHist(); renderExs(); if (UI.top() === 'prog') renderProg(); if (S.active && liveOpen) renderLive(); minis(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-i]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-i'), 'sm'); });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#open-set').innerHTML = icon('settings'); $('#open-set2').innerHTML = icon('settings'); $('#open-cal').innerHTML = icon('calendar'); $('#new-ex').innerHTML = icon('add');
  $('#wd-more').innerHTML = icon('more');
  $('#open-set').onclick = $('#open-set2').onclick = function () { renderSet(); UI.push('set'); };
  $('#quick').innerHTML = icon('add') + 'Start an empty workout';
  $('#quick').onclick = function () { startWorkout({}); };
  $('#new-rt').innerHTML = icon('add') + 'New routine';
  $('#new-rt').onclick = function () { editRoutine(null); };
  $('#explore').innerHTML = icon('search') + 'Explore';
  $('#explore').onclick = openExplore;
  $('#week').onclick = function () { renderProg(); UI.show('prog'); minis(); };
  $('#lv-min').innerHTML = icon('down');
  $('#lv-add').innerHTML = icon('add') + 'Add exercises';
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'wk') renderHome(); else if (to === 'hist') renderHist(); else if (to === 'exs') renderExs();
      UI.show(to); if (to === 'prog') renderProg(); minis();
    };
  });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); renderAll(); } if (S.active && S.active.rest) restUI(); });
  renderHome(); renderHist(); renderExs(); UI.show('wk');
  minis();
  if (S.active && !S.active.edit && root.getAttribute('data-demo') !== '1') openLive();
})();
<\/script>
<!--IDEAS: Add supersets that alternate two exercises | Show a weekly sets target for each muscle | Add an RPE to each set-->
</body>
</html>
`;export{e as default};