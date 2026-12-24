var e=`<!doctype html>
<!-- NAME: Quit
IDEA: Count every second since you stopped, ride out urges, and watch your health and your money come back.
SHORT: Count the days since you quit
PALETTE: #f4f3fb, #5b4bdb, #ffffff, #15132b, #ff9b54
MODEL: I Am Sober, QUITTR, Smoke Free, Sober Time, Nomo -->
<html lang="en" data-seed="#5b4bdb" data-mood="light" data-corners="round" data-density="airy" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#1d1748">
<title>Quit</title>
<script type="application/json" id="ui-features">
[
{
"id": "pledge",
"label": "Pledge and check in",
"say": "Promise each morning, and say how the day went at night",
"icon": "check",
"hide": ".qt-acts"
},
{
"id": "won",
"label": "Money and time won back",
"say": "What you've kept by not doing it, and something to spend it on",
"icon": "coin",
"hide": ".qt-won, .qt-wmoney"
},
{
"id": "health",
"label": "What changes after you stop",
"say": "What the NHS and others say happens, and when",
"icon": "heart",
"hide": ".qt-body, .qt-whealth"
},
{
"id": "urges",
"label": "Urge log",
"say": "Log urges, and see when they come and what helps",
"icon": "bolt",
"hide": "[data-tab=urges], .qt-after-more, .qt-ulink"
},
{
"id": "why",
"label": "Your reasons",
"say": "Why you're quitting, there when you need it",
"icon": "note",
"hide": ".qt-sec:has(#why), .qt-whyline"
},
{
"id": "steps",
"label": "A small step each day",
"say": "Thirty days of small things that make quitting easier",
"icon": "flag",
"hide": ".qt-step"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(0, 0, 0, .04), 0 8px 24px rgba(0, 0, 0, .06); --dawn: #ff9b54; --dawn2: #ffcf70; --night: #1d1748; }
.qt-in { max-width: 720px; margin: 0 auto; position: relative; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }

/* the top of the other tabs: a large title that scrolls away with the page */
.qt-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 18px) var(--side) 0; }
.qt-top > div { min-width: 0; }
.qt-top h1 { margin: 0; }
.qt-top p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.qt-pick { display: flex; gap: 8px; overflow-x: auto; padding: 14px var(--side) 0; scrollbar-width: none; }
.qt-pick::-webkit-scrollbar { display: none; }
.qt-pick button { flex: none; display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px 0 10px; border-radius: 17px; background: var(--fill); color: var(--ink); font: 600 15px/1 var(--ui-font); }
.qt-pick button svg.ui-i { width: 18px; height: 18px; }
.qt-pick button.on { background: var(--ink); color: var(--bg); }

/* Today: the counter on a night sky that runs edge to edge from the top. The road climbs towards their goal and the sun
   rises as they get nearer; the words sit in the open sky on the left, never over the sun. */
.qt-hero { position: relative; isolation: isolate; overflow: hidden; color: #fff; background: var(--night); min-height: calc(var(--safe-top) + 392px); padding-top: calc(var(--safe-top) + 12px); display: flex; flex-direction: column; }
.qt-hero > svg.sky { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.qt-hrow { display: flex; align-items: center; gap: 10px; padding: 0 var(--side); min-height: 44px; }
.qt-chips { display: flex; gap: 8px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; padding: 4px 0; }
.qt-chips::-webkit-scrollbar { display: none; }
.qt-chip { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px 0 10px; border-radius: 17px; background: rgba(255, 255, 255, .14); color: #fff; font: 600 15px/1 var(--ui-font); box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .24); }
.qt-chip svg.ui-i { width: 18px; height: 18px; }
.qt-chip.on { background: #fff; color: #231b57; }
.qt-chip.add { padding: 0 10px; }
.qt-glass { width: 44px; height: 44px; flex: none; margin-left: auto; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .14); color: #fff; box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .26); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.qt-glass svg.ui-i { width: 22px; height: 22px; }
.qt-glass:active, .qt-chip:active, .qt-logone:active { transform: scale(.94); transition-duration: 60ms; }
.qt-htx { padding: 30px var(--side) 0; max-width: 68%; box-sizing: border-box; }
.qt-lab { margin: 0; font: 600 16px/21px var(--ui-font); color: rgba(255, 255, 255, .82); }
.qt-big { display: flex; align-items: baseline; flex-wrap: wrap; column-gap: 8px; margin-top: 6px; }
.qt-big b { font: 800 84px/.92 var(--ui-display); letter-spacing: -0.045em; font-variant-numeric: tabular-nums; }
.qt-big b.m { font-size: 72px; }
.qt-big b.k { font-size: 56px; }
.qt-big span { font: 700 24px/1 var(--ui-display); letter-spacing: -0.01em; }
.qt-clock { margin-top: 12px; font: 600 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: rgba(255, 255, 255, .88); }
.qt-next { margin: 22px var(--side) 0; max-width: calc(62% - var(--side)); min-width: 176px; }
.qt-next p { margin: 0 0 8px; display: flex; justify-content: space-between; gap: 10px; font: 600 13px/18px var(--ui-font); color: rgba(255, 255, 255, .88); }
.qt-next p span:last-child { color: rgba(255, 255, 255, .7); white-space: nowrap; }
.qt-next .bar { height: 6px; border-radius: 3px; background: rgba(255, 255, 255, .2); overflow: hidden; }
.qt-next .bar i { display: block; height: 100%; width: 0; border-radius: 3px; background: linear-gradient(90deg, var(--dawn2), var(--dawn)); transition: width 700ms var(--ease); }
.qt-hfoot { flex: 1 0 104px; }
/* cutting down: what they have had today against their limit */
.qt-dots { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 14px; max-width: 240px; }
.qt-dots i { width: 14px; height: 14px; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .55); }
.qt-dots i.on { background: var(--dawn2); box-shadow: none; }
.qt-dots i.over { background: #ff7a7a; box-shadow: none; }
.qt-limbar { margin-top: 14px; height: 8px; max-width: 240px; border-radius: 4px; background: rgba(255, 255, 255, .2); overflow: hidden; }
.qt-limbar i { display: block; height: 100%; border-radius: 4px; background: var(--dawn2); }
.qt-limbar i.over { background: #ff7a7a; }
.qt-logone { display: inline-flex; align-items: center; gap: 8px; margin: 20px var(--side) 0; height: 46px; padding: 0 20px 0 16px; border-radius: 23px; background: #fff; color: #231b57; font: 700 16px/1 var(--ui-font); align-self: flex-start; }
.qt-logone svg.ui-i { width: 20px; height: 20px; }
.qt-goalok { margin: 22px var(--side) 0; display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px; border-radius: 18px; background: rgba(255, 255, 255, .16); color: #fff; font: 600 14px/1 var(--ui-font); align-self: flex-start; }

.qt-weekw { padding: 18px 0 0; }
/* the main things to do today */
.qt-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 18px var(--side) 0; }
.qt-act { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 14px 14px 13px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); min-width: 0; }
.qt-act:active, .qt-step:active, .qt-sos:active, .qt-preset:active, .qt-fig.tap:active { transform: scale(.97); transition-duration: 60ms; }
.qt-act .ic { width: 38px; height: 38px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.qt-act .ic svg.ui-i { width: 22px; height: 22px; }
.qt-act > span:last-child { min-width: 0; max-width: 100%; }
.qt-act b { display: block; font: 700 16px/20px var(--ui-font); }
.qt-act small { display: block; margin-top: 1px; font: 500 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.qt-act.done .ic { background: var(--good-soft); color: var(--good); }
.qt-sos { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 12px var(--side) 0; height: 56px; width: calc(100% - var(--side) * 2); border-radius: 28px; background: var(--ink); color: var(--bg); font: 700 17px/1 var(--ui-font); }
.qt-sos svg.ui-i { width: 22px; height: 22px; }

/* today's small step */
.qt-step { display: flex; align-items: center; gap: 14px; margin: 22px var(--side) 0; width: calc(100% - var(--side) * 2); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.qt-step .ic { width: 46px; height: 46px; border-radius: 15px; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); font: 800 17px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.qt-step.done .ic { background: var(--good-soft); color: var(--good); }
.qt-step .ic svg.ui-i { width: 24px; height: 24px; }
.qt-step > span:nth-child(2) { flex: 1; min-width: 0; }
.qt-step small { display: block; font: 700 13px/17px var(--ui-font); color: var(--accent); }
.qt-step.done small { color: var(--good); }
.qt-step b { display: block; margin-top: 2px; font: 600 16px/21px var(--ui-font); }
.qt-step .chev { flex: none; color: var(--ink3); }
.qt-step .chev svg.ui-i { width: 18px; height: 18px; }

/* sections straight on the page */
.qt-sec { margin-top: 34px; }
.qt-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 12px; }
.qt-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.qt-sh span, .qt-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); white-space: nowrap; }
.qt-sh button { color: var(--accent); font-weight: 600; }
.qt-figs { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 16px; padding: 0 var(--side); }
.qt-figs.three { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px 12px; }
.qt-fig { position: relative; padding-left: 50px; min-height: 40px; text-align: left; color: var(--ink); min-width: 0; }
.qt-figs.three .qt-fig { padding-left: 0; }
.qt-fig b { display: block; font: 800 25px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.qt-figs.three .qt-fig b { font-size: 23px; }
.qt-fig > span { display: block; margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.qt-fig .fi { position: absolute; left: 0; top: 2px; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: var(--fc); background: color-mix(in srgb, var(--fc) 15%, transparent); }
.qt-fig .fi svg.ui-i { width: 21px; height: 21px; }
.qt-fig.add b { color: var(--accent); font-size: 17px; font-weight: 700; letter-spacing: 0; white-space: normal; }

/* your body, on Today: what has come back and what is next */
.qt-bodyp { margin: 0 var(--side); padding: 6px 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.qt-brow { display: grid; grid-template-columns: 34px 1fr; gap: 12px; padding: 12px 0; text-align: left; width: 100%; color: var(--ink); }
.qt-brow + .qt-brow { border-top: .5px solid var(--line); }
.qt-brow b { display: block; font: 700 15px/20px var(--ui-font); }
.qt-brow p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.qt-brow .bar { margin-top: 8px; height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.qt-brow .bar i { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.qt-brow small { display: block; margin-top: 6px; font: 600 13px/17px var(--ui-font); color: var(--accent); }

/* their reasons */
.qt-why { display: flex; gap: 10px; overflow-x: auto; padding: 0 var(--side) 6px; scrollbar-width: none; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); }
.qt-why::-webkit-scrollbar { display: none; }
.qt-rs { flex: none; width: 200px; height: 150px; border-radius: 20px; padding: 14px; display: flex; align-items: flex-end; position: relative; overflow: hidden; scroll-snap-align: start; background: var(--accent); color: var(--accent-ink); text-align: left; }
.qt-rs.ph { background: #222 center / cover no-repeat; color: #fff; }
.qt-rs.ph::before { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 35%, rgba(0, 0, 0, .62)); }
.qt-rs p { position: relative; margin: 0; font: 700 17px/22px var(--ui-font); display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.qt-rs.c1 { background: #ff9b54; color: #2b1606; } .qt-rs.c2 { background: #1f9d6b; color: #fff; } .qt-rs.c3 { background: #e5508a; color: #fff; }
.qt-rs.new { background: var(--surface); color: var(--accent); box-shadow: var(--lift); align-items: center; justify-content: center; flex-direction: column; gap: 8px; font: 600 15px/20px var(--ui-font); }
.qt-rs.new svg.ui-i { width: 28px; height: 28px; }
.qt-list { margin: 0 var(--side); border-radius: 22px; box-shadow: var(--lift); overflow: hidden; }

/* first open */
.qt-first { padding: calc(var(--safe-top) + 18px) var(--side) 0; }
.qt-first h2 { font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; margin: 18px 0 6px; }
.qt-first p { margin: 0; font: 500 17px/24px var(--ui-font); color: var(--ink2); }
.qt-art { display: block; width: 100%; height: 190px; border-radius: 28px; overflow: hidden; }
.qt-presets { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
.qt-preset { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); font: 600 16px/20px var(--ui-font); color: var(--ink); text-align: left; min-width: 0; }
.qt-preset .ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; flex: none; color: #fff; }
.qt-preset .ic svg.ui-i { width: 20px; height: 20px; }
.qt-preset { gap: 10px; padding: 14px 12px; } .qt-preset .nm { min-width: 0; text-wrap: balance; } /* long names wrap inside the tile, never against its side (21 Dec) */
#home.qt-new .ui-tabbar { display: none; }
.qt-nowins [data-tab=wins] { display: none !important; }
#home.qt-new .ui-scroll { padding-bottom: calc(32px + var(--safe-bottom)); }

/* Wins */
.qt-money { position: relative; overflow: hidden; margin: 20px var(--side) 0; padding: 20px 20px 18px; border-radius: 26px; background: var(--surface); box-shadow: var(--lift); }
.qt-money .lab { margin: 0; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.qt-money .num { margin-top: 4px; font: 800 46px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; color: var(--ink); }
.qt-money .sub { margin: 8px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); max-width: 62%; }
.qt-money svg.coins { position: absolute; right: 14px; top: 16px; width: 104px; height: 92px; }
.qt-proj { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 18px; padding-top: 16px; border-top: .5px solid var(--line); }
.qt-proj b { display: block; font: 700 18px/22px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--good); white-space: nowrap; }
.qt-proj span { display: block; margin-top: 2px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.qt-goalc { margin: 12px var(--side) 0; padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); display: block; width: calc(100% - var(--side) * 2); text-align: left; color: var(--ink); }
.qt-goalc .row { display: flex; align-items: center; gap: 12px; }
.qt-goalc .ic { width: 40px; height: 40px; border-radius: 13px; flex: none; display: grid; place-items: center; background: var(--good-soft); color: var(--good); }
.qt-goalc .ic svg.ui-i { width: 22px; height: 22px; }
.qt-goalc .row > span:nth-child(2) { flex: 1; min-width: 0; }
.qt-goalc small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.qt-goalc b { display: block; font: 700 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.qt-goalc .bar { margin-top: 14px; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.qt-goalc .bar i { display: block; height: 100%; border-radius: 4px; background: var(--good); transition: width 700ms var(--ease); }
.qt-goalc p { margin: 8px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.qt-goalc.empty .ic { background: var(--accent-soft); color: var(--accent); }
.qt-goalc.empty b { color: var(--accent); }
/* the health timeline: what has come back, what is coming */
.qt-tl { padding: 0 var(--side); }
.qt-tlr { position: relative; display: grid; grid-template-columns: 34px 1fr; gap: 14px; padding-bottom: 22px; }
.qt-tlr:not(:last-child)::before { content: ""; position: absolute; left: 16px; top: 38px; bottom: 4px; width: 2px; border-radius: 1px; background: var(--line); }
.qt-tlr.done:not(:last-child)::before { background: color-mix(in srgb, var(--accent) 45%, transparent); }
.qt-tld { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink3); }
.qt-tld svg { width: 34px; height: 34px; }
.qt-tld svg.ui-i { width: 18px; height: 18px; }
.qt-tlr.done .qt-tld { background: var(--accent); color: var(--accent-ink); }
.qt-tlr.now .qt-tld { background: none; color: var(--accent); }
.qt-tlr b { display: block; font: 700 15px/20px var(--ui-font); }
.qt-tlr p { margin: 2px 0 0; font: 500 15px/21px var(--ui-font); color: var(--ink); }
.qt-tlr small { display: block; margin-top: 4px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.qt-tlr.done small { color: var(--accent); }
.qt-tlr.later p { color: var(--ink2); }
.qt-tlr .bar { margin-top: 8px; height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.qt-tlr .bar i { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.qt-src { margin: 4px var(--side) 0; font: 500 13px/18px var(--ui-font); color: var(--ink3); }
.qt-safe { display: flex; gap: 12px; margin: 0 var(--side) 18px; padding: 14px 16px; border-radius: 18px; background: var(--warn-soft); color: var(--ink); }
.qt-safe .ic { flex: none; color: var(--warn); padding-top: 1px; }
.qt-safe .ic svg.ui-i { width: 22px; height: 22px; }
.qt-safe p { margin: 0; font: 500 15px/21px var(--ui-font); }
.qt-safe a { color: var(--ink); font-weight: 700; }
.qt-empty { margin: 30px var(--side) 0; text-align: center; }
.qt-empty svg { width: 160px; height: 120px; }
.qt-empty h3 { margin: 10px 0 4px; font: 700 20px/26px var(--ui-display); }
.qt-empty p { margin: 0 auto; max-width: 300px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.qt-empty .ui-btn { margin-top: 16px; }

/* Urges */
.qt-logu { margin: 20px var(--side) 0; width: calc(100% - var(--side) * 2); }
.qt-panel { margin: 0 var(--side); padding: 14px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.qt-panel .ui-seg { margin: 0 2px 14px; }
.qt-trig { display: grid; gap: 12px; padding: 0 var(--side); }
.qt-trig > div { display: grid; grid-template-columns: minmax(0, 140px) 1fr auto; align-items: center; gap: 10px; font: 500 15px/20px var(--ui-font); }
.qt-trig > div > span:first-child { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.qt-trig i { display: block; height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.qt-trig i em { display: block; height: 100%; border-radius: 5px; background: var(--accent); }
.qt-trig.good i em { background: var(--good); }
.qt-trig b { text-align: right; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink2); min-width: 28px; }
.qt-note { padding: 0 var(--side); font: 500 15px/21px var(--ui-font); color: var(--ink2); margin: 0; }
.qt-lv { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 24px; padding: 0 8px; border-radius: 12px; font: 700 13px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: #fff; background: var(--lvc, var(--accent)); }

/* Progress */
.qt-ms { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px 6px; padding: 0 calc(var(--side) - 4px); }
.qt-m { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--ink); min-width: 0; }
.qt-m svg { width: 52px; height: 58px; }
.qt-m b { font: 700 13px/16px var(--ui-font); }
.qt-m small { font: 500 12px/15px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.qt-m.off svg { filter: grayscale(1); opacity: .35; }
.qt-m.next small { color: var(--accent); font-weight: 700; }
.ui-cal-d.slip span { background: color-mix(in srgb, var(--bad) 16%, transparent); color: var(--bad); font-weight: 700; border-radius: 50%; }
.ui-cal-d.free span { background: var(--accent-soft); color: var(--accent); font-weight: 700; border-radius: 50%; }
.ui-cal-d.over span { background: color-mix(in srgb, var(--warn) 20%, transparent); color: var(--warn); font-weight: 700; border-radius: 50%; }
.qt-runs .ui-row-main { min-width: 0; }
.qt-runbar { display: block; height: 6px; margin-top: 8px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.qt-runbar i { display: block; height: 100%; border-radius: 3px; background: var(--accent); }
.qt-runbar i.best { background: var(--dawn); }

/* the urge screen: a box already as big as the breathing circle at its largest */
.qt-sosb { text-align: center; padding: 6px var(--side) 0; }
.qt-sosb h1 { font: 800 30px/36px var(--ui-display); letter-spacing: -0.02em; margin: 0; }
.qt-sosb > p { margin: 6px auto 0; max-width: 320px; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.qt-breath { position: relative; width: 220px; height: 220px; margin: 18px auto 0; display: grid; place-items: center; }
.qt-breath i { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, var(--accent-soft) 0%, color-mix(in srgb, var(--accent) 26%, transparent) 70%); transform: scale(.55); transition: transform 4s cubic-bezier(.45, 0, .55, 1); }
.qt-breath i.in { transform: scale(1); }
.qt-breath b { position: relative; font: 700 20px/26px var(--ui-display); color: var(--accent); }
.qt-left { margin-top: 12px; font: 800 34px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.qt-leftl { margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.qt-idea { margin: 22px var(--side) 0; padding: 16px 18px; border-radius: 20px; background: var(--accent-soft); text-align: left; }
.qt-idea small { display: block; font: 700 13px/18px var(--ui-font); color: var(--accent); }
.qt-idea p { margin: 4px 0 10px; font: 700 18px/24px var(--ui-font); color: var(--ink); }
.qt-whyline { margin: 18px var(--side) 0; text-align: left; }
.qt-whyline small { display: block; font: 700 13px/18px var(--ui-font); color: var(--ink2); margin-bottom: 4px; }
.qt-whyline p { margin: 0; font: 600 17px/23px var(--ui-font); }
.qt-sosacts { display: grid; gap: 10px; padding: 22px var(--side) 0; }
.qt-help { padding: 18px var(--side) 8px; font: 500 14px/20px var(--ui-font); color: var(--ink2); text-align: center; }
.qt-help a, .qt-note a { color: var(--accent); font-weight: 600; }
/* after an urge: how strong it was and what helped */
.qt-after { text-align: center; padding: 4px var(--side) 0; }
.qt-after svg.badge { width: 120px; height: 112px; }
.qt-after h1 { margin: 6px 0 4px; font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; }
.qt-after > p { margin: 0 auto; max-width: 320px; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.qt-after .ui-section-head { text-align: left; }
.qt-scale { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 5px; padding: 0 var(--side); }
.qt-scale button { height: 42px; border-radius: 12px; background: var(--fill); color: var(--ink); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.qt-scale button.on { background: var(--lvc, var(--accent)); color: #fff; }
.qt-scalel { display: flex; justify-content: space-between; padding: 8px var(--side) 0; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.qt-scalel b { color: var(--ink); }

.qt-how { display: grid; gap: 10px; padding: 0 var(--side); }
.qt-how button { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); font: 600 16px/21px var(--ui-font); border: 2px solid transparent; }
.qt-how button.on { border-color: var(--accent); }
.qt-how button i { width: 12px; height: 12px; border-radius: 50%; flex: none; }
/* on a shorter phone the check-in fits without a little give */
@media (max-height: 700px) { #c-note { min-height: 72px; height: 72px; } #chk .qt-how button { padding-top: 12px; padding-bottom: 12px; } }
.qt-moods { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; padding: 0 var(--side); }
.qt-moods button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 0; border-radius: 16px; background: var(--fill); font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.qt-moods button.on { background: var(--accent); color: var(--accent-ink); }
.qt-moods svg { width: 30px; height: 30px; }
.qt-colors { display: flex; flex-wrap: wrap; gap: 12px; padding: 0 var(--side); }
.qt-colors button { width: 34px; height: 34px; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .06); }
.qt-colors button.on { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
.qt-cost { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.qt-cost label span { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 0 0 6px 4px; }
.qt-cost .ui-input { width: 100%; }
.qt-photo { display: grid; place-items: center; width: calc(100% - var(--side) * 2); margin: 12px var(--side) 0; height: 150px; border-radius: 18px; background: var(--fill) center / cover no-repeat; color: var(--ink2); font: 600 15px/20px var(--ui-font); }
.qt-epresets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); }
.qt-epresets button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 6px; border-radius: 16px; background: var(--fill); color: var(--ink); font: 600 12px/15px var(--ui-font); min-width: 0; }
.qt-epresets button span:last-child { max-width: 100%; text-wrap: balance; text-align: center; } /* two short lines, never cut or against the side (21 Dec) */
.qt-epresets button .ic { width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center; color: #fff; }
.qt-epresets button .ic svg.ui-i { width: 18px; height: 18px; }
.qt-epresets button.on { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent); }
.qt-limit { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 var(--side); }
.qt-limit b { font: 800 34px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.qt-limit small { display: block; margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }

/*lines>*/
/* talk it through */
.qt-chat { display: flex; flex-direction: column; gap: 10px; padding: 6px var(--side) 0; }
.qt-msg { max-width: 84%; padding: 10px 14px; border-radius: 20px; font: 500 16px/22px var(--ui-font); white-space: pre-wrap; overflow-wrap: anywhere; }
.qt-msg.ai { align-self: flex-start; background: var(--fill); color: var(--ink); border-bottom-left-radius: 6px; }
.qt-msg.me { align-self: flex-end; background: var(--accent); color: var(--accent-ink); border-bottom-right-radius: 6px; }
.qt-msg.wait { color: var(--ink2); }
.qt-msg.wait i { display: inline-block; width: 6px; height: 6px; margin: 0 2px; border-radius: 50%; background: currentColor; opacity: .5; }
.qt-prompts { display: flex; flex-wrap: wrap; gap: 8px; padding: 14px var(--side) 0; }
.qt-prompts button { padding: 9px 14px; border-radius: 18px; background: var(--accent-soft); color: var(--accent); font: 600 15px/20px var(--ui-font); text-align: left; }
.qt-compose { position: sticky; bottom: 0; display: flex; gap: 8px; align-items: flex-end; margin-top: 14px; padding: 10px var(--side) calc(10px + var(--safe-bottom)); background: var(--surface); border-top: .5px solid var(--line); }
.qt-compose textarea { flex: 1; min-width: 0; resize: none; height: 44px; max-height: 120px; padding: 11px 14px; border: 0; border-radius: 22px; background: var(--fill); color: var(--ink); font: 500 16px/22px var(--ui-font); outline: none; }
.qt-compose button { width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); }
.qt-compose button svg.ui-i { width: 22px; height: 22px; transform: rotate(-90deg); }
.qt-aisay { padding: 10px var(--side) 0; font: 500 13px/18px var(--ui-font); color: var(--ink3); }
/*<lines*/

/* a milestone reached */
.qt-cele { text-align: center; padding: 0 var(--side) 6px; }
.qt-cele svg.big { width: 200px; height: 170px; }
.qt-cele h1 { margin: 4px 0 6px; font: 800 30px/36px var(--ui-display); letter-spacing: -0.02em; }
.qt-cele p { margin: 0 auto; max-width: 310px; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.qt-cele .ui-btn { margin-top: 22px; }

/* a day */
.qt-dayh { padding: 2px var(--side) 0; }
.qt-dayh b { display: block; font: 800 24px/30px var(--ui-display); letter-spacing: -0.015em; }
.qt-dayh span { display: block; margin-top: 2px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.qt-tel { color: var(--accent); font-weight: 700; font-variant-numeric: tabular-nums; }
/* A helpline row is a link that calls, so it had a browser's blue underline (22 December 2026). It is a row like any other. */
#h-list a.ui-row { color: var(--ink); text-decoration: none; }
/*lines>*/
.qt-aisay a { color: var(--accent); font-weight: 600; }
/*<lines*/

@media (max-height: 700px) {
  .qt-hero { min-height: calc(var(--safe-top) + 352px); }
  .qt-htx { padding-top: 18px; }
  .qt-big b { font-size: 72px; }
  .qt-hfoot { flex-basis: 86px; }
}
/* the small way to where a fact comes from: as high as a finger, in line with the words above it */
.qt-srcb { display: block; min-height: 44px; margin: 0 var(--side) -8px; padding: 0 12px 0 0; font: 600 14px/19px var(--ui-font); color: var(--accent); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll" id="home-scroll">
      <div class="qt-in">
        <div id="home-body">
          <div class="qt-hero" id="hero">
            <div class="qt-hrow"><div class="qt-chips" id="chips"></div><button class="qt-glass" type="button" id="gear" aria-label="Settings"></button></div>
            <div id="htx"></div>
            <div class="qt-hfoot"></div>
          </div>
          <div class="qt-weekw"><div class="ui-week" id="week"></div></div>
          <div class="qt-acts">
            <button class="qt-act" type="button" id="pledge"><span class="ic" data-ti="done"></span><span><b>Pledge</b><small id="pledge-s">For today</small></span></button>
            <button class="qt-act" type="button" id="check"><span class="ic" data-ti="moon"></span><span><b>Check in</b><small id="check-s">How did today go?</small></span></button>
          </div>
          <button class="qt-sos" type="button" id="sos"><span data-ti="heart"></span>I'm having an urge</button>
          <button class="qt-step" type="button" id="step"></button>
          <div class="qt-sec qt-won" id="won-sec"><div class="qt-sh"><h2>Won back</h2><button type="button" data-go="wins">See all</button></div><div class="qt-figs" id="figs"></div></div>
          <div class="qt-sec qt-body" id="body-sec"><div class="qt-sh"><h2>After you stop</h2><button type="button" data-go="health">See all</button></div><div class="qt-bodyp" id="bodyp"></div><p class="qt-src" id="body-src"></p></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Why I'm quitting</h2><button type="button" id="why-add">Add</button></div><div class="qt-why" id="why"></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Support</h2></div><div class="ui-list qt-list" id="support"></div></div>
        </div>
        <div id="first" hidden>
          <div class="qt-first">
            <span class="qt-art" id="first-art"></span>
            <h2>What do you want to quit?</h2>
            <p>Pick one to start counting. You can add more later.</p>
            <div class="qt-presets" id="presets"></div>
            <button class="ui-btn gray block" type="button" id="first-own" style="margin-top:12px">Something else</button>
          </div>
        </div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="wins"><span data-ti="trophy"></span>Wins</button>
      <button class="ui-tab" type="button" data-tab="urges"><span data-ti="bolt"></span>Urges</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Wins -->
  <section class="ui-screen has-tabbar" id="wins" hidden>
    <div class="ui-scroll">
      <div class="qt-in">
        <div class="qt-top"><div><h1 class="ui-largetitle">Wins</h1><p id="w-sub"></p></div></div>
        <div class="qt-pick" id="pick-w" hidden></div>
        <div class="qt-wmoney" id="w-money"></div>
        <div class="qt-whealth" id="w-health"></div>
        <div id="w-none" hidden></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="wins"><span data-ti="trophy"></span>Wins</button>
      <button class="ui-tab" type="button" data-tab="urges"><span data-ti="bolt"></span>Urges</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Urges -->
  <section class="ui-screen has-tabbar" id="urges" hidden>
    <div class="ui-scroll">
      <div class="qt-in">
        <div class="qt-top"><div><h1 class="ui-largetitle">Urges</h1><p id="u-sub"></p></div></div>
        <div class="qt-pick" id="pick-u" hidden></div>
        <button class="ui-btn block qt-logu" type="button" id="u-log">Log an urge</button>
        <div id="u-body"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="wins"><span data-ti="trophy"></span>Wins</button>
      <button class="ui-tab on" type="button" data-tab="urges"><span data-ti="bolt"></span>Urges</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <div class="ui-scroll">
      <div class="qt-in">
        <div class="qt-top"><div><h1 class="ui-largetitle">Progress</h1><p id="p-sub"></p></div></div>
        <div class="qt-pick" id="pick-p" hidden></div>
        <div id="p-body"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="wins"><span data-ti="trophy"></span>Wins</button>
      <button class="ui-tab" type="button" data-tab="urges"><span data-ti="bolt"></span>Urges</button>
      <button class="ui-tab on" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Private to this phone" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Settings</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="qt-in">
        <div class="qt-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">What you're quitting</h3></div><div class="ui-list" id="set-items"></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Your goal</h3></div><div class="ui-pad"><div class="ui-seg" id="set-goal"><button type="button" data-v="30">30 days</button><button type="button" data-v="90">90 days</button><button type="button" data-v="180">6 months</button><button type="button" data-v="365">A year</button></div></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Money</h3></div><div class="ui-pad"><div class="ui-seg" id="set-cur"><button type="button" data-v="£">Pounds</button><button type="button" data-v="$">Dollars</button><button type="button" data-v="€">Euros</button></div></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="set-help"><span class="ui-row-main"><span class="ui-row-title">Helplines</span></span></button>
          <button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the health facts here come from</span></span></button>
          <button class="ui-row" type="button" id="set-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my history</span></span></button>
          <button class="ui-row" type="button" id="set-wipe" data-confirm="Your counters, slips, urges, pledges, steps and reasons. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="qt-note" style="margin-top:22px">What you save stays on this phone.<!--lines>--> When you talk it through, only what you type there is sent.<!--<lines--> Struggling? Samaritans are free, day or night, on <span style="white-space:nowrap"><a href="tel:116123">116 123</a>.</span> Under 19? Childline is on <a href="tel:08001111">0800 1111</a>.</p>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

</div>

<!-- start or change a counter -->
<div class="ui-sheet full" id="edit" hidden role="dialog" aria-label="What you're quitting">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-title">Start counting</h2><button class="ui-navbtn strong" type="button" id="e-save">Start</button></div>
  <div class="ui-sheet-body">
    <div class="ui-section" style="margin-top:8px" id="e-pre-sec"><div class="qt-epresets" id="e-pre"></div></div>
    <div class="ui-section" style="margin-top:16px"><div class="ui-list"><label class="ui-row"><span class="qt-preset" style="padding:0;box-shadow:none;background:none"><span class="ic" id="e-ic"></span></span><span class="ui-row-main"><input enterkeyhint="done" id="e-name" class="ui-plain" type="text" maxlength="32" autocomplete="off" placeholder="What are you quitting?" style="font:600 17px/22px var(--ui-font);width:100%;border:0;background:none;color:var(--ink);outline:none"></span></label></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Your aim</h3></div><div class="ui-pad"><div class="ui-seg" id="e-mode"><button type="button" data-v="quit" class="on">Stop completely</button><button type="button" data-v="cut">Cut down</button></div></div><p class="qt-note" id="e-safe" style="margin-top:12px" hidden></p></div>
    <div class="ui-section" style="margin-top:24px" id="e-when-sec"><div class="ui-section-head"><h3 class="ui-headline">When was the last time?</h3></div>
      <div class="ui-pad"><div class="ui-chips" id="e-when"><button class="ui-chip" type="button" data-v="now">Just now</button><button class="ui-chip" type="button" data-v="y">Yesterday</button><button class="ui-chip" type="button" data-v="pick">Pick a day</button></div></div>
      <div class="ui-pad" style="margin-top:10px" id="e-date-wrap" hidden><input class="ui-input" id="e-date" type="datetime-local"></div>
    </div>
    <div class="ui-section" style="margin-top:24px" id="e-lim-sec" hidden><div class="ui-section-head"><h3 class="ui-headline">Your limit</h3></div>
      <div class="qt-limit"><div><b id="e-lim">3</b><small id="e-lim-s">a day</small></div><div class="ui-stepper"><button type="button" id="e-lim-m" aria-label="Fewer"></button><button type="button" id="e-lim-p" aria-label="More"></button></div></div>
      <div class="ui-pad" style="margin-top:12px"><div class="ui-seg" id="e-limper"><button type="button" data-v="day" class="on">A day</button><button type="button" data-v="week">A week</button></div></div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">How much you used to have</h3><span class="ui-footnote">Optional</span></div>
      <div class="qt-cost">
        <label><span>How many</span><input enterkeyhint="done" class="ui-input" id="e-amt" type="number" inputmode="decimal" min="0" step="0.5" placeholder="e.g. 10"></label>
        <label><span>Of what</span><input enterkeyhint="done" class="ui-input" id="e-unit" type="text" maxlength="16" autocomplete="off" placeholder="cigarettes"></label>
      </div>
      <div class="ui-pad" style="margin-top:12px"><div class="ui-seg" id="e-per"><button type="button" data-v="day" class="on">A day</button><button type="button" data-v="week">A week</button></div></div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">What it cost you</h3><span class="ui-footnote" id="e-cost-per">A day, optional</span></div>
      <div class="qt-cost">
        <label><span id="e-cost-l">Money (£)</span><input enterkeyhint="done" class="ui-input" id="e-cost" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g. 6.50"></label>
        <label><span>Time (minutes)</span><input enterkeyhint="done" class="ui-input" id="e-mins" type="number" inputmode="numeric" min="0" step="5" placeholder="e.g. 45"></label>
      </div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Colour</h3></div><div class="qt-colors" id="e-colors"></div></div>
    <div class="ui-section" style="margin-top:36px" id="e-del-sec"><div class="ui-list"><button class="ui-row center" type="button" id="e-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Stop counting this</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- an urge, right now -->
<div class="ui-sheet full" id="sosb" hidden role="dialog" aria-label="Ride out the urge">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="s-close">Close</button><h2></h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body">
    <div id="s-now">
      <div class="qt-sosb">
        <h1>This will pass.</h1>
        <p>Urges rise, peak and fade. Breathe with the circle.</p>
        <div class="qt-breath"><i id="s-circle"></i><b id="s-word">Breathe in</b></div>
        <div class="qt-left" id="s-left">10:00</div>
        <div class="qt-leftl">to wait it out</div>
      </div>
      <div class="qt-whyline" id="s-why" hidden><small>Why you're doing this</small><p id="s-why-t"></p></div>
      <div class="qt-idea"><small>Try this now</small><p id="s-idea"></p><button class="ui-btn sm tinted" type="button" id="s-next">Another idea</button></div>
      <div class="qt-sosacts">
        <button class="ui-btn block" type="button" id="s-ok">I made it through</button>
        <!--lines>--><button class="ui-btn gray block" type="button" id="s-talk">Talk it through</button><!--<lines-->
        <button class="ui-btn plain block" type="button" id="s-slip">I gave in</button>
      </div>
      <p class="qt-help">Feeling unsafe or overwhelmed? Samaritans are free, day or night: <a href="tel:116123">116 123</a>.</p>
    </div>
    <div id="s-done" hidden>
      <div class="qt-after">
        <span id="s-badge"></span>
        <h1 id="s-done-t">You rode it out.</h1>
        <p id="s-done-s"></p>
      </div>
      <div class="qt-after-more">
        <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">How strong was it?</h3></div><div class="qt-scale" id="s-lvl"></div><div class="qt-scalel"><span>Mild</span><b id="s-lvl-w"></b><span>Very strong</span></div></div>
        <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">What helped?</h3><span class="ui-footnote">Pick any</span></div><div class="ui-pad"><div class="ui-chips" id="s-help"></div></div></div>
      </div>
      <div class="ui-pad" style="margin-top:24px"><button class="ui-btn block" type="button" id="s-fin">Done</button></div>
      <div style="height:20px"></div>
    </div>
  </div>
</div>

<!-- log an urge -->
<div class="ui-sheet full" id="ulog" hidden role="dialog" aria-label="Log an urge">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="u-cancel">Cancel</button><h2 id="u-title">An urge</h2><button class="ui-navbtn strong" type="button" id="u-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-section" style="margin-top:8px"><div class="ui-section-head"><h3 class="ui-headline">When</h3></div>
      <div class="ui-pad"><div class="ui-chips" id="u-when"><button class="ui-chip" type="button" data-v="now">Just now</button><button class="ui-chip" type="button" data-v="earlier">Earlier today</button><button class="ui-chip" type="button" data-v="pick">Another time</button></div></div>
      <div class="ui-pad" style="margin-top:10px" id="u-date-wrap" hidden><input class="ui-input" id="u-date" type="datetime-local"></div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">How strong was it?</h3></div><div class="qt-scale" id="u-lvl"></div><div class="qt-scalel"><span>Mild</span><b id="u-lvl-w"></b><span>Very strong</span></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">What set it off?</h3><span class="ui-footnote">Pick any</span></div><div class="ui-pad"><div class="ui-chips" id="u-trig"></div></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">How did it end?</h3></div><div class="ui-pad"><div class="ui-seg" id="u-out"><button type="button" data-v="rode" class="on">I rode it out</button><button type="button" data-v="slip">I gave in</button></div></div></div>
    <div class="ui-section" style="margin-top:24px" id="u-help-sec"><div class="ui-section-head"><h3 class="ui-headline">What helped?</h3><span class="ui-footnote">Pick any</span></div><div class="ui-pad"><div class="ui-chips" id="u-help"></div></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">A note</h3><span class="ui-footnote">Optional</span></div><div class="ui-pad"><textarea class="ui-input" id="u-note" rows="3" maxlength="400" placeholder="What was going on?" style="height:auto;padding-top:12px"></textarea></div></div>
    <div class="ui-section" style="margin-top:30px" id="u-del-sec" hidden><div class="ui-list"><button class="ui-row center" type="button" id="u-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete this urge</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- a slip -->
<div class="ui-sheet full" id="slip" hidden role="dialog" aria-label="A slip">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="l-cancel">Cancel</button><h2>A slip</h2><button class="ui-navbtn strong" type="button" id="l-save">Save</button></div>
  <div class="ui-sheet-body">
    <p class="qt-note" style="margin-top:6px" id="l-kind"></p>
    <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">When</h3></div>
      <div class="ui-pad"><div class="ui-chips" id="l-when"><button class="ui-chip" type="button" data-v="now">Just now</button><button class="ui-chip" type="button" data-v="earlier">Earlier today</button><button class="ui-chip" type="button" data-v="pick">Another time</button></div></div>
      <div class="ui-pad" style="margin-top:10px" id="l-date-wrap" hidden><input class="ui-input" id="l-date" type="datetime-local"></div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">What set it off?</h3><span class="ui-footnote">Pick any</span></div><div class="ui-pad"><div class="ui-chips" id="l-trig"></div></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">A note for next time</h3><span class="ui-footnote">Optional</span></div><div class="ui-pad"><textarea class="ui-input" id="l-note" rows="3" maxlength="400" placeholder="What would help next time?" style="height:auto;padding-top:12px"></textarea></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- the evening check-in -->
<div class="ui-sheet full" id="chk" hidden role="dialog" aria-label="Check in">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="c-cancel">Cancel</button><h2>Check in</h2><button class="ui-navbtn strong" type="button" id="c-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-section" style="margin-top:8px"><div class="ui-section-head"><h3 class="ui-headline" id="c-q">How did today go?</h3></div><div class="qt-how" id="c-how"></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">How do you feel?</h3></div><div class="qt-moods" id="c-mood"></div></div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Anything on your mind?</h3><span class="ui-footnote">Optional</span></div><div class="ui-pad"><textarea class="ui-input" id="c-note" rows="2" maxlength="600" placeholder="Only you will see this" style="height:auto;padding-top:12px"></textarea></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- a reason -->
<div class="ui-sheet" id="why-s" hidden role="dialog" aria-label="A reason">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="w-cancel">Cancel</button><h2 id="w-title">Why I'm quitting</h2><button class="ui-navbtn strong" type="button" id="w-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><textarea class="ui-input" id="w-text" rows="3" maxlength="140" placeholder="I want to be there for my kids" style="height:auto;padding-top:12px"></textarea></div>
    <button class="qt-photo" type="button" id="w-photo">Add a photo</button>
    <div class="ui-pad" style="margin-top:14px" id="w-del-wrap"><button class="ui-btn danger block" type="button" id="w-del">Delete this reason</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- something to put the money towards -->
<div class="ui-sheet" id="goal-s" hidden role="dialog" aria-label="Something to save for">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="g-cancel">Cancel</button><h2>Save for something</h2><button class="ui-navbtn strong" type="button" id="g-save">Save</button></div>
  <div class="ui-sheet-body">
    <p class="qt-note" style="margin-top:4px">Put the money you keep towards something you want.</p>
    <div class="ui-section" style="margin-top:18px"><div class="qt-cost">
      <label><span>What for</span><input enterkeyhint="done" class="ui-input" id="g-name" type="text" maxlength="32" autocomplete="off" placeholder="A weekend away"></label>
      <label><span id="g-price-l">Price (£)</span><input enterkeyhint="done" class="ui-input" id="g-price" type="number" inputmode="decimal" min="1" step="1" placeholder="e.g. 300"></label>
    </div></div>
    <div class="ui-pad" style="margin-top:18px" id="g-del-wrap"><button class="ui-btn gray block" type="button" id="g-del">Remove this goal</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- today's step -->
<div class="ui-sheet" id="step-s" hidden role="dialog" aria-label="Today's step">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="t-day">Step 1</h2><button class="ui-navbtn" type="button" id="t-close">Close</button></div>
  <div class="ui-sheet-body">
    <div class="qt-dayh"><b id="t-text"></b><span id="t-why"></span></div>
    <div class="ui-pad" style="margin-top:22px"><button class="ui-btn block" type="button" id="t-done">I've done this</button></div>
    <p class="qt-note" style="margin-top:14px;text-align:center" id="t-left"></p>
    <div style="height:20px"></div>
  </div>
</div>

<!--lines>--><!-- talk it through -->
<div class="ui-sheet full" id="coach" hidden role="dialog" aria-label="Talk it through">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Talk it through</h2><button class="ui-navbtn" type="button" id="k-close">Close</button></div>
  <div class="ui-sheet-body" id="k-body">
    <div class="qt-chat" id="k-chat"></div>
    <div class="qt-prompts" id="k-prompts"></div>
    <p class="qt-aisay">Only what you type here is sent to Claude, nothing you have saved. Anthropic deletes what we send within 30 days. Written by AI, so it can be wrong. Not medical advice. Feeling unsafe? Samaritans are free, day or night: <a href="tel:116123">116 123</a>.</p>
    <div class="qt-compose"><textarea enterkeyhint="send" id="k-in" rows="1" maxlength="500" placeholder="Say what's going on"></textarea><button type="button" id="k-send" aria-label="Send"></button></div>
  </div>
</div><!--<lines-->

<!-- people to talk to -->
<div class="ui-sheet" id="help-s" hidden role="dialog" aria-label="Helplines">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Support</h2><button class="ui-navbtn" type="button" id="h-close">Close</button></div>
  <div class="ui-sheet-body">
    <p class="qt-note" style="margin-top:4px">Free, confidential, and there to help. You don't have to be in crisis to call.</p>
    <!-- Each number checked on its own service's page on 22 December 2026. They stand in the page as they are, never put together by code. -->
    <div class="ui-section" style="margin-top:16px"><div class="ui-list" id="h-list">
      <a class="ui-row" data-for="smoke vape" href="tel:03001231044"><span class="ui-row-main"><span class="ui-row-title">National Smokefree Helpline</span><span class="ui-row-sub">Free advice in England</span></span><span class="ui-row-value qt-tel">0300 123 1044</span></a>
      <a class="ui-row" data-for="smoke vape" href="tel:0800848484"><span class="ui-row-main"><span class="ui-row-title">Quit Your Way</span><span class="ui-row-sub">Free advice in Scotland</span></span><span class="ui-row-value qt-tel">0800 84 84 84</span></a>
      <a class="ui-row" data-for="smoke vape" href="tel:08000852219"><span class="ui-row-main"><span class="ui-row-title">Help Me Quit</span><span class="ui-row-sub">Free advice in Wales</span></span><span class="ui-row-value qt-tel">0800 085 2219</span></a>
      <a class="ui-row" data-for="drink" href="tel:03001231110"><span class="ui-row-main"><span class="ui-row-title">Drinkline</span><span class="ui-row-sub">Free. Weekdays 9am to 8pm, weekends 11am to 4pm</span></span><span class="ui-row-value qt-tel">0300 123 1110</span></a>
      <a class="ui-row" data-for="weed" href="tel:03001236600"><span class="ui-row-main"><span class="ui-row-title">FRANK</span><span class="ui-row-sub">Honest information about drugs, any time</span></span><span class="ui-row-value qt-tel">0300 123 6600</span></a>
      <a class="ui-row" data-for="gamble" href="tel:08088020133"><span class="ui-row-main"><span class="ui-row-title">National Gambling Helpline</span><span class="ui-row-sub">Free, any time of day or night</span></span><span class="ui-row-value qt-tel">0808 8020 133</span></a>
      <a class="ui-row" href="tel:116123"><span class="ui-row-main"><span class="ui-row-title">Samaritans</span><span class="ui-row-sub">Free, any time, about anything</span></span><span class="ui-row-value qt-tel">116 123</span></a>
      <a class="ui-row" href="tel:08001111"><span class="ui-row-main"><span class="ui-row-title">Childline</span><span class="ui-row-sub">Free, if you're under 19</span></span><span class="ui-row-value qt-tel">0800 1111</span></a>
    </div></div>
    <p class="qt-note" style="margin-top:16px">In danger right now? Call <span style="white-space:nowrap"><a href="tel:999">999</a>.</span> Outside the UK, call your local emergency number.</p>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a milestone reached -->
<div class="ui-sheet" id="cele" hidden role="dialog" aria-label="A milestone">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body">
    <div class="qt-cele"><span id="m-art"></span><h1 id="m-t"></h1><p id="m-s"></p><button class="ui-btn block" type="button" id="m-ok">Keep going</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a day -->
<div class="ui-sheet" id="day-s" hidden role="dialog" aria-label="A day">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2></h2><button class="ui-navbtn" type="button" id="d-close">Close</button></div>
  <div class="ui-sheet-body">
    <div class="qt-dayh"><b id="d-t"></b><span id="d-s"></span></div>
    <div class="ui-section" style="margin-top:16px"><div class="ui-list" id="d-list"></div></div>
    <div class="ui-pad" style="margin-top:16px" id="d-act"></div>
    <div style="height:20px"></div>
  </div>
</div>
<!-- where the health facts here come from (22 December 2026). The pages are named in the list below it, and our own page opens them:
     their addresses are in src/lib/sources.ts, never in here -->
<div class="ui-sheet" id="sh-src" hidden role="dialog" aria-label="Sources">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Sources</h2><button class="ui-navbtn strong" type="button" id="src-close">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad" id="src-say" style="margin:0 0 12px"></p><div class="ui-list" id="src-list"></div><div style="height:20px"></div></div>
</div>
<script type="application/json" id="ui-sources">
[
{"id":"nhs-quit-smoking","by":"NHS Better Health","title":"Quit smoking","for":"What happens from 20 minutes to 10 years after your last cigarette"},
{"id":"nhs-quit-benefits","by":"NHS Better Health","title":"Benefits of quitting smoking","for":"15 years after your last cigarette"},
{"id":"nhs-nicotine","by":"NHS Better Health","title":"Managing nicotine withdrawal symptoms","for":"When withdrawal starts, peaks and ends"},
{"id":"acuk-break","by":"Alcohol Change UK","title":"What happens to your body when you take a break from alcohol?","for":"One week to one month without alcohol, and when stopping suddenly is dangerous"},
{"id":"nhs-alcohol-support","by":"NHS","title":"Alcohol support","for":"Getting help first if you depend on alcohol, and Drinkline"},
{"id":"rcpsych-cannabis","by":"Royal College of Psychiatrists","title":"Cannabis and mental health","for":"When withdrawal starts and how long it lasts"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'quit:v1';
  var MIN = 6e4, HR = 36e5, DAY = 864e5, WEEK = 7 * DAY, MONTH = 30.44 * DAY, YEAR = 365.25 * DAY;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  /*lines>*/
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  /*<lines*/
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var plural = function (n, w, ws) { return n.toLocaleString('en-GB') + ' ' + (n === 1 ? w : ws || w + 's'); };
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var day0 = function (t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var niceY = function (t) { return nice(t, { day: 'numeric', month: 'short', year: 'numeric' }); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var localInput = function (t) { var d = new Date(t - new Date(t).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
  var ago = function (t) {
    var ms = Date.now() - t;
    if (ms < HR) return Math.max(1, Math.round(ms / MIN)) + ' min ago';
    if (day0(t) === day0(Date.now())) return 'Today, ' + clock(t);
    if (day0(t) === day0(Date.now() - DAY)) return 'Yesterday, ' + clock(t);
    return nice(t) + ', ' + clock(t);
  };
  var COLORS = ['#5b4bdb', '#1f9d6b', '#e5508a', '#f27a2b', '#0fa3b5', '#d99a00', '#8a6a52', '#4c8f3a'];
  var PRESETS = [
    { n: 'Vaping', i: 'nosmoke', c: '#0fa3b5', k: 'vape', u: 'pods' }, { n: 'Smoking', i: 'nosmoke', c: '#8a6a52', k: 'smoke', u: 'cigarettes' },
    { n: 'Drinking', i: 'glass', c: '#d99a00', k: 'drink', u: 'drinks' }, { n: 'Porn', i: 'phone', c: '#5b4bdb', k: 'porn', u: '' },
    { n: 'Social media', i: 'phone', c: '#e5508a', k: 'social', u: '' }, { n: 'Gambling', i: 'game', c: '#1f9d6b', k: 'gamble', u: 'bets' },
    { n: 'Weed', i: 'leaf', c: '#4c8f3a', k: 'weed', u: 'joints' }, { n: 'Sugar', i: 'cup', c: '#f27a2b', k: 'sugar', u: 'treats' }
  ];
  // Three of them are offered only to somebody grown up (data-who: the phone's word on our own page, lib/host.ts), and never on a page it says
  // nothing about. Whoever types one is helped all the same (22 December 2026).
  var who = root.getAttribute('data-who');
  var OFFER = PRESETS.filter(function (p) { return who === 'grown' || ['porn', 'gamble', 'weed'].indexOf(p.k) < 0; });
  function kindOf(name) {
    var n = String(name || '').toLowerCase();
    if (/weed|cannabis|marijuana|\\bthc\\b|joint|spliff|\\bbud\\b/.test(n)) return 'weed';
    if (/vap|e-?cig|juul|elf ?bar|\\bpods?\\b/.test(n)) return 'vape';
    if (/smok|cig|tobacco|rollie|roll-up|\\bfags?\\b/.test(n)) return 'smoke';
    if (/drink|alcohol|booze|beer|wine|spirits|vodka|sober|pints?\\b/.test(n)) return 'drink';
    if (/porn|nofap|\\bfap/.test(n)) return 'porn';
    if (/social|insta|tiktok|snapchat|scroll|youtube|twitter|reddit|phone|screen/.test(n)) return 'social';
    if (/gambl|\\bbet|casino|slots?\\b|poker|lotter/.test(n)) return 'gamble';
    if (/sugar|sweets|chocolate|fizzy|soda|candy|dessert/.test(n)) return 'sugar';
    return 'other';
  }
  var FREE = { vape: 'Vape free for', smoke: 'Smoke free for', drink: 'Alcohol free for', porn: 'Porn free for', social: 'Off social media for', gamble: 'Bet free for', weed: 'Weed free for', sugar: 'Sugar free for' };
  var lower = function (n) { return /[A-Z]/.test(n.slice(1)) ? n : n.toLowerCase(); };
  var freeLab = function (it) { return FREE[it.kind] || 'Free from ' + lower(it.name) + ' for'; };
  var TRIGGERS = ['Stress', 'Boredom', 'Alone', 'Late at night', 'Tired', 'Friends', 'After drinking', 'Arguing', 'In bed', 'Feeling low', 'Celebrating', 'Habit'].filter(function (t) { return who !== 'young' || t !== 'After drinking'; });
  var HELPS = ['Breathing', 'Waiting it out', 'My reasons', 'Going for a walk', 'Water', 'Texting someone', 'Leaving the room', 'Music', 'Eating something', 'Talking it through'];
  var IDEAS = [
    'Put your phone in another room for 20 minutes.', 'Drink a big glass of cold water, slowly.', 'Go for a walk round the block, even a short one.',
    'Text someone you trust. You don\\'t have to say why.', 'Do 20 press-ups or squats, right now.', 'Splash your face with cold water.',
    'Write down what you\\'re feeling, exactly as it is.', 'Leave the room you\\'re in. Change where you are.', 'Eat something: an apple, a handful of nuts.',
    'Put on a song you love and listen to the whole thing.', 'Tidy one small thing: a drawer, your desk.', 'Name five things you can see and four you can hear.'
  ];
  var MS = [[1, '1 day'], [3, '3 days'], [7, '1 week'], [14, '2 weeks'], [30, '1 month'], [60, '2 months'], [90, '90 days'], [180, '6 months'], [365, '1 year'], [730, '2 years']];
  var MOODS = [['Rough', 1], ['Low', 2], ['Okay', 3], ['Good', 4], ['Great', 5]];
  var LVL = function (n) { return n >= 9 ? 'Very strong' : n >= 7 ? 'Strong' : n >= 4 ? 'Manageable' : 'Mild'; };
  var LVC = function (n) { return n >= 9 ? '#d64545' : n >= 7 ? '#ef7d2f' : n >= 4 ? '#d6a21e' : '#1f9d6b'; };
  // What happens after stopping, and when: each line in our own words from the page named for it in Sources, checked on 22 December
  // 2026, and nothing that is not on that page (lines about 2 weeks without nicotine, and 4 days and a month without cannabis,
  // went). A range keeps its start as the third item, so its bar fills across the whole range.
  var HEALTH = {
    smoke: { src: 'What the NHS says happens after you stop smoking. A guide, not a measure of your own body: everyone is different. Not medical advice.', list: [
      [20 * MIN, '20 minutes', 'Your pulse is already starting to go back to normal.'],
      [8 * HR, '8 hours', 'The carbon monoxide in your blood has halved, and your oxygen levels are recovering.'],
      [2 * DAY, '2 days', 'The carbon monoxide in your blood is down to a non-smoker\\'s level. Your lungs are clearing out mucus, and taste and smell are improving.'],
      [3 * DAY, '3 days', 'Breathing may feel easier as your airways relax, and your energy goes up.'],
      [12 * WEEK, '2 to 12 weeks', 'Your circulation improves, so blood gets to your heart and muscles better.', 2 * WEEK],
      [9 * MONTH, '3 to 9 months', 'Coughs, wheezing and trouble breathing ease as your lungs work better, by up to 10%.', 3 * MONTH],
      [YEAR, '1 year', 'Your risk of a heart attack is half a smoker\\'s.'],
      [10 * YEAR, '10 years', 'Your risk of dying from lung cancer is half a smoker\\'s.'],
      [15 * YEAR, '15 years', 'Your risk of a heart attack is the same as someone who has never smoked.']
    ] },
    vape: { src: 'What the NHS says about coming off nicotine, on a page written for people who smoke. A guide, not a measure of your own body: everyone is different. Not medical advice.', list: [
      [DAY, 'The first day', 'Withdrawal can start within a few hours: cravings, feeling restless, irritable or low, and trouble sleeping.'],
      [3 * DAY, '3 days', 'Symptoms are usually strongest in the first week, above all in these first 3 days.'],
      [4 * WEEK, '3 to 4 weeks', 'How long withdrawal lasts on average. For some people it is longer.', 3 * WEEK]
    ] },
    drink: { safe: true, src: 'What Alcohol Change UK says happens in a month without alcohol. A guide, not a measure of your own body: everyone is different. Not medical advice.', list: [
      [WEEK, '1 week', 'You may have more energy, find it easier to concentrate, and see brighter skin.'],
      [2 * WEEK, '2 weeks', 'You may have less heartburn, think more clearly and get up more easily.'],
      [3 * WEEK, '3 weeks', 'You may notice your short-term memory and focus improving, and may lose some weight.'],
      [4 * WEEK, '1 month', 'Blood pressure, cholesterol and the risk of diabetes come down, and sleep can be better.']
    ] },
    weed: { src: 'What the Royal College of Psychiatrists says about stopping cannabis after using it often. A guide, not a measure of your own body: everyone is different. Not medical advice.', list: [
      [2 * DAY, '1 to 2 days', 'Withdrawal can start: trouble sleeping, feeling anxious, irritable, restless or low, and less appetite.', DAY],
      [WEEK, '1 week', 'It is probably strongest in this first week.'],
      [2 * WEEK, '2 weeks', 'Withdrawal can last around this long.']
    ] }
  };
  var SAFE_DRINK = 'If you depend on alcohol, or drink heavily every day, stopping suddenly can be dangerous. Before you stop, talk to your GP or call Drinkline free on <a href="tel:03001231110">0300 123 1110</a>.';
  // Thirty small steps, one a day from the day they started. Our own words.
  var STEPS = [
    ['Tell one person you trust that you\\'re stopping.', 'Saying it out loud makes it real, and gives you someone to text when it gets hard.'],
    ['Get rid of what\\'s left. Bin it, delete it or block it.', 'Every reminder you remove is one less decision to make later.'],
    ['Write down your three biggest triggers.', 'When you know what sets an urge off, you can plan for it.'],
    ['Plan what you\\'ll do instead when each one comes.', 'A plan made now is easier to follow than a choice made in the moment.'],
    ['Keep a bottle of water with you today.', 'Something to sip gives your hands and mouth a job when an urge comes.'],
    ['Go for a 15-minute walk at the time an urge usually comes.', 'It breaks the routine the urge is tied to.'],
    ['One week. Treat yourself with some of what you\\'ve kept.', 'You\\'ve earned this one.'],
    ['Change one part of the routine that leads to it.', 'A different route, seat or order of things can quietly remove a trigger.'],
    ['Save a helpline number in your phone.', 'It\\'s easier to call when the number is already there.'],
    ['Write a note to yourself for your next hard moment.', 'Your own words, from a calm moment, can carry you through a rough one.'],
    ['Notice one thing that\\'s already easier.', 'Small wins are easy to miss. Spotting them keeps you going.'],
    ['Keep your hands busy when you\\'d normally reach for it.', 'Busy hands make the habit harder to slip back into.'],
    ['Make tonight\\'s plan before tonight comes.', 'If evenings are hard for you, decide now how you\\'ll spend this one.'],
    ['Two weeks. Tell your person how it\\'s going.', 'Sharing progress builds support, and reminds you how far you\\'ve come.'],
    ['Clear your phone of anything that pulls you back.', 'Apps, chats and accounts tied to the habit make it easier to start again.'],
    ['Go to bed half an hour earlier tonight.', 'A good night makes tomorrow easier to face.'],
    ['Practise the breathing before you need it.', 'It comes more easily in the moment if you\\'ve done it before.'],
    ['Think of one hard place, and plan how you\\'ll get through it.', 'Parties, the pub, a friend\\'s house: knowing your plan makes them easier.'],
    ['Cook or eat something you really enjoy.', 'Pleasure from something else helps fill the gap.'],
    ['Decide what the money you\\'ve kept is for.', 'Money with a purpose is easier to keep.'],
    ['Three weeks. Look back at your first day.', 'Seeing how far you\\'ve come makes going back less tempting.'],
    ['Learn your early signs, and act on the first one.', 'An urge is easier to stop at the start than at its peak.'],
    ['Do something kind for someone else today.', 'It takes your mind off yourself for a while.'],
    ['Spend some time outside in daylight.', 'A change of air, and something else to look at.'],
    ['Name the feeling under your last urge.', 'Bored, lonely, stressed? Naming it tells you what you actually need.'],
    ['Plan something to look forward to this weekend.', 'Something good ahead makes today easier to get through.'],
    ['Have a whole evening without your phone.', 'A quiet evening shows you how much time and calm you\\'ve won back.'],
    ['Four weeks. Tell your person how far you\\'ve come.', 'Four weeks is a real achievement. Let someone celebrate it with you.'],
    ['Write down what you want the next month to look like.', 'A clear picture of what\\'s next keeps you going.'],
    ['One month. Write down what\\'s different, and keep it.', 'On a hard day, this is the proof that it\\'s worth it.']
  ];

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.items);
  if (fresh) S = { items: [], cur: '' };
  ['slips', 'urges', 'uses', 'pledges', 'checks', 'goals', 'steps', 'seen'].forEach(function (k) { S[k] = S[k] || {}; });
  S.reasons = S.reasons || []; S.goal = S.goal || 90; S.money = S.money || '£';
  var save = function () { UI.store.set(KEY, S); };
  var money = function (n, whole) { n = Math.max(0, n || 0); return S.money + (whole || n >= 1000 ? Math.round(n).toLocaleString('en-GB') : n.toFixed(2)); };
  // An older version kept urges as bare times, and counters without a kind or an aim.
  var older = !fresh && S.v !== 2;
  S.items.forEach(function (it) {
    if (!it.kind) it.kind = kindOf(it.name);
    if (!it.mode) it.mode = 'quit';
    if (!it.per) it.per = 'day';
    if (!it.stepFrom) it.stepFrom = it.start;
    var u = S.urges[it.id];
    if (Array.isArray(u)) S.urges[it.id] = u.map(function (x) { return typeof x === 'number' ? { t: x, out: 'rode' } : x; });
  });
  S.v = 2;
  // What they typed in while the app was being made (window.host.imported): each row a thing they are quitting, counted from now.
  if (fresh && host && Array.isArray(host.imported)) {
    host.imported.forEach(function (list) { (list && list.rows || []).forEach(function (r) {
      var n = String(r.name || r.title || r.what || Object.values(r)[0] || '').trim().slice(0, 32); if (!n) return;
      var p = PRESETS.filter(function (x) { return x.n.toLowerCase() === n.toLowerCase(); })[0], now = Date.now();
      S.items.push({ id: uid(), name: n, icon: p ? p.i : 'target', color: p ? p.c : COLORS[S.items.length % COLORS.length], kind: p ? p.k : kindOf(n), mode: 'quit', start: now, since: now, stepFrom: now, per: 'day', cost: 0, mins: 0, amount: 0, unit: p ? p.u : '' });
    }); });
    if (S.items.length) S.cur = S.items[0].id;
  }
  if (fresh && !S.items.length && root.getAttribute('data-demo') === '1') demo();

  function demo() {
    var now = Date.now(), m = function (d, h) { return now - d * DAY - (h || 0) * HR; };
    var a = { id: uid(), name: 'Vaping', icon: 'nosmoke', color: '#0fa3b5', kind: 'vape', mode: 'quit', start: m(61), since: m(23, 8.48), stepFrom: m(23, 8.48), per: 'day', cost: 4.5, mins: 40, amount: 1.5, unit: 'pods' };
    S.items.push(a); S.cur = a.id;
    S.slips[a.id] = [{ t: m(41, 3), trig: ['Stress', 'Late at night'], note: 'Exam week. Keep the charger out of my room.' }, { t: a.since, trig: ['Friends', 'After drinking'], note: '' }];
    var lv = [6, 8, 5, 7, 4, 6, 3, 5, 4, 3, 2, 3], hr = [21, 14, 22, 9, 23, 16, 21, 13, 22, 20, 15, 22], tg = [['Stress'], ['Boredom'], ['Late at night', 'In bed'], ['Habit'], ['Friends'], ['Stress', 'Tired'], ['Late at night'], ['Boredom'], ['In bed'], ['Friends'], ['Boredom'], ['Late at night']];
    var hp = [['Breathing'], ['Going for a walk'], ['Breathing', 'My reasons'], ['Water'], ['Texting someone'], ['Breathing'], ['Music'], ['Going for a walk'], ['Breathing'], ['Leaving the room'], ['Water'], ['Breathing', 'Waiting it out']];
    S.urges[a.id] = [1, 2, 3, 4, 6, 7, 9, 11, 13, 16, 19, 22].map(function (d, i) { var t = day0(now - d * DAY) + hr[i] * HR; return { t: t, lvl: lv[i], trig: tg[i], helped: hp[i], out: 'rode' }; });
    S.urges[a.id].push({ t: a.since - 20 * MIN, lvl: 9, trig: ['Friends', 'After drinking'], helped: [], out: 'slip' });
    for (var i = 0; i < 22; i++) { var k = ymd(new Date(now - i * DAY)); if (i !== 6 && i !== 13) S.pledges[k] = day0(now - i * DAY) + 8 * HR + 4 * MIN; if (i > 0 && i < 16) S.checks[k] = { how: i % 5 === 0 ? 'urge' : 'free', mood: [4, 3, 4, 5, 3, 4, 2, 4, 5, 4, 3, 4, 5, 4, 3][i - 1] }; }
    S.reasons = [{ id: uid(), text: 'Breathe properly on the five-a-side pitch again' }, { id: uid(), text: 'Save for the Lisbon trip in June' }, { id: uid(), text: 'Not owing anything to a little plastic stick' }];
    S.goals[a.id] = { name: 'Lisbon in June', price: 450 };
    S.steps[a.id] = {}; for (var s = 1; s <= 23; s++) if (s !== 9 && s !== 17) S.steps[a.id][s] = m(24 - s, -10);
    // a second counter, cutting down rather than stopping
    var b = { id: uid(), name: 'Drinking', icon: 'glass', color: '#d99a00', kind: 'drink', mode: 'cut', start: day0(m(34)) + 9 * HR, since: day0(m(34)) + 9 * HR, stepFrom: m(34), per: 'week', cost: 60, mins: 0, amount: 20, unit: 'drinks', limit: 2, limitPer: 'day' };
    S.items.push(b);
    S.uses[b.id] = [];
    [1, 0, 2, 1, 0, 0, 2, 3, 1, 0, 2, 0, 1, 2, 0, 0, 1, 3, 0, 2, 1, 0, 0, 2, 1, 0, 1, 2, 0, 0, 3, 1, 0, 2].forEach(function (n, d) { for (var j = 0; j < n; j++) S.uses[b.id].push({ t: day0(now - d * DAY) + (d ? 19 + j : 10 + j * .5) * HR, n: 1 }); });
    S.urges[b.id] = [{ t: day0(now - 2 * DAY) + 20 * HR, lvl: 6, trig: ['Friends'], helped: ['Water'], out: 'rode' }, { t: day0(now - 7 * DAY) + 21 * HR, lvl: 8, trig: ['Celebrating'], helped: [], out: 'slip' }];
  }

  /* ---------- working things out ---------- */
  var item = function (id) { return S.items.filter(function (x) { return x.id === (id || S.cur); })[0] || S.items[0] || null; };
  var slips = function (it) { return (S.slips[it.id] = S.slips[it.id] || []); };
  var urges = function (it) { return (S.urges[it.id] = S.urges[it.id] || []); };
  var uses = function (it) { return (S.uses[it.id] = S.uses[it.id] || []); };
  var cut = function (it) { return it.mode === 'cut'; };
  function sinceOf(it) { var t = it.since || it.start; slips(it).forEach(function (s) { if (s.t > t && s.t <= Date.now()) t = s.t; }); return t; }
  function runs(it) { // every stretch free, from the start, broken by slips
    var ts = slips(it).map(function (s) { return s.t; }).filter(function (t) { return t > it.start && t <= Date.now(); }).sort(function (a, b) { return a - b; });
    var out = [], from = it.start; ts.forEach(function (t) { if (t > from) out.push({ from: from, to: t }); from = Math.max(from, t); });
    var since = Math.max(from, sinceOf(it));
    if (since > from) out.push({ from: from, to: since });
    out.push({ from: since, to: Date.now(), now: true });
    return out.map(function (r) { r.ms = r.to - r.from; return r; });
  }
  var best = function (it) { return Math.max.apply(null, runs(it).map(function (r) { return r.ms; })); };
  var slipDays = function (it) { var o = {}; slips(it).forEach(function (s) { if (s.t >= day0(it.start)) o[ymd(new Date(s.t))] = 1; }); return o; };
  var dayGap = function (a, b) { return Math.round((day0(a) - day0(b)) / DAY); };
  var totalFree = function (it) { var days = dayGap(Date.now(), it.start) + 1; return Math.max(0, days - Object.keys(slipDays(it)).length); };
  var freeTime = function (it) { return Math.max(0, Date.now() - it.start - Object.keys(slipDays(it)).length * DAY); };
  var split = function (ms) { ms = Math.max(0, ms); return { d: Math.floor(ms / DAY), h: Math.floor(ms % DAY / HR), m: Math.floor(ms % HR / 6e4), s: Math.floor(ms % 6e4 / 1e3) }; };
  var nextMs = function (days) { for (var i = 0; i < MS.length; i++) if (MS[i][0] > days) return MS[i]; return null; };
  var perDay = function (it, v) { return (+v || 0) / (it.per === 'week' ? 7 : 1); };
  var costDay = function (it) { return perDay(it, it.cost); };
  var amtDay = function (it) { return perDay(it, it.amount); };
  var unitWord = function (it) { return String(it.unit || '').trim() || (PRESETS.filter(function (p) { return p.k === it.kind; })[0] || {}).u || 'times'; };
  // Cutting down: what they had on a day or in a week, against their limit.
  var usedOn = function (it, k) { return uses(it).reduce(function (a, u) { return a + (ymd(new Date(u.t)) === k ? u.n || 1 : 0); }, 0); };
  var monday = function (t) { var d = new Date(day0(t)); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); };
  var usedWeek = function (it, t) { var a = monday(t), b = monday(a + 8 * DAY); return uses(it).reduce(function (s, u) { return s + (u.t >= a && u.t < b ? u.n || 1 : 0); }, 0); };
  var usedNow = function (it) { return it.limitPer === 'week' ? usedWeek(it, Date.now()) : usedOn(it, ymd()); };
  var addDays = function (t, n) { var d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
  function cutRun(it) { // days in a row within the limit, today counting while it still is
    var first = day0(it.start), t = day0(Date.now()), n = 0;
    if (it.limitPer === 'week') {
      var w = monday(t);
      if (usedWeek(it, w) > it.limit) return 0;
      n = dayGap(t, w) + 1;
      for (w = addDays(w, -7); addDays(w, 6) >= first; w = addDays(w, -7)) { if (usedWeek(it, w) > it.limit) break; n += w < first ? dayGap(addDays(w, 7), first) : 7; }
      return n;
    }
    for (; t >= first; t = addDays(t, -1)) { if (usedOn(it, ymd(new Date(t))) > it.limit) break; n++; }
    return n;
  }
  var runDays = function (it) { return cut(it) ? cutRun(it) : Math.floor((Date.now() - sinceOf(it)) / DAY); };
  function passed(it) { var d = runDays(it), p = 0; MS.forEach(function (x) { if (x[0] <= d) p = x[0]; }); return p; }
  function kept(it) { // money, time and units kept, from the day they started
    if (cut(it)) {
      var base = amtDay(it), price = base > 0 ? costDay(it) / base : 0, out = { money: 0, units: 0, mins: 0 }, first = day0(it.start), today = day0(Date.now());
      if (!(base > 0)) return out;
      for (var t = first; t <= today; t = addDays(t, 1)) {
        var share = t === today ? (Date.now() - today) / DAY : 1, saved = Math.max(0, base * share - usedOn(it, ymd(new Date(t))));
        out.units += saved; out.money += saved * price; out.mins += (it.mins || 0) * saved / base;
      }
      return out;
    }
    var days = freeTime(it) / DAY;
    return { money: costDay(it) * days, units: amtDay(it) * days, mins: (it.mins || 0) * days };
  }
  var hoursText = function (mins) { return mins >= 60 * 48 ? Math.round(mins / 60 / 24) + ' days' : mins >= 60 ? Math.round(mins / 60) + ' h' : Math.round(mins) + ' min'; };
  var health = function (it) { return !cut(it) && UI.on('health') ? HEALTH[it.kind] || null : null; };
  function stepNo(it) { return dayGap(Date.now(), it.stepFrom || it.start) + 1; }
  var stepsDone = function (it) { return (S.steps[it.id] = S.steps[it.id] || {}); };
  var countDone = function (it) { return Object.keys(stepsDone(it)).filter(function (k) { return +k <= 30; }).length; };

  /* ---------- the drawings, made for this app ---------- */
  // The night sky over the hills. The road climbs towards their goal, the walker shows how far along they are, flags mark
  // the milestones on the way, and the sun rises as they get nearer. Words sit in the open sky on the left.
  function sky(f, flags) {
    f = clamp(f, 0, 1);
    var sy = 312 - f * 176, glow = .28 + f * .55, star = .8 - f * .5;
    var stars = [[22, 40, 1.2], [64, 92, .8], [108, 30, 1], [150, 70, .7], [196, 26, 1.1], [236, 84, .8], [280, 44, 1], [330, 76, .9], [40, 150, .8], [122, 128, .7], [214, 140, .9], [312, 130, .8], [176, 186, .6], [86, 206, .7]];
    return '<svg class="sky" viewBox="0 0 360 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
      '<linearGradient id="qs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151036"/><stop offset=".46" stop-color="#2b2166"/><stop offset=".76" stop-color="#5c3483"/><stop offset="1" stop-color="' + (f > .5 ? '#e48a6e' : '#b8597b') + '"/></linearGradient>' +
      '<radialGradient id="qg" cx="292" cy="' + sy + '" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf70" stop-opacity="' + glow + '"/><stop offset=".55" stop-color="#ff9b54" stop-opacity="' + (glow * .35) + '"/><stop offset="1" stop-color="#ff9b54" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="360" height="400" fill="url(#qs)"/><rect width="360" height="400" fill="url(#qg)"/>' +
      stars.map(function (s, i) { return '<circle' + (i % 3 === 0 ? ' class="ui-twinkle" style="animation-delay:-' + (i * .7).toFixed(1) + 's"' : '') + ' cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#fff" opacity="' + star.toFixed(2) + '"/>'; }).join('') +
      '<circle cx="292" cy="' + sy + '" r="31" fill="#ffcf70"/><circle cx="292" cy="' + sy + '" r="23" fill="#ffe6ad"/>' +
      '<path d="M0 296 C46 282 96 280 144 290 S236 272 284 286 S338 280 360 272 V400 H0Z" fill="#3a2870"/>' +
      '<path d="M246 285l9-15 9 15zM262 287l7-11 7 11z" fill="#2d1f5f"/>' +
      '<path d="M0 322 C70 300 132 312 192 318 S302 300 360 306 V400 H0Z" fill="#281c57"/>' +
      '<path d="M300 306l10-17 10 17zM318 308l8-13 8 13zM40 318l9-15 9 15zM56 320l7-11 7 11z" fill="#1e1547"/>' +
      '<path d="M0 352 C80 334 150 346 220 350 S318 340 360 334 V400 H0Z" fill="#191240"/>' +
      '<path class="qt-road" d="M30 392 C126 382 62 352 152 340 S244 318 284 300" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/>' +
      '<path d="M30 392 C126 382 62 352 152 340 S244 318 284 300" fill="none" stroke="#ffcf70" stroke-width="3.5" stroke-linecap="round" pathLength="100" stroke-dasharray="' + (f * 100).toFixed(2) + ' 200"/>' +
      (flags || []).map(function (fl) { return '<g class="qt-flag" data-at="' + fl.f.toFixed(4) + '"><path d="M0 0V-14" stroke="' + (fl.on ? '#ffcf70' : 'rgba(255,255,255,.55)') + '" stroke-width="1.6" stroke-linecap="round"/><path d="M0 -14l9 3.5-9 3.5z" fill="' + (fl.on ? '#ffcf70' : 'rgba(255,255,255,.55)') + '"/></g>'; }).join('') +
      '<g class="qt-walker"><circle class="ui-breathe" r="11" fill="none" stroke="#ffcf70" stroke-width="2.2" opacity=".75"/><circle r="5.5" fill="#fff"/></g></svg>';
  }
  function placeRoad(svg, f) { // the walker and the flags go where they are along the road, measured on the drawing itself
    var road = svg && svg.querySelector('.qt-road'); if (!road || !road.getTotalLength) return;
    var L = road.getTotalLength(), at = function (g, k) { var p = road.getPointAtLength(L * clamp(k, 0, 1)); g.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')'); };
    svg.querySelectorAll('.qt-flag').forEach(function (g) { at(g, +g.getAttribute('data-at')); });
    var w = svg.querySelector('.qt-walker'); if (w) at(w, f);
  }
  function firstArt() {
    return '<svg viewBox="0 0 360 190" width="100%" height="190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1748"/><stop offset=".7" stop-color="#5c3483"/><stop offset="1" stop-color="#e07a6f"/></linearGradient></defs>' +
      '<rect width="360" height="190" fill="url(#fa)"/><circle class="ui-breathe" cx="250" cy="170" r="64" fill="#ffcf70" opacity=".25"/><circle cx="250" cy="170" r="36" fill="#ffcf70"/><circle cx="250" cy="170" r="27" fill="#ffe6ad"/>' +
      '<path d="M0 158 C70 142 120 152 180 158 S290 144 360 136 V190 H0Z" fill="#2b1f5c"/><path d="M0 176 C90 166 160 178 220 180 S310 172 360 168 V190 H0Z" fill="#191240"/>' +
      '<path d="M24 190 C90 182 60 168 130 162 S200 152 232 150" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 8"/><circle cx="26" cy="189" r="5" fill="#fff"/>' +
      '<g fill="#fff" opacity=".8"><circle class="ui-twinkle" cx="40" cy="30" r="1.2"/><circle cx="92" cy="58" r=".9"/><circle class="ui-twinkle" style="animation-delay:-1.6s" cx="140" cy="20" r="1"/><circle cx="200" cy="36" r="1.1"/><circle class="ui-twinkle" style="animation-delay:-2.7s" cx="312" cy="54" r=".9"/><circle cx="164" cy="84" r=".7"/></g></svg>';
  }
  function medal(days, on) {
    var c = days >= 365 ? ['#f0c24b', '#a8790a'] : days >= 90 ? ['#c9d3e0', '#6d7b90'] : days >= 30 ? ['#e8a36b', '#9a5424'] : ['#b6a8ff', '#4b3bc9'];
    var label = days >= 365 ? days / 365 + 'y' : days >= 30 && days % 30 === 0 ? days / 30 + 'm' : days % 7 === 0 && days >= 7 ? days / 7 + 'w' : days + 'd';
    return '<svg viewBox="0 0 52 58" aria-hidden="true"><path d="M17 2h8l-4 18h-9z" fill="' + (on ? '#e5508a' : '#bbb') + '"/><path d="M27 2h8l5 18h-9z" fill="' + (on ? '#5b4bdb' : '#999') + '"/>' +
      '<circle cx="26" cy="36" r="19" fill="' + c[1] + '"/><circle cx="26" cy="36" r="15.5" fill="' + c[0] + '"/><circle cx="26" cy="36" r="15.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="2 2.4"/>' +
      '<text x="26" y="41" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="13" fill="' + c[1] + '">' + label + '</text></svg>';
  }
  function bigMedal(days) { // a milestone reached: the medal with rays and a little confetti
    var rays = '', conf = '';
    for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6, x1 = 100 + Math.cos(a) * 58, y1 = 92 + Math.sin(a) * 58, x2 = 100 + Math.cos(a) * 76, y2 = 92 + Math.sin(a) * 76; rays += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '" stroke="#ffcf70" stroke-width="3" stroke-linecap="round" opacity=".7"/>'; }
    [[30, 40, '#e5508a'], [168, 34, '#5b4bdb'], [22, 128, '#1f9d6b'], [178, 120, '#f27a2b'], [52, 18, '#0fa3b5'], [150, 156, '#e5508a'], [44, 160, '#d99a00'], [140, 14, '#1f9d6b']].forEach(function (p, i) { conf += '<rect class="ui-twinkle" style="animation-delay:-' + (i * .4).toFixed(1) + 's" x="' + p[0] + '" y="' + p[1] + '" width="7" height="12" rx="2" fill="' + p[2] + '" transform="rotate(' + (i * 37 % 90 - 45) + ' ' + (p[0] + 3) + ' ' + (p[1] + 6) + ')"/>'; });
    return '<svg class="big" viewBox="0 0 200 170" aria-hidden="true">' + rays + conf + '<g transform="translate(57 38) scale(1.65)">' + medal(days, true).replace('<svg viewBox="0 0 52 58" aria-hidden="true">', '').replace('</svg>', '') + '</g></svg>';
  }
  function badge() { // after riding out an urge: a wave that rose and broke
    return '<svg class="badge" viewBox="0 0 120 112" aria-hidden="true"><circle cx="60" cy="56" r="50" style="fill:var(--accent-soft)"/>' +
      '<path d="M14 74 C30 74 34 40 54 40 S78 70 106 70 V100 H14Z" style="fill:var(--accent)" opacity=".28"/><path d="M14 84 C34 84 42 62 60 62 S86 80 106 80 V100 H14Z" style="fill:var(--accent)" opacity=".55"/>' +
      '<path d="M40 52l12 12 26-28" fill="none" style="stroke:var(--accent)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function coins(f) { // three stacks of coins that grow towards what they are saving for
    f = clamp(f, 0, 1); var out = '', hs = [Math.round(3 + f * 4), Math.round(4 + f * 6), Math.round(2 + f * 3)];
    hs.forEach(function (n, s) { var x = 18 + s * 32; for (var i = 0; i < n; i++) { var y = 82 - i * 7; out += '<ellipse cx="' + x + '" cy="' + (y + 2.5) + '" rx="14" ry="5" fill="#b8860b"/><ellipse cx="' + x + '" cy="' + y + '" rx="14" ry="5" fill="#f0c24b"/>'; } out += '<ellipse cx="' + x + '" cy="' + (82 - (n - 1) * 7) + '" rx="8" ry="2.4" fill="none" stroke="#b8860b" stroke-width="1.2" opacity=".7"/>'; });
    return '<svg class="coins" viewBox="0 0 104 92" aria-hidden="true">' + out + '</svg>';
  }
  function empty(kind) { // empty states: a small sky with the sun just coming up
    return '<svg viewBox="0 0 160 120" aria-hidden="true"><defs><linearGradient id="em' + kind + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent-soft)"/><stop offset="1" style="stop-color:var(--bg)"/></linearGradient></defs><rect x="8" y="8" width="144" height="104" rx="26" fill="url(#em' + kind + ')"/>' +
      '<circle cx="80" cy="84" r="22" fill="#ffcf70"/><path d="M8 88 C40 78 60 82 80 86 S124 76 152 80 V86 C152 100 140 112 126 112 H34 C20 112 8 100 8 86Z" style="fill:var(--accent)" opacity=".85"/>' +
      (kind === 'urge' ? '<path d="M36 46 C46 30 58 30 66 44 S86 58 96 40 S118 28 126 44" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round" opacity=".6"/>' : '<path d="M58 40h44M64 52h32" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round" opacity=".5"/>') + '</svg>';
  }
  function face(n) {
    var m = { 1: 'M10 22q6-5 12 0', 2: 'M10 21q6-2.5 12 0', 3: 'M10 20h12', 4: 'M10 19q6 3.5 12 0', 5: 'M9 18q7 7 14 0' }[n];
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="11.5" cy="13" r="1.8" fill="currentColor"/><circle cx="20.5" cy="13" r="1.8" fill="currentColor"/><path d="' + m + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }
  function ringDot(frac) { // the health timeline's dot for the stage under way: a ring that fills
    var r = 14, c = 2 * Math.PI * r;
    return '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="' + r + '" fill="none" style="stroke:var(--fill)" stroke-width="4"/><circle cx="17" cy="17" r="' + r + '" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (c * clamp(frac, 0.04, 1)).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 17 17)"/></svg>';
  }

  /* ---------- Today ---------- */
  var weekEnd = '', pad = function (n) { return (n < 10 ? '0' : '') + n; };
  function heroNums(ms) {
    var sp = split(ms);
    if (sp.d >= 1) return { big: sp.d.toLocaleString('en-GB'), unit: sp.d === 1 ? 'day' : 'days', rest: sp.h + ' h ' + pad(sp.m) + ' min ' + pad(sp.s) + ' s' };
    if (sp.h >= 1) return { big: String(sp.h), unit: sp.h === 1 ? 'hour' : 'hours', rest: sp.m + ' min ' + pad(sp.s) + ' s' };
    if (!sp.m) return { big: String(Math.max(1, sp.s)), unit: sp.s > 1 ? 'seconds' : 'second', rest: 'and counting' }; // the first thing they see is never a nought (22 December 2026)
    return { big: String(sp.m), unit: sp.m === 1 ? 'minute' : 'minutes', rest: sp.s + ' s' };
  }
  var bigCls = function (s) { return s.length >= 4 ? 'k' : s.length === 3 ? 'm' : ''; };
  var span = function (ms) { // how long, in the words a person would use
    if (ms >= 2 * YEAR) return 'about ' + Math.round(ms / YEAR) + ' years';
    if (ms >= 60 * DAY) return 'about ' + Math.round(ms / MONTH) + ' months';
    if (ms >= 2 * DAY) return Math.ceil(ms / DAY) + ' days';
    if (ms >= HR) return Math.ceil(ms / HR) + ' h';
    return Math.max(1, Math.ceil(ms / MIN)) + ' min';
  };
  function nextText(it) { // the next milestone on the way, and how far there is to go
    var days = runDays(it), nx = nextMs(days), prev = 0; MS.forEach(function (x) { if (x[0] <= days) prev = x[0]; });
    if (!nx) return { l: 'Every milestone reached', r: '', f: 1 };
    var at = cut(it) ? days : (Date.now() - sinceOf(it)) / DAY, left = (nx[0] - at) * DAY;
    return { l: 'Next: ' + nx[1], r: cut(it) ? plural(Math.max(1, Math.ceil(nx[0] - at)), 'day') + ' to go' : span(left) + ' to go', f: clamp((at - prev) / (nx[0] - prev), 0, 1) };
  }
  function renderHome() {
    var it = item(), has = !!it;
    $('#home-body').hidden = !has; $('#first').hidden = has; $('#home').classList.toggle('qt-new', !has);
    $('#app').classList.toggle('qt-nowins', !has || (!UI.on('won') && !health(it)));
    if (!has) { $('#first-art').innerHTML = firstArt(); renderPresets(); return; }
    renderChips(); renderHero(it); renderWeek(it); renderActs(it); renderStep(it); renderWon(it); renderBody(it); renderWhy(); renderSupport(it);
    celebrateSoon();
  }
  function renderPresets() {
    $('#presets').innerHTML = OFFER.map(function (p) { var i = PRESETS.indexOf(p); return '<button class="qt-preset" type="button" data-p="' + i + '"><span class="ic" style="background:' + p.c + '">' + icon(p.i) + '</span><span class="nm">' + esc(p.n) + '</span></button>'; }).join('');
    $$('#presets [data-p]').forEach(function (b) { b.onclick = function () { openEdit(null, PRESETS[+b.getAttribute('data-p')]); }; });
  }
  function renderChips() {
    var el = $('#chips');
    if (S.items.length < 2) { el.innerHTML = ''; return; }
    el.innerHTML = S.items.map(function (x) { return '<button class="qt-chip' + (x.id === item().id ? ' on' : '') + '" type="button" data-it="' + x.id + '">' + icon(x.icon || 'target') + esc(x.name) + '</button>'; }).join('') + '<button class="qt-chip add" type="button" id="chip-add" aria-label="Add something else">' + icon('add') + '</button>';
    $$('#chips [data-it]').forEach(function (b) { b.onclick = function () { if (S.cur === b.getAttribute('data-it')) return; S.cur = b.getAttribute('data-it'); save(); weekEnd = ''; renderHome(); }; });
    $('#chip-add').onclick = function () { openEdit(null); };
  }
  function flagsFor(it) {
    var out = [], last = -1, days = runDays(it);
    MS.forEach(function (x) { var f = x[0] / S.goal; if (f >= .06 && f < .97 && f - last >= .09) { out.push({ f: f, on: days >= x[0] }); last = f; } });
    out.push({ f: 1, on: days >= S.goal });
    return out;
  }
  function renderHero(it) {
    var hero = $('#hero'), f, html;
    if (cut(it)) {
      var none = !uses(it).length, used = usedNow(it), lim = Math.max(1, it.limit || 1), over = used > lim, word = unitWord(it), run = cutRun(it), nx = nextText(it);
      f = Math.min(1, run / S.goal);
      var marks = lim <= 20 ? '<div class="qt-dots">' + Array.apply(null, Array(Math.max(lim, Math.min(used, 24)))).map(function (_, i) { return '<i class="' + (i < used ? (i >= lim ? 'over' : 'on') : '') + '"></i>'; }).join('') + '</div>'
        : '<div class="qt-limbar"><i class="' + (over ? 'over' : '') + '" style="width:' + Math.min(100, used / lim * 100).toFixed(1) + '%"></i></div>';
      html = '<div class="qt-htx"><p class="qt-lab">' + (it.limitPer === 'week' ? 'This week' : 'Today') + '</p><div class="qt-big"><b class="' + bigCls(String(none ? lim : used)) + '">' + (none ? lim : used) + '</b><span>' + (none ? '' : 'of ' + lim + ' ') + esc(word) + (none ? ' at most' : '') + '</span></div>' + marks +
        '<div class="qt-clock">' + (over ? (used - lim) + ' over your limit' : (lim - used) + ' left' + (it.limitPer === 'week' ? ' this week' : ' today')) + '</div></div>' +
        '<div class="qt-next"><p><span>' + esc(nx.l) + '</span><span>' + esc(nx.r) + '</span></p><div class="bar"><i style="width:' + (nx.f * 100).toFixed(1) + '%"></i></div></div>' +
        '<button class="qt-logone" type="button" id="logone">' + icon('add') + 'Log one</button>';
    } else {
      var ms = Date.now() - sinceOf(it), v = heroNums(ms), n = nextText(it), done = ms >= S.goal * DAY;
      f = Math.min(1, ms / (S.goal * DAY));
      html = '<div class="qt-htx"><p class="qt-lab">' + esc(freeLab(it)) + '</p><div class="qt-big"><b id="h-big" class="' + bigCls(v.big) + '">' + v.big + '</b><span id="h-unit">' + v.unit + '</span></div><div class="qt-clock" id="h-clock">' + v.rest + '</div></div>' +
        (done ? '<button class="qt-goalok" type="button" id="goalok">' + icon('trophy') + 'Goal reached. Set a new one</button>'
          : '<div class="qt-next" id="h-next"><p><span>' + esc(n.l) + '</span><span>' + esc(n.r) + '</span></p><div class="bar"><i style="width:' + (n.f * 100).toFixed(1) + '%"></i></div></div>');
    }
    $('#htx').innerHTML = html;
    var old = hero.querySelector('svg.sky'); if (old) old.remove();
    hero.insertAdjacentHTML('afterbegin', sky(f, flagsFor(it)));
    placeRoad(hero.querySelector('svg.sky'), f);
    if ($('#logone')) $('#logone').onclick = function () { logUse(it, Date.now()); };
    if ($('#goalok')) $('#goalok').onclick = function () { renderSet(); UI.push('set'); };
    hero._day = ymd();
  }
  function paintClock() {
    var it = item(); if (!it || cut(it) || UI.top() !== 'home' || document.hidden) return;
    if ($('#hero')._day !== ymd()) { renderHome(); return; }
    var b = $('#h-big'); if (!b) return;
    var v = heroNums(Date.now() - sinceOf(it));
    if (b.textContent !== v.big) { b.textContent = v.big; b.className = bigCls(v.big); $('#h-unit').textContent = v.unit; }
    $('#h-clock').textContent = v.rest;
  }
  function renderWeek(it) {
    var start0 = day0(it.start), sd = slipDays(it), today = ymd(), per = it.limitPer === 'week' ? 7 : 1;
    var lim = function () { return Math.max(1, it.limit || 1) / per; };
    UI.week($('#week'), {
      end: weekEnd || today,
      frac: function (k) {
        var t = parse(k).getTime(); if (t < start0) return null;
        if (cut(it)) return Math.min(1, usedOn(it, k) / lim()) || null;
        if (sd[k]) return 1;
        if (k === today) return clamp((Date.now() - Math.max(t, sinceOf(it))) / DAY, .08, 1);
        return 1;
      },
      color: function (k) { return cut(it) ? (usedOn(it, k) > lim() ? 'var(--bad)' : 'var(--accent)') : sd[k] ? 'var(--bad)' : 'var(--accent)'; },
      onTap: function (k) { openDay(k); },
      onWeek: function (dir) { var e = parse(weekEnd || today); e.setDate(e.getDate() + dir * 7); var k = ymd(e); weekEnd = k >= today ? '' : k; renderWeek(it); }
    });
  }
  function renderActs(it) {
    var k = ymd(), p = S.pledges[k], c = S.checks[k];
    $('#pledge').classList.toggle('done', !!p); $('#pledge-s').textContent = p ? 'Pledged at ' + clock(p) : 'Just for today';
    $('#check').classList.toggle('done', !!c); $('#check-s').textContent = c ? howWord(it, c.how) : 'How did today go?';
  }
  var howOpts = function (it) { return cut(it) ? [['under', 'Within my limit', 'var(--good)'], ['urge', 'Urges, but I kept to it', 'var(--warn)'], ['over', 'I went over', 'var(--bad)']] : [['free', 'A free day', 'var(--good)'], ['urge', 'Urges, but I stayed free', 'var(--warn)'], ['slip', 'I slipped', 'var(--bad)']]; };
  var howWord = function (it, how) { var o = howOpts(it).concat([['free', 'A free day'], ['under', 'Within my limit'], ['slip', 'A slip'], ['over', 'Went over']]).filter(function (x) { return x[0] === how; })[0]; return o ? o[1] : 'Checked in'; };
  function renderStep(it) {
    var el = $('#step'), n = stepNo(it), done = stepsDone(it);
    if (n > 30) { el.className = 'qt-step done'; el.innerHTML = '<span class="ic">' + icon('trophy') + '</span><span><small>All 30 steps</small><b>You did ' + countDone(it) + ' of 30. Start them again?</b></span><span class="chev">' + icon('forward') + '</span>'; return; }
    var ok = !!done[n];
    el.className = 'qt-step' + (ok ? ' done' : '');
    el.innerHTML = '<span class="ic">' + (ok ? icon('done') : n) + '</span><span><small>' + (ok ? 'Done today' : 'Today\\'s step') + ', ' + n + ' of 30</small><b>' + esc(STEPS[n - 1][0]) + '</b></span><span class="chev">' + icon('forward') + '</span>';
  }
  function figHTML(f, here) { // a figure that leads somewhere is a button; one already on its own page is not
    var inner = '<span class="fi">' + icon(f[0]) + '</span><b>' + f[2] + '</b><span>' + esc(f[3]) + '</span>', to = f[4] || 'wins';
    return to === here ? '<div class="qt-fig" style="--fc:' + f[1] + '">' + inner + '</div>' : '<button class="qt-fig tap" type="button" data-go="' + to + '" style="--fc:' + f[1] + '">' + inner + '</button>';
  }
  function renderWon(it) {
    if (!UI.on('won')) return;
    var k = kept(it), figs = [], rode = urges(it).filter(function (u) { return u.out !== 'slip' && u.t > (cut(it) ? it.start : sinceOf(it)); }).length;
    if (it.cost > 0 && (!cut(it) || it.amount > 0)) figs.push(['wallet', '#1f9d6b', money(k.money), 'kept so far']);
    if (it.mins > 0 && (!cut(it) || it.amount > 0)) figs.push(['clock', '#0fa3b5', hoursText(k.mins), 'of your time back']);
    if (it.amount > 0) figs.push([it.icon || 'target', it.color || '#5b4bdb', Math.round(k.units).toLocaleString('en-GB'), unitWord(it) + ' not had']);
    figs.push(rode ? ['heart', '#e5508a', rode.toLocaleString('en-GB'), rode === 1 ? 'urge ridden out' : 'urges ridden out', 'urges'] : 0); // never a nought: what will add up there
    if (figs.length % 2) figs.push(cut(it) ? ['calendar', '#5b4bdb', cutRun(it).toLocaleString('en-GB'), 'days within your limit', 'prog'] : ['calendar', '#5b4bdb', totalFree(it).toLocaleString('en-GB'), 'days free in total', 'prog']);
    if (!(it.cost > 0) && figs.length < 4) figs.push(null);
    $('#figs').innerHTML = figs.map(function (f) { return f ? figHTML(f) : f === 0 ? '<button class="qt-fig add tap" type="button" data-go="urges" style="--fc:#e5508a"><span class="fi">' + icon('heart') + '</span><b>Urges you ride out</b><span>Each one adds up here</span></button>' : '<button class="qt-fig add tap" type="button" id="won-add" style="--fc:var(--accent)"><span class="fi">' + icon('wallet') + '</span><b>Add what it cost you</b><span>To see what you keep</span></button>'; }).join('');
    $$('#figs [data-go]').forEach(wireGo);
    if ($('#won-add')) $('#won-add').onclick = function () { openEdit(it); };
  }
  function bodyRows(it, H, all) { // the health timeline: done, under way and still to come
    var ms = Date.now() - sinceOf(it), since = sinceOf(it), now = -1;
    H.list.forEach(function (h, i) { if (now < 0 && ms < h[0]) now = i; });
    var rows = H.list.map(function (h, i) {
      var from = i ? H.list[i - 1][0] : 0, f = (ms - from) / (h[0] - from);
      if (ms >= h[0]) return { i: i, cls: 'done', dot: icon('done'), h: h, small: 'Reached ' + nice(since + h[0]) };
      if (i === now) return { i: i, cls: 'now', dot: ringDot(f), h: h, small: Math.round(clamp(f, 0, 1) * 100) + '% of the way, ' + span(h[0] - ms) + ' to go', bar: f };
      return { i: i, cls: 'later', dot: icon('clock'), h: h, small: 'In ' + span(h[0] - ms) };
    });
    if (all) return rows;
    var last = -1; rows.forEach(function (r, i) { if (r.cls === 'done') last = i; });
    return rows.filter(function (r, i) { return i === last || i === now; });
  }
  function renderBody(it) {
    var H = health(it), sec = $('#body-sec'); sec.hidden = !H; if (!H) return;
    $('#bodyp').innerHTML = bodyRows(it, H).map(function (r) {
      return '<button class="qt-brow" type="button" data-go="health"><span class="qt-tld ' + r.cls + '" style="' + (r.cls === 'done' ? 'background:var(--accent);color:var(--accent-ink)' : r.cls === 'later' ? '' : 'background:none') + '">' + r.dot + '</span><span><b>' + esc(r.h[1]) + '</b><p>' + esc(r.h[2]) + '</p>' + (r.bar != null ? '<div class="bar"><i style="width:' + (clamp(r.bar, 0, 1) * 100).toFixed(1) + '%"></i></div><small>' + esc(r.small) + '</small>' : '') + '</span></button>';
    }).join('');
    $('#body-src').textContent = H.src;
    $$('#bodyp [data-go]').forEach(wireGo);
  }
  function renderWhy() {
    var el = $('#why'), cls = ['', 'c1', 'c2', 'c3'];
    el.innerHTML = S.reasons.map(function (r, i) {
      return '<button class="qt-rs ' + (r.photo ? 'ph' : cls[i % 4]) + '" type="button" data-r="' + r.id + '"' + (r.photo ? ' style="background-image:url(' + esc(r.photo) + ')"' : '') + '><p>' + esc(r.text || '') + '</p></button>';
    }).join('') + '<button class="qt-rs new" type="button" id="why-new">' + icon('add') + 'Add a reason</button>';
    $$('#why [data-r]').forEach(function (b) { b.onclick = function () { openWhy(S.reasons.filter(function (r) { return r.id === b.getAttribute('data-r'); })[0]); }; });
    $('#why-new').onclick = function () { openWhy(null); };
  }
  /*lines>*/
  // No box that asks an AI in the App Store version (lib/host.ts). What stands between two marks like these is not in the iPhone app at all
  // (vite.config.ts, 23 December 2026): the button, the chat behind it and every word of both.
  var canTalk = function () { return !!(host && typeof host.ai === 'function') && !document.documentElement.getAttribute('data-store'); };
  /*<lines*/
  function renderSupport(it) {
    var lines = helpFor(it).map(function (a) { return a.querySelector('.ui-row-title').textContent; });
    var rows = [];
    /*lines>*/
    if (canTalk()) rows.push(['chat', '#5b4bdb', 'Talk it through', 'When an urge hits, or after a slip', 'talk']);
    /*<lines*/
    rows.push(['phone', '#1f9d6b', 'Helplines', lines.slice(0, 2).join(', '), 'help']);
    rows.push(['bolt', '#ef7d2f', 'Log an urge', 'One that has already passed', 'ulog', 'qt-ulink']);
    $('#support').innerHTML = rows.map(function (r) {
      return '<button class="ui-row ' + (r[5] || '') + '" type="button" data-sup="' + r[4] + '"><span class="ui-row-icon" style="width:32px;height:32px;border-radius:9px;background:' + r[1] + ';color:#fff">' + icon(r[0]) + '</span><span class="ui-row-main"><span class="ui-row-title">' + r[2] + '</span><span class="ui-row-sub">' + esc(r[3]) + '</span></span>' + icon('forward').replace('class="ui-i"', 'class="ui-i ui-chev"') + '</button>';
    }).join('');
    $$('#support [data-sup]').forEach(function (b) { b.onclick = function () { var w = b.getAttribute('data-sup'); /*lines>*/if (w === 'talk') openCoach(); else /*<lines*/if (w === 'help') openHelp(); else openUlog(null); }; });
  }
  function wireGo(b) {
    b.onclick = function () {
      var to = b.getAttribute('data-go'), at = to === 'health' ? 'wins' : to;
      if (at === 'wins' && $('#app').classList.contains('qt-nowins')) at = 'prog';
      if (at === 'urges' && !UI.on('urges')) at = 'prog';
      render(at); UI.show(at);
      if (to === 'health') setTimeout(function () { var h = $('#w-health'), sc = $('#wins .ui-scroll'); if (h && sc && !h.hidden) sc.scrollTo({ top: Math.max(0, h.offsetTop - 8), behavior: 'smooth' }); }, 60);
    };
  }
  $$('[data-go]').forEach(wireGo);

  /* ---------- the other tabs ---------- */
  function renderPick(sel) {
    var el = $(sel); el.hidden = S.items.length < 2; if (el.hidden) return;
    el.innerHTML = S.items.map(function (x) { return '<button type="button" class="' + (x.id === item().id ? 'on' : '') + '" data-it="' + x.id + '">' + icon(x.icon || 'target') + esc(x.name) + '</button>'; }).join('');
    el.querySelectorAll('[data-it]').forEach(function (b) { b.onclick = function () { if (S.cur === b.getAttribute('data-it')) return; S.cur = b.getAttribute('data-it'); save(); render(UI.top()); }; });
  }
  function render(id) { if (id === 'wins') renderWins(); else if (id === 'urges') renderUrges(); else if (id === 'prog') renderProg(); else renderHome(); }
  function renderWins() {
    var it = item(); if (!it) return;
    renderPick('#pick-w');
    $('#w-sub').textContent = (cut(it) ? 'Cutting down since ' : 'Counting since ') + niceY(it.start);
    var k = kept(it), cd = costDay(it), g = S.goals[it.id], m = $('#w-money'), hasMoney = UI.on('won') && cd > 0 && (!cut(it) || it.amount > 0);
    if (UI.on('won')) {
      var days = Math.max(1, (Date.now() - it.start) / DAY), rate = cut(it) ? k.money / days : cd, html = '';
      if (hasMoney) {
        html += '<div class="qt-money">' + coins(g ? k.money / g.price : k.money / Math.max(1, rate * 60)) + '<p class="lab">Money kept</p><div class="num">' + money(k.money) + '</div><p class="sub">' + (cut(it) ? 'About ' + money(rate) + ' a day lately' : money(cd) + ' a day you don\\'t spend') + '</p>' +
          '<div class="qt-proj"><div><b>' + money(rate * 30.44, true) + '</b><span>a month</span></div><div><b>' + money(rate * YEAR / DAY, true) + '</b><span>a year</span></div><div><b>' + money(rate * 5 * YEAR / DAY, true) + '</b><span>in 5 years</span></div></div></div>';
        if (g) {
          var gf = clamp(k.money / g.price, 0, 1), left = g.price - k.money;
          html += '<button class="qt-goalc" type="button" id="w-goal"><span class="row"><span class="ic">' + icon('gift') + '</span><span><small>Saving for</small><b>' + esc(g.name) + '</b></span><span class="ui-row-value">' + money(Math.min(k.money, g.price), true) + ' of ' + money(g.price, true) + '</span></span><div class="bar"><i style="width:' + (gf * 100).toFixed(1) + '%"></i></div><p>' +
            (left <= 0 ? 'You\\'ve kept enough for it. Treat yourself.' : rate > 0 ? 'At this rate you\\'ll have it by ' + nice(Date.now() + left / rate * DAY, { day: 'numeric', month: 'long' }) + '.' : 'Keep going and it will get there.') + '</p></button>';
        } else html += '<button class="qt-goalc empty" type="button" id="w-goal"><span class="row"><span class="ic">' + icon('gift') + '</span><span><small>Put it towards something</small><b>Save for something you want</b></span>' + icon('forward').replace('class="ui-i"', 'class="ui-i ui-chev"') + '</span></button>';
      }
      var figs = [];
      if (it.mins > 0 && (!cut(it) || it.amount > 0)) figs.push(['clock', '#0fa3b5', hoursText(k.mins), 'of your time back', 'wins']);
      if (it.amount > 0) figs.push([it.icon || 'target', it.color || '#5b4bdb', Math.round(k.units).toLocaleString('en-GB'), unitWord(it) + ' not had', 'wins']);
      figs.push(cut(it) ? ['calendar', '#5b4bdb', cutRun(it).toLocaleString('en-GB'), 'days within your limit', 'prog'] : ['calendar', '#5b4bdb', totalFree(it).toLocaleString('en-GB'), 'days free in total', 'prog']);
      if (figs.length % 2) figs.push(['flame', '#ef7d2f', Math.round(best(it) / DAY).toLocaleString('en-GB'), 'days, your best run', 'prog']);
      if (cut(it) && figs.length % 2) figs.pop();
      html += '<div class="qt-sec" style="margin-top:28px"><div class="qt-figs">' + figs.map(function (f) { return figHTML(f, 'wins'); }).join('') + '</div></div>';
      if (!hasMoney) html += '<div class="qt-empty">' + empty('money') + '<h3>' + (cut(it) ? 'See what cutting down saves' : 'See what you keep') + '</h3><p>' + (cut(it) ? 'Add how much you used to have and what it cost, and it works out what you keep.' : 'Add what it cost you each day, and it counts the money you keep.') + '</p><button class="ui-btn tinted" type="button" id="w-add">Add what it cost you</button></div>';
      m.innerHTML = html;
      m.querySelectorAll('[data-go]').forEach(wireGo);
      if ($('#w-goal')) $('#w-goal').onclick = function () { openGoal(it); };
      if ($('#w-add')) $('#w-add').onclick = function () { openEdit(it); };
    } else m.innerHTML = '';
    var H = health(it), hb = $('#w-health'); hb.hidden = !H;
    if (H) {
      var rows = bodyRows(it, H, true), reached = rows.filter(function (r) { return r.cls === 'done'; }).length;
      hb.innerHTML = '<div class="qt-sec"><div class="qt-sh"><h2>After you stop</h2><span>' + reached + ' of ' + rows.length + '</span></div>' + (H.safe ? '<div class="qt-safe"><span class="ic">' + icon('heart') + '</span><p>' + SAFE_DRINK + '</p></div>' : '') +
        '<div class="qt-tl">' + rows.map(function (r) { return '<div class="qt-tlr ' + r.cls + '"><span class="qt-tld">' + r.dot + '</span><div><b>' + esc(r.h[1]) + '</b><p>' + esc(r.h[2]) + '</p>' + (r.bar != null ? '<div class="bar"><i style="width:' + (clamp(r.bar, 0, 1) * 100).toFixed(1) + '%"></i></div>' : '') + '<small>' + esc(r.small) + '</small></div></div>'; }).join('') + '</div><p class="qt-src">' + esc(H.src) + '</p><button class="qt-srcb" type="button" data-srcs>Sources</button></div>'; hb.querySelector('[data-srcs]').onclick = openSources;
    }
    $('#w-none').hidden = !!(UI.on('won') || H);
  }
  function partOfDay(t) { var h = new Date(t).getHours(); return h >= 5 && h < 12 ? 0 : h < 17 ? 1 : h < 22 ? 2 : 3; }
  var PARTS = ['Morning', 'Afternoon', 'Evening', 'Night'];
  function countList(arrs) { var c = {}; arrs.forEach(function (a) { (a || []).forEach(function (x) { c[x] = (c[x] || 0) + 1; }); }); return Object.keys(c).map(function (k) { return [k, c[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function barRows(list, good) { var top = list.length ? list[0][1] : 1; return '<div class="qt-trig' + (good ? ' good' : '') + '">' + list.slice(0, 6).map(function (x) { return '<div><span>' + esc(x[0]) + '</span><i><em style="width:' + (x[1] / top * 100).toFixed(1) + '%"></em></i><b>' + x[1] + '</b></div>'; }).join('') + '</div>'; }
  function renderUrges() {
    var it = item(); if (!it) return;
    renderPick('#pick-u');
    var list = urges(it).slice().sort(function (a, b) { return b.t - a.t; }), rode = list.filter(function (u) { return u.out !== 'slip'; }), lv = list.filter(function (u) { return u.lvl; }), body = $('#u-body');
    $('#u-sub').textContent = rode.length ? plural(rode.length, 'urge') + ' ridden out so far' : 'Ride them out, and learn when they come';
    if (!list.length) { body.innerHTML = '<div class="qt-empty">' + empty('urge') + '<h3>No urges logged yet</h3><p>When one comes, tap I\\'m having an urge on Today. Or log one here once it has passed.</p></div>'; return; }
    var parts = [0, 0, 0, 0], days = [0, 0, 0, 0, 0, 0, 0];
    list.forEach(function (u) { parts[partOfDay(u.t)]++; days[(new Date(u.t).getDay() + 6) % 7]++; });
    var topPart = parts.indexOf(Math.max.apply(null, parts)), avg = lv.length ? lv.reduce(function (a, u) { return a + u.lvl; }, 0) / lv.length : 0;
    var recent = lv.filter(function (u) { return u.t > Date.now() - 14 * DAY; }), older = lv.filter(function (u) { return u.t <= Date.now() - 14 * DAY; });
    var ra = recent.length ? recent.reduce(function (a, u) { return a + u.lvl; }, 0) / recent.length : 0, oa = older.length ? older.reduce(function (a, u) { return a + u.lvl; }, 0) / older.length : 0;
    var html = '<div class="qt-sec" style="margin-top:28px"><div class="qt-figs" style="grid-template-columns:repeat(2,minmax(0,1fr))">' +
      '<div class="qt-fig" style="padding-left:0"><b>' + rode.length + '</b><span>ridden out</span></div>' +
      '<div class="qt-fig" style="padding-left:0"><b>' + (avg ? avg.toFixed(1) : 'None') + (avg ? '<small style="font:600 15px var(--ui-font);color:var(--ink2)"> / 10</small>' : '') + '</b><span>' + (recent.length && older.length ? (ra < oa ? 'average strength, and easing' : 'average strength') : 'average strength') + '</span></div>' +
      '<div class="qt-fig" style="padding-left:0"><b>' + PARTS[topPart] + '</b><span>when most come</span></div>' +
      '<div class="qt-fig" style="padding-left:0"><b>' + (list.length - rode.length) + '</b><span>' + (list.length - rode.length === 1 ? 'time you gave in' : 'times you gave in') + '</span></div></div></div>' +
      '<div class="qt-sec"><div class="qt-sh"><h2>When they come</h2></div><div class="qt-panel"><div class="ui-seg" data-panes="u-panes"><button type="button" class="on">Time of day</button><button type="button">Day of week</button></div><div id="u-panes"><div class="ui-pane"><div id="u-bt"></div></div><div class="ui-pane" hidden><div id="u-bw"></div></div></div></div></div>';
    if (lv.length >= 2) html += '<div class="qt-sec"><div class="qt-sh"><h2>How strong they are</h2><span>' + (recent.length && older.length ? (ra < oa ? 'Getting weaker' : 'Last 60 days') : 'Last 60 days') + '</span></div><div class="qt-panel"><div id="u-line"></div></div></div>';
    var trig = countList(list.map(function (u) { return u.trig; }).concat(cut(it) ? [] : slips(it).map(function (s) { return s.trig; })));
    if (trig.length) html += '<div class="qt-sec"><div class="qt-sh"><h2>What sets them off</h2></div>' + barRows(trig) + '</div>';
    var helps = countList(rode.map(function (u) { return u.helped; }));
    if (helps.length) html += '<div class="qt-sec"><div class="qt-sh"><h2>What helps you</h2></div>' + barRows(helps, true) + '</div>';
    html += '<div class="qt-sec"><div class="qt-sh"><h2>Recent</h2><span>Swipe to delete</span></div><div class="ui-list qt-list" id="u-list">' + list.slice(0, 25).map(function (u, i) {
      return '<div class="ui-swipe" data-u="' + i + '"><div class="ui-swipe-act">Delete</div><div class="ui-swipe-row ui-row" role="button" tabindex="0">' + (u.lvl ? '<span class="qt-lv" style="--lvc:' + LVC(u.lvl) + '">' + u.lvl + '</span>' : '<span class="qt-lv" style="--lvc:var(--ink3)">?</span>') +
        '<span class="ui-row-main"><span class="ui-row-title">' + esc(ago(u.t)) + '</span><span class="ui-row-sub">' + esc([u.lvl ? LVL(u.lvl) : ''].concat(u.trig || []).filter(Boolean).join(', ') || 'Nothing noted') + '</span></span><span class="ui-row-value"' + (u.out === 'slip' ? ' style="color:var(--bad)"' : '') + '>' + (u.out === 'slip' ? 'Gave in' : 'Rode it out') + '</span></div></div>';
    }).join('') + '</div></div>';
    body.innerHTML = html;
    UI.bars($('#u-bt'), { items: parts.map(function (v, i) { return { label: PARTS[i], v: v }; }), height: 120 });
    UI.bars($('#u-bw'), { items: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d, i) { return { label: d, v: days[i] }; }), height: 120 });
    if ($('#u-line')) UI.line($('#u-line'), { points: lv.filter(function (u) { return u.t > Date.now() - 60 * DAY; }).map(function (u) { return { t: u.t, v: u.lvl }; }), height: 150, fmt: function (v) { return Math.round(v); } });
    $$('#u-list .ui-swipe').forEach(function (w) {
      var u = list[+w.getAttribute('data-u')], row = w.querySelector('.ui-swipe-row');
      UI.swipeRow(w, function () { delUrge(it, u); });
      row.onclick = function () { if (!row._open) openUlog(u); };
      row.onkeydown = function (e) { if (e.key === 'Enter') openUlog(u); };
    });
  }
  function delUrge(it, u) {
    var a = urges(it), i = a.indexOf(u); if (i < 0) return;
    a.splice(i, 1); save(); renderUrges();
    UI.toast('Urge deleted', { undo: function () { a.splice(i, 0, u); save(); renderUrges(); } });
  }
  function reachedAt(it, days) { // when a milestone was first reached, in any run
    var at = null; runs(it).forEach(function (r) { if (r.ms >= days * DAY) { var t = r.from + days * DAY; if (at == null || t < at) at = t; } }); return at;
  }
  function cutBest(it) { // the longest run of days within the limit
    if (it.limitPer === 'week') return cutRun(it);
    var b = 0, n = 0, today = day0(Date.now());
    for (var t = day0(it.start); t <= today; t = addDays(t, 1)) { if (usedOn(it, ymd(new Date(t))) > (it.limit || 1)) n = 0; else { n++; if (n > b) b = n; } }
    return b;
  }
  var calMonth = null;
  function renderProg() {
    var it = item(); if (!it) return;
    renderPick('#pick-p');
    var body = $('#p-body'), html = '', days = runDays(it);
    $('#p-sub').textContent = cut(it) ? 'Within your limit, day by day' : 'Every free day counts, slips and all';
    var figs = cut(it) ? [['flame', '#ef7d2f', days.toLocaleString('en-GB'), 'days in a row within your limit'], ['trophy', '#d99a00', cutBest(it).toLocaleString('en-GB'), 'days, your best run'], ['calendar', '#5b4bdb', avgUsed(it, 7), 'a day on average this week'], ['bolt', '#e5508a', urges(it).filter(function (u) { return u.out !== 'slip'; }).length.toLocaleString('en-GB'), 'urges ridden out']]
      : [['flame', '#ef7d2f', days.toLocaleString('en-GB'), days === 1 ? 'day this run' : 'days this run'], ['trophy', '#d99a00', Math.floor(best(it) / DAY).toLocaleString('en-GB'), 'days, your best run'], ['calendar', '#5b4bdb', totalFree(it).toLocaleString('en-GB'), 'days free in total'],
        UI.on('pledge') ? ['done', '#1f9d6b', Object.keys(S.pledges).filter(function (k) { return parse(k).getTime() >= day0(it.start); }).length.toLocaleString('en-GB'), 'pledges made'] : ['bolt', '#e5508a', urges(it).filter(function (u) { return u.out !== 'slip'; }).length.toLocaleString('en-GB'), 'urges ridden out']];
    html += '<div class="qt-sec" style="margin-top:24px"><div class="qt-figs">' + figs.map(function (f) { return '<div class="qt-fig" style="--fc:' + f[1] + '"><span class="fi">' + icon(f[0]) + '</span><b>' + f[2] + '</b><span>' + esc(f[3]) + '</span></div>'; }).join('') + '</div></div>';
    var nx = nextMs(days), bestDays = cut(it) ? cutBest(it) : Math.floor(best(it) / DAY);
    html += '<div class="qt-sec"><div class="qt-sh"><h2>Milestones</h2><span>' + MS.filter(function (x) { return x[0] <= bestDays; }).length + ' of ' + MS.length + '</span></div><div class="qt-ms">' + MS.map(function (x) {
      var on = bestDays >= x[0], at = on && !cut(it) ? reachedAt(it, x[0]) : null, isNext = nx && nx[0] === x[0];
      return '<div class="qt-m' + (on ? '' : ' off') + (isNext ? ' next' : '') + '">' + medal(x[0], on) + '<b>' + x[1] + '</b><small>' + (at ? nice(at, { day: 'numeric', month: 'short' }) : on ? 'Reached' : isNext ? 'Next' : '') + '</small></div>';
    }).join('') + '</div></div>';
    html += '<div class="qt-sec"><div class="qt-sh"><h2>' + (cut(it) ? 'Your days' : 'Days free') + '</h2><span>Tap a day</span></div><div class="qt-panel"><div id="p-cal"></div></div></div>';
    if (cut(it)) html += '<div class="qt-sec"><div class="qt-sh"><h2>' + (it.limitPer === 'week' ? 'Each week' : 'The last two weeks') + '</h2><span>Limit ' + it.limit + '</span></div><div class="qt-panel"><div id="p-use"></div></div></div>';
    else {
      var rs = runs(it).slice().reverse(), bm = Math.max.apply(null, rs.map(function (r) { return r.ms; })) || 1;
      html += '<div class="qt-sec"><div class="qt-sh"><h2>Every run</h2><span>' + plural(rs.length, 'run') + '</span></div><div class="ui-list qt-list qt-runs">' + rs.slice(0, 12).map(function (r) {
        var sl = slips(it).filter(function (s) { return s.t === r.to; })[0], d = Math.floor(r.ms / DAY), isBest = r.ms === bm && rs.length > 1;
        return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + (d >= 1 ? plural(d, 'day') : span(r.ms)) + (r.now ? ', and counting' : '') + (isBest ? ', your best' : '') + '</span><span class="ui-row-sub">' + nice(r.from, { day: 'numeric', month: 'short' }) + ' to ' + (r.now ? 'now' : nice(r.to, { day: 'numeric', month: 'short' })) + (sl && sl.trig && sl.trig.length ? ', ' + esc(sl.trig.join(', ')) : '') + '</span><span class="qt-runbar"><i class="' + (isBest ? 'best' : '') + '" style="width:' + Math.max(2, r.ms / bm * 100).toFixed(1) + '%"></i></span></span></div>';
      }).join('') + '</div></div>';
    }
    var mood = [];
    for (var i = 13; i >= 0; i--) { var dd = new Date(Date.now() - i * DAY), k = ymd(dd), c = S.checks[k]; mood.push({ label: dd.toLocaleDateString('en-GB', { weekday: 'narrow' }), v: c && c.mood || 0 }); }
    if (UI.on('pledge') && mood.some(function (x) { return x.v; })) html += '<div class="qt-sec"><div class="qt-sh"><h2>How you\\'ve felt</h2><span>Last 14 days</span></div><div class="qt-panel"><div id="p-mood"></div></div></div>';
    body.innerHTML = html;
    var sd = slipDays(it), start0 = day0(it.start), lim = Math.max(1, it.limit || 1) / (it.limitPer === 'week' ? 7 : 1);
    UI.calendar($('#p-cal'), { month: calMonth || new Date(), mark: function (k) { var t = parse(k).getTime(); if (t < start0 || t > Date.now()) return ''; if (cut(it)) return usedOn(it, k) > lim ? 'over' : 'free'; return sd[k] ? 'slip' : 'free'; }, onTap: function (k) { openDay(k); } });
    if ($('#p-use')) {
      if (it.limitPer === 'week') { var wk = []; for (var w = 7; w >= 0; w--) { var mt = monday(Date.now()) - w * WEEK; wk.push({ label: nice(mt, { day: 'numeric', month: 'short' }), v: usedWeek(it, mt), cls: usedWeek(it, mt) > it.limit ? 'over' : '' }); } UI.bars($('#p-use'), { items: wk, goal: it.limit, goalLabel: 'Limit', height: 130, every: 2 }); }
      else { var ds = []; for (var j = 13; j >= 0; j--) { var dj = new Date(Date.now() - j * DAY); ds.push({ label: dj.toLocaleDateString('en-GB', { weekday: 'narrow' }), v: usedOn(it, ymd(dj)) }); } UI.bars($('#p-use'), { items: ds, goal: it.limit, goalLabel: 'Limit', height: 130 }); }
    }
    if ($('#p-mood')) UI.bars($('#p-mood'), { items: mood, height: 110, fmt: function (v) { return v ? MOODS[v - 1][0] : ''; } });
  }
  function avgUsed(it, n) { var s = 0; for (var i = 0; i < n; i++) s += usedOn(it, ymd(new Date(Date.now() - i * DAY))); return (Math.round(s / n * 10) / 10).toLocaleString('en-GB'); }

  /* ---------- settings ---------- */
  function renderSet() {
    $('#set-items').innerHTML = S.items.map(function (x) {
      return '<button class="ui-row" type="button" data-e="' + x.id + '"><span class="ui-row-icon" style="width:30px;height:30px;border-radius:8px;background:' + (x.color || 'var(--accent)') + ';color:#fff">' + icon(x.icon || 'target') + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(x.name) + '</span><span class="ui-row-sub">' + (cut(x) ? 'Cutting down to ' + x.limit + (x.limitPer === 'week' ? ' a week' : ' a day') : 'Since ' + niceY(sinceOf(x))) + '</span></span>' + icon('forward').replace('class="ui-i"', 'class="ui-i ui-chev"') + '</button>';
    }).join('') + '<button class="ui-row" type="button" id="set-add"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add something else</span></span></button>';
    $$('#set-items [data-e]').forEach(function (b) { b.onclick = function () { openEdit(item(b.getAttribute('data-e'))); }; });
    $('#set-add').onclick = function () { openEdit(null); };
    $$('#set-goal button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.goal); });
    $$('#set-cur button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.money); });
  }
  $$('#set-goal button').forEach(function (b) { b.onclick = function () { S.goal = +b.getAttribute('data-v'); save(); renderSet(); UI.toast('Your goal is now ' + b.textContent.toLowerCase() + '.'); }; });
  $$('#set-cur button').forEach(function (b) { b.onclick = function () { S.money = b.getAttribute('data-v'); save(); renderSet(); $('#e-cost-l').textContent = 'Money (' + S.money + ')'; $('#g-price-l').textContent = 'Price (' + S.money + ')'; }; });
  $('#set-help').onclick = function () { openHelp(); };
  $('#set-copy').onclick = function () {
    var lines = ['When,What,Strength,Set off by,Note'];
    S.items.forEach(function (it) {
      slips(it).forEach(function (s) { lines.push([new Date(s.t).toISOString(), it.name + ': slip', '', (s.trig || []).join('; '), (s.note || '').replace(/[\\n,]/g, ' ')].join(',')); });
      urges(it).forEach(function (u) { lines.push([new Date(u.t).toISOString(), it.name + ': urge, ' + (u.out === 'slip' ? 'gave in' : 'rode it out'), u.lvl || '', (u.trig || []).join('; '), (u.note || '').replace(/[\\n,]/g, ' ')].join(',')); });
      uses(it).forEach(function (u) { lines.push([new Date(u.t).toISOString(), it.name + ': had one', '', '', ''].join(',')); });
    });
    try { navigator.clipboard.writeText(lines.join('\\n')).then(function () { UI.toast('Copied. Paste it into a spreadsheet.'); }, function () { UI.toast('Couldn\\'t copy here'); }); } catch (e) { UI.toast('Couldn\\'t copy here'); }
  };
  $('#set-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S));
    S = { v: 2, items: [], cur: '', slips: {}, urges: {}, uses: {}, pledges: {}, checks: {}, reasons: [], goal: old.goal, money: old.money, goals: {}, steps: {}, seen: {} }; save();
    UI.pop(); UI.show('home'); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderHome(); } });
  };

  /* ---------- start or change a counter ---------- */
  var E = null;
  function openEdit(it, preset) {
    var isNew = !it, p = preset || null;
    E = { it: it, icon: it ? it.icon : p ? p.i : 'target', color: it ? it.color : p ? p.c : COLORS[S.items.length % COLORS.length], kind: it ? it.kind : p ? p.k : 'other', mode: it ? it.mode : 'quit', when: isNew ? 'now' : '', limit: it && it.limit || 3, limitPer: it && it.limitPer || 'day', per: it ? it.per || 'day' : 'day', preset: p ? PRESETS.indexOf(p) : -1 };
    $('#e-title').textContent = isNew ? 'Start counting' : 'Edit';
    $('#e-save').textContent = isNew ? 'Start' : 'Save';
    $('#e-pre-sec').hidden = !isNew;
    $('#e-pre').innerHTML = OFFER.map(function (q) { var i = PRESETS.indexOf(q); return '<button type="button" data-p="' + i + '" class="' + (i === E.preset ? 'on' : '') + '"><span class="ic" style="background:' + q.c + '">' + icon(q.i) + '</span><span>' + esc(q.n) + '</span></button>'; }).join('');
    $$('#e-pre [data-p]').forEach(function (b) { b.onclick = function () { var q = PRESETS[+b.getAttribute('data-p')]; E.preset = +b.getAttribute('data-p'); E.icon = q.i; E.color = q.c; E.kind = q.k; $('#e-name').value = q.n; if (!$('#e-unit').value || $('#e-unit')._auto) { $('#e-unit').value = q.u; $('#e-unit')._auto = true; } paintEdit(); }; });
    $('#e-name').value = it ? it.name : p ? p.n : '';
    $('#e-amt').value = it && it.amount ? it.amount : ''; $('#e-unit').value = it ? it.unit || '' : p ? p.u : ''; $('#e-unit')._auto = !it;
    $('#e-cost').value = it && it.cost ? it.cost : ''; $('#e-mins').value = it && it.mins ? it.mins : '';
    $('#e-date').value = localInput(it ? (it.mode === 'cut' ? it.start : sinceOf(it)) : Date.now()); E.dateWas = $('#e-date').value;
    $('#e-cost-l').textContent = 'Money (' + S.money + ')';
    $('#e-del-sec').hidden = isNew;
    paintEdit();
    UI.sheet('edit');
  }
  // stopping drink all at once can be dangerous for somebody who depends on it, so it is said before the counting starts
  function paintSafe() { var el = $('#e-safe'); el.hidden = !(E.kind === 'drink' && E.mode === 'quit'); el.innerHTML = SAFE_DRINK; }
  function paintEdit() {
    paintSafe();
    $('#e-ic').style.background = E.color; $('#e-ic').innerHTML = icon(E.icon);
    $$('#e-pre [data-p]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-p') === E.preset); });
    $$('#e-mode button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.mode); });
    $('#e-when-sec .ui-headline').textContent = E.mode === 'cut' ? 'When did you start cutting down?' : 'When was the last time?';
    $('#e-when [data-v=now]').textContent = E.mode === 'cut' ? 'Today' : 'Just now';
    $$('#e-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.when); });
    $('#e-date-wrap').hidden = !(E.when === 'pick' || (!E.when && E.it));
    $('#e-lim-sec').hidden = E.mode !== 'cut';
    $('#e-lim').textContent = E.limit; $('#e-lim-s').textContent = (unitWordE() + ' ' + (E.limitPer === 'week' ? 'a week' : 'a day')).trim();
    $('#e-lim-m').disabled = E.limit <= 1; $('#e-lim-p').disabled = E.limit >= 99;
    $$('#e-limper button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.limitPer); });
    $$('#e-per button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.per); });
    $('#e-cost-per').textContent = (E.per === 'week' ? 'A week' : 'A day') + ', optional';
    $('#e-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (c === E.color ? 'on' : '') + '" style="background:' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('');
    $$('#e-colors [data-c]').forEach(function (b) { b.onclick = function () { E.color = b.getAttribute('data-c'); paintEdit(); }; });
  }
  var unitWordE = function () { var u = $('#e-unit').value.trim(); return u || (PRESETS.filter(function (p) { return p.k === E.kind; })[0] || {}).u || ''; };
  $('#e-lim-m').innerHTML = icon('minus'); $('#e-lim-p').innerHTML = icon('add');
  $('#e-lim-m').onclick = function () { E.limit = Math.max(1, E.limit - 1); paintEdit(); };
  $('#e-lim-p').onclick = function () { E.limit = Math.min(99, E.limit + 1); paintEdit(); };
  $$('#e-mode button').forEach(function (b) { b.onclick = function () { E.mode = b.getAttribute('data-v'); paintEdit(); }; });
  $$('#e-limper button').forEach(function (b) { b.onclick = function () { E.limitPer = b.getAttribute('data-v'); paintEdit(); }; });
  $$('#e-per button').forEach(function (b) { b.onclick = function () { E.per = b.getAttribute('data-v'); paintEdit(); }; });
  $$('#e-when [data-v]').forEach(function (b) { b.onclick = function () { E.when = b.getAttribute('data-v'); paintEdit(); }; });
  $('#e-unit').oninput = function () { $('#e-unit')._auto = false; $('#e-lim-s').textContent = (unitWordE() + ' ' + (E.limitPer === 'week' ? 'a week' : 'a day')).trim(); };
  $('#e-name').oninput = function () { if (E.preset < 0 || PRESETS[E.preset].n !== $('#e-name').value.trim()) { E.preset = -1; var k = kindOf($('#e-name').value); E.kind = k; var q = PRESETS.filter(function (x) { return x.k === k; })[0]; if (q && !E.it) { E.icon = q.i; if ($('#e-unit')._auto) $('#e-unit').value = q.u; } paintEditLite(); } };
  function paintEditLite() { paintSafe(); $('#e-ic').innerHTML = icon(E.icon); $$('#e-pre [data-p]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-p') === E.preset); }); }
  $('#e-cancel').onclick = function () { UI.close('edit'); };
  $('#e-save').onclick = function () {
    var name = $('#e-name').value.trim(); if (!name) { UI.need('#e-name', E.mode === 'cut' ? 'Say what you\\'re cutting down on first.' : 'Say what you\\'re quitting first.'); return; }
    var now = Date.now(), at = null;
    if (E.when === 'now') at = now; else if (E.when === 'y') at = now - DAY;
    else if (E.when === 'pick' || (!E.when && E.it && $('#e-date').value !== E.dateWas)) { at = new Date($('#e-date').value).getTime(); if (!(at > 0)) { UI.need('#e-date', 'Pick the day first.'); return; } }
    if (at > now + 6e4) { UI.need('#e-date', 'That\\'s still to come. Pick a time that has passed.'); return; }
    var num = function (sel, max) { var v = parseFloat($(sel).value); return isFinite(v) && v > 0 ? Math.min(v, max) : 0; };
    var it = E.it || { id: uid(), stepFrom: now };
    it.name = name.slice(0, 32); it.icon = E.icon; it.color = E.color; it.kind = E.kind || kindOf(name); it.mode = E.mode;
    it.amount = num('#e-amt', 9999); it.unit = $('#e-unit').value.trim().slice(0, 16); it.per = E.per; it.cost = num('#e-cost', 99999); it.mins = num('#e-mins', 1440);
    it.limit = E.limit; it.limitPer = E.limitPer;
    if (!E.it) { it.start = at; it.since = at; S.items.push(it); }
    else if (at != null) { if (it.mode === 'cut') it.start = at; else { it.since = at; if (at < it.start) it.start = at; } }
    S.cur = it.id; S.seen[it.id] = passed(it); save();
    UI.close('edit'); weekEnd = '';
    if (UI.top() === 'set') renderSet();
    renderHome();
    UI.toast(E.it ? 'Saved' : it.mode === 'cut' ? 'Counting what you have. You\\'ve got this.' : 'Counting from ' + (at > now - 9e4 ? 'now' : nice(at) + ', ' + clock(at)) + '. You\\'ve got this.');
  };
  $('#e-del').onclick = function () {
    var it = E.it; if (!it) return; var i = S.items.indexOf(it);
    S.items.splice(i, 1); if (S.cur === it.id) S.cur = S.items[0] ? S.items[0].id : ''; save();
    UI.close('edit'); if (UI.top() === 'set') renderSet(); renderHome();
    UI.toast('Stopped counting ' + it.name, { undo: function () { S.items.splice(i, 0, it); S.cur = it.id; save(); if (UI.top() === 'set') renderSet(); renderHome(); } });
  };

  /* ---------- cutting down: one more ---------- */
  function logUse(it, t) {
    var u = { t: t, n: 1 }; uses(it).push(u); save(); renderHome();
    var used = usedNow(it), lim = it.limit || 1;
    UI.toast(used > lim ? 'Logged. That\\'s ' + (used - lim) + ' over your limit. Tomorrow is a fresh start.' : 'Logged. ' + used + ' of ' + lim + (it.limitPer === 'week' ? ' this week.' : ' today.'), { undo: function () { var a = uses(it), i = a.indexOf(u); if (i >= 0) a.splice(i, 1); save(); renderHome(); } });
  }

  /* ---------- an urge, right now ---------- */
  var sos = { tick: 0, breath: 0, end: 0, idea: 0, urge: null };
  function startSos() {
    var it = item(); if (!it) return;
    $('#s-now').hidden = false; $('#s-done').hidden = true; sos.urge = null;
    var rs = UI.on('why') ? S.reasons.filter(function (r) { return r.text; }) : [];
    $('#s-why').hidden = !rs.length; if (rs.length) $('#s-why-t').textContent = rs[Math.floor(Math.random() * rs.length)].text;
    sos.idea = Math.floor(Math.random() * IDEAS.length); $('#s-idea').textContent = IDEAS[sos.idea];
    /*lines>*/
    $('#s-talk').hidden = !canTalk();
    /*<lines*/
    $('#s-slip').textContent = cut(it) ? 'I had one' : 'I gave in';
    sos.end = Date.now() + 10 * MIN; paintLeft();
    clearInterval(sos.tick); clearInterval(sos.breath);
    sos.tick = setInterval(function () { if (!$('#sosb').classList.contains('is-open')) { stopSos(); return; } paintLeft(); }, 1000);
    var inb = false, breathe = function () { inb = !inb; $('#s-circle').classList.toggle('in', inb); $('#s-word').textContent = inb ? 'Breathe in' : 'Breathe out'; };
    breathe(); sos.breath = setInterval(breathe, 4000);
    UI.sheet('sosb', { onClose: stopSos });
  }
  function paintLeft() { var l = Math.max(0, sos.end - Date.now()), m = Math.floor(l / 6e4), s = Math.floor(l % 6e4 / 1e3); $('#s-left').textContent = m + ':' + pad(s); }
  function stopSos() { clearInterval(sos.tick); clearInterval(sos.breath); }
  $('#s-next').onclick = function () { sos.idea = (sos.idea + 1 + Math.floor(Math.random() * (IDEAS.length - 1))) % IDEAS.length; $('#s-idea').textContent = IDEAS[sos.idea]; };
  $('#s-close').onclick = function () { UI.close('sosb'); };
  $('#s-ok').onclick = function () {
    var it = item(); stopSos();
    sos.urge = { t: Date.now(), lvl: 0, trig: [], helped: ['Breathing'], out: 'rode' }; urges(it).push(sos.urge); save();
    var n = urges(it).filter(function (u) { return u.out !== 'slip' && u.t > (cut(it) ? it.start : sinceOf(it)); }).length;
    $('#s-badge').innerHTML = badge(); $('#s-done-t').textContent = 'You rode it out.';
    $('#s-done-s').textContent = n === 1 ? 'Your first urge ridden out. Each one makes the next easier.' : 'That\\'s ' + n + ' urges ridden out ' + (cut(it) ? 'since you started.' : 'this run.') + ' Each one makes the next easier.';
    paintScale('#s-lvl', '#s-lvl-w', sos.urge.lvl, function (v) { sos.urge.lvl = v; save(); });
    paintChips('#s-help', HELPS, sos.urge.helped, function () { save(); });
    $('#s-now').hidden = true; $('#s-done').hidden = false;
    var b = $('#sosb .ui-sheet-body'); if (b) b.scrollTop = 0;
    renderHome();
  };
  $('#s-fin').onclick = function () { UI.close('sosb'); if (UI.top() === 'urges') renderUrges(); UI.toast('Saved. Well ridden.'); };
  /*lines>*/
  $('#s-talk').onclick = function () { openCoach('I\\'m having an urge right now.'); };
  /*<lines*/
  $('#s-slip').onclick = function () {
    var it = item(); stopSos(); UI.close('sosb');
    urges(it).push({ t: Date.now(), lvl: 0, trig: [], helped: [], out: 'slip' }); save();
    if (cut(it)) logUse(it, Date.now()); else setTimeout(function () { openSlip('now'); }, 280);
  };
  function paintScale(box, word, v, onPick) {
    var el = $(box);
    el.innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<button type="button" data-v="' + n + '" class="' + (n === v ? 'on' : '') + '" style="--lvc:' + LVC(n) + '" aria-label="' + n + ' out of 10, ' + LVL(n).toLowerCase() + '">' + n + '</button>'; }).join('');
    $(word).textContent = v ? v + ', ' + LVL(v).toLowerCase() : 'Tap a number';
    el.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-v'); onPick(n); paintScale(box, word, n, onPick); }; });
  }
  function paintChips(box, all, picked, onChange) {
    var el = $(box), list = all.concat(picked.filter(function (x) { return all.indexOf(x) < 0; }));
    el.innerHTML = list.map(function (t) { return '<button class="ui-chip' + (picked.indexOf(t) >= 0 ? ' on' : '') + '" type="button" data-t="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
    el.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { var t = b.getAttribute('data-t'), i = picked.indexOf(t); if (i >= 0) picked.splice(i, 1); else picked.push(t); b.classList.toggle('on', i < 0); if (onChange) onChange(); }; });
  }

  /* ---------- log an urge ---------- */
  var U = null;
  function openUlog(u) {
    if (!item()) return;
    U = { u: u || null, when: u ? '' : 'now', lvl: u ? u.lvl || 0 : 0, trig: u ? (u.trig || []).slice() : [], helped: u ? (u.helped || []).slice() : [], out: u ? u.out || 'rode' : 'rode' };
    $('#u-title').textContent = u ? 'This urge' : 'An urge';
    $('#u-date').value = localInput(u ? u.t : Date.now()); $('#u-note').value = u ? u.note || '' : '';
    $('#u-del-sec').hidden = !u;
    paintUlog(); UI.sheet('ulog');
  }
  function paintUlog() {
    $$('#u-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === U.when); });
    $('#u-date-wrap').hidden = !(U.when === 'pick' || (!U.when && U.u));
    paintScale('#u-lvl', '#u-lvl-w', U.lvl, function (v) { U.lvl = v; });
    paintChips('#u-trig', TRIGGERS, U.trig);
    $$('#u-out button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === U.out); });
    $('#u-help-sec').hidden = U.out === 'slip';
    paintChips('#u-help', HELPS, U.helped);
  }
  $$('#u-when [data-v]').forEach(function (b) { b.onclick = function () { U.when = b.getAttribute('data-v'); paintUlog(); }; });
  $$('#u-out button').forEach(function (b) { b.onclick = function () { U.out = b.getAttribute('data-v'); paintUlog(); }; });
  $('#u-log').onclick = function () { openUlog(null); };  // 24 December 2026: it had never been given a job
  $('#u-cancel').onclick = function () { UI.close('ulog'); };
  $('#u-save').onclick = function () {
    var it = item(), now = Date.now(), t = U.when === 'now' ? now : U.when === 'earlier' ? now - 2 * HR : new Date($('#u-date').value).getTime();
    if (U.when === 'earlier' && t < day0(now)) t = day0(now) + Math.floor((now - day0(now)) / 2);
    if (!(t > 0)) { UI.need('#u-date', 'Pick when it happened.'); return; }
    if (t > now + 6e4) { UI.need('#u-date', 'That\\'s still to come. Pick a time that has passed.'); return; }
    if (!U.lvl) { UI.need('#u-lvl', 'Tap how strong it was, from 1 to 10.'); return; }
    var note = $('#u-note').value.trim().slice(0, 400), fresh = !U.u;
    var u = U.u || {}; u.t = t; u.lvl = U.lvl; u.trig = U.trig.slice(); u.helped = U.out === 'slip' ? [] : U.helped.slice(); u.out = U.out; u.note = note;
    if (fresh) {
      urges(it).push(u);
      if (U.out === 'slip') { if (cut(it)) uses(it).push({ t: t, n: 1 }); else slips(it).push({ t: t, trig: U.trig.slice(), note: note }); }
    }
    save(); UI.close('ulog'); renderHome(); if (UI.top() === 'urges') renderUrges();
    UI.toast(fresh ? (U.out === 'slip' ? (cut(it) ? 'Logged, with the one you had.' : 'Logged, with the slip. Your days before it still count.') : 'Urge logged. Well ridden.') : 'Saved');
  };
  $('#u-del').onclick = function () { var it = item(), u = U.u; UI.close('ulog'); if (u) delUrge(it, u); renderHome(); };

  /* ---------- a slip ---------- */
  var L = null;
  function openSlip(when) {
    var it = item(); if (!it) return;
    L = { when: when || 'now', trig: [] };
    $('#l-kind').textContent = 'A slip doesn\\'t undo the ' + plural(Math.max(0, Math.floor((Date.now() - sinceOf(it)) / DAY)), 'day') + ' you\\'ve done. They still count, and you start again from here.';
    $('#l-note').value = ''; $('#l-date').value = localInput(Date.now() - HR);
    paintSlip(); UI.sheet('slip');
  }
  function paintSlip() {
    $$('#l-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === L.when); });
    $('#l-date-wrap').hidden = L.when !== 'pick';
    paintChips('#l-trig', TRIGGERS, L.trig);
  }
  $$('#l-when [data-v]').forEach(function (b) { b.onclick = function () { L.when = b.getAttribute('data-v'); paintSlip(); }; });
  $('#l-cancel').onclick = function () { UI.close('slip'); };
  $('#l-save').onclick = function () {
    var it = item(), now = Date.now(), t = L.when === 'now' ? now : L.when === 'earlier' ? Math.max(day0(now), now - 2 * HR) : new Date($('#l-date').value).getTime();
    if (!(t > 0)) { UI.need('#l-date', 'Pick when it happened.'); return; }
    if (t > now + 6e4) { UI.need('#l-date', 'That\\'s still to come. Pick a time that has passed.'); return; }
    if (t < it.start) { UI.need('#l-date', 'That\\'s before you started counting.'); return; }
    var before = Math.floor((t - sinceOf(it)) / DAY), s = { t: t, trig: L.trig.slice(), note: $('#l-note').value.trim().slice(0, 400) };
    slips(it).push(s); S.seen[it.id] = passed(it); save(); UI.close('slip'); weekEnd = ''; render(UI.top());
    UI.toast(before >= 1 && t >= sinceOf(it) ? plural(before, 'day') + ' still count. Day 1 starts now.' : 'Logged. You kept going.', { undo: function () { var a = slips(it), i = a.indexOf(s); if (i >= 0) a.splice(i, 1); S.seen[it.id] = passed(it); save(); render(UI.top()); } });
  };

  /* ---------- pledge and check in ---------- */
  $('#pledge').onclick = function () {
    var k = ymd(), was = S.pledges[k];
    if (was) { UI.toast('You pledged at ' + clock(was) + '. Just today, that\\'s all.'); return; }
    S.pledges[k] = Date.now(); save(); renderActs(item());
    UI.toast('Pledged. Just today, that\\'s all.', { undo: function () { delete S.pledges[k]; save(); renderActs(item()); } });
  };
  var C = null;
  function openCheck() {
    var it = item(); if (!it) return;
    var k = ymd(), c = S.checks[k] || {};
    C = { how: c.how || '', mood: c.mood || 0 };
    $('#c-q').textContent = cut(it) ? 'How did today go with ' + lower(it.name) + '?' : 'How did today go?';
    $('#c-how').innerHTML = howOpts(it).map(function (o) { return '<button type="button" data-v="' + o[0] + '"><i style="background:' + o[2] + '"></i>' + o[1] + '</button>'; }).join('');
    $('#c-mood').innerHTML = MOODS.map(function (m) { return '<button type="button" data-v="' + m[1] + '">' + face(m[1]) + m[0] + '</button>'; }).join('');
    $('#c-note').value = c.note || '';
    paintCheck();
    $$('#c-how [data-v]').forEach(function (b) { b.onclick = function () { C.how = b.getAttribute('data-v'); paintCheck(); }; });
    $$('#c-mood [data-v]').forEach(function (b) { b.onclick = function () { C.mood = +b.getAttribute('data-v'); paintCheck(); }; });
    UI.sheet('chk');
  }
  function paintCheck() {
    $$('#c-how [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === C.how); });
    $$('#c-mood [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === C.mood); });
  }
  $('#check').onclick = openCheck;
  $('#c-cancel').onclick = function () { UI.close('chk'); };
  $('#c-save').onclick = function () {
    if (!C.how) { UI.need('#c-how', 'Pick how the day went first.'); return; }
    var it = item(), k = ymd(); S.checks[k] = { how: C.how, mood: C.mood, note: $('#c-note').value.trim().slice(0, 600) }; save();
    UI.close('chk'); renderActs(it); if (UI.top() === 'prog') renderProg();
    if (C.how === 'slip') { setTimeout(function () { openSlip('earlier'); }, 300); return; }
    UI.toast(C.how === 'free' || C.how === 'under' ? 'Another good day. Well done.' : C.how === 'urge' ? 'You felt it and kept going. That counts double.' : 'Thanks for being honest. Tomorrow is a fresh start.');
  };
  $('#sos').onclick = startSos;

  /* ---------- reasons ---------- */
  var W = null;
  function openWhy(r) {
    W = { r: r, photo: r ? r.photo || '' : '' };
    $('#w-title').textContent = r ? 'Your reason' : 'Why I\\'m quitting'; $('#w-text').value = r ? r.text || '' : '';
    $('#w-del-wrap').hidden = !r; paintPhoto(); UI.sheet('why-s');
  }
  function paintPhoto() { var b = $('#w-photo'); b.style.backgroundImage = W.photo ? 'url(' + W.photo + ')' : ''; b.textContent = W.photo ? '' : 'Add a photo'; b.setAttribute('aria-label', W.photo ? 'Change the photo' : 'Add a photo'); }
  $('#why-add').onclick = function () { openWhy(null); };
  $('#w-cancel').onclick = function () { UI.close('why-s'); };
  $('#w-photo').onclick = async function () {
    if (!host || typeof host.photo !== 'function') { UI.toast('Photos can be added in the app on your phone.'); return; }
    var p = null; try { p = await host.photo(); } catch (e) { p = null; }
    if (p && p.thumb) { W.photo = p.thumb; paintPhoto(); }
  };
  $('#w-save').onclick = function () {
    var t = $('#w-text').value.trim().slice(0, 140); if (!t && !W.photo) { UI.need('#w-text', 'Write your reason, or add a photo.'); return; }
    if (W.r) { W.r.text = t; W.r.photo = W.photo; } else S.reasons.push({ id: uid(), text: t, photo: W.photo });
    save(); UI.close('why-s'); renderWhy();
  };
  $('#w-del').onclick = function () {
    var r = W.r, i = S.reasons.indexOf(r); if (i < 0) return; S.reasons.splice(i, 1); save(); UI.close('why-s'); renderWhy();
    UI.toast('Reason deleted', { undo: function () { S.reasons.splice(i, 0, r); save(); renderWhy(); } });
  };

  /* ---------- something to save for ---------- */
  function openGoal(it) {
    var g = S.goals[it.id];
    $('#g-name').value = g ? g.name : ''; $('#g-price').value = g ? g.price : ''; $('#g-price-l').textContent = 'Price (' + S.money + ')';
    $('#g-del-wrap').hidden = !g; UI.sheet('goal-s');
  }
  $('#g-cancel').onclick = function () { UI.close('goal-s'); };
  $('#g-save').onclick = function () {
    var n = $('#g-name').value.trim().slice(0, 32), p = parseFloat($('#g-price').value);
    if (!n) { UI.need('#g-name', 'Say what it\\'s for first.'); return; }
    if (!(p >= 1)) { UI.need('#g-price', 'Add what it costs.'); return; }
    S.goals[item().id] = { name: n, price: Math.min(p, 999999) }; save(); UI.close('goal-s'); renderWins();
  };
  $('#g-del').onclick = function () {
    var it = item(), g = S.goals[it.id]; delete S.goals[it.id]; save(); UI.close('goal-s'); renderWins();
    UI.toast('Goal removed', { undo: function () { S.goals[it.id] = g; save(); renderWins(); } });
  };

  /* ---------- today's step ---------- */
  function openStep() {
    var it = item(); if (!it) return;
    var n = stepNo(it), d = stepsDone(it);
    if (n > 30) {
      $('#t-day').textContent = 'All 30 steps'; $('#t-text').textContent = 'You\\'ve reached the end of the steps.';
      $('#t-why').textContent = 'You did ' + countDone(it) + ' of them. Going through them again can help on a hard week.';
      $('#t-done').textContent = 'Start them again'; $('#t-left').textContent = '';
    } else {
      $('#t-day').textContent = 'Step ' + n + ' of 30'; $('#t-text').textContent = STEPS[n - 1][0]; $('#t-why').textContent = STEPS[n - 1][1];
      $('#t-done').textContent = d[n] ? 'Not done yet' : 'I\\'ve done this';
      var c = countDone(it); $('#t-left').textContent = c ? plural(c, 'step') + ' done so far. A new one comes each day.' : 'A new one comes each day.';
    }
    UI.sheet('step-s');
  }
  $('#step').onclick = openStep;
  $('#t-close').onclick = function () { UI.close('step-s'); };
  $('#t-done').onclick = function () {
    var it = item(), n = stepNo(it), d = stepsDone(it);
    if (n > 30) {
      var old = { from: it.stepFrom, d: d }; it.stepFrom = Date.now(); S.steps[it.id] = {}; save(); UI.close('step-s'); renderStep(it);
      UI.toast('Starting the steps again', { undo: function () { it.stepFrom = old.from; S.steps[it.id] = old.d; save(); renderStep(it); } });
      return;
    }
    if (d[n]) delete d[n]; else d[n] = Date.now();
    save(); renderStep(it); UI.close('step-s');
    if (d[n]) UI.toast(n === 30 ? 'All the way to step 30. That\\'s something.' : 'Step ' + n + ' done. A new one tomorrow.');
  };

  /*lines>*/
  /* ---------- talk it through ---------- */
  var talk = { msgs: [], busy: false };
  // each a whole question on its own, with the thing they are quitting in it, because what is sent is exactly the words on the button
  var PROMPTS = function (w) { return ['I really want to go back to ' + w + '. What can I do right now?', 'I slipped with ' + w + '. What now?', 'How do I get through tonight without ' + w + '?']; };
  function openCoach(first) {
    if (!canTalk()) return;
    paintChat(); UI.sheet('coach');
    if (first && !talk.msgs.length) setTimeout(function () { sendTalk(first); }, 250);
  }
  // what came back: the coach's few sentences, one of ours when it was not asked, or words on their own (the old way)
  var saidOf = function (a) { return String(typeof a === 'string' ? a : a ? a.no || a.text || a.answer || a.reply || '' : '').trim(); };
  function paintChat() {
    var it = item();
    $('#k-chat').innerHTML = '<div class="qt-msg ai">' + esc('What\\'s going on with ' + lower(it ? it.name : 'it') + ' right now? Say what you\\'re quitting too: only the words you type are sent.') + '</div>' +
      talk.msgs.map(function (m) { return '<div class="qt-msg ' + m.who + '">' + esc(m.text) + '</div>'; }).join('') + (talk.busy ? '<div class="qt-msg ai wait"><i></i><i></i><i></i></div>' : '');
    $('#k-prompts').innerHTML = talk.msgs.length ? '' : PROMPTS(lower(it ? it.name : 'it')).map(function (p) { return '<button type="button">' + esc(p) + '</button>'; }).join('');
    $$('#k-prompts button').forEach(function (b) { b.onclick = function () { sendTalk(b.textContent); }; });
    var body = $('#k-body'); setTimeout(function () { body.scrollTop = body.scrollHeight; }, 30);
  }
  async function sendTalk(text) {
    text = String(text || '').trim(); if (!text) { UI.need('#k-in', 'Write what\\'s going on first.'); return; }
    if (talk.busy) return;
    talk.msgs.push({ who: 'me', text: text.slice(0, 500) }); talk.busy = true; $('#k-in').value = ''; paintChat();
    // the typed words and nothing else (22 December 2026): not what they are quitting, how long it has been, what sets it off, or
    // what was said before
    var a = null; try { a = await host.ai(text.slice(0, 500), { job: 'coach', about: 'quitting' }); } catch (e) { a = null; }
    talk.busy = false;
    talk.msgs.push({ who: 'ai', text: saidOf(a).slice(0, 1200) || (await saidNo() ? 'Nothing was asked. Send it again when you want to, or try the breathing for a minute.' : 'It couldn\\'t answer just now. Try the breathing for a minute, then ask again.') });
    paintChat();
  }
  $('#k-send').innerHTML = icon('forward');
  $('#k-send').onclick = function () { sendTalk($('#k-in').value); };
  $('#k-in').onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendTalk($('#k-in').value); } };
  $('#k-close').onclick = function () { UI.close('coach'); };
  /*<lines*/

  /* ---------- helplines ---------- */
  // which of the page's helplines are for what they are quitting: the ones for that, then the two for everybody
  function helpFor(it) { return $$('#h-list a').filter(function (a) { var k = a.getAttribute('data-for'); return !k || (!!it && k.split(' ').indexOf(it.kind) >= 0); }); }
  function openHelp() {
    var on = helpFor(item()); $$('#h-list a').forEach(function (a) { a.hidden = on.indexOf(a) < 0; });
    UI.sheet('help-s');
  }
  $('#h-close').onclick = function () { UI.close('help-s'); };


  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is counted from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }
  $('#src-close').onclick = function () { UI.close('sh-src'); }; $('#s-src').onclick = openSources;

  /* ---------- a milestone reached ---------- */
  var celeQ = 0;
  function celebrateSoon() { clearTimeout(celeQ); celeQ = setTimeout(celebrate, 900); }
  function celebrate() {
    var it = item(); if (!it || UI.top() !== 'home' || document.querySelector('.ui-sheet.is-open') || document.hidden) return;
    var p = passed(it); if (p <= (S.seen[it.id] || 0)) return;
    S.seen[it.id] = p; save();
    var ms = MS.filter(function (x) { return x[0] === p; })[0];
    $('#m-art').innerHTML = bigMedal(p);
    $('#m-t').textContent = ms[1] + (cut(it) ? ' within your limit' : ' free');
    $('#m-s').textContent = p === 1 ? 'The first day is often the hardest. You did it.' : p < 30 ? 'Every day like this makes the next one easier. Keep going.' : p < 365 ? 'This is a real change. Take a moment to notice how far you\\'ve come.' : 'A long way from where you started. Be proud of this.';
    UI.sheet('cele');
  }
  $('#m-ok').onclick = function () { UI.close('cele'); };

  /* ---------- a day ---------- */
  function openDay(k) {
    var it = item(); if (!it) return;
    var t0 = parse(k).getTime(), t1 = t0 + DAY, rows = [], inDay = function (t) { return t >= t0 && t < t1; };
    $('#day-s h2').textContent = '';
    $('#d-t').textContent = parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var act = $('#d-act');
    if (t1 <= day0(it.start)) { $('#d-s').textContent = 'Before you started counting.'; $('#d-list').innerHTML = ''; act.innerHTML = ''; UI.sheet('day-s'); return; }
    if (S.pledges[k] && UI.on('pledge')) rows.push(['done', 'Pledged', clock(S.pledges[k])]);
    var c = S.checks[k]; if (c && UI.on('pledge')) rows.push(['moon', 'Checked in', howWord(it, c.how) + (c.mood ? ', feeling ' + MOODS[c.mood - 1][0].toLowerCase() : '')]);
    var us = urges(it).filter(function (u) { return inDay(u.t); });
    if (us.length) rows.push(['bolt', plural(us.length, 'urge'), us.filter(function (u) { return u.out !== 'slip'; }).length === us.length ? (us.length === 1 ? 'Ridden out' : 'All ridden out') : us.filter(function (u) { return u.out !== 'slip'; }).length + ' ridden out']);
    if (cut(it)) {
      var n = usedOn(it, k), lim = it.limitPer === 'week' ? null : it.limit;
      $('#d-s').textContent = n ? plural(n, unitWord(it).replace(/s$/, ''), unitWord(it)) + (lim ? (n > lim ? ', over your limit of ' + lim : ', within your limit of ' + lim) : '') : 'None had';
      act.innerHTML = '<button class="ui-btn gray block" type="button" id="d-one">Log one on this day</button>';
      $('#d-one').onclick = function () { UI.close('day-s'); var at = k === ymd() ? Date.now() : t0 + 20 * HR; logUse(it, at); if (UI.top() === 'prog') renderProg(); };
    } else {
      var sl = slips(it).filter(function (s) { return inDay(s.t); });
      sl.forEach(function (s) { rows.push(['close', 'A slip at ' + clock(s.t), (s.trig || []).join(', ') || 'Nothing noted']); });
      $('#d-s').textContent = sl.length ? 'A slip, and you kept going.' : t0 > Date.now() ? 'Still to come.' : k === ymd() ? 'Free so far today.' : 'A free day.';
      act.innerHTML = sl.length ? '<button class="ui-btn gray block" type="button" id="d-unslip">Remove the slip</button>' : '<button class="ui-btn gray block" type="button" id="d-slip">Add a slip on this day</button>';
      if ($('#d-slip')) $('#d-slip').onclick = function () {
        UI.close('day-s');
        var at = k === ymd() ? Date.now() - MIN : t0 + 20 * HR;
        setTimeout(function () { openSlip('pick'); $('#l-date').value = localInput(at); paintSlip(); }, 280);
      };
      if ($('#d-unslip')) $('#d-unslip').onclick = function () {
        var a = slips(it), gone = sl.slice(); gone.forEach(function (s) { a.splice(a.indexOf(s), 1); }); S.seen[it.id] = passed(it); save(); UI.close('day-s'); render(UI.top());
        UI.toast('Slip removed', { undo: function () { gone.forEach(function (s) { a.push(s); }); S.seen[it.id] = passed(it); save(); render(UI.top()); } });
      };
    }
    $('#d-list').innerHTML = rows.length ? rows.map(function (r) { return '<div class="ui-row"><span class="ui-row-icon">' + icon(r[0]) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(r[1]) + '</span><span class="ui-row-sub">' + esc(r[2]) + '</span></span></div>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Nothing logged</span><span class="ui-row-sub">' + (k === ymd() ? 'The day is still going.' : 'A quiet day.') + '</span></span></div>';
    UI.sheet('day-s');
  }
  $('#d-close').onclick = function () { UI.close('day-s'); };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $('#gear').innerHTML = icon('settings');
  $('#gear').onclick = function () { renderSet(); UI.push('set'); };
  $('#first-own').onclick = function () { openEdit(null); };
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(UI.top()); }; });
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      render(to); UI.show(to);
    };
  });
  setInterval(paintClock, 1000);
  setInterval(function () { if (UI.top() === 'home' && !document.hidden && item()) { renderHero(item()); celebrateSoon(); } }, 5 * MIN);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(UI.top()); });
  S.items.forEach(function (it) { if (S.seen[it.id] == null) S.seen[it.id] = passed(it); }); // what was reached before is never celebrated late
  if (fresh || older) save();
  UI.show('home'); renderHome();
})();
<\/script>
</body>
</html>
`;export{e as default};