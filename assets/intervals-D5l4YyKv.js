var e=`<!doctype html>
<!-- NAME: Intervals
IDEA: A timer for anything done in steps: a quick work and rest timer, HIIT, Tabata, boxing rounds, circuits, AMRAP, EMOM, For time or a morning routine. Name each step, give it any length, then follow the big countdown, colours, sounds and voice.
SHORT: Any routine, step by step
PALETTE: #f4f4f6, #ff5a36, #ffffff, #16171d, #20c997
MODEL: Interval Timer, Timer Plus, Seconds Pro, SmartWOD, Tabata Timer -->
<html lang="en" data-seed="#ff5a36" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4f4f6">
<title>Intervals</title>
<script type="application/json" id="ui-features">
[
{
"id": "say",
"label": "Say it in your words",
"say": "Describe a timer and the steps are made for you",
"icon": "mic",
"hide": ".iv-say"
},
{
"id": "hist",
"label": "History",
"say": "Every workout on a calendar, your weekly goal and how it felt",
"icon": "calendar",
"hide": "[data-tab=hist]"
},
{
"id": "clock",
"label": "Stopwatch and countdown",
"say": "A stopwatch with laps and a quick countdown",
"icon": "timer",
"hide": "[data-tab=clock]"
},
{
"id": "wod",
"label": "AMRAP, EMOM and For time",
"say": "Workout clocks that count your rounds",
"icon": "repeat",
"hide": "#h-wodw"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --work: #ff5a36; --rest: #1fa67a; --prep: #3b6fd8; --cool: #7a5af8; --mixk: #000; --deep: 80%; }
html[data-dark] { --mixk: #fff; --deep: 72%; }
.iv-in { max-width: 720px; margin: 0 auto; }
.iv-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.iv-top h1 { margin: 0; }
.iv-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.iv-acts { display: flex; gap: 10px; margin-bottom: 2px; }
.iv-sec { margin-top: 26px; }
.iv-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.iv-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; min-width: 0; }
.iv-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); flex: none; }
.iv-more { flex: none; font: 600 16px/20px var(--ui-font); color: var(--accent); padding: 4px 0 4px 8px; }

/* the quick timer: work, rest, rounds and exercises, and a big play button */
.iv-qt { margin: 16px var(--side) 0; border-radius: 28px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05), 0 14px 34px rgba(0, 0, 0, .07); overflow: hidden; }
.iv-qband { position: relative; padding: 16px 20px 50px; background: var(--accent); color: var(--accent-ink); overflow: hidden; }
.iv-qart { position: absolute; right: -26px; top: 8px; width: 168px; height: 168px; opacity: .2; pointer-events: none; }
.iv-qhead { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.iv-qhead span { font: 700 15px/20px var(--ui-font); opacity: .92; }
.iv-qsave { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px 0 8px; border-radius: 16px; background: rgba(255, 255, 255, .22); color: inherit; font: 600 14px/1 var(--ui-font); }
.iv-qsave svg { width: 18px; height: 18px; }
.iv-qsave:active { transform: scale(.95); }
.iv-qtot { position: relative; display: block; margin-top: 6px; font: 800 66px/1 var(--ui-display); letter-spacing: -0.045em; font-variant-numeric: tabular-nums; }
.iv-qdesc { position: relative; display: block; margin-top: 6px; font: 600 15px/20px var(--ui-font); opacity: .92; }
.iv-qbody { padding: 0 14px 14px; }
.iv-qplay { position: relative; z-index: 1; display: grid; place-items: center; width: 76px; height: 76px; margin: -38px auto 10px; border-radius: 50%; background: var(--surface); color: var(--accent); box-shadow: 0 8px 22px rgba(0, 0, 0, .16), 0 0 0 5px color-mix(in srgb, var(--accent) 16%, var(--surface)); transition: transform var(--t-tick) var(--ease); }
.iv-qplay svg { width: 34px; height: 34px; margin-left: 4px; }
.iv-qplay:active { transform: scale(.92); }
.iv-qgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.iv-qtile { --rc: #ff5a36; position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 12px 14px 12px; min-height: 76px; border-radius: 20px; background: color-mix(in srgb, var(--rc) 9%, var(--surface)); text-align: left; color: var(--ink); transition: transform var(--t-tick) var(--ease); }
.iv-qtile:active { transform: scale(.97); }
.iv-qtile .lb { font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.iv-qtile b { font: 800 28px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--rc) var(--deep), var(--mixk)); }
.iv-qtile b.off { color: var(--ink3); font-size: 24px; }
.iv-qtile .ic { position: absolute; right: 12px; top: 12px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--rc); color: #fff; }
.iv-qtile .ic svg { width: 17px; height: 17px; }
.iv-qmore { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.iv-pill { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px 0 10px; border-radius: 18px; background: var(--fill); color: var(--ink); font: 600 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-pill i { width: 10px; height: 10px; border-radius: 50%; flex: none; }
.iv-pill b { font-weight: 700; }
.iv-pill:active { transform: scale(.96); }

/* workout clocks: AMRAP, EMOM and For time */
.iv-wods { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.iv-wod { --wc: #f76b15; position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-height: 108px; padding: 12px; border-radius: 20px; background: var(--wc); color: #fff; text-align: left; overflow: hidden; transition: transform var(--t-tick) var(--ease); }
.iv-wod:active { transform: scale(.96); }
.iv-wod b { font: 800 18px/22px var(--ui-display); letter-spacing: -0.01em; }
.iv-wod small { font: 500 13px/17px var(--ui-font); opacity: .94; }
.iv-wod em { margin-top: auto; font-style: normal; font: 700 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; background: rgba(255, 255, 255, .22); padding: 3px 8px; border-radius: 9px; }
.iv-wod svg.deco { position: absolute; right: -14px; bottom: -14px; width: 64px; height: 64px; opacity: .18; }

/* your own timers */
.iv-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.iv-card { --c: #ff5a36; position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 12px; padding: 14px 14px 14px 18px; border-radius: 22px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05), 0 10px 24px rgba(0, 0, 0, .06); color: var(--ink); overflow: hidden; }
.iv-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 5px; background: var(--c); }
.iv-cbtn { position: absolute; inset: 0; z-index: 0; border-radius: inherit; }
.iv-cbtn:active { background: color-mix(in srgb, var(--ink) 4%, transparent); }
.iv-card .nm, .iv-card .ds, .iv-card .dn, .iv-card .iv-strip { position: relative; pointer-events: none; }
.iv-card .nm { font: 700 18px/23px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-card .ds { grid-column: 1; font: 500 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-card .ds b { color: color-mix(in srgb, var(--c) var(--deep), var(--mixk)); font-weight: 800; font-variant-numeric: tabular-nums; }
.iv-card .dn { grid-column: 1; font: 500 13px/17px var(--ui-font); color: var(--ink3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-cplay { position: relative; z-index: 1; grid-column: 2; grid-row: 1 / span 3; width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: var(--c); color: #fff; box-shadow: 0 3px 8px rgba(0, 0, 0, .18); transition: transform var(--t-tick) var(--ease); }
.iv-cplay svg { width: 24px; height: 24px; margin-left: 3px; }
.iv-cplay:active { transform: scale(.9); }
.iv-strip { grid-column: 1 / -1; display: flex; gap: 2px; height: 10px; margin-top: 10px; border-radius: 5px; overflow: hidden; }
.iv-strip i { display: block; height: 100%; }
.iv-none { display: flex; align-items: center; gap: 14px; margin: 0 var(--side); padding: 16px; border-radius: 22px; border: 1.5px dashed color-mix(in srgb, var(--ink) 16%, transparent); }
.iv-none svg { width: 58px; height: 58px; flex: none; }
.iv-none p { margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.iv-none p b { display: block; color: var(--ink); font: 700 16px/21px var(--ui-font); margin-bottom: 2px; }
.iv-none .ui-btn { margin-top: 10px; }

/* ready-made timers */
.iv-quick { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.iv-q { --c: #ff5a36; display: flex; flex-direction: column; gap: 3px; padding: 14px; border-radius: 20px; background: var(--surface); text-align: left; color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); min-width: 0; transition: transform var(--t-tick) var(--ease); }
.iv-q:active { transform: scale(.97); }
.iv-q b { font: 700 16px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-q small { font: 500 13px/17px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-q em { font-style: normal; font: 800 22px/1 var(--ui-display); color: color-mix(in srgb, var(--c) var(--deep), var(--mixk)); font-variant-numeric: tabular-nums; margin-top: 6px; }
.iv-q .iv-strip { height: 6px; margin-top: 8px; }
.iv-lcard { --c: #ff5a36; position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; align-items: center; padding: 14px 14px 14px 16px; border-radius: 20px; background: var(--surface); color: var(--ink); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.iv-lcard .nm { position: relative; pointer-events: none; font: 700 17px/22px var(--ui-font); }
.iv-lcard .ds { position: relative; pointer-events: none; grid-column: 1; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.iv-lcard .ds b { color: color-mix(in srgb, var(--c) var(--deep), var(--mixk)); font-weight: 800; font-variant-numeric: tabular-nums; }
.iv-lcard .iv-strip { position: relative; pointer-events: none; height: 7px; margin-top: 8px; }
.iv-lcard .iv-cplay { width: 42px; height: 42px; }
.iv-lcard .iv-cplay svg { width: 20px; height: 20px; }
.iv-lsec { padding: 18px var(--side) 8px; font: 700 13px/16px var(--ui-font); letter-spacing: .02em; color: var(--ink3); }

/* a sheet's own list inside its padding */
.iv-inlist { margin-left: 0; margin-right: 0; }

/* the editor: named steps of any length, in one or more sections */
.iv-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.iv-labrow { display: flex; align-items: baseline; justify-content: space-between; }
.iv-labrow .iv-lab { margin-bottom: 8px; }
.iv-labrow > span:last-child { font: 500 14px/18px var(--ui-font); color: var(--ink3); }
.iv-cols { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.iv-cols button { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: #fff; transition: transform var(--t-tick) var(--ease); }
.iv-cols button svg { width: 16px; height: 16px; opacity: 0; }
.iv-cols button.on { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px currentColor; }
.iv-cols button.on svg { opacity: 1; color: #fff; }
.iv-say { margin-top: 14px; padding: 12px; border-radius: 18px; background: color-mix(in srgb, var(--accent) 9%, var(--surface)); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 22%, transparent); }
.iv-say textarea { display: block; width: 100%; min-height: 76px; resize: none; border: 0; background: transparent; padding: 2px 2px 6px; font: 400 16px/22px var(--ui-font); color: var(--ink); outline: none; }
.iv-say textarea::placeholder { color: var(--ink3); }
.iv-sayrow { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.iv-sayrow span { display: flex; align-items: center; gap: 6px; font: 500 13px/17px var(--ui-font); color: var(--ink2); min-width: 0; }
.iv-sayrow span svg { width: 16px; height: 16px; flex: none; color: var(--accent); }
.iv-sayrow .ui-btn { flex: none; }
.iv-blk { margin-top: 18px; }
.iv-blk.multi { padding: 12px; border-radius: 22px; background: color-mix(in srgb, var(--ink) 3.5%, var(--surface)); box-shadow: inset 0 0 0 1px var(--line); }
.iv-sech { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.iv-sech input { flex: 1; min-width: 0; height: 40px; border: 0; border-radius: 12px; background: var(--fill); padding: 0 12px; font: 700 16px/20px var(--ui-font); color: var(--ink); outline: none; }
.iv-sech input::placeholder { color: var(--ink3); font-weight: 600; }
.iv-steps { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.iv-srow { display: flex; align-items: center; gap: 8px; padding: 6px 6px 6px 4px; border-radius: 16px; background: var(--fill); position: relative; transition: box-shadow var(--t-tick) linear; }
.iv-blk.multi .iv-srow { background: var(--surface); }
.iv-srow.is-drag { z-index: 2; box-shadow: 0 10px 28px rgba(0, 0, 0, .18); background: var(--surface); transition: none; }
.iv-grip { width: 30px; height: 40px; flex: none; display: grid; place-items: center; color: var(--ink3); touch-action: none; cursor: grab; }
.iv-grip svg { width: 18px; height: 18px; }
.iv-dot { width: 26px; height: 26px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(255, 255, 255, .5); }
.iv-sname { flex: 1; min-width: 0; height: 40px; border: 0; background: transparent; padding: 0 4px; font: 600 16px/20px var(--ui-font); color: var(--ink); outline: none; text-overflow: ellipsis; }
.iv-sname::placeholder { color: var(--ink3); font-weight: 500; }
.iv-stime { flex: none; min-width: 64px; height: 40px; padding: 0 12px; border-radius: 12px; background: var(--surface); font: 700 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.iv-blk.multi .iv-stime { background: var(--fill); }
.iv-sx { width: 36px; height: 40px; flex: none; display: grid; place-items: center; color: var(--ink3); border-radius: 12px; }
.iv-sx svg { width: 18px; height: 18px; }
.iv-addstep { margin-top: 10px; }
.iv-addsec { margin-top: 12px; }
.iv-opt .ui-row-value { flex: none; }
.iv-val { min-width: 64px; height: 36px; padding: 0 12px; border-radius: 12px; background: var(--fill); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.iv-val.off { color: var(--ink3); font-weight: 600; }
.iv-num { display: flex; align-items: center; gap: 4px; flex: none; }
.iv-num button { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.iv-num button svg { width: 18px; height: 18px; }
.iv-num span { min-width: 40px; text-align: center; font: 700 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-blk .ui-list { margin-top: 10px; }
.iv-total { margin-top: 18px; padding: 14px 16px; border-radius: 16px; background: color-mix(in srgb, var(--accent) 12%, var(--surface)); display: flex; justify-content: space-between; align-items: baseline; font: 600 15px/20px var(--ui-font); }
.iv-total b { font: 800 24px/1 var(--ui-display); font-variant-numeric: tabular-nums; }

/* choosing a length or a number: type it, nudge it, drag the ruler or tap a common one */
.iv-tbig { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 6px 0 12px; }
.iv-tbig button { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); flex: none; }
.iv-tbig button svg { width: 22px; height: 22px; }
.iv-tbig input { width: 170px; height: 70px; border: 0; border-radius: 20px; background: color-mix(in srgb, var(--pc, var(--accent)) 10%, var(--surface)); text-align: center; font: 800 44px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--pc, var(--accent)) var(--deep), var(--mixk)); outline: none; }
.iv-tbig input:focus { box-shadow: inset 0 0 0 2px var(--pc, var(--accent)); }
.iv-ruler { position: relative; height: 66px; margin: 0 calc(-1 * var(--side)) 14px; }
.iv-ruler::before, .iv-ruler::after { content: ""; position: absolute; top: 0; bottom: 0; width: 48px; z-index: 1; pointer-events: none; }
.iv-ruler::before { left: 0; background: linear-gradient(90deg, var(--surface), transparent); }
.iv-ruler::after { right: 0; background: linear-gradient(-90deg, var(--surface), transparent); }
.iv-rtrack { position: relative; display: flex; height: 100%; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; scrollbar-width: none; overscroll-behavior-x: contain; }
.iv-rtrack::-webkit-scrollbar { display: none; }
.iv-rtrack > s { flex: none; display: block; width: calc(50% - 6px); }
.iv-rtrack > i { position: relative; flex: none; width: 12px; height: 100%; scroll-snap-align: center; font-style: normal; }
.iv-rtrack > i::before { content: ""; position: absolute; left: 5px; top: 8px; width: 2px; height: 12px; border-radius: 1px; background: color-mix(in srgb, var(--ink) 22%, transparent); }
.iv-rtrack > i.mid::before { height: 18px; background: color-mix(in srgb, var(--ink) 34%, transparent); }
.iv-rtrack > i.maj::before { height: 26px; background: color-mix(in srgb, var(--ink) 55%, transparent); }
.iv-rtrack > i b { position: absolute; left: 6px; top: 40px; transform: translateX(-50%); font: 600 12px/14px var(--ui-font); color: var(--ink2); white-space: nowrap; font-variant-numeric: tabular-nums; }
.iv-rmark { position: absolute; left: 50%; top: 2px; width: 4px; height: 38px; margin-left: -2px; border-radius: 2px; background: var(--pc, var(--accent)); z-index: 2; pointer-events: none; }
.iv-tchips { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.iv-tchips button { height: 42px; border-radius: 12px; background: var(--fill); font: 600 15px/1 var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; }
.iv-tchips button.on { background: var(--pc, var(--accent)); color: #fff; }
.iv-thint { margin: 14px 2px 4px; font: 500 13px/18px var(--ui-font); color: var(--ink2); text-align: center; }

/* a ready-made timer before it starts */
.iv-pvtop { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-top: 4px; }
.iv-pvtop b { font: 800 44px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--pc, var(--accent)) var(--deep), var(--mixk)); }
.iv-pvtop span { font: 500 15px/20px var(--ui-font); color: var(--ink2); text-align: right; }
.iv-pvabout { margin: 10px 0 0; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
.iv-pvlist { margin-top: 14px; display: grid; gap: 6px; }
.iv-pvsec { margin-top: 8px; font: 700 13px/16px var(--ui-font); letter-spacing: .02em; color: var(--ink3); }
.iv-pvrow { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-radius: 14px; background: var(--fill); font: 600 15px/20px var(--ui-font); }
.iv-pvrow i { width: 12px; height: 12px; border-radius: 50%; flex: none; }
.iv-pvrow span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-pvrow b { font-variant-numeric: tabular-nums; }
.iv-pvrow.soft { background: transparent; padding: 4px 12px; color: var(--ink2); font-weight: 500; }
.iv-pvbtns { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }

/* workout clocks: setting one up */
.iv-wodtop { display: flex; align-items: center; gap: 12px; margin: 4px 0 6px; }
.iv-wodtop i { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; color: #fff; flex: none; }
.iv-wodtop i svg { width: 24px; height: 24px; }
.iv-wodtop p { margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.iv-wodtop p b { display: block; color: var(--ink); font: 800 20px/24px var(--ui-display); }
.iv-note { display: block; width: 100%; min-height: 70px; margin-top: 8px; resize: none; border: 0; border-radius: 14px; background: var(--fill); padding: 12px; font: 400 16px/22px var(--ui-font); color: var(--ink); outline: none; }

/* the clock: a stopwatch and a quick countdown */
.iv-clk { display: flex; flex-direction: column; align-items: center; padding: 6px var(--side) 0; }
.iv-dialw { position: relative; width: min(74vw, 36vh, 290px); aspect-ratio: 1; margin-top: 8px; }
.iv-dialw svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.iv-digits { margin-top: 10px; font: 300 56px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--ink); }
.iv-digits small { font-size: 34px; color: var(--ink2); }
.iv-clkbtns { width: 100%; display: flex; justify-content: space-between; align-items: center; margin-top: 16px; }
.iv-cb { width: 82px; height: 82px; border-radius: 50%; display: grid; place-items: center; font: 600 15px/1 var(--ui-font); background: var(--fill); color: var(--ink); box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--fill); transition: transform var(--t-tick) var(--ease), background var(--t-tick) linear; }
.iv-cb:active { transform: scale(.93); }
.iv-cb.go { background: color-mix(in srgb, #1fa67a 18%, var(--surface)); color: color-mix(in srgb, #1fa67a var(--deep), var(--mixk)); box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px color-mix(in srgb, #1fa67a 18%, var(--surface)); }
.iv-cb.stop { background: color-mix(in srgb, #e5484d 16%, var(--surface)); color: color-mix(in srgb, #e5484d var(--deep), var(--mixk)); box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px color-mix(in srgb, #e5484d 16%, var(--surface)); }
.iv-cb.warn { background: color-mix(in srgb, #f59e0b 20%, var(--surface)); color: color-mix(in srgb, #d97706 var(--deep), var(--mixk)); box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px color-mix(in srgb, #f59e0b 20%, var(--surface)); }
.iv-cb[disabled] { opacity: .45; }
.iv-mid { font: 600 15px/20px var(--ui-font); color: var(--ink2); text-align: center; }
.iv-laps { width: 100%; margin-top: 18px; }
.iv-lap { display: flex; justify-content: space-between; align-items: center; height: 46px; padding: 0; border-top: .5px solid var(--line); font: 500 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-lap:last-child { border-bottom: .5px solid var(--line); }
.iv-lap.best { color: color-mix(in srgb, #1fa67a var(--deep), var(--mixk)); font-weight: 700; }
.iv-lap.worst { color: color-mix(in srgb, #e5484d var(--deep), var(--mixk)); font-weight: 700; }
.iv-lap small { font: 600 12px/1 var(--ui-font); letter-spacing: .02em; margin-left: 8px; }
.iv-cdgrid { width: 100%; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
.iv-cdgrid button { height: 58px; border-radius: 18px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); font: 700 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); transition: transform var(--t-tick) var(--ease); }
.iv-cdgrid button:active { transform: scale(.95); }
.iv-cdgrid button.own { background: var(--fill); color: var(--accent); font-weight: 600; font-size: 15px; }
.iv-cdmid { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.iv-cdmid b { font: 300 58px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.iv-cdmid span { margin-top: 6px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.iv-cdring { fill: none; stroke-linecap: round; transition: stroke-dashoffset 260ms linear; }

.iv-sndic { width: 30px; height: 30px; margin-right: 12px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--accent); flex: none; }
.iv-sndic svg { width: 15px; height: 15px; margin-left: 2px; }

/* history */
.iv-goal { display: flex; align-items: center; gap: 16px; margin: 0 var(--side); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); width: calc(100% - 2 * var(--side)); text-align: left; color: var(--ink); }
.iv-goal .ui-ring { flex: none; }
.iv-goal .ui-ring > div { display: flex; flex-direction: column; align-items: center; justify-content: center; }
.iv-goal .ui-ring b { font: 800 24px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.iv-goal .ui-ring small { font: 600 11px/14px var(--ui-font); color: var(--ink2); }
.iv-goal p { margin: 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.iv-goal p b { display: block; color: var(--ink); font: 700 18px/23px var(--ui-font); margin-bottom: 2px; }
.iv-goal:active { transform: scale(.98); }
.iv-wk7 { display: flex; gap: 6px; margin-top: 8px; }
.iv-wk7 i { flex: 1; height: 8px; border-radius: 4px; background: var(--fill); }
.iv-wk7 i.on { background: var(--accent); }
.iv-box { margin: 0 var(--side); padding: 14px 14px 10px; border-radius: 22px; background: var(--surface); box-shadow: 0 1px 2px rgba(0, 0, 0, .05); }
.iv-box .ui-seg { margin-bottom: 14px; }
.iv-lg { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 10px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.iv-lg span { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
.iv-lg i { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.iv-mhead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.iv-mhead b { font: 700 17px/22px var(--ui-font); }
.iv-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 4px; }
.iv-cal > i { font: 500 12px/16px var(--ui-font); font-style: normal; color: var(--ink3); text-align: center; padding-bottom: 4px; }
.iv-cal > button, .iv-cal > span { height: 48px; display: flex; flex-direction: column; align-items: center; justify-content: flex-start; gap: 4px; padding-top: 4px; border-radius: 12px; font: 500 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.iv-cal > button.has { font-weight: 700; }
.iv-cal > button.today { background: color-mix(in srgb, var(--accent) 12%, transparent); color: color-mix(in srgb, var(--accent) var(--deep), var(--mixk)); }
.iv-cal > button:disabled { color: var(--ink3); opacity: 1; }
.iv-cal > button:active { background: var(--fill); }
.iv-cal em { display: flex; gap: 3px; height: 7px; }
.iv-cal em i { width: 7px; height: 7px; border-radius: 50%; }
.iv-day { padding: 16px var(--side) 6px; font: 700 13px/16px var(--ui-font); letter-spacing: .02em; color: var(--ink3); }
.iv-ses { gap: 12px; }
.iv-ses .sd { width: 12px; height: 12px; border-radius: 50%; flex: none; }
.iv-ses .ui-row-main { min-width: 0; }
.iv-ses .ui-row-title, .iv-ses .ui-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-ses .ui-row-value { display: flex; align-items: center; gap: 8px; font-variant-numeric: tabular-nums; }
.iv-face { width: 26px; height: 26px; flex: none; display: block; }
.iv-hlist { margin: 0 var(--side); border-radius: 18px; overflow: hidden; background: var(--surface); }

/* how it felt */
.iv-feel { display: flex; justify-content: space-between; gap: 6px; }
.iv-feel button { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 0; border-radius: 16px; font: 600 12px/15px var(--ui-font); color: var(--ink2); transition: transform var(--t-tick) var(--ease), background var(--t-tick) linear; }
.iv-feel button svg { width: 40px; height: 40px; transition: transform var(--t-tick) var(--ease); }
.iv-feel button.on { background: var(--fill); color: var(--ink); }
.iv-feel button.on svg { transform: scale(1.12); }
.iv-feel button:active svg { transform: scale(.9); }
.iv-split { display: flex; justify-content: space-between; align-items: center; height: 40px; border-bottom: .5px solid var(--line); font: 500 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-split em { font-style: normal; font-weight: 700; font-size: 14px; margin-left: 10px; }
.iv-split em.up { color: color-mix(in srgb, #e5484d var(--deep), var(--mixk)); }
.iv-split em.down { color: color-mix(in srgb, #1fa67a var(--deep), var(--mixk)); }
.iv-figs3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 6px; }
.iv-figs3 div { padding: 12px; border-radius: 16px; background: var(--fill); }
.iv-figs3 b { display: block; font: 800 22px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.iv-figs3 small { display: block; margin-top: 4px; font: 500 13px/16px var(--ui-font); color: var(--ink2); }

/* running */
.iv-run { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; background: var(--pc, #ff5a36); color: #fff; transition: background-color 380ms ease; overflow: hidden; }
.iv-run[hidden] { display: none !important; }
.iv-run-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.iv-run-top button { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .2); color: #fff; flex: none; }
.iv-run-top button svg { width: 22px; height: 22px; }
.iv-run-top span { font: 700 16px/20px var(--ui-font); opacity: .94; font-variant-numeric: tabular-nums; text-align: center; min-width: 0; }
.iv-run-mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 var(--side); gap: 4px; min-height: 0; }
.iv-chip { display: inline-block; max-width: 100%; padding: 4px 12px; border-radius: 12px; background: rgba(0, 0, 0, .16); font: 700 14px/18px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-ph { font: 800 34px/1.1 var(--ui-display); letter-spacing: -0.02em; max-width: 100%; overflow-wrap: anywhere; }
.iv-dial { position: relative; width: min(74vw, 38vh, 330px); aspect-ratio: 1; display: grid; place-items: center; margin: 6px 0 2px; border-radius: 50%; }
.iv-dial svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.iv-dial circle { fill: none; stroke-width: 9; }
.iv-dial .tr { stroke: rgba(255, 255, 255, .22); }
.iv-dial .br { stroke: #fff; stroke-linecap: round; transition: stroke-dashoffset 220ms linear; }
.iv-dialin { position: relative; display: flex; flex-direction: column; align-items: center; }
.iv-big { font: 800 min(28vw, 17vh, 144px)/0.95 var(--ui-display); letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
.iv-big.long { font-size: min(21vw, 13vh, 110px); }
.iv-big.pop { animation: iv-pop 360ms var(--ease); }
@keyframes iv-pop { 0% { transform: scale(1.12); } 100% { transform: scale(1); } }
.iv-tap { margin-top: 6px; font: 600 14px/18px var(--ui-font); opacity: .8; }
.iv-round { font: 700 18px/23px var(--ui-font); opacity: .92; }
.iv-up { --nc: #1fa67a; position: relative; display: flex; align-items: center; gap: 12px; margin: 10px var(--side) 12px; padding: 12px 16px; border-radius: 18px; background: var(--nc); box-shadow: 0 0 0 2px rgba(255, 255, 255, .5); overflow: hidden; }
.iv-up::before { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(115deg, rgba(255, 255, 255, .1) 0 14px, transparent 14px 28px); pointer-events: none; }
.iv-up small { position: relative; flex: none; font: 700 12px/14px var(--ui-font); letter-spacing: .04em; opacity: .9; }
.iv-up b { position: relative; flex: 1; min-width: 0; font: 800 22px/26px var(--ui-display); letter-spacing: -0.01em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.iv-up span { position: relative; flex: none; font: 700 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.iv-up.last { --nc: rgba(0, 0, 0, .2); }
.iv-bar { display: flex; gap: 2px; height: 8px; margin: 0 var(--side) 16px; border-radius: 4px; overflow: hidden; flex: none; }
.iv-bar i { display: block; height: 100%; background: rgba(255, 255, 255, .3); position: relative; overflow: hidden; }
.iv-bar i.done { background: rgba(255, 255, 255, .95); }
.iv-bar i b { position: absolute; inset: 0 auto 0 0; background: rgba(255, 255, 255, .95); }
.iv-run-bot { display: flex; justify-content: center; align-items: center; gap: 18px; padding: 0 var(--side) calc(var(--safe-bottom) + 24px); flex: none; }
.iv-run-bot button { width: 62px; height: 62px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .2); color: #fff; flex: none; transition: transform var(--t-tick) var(--ease); }
.iv-run-bot button:active { transform: scale(.92); }
.iv-run-bot button svg { width: 26px; height: 26px; }
.iv-run-bot button.main { width: 84px; height: 84px; background: #fff; color: var(--pc, #ff5a36); }
.iv-run-bot button.main svg { width: 34px; height: 34px; }
.iv-count { width: 116px !important; height: 116px !important; flex-direction: column; background: #fff !important; color: var(--pc, #ff5a36) !important; box-shadow: 0 10px 30px rgba(0, 0, 0, .2); }
.iv-count b { font: 800 44px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.iv-count small { font: 700 12px/14px var(--ui-font); letter-spacing: .02em; }
.iv-count.bump { animation: iv-pop 300ms var(--ease); }
.iv-fin { height: 44px; padding: 0 22px; border-radius: 22px; background: rgba(255, 255, 255, .22); color: #fff; font: 700 16px/1 var(--ui-font); margin: 0 auto 14px; display: block; transition: background var(--t-tick) linear; }
.iv-fin.sure { background: #fff; color: var(--pc, #ff5a36); }
.iv-last { font: 600 16px/21px var(--ui-font); opacity: .92; font-variant-numeric: tabular-nums; }
.iv-wnote { max-width: 100%; margin-top: 6px; padding: 8px 12px; border-radius: 12px; background: rgba(0, 0, 0, .14); font: 500 15px/20px var(--ui-font); }

/* done */
.iv-done { width: 100%; display: flex; flex-direction: column; align-items: center; }
.iv-done h2 { margin: 0; font: 800 34px/1.1 var(--ui-display); }
.iv-done > p { margin: 6px 0 0; font: 600 18px/24px var(--ui-font); opacity: .92; }
.iv-dfigs { display: flex; gap: 26px; justify-content: center; margin-top: 18px; }
.iv-dfigs b { display: block; font: 800 30px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.iv-dfigs small { font: 600 14px/18px var(--ui-font); opacity: .86; }
.iv-dfeel { width: 100%; max-width: 420px; margin-top: 18px; padding: 12px; border-radius: 22px; background: rgba(0, 0, 0, .14); }
.iv-dfeel p { margin: 0 0 6px; font: 700 15px/20px var(--ui-font); }
.iv-dfeel .iv-feel button { color: #fff; }
.iv-dfeel .iv-feel button.on { background: rgba(255, 255, 255, .22); color: #fff; }
.iv-dfeel input { width: 100%; height: 44px; margin-top: 8px; border: 0; border-radius: 14px; background: rgba(255, 255, 255, .2); padding: 0 14px; font: 500 16px/20px var(--ui-font); color: #fff; outline: none; }
.iv-dfeel input::placeholder { color: rgba(255, 255, 255, .78); }
.iv-dsplits { width: 100%; max-width: 420px; margin-top: 14px; padding: 4px 14px; border-radius: 18px; background: rgba(0, 0, 0, .14); text-align: left; }
.iv-dsplits .iv-split { border-color: rgba(255, 255, 255, .25); }
.iv-dsplits .iv-split:last-child { border-bottom: 0; }
.iv-dsplits .iv-split em.up { color: #ffe0de; }
.iv-dsplits .iv-split em.down { color: #d8ffe9; }
.iv-conf { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.iv-conf i { position: absolute; top: -20px; width: 9px; height: 14px; border-radius: 2px; animation: iv-fall 2.6s cubic-bezier(.25, .6, .5, 1) forwards; }
@keyframes iv-fall { 0% { transform: translate3d(0, -20px, 0) rotate(0); opacity: 1; } 100% { transform: translate3d(var(--dx, 0), 105vh, 0) rotate(var(--rot, 540deg)); opacity: .9; } }
html.ui-still .iv-conf { display: none; }
@media (prefers-reduced-motion: reduce) { .iv-big.pop, .iv-count.bump { animation: none; } .iv-run { transition: none; } .iv-conf { display: none; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <!-- the timer: a quick timer, workout clocks, your own timers and ready-made ones -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="iv-in">
      <div class="iv-top"><div><h1 class="ui-largetitle">Timer</h1><p id="h-sub"></p></div><div class="iv-acts"><button class="ui-roundbtn" type="button" id="h-new" aria-label="Make a timer"></button><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div></div>
      <div class="iv-qt" id="q">
        <div class="iv-qband">
          <svg class="iv-qart" viewBox="0 0 160 160" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round"><rect x="68" y="4" width="24" height="12" rx="4" stroke-width="6"/><path d="M80 16v12M124 40l8-8" stroke-width="6"/><circle cx="80" cy="92" r="60" stroke-width="7"/><g id="q-ticks" stroke-width="5"></g><path d="M80 92V50" stroke-width="8"/><path d="M80 32a60 60 0 0 1 52 30" stroke-width="16"/></g><circle cx="80" cy="92" r="8" fill="currentColor"/></svg>
          <div class="iv-qhead"><span>Quick timer</span><button type="button" class="iv-qsave" id="q-save" aria-label="Save the quick timer as one of your timers"></button></div>
          <b class="iv-qtot" id="q-tot"></b>
          <span class="iv-qdesc" id="q-desc"></span>
        </div>
        <div class="iv-qbody">
          <button class="iv-qplay" type="button" id="q-play" aria-label="Start the quick timer"></button>
          <div class="iv-qgrid" id="q-rows"></div>
          <div class="iv-qmore" id="q-more"></div>
        </div>
      </div>
      <div class="iv-sec" id="h-wodw" data-f="wod"><div class="iv-sh"><h2>Workout clocks</h2></div><div class="iv-wods" id="h-wods"></div></div>
      <div class="iv-sec"><div class="iv-sh"><h2>Your timers</h2><span id="h-mine-n"></span></div><div id="h-mine"></div></div>
      <div class="iv-sec"><div class="iv-sh"><h2>Ready-made</h2><button class="iv-more" type="button" id="h-all">See all</button></div><div class="iv-quick" id="h-quick"></div></div>
      <div style="height:20px"></div>
    </div></div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="timer"></span>Timer</button>
      <button class="ui-tab" type="button" data-tab="clock"><span data-ti="clock"></span>Clock</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
    </nav>
  </section>

  <!-- every ready-made timer -->
  <section class="ui-screen" id="lib" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Ready-made</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="iv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Ready-made</h1></div>
      <div class="ui-pad" style="margin-top:6px"><div class="ui-chips scroll" id="l-chips"></div></div>
      <div id="l-list"></div>
      <div style="height:30px"></div>
    </div></div>
  </section>

  <!-- the clock: a stopwatch and a quick countdown -->
  <section class="ui-screen has-tabbar" id="clock" hidden>
    <div class="ui-scroll"><div class="iv-in">
      <div class="iv-top"><div><h1 class="ui-largetitle">Clock</h1><p id="c-sub"></p></div></div>
      <div class="ui-pad" style="margin-top:14px"><div class="ui-seg" id="c-seg" data-panes="c-panes"><button type="button" class="on" aria-selected="true">Stopwatch</button><button type="button" aria-selected="false">Countdown</button></div></div>
      <div id="c-panes">
        <div class="ui-pane" id="c-sw">
          <div class="iv-clk">
            <div class="iv-dialw" id="sw-dial"></div>
            <div class="iv-digits" id="sw-t">0:00<small>.00</small></div>
            <div class="iv-clkbtns"><button class="iv-cb" type="button" id="sw-l">Lap</button><span class="iv-mid" id="sw-mid"></span><button class="iv-cb go" type="button" id="sw-s">Start</button></div>
            <div class="iv-laps" id="sw-laps"></div>
          </div>
        </div>
        <div class="ui-pane" id="c-cd" hidden>
          <div class="iv-clk">
            <div class="iv-dialw" id="cd-dial"></div>
            <div class="iv-clkbtns" id="cd-btns"><button class="iv-cb" type="button" id="cd-x">Cancel</button><button class="iv-cb" type="button" id="cd-plus">+1 min</button><button class="iv-cb warn" type="button" id="cd-p">Pause</button></div>
            <div class="iv-cdgrid" id="cd-grid"></div>
          </div>
        </div>
      </div>
      <div style="height:20px"></div>
    </div></div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="timer"></span>Timer</button>
      <button class="ui-tab on" type="button" data-tab="clock"><span data-ti="clock"></span>Clock</button>
      <button class="ui-tab" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
    </nav>
  </section>

  <!-- history: the week, a calendar, what you do most and every workout -->
  <section class="ui-screen has-tabbar" id="hist" hidden>
    <div class="ui-scroll"><div class="iv-in">
      <div class="iv-top"><div><h1 class="ui-largetitle">History</h1><p id="y-sub"></p></div></div>
      <div id="y-empty"></div>
      <div id="y-body">
        <div class="iv-sec" style="margin-top:18px"><button class="iv-goal" type="button" id="y-goal"></button></div>
        <div class="iv-sec" style="margin-top:22px"><div class="ui-figures" id="y-figs"></div></div>
        <div class="iv-sec"><div class="iv-sh"><h2 id="y-bt">This week</h2><span id="y-bs"></span></div><div class="iv-box"><div class="ui-seg" id="y-seg"><button type="button" data-r="w" class="on" aria-pressed="true">Week</button><button type="button" data-r="m" aria-pressed="false">Month</button><button type="button" data-r="y" aria-pressed="false">Year</button></div><div id="y-bars"></div><div class="iv-lg" id="y-lg"></div></div></div>
        <div class="iv-sec"><div class="iv-box"><div class="iv-mhead"><button class="ui-iconbtn" type="button" id="m-prev" aria-label="Month before"></button><b id="m-lab"></b><button class="ui-iconbtn" type="button" id="m-next" aria-label="Month after"></button></div><div class="iv-cal" id="y-cal"></div></div></div>
        <div class="iv-sec" id="y-topw"><div class="iv-sh"><h2>Most done</h2><span id="y-tops"></span></div><div class="iv-hlist" id="y-top"></div></div>
        <div class="iv-sec"><div class="iv-sh"><h2 id="y-lt"></h2><span id="y-ls"></span></div><div id="y-list"></div></div>
      </div>
      <div style="height:20px"></div>
    </div></div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="timer"></span>Timer</button>
      <button class="ui-tab" type="button" data-tab="clock"><span data-ti="clock"></span>Clock</button>
      <button class="ui-tab on" type="button" data-tab="hist"><span data-ti="calendar"></span>History</button>
    </nav>
  </section>

  <!-- settings -->
  <section class="ui-screen" id="set" data-sub="Your timers, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="iv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Sound</h3></div><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sounds</span><span class="ui-row-sub">At each change and for the last seconds</span></span><button class="ui-switch" type="button" role="switch" id="st-beep" aria-label="Sounds"></button></div>
        <div id="st-snds"></div>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Count down from</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cd"><button type="button" data-v="0">Off</button><button type="button" data-v="3">3 seconds</button><button type="button" data-v="5">5 seconds</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Voice</h3></div><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Say each part out loud</span><span class="ui-row-sub" id="st-voice-sub">“Rest”, “Plank”, “Last one”</span></span><button class="ui-switch" type="button" role="switch" id="st-voice" aria-label="Say each part out loud"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Halfway and 10 seconds</span><span class="ui-row-sub">Called out in longer parts</span></span><button class="ui-switch" type="button" role="switch" id="st-calls" aria-label="Halfway and 10 seconds"></button></div>
        <button class="ui-row" type="button" id="st-vpick"><span class="ui-row-main"><span class="ui-row-title">The voice</span></span><span class="ui-row-value" id="st-vname"></span></button>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Buzz at each change</span></span><button class="ui-switch" type="button" role="switch" id="st-buzz" aria-label="Buzz at each change"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Keep the screen on</span><span class="ui-row-sub">While a timer runs</span></span><button class="ui-switch" type="button" role="switch" id="st-wake" aria-label="Keep the screen on"></button></div>
        <button class="ui-row" type="button" id="st-goal" data-f="hist"><span class="ui-row-main"><span class="ui-row-title">Weekly goal</span><span class="ui-row-sub">Workouts a week</span></span><span class="ui-row-value" id="st-goal-v"></span></button>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy your history</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every timer you made and your history. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">A timer keeps its place if you leave the app, but sounds can only play while it is open. Turn the phone's sound up and the silent switch off to hear them.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- the timer, running -->
<div class="iv-run" id="run" hidden>
  <div class="iv-run-top"><button type="button" id="r-x" aria-label="Stop"></button><span id="r-left"></span><button type="button" id="r-mute" aria-label="Sound off"></button></div>
  <div class="iv-run-mid" id="r-mid"></div>
  <div id="r-up"></div>
  <div class="iv-bar" id="r-bar"></div>
  <div class="iv-run-bot" id="r-bot"></div>
</div>

<!-- make or change a timer -->
<div class="ui-sheet full" id="sh-edit" hidden role="dialog" aria-label="A timer">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-t">New timer</h2><button class="ui-navbtn strong" type="button" id="e-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input enterkeyhint="done" class="ui-input" id="e-name" type="text" maxlength="30" placeholder="Name it, like Morning makeup">
    <div class="iv-cols" id="e-cols"></div>
    <div class="iv-say">
      <textarea id="e-say" rows="3" maxlength="600" aria-label="Say what the timer should do" placeholder="Or just say it: “10 seconds to get ready, foundation 1 minute, concealer 45 seconds, then powder 30 seconds”"></textarea>
      <div class="iv-sayrow"><span id="e-sayhint"></span><button class="ui-btn sm" type="button" id="e-sayb">Make the steps</button></div>
      <p class="ui-footnote" id="e-sayai" style="margin:8px 0 0" hidden>If this phone can’t work it out, what you wrote goes to Claude, an AI.</p>
    </div>
    <div id="e-secs"></div>
    <button class="ui-btn gray block iv-addsec" type="button" id="e-addsec"></button>
    <span class="iv-lab" id="e-aroundt">Around the steps</span>
    <div class="ui-list iv-inlist" id="e-opts"></div>
    <div class="iv-total"><span>All in</span><b id="e-total"></b></div>
    <button class="ui-btn block" type="button" id="e-start" style="margin-top:14px"></button>
    <div id="e-delw"><button class="ui-btn gray block" type="button" id="e-del" style="margin-top:14px;color:var(--bad)">Delete this timer</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a length or a number: type it, nudge it, drag the ruler or tap a common one -->
<div class="ui-sheet" id="sh-pick" hidden role="dialog" aria-label="Choose">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="p-off">Off</button><h2 id="p-t">How long</h2><button class="ui-navbtn strong" type="button" id="p-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="iv-tbig"><button type="button" id="p-less" aria-label="Less"></button><input enterkeyhint="done" id="p-val" type="text" inputmode="numeric" autocomplete="off" aria-label="The value"><button type="button" id="p-more" aria-label="More"></button></div>
    <div class="iv-ruler"><div class="iv-rtrack" id="p-track"></div><span class="iv-rmark"></span></div>
    <div class="iv-tchips" id="p-chips"></div>
    <p class="iv-thint" id="p-hint"></p>
    <div style="height:8px"></div>
  </div></div>
</div>

<!-- a ready-made timer before it starts -->
<div class="ui-sheet" id="sh-prev" hidden role="dialog" aria-label="A ready-made timer">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-prev">Close</button><h2 id="v-t"></h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="iv-pvtop"><b id="v-tot"></b><span id="v-desc"></span></div>
    <div id="v-strip"></div>
    <p class="iv-pvabout" id="v-about"></p>
    <div class="iv-pvlist" id="v-list"></div>
    <button class="ui-btn block" type="button" id="v-start" style="margin-top:18px"></button>
    <div class="iv-pvbtns"><button class="ui-btn gray" type="button" id="v-save">Save it</button><button class="ui-btn gray" type="button" id="v-edit">Change it</button></div>
    <div style="height:14px"></div>
  </div></div>
</div>

<!-- a workout clock: AMRAP, EMOM or For time -->
<div class="ui-sheet" id="sh-wod" hidden role="dialog" aria-label="A workout clock">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-wod">Cancel</button><h2>Workout clock</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-seg" id="w-seg"><button type="button" data-k="amrap">AMRAP</button><button type="button" data-k="emom">EMOM</button><button type="button" data-k="fortime">For time</button></div>
    <div class="iv-wodtop" style="margin-top:16px"><i id="w-ic"></i><p id="w-say"></p></div>
    <div class="ui-list iv-inlist" id="w-rows" style="margin-top:10px"></div>
    <span class="iv-lab">What's in a round</span>
    <textarea class="iv-note" id="w-note" maxlength="300" placeholder="Like 10 burpees, 15 air squats, 20 sit-ups"></textarea>
    <button class="ui-btn block" type="button" id="w-start" style="margin-top:16px"></button>
    <div style="height:14px"></div>
  </div></div>
</div>

<!-- one workout from history -->
<div class="ui-sheet" id="sh-ses" hidden role="dialog" aria-label="A workout">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-ses">Close</button><h2 id="s-t"></h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="iv-pvabout" id="s-when" style="margin-top:0"></p>
    <div class="iv-figs3" id="s-figs"></div>
    <div id="s-splits"></div>
    <span class="iv-lab">How did it feel?</span>
    <div class="iv-feel" id="s-feel"></div>
    <span class="iv-lab">Note</span>
    <textarea class="iv-note" id="s-note" maxlength="300" placeholder="How it went, what to change next time"></textarea>
    <button class="ui-btn gray block" type="button" id="s-again" style="margin-top:16px"></button>
    <button class="ui-btn gray block" type="button" id="s-del" style="margin-top:10px;color:var(--bad)" data-confirm="This workout comes off your history. You can undo it straight after.">Delete this workout</button>
    <div style="height:14px"></div>
  </div></div>
</div>

<!-- the voice -->
<div class="ui-sheet" id="sh-voice" hidden role="dialog" aria-label="The voice">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-voice">Close</button><h2>The voice</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad"><p class="iv-pvabout" style="margin:0 0 12px">The voices this phone has. Tap one to hear it.</p><div class="ui-list iv-inlist" id="vo-list"></div><div style="height:14px"></div></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'intervals:v1', DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var still = function () { return root.classList.contains('ui-still') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var mmss = function (s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), r = s % 60; return h ? h + ':' + ('0' + m).slice(-2) + ':' + ('0' + r).slice(-2) : m + ':' + ('0' + r).slice(-2); };
  var len = function (s) { s = Math.round(s); if (s < 60) return s + ' s'; var m = Math.floor(s / 60), r = s % 60; return r ? m + ' min ' + r + ' s' : m + ' min'; };
  // longer spans, for history: 42 min, 1 h 5 min
  var hm = function (s) { var m = Math.round(s / 60); if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };
  var dur = function (s) { return s < 60 ? Math.round(s) + ' s' : hm(s); };
  var clamp0 = function (v) { v = Math.round(+v) || 0; return Math.max(0, Math.min(10800, v)); };
  var clampS = function (v, d) { v = Math.round(+v); return v > 0 ? Math.min(10800, v) : d; };

  /* ---------- colours ---------- */
  // Each step has its own colour; rests are green, getting ready blue and cooling down violet.
  var COL = { prep: '#3b6fd8', rest: '#1fa67a', setrest: '#0f8a8a', cyclerest: '#0f8a8a', cool: '#7a5af8' };
  var STEPCOL = ['#ff5a36', '#e5484d', '#d6409f', '#8e4ec6', '#5b4fd8', '#0f8a8a', '#a05a2c', '#57606f'];
  // a timer's own colour, for its card, its history and the calendar
  var TCOL = ['#ff5a36', '#e5484d', '#d6409f', '#8e4ec6', '#3b6fd8', '#0f8a8a', '#1fa67a', '#d97706', '#a05a2c', '#57606f'];
  var WODC = { amrap: '#f76b15', emom: '#8e4ec6', fortime: '#3b6fd8' };
  var colOf = function (p) { return p.kind === 'work' ? (p.rest ? COL.rest : STEPCOL[(p.col || 0) % STEPCOL.length]) : COL[p.kind] || STEPCOL[0]; };
  var isRest = function (n) { return /^\\s*(rest|break|pause|breather|recover(y)?)\\s*$/i.test(String(n || '')); };
  function st(name, secs, col) { return { id: uid(), name: name, secs: secs, col: col || 0 }; }
  // one section of steps, gone through rep times, with an optional rest after each step and between rounds
  function sec(steps, rep, restEach, restRound, name) { return { id: uid(), name: name || '', steps: steps, rep: rep || 1, restEach: restEach || 0, restRound: restRound || 0 }; }
  var moves = function (names, secs) { return names.map(function (n, i) { return st(n, secs, i % STEPCOL.length); }); };

  /* ---------- ready-made timers ---------- */
  // A timer is one or more sections of named steps, each as long as it needs, gone through once or many times, with an
  // optional rest after each step, a rest between rounds, a moment to get ready and a cool down; the whole lot can go
  // round more than once (Timer Plus's cycles).
  var LIB = [
    { name: 'Tabata', kind: 'work', pop: 1, col: 0, about: 'Eight rounds of 20 seconds flat out and 10 seconds off. Four minutes that feel like ten.', secs: [sec([st('Work', 20)], 8, 10)], prep: 10, cool: 0 },
    { name: 'HIIT 40/20', kind: 'work', pop: 1, col: 1, about: 'Forty seconds hard, twenty seconds easy, ten times, then a minute to cool down.', secs: [sec([st('Work', 40)], 10, 20)], prep: 10, cool: 60 },
    { name: '7-minute workout', kind: 'work', pop: 1, col: 4, about: 'Twelve moves for 30 seconds each with 10 seconds between. Just a chair and a wall.', secs: [sec(moves(['Jumping jacks', 'Wall sit', 'Push-ups', 'Crunches', 'Step-ups', 'Squats', 'Triceps dips', 'Plank', 'High knees', 'Lunges', 'Push-up and rotate', 'Side plank'], 30), 1, 10)], prep: 10, cool: 0 },
    { name: 'Run and walk', kind: 'run', pop: 1, col: 6, about: 'Five minutes of brisk walking, then run for a minute and walk for a minute and a half, eight times, and walk to cool down.', secs: [sec([st('Run', 60, 0), st('Walk', 90, 5)], 8, 0)], prep: 300, prepName: 'Warm-up walk', cool: 300 },
    { name: 'Boxing rounds', kind: 'work', col: 1, about: 'Six three-minute rounds with a minute in the corner between them.', secs: [sec([st('Round', 180)], 6, 60)], prep: 10, cool: 0 },
    { name: 'EMOM 12', kind: 'work', col: 3, about: 'A new set at the top of every minute for twelve minutes. What is left of each minute is your rest.', secs: [sec([st('Every minute', 60, 3)], 12, 0)], prep: 10, cool: 0 },
    { name: 'Core circuit', kind: 'work', col: 2, about: 'Six core moves for 40 seconds, three times round, with a minute between rounds.', secs: [sec(moves(['Plank', 'Crunches', 'Mountain climbers', 'Leg raises', 'Side plank', 'Bicycle crunches'], 40), 3, 15, 60)], prep: 10, cool: 60 },
    { name: 'Jump rope', kind: 'work', col: 7, about: 'Ten rounds of 45 seconds skipping and 15 seconds to shake out.', secs: [sec([st('Skip', 45, 2)], 10, 15)], prep: 10, cool: 0 },
    { name: 'Plank ladder', kind: 'work', col: 5, about: 'Planks that grow by ten seconds each time, with a rest between.', secs: [sec([st('Plank', 20, 5), st('Rest', 20), st('Plank', 30, 5), st('Rest', 20), st('Plank', 40, 5), st('Rest', 20), st('Plank', 50, 5), st('Rest', 20), st('Plank', 60, 5)], 1, 0)], prep: 10, cool: 0 },
    { name: 'Sprints', kind: 'run', col: 1, about: 'An easy five minutes, then eight sprints of 30 seconds with a walk back between, and an easy five to finish.', secs: [sec([st('Sprint', 30, 1), st('Walk back', 90, 5)], 8, 0)], prep: 300, prepName: 'Easy jog', cool: 300 },
    { name: 'Stretch it out', kind: 'stretch', col: 5, about: 'Ten stretches held for 30 seconds each, from your neck down to your hips.', secs: [sec(moves(['Neck rolls', 'Shoulder stretch', 'Chest opener', 'Side bend', 'Hamstring stretch', 'Left quad', 'Right quad', 'Left hip flexor', 'Right hip flexor', 'Child’s pose'], 30), 1, 5)], prep: 5, cool: 0 },
    { name: 'Desk break', kind: 'stretch', col: 7, about: 'Five minutes away from the screen: stand, stretch and look out of the window.', secs: [sec(moves(['Stand and reach up', 'Roll your shoulders', 'Wrist circles', 'Look far away', 'Walk around'], 60), 1, 0)], prep: 3, cool: 0 },
    { name: 'Brush your teeth', kind: 'day', col: 4, about: 'Two minutes, thirty seconds for each part of your mouth.', secs: [sec(moves(['Top left', 'Top right', 'Bottom left', 'Bottom right'], 30), 1, 0)], prep: 3, cool: 0 },
    { name: 'Morning skincare', kind: 'day', col: 2, about: 'Give each step its time so it sinks in before the next.', secs: [sec([st('Cleanser', 60, 5), st('Toner', 30, 3), st('Serum', 45, 2), st('Moisturiser', 45, 4), st('Sunscreen', 30, 0)], 1, 0)], prep: 3, cool: 0 }
  ];
  var KINDS = [['all', 'All'], ['work', 'Workouts'], ['run', 'Running'], ['stretch', 'Stretching'], ['day', 'Every day']];
  function copyT(t) {
    var c = JSON.parse(JSON.stringify(t));
    c.secs = (c.secs || []).map(function (s) { s.id = uid(); s.steps = (s.steps || []).map(function (x) { return Object.assign({}, x, { id: uid() }); }); return s; });
    delete c.pop; delete c.about;
    return c;
  }

  /* ---------- reading what was kept ---------- */
  function step0(x) { return { id: x.id || uid(), name: String(x.name || '').slice(0, 30), secs: clampS(x.secs, 30), col: (Math.round(+x.col) || 0) % STEPCOL.length }; }
  function sec0(s) { return { id: s.id || uid(), name: String(s.name || '').slice(0, 24), steps: (s.steps || []).filter(function (x) { return x && +x.secs > 0; }).map(step0), rep: Math.max(1, Math.min(99, Math.round(+s.rep) || 1)), restEach: clamp0(s.restEach), restRound: clamp0(s.restRound) }; }
  // Timers saved before sections (one list of steps) and before steps (work, rest, rounds, sets and moves) are read as
  // one section.
  function norm(t) {
    if (!t || typeof t !== 'object') return null;
    var o = {};
    if (Array.isArray(t.secs)) o.secs = t.secs.filter(function (s) { return s && typeof s === 'object'; }).map(sec0);
    else if (Array.isArray(t.steps)) o.secs = [sec0({ steps: t.steps, rep: t.rep, restEach: t.restEach, restRound: t.restRound })];
    else {
      var mv = (t.moves || []).filter(function (m) { return m && String(m).trim(); }), work = +t.work || 30, rounds = Math.max(1, +t.rounds || 1), sets = Math.max(1, +t.sets || 1), steps = [];
      if (mv.length) for (var i = 0; i < rounds; i++) steps.push(st(String(mv[i % mv.length]).slice(0, 30), work, i % STEPCOL.length));
      else steps.push(st('Work', work));
      o.secs = [sec0({ steps: steps, rep: mv.length ? sets : rounds * sets, restEach: +t.rest || 0, restRound: mv.length && sets > 1 ? (+t.setRest || 0) : 0 })];
    }
    o.secs = o.secs.filter(function (s) { return s.steps.length; });
    if (!o.secs.length) return null;
    o.id = t.id || uid(); o.name = String(t.name || 'My timer').slice(0, 30); o.col = (Math.round(+t.col) || 0) % TCOL.length;
    o.prep = clamp0(t.prep); o.prepName = t.prepName ? String(t.prepName).slice(0, 20) : ''; o.cool = clamp0(t.cool);
    o.cycles = Math.max(1, Math.min(20, Math.round(+t.cycles) || 1)); o.restCycle = clamp0(t.restCycle);
    if (t.kind === 'emom') o.kind = 'emom';
    return o;
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.timers = (Array.isArray(S.timers) ? S.timers : []).map(norm).filter(Boolean);
  S.hist = (Array.isArray(S.hist) ? S.hist : []).filter(function (h) { return h && h.at && h.secs >= 0; });
  S.quick = Object.assign({ work: 20, rest: 10, ex: 1, rounds: 8, reset: 0, prep: 10 }, S.quick || {});
  S.set = Object.assign({ beep: true, sound: 'beep', voice: true, vname: '', calls: true, buzz: true, wake: true, cd: 3 }, S.set || {});
  if (typeof S.goal !== 'number') S.goal = 3;
  S.sw = Object.assign({ run: false, t0: 0, acc: 0, laps: [] }, S.sw || {});
  S.cd = Object.assign({ dur: 0, end: 0, left: 0, run: false, done: false }, S.cd || {});
  S.wod = Object.assign({}, { amrap: { min: 12, note: '' }, emom: { every: 1, min: 10, note: '' }, fortime: { cap: 20, rounds: 5, note: '' } }, S.wod || {});
  S.v = 2;
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') demo();
  function demo() {
    S.timers.push({ id: uid(), col: 7, name: 'Leg day', prep: 10, prepName: '', cool: 60, cycles: 1, restCycle: 0, secs: [
      sec([st('Jumping jacks', 30, 4), st('High knees', 30, 3), st('Leg swings', 30, 5)], 1, 0, 0, 'Warm up'),
      sec([st('Squat jumps', 40, 0), st('Lunges', 40, 1), st('Wall sit', 40, 2), st('Glute bridges', 40, 3)], 3, 15, 60, 'Main set'),
      sec([st('Burpees', 30, 1), st('Rest', 15)], 4, 0, 0, 'Finisher')] });
    S.timers.push({ id: uid(), col: 2, name: 'Morning makeup', prep: 5, prepName: '', cool: 0, cycles: 1, restCycle: 0, secs: [sec([st('Moisturiser', 45, 2), st('Foundation', 60, 1), st('Concealer', 45, 3), st('Brows', 60, 4), st('Mascara', 45, 6)], 1, 0)] });
    S.timers.push({ id: uid(), col: 1, name: 'Boxing night', prep: 10, prepName: '', cool: 0, cycles: 1, restCycle: 0, secs: [sec([st('Round', 180, 1)], 6, 60)] });
    var leg = S.timers[0], mk = S.timers[1], box = S.timers[2];
    var now = Date.now(), at = function (d, h, m) { var x = new Date(now - d * DAY); x.setHours(h, m || 0, 0, 0); return Math.min(now - 60e3, x.getTime()); };
    var add = function (d, h, m, o) { S.hist.push(Object.assign({ id: uid(), at: at(d, h, m), full: true }, o)); };
    var tm = function (t, f, n) { return { name: t.name, tid: t.id, c: TCOL[t.col], kind: 'timer', secs: total(t), work: workOf(t), n: n || workCount(t), feel: f }; };
    var qk = function (f) { return { name: 'Quick timer', c: TCOL[0], kind: 'quick', secs: 250, work: 160, n: 8, feel: f }; };
    [[0, 7, 10, tm(mk, 0)], [1, 18, 5, tm(leg, 4, 0)], [1, 7, 12, tm(mk, 0)], [2, 12, 30, qk(4)], [3, 19, 20, { name: 'AMRAP 12 min', c: WODC.amrap, kind: 'amrap', secs: 730, work: 720, n: 6, rounds: 6, splits: [112, 118, 121, 119, 124, 126], note: '10 burpees, 15 air squats, 20 sit-ups. Felt strong until round 5.', feel: 4 }],
     [4, 7, 8, tm(mk, 0)], [5, 18, 30, tm(box, 5)], [6, 17, 45, tm(leg, 3, 0)], [6, 7, 15, tm(mk, 0)], [8, 12, 10, qk(3)], [9, 18, 0, { name: 'EMOM 10 min', c: WODC.emom, kind: 'emom', secs: 610, work: 600, n: 10, feel: 4, note: '8 kettlebell swings and 6 goblet squats each minute.' }],
     [10, 19, 0, tm(leg, 4, 0)], [11, 7, 5, tm(mk, 0)], [12, 18, 40, tm(box, 4)], [13, 12, 0, { name: 'For time · 5 rounds', c: WODC.fortime, kind: 'fortime', secs: 845, work: 835, n: 5, rounds: 5, splits: [150, 162, 168, 171, 184], note: '400 m run, 15 kettlebell swings, 10 pull-ups.', feel: 3 }],
     [15, 18, 20, tm(leg, 3, 0)], [16, 12, 15, qk(4)], [18, 19, 10, tm(box, 5)], [19, 7, 20, tm(mk, 0)], [20, 18, 0, tm(leg, 4, 0)], [23, 12, 45, qk(3)], [24, 18, 15, tm(box, 4)], [27, 19, 0, tm(leg, 5, 0)], [30, 18, 30, tm(box, 4)], [33, 12, 20, qk(4)]
    ].forEach(function (r) { var o = r[3]; if (!o.feel) delete o.feel; if (!o.n) delete o.n; add(r[0], r[1], r[2], o); });
    S.hist.forEach(function (h) { if (h.kind === 'timer' && h.tid === leg.id) h.n = workCount(leg); if (h.kind === 'timer' && h.tid === box.id) h.n = 6; if (h.kind === 'timer' && h.tid === mk.id) h.n = 5; });
    S.goal = 4;
    S.sw = { run: false, t0: 0, acc: 124260, laps: [27420, 29050, 28120, 31920] };
    S.wod.amrap.note = '10 burpees, 15 air squats, 20 sit-ups';
    save();
  }

  /* ---------- a timer as a list of parts ---------- */
  function parts(t) {
    var out = [], ss = (t.secs || []).filter(function (s) { return s && s.steps && s.steps.length; });
    if (!ss.length) return out;
    var cyc = Math.max(1, t.cycles || 1), ns = ss.length;
    if (t.prep > 0) out.push({ kind: 'prep', name: t.prepName || 'Get ready', secs: t.prep });
    for (var c = 1; c <= cyc; c++) {
      for (var k = 0; k < ns; k++) {
        var s = ss[k], n = s.steps.length, rep = Math.max(1, s.rep || 1);
        for (var r = 1; r <= rep; r++) {
          for (var i = 0; i < n; i++) {
            var x = s.steps[i], rs = isRest(x.name);
            out.push({ kind: 'work', rest: rs, name: x.name || ('Step ' + (i + 1)), secs: x.secs, col: x.col || 0, round: r, rep: rep, step: i + 1, nsteps: n, sec: k, nsec: ns, secName: s.name || ('Section ' + (k + 1)), cycle: c, cycles: cyc });
            var endRound = i === n - 1, endSec = endRound && r === rep, endCyc = endSec && k === ns - 1;
            if (endCyc && c === cyc) continue;
            var nextName = !endRound ? s.steps[i + 1].name : !endSec ? s.steps[0].name : !endCyc ? ss[k + 1].steps[0].name : ss[0].steps[0].name;
            if (endCyc && t.restCycle > 0) out.push({ kind: 'cyclerest', name: 'Rest', secs: t.restCycle, cycle: c });
            else if (endRound && !endSec && s.restRound > 0) out.push({ kind: 'setrest', name: 'Rest', secs: s.restRound, round: r, sec: k });
            else if (s.restEach > 0 && !rs && !isRest(nextName)) out.push({ kind: 'rest', name: 'Rest', secs: s.restEach, round: r, sec: k });
          }
        }
      }
    }
    if (t.cool > 0) out.push({ kind: 'cool', name: 'Cool down', secs: t.cool });
    return out;
  }
  function total(t) { return parts(t).reduce(function (a, p) { return a + p.secs; }, 0); }
  function workOf(t) { return parts(t).reduce(function (a, p) { return a + (p.kind === 'work' && !p.rest ? p.secs : 0); }, 0); }
  function workCount(t) { return parts(t).filter(function (p) { return p.kind === 'work' && !p.rest; }).length; }
  function strip(t) { var ps = parts(t), tt = total(t) || 1; return '<span class="iv-strip" aria-hidden="true">' + ps.map(function (p) { return '<i style="flex:' + (p.secs / tt).toFixed(4) + ';background:' + colOf(p) + '"></i>'; }).join('') + '</span>'; }
  function desc(t) {
    var ss = t.secs || [], n = 0; ss.forEach(function (s) { n += s.steps.length; });
    if (ss.length > 1) return ss.length + ' sections · ' + n + ' steps' + (t.cycles > 1 ? ' · ' + t.cycles + ' times round' : '');
    var s = ss[0] || { steps: [], rep: 1 }, rep = s.rep || 1;
    if (s.steps.length === 1) return rep + ' × ' + len(s.steps[0].secs) + (s.restEach ? ' on, ' + len(s.restEach) + ' off' : rep > 1 ? ' each' : '');
    return s.steps.length + ' steps' + (rep > 1 ? ', ' + rep + ' rounds' : '') + (s.restEach ? ' · ' + len(s.restEach) + ' rests' : '');
  }

  /* ---------- the quick timer: work, rest, rounds, exercises ---------- */
  function quickT() {
    var q = S.quick, steps = [];
    for (var i = 0; i < q.ex; i++) steps.push({ id: 'q' + i, name: q.ex > 1 ? 'Exercise ' + (i + 1) : 'Work', secs: q.work, col: q.ex > 1 ? i % STEPCOL.length : 0 });
    return { id: 'quick', name: 'Quick timer', col: 0, kind: 'quick', prep: q.prep, prepName: '', cool: 0, cycles: 1, restCycle: 0, secs: [{ id: 'qs', name: '', steps: steps, rep: q.rounds, restEach: q.rest, restRound: q.ex > 1 ? q.reset : 0 }] };
  }
  function quickDesc() { var q = S.quick; return (q.ex > 1 ? q.rounds + (q.rounds === 1 ? ' round of ' : ' rounds of ') + q.ex + ' exercises · ' : q.rounds + (q.rounds === 1 ? ' round · ' : ' rounds · ')) + mmss(q.work) + ' on' + (q.rest ? ', ' + mmss(q.rest) + ' off' : ''); }

  /* ---------- sound, voice, buzz ---------- */
  // Sounds are made by the phone: a beep, a bell, a referee's
  // whistle, a boxing bell or a wood block, for the last seconds ('tick'), each change ('go') and the end ('end').
  var SOUNDS = [['beep', 'Beep'], ['bell', 'Bell'], ['whistle', 'Whistle'], ['box', 'Boxing bell'], ['wood', 'Wood block']];
  var actx = null, wake = null, muted = false;
  function audio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } return actx; }
  function tone(a, f, t, dur, type, vol) { var o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05); return o; }
  function strike(a, t, f, parts2, dur, vol) { parts2.forEach(function (m, i) { tone(a, f * m[0], t, dur * m[1], 'sine', vol * m[2]); }); }
  function whistle(a, t, dur, vol) { var o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain(); o.frequency.value = 2650; l.frequency.value = 28; lg.gain.value = 140; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.setValueAtTime(vol, t + dur - .05); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + dur + .02); l.stop(t + dur + .02); }
  var BELL = [[1, 1, 1], [2.76, .55, .45], [5.4, .32, .22], [8.93, .2, .1]], BOX = [[1, 1, 1], [1.48, .8, .6], [2.06, .6, .45], [2.67, .5, .3], [3.71, .35, .2]];
  function play(kind, force) {
    if (!force && (!S.set.beep || muted)) return; var a = audio(); if (!a) return; var t = a.currentTime + .01, s = S.set.sound;
    if (s === 'bell') { if (kind === 'tick') strike(a, t, 1320, BELL, .5, .05); else if (kind === 'end') { strike(a, t, 880, BELL, 2.2, .12); strike(a, t + .5, 880, BELL, 2.2, .12); strike(a, t + 1, 660, BELL, 2.6, .14); } else strike(a, t, 880, BELL, 2, .13); }
    else if (s === 'whistle') { if (kind === 'tick') whistle(a, t, .12, .05); else if (kind === 'end') { whistle(a, t, .5, .08); whistle(a, t + .7, .9, .08); } else whistle(a, t, .55, .08); }
    else if (s === 'box') { if (kind === 'tick') strike(a, t, 1040, BOX, .3, .05); else if (kind === 'end') { strike(a, t, 520, BOX, 1.6, .12); strike(a, t + .35, 520, BOX, 1.6, .12); strike(a, t + .7, 520, BOX, 1.9, .12); } else strike(a, t, 520, BOX, 1.8, .13); }
    else if (s === 'wood') { if (kind === 'tick') tone(a, 1150, t, .07, 'triangle', .12); else if (kind === 'end') { [0, .16, .32].forEach(function (d, i) { tone(a, [980, 980, 760][i], t + d, .11, 'triangle', .16); }); } else { tone(a, 980, t, .1, 'triangle', .16); tone(a, 760, t + .13, .12, 'triangle', .16); } }
    else { if (kind === 'tick') tone(a, 880, t, .16, 'square', .07); else if (kind === 'end') { tone(a, 1320, t, .3, 'square', .07); tone(a, 1320, t + .4, .3, 'square', .07); tone(a, 1760, t + .8, .6, 'square', .07); } else tone(a, 1320, t, .55, 'square', .08); }
  }
  var voices = function () { try { return (window.speechSynthesis && speechSynthesis.getVoices() || []).filter(function (v) { return /^en/i.test(v.lang); }); } catch (e) { return []; } };
  function say(text, force) {
    if (!force && (!S.set.voice || muted)) return; if (!window.speechSynthesis) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text), vs = voices(), v = S.set.vname && vs.filter(function (x) { return x.name === S.set.vname; })[0]; if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB'; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) { /* a phone that cannot speak here */ }
  }
  function buzz(ms) { if (S.set.buzz && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* fine */ } }
  async function keepAwake(on) { try { if (on && S.set.wake && navigator.wakeLock && !wake) wake = await navigator.wakeLock.request('screen'); else if (!on && wake) { await wake.release(); wake = null; } } catch (e) { wake = null; } }

  /* ---------- how it felt: our own faces ---------- */
  var FEEL = ['', 'Rough', 'Meh', 'Okay', 'Good', 'Great'], FEELC = ['', '#e5484d', '#f76b15', '#e5a50a', '#30a46c', '#12a594'];
  function face(n, cls) {
    var c = FEELC[n] || '#c7c7cc', m = ['', 'M13 25c2-3 4.5-4.2 7-4.2s5 1.2 7 4.2', 'M13.5 24.5c2.5-1 4.5-1.4 6.5-1.4s4 .4 6.5 1.4', 'M14 23.5h12', 'M13.5 22.5c2 2.6 4.2 3.8 6.5 3.8s4.5-1.2 6.5-3.8', 'M12.5 21.5c1.8 4 4.4 5.6 7.5 5.6s5.7-1.6 7.5-5.6z'][n] || 'M14 23.5h12';
    return '<svg class="' + (cls || 'iv-face') + '" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="' + c + '"/><circle cx="14.5" cy="16" r="2.4" fill="#fff"/><circle cx="25.5" cy="16" r="2.4" fill="#fff"/><path d="' + m + '" fill="' + (n === 5 ? '#fff' : 'none') + '" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function feelRow(sel, cur, onPick) {
    var el = $(sel); if (!el) return;
    el.innerHTML = [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-v="' + n + '"' + (cur === n ? ' class="on"' : '') + ' aria-pressed="' + (cur === n) + '">' + face(n) + FEEL[n] + '</button>'; }).join('');
    $$(sel + ' [data-v]').forEach(function (b) { b.onclick = function () { var v = +b.getAttribute('data-v'); $$(sel + ' [data-v]').forEach(function (x) { var on = x === b && !(cur === v); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); cur = cur === v ? 0 : v; onPick(cur); }; });
  }

  /* ---------- history helpers ---------- */
  var startOfDay = function (t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  var weekStart = function (t) { var d = new Date(startOfDay(t)), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return d.getTime(); };
  function thisWeek() { var w0 = weekStart(Date.now()); return S.hist.filter(function (h) { return h.at >= w0; }); }
  // weeks with as many workouts as the weekly goal (22 December 2026): a hard workout needs its rest days, so no days in a row
  function goalWeeks() { var by = {}; S.hist.forEach(function (h) { var w = weekStart(h.at); by[w] = (by[w] || 0) + 1; }); return Object.keys(by).filter(function (w) { return by[w] >= S.goal; }).length; }
  function doneOf(tid) { var hs = S.hist.filter(function (h) { return h.tid === tid; }); return { n: hs.length, last: hs.reduce(function (a, h) { return Math.max(a, h.at); }, 0) }; }
  function whenWord(t) {
    var d = Math.round((startOfDay(Date.now()) - startOfDay(t)) / DAY);
    if (d <= 0) return 'today'; if (d === 1) return 'yesterday'; if (d < 7) return 'on ' + new Date(t).toLocaleDateString('en-GB', { weekday: 'long' });
    return 'on ' + new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }

  /* ---------- the first screen ---------- */
  // the drawing behind the quick timer: a stopwatch's ticks
  (function () { var g = '', i; for (i = 0; i < 12; i++) { var a = i * Math.PI / 6, r1 = i % 3 ? 50 : 44, x1 = 80 + Math.sin(a) * r1, y1 = 92 - Math.cos(a) * r1, x2 = 80 + Math.sin(a) * 54, y2 = 92 - Math.cos(a) * 54; g += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>'; } $('#q-ticks').innerHTML = g; })();
  var QK = [
    { k: 'work', label: 'Work', c: '#ff5a36', ic: 'play', time: true, chips: [10, 20, 30, 40, 45, 60, 90, 120] },
    { k: 'rest', label: 'Rest', c: '#1fa67a', ic: 'pause', time: true, off: true, chips: [5, 10, 15, 20, 30, 45, 60, 90] },
    { k: 'rounds', label: 'Rounds', c: '#3b6fd8', ic: 'repeat', chips: [3, 4, 5, 6, 8, 10, 12, 20] },
    { k: 'ex', label: 'Exercises', c: '#8e4ec6', ic: 'list', chips: [1, 2, 3, 4, 5, 6, 8, 10] }
  ];
  function render() {
    renderQuick(); renderWods(); renderMine(); renderPop();
    var wk = thisWeek(), on = UI.on('hist');
    var n = wk.length;
    $('#h-sub').textContent = on && n ? (S.goal && n < S.goal ? n + ' of ' + S.goal + ' workouts this week' : n + (n === 1 ? ' workout' : ' workouts') + ' this week') : 'Set it, then press play';
  }
  function renderQuick() {
    var q = S.quick, t = quickT();
    $('#q-tot').textContent = mmss(total(t));
    $('#q-desc').textContent = quickDesc();
    $('#q-rows').innerHTML = QK.map(function (x) { var v = q[x.k], off = x.off && !v; return '<button class="iv-qtile" type="button" data-qk="' + x.k + '" style="--rc:' + x.c + '"><span class="lb">' + x.label + '</span><b' + (off ? ' class="off"' : '') + '>' + (x.time ? (off ? 'Off' : mmss(v)) : v) + '</b><span class="ic">' + icon(x.ic) + '</span></button>'; }).join('');
    var more = '<button class="iv-pill" type="button" data-qk="prep"><i style="background:' + COL.prep + '"></i>Get ready <b>' + (q.prep ? mmss(q.prep) : 'Off') + '</b></button>';
    if (q.ex > 1) more += '<button class="iv-pill" type="button" data-qk="reset"><i style="background:' + COL.setrest + '"></i>Between rounds <b>' + (q.reset ? mmss(q.reset) : 'Off') + '</b></button>';
    $('#q-more').innerHTML = more;
    $$('#q [data-qk]').forEach(function (b) { b.onclick = function () { pickQuick(b.getAttribute('data-qk')); }; });
  }
  function pickQuick(k) {
    var x = QK.filter(function (y) { return y.k === k; })[0], q = S.quick;
    if (k === 'prep') x = { k: 'prep', label: 'Get ready', c: COL.prep, time: true, off: true, chips: [3, 5, 10, 15, 20, 30, 45, 60] };
    if (k === 'reset') x = { k: 'reset', label: 'Rest between rounds', c: COL.setrest, time: true, off: true, chips: [15, 30, 45, 60, 90, 120, 180, 300] };
    pick({ title: x.label, color: x.c, time: !!x.time, v: q[k] || (x.time ? 30 : 1), canOff: !!x.off, chips: x.chips, max: x.time ? 3600 : (k === 'ex' ? 30 : 99), done: function (v) { q[k] = x.time ? v : Math.max(1, v); save(); renderQuick(); bump('#q-tot'); } });
  }
  function bump(sel) { var el = $(sel); if (!el || still() || !el.animate) return; el.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  $('#q-play').innerHTML = icon('play');
  $('#q-play').onclick = function () { start(quickT(), { kind: 'quick', c: TCOL[0] }); };
  $('#q-save').innerHTML = icon('add') + 'Save';
  $('#q-save').onclick = function () { var t = quickT(); t = copyT(t); t.id = null; t.kind = ''; t.name = ''; openEdit(t, false, false, 'Save the quick timer'); };

  /* ---------- workout clocks ---------- */
  var WODS = [
    { k: 'amrap', name: 'AMRAP', say: 'As many rounds as you can', ic: 'repeat' },
    { k: 'emom', name: 'EMOM', say: 'Every minute on the minute', ic: 'clock' },
    { k: 'fortime', name: 'For time', say: 'Race the clock', ic: 'timer' }
  ];
  function wodNow(k) { var w = S.wod[k]; return k === 'amrap' ? w.min + ' min' : k === 'emom' ? (w.every > 1 ? 'Every ' + w.every + ' · ' : '') + w.min + ' min' : (w.rounds ? w.rounds + ' rounds' : 'Open'); }
  function renderWods() {
    $('#h-wods').innerHTML = WODS.map(function (x) { return '<button class="iv-wod" type="button" data-wod="' + x.k + '" style="--wc:' + WODC[x.k] + '"><b>' + x.name + '</b><small>' + x.say + '</small><em>' + esc(wodNow(x.k)) + '</em>' + icon(x.ic, 'deco') + '</button>'; }).join('');
    $$('#h-wods [data-wod]').forEach(function (b) { b.onclick = function () { openWod(b.getAttribute('data-wod')); }; });
  }

  /* ---------- your own timers ---------- */
  var tById = function (id) { return S.timers.filter(function (t) { return t.id === id; })[0]; };
  function card(t, cls) {
    var c = TCOL[t.col || 0], d = UI.on('hist') ? doneOf(t.id) : { n: 0 };
    return '<div class="' + (cls || 'iv-card') + '" style="--c:' + c + '"><button class="iv-cbtn" type="button" data-t="' + t.id + '" aria-label="Change ' + esc(t.name) + '"></button><span class="nm">' + esc(t.name) + '</span><span class="ds"><b>' + mmss(total(t)) + '</b> · ' + esc(desc(t)) + '</span>' +
      (d.n ? '<span class="dn">Done ' + (d.n === 1 ? 'once' : d.n + ' times') + ' · last ' + whenWord(d.last) + '</span>' : '') +
      '<button class="iv-cplay" type="button" data-play="' + t.id + '" aria-label="Start ' + esc(t.name) + '">' + icon('play') + '</button>' + strip(t) + '</div>';
  }
  function renderMine() {
    $('#h-mine-n').textContent = S.timers.length > 1 ? S.timers.length + ' timers' : '';
    if (!S.timers.length) {
      $('#h-mine').innerHTML = '<div class="iv-none"><svg viewBox="0 0 60 60" aria-hidden="true"><rect x="6" y="12" width="48" height="10" rx="5" fill="#ff5a36"/><rect x="6" y="26" width="34" height="10" rx="5" fill="#1fa67a"/><rect x="6" y="40" width="42" height="10" rx="5" fill="#8e4ec6"/><circle cx="50" cy="45" r="9" fill="var(--ink)"/><path d="M50 40.5v9M45.5 45h9" style="stroke:var(--surface)" stroke-width="2.6" stroke-linecap="round"/></svg><div><p><b>Your own timers</b>Name each step and give it any length: a circuit, a stretch or your morning routine.</p><button class="ui-btn sm" type="button" id="h-first">Make one</button></div></div>';
      $('#h-first').onclick = function () { openEdit(null, false); };
      return;
    }
    $('#h-mine').innerHTML = '<div class="iv-list">' + S.timers.map(function (t) { return card(t); }).join('') + '</div>';
    $$('#h-mine [data-t]').forEach(function (b) { b.onclick = function () { openEdit(tById(b.getAttribute('data-t')), true); }; });
    $$('#h-mine [data-play]').forEach(function (b) { b.onclick = function () { var t = tById(b.getAttribute('data-play')); if (t) start(t, { kind: 'timer', c: TCOL[t.col || 0] }); }; });
  }

  /* ---------- ready-made ---------- */
  function renderPop() {
    var pop = LIB.filter(function (q) { return q.pop; });
    $('#h-quick').innerHTML = pop.map(function (q) { return '<button class="iv-q" type="button" data-q="' + LIB.indexOf(q) + '" style="--c:' + TCOL[q.col] + '"><b>' + esc(q.name) + '</b><small>' + esc(desc(q)) + '</small><em>' + mmss(total(q)) + '</em>' + strip(q) + '</button>'; }).join('');
    $$('#h-quick [data-q]').forEach(function (b) { b.onclick = function () { openPrev(+b.getAttribute('data-q')); }; });
  }
  var LK = 'all';
  function renderLib() {
    $('#l-chips').innerHTML = KINDS.map(function (k) { return '<button class="ui-chip' + (LK === k[0] ? ' on' : '') + '" type="button" data-k="' + k[0] + '" aria-pressed="' + (LK === k[0]) + '">' + k[1] + '</button>'; }).join('');
    $$('#l-chips [data-k]').forEach(function (b) { b.onclick = function () { LK = b.getAttribute('data-k'); renderLib(); var l = $('#l-list'); if (l && l.animate && !still()) l.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); }; });
    var html = '';
    KINDS.slice(1).forEach(function (k) {
      if (LK !== 'all' && LK !== k[0]) return;
      var qs = LIB.filter(function (q) { return q.kind === k[0]; }); if (!qs.length) return;
      html += '<div class="iv-lsec">' + k[1].toUpperCase() + '</div><div class="iv-list">' + qs.map(function (q) { var i = LIB.indexOf(q); return '<div class="iv-lcard" style="--c:' + TCOL[q.col] + '"><button class="iv-cbtn" type="button" data-q="' + i + '" aria-label="See ' + esc(q.name) + '"></button><span class="nm">' + esc(q.name) + '</span><span class="ds"><b>' + mmss(total(q)) + '</b> · ' + esc(desc(q)) + '</span><button class="iv-cplay" type="button" data-qp="' + i + '" aria-label="Start ' + esc(q.name) + '">' + icon('play') + '</button>' + strip(q) + '</div>'; }).join('') + '</div>';
    });
    $('#l-list').innerHTML = html;
    $$('#l-list [data-q]').forEach(function (b) { b.onclick = function () { openPrev(+b.getAttribute('data-q')); }; });
    $$('#l-list [data-qp]').forEach(function (b) { b.onclick = function () { var q = LIB[+b.getAttribute('data-qp')]; start(Object.assign(copyT(q), { id: 'lib' }), { kind: 'preset', c: TCOL[q.col] }); }; });
  }
  $('#h-all').onclick = function () { renderLib(); UI.push('lib'); };

  /* ---------- a ready-made timer before it starts ---------- */
  var PV = null;
  function outline(t) {
    var html = '', multi = t.secs.length > 1;
    if (t.prep) html += '<div class="iv-pvrow"><i style="background:' + COL.prep + '"></i><span>' + esc(t.prepName || 'Get ready') + '</span><b>' + mmss(t.prep) + '</b></div>';
    t.secs.forEach(function (s, k) {
      if (multi) html += '<div class="iv-pvsec">' + esc((s.name || 'Section ' + (k + 1)).toUpperCase()) + (s.rep > 1 ? ' · ' + s.rep + ' ROUNDS' : '') + '</div>';
      s.steps.forEach(function (x) { html += '<div class="iv-pvrow"><i style="background:' + (isRest(x.name) ? COL.rest : STEPCOL[(x.col || 0) % STEPCOL.length]) + '"></i><span>' + esc(x.name) + '</span><b>' + mmss(x.secs) + '</b></div>'; });
      var notes = [];
      if (s.restEach) notes.push(mmss(s.restEach) + ' rest after each');
      if (!multi && s.rep > 1) notes.push(s.rep + ' rounds');
      if (s.restRound && s.rep > 1) notes.push(mmss(s.restRound) + ' between rounds');
      if (notes.length) html += '<div class="iv-pvrow soft"><span>' + esc(notes.join(' · ')) + '</span></div>';
    });
    if (t.cycles > 1) html += '<div class="iv-pvrow soft"><span>All of it ' + t.cycles + ' times' + (t.restCycle ? ', ' + mmss(t.restCycle) + ' rest between' : '') + '</span></div>';
    if (t.cool) html += '<div class="iv-pvrow"><i style="background:' + COL.cool + '"></i><span>Cool down</span><b>' + mmss(t.cool) + '</b></div>';
    return html;
  }
  function openPrev(i) {
    var q = LIB[i]; if (!q) return; PV = i;
    var sh = $('#sh-prev'); sh.style.setProperty('--pc', TCOL[q.col]);
    $('#v-t').textContent = q.name; $('#v-tot').textContent = mmss(total(q)); $('#v-desc').textContent = desc(q);
    $('#v-strip').innerHTML = strip(q); $('#v-about').textContent = q.about || '';
    $('#v-list').innerHTML = outline(q);
    $('#v-start').innerHTML = icon('play') + ' Start';
    UI.sheet('sh-prev');
  }
  $('#v-start').onclick = function () { var q = LIB[PV]; UI.close('sh-prev'); setTimeout(function () { start(Object.assign(copyT(q), { id: 'lib' }), { kind: 'preset', c: TCOL[q.col] }); }, 260); };
  $('#v-save').onclick = function () {
    var q = LIB[PV], n = Object.assign(copyT(q), { id: uid() }); n = norm(n); n.name = q.name;
    if (S.timers.some(function (t) { return t.name === n.name; })) n.name = (q.name + ' (2)').slice(0, 30);
    S.timers.unshift(n); save(); UI.close('sh-prev'); render();
    UI.toast(n.name + ' is in your timers', { undo: function () { S.timers = S.timers.filter(function (t) { return t !== n; }); save(); render(); } });
  };
  $('#v-edit').onclick = function () { var q = LIB[PV]; UI.close('sh-prev'); var c = copyT(q); setTimeout(function () { openEdit(norm(Object.assign(c, { id: null })), false, true); }, 280); };

  /* ---------- choosing a length or a number: type it, nudge it, drag the ruler, or tap a common one ---------- */
  var PK = null;
  function timeVals(max) { var v = [], x; for (x = 1; x <= 60; x++) v.push(x); for (x = 65; x <= 300; x += 5) v.push(x); for (x = 315; x <= 600; x += 15) v.push(x); for (x = 660; x <= Math.max(660, max); x += 60) v.push(x); return v; }
  var short = function (v) { return v < 60 ? v + ' s' : v % 60 ? mmss(v) : (v / 60) + ' min'; };
  function readTime(str) {
    var s = String(str || '').trim().toLowerCase(), m;
    if ((m = s.match(/^(\\d{1,3})\\s*(?:m|min|mins|minutes?)$/))) return +m[1] * 60;
    m = s.match(/^(\\d{1,3})(?::(\\d{1,2}))?(?:\\s*(?:s|sec|secs|seconds?))?$/); if (!m) return null;
    var v = m[2] != null ? (+m[1]) * 60 + (+m[2]) : +m[1]; return v > 0 && v <= 10800 ? v : null;
  }
  // o: {title, color, time (true for a length), v, canOff, chips, max, unit (a word after a number), done(v)}
  function pick(o) {
    PK = o; PK.vals = o.time ? timeVals(o.max || 3600) : (function () { var v = []; for (var x = o.min || 1; x <= (o.max || 99); x++) v.push(x); return v; })();
    var sh = $('#sh-pick'); sh.style.setProperty('--pc', o.color || 'var(--accent)');
    $('#p-t').textContent = o.title; $('#p-off').textContent = o.canOff ? 'Off' : 'Cancel';
    $('#p-hint').textContent = o.time ? 'Drag the ruler, or type minutes and seconds, like 1:30' : 'Drag the ruler or type a number';
    $('#p-val').setAttribute('inputmode', o.time ? 'text' : 'numeric');
    var tk = '<s></s>' + PK.vals.map(function (v, i) {
      var maj, mid, lab = '';
      if (o.time) { maj = v <= 60 ? v % 10 === 0 : v <= 300 ? v % 60 === 0 : v % 300 === 0; mid = !maj && (v <= 60 ? v % 5 === 0 : v <= 300 ? v % 30 === 0 : v % 60 === 0); if (maj) lab = v < 60 ? String(v) : mmss(v); }
      else { maj = v % 5 === 0 || v === PK.vals[0]; mid = false; if (maj) lab = String(v); }
      return '<i data-i="' + i + '"' + (maj ? ' class="maj"' : mid ? ' class="mid"' : '') + '>' + (lab ? '<b>' + lab + '</b>' : '') + '</i>';
    }).join('') + '<s></s>';
    $('#p-track').innerHTML = tk; PK.user = false;
    paintPick(true);
    UI.sheet('sh-pick');
    requestAnimationFrame(function () { requestAnimationFrame(function () { rulerTo(PK.v, false); }); });
  }
  var fmtPick = function (v) { return PK.time ? mmss(v) : String(v) + (PK.unit || ''); };
  function paintPick(typed) {
    if (typed !== false) $('#p-val').value = fmtPick(PK.v);
    $('#p-chips').innerHTML = (PK.chips || []).map(function (c) { return '<button type="button" data-c="' + c + '"' + (c === PK.v ? ' class="on"' : '') + '>' + (PK.time ? short(c) : c + (PK.unit || '')) + '</button>'; }).join('');
    $$('#p-chips [data-c]').forEach(function (b) { b.onclick = function () { PK.v = +b.getAttribute('data-c'); paintPick(); rulerTo(PK.v, true); }; });
  }
  function nearest(v) { var best = 0; PK.vals.forEach(function (x, i) { if (Math.abs(x - v) < Math.abs(PK.vals[best] - v)) best = i; }); return best; }
  function rulerTo(v, smooth) {
    var tr = $('#p-track'), i = nearest(v), el = tr.querySelector('[data-i="' + i + '"]'); if (!el) return;
    PK.user = false; var left = el.offsetLeft + el.offsetWidth / 2 - tr.clientWidth / 2;
    try { tr.scrollTo({ left: left, behavior: smooth && !still() ? 'smooth' : 'auto' }); } catch (e) { tr.scrollLeft = left; }
  }
  (function () {
    var tr = $('#p-track'), last = -1;
    ['pointerdown', 'touchstart', 'wheel'].forEach(function (ev) { tr.addEventListener(ev, function () { if (PK) PK.user = true; }, { passive: true }); });
    tr.addEventListener('scroll', function () {
      if (!PK || !PK.user) return;
      var mid = tr.scrollLeft + tr.clientWidth / 2, first = tr.querySelector('[data-i]'); if (!first) return;
      var i = Math.max(0, Math.min(PK.vals.length - 1, Math.round((mid - first.offsetLeft - first.offsetWidth / 2) / first.offsetWidth)));
      if (i === last && PK.vals[i] === PK.v) return; last = i; PK.v = PK.vals[i]; $('#p-val').value = fmtPick(PK.v);
      $$('#p-chips [data-c]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-c') === PK.v); });
      if (S.set.buzz && navigator.vibrate) try { navigator.vibrate(1); } catch (e) { /* fine */ }
    }, { passive: true });
  })();
  var nudge = function (d) {
    var i = nearest(PK.v), exact = PK.vals[i] === PK.v;
    i = d > 0 ? (exact ? i + 1 : (PK.vals[i] > PK.v ? i : i + 1)) : (exact ? i - 1 : (PK.vals[i] < PK.v ? i : i - 1));
    i = Math.max(0, Math.min(PK.vals.length - 1, i)); PK.v = PK.vals[i]; paintPick(); rulerTo(PK.v, true);
  };
  $('#p-less').innerHTML = icon('minus'); $('#p-more').innerHTML = icon('add');
  $('#p-less').onclick = function () { nudge(-1); }; $('#p-more').onclick = function () { nudge(1); };
  $('#p-val').oninput = function () { var v = PK.time ? readTime(this.value) : parseInt(this.value, 10); if (v > 0 && v <= (PK.time ? 10800 : (PK.max || 99))) { PK.v = v; paintPick(false); rulerTo(v, true); } };
  $('#p-val').onfocus = function () { var el = this; setTimeout(function () { try { el.select(); } catch (e) { /* fine */ } }, 30); };
  $('#p-done').onclick = function () {
    var raw = $('#p-val').value, v = PK.time ? readTime(raw) : parseInt(raw, 10);
    if (!(v > 0)) v = PK.v; if (!PK.time) v = Math.max(PK.min || 1, Math.min(PK.max || 99, v));
    var f = PK.done; UI.close('sh-pick'); f(v);
  };
  $('#p-off').onclick = function () { var f = PK.done, off = PK.canOff; UI.close('sh-pick'); if (off) f(0); };

  /* ---------- make or change one: named steps in one or more sections ---------- */
  var ED = null, EF = null, FROM_Q = false;
  function blankT() { return { name: '', col: S.timers.length % TCOL.length, secs: [sec([st('', 30)], 1, 0)], prep: 10, prepName: '', cool: 0, cycles: 1, restCycle: 0 }; }
  function openEdit(t, mine, fromLib, title) {
    ED = mine ? t : null; FROM_Q = !!fromLib;
    EF = t ? JSON.parse(JSON.stringify(t)) : blankT();
    EF.secs.forEach(function (s) { s.id = s.id || uid(); s.steps.forEach(function (x) { x.id = x.id || uid(); }); });
    if (EF.col == null) EF.col = 0;
    $('#e-t').textContent = title || (mine ? 'Your timer' : fromLib ? (t.name || 'Ready-made') : 'New timer');
    $('#e-start').innerHTML = icon('play') + ' Start';
    $('#e-name').value = EF.name || ''; $('#e-say').value = ''; $('#e-sayai').textContent = SAYAI; $('#e-say').style.height = ''; $('#e-delw').hidden = !mine;
    paintCols(); paintEdit(); UI.sheet('sh-edit');
  }
  function paintCols() {
    $('#e-cols').innerHTML = TCOL.map(function (c, i) { return '<button type="button" data-c="' + i + '" style="background:' + c + ';color:' + c + '"' + (EF.col === i ? ' class="on"' : '') + ' aria-label="Colour ' + (i + 1) + '" aria-pressed="' + (EF.col === i) + '">' + icon('check') + '</button>'; }).join('');
    $$('#e-cols [data-c]').forEach(function (b) { b.onclick = function () { EF.col = +b.getAttribute('data-c'); $$('#e-cols [data-c]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); }; });
  }
  var nSteps = function () { return EF.secs.reduce(function (a, s) { return a + s.steps.length; }, 0); };
  function paintTotals() {
    $$('#e-secs [data-count]').forEach(function (el) { var s = secOf(el); if (s) el.textContent = s.steps.length + (s.steps.length === 1 ? ' step' : ' steps'); });
    $('#e-total').textContent = mmss(total(EF));
  }
  var secOf = function (el) { var id = el.closest('.iv-blk').getAttribute('data-s'); return EF.secs.filter(function (s) { return s.id === id; })[0]; };
  var stepOf = function (el) { var s = secOf(el), id = el.closest('.iv-srow').getAttribute('data-id'); return s && s.steps.filter(function (x) { return x.id === id; })[0]; };
  var dotCol = function (x) { return isRest(x.name) ? COL.rest : STEPCOL[(x.col || 0) % STEPCOL.length]; };
  function stepRow(x, i) {
    return '<div class="iv-srow" data-id="' + x.id + '">' +
      '<span class="iv-grip" role="button" tabindex="-1" aria-label="Drag to move ' + esc(x.name || 'this step') + '">' + icon('list') + '</span>' +
      '<button class="iv-dot" type="button" data-dot style="background:' + dotCol(x) + '" aria-label="Change its colour"></button>' +
      '<input enterkeyhint="done" class="iv-sname" type="text" maxlength="30" data-name value="' + esc(x.name) + '" placeholder="Step ' + (i + 1) + '" aria-label="Step ' + (i + 1) + ' name">' +
      '<button class="iv-stime" type="button" data-time aria-label="How long">' + mmss(x.secs) + '</button>' +
      '<button class="iv-sx" type="button" data-x aria-label="Remove ' + esc(x.name || 'this step') + '">' + icon('close') + '</button></div>';
  }
  function optRow(on, k, title, sub) { var v = on[k]; return '<div class="ui-row iv-opt"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span>' + (sub ? '<span class="ui-row-sub">' + sub + '</span>' : '') + '</span><button class="iv-val' + (v ? '' : ' off') + '" type="button" data-opt="' + k + '">' + (v ? mmss(v) : 'Off') + '</button></div>'; }
  function numRow(v, attr, title, sub, less, more) { return '<div class="ui-row iv-opt"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span><span class="ui-row-sub">' + sub + '</span></span><span class="iv-num"><button type="button" ' + attr + '="-1" aria-label="' + less + '">' + icon('minus') + '</button><span>' + v + '</span><button type="button" ' + attr + '="1" aria-label="' + more + '">' + icon('add') + '</button></span></div>'; }
  var times = function (n) { return n === 1 ? 'Once' : n === 2 ? 'Twice' : n + ' times'; };
  function secBlock(s, k, multi) {
    var head = multi
      ? '<div class="iv-sech"><input enterkeyhint="done" type="text" maxlength="24" data-sname value="' + esc(s.name) + '" placeholder="Section ' + (k + 1) + '" aria-label="Section ' + (k + 1) + ' name"><button class="iv-sx" type="button" data-sdel aria-label="Remove section ' + (k + 1) + '">' + icon('delete') + '</button></div>'
      : '<div class="iv-labrow"><span class="iv-lab">Steps</span><span data-count></span></div>';
    var opts = multi ? '<div class="ui-list iv-inlist">' + numRow(s.rep, 'data-srep', 'Go through it', times(s.rep), 'Fewer times', 'More times') + optRow(s, 'restEach', 'Rest after each step', '') + (s.rep > 1 && s.steps.length > 1 ? optRow(s, 'restRound', 'Rest between rounds', '') : '') + '</div>' : '';
    return '<div class="iv-blk' + (multi ? ' multi' : '') + '" data-s="' + s.id + '">' + head + '<div class="iv-steps">' + s.steps.map(stepRow).join('') + '</div><button class="ui-btn gray block iv-addstep" type="button" data-addstep>' + icon('add') + ' Add a step</button>' + opts + '</div>';
  }
  var DEF = { restEach: 15, restRound: 60, prep: 10, cool: 60, restCycle: 60 };
  function askTime(title, v, canOff, done, color) { pick({ title: title, color: color, time: true, v: v, canOff: canOff, max: 3600, chips: [10, 15, 20, 30, 45, 60, 90, 120], done: done }); }
  function paintEdit() {
    var multi = EF.secs.length > 1;
    $('#e-secs').innerHTML = EF.secs.map(function (s, k) { return secBlock(s, k, multi); }).join('');
    $$('#e-secs .iv-blk').forEach(function (blk) {
      var s = secOf(blk);
      $$('#e-secs .iv-blk[data-s="' + s.id + '"] .iv-srow').forEach(function (row) {
        var x = stepOf(row), inp = row.querySelector('[data-name]');
        inp.oninput = function () { x.name = inp.value; row.querySelector('[data-dot]').style.background = dotCol(x); paintTotals(); };
        row.querySelector('[data-dot]').onclick = function () { x.col = ((x.col || 0) + 1) % STEPCOL.length; this.style.background = dotCol(x); };
        row.querySelector('[data-time]').onclick = function () { askTime(x.name || 'This step', x.secs, false, function (v) { x.secs = v; paintEdit(); }, dotCol(x)); };
        row.querySelector('[data-x]').onclick = function () {
          if (s.steps.length === 1 && EF.secs.length === 1) { UI.need(inp, 'A timer needs at least one step'); return; }
          if (s.steps.length === 1) { dropSec(s); return; }
          var i = s.steps.indexOf(x); s.steps.splice(i, 1); paintEdit();
          UI.toast('Step removed', { undo: function () { s.steps.splice(i, 0, x); paintEdit(); } });
        };
        grip(row, s);
      });
      blk.querySelector('[data-addstep]').onclick = function () {
        if (nSteps() >= 60) { UI.toast('Sixty steps at most'); return; }
        var last = s.steps[s.steps.length - 1]; s.steps.push(st('', last ? last.secs : 30, s.steps.length % STEPCOL.length)); paintEdit();
        var l = $$('#e-secs .iv-blk[data-s="' + s.id + '"] [data-name]'); if (l.length) l[l.length - 1].focus();
      };
      var nm = blk.querySelector('[data-sname]'); if (nm) nm.oninput = function () { s.name = nm.value; };
      var del = blk.querySelector('[data-sdel]'); if (del) del.onclick = function () { dropSec(s); };
      $$('#e-secs .iv-blk[data-s="' + s.id + '"] [data-srep]').forEach(function (b) { b.onclick = function () { s.rep = Math.max(1, Math.min(99, s.rep + +b.getAttribute('data-srep'))); paintEdit(); }; });
      $$('#e-secs .iv-blk[data-s="' + s.id + '"] [data-opt]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-opt'); askTime(b.closest('.ui-row').querySelector('.ui-row-title').textContent, s[k] || DEF[k], true, function (v) { s[k] = v; paintEdit(); }, COL.rest); }; });
    });
    $('#e-addsec').innerHTML = icon('add') + (multi ? ' Add a section' : ' Add a section, like a warm up');
    $('#e-aroundt').textContent = multi ? 'Around it all' : 'Around the steps';
    var s0 = EF.secs[0], html = '';
    if (!multi) {
      html += optRow(s0, 'restEach', 'Rest after each step', s0.steps.length > 1 ? 'Between one step and the next' : 'Between one go and the next');
      html += numRow(s0.rep, 'data-rep', 'Go through it', times(s0.rep), 'Fewer times', 'More times');
      if (s0.rep > 1 && s0.steps.length > 1) html += optRow(s0, 'restRound', 'Rest between rounds', 'After the last step, before going again');
    } else {
      html += numRow(EF.cycles, 'data-cyc', 'Go through it all', times(EF.cycles), 'Fewer times', 'More times');
      if (EF.cycles > 1) html += optRow(EF, 'restCycle', 'Rest between each time round', '');
    }
    html += optRow(EF, 'prep', EF.prepName ? EF.prepName + ' first' : 'Get ready first', EF.prepName ? 'Once, before the steps' : 'A countdown before it starts');
    html += optRow(EF, 'cool', 'Cool down at the end', '');
    $('#e-opts').innerHTML = html;
    $$('#e-opts [data-opt]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-opt'), on = k === 'restEach' || k === 'restRound' ? s0 : EF, c = k === 'prep' ? COL.prep : k === 'cool' ? COL.cool : COL.rest;
        askTime(b.closest('.ui-row').querySelector('.ui-row-title').textContent, on[k] || DEF[k], true, function (v) { on[k] = v; paintEdit(); }, c);
      };
    });
    $$('#e-opts [data-rep]').forEach(function (b) { b.onclick = function () { s0.rep = Math.max(1, Math.min(99, s0.rep + +b.getAttribute('data-rep'))); paintEdit(); }; });
    $$('#e-opts [data-cyc]').forEach(function (b) { b.onclick = function () { EF.cycles = Math.max(1, Math.min(20, EF.cycles + +b.getAttribute('data-cyc'))); paintEdit(); }; });
    paintTotals();
  }
  function dropSec(s) {
    var i = EF.secs.indexOf(s); if (i < 0 || EF.secs.length < 2) return;
    EF.secs.splice(i, 1); paintEdit();
    UI.toast((s.name || 'Section ' + (i + 1)) + ' removed', { undo: function () { EF.secs.splice(i, 0, s); paintEdit(); } });
  }
  $('#e-addsec').onclick = function () {
    if (EF.secs.length >= 8) { UI.toast('Eight sections at most'); return; }
    var n = sec([st('', 30, EF.secs.length % STEPCOL.length)], 1, 0); EF.secs.push(n); paintEdit();
    var blk = $('#e-secs .iv-blk[data-s="' + n.id + '"]'); if (blk) { try { blk.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); } catch (e) { /* fine */ } if (blk.animate && !still()) blk.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); var f = blk.querySelector('[data-sname]'); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 300); }
  };
  // Drag a step by its handle to put it somewhere else in its section.
  function grip(row, s) {
    var g = row.querySelector('.iv-grip'), y0 = 0, on = false, h = 0, moved = false;
    g.addEventListener('pointerdown', function (e) { on = true; moved = false; y0 = e.clientY; h = row.offsetHeight + 8; row.classList.add('is-drag'); try { g.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } e.preventDefault(); });
    g.addEventListener('pointermove', function (e) {
      if (!on) return; var dy = e.clientY - y0, prev = row.previousElementSibling, next = row.nextElementSibling; if (Math.abs(dy) > 4) moved = true;
      if (dy > h / 2 && next) { next.after(row); y0 += h; dy -= h; } else if (dy < -h / 2 && prev) { prev.before(row); y0 -= h; dy += h; }
      row.style.transform = 'translateY(' + dy + 'px)';
    });
    var end = function () {
      if (!on) return; on = false; row.classList.remove('is-drag'); row.style.transform = '';
      // a tap rather than a drag: say how it works, with a little lift of the step
      if (!moved) { if (row.animate && !still()) row.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' }); UI.toast('Hold the handle and drag to change the order'); return; }
      var ids = Array.prototype.map.call(row.parentElement.querySelectorAll('.iv-srow'), function (r) { return r.getAttribute('data-id'); });
      s.steps.sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); }); paintTotals();
    };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  }
  $('#e-cancel').onclick = function () { UI.close('sh-edit'); };
  function keep() {
    var n = nSteps(), name = $('#e-name').value.trim() || EF.name || (n > 1 ? 'My routine' : 'My timer');
    EF.name = name.slice(0, 30);
    EF.secs.forEach(function (s) { s.name = String(s.name || '').trim().slice(0, 24); s.steps = s.steps.map(function (x, i) { return Object.assign(x, { name: String(x.name || '').trim().slice(0, 30) || ('Step ' + (i + 1)) }); }); });
    var o = norm(EF);
    if (ED) { var id = ED.id; Object.keys(ED).forEach(function (k) { delete ED[k]; }); Object.assign(ED, o, { id: id }); save(); return ED; }
    o.id = uid(); S.timers.unshift(o); ED = o; save(); return o;
  }
  $('#e-save').onclick = function () { var was = !!ED, t = keep(); UI.close('sh-edit'); render(); UI.toast(was ? 'Saved' : t.name + ' saved · ' + mmss(total(t))); };
  $('#e-start').onclick = function () {
    var t, how;
    if (FROM_Q && !ED) { var o = norm(Object.assign({}, EF, { name: $('#e-name').value.trim() || EF.name || 'Ready-made' })); t = Object.assign(o, { id: 'lib' }); how = 'preset'; }
    else { t = keep(); how = 'timer'; }
    UI.close('sh-edit'); render(); setTimeout(function () { start(t, { kind: how, c: TCOL[t.col || 0] }); }, 260);
  };
  $('#e-del').onclick = function () { var t = ED, i = S.timers.indexOf(t); if (i < 0) return; S.timers.splice(i, 1); save(); UI.close('sh-edit'); render(); UI.toast(t.name + ' deleted', { undo: function () { S.timers.splice(i, 0, t); save(); render(); } }); };

  /* ---------- say it in their own words ---------- */
  // Read on the phone first (free and instant); when that finds no clear steps, the AI reads it.
  var NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, ninety: 90 };
  var DUR = /(\\d+(?:\\.\\d+)?)\\s*(hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s)\\b|(\\d{1,2}):(\\d{2})\\b/g;
  function words(t) {
    t = ' ' + String(t || '').toLowerCase().replace(/[’']/g, '').replace(/×/g, ' x ').replace(/-/g, ' ') + ' ';
    t = t.replace(/\\b(twenty|thirty|forty|fifty|sixty)\\s+(one|two|three|four|five|six|seven|eight|nine)\\b/g, function (m, a, b) { return NUMW[a] + NUMW[b]; });
    t = t.replace(/\\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|ninety)\\b/g, function (m) { return NUMW[m]; });
    t = t.replace(/\\b(?:a|an)\\s+(?=(?:minute|min|second|sec|hour)s?\\b)/g, '1 ');
    t = t.replace(/(\\d+)\\s*(?:minutes?|mins?)\\s+and\\s+a\\s+half\\b/g, function (m, n) { return (n * 60 + 30) + ' seconds'; })
         .replace(/(\\d+)\\s+and\\s+a\\s+half\\s+(?:minutes?|mins?)\\b/g, function (m, n) { return (n * 60 + 30) + ' seconds'; })
         .replace(/\\bhalf\\s+(?:a\\s+|an\\s+|1\\s+)?(?:minute|min)\\b/g, '30 seconds');
    return t;
  }
  function durIn(c) {
    var tot = 0, found = false;
    var rest = c.replace(DUR, function (m, n, u, mm, ss) { found = true; if (mm !== undefined && ss !== undefined) tot += (+mm) * 60 + (+ss); else { var k = u.charAt(0); n = parseFloat(n); tot += k === 'h' ? n * 3600 : k === 'm' ? n * 60 : n; } return ' '; });
    var bare = false;
    if (!found) { var b = rest.match(/\\b(\\d{1,4})\\b/); if (b && +b[1] >= 5 && +b[1] <= 7200) { tot = +b[1]; found = bare = true; rest = rest.replace(b[0], ' '); } }
    return found ? { secs: Math.round(tot), rest: rest, bare: bare } : null;
  }
  var FILL = /\\b(for|of|do|doing|then|and|to|a|an|the|about|around|roughly|spend|spending|with|on|my|first|next|finally|last|lastly|after|that|start|starting|begin|it|each|time|go|lets|let|i|want|need|please|timer|some|just|do|then|followed|by|plus|is|are|be|ill|will|have|has)\\b/g;
  function nameOf(t) { t = t.replace(FILL, ' ').replace(/[^a-z0-9&+ ]/g, ' ').replace(/\\s+/g, ' ').trim(); return t ? (t.charAt(0).toUpperCase() + t.slice(1)).slice(0, 30) : ''; }
  function readSay(text) {
    var t = words(text), out = { steps: [], rep: 0, restEach: -1, restRound: -1, prep: -1, cool: -1, sure: true }, m;
    // a ready-made one named on its own ("tabata", "brush my teeth")
    var low = t.replace(/[^a-z0-9 ]/g, ' ').replace(/\\s+/g, ' ').trim();
    for (var q = 0; q < LIB.length; q++) {
      var qn = LIB[q].name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\\s+/g, ' ').trim();
      if (low === qn || low === qn.split(' ')[0] || (LIB[q].name === 'Brush your teeth' && /^(brush(ing)?\\s+(my\\s+|your\\s+)?teeth|teeth)$/.test(low))) { var c = copyT(LIB[q]); c.sure = true; return c; }
    }
    if ((m = t.match(/(\\d+)\\s*(?:s|secs?|seconds?)?\\s*(?:on|work(?:ing)?)[\\s,\\/]+(\\d+)\\s*(?:s|secs?|seconds?)?\\s*(?:off|rest(?:ing)?)\\b/))) { out.steps.push(st('Work', +m[1])); out.restEach = +m[2]; t = t.replace(m[0], ' , '); }
    if ((m = t.match(/\\b(?:repeat(?:\\s+(?:it|that|them|all|this))?|do\\s+(?:it|that|this|all)|go\\s+through\\s+(?:it|that|them))\\s+(\\d+)\\s*(?:times|x)?\\b|\\b(\\d+)\\s*(?:rounds?|times|sets?|laps?|cycles?)\\b|\\bx\\s*(\\d+)\\b/))) { out.rep = +(m[1] || m[2] || m[3]); t = t.replace(m[0], ' , '); }
    var chunks = t.split(/,|;|\\n|\\.\\s|\\band then\\b|\\bthen\\b|\\bfollowed by\\b|\\bafter that\\b|\\bnext\\b|\\bfinally\\b/);
    var bits = [];
    chunks.forEach(function (c) {
      var n = (c.match(DUR) || []).length;
      if (n < 2) { bits.push(c); return; }
      var parts2 = c.split(/\\band\\b|\\bplus\\b/); if (parts2.length > 1) { bits.push.apply(bits, parts2); return; }
      // several lengths in one breath: cut after each one, or before each one when the length comes first
      var idx = [], re = new RegExp(DUR.source, 'g'), x; while ((x = re.exec(c))) idx.push([x.index, x.index + x[0].length]);
      var lead = c.slice(0, idx[0][0]).trim();
      if (lead) { var from = 0; idx.forEach(function (p) { bits.push(c.slice(from, p[1])); from = p[1]; }); }
      else { idx.forEach(function (p, k) { bits.push(c.slice(p[0], k + 1 < idx.length ? idx[k + 1][0] : c.length)); }); }
    });
    var each = 0;
    bits.forEach(function (c) {
      c = c.trim(); if (!c) return; var d = durIn(c);
      if (/\\b(rest|break|pause)\\b/.test(c) && /\\bbetween\\s+(?:the\\s+)?(?:rounds?|sets?|laps?|goes)\\b|\\bafter\\s+(?:each|every)\\s+(?:round|set|lap)\\b/.test(c)) { if (d) out.restRound = d.secs; return; }
      if (/\\b(rest|break|pause)\\b/.test(c) && /\\b(?:between|after)\\s+(?:each|every|steps?|moves?|them|exercises?|each one)\\b/.test(c)) { if (d) out.restEach = d.secs; return; }
      if (d && /\\b(get(?:ting)? ready|prep(?:are)?|count(?:\\s*down|\\s*in)?|warm(?:ing)?\\s*up)\\b/.test(c) && !out.steps.length && out.prep < 0) { out.prep = d.secs; if (/warm/.test(c)) out.prepName = 'Warm up'; return; }
      if (d && /\\bcool(?:ing)?\\s*down\\b/.test(c)) { out.cool = d.secs; return; }
      if (d && /\\b(each|apiece|every one|all of them)\\b/.test(c) && !nameOf(d.rest)) { each = d.secs; return; }
      var nm = nameOf(d ? d.rest : c); if (!nm && !d) return;
      if (!d || d.bare || !nm || /\\d|\\b(side|sides|times|rounds?)\\b/.test(nm)) out.sure = false;
      out.steps.push(st(nm || ('Step ' + (out.steps.length + 1)), d ? d.secs : 0, out.steps.length % STEPCOL.length));
    });
    var known = out.steps.filter(function (x) { return x.secs > 0; }).map(function (x) { return x.secs; });
    if (each && out.steps.every(function (x) { return !x.secs || x.secs === each; })) out.sure = out.steps.every(function (x) { return x.name && !/\\d/.test(x.name); });
    out.steps.forEach(function (x) { if (!x.secs) x.secs = each || known[0] || 30; });
    return out;
  }
  function useSaid(r, how) {
    if (!r) return false;
    if (Array.isArray(r.secs) && r.secs.length) {
      var t = norm(r); if (!t) return false;
      EF.secs = t.secs; EF.prep = t.prep; EF.prepName = t.prepName; EF.cool = t.cool; EF.cycles = t.cycles; EF.restCycle = t.restCycle;
      if (r.name && !$('#e-name').value.trim()) $('#e-name').value = String(r.name).slice(0, 30);
    } else {
      if (!r.steps || !r.steps.length) return false;
      var steps = r.steps.slice(0, 40).map(function (x, i) { return { id: uid(), name: String(x.name || ('Step ' + (i + 1))).slice(0, 30), secs: clampS(x.secs, 30), col: i % STEPCOL.length }; });
      var s = sec(steps, r.rep > 0 ? Math.max(1, Math.min(99, Math.round(r.rep))) : (EF.secs.length === 1 ? EF.secs[0].rep : 1), r.restEach >= 0 ? clamp0(r.restEach) : 0, r.restRound >= 0 ? clamp0(r.restRound) : 0);
      EF.secs = [s]; EF.cycles = 1; EF.restCycle = 0;
      ['prep', 'cool'].forEach(function (k) { if (r[k] >= 0) EF[k] = clamp0(r[k]); });
      EF.prepName = r.prepName ? String(r.prepName).slice(0, 20) : '';
      if (r.name && !$('#e-name').value.trim()) $('#e-name').value = String(r.name).slice(0, 30);
    }
    paintEdit(); UI.toast(how + ' ' + nSteps() + (nSteps() === 1 ? ' step' : ' steps') + ' · ' + mmss(total(EF)));
    return true;
  }
  var canAsk = !!(host && typeof host.ai === 'function');
  // the box grows with what they say, so nothing they said scrolls out of sight
  var grow = function () { var ta = $('#e-say'); ta.style.height = 'auto'; ta.style.height = Math.min(190, Math.max(76, ta.scrollHeight)) + 'px'; };
  $('#e-say').addEventListener('input', grow);
  var SAYAI = $('#e-sayai').textContent;
  $('#e-sayai').hidden = !canAsk;
  $('#e-sayhint').innerHTML = icon('mic') + '<span>Tap the microphone on your keyboard to speak it</span>';
  $('#e-sayb').onclick = async function () {
    var ta = $('#e-say'), text = ta.value.trim(), btn = this;
    if (!text) { UI.need(ta, 'Say what it should do, like “plank 30 seconds, rest 10, squats 30”'); return; }
    // Read on the phone when it is clear (every step with its own length); otherwise the AI reads it, and the phone's
    // reading is the fallback.
    var mine = readSay(text);
    if ((mine.sure || !canAsk) && useSaid(mine, 'Made')) return;
    if (!canAsk) { UI.need(ta, 'Say how long each part is, like “foundation 1 minute”'); return; }
    btn.disabled = true; btn.textContent = 'Reading it…';
    var r = null;
    // One of the phone's own jobs (22 December 2026): only what they said goes. It calls the rounds and the time to get ready
    // rounds and ready; rep and prep are this page's own words for them, and how the answer came before.
    try { r = await host.ai(text.slice(0, 600), { job: 'steps' }); } catch (e) { r = null; }
    btn.disabled = false; btn.textContent = 'Make the steps';
    if (r && r.no) { UI.need(ta, r.no); return; }
    if (r && typeof r === 'object') { if (r.rep == null) r.rep = r.rounds; if (r.prep == null) r.prep = r.ready; }
    if (useSaid(r && typeof r === 'object' ? r : null, 'Made')) { $('#e-sayai').textContent = 'These steps were written by AI, so it can be wrong. Check them.'; return; }
    var no = !r && await saidNo();
    if (!useSaid(mine, 'Made')) UI.need(ta, no ? 'Nothing was read. Tap Make the steps to try again.' : 'Couldn’t read that. Try “name, how long”, like “foundation 1 minute”');
  };

  /* ---------- running: the big countdown in each part's colour ---------- */
  var R = null, tick = null;
  function topLine() { var e = elapsed(); return R.mode === 'steps' ? mmss(e) + ' · ' + mmss(Math.max(0, R.total - e)) + ' left' : R.mode === 'amrap' ? R.title : 'For time' + (R.goal ? ' · ' + R.goal + ' rounds' : '') + (R.cap ? ' · cap ' + (R.cap / 60) + ' min' : ''); }
  function paintMute() { $('#r-mute').innerHTML = icon(muted ? 'x' : 'speaker'); $('#r-mute').setAttribute('aria-label', muted ? 'Sound on' : 'Sound off'); }
  function openRun() {
    $('#run').hidden = false; $('#r-x').innerHTML = icon('close'); paintMute();
    if (!still() && $('#run').animate) $('#run').animate([{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  // o: {kind: 'timer' | 'quick' | 'preset' | 'emom', c: the colour it has in history}
  function start(t, o) {
    audio(); var ps = parts(t); if (!ps.length) return;
    o = o || {};
    R = { mode: 'steps', t: t, ps: ps, total: total(t), t0: Date.now(), paused: 0, pausedFor: 0, idx: -1, last: -1, half: -1, ten: -1, kind: o.kind || 'timer', c: o.c || TCOL[t.col || 0] };
    openRun(); $('#r-up').innerHTML = '';
    $('#r-bar').hidden = false;
    $('#r-bar').innerHTML = ps.map(function (p) { return '<i style="flex:' + p.secs + '"><b style="width:0"></b></i>'; }).join('');
    keepAwake(true); paintCtl(); clearInterval(tick); tick = setInterval(step, 200); step();
  }
  function elapsed() { return ((R.paused || Date.now()) - R.t0 - R.pausedFor) / 1000; }
  function where(e) { var acc = 0; for (var i = 0; i < R.ps.length; i++) { if (e < acc + R.ps[i].secs) return { i: i, into: e - acc }; acc += R.ps[i].secs; } return null; }
  function roundLine(p) {
    if (p.kind !== 'work') { var left = R.ps.slice(R.idx).filter(function (x) { return x.kind === 'work' && !x.rest; }).length; return p.kind === 'prep' ? (R.t.name || '') : p.kind === 'cool' ? 'Nearly done' : left ? left + ' to go' : ''; }
    var bits = [];
    if (p.nsteps > 1) bits.push('Step ' + p.step + ' of ' + p.nsteps);
    if (p.rep > 1) bits.push('Round ' + p.round + ' of ' + p.rep);
    if (p.cycles > 1) bits.push('Time ' + p.cycle + ' of ' + p.cycles);
    return bits.join(' · ');
  }
  function step() {
    if (!R || R.mode !== 'steps' || R.done) return; var e = elapsed(), w = where(e);
    if (!w) { finish(true); return; }
    var p = R.ps[w.i], left = p.secs - w.into, sec2 = Math.ceil(left - 0.001);
    if (w.i !== R.idx) {
      R.idx = w.i; var c = colOf(p); $('#run').style.setProperty('--pc', c);
      var nx = R.ps[w.i + 1], works = R.ps.filter(function (x) { return x.kind === 'work' && !x.rest; }), wi = works.indexOf(p);
      $('#r-mid').innerHTML = (p.kind === 'work' && p.nsec > 1 ? '<span class="iv-chip">' + esc(p.secName) + '</span>' : '') + '<div class="iv-ph">' + esc(p.name) + '</div><div class="iv-dial" id="r-dial" role="button" tabindex="0" aria-label="Pause or carry on"><svg viewBox="0 0 220 220" aria-hidden="true"><circle class="tr" cx="110" cy="110" r="100"/><circle class="br" id="r-ring" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="0"/></svg><div class="iv-dialin"><div class="iv-big" id="r-big"></div><div class="iv-tap" id="r-tap"></div></div></div><div class="iv-round">' + esc(roundLine(p)) + '</div>';
      $('#r-dial').onclick = togglePause;
      $('#r-up').innerHTML = nx ? '<div class="iv-up" style="--nc:' + colOf(nx) + '"><small>UP NEXT</small><b>' + esc(nx.name) + '</b><span>' + mmss(nx.secs) + '</span></div>' : '<div class="iv-up last"><small>LAST ONE</small><b>' + esc(p.kind === 'cool' ? 'Cool down' : 'Then you are done') + '</b><span></span></div>';
      paintTap();
      if (R.idx > 0) { play('go'); buzz(p.kind === 'work' ? [60, 40, 60] : 120); }
      var isLast = p.kind === 'work' && !p.rest && wi === works.length - 1;
      say(isLast ? 'Last one. ' + p.name : p.name);
    }
    var big = $('#r-big');
    if (big && R.last !== sec2) {
      R.last = sec2; big.textContent = left >= 60 ? mmss(sec2) : String(sec2); big.classList.toggle('long', big.textContent.length > 4);
      if (sec2 <= S.set.cd && sec2 > 0 && !R.paused) { big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); play('tick'); }
      // halfway and 10 seconds left, called out in longer parts
      if (S.set.calls && !R.paused && p.secs >= 30) {
        if (R.half !== R.idx && w.into >= p.secs / 2 && left > 11) { R.half = R.idx; say('Halfway'); }
        if (R.ten !== R.idx && sec2 === 10 && p.secs >= 25) { R.ten = R.idx; say('10 seconds'); }
      }
    }
    $('#r-left').textContent = topLine();
    var rg = $('#r-ring'); if (rg) rg.style.strokeDashoffset = (628.3 * Math.min(1, w.into / p.secs)).toFixed(1);
    var bars = $$('#r-bar i'); bars.forEach(function (b, j) { b.classList.toggle('done', j < w.i); b.firstChild.style.width = (j === w.i ? Math.min(1, w.into / p.secs) * 100 : 0) + '%'; });
  }
  function paintTap() { var t = $('#r-tap'); if (t) t.textContent = R.paused ? 'Paused · tap to carry on' : 'Tap to pause'; }
  function togglePause() {
    if (!R) return;
    if (R.paused) { R.pausedFor += Date.now() - R.paused; R.paused = 0; keepAwake(true); } else { R.paused = Date.now(); try { speechSynthesis.cancel(); } catch (e) { /* fine */ } }
    buzz(20); paintCtl(); paintTap(); if (R.mode === 'steps') step(); else wodStep();
  }
  function paintCtl() {
    if (R.mode !== 'steps') return paintWodCtl();
    $('#r-bot').innerHTML = '<button type="button" id="r-back" aria-label="Back to the last part">' + icon('back') + '</button><button type="button" class="main" id="r-p" aria-label="' + (R.paused ? 'Carry on' : 'Pause') + '">' + icon(R.paused ? 'play' : 'pause') + '</button><button type="button" id="r-skip" aria-label="Skip this part">' + icon('forward') + '</button>';
    $('#r-p').onclick = togglePause;
    $('#r-skip').onclick = function () { var w = where(elapsed()); if (!w) return; jump(w.i + 1); };
    $('#r-back').onclick = function () { var w = where(elapsed()); if (!w) return; jump(w.into > 2 ? w.i : Math.max(0, w.i - 1)); };
  }
  function jump(i) { var acc = 0; for (var j = 0; j < Math.min(i, R.ps.length); j++) acc += R.ps[j].secs; var now = R.paused || Date.now(); R.t0 = now - R.pausedFor - acc * 1000; R.idx = -1; R.last = -1; step(); }
  // what was done, for history: the work parts finished and their time
  function doneParts() { var e = elapsed(), acc = 0, n = 0, work = 0; R.ps.forEach(function (p) { if (p.kind === 'work' && !p.rest) { var d = Math.max(0, Math.min(p.secs, e - acc)); work += d; if (d >= p.secs - .5) n++; } acc += p.secs; }); return { n: n, work: Math.round(work) }; }
  function finish(full) {
    if (!R) return; clearInterval(tick); var secs = Math.min(R.total, Math.round(elapsed())); keepAwake(false);
    var dp = R.mode === 'steps' ? doneParts() : { n: R.splits.length, work: Math.round(Math.max(0, elapsed() - R.prep)) }, h = null;
    if (secs >= 20) {
      h = { id: uid(), at: Date.now(), name: R.mode === 'steps' ? (R.t.name || 'Timer') : R.title, c: R.c, kind: R.kind, secs: secs, work: dp.work, n: dp.n, full: !!full };
      if (R.kind === 'timer' && R.t.id) h.tid = R.t.id;
      if (R.mode !== 'steps') { h.rounds = R.splits.length; h.splits = R.splits.slice(); }
      if (R.note) h.note = R.note;
      S.hist.push(h); save();
    }
    if (!full) {
      R = null; closeRun(); render();
      if (h) UI.toast('Saved · ' + mmss(secs) + ', stopped early', { undo: function () { S.hist = S.hist.filter(function (x) { return x !== h; }); save(); render(); } });
      return;
    }
    play('end', false); buzz([80, 60, 80, 60, 200]); say(R.mode === 'amrap' ? R.splits.length + ' rounds. Well done.' : 'Done. Well done.');
    showDone(h, secs, dp);
  }
  function closeRun() {
    clearInterval(tick); keepAwake(false); try { speechSynthesis.cancel(); } catch (e) { /* fine */ }
    var run = $('#run'); if (still() || !run.animate) { run.hidden = true; return; }
    var a = run.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 200, easing: 'ease-in' }); a.onfinish = function () { run.hidden = true; };
  }
  // the end: confetti, what was done, the week so far, and how it felt
  function showDone(h, secs, dp) {
    R.done = true; $('#run').style.setProperty('--pc', COL.rest);
    var on = UI.on('hist'), wk = thisWeek().length, conf = '';
    var CC = ['#ffd23f', '#ffffff', '#ff8fab', '#7bdff2', '#b8f2a6', '#ffb347'];
    if (!still()) for (var i = 0; i < 26; i++) conf += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + CC[i % CC.length] + ';--dx:' + ((Math.random() - .5) * 160).toFixed(0) + 'px;--rot:' + (360 + Math.random() * 540).toFixed(0) + 'deg;animation-delay:' + (Math.random() * .5).toFixed(2) + 's"></i>';
    var wodm = R.mode !== 'steps';
    var figs = wodm
      ? (R.mode === 'amrap' ? '<div><b>' + R.splits.length + '</b><small>' + (R.splits.length === 1 ? 'round' : 'rounds') + '</small></div><div><b>' + mmss(secs - R.prep) + '</b><small>time</small></div>' : '<div><b>' + mmss(Math.max(0, secs - R.prep)) + '</b><small>your time</small></div><div><b>' + R.splits.length + '</b><small>' + (R.splits.length === 1 ? 'round' : 'rounds') + '</small></div>')
      : '<div><b>' + mmss(secs) + '</b><small>time</small></div><div><b>' + dp.n + '</b><small>' + ((R.t.secs || []).length > 1 || (R.t.secs[0] && R.t.secs[0].steps.length > 1) ? (dp.n === 1 ? 'step' : 'steps') : (dp.n === 1 ? 'round' : 'rounds')) + '</small></div>';
    figs += '<div><b>' + wk + (on && S.goal ? ' of ' + S.goal : '') + '</b><small>this week</small></div>';
    var splits = wodm && R.splits.length ? '<div class="iv-dsplits">' + splitRows(R.splits) + '</div>' : '';
    $('#r-up').innerHTML = ''; $('#r-bar').hidden = true; $('#r-left').textContent = '';
    $('#r-mid').innerHTML = '<div class="iv-conf" aria-hidden="true">' + conf + '</div><div class="iv-done"><svg viewBox="0 0 120 120" style="width:min(30vw,16vh,120px);height:auto;margin:0 auto 12px;display:block" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="rgba(255,255,255,.18)"/><circle cx="60" cy="60" r="40" fill="#fff"/><path d="M42 61l12 12 24-26" fill="none" stroke="' + COL.rest + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>' + (wodm ? 'Workout done' : 'Done') + '</h2><p>' + esc(h ? h.name : (R.t && R.t.name) || '') + '</p><div class="iv-dfigs">' + figs + '</div>' + splits +
      (on && h ? '<div class="iv-dfeel"><p>How did it feel?</p><div class="iv-feel" id="r-feel"></div><input enterkeyhint="done" type="text" id="r-note" maxlength="200" placeholder="Add a note" value="' + esc(h.note || '') + '"></div>' : '') + '</div>';
    if (on && h) {
      feelRow('#r-feel', h.feel || 0, function (v) { if (v) h.feel = v; else delete h.feel; save(); });
      $('#r-note').oninput = function () { var v = this.value.trim(); if (v) h.note = v; else delete h.note; save(); };
    }
    var again = R.mode === 'steps' ? R.t : null, ak = R.kind, ac = R.c, wk2 = R.mode !== 'steps' ? R.mode : null;
    $('#r-bot').innerHTML = '<button type="button" id="r-again" aria-label="Do it again">' + icon('repeat') + '</button><button type="button" class="main" id="r-done" style="width:auto;padding:0 38px;border-radius:42px;height:62px;font:700 18px/1 var(--ui-font)">Done</button><span style="width:62px"></span>';
    $('#r-done').onclick = function () { R = null; closeRun(); render(); if (UI.top() === 'hist') renderHist(); };
    $('#r-again').onclick = function () { R = null; if (again) start(again, { kind: ak, c: ac }); else startWod(wk2); };
  }
  function splitRows(sp) {
    return sp.map(function (s, i) { var d = i ? s - sp[i - 1] : 0; return '<div class="iv-split"><span>Round ' + (i + 1) + '</span><span>' + mmss(s) + (i && d ? '<em class="' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '+' : '−') + Math.abs(d) + ' s</em>' : '') + '</span></div>'; }).join('');
  }
  $('#r-x').onclick = function () { if (!R) return; if (R.done) { R = null; closeRun(); render(); return; } if (!R.paused && elapsed() > 3) R.paused = Date.now(); finish(false); };
  $('#r-mute').onclick = function () { muted = !muted; paintMute(); if (muted) { try { speechSynthesis.cancel(); } catch (e) { /* fine */ } } UI.toast(muted ? 'Sound off for this one' : 'Sound on'); };
  document.addEventListener('visibilitychange', function () { if (document.hidden || !R || R.paused || R.done) return; keepAwake(true); if (R.mode === 'steps') step(); else wodStep(); });

  /* ---------- workout clocks: AMRAP, For time and EMOM ---------- */
  var WK = 'amrap';
  function openWod(k) { WK = k; paintWod(); UI.sheet('sh-wod'); }
  function paintWod() {
    var w = S.wod[WK], x = WODS.filter(function (y) { return y.k === WK; })[0];
    $$('#w-seg [data-k]').forEach(function (b) { var on = b.getAttribute('data-k') === WK; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { WK = b.getAttribute('data-k'); paintWod(); var r = $('#w-rows'); if (r.animate && !still()) r.animate([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); }; });
    $('#w-ic').style.background = WODC[WK]; $('#w-ic').innerHTML = icon(x.ic);
    $('#sh-wod').style.setProperty('--pc', WODC[WK]);
    $('#w-say').innerHTML = WK === 'amrap' ? '<b>As many rounds as you can</b>in ' + w.min + ' minutes. Tap the big button at the end of each round.' : WK === 'emom' ? '<b>Every minute on the minute</b>A new set at the top of each ' + (w.every > 1 ? w.every + ' minutes' : 'minute') + '. What is left is your rest.' : '<b>For time</b>Do the work as fast as you can. Tap at the end of each round.';
    var row = function (k, title, val) { return '<button class="ui-row" type="button" data-w="' + k + '"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span></span><span class="ui-row-value">' + val + '</span></button>'; };
    $('#w-rows').innerHTML = WK === 'amrap' ? row('min', 'How long', w.min + ' min') : WK === 'emom' ? row('every', 'Every', w.every > 1 ? w.every + ' minutes' : 'Minute') + row('min', 'For', w.min + ' min') : row('rounds', 'Rounds to do', w.rounds ? w.rounds : 'Not set') + row('cap', 'Time cap', w.cap ? w.cap + ' min' : 'Off');
    $$('#w-rows [data-w]').forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute('data-w'), cfg = k === 'min' ? { title: WK === 'emom' ? 'For how long' : 'How long', min: 1, max: 90, unit: ' min', chips: [5, 8, 10, 12, 15, 20, 25, 30] } : k === 'every' ? { title: 'Every', min: 1, max: 10, unit: ' min', chips: [1, 2, 3, 4] } : k === 'rounds' ? { title: 'Rounds to do', min: 1, max: 50, canOff: true, chips: [3, 4, 5, 6, 8, 10, 12, 20] } : { title: 'Time cap', min: 1, max: 90, unit: ' min', canOff: true, chips: [10, 12, 15, 20, 25, 30, 40, 60] };
        pick(Object.assign(cfg, { color: WODC[WK], time: false, v: w[k] || ({ min: 12, every: 1, rounds: 5, cap: 20 })[k], done: function (v) { w[k] = v; save(); paintWod(); renderWods(); } }));
      };
    });
    $('#w-note').value = w.note || '';
    $('#w-start').innerHTML = icon('play') + ' Start' + (WK === 'emom' ? ' · ' + Math.max(1, Math.floor(w.min / w.every)) + ' rounds' : '');
  }
  $('#w-note').oninput = function () { S.wod[WK].note = this.value.slice(0, 300); save(); };
  $('#w-start').onclick = function () { UI.close('sh-wod'); var k = WK; setTimeout(function () { startWod(k); }, 260); };
  function startWod(k) {
    var w = S.wod[k];
    if (k === 'emom') {
      var n = Math.max(1, Math.floor(w.min / w.every)), t = { id: 'emom', name: 'EMOM ' + w.min + ' min', col: 3, kind: 'emom', prep: 10, prepName: '', cool: 0, cycles: 1, restCycle: 0, secs: [sec([st(w.every > 1 ? 'Every ' + w.every + ' minutes' : 'Every minute', w.every * 60, 3)], n, 0)] };
      start(t, { kind: 'emom', c: WODC.emom }); if (R && w.note) R.note = w.note.trim();
      return;
    }
    audio();
    R = { mode: k, kind: k, c: WODC[k], title: k === 'amrap' ? 'AMRAP ' + w.min + ' min' : 'For time' + (w.rounds ? ' · ' + w.rounds + ' rounds' : ''), prep: 10, cap: k === 'amrap' ? w.min * 60 : (w.cap ? w.cap * 60 : 0), goal: k === 'fortime' ? (w.rounds || 0) : 0, note: (w.note || '').trim(), splits: [], t0: Date.now(), paused: 0, pausedFor: 0, phase: -1, last: -1, sure: false };
    R.total = R.prep + R.cap;
    openRun(); $('#r-bar').hidden = true; $('#r-up').innerHTML = ''; $('#run').style.setProperty('--pc', R.c);
    $('#r-mid').innerHTML = '<div class="iv-ph" id="w-ph"></div><div class="iv-dial" id="r-dial" role="button" tabindex="0" aria-label="Pause or carry on"><svg viewBox="0 0 220 220" aria-hidden="true"><circle class="tr" cx="110" cy="110" r="100"/><circle class="br" id="r-ring" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="628.3"/></svg><div class="iv-dialin"><div class="iv-big" id="r-big"></div><div class="iv-tap" id="r-tap"></div></div></div><div class="iv-last" id="w-last"></div>' + (R.note ? '<div class="iv-wnote">' + esc(R.note) + '</div>' : '');
    $('#r-dial').onclick = togglePause;
    keepAwake(true); paintCtl(); paintTap(); clearInterval(tick); tick = setInterval(wodStep, 200); wodStep();
  }
  function wodWork() { return Math.max(0, elapsed() - R.prep); }
  function wodStep() {
    if (!R || R.mode === 'steps' || R.done) return;
    var e = elapsed(), inPrep = e < R.prep, wkS = wodWork();
    var phase = inPrep ? 0 : 1;
    if (phase !== R.phase) { R.phase = phase; $('#w-ph').textContent = inPrep ? 'Get ready' : R.mode === 'amrap' ? 'As many rounds as you can' : 'Go'; $('#run').style.setProperty('--pc', inPrep ? COL.prep : R.c); if (phase === 1) { play('go'); buzz([60, 40, 60]); say('Go'); } paintWodCtl(); }
    if (!inPrep && R.cap && wkS >= R.cap) { R.splits = R.splits.slice(); finish(true); return; }
    var shown = inPrep ? R.prep - e : R.mode === 'amrap' ? R.cap - wkS : wkS, sec2 = inPrep || R.mode === 'amrap' ? Math.ceil(shown - 0.001) : Math.floor(shown);
    var big = $('#r-big');
    if (big && R.last !== sec2) {
      R.last = sec2; big.textContent = inPrep ? String(sec2) : mmss(sec2); big.classList.toggle('long', big.textContent.length > 4);
      var leftNow = inPrep ? sec2 : R.cap ? Math.ceil(R.cap - wkS - 0.001) : 99;
      if (leftNow <= S.set.cd && leftNow > 0 && !R.paused) { big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); play('tick'); }
      if (!inPrep && R.cap && S.set.calls && !R.paused) { if (leftNow === 60 && R.cap > 120) say('One minute left'); if (Math.round(wkS) === Math.round(R.cap / 2) && R.cap >= 300) say('Halfway'); }
    }
    var rg = $('#r-ring'); if (rg) { var f = inPrep ? e / R.prep : R.cap ? wkS / R.cap : (wkS % 60) / 60; rg.style.strokeDashoffset = (628.3 * (1 - Math.min(1, f))).toFixed(1); }
    $('#r-left').textContent = topLine();
    var lastEl = $('#w-last'); if (lastEl) { var n = R.splits.length, since = wkS - R.splits.reduce(function (a, s) { return a + s; }, 0); lastEl.textContent = inPrep ? '' : n ? 'Last round ' + mmss(R.splits[n - 1]) + ' · this one ' + mmss(since) : 'Round 1 · ' + mmss(since); }
  }
  function paintWodCtl() {
    var n = R.splits.length, fin = R.mode === 'fortime';
    $('#r-up').innerHTML = fin && R.phase === 1 ? '<button class="iv-fin' + (R.sure ? ' sure' : '') + '" type="button" id="w-fin">' + (R.sure ? 'Tap again to finish' : 'Finish') + '</button>' : '';
    $('#r-bot').innerHTML = '<button type="button" id="w-undo" aria-label="Take back the last round"' + (n ? '' : ' style="opacity:.4"') + '>' + icon('undo') + '</button><button type="button" class="iv-count" id="w-count" aria-label="Round done"' + (R.phase !== 1 ? ' style="opacity:.55"' : '') + '><b>' + n + '</b><small>' + (R.goal ? 'OF ' + R.goal : n === 1 ? 'ROUND' : 'ROUNDS') + '</small></button><button type="button" id="r-p" aria-label="' + (R.paused ? 'Carry on' : 'Pause') + '">' + icon(R.paused ? 'play' : 'pause') + '</button>';
    $('#r-p').onclick = togglePause;
    $('#w-count').onclick = function () {
      if (R.phase !== 1) { UI.toast('Count rounds once it starts'); return; }
      if (R.paused) { UI.toast('Carry on first'); return; }
      var done = R.splits.reduce(function (a, s) { return a + s; }, 0), lap = Math.max(1, Math.round(wodWork() - done)); R.splits.push(lap); R.sure = false;
      buzz(40); play('tick', false); say(String(R.splits.length));
      paintWodCtl(); var c = $('#w-count'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); wodStep();
      if (R.goal && R.splits.length >= R.goal) finish(true);
    };
    $('#w-undo').onclick = function () { if (!R.splits.length) { UI.toast('No rounds to take back yet'); return; } R.splits.pop(); paintWodCtl(); wodStep(); UI.toast('Took back a round'); };
    var f = $('#w-fin'); if (f) f.onclick = function () { if (!R.sure) { R.sure = true; paintWodCtl(); setTimeout(function () { if (R && R.sure && !R.done) { R.sure = false; paintWodCtl(); } }, 3000); return; } var done = R.splits.reduce(function (a, s) { return a + s; }, 0), lap = Math.round(wodWork() - done); if (lap >= 5) R.splits.push(lap); finish(true); };
  }

  /* ---------- the clock: a stopwatch with laps and a quick countdown ---------- */
  var CP = 0, swRaf = 0, cdT = null;
  var fmtSw = function (ms) { ms = Math.max(0, ms); var cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000); return mmss(s) + '<small>.' + ('0' + cs).slice(-2) + '</small>'; };
  var fmtSwT = function (ms) { return fmtSw(ms).replace(/<\\/?small>/g, ''); };
  (function swFace() {
    var s = '<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="147" style="fill:var(--surface)"/><circle cx="150" cy="150" r="147" fill="none" style="stroke:var(--line)" stroke-width="1"/>';
    for (var i = 0; i < 240; i++) {
      var a = i * 1.5 * Math.PI / 180, maj = i % 20 === 0, mid = i % 4 === 0, r1 = maj ? 118 : mid ? 127 : 133, r2 = 140;
      s += '<line x1="' + (150 + Math.sin(a) * r1).toFixed(1) + '" y1="' + (150 - Math.cos(a) * r1).toFixed(1) + '" x2="' + (150 + Math.sin(a) * r2).toFixed(1) + '" y2="' + (150 - Math.cos(a) * r2).toFixed(1) + '" style="stroke:' + (maj ? 'var(--ink)' : mid ? 'var(--ink2)' : 'var(--ink3)') + '" stroke-width="' + (maj ? 2.6 : mid ? 1.6 : 1) + '" stroke-linecap="round"/>';
    }
    for (var k = 1; k <= 12; k++) { var b = k * 30 * Math.PI / 180; s += '<text x="' + (150 + Math.sin(b) * 102).toFixed(1) + '" y="' + (150 - Math.cos(b) * 102 + 6).toFixed(1) + '" text-anchor="middle" style="fill:var(--ink);font:600 17px var(--ui-font)">' + k * 5 + '</text>'; }
    // a small dial for the minutes, like a real stopwatch
    s += '<circle cx="150" cy="100" r="27" fill="none" style="stroke:var(--line)" stroke-width="1.4"/>';
    for (var j = 0; j < 30; j++) { var c = j * 12 * Math.PI / 180, big = j % 5 === 0, q1 = big ? 19 : 22; s += '<line x1="' + (150 + Math.sin(c) * q1).toFixed(1) + '" y1="' + (100 - Math.cos(c) * q1).toFixed(1) + '" x2="' + (150 + Math.sin(c) * 25).toFixed(1) + '" y2="' + (100 - Math.cos(c) * 25).toFixed(1) + '" style="stroke:var(--ink2)" stroke-width="' + (big ? 1.6 : 1) + '"/>'; }
    s += '<g id="sw-mh" transform="rotate(0 150 100)"><line x1="150" y1="104" x2="150" y2="80" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="100" r="3.5" style="fill:var(--accent)"/></g>';
    s += '<g id="sw-sh" transform="rotate(0 150 150)"><line x1="150" y1="176" x2="150" y2="20" style="stroke:var(--accent)" stroke-width="2.6" stroke-linecap="round"/><circle cx="150" cy="150" r="7" style="fill:var(--accent)"/><circle cx="150" cy="150" r="2.6" style="fill:var(--surface)"/></g></svg>';
    $('#sw-dial').innerHTML = s;
  })();
  function swNow() { return S.sw.acc + (S.sw.run ? Date.now() - S.sw.t0 : 0); }
  function paintSwTime() {
    var ms = swNow(); $('#sw-t').innerHTML = fmtSw(ms);
    $('#sw-sh').setAttribute('transform', 'rotate(' + ((ms / 1000) % 60 * 6).toFixed(2) + ' 150 150)');
    $('#sw-mh').setAttribute('transform', 'rotate(' + ((ms / 60000) % 30 * 12).toFixed(2) + ' 150 100)');
    var cur = $('#sw-cur'); if (cur) cur.textContent = fmtSwT(ms - S.sw.laps.reduce(function (a, x) { return a + x; }, 0));
  }
  function paintSw() {
    var ms = swNow(), run = S.sw.run, any = ms > 0;
    var l = $('#sw-l'), s = $('#sw-s');
    l.textContent = run || !any ? 'Lap' : 'Reset'; l.disabled = !run && !any;
    s.textContent = run ? 'Stop' : any ? 'Carry on' : 'Start'; s.className = 'iv-cb ' + (run ? 'stop' : 'go');
    var laps = S.sw.laps, n = laps.length, best = -1, worst = -1;
    if (n >= 2) { laps.forEach(function (x, i) { if (best < 0 || x < laps[best]) best = i; if (worst < 0 || x > laps[worst]) worst = i; }); }
    var rows = any ? '<div class="iv-lap"><span>Lap ' + (n + 1) + '</span><span id="sw-cur"></span></div>' : '';
    for (var i = n - 1; i >= 0; i--) rows += '<div class="iv-lap' + (i === best ? ' best' : i === worst ? ' worst' : '') + '"><span>Lap ' + (i + 1) + (i === best ? '<small>FASTEST</small>' : i === worst ? '<small>SLOWEST</small>' : '') + '</span><span>' + fmtSwT(laps[i]) + '</span></div>';
    $('#sw-laps').innerHTML = rows;
    $('#sw-mid').textContent = n ? n + (n === 1 ? ' lap' : ' laps') : '';
    paintSwTime(); swGo();
  }
  function swGo() { if (swRaf) return; var loop = function () { swRaf = 0; if (!S.sw.run || UI.top() !== 'clock' || CP !== 0 || document.hidden) return; paintSwTime(); swRaf = requestAnimationFrame(loop); }; if (S.sw.run) swRaf = requestAnimationFrame(loop); }
  $('#sw-s').onclick = function () {
    audio();
    if (S.sw.run) { S.sw.acc += Date.now() - S.sw.t0; S.sw.run = false; } else { S.sw.t0 = Date.now(); S.sw.run = true; }
    buzz(15); save(); paintSw(); paintClockSub();
  };
  $('#sw-l').onclick = function () {
    if (S.sw.run) { var ms = swNow(), lap = ms - S.sw.laps.reduce(function (a, x) { return a + x; }, 0); if (lap < 200) return; S.sw.laps.push(lap); buzz(10); save(); paintSw(); return; }
    var was = JSON.stringify(S.sw); S.sw = { run: false, t0: 0, acc: 0, laps: [] }; save(); paintSw(); paintClockSub();
    UI.toast('Stopwatch reset', { undo: function () { S.sw = JSON.parse(was); save(); paintSw(); } });
  };

  // the countdown
  var CDQ = [30, 60, 90, 120, 180, 300, 600];
  (function cdFace() {
    $('#cd-dial').innerHTML = '<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="132" fill="none" style="stroke:var(--fill)" stroke-width="14"/><circle class="iv-cdring" id="cd-ring" cx="150" cy="150" r="132" style="stroke:var(--accent)" stroke-width="14" stroke-dasharray="829.4" stroke-dashoffset="0" transform="rotate(-90 150 150)"/></svg><div class="iv-cdmid"><b id="cd-t"></b><span id="cd-s"></span></div>';
    $('#cd-grid').innerHTML = CDQ.map(function (v) { return '<button type="button" data-cd="' + v + '">' + mmss(v) + '</button>'; }).join('') + '<button type="button" class="own" id="cd-own">Other</button>';
  })();
  function cdLeft() { return S.cd.run ? Math.max(0, (S.cd.end - Date.now()) / 1000) : S.cd.left; }
  function paintCd() {
    var run = S.cd.run, left = cdLeft(), live = run || left > 0, done = S.cd.done && !live;
    $('#cd-t').textContent = done ? '0:00' : live ? mmss(Math.ceil(left - 0.001)) : mmss(S.cd.dur || 60);
    $('#cd-s').textContent = done ? 'Time’s up' : run ? 'Ends at ' + new Date(S.cd.end).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : live ? 'Paused' : 'Pick a time';
    var f = done ? 0 : live && S.cd.dur ? left / S.cd.dur : 1;
    $('#cd-ring').style.strokeDashoffset = (829.4 * (1 - Math.max(0, Math.min(1, f)))).toFixed(1);
    $('#cd-ring').style.stroke = done ? '#1fa67a' : 'var(--accent)';
    $('#cd-btns').hidden = !live && !done;
    $('#cd-grid').hidden = live;
    $('#cd-p').textContent = done ? 'Again' : run ? 'Pause' : 'Carry on'; $('#cd-p').className = 'iv-cb ' + (done ? 'go' : run ? 'warn' : 'go');
    $('#cd-x').textContent = done ? 'Done' : 'Cancel';
    $('#cd-plus').disabled = done;
  }
  function cdStart(v) { audio(); S.cd = { dur: v, end: Date.now() + v * 1000, left: v, run: true, done: false }; save(); paintCd(); cdLoop(); paintClockSub(); buzz(15); }
  function cdLoop() { clearInterval(cdT); if (!S.cd.run) return; cdT = setInterval(cdTick, 250); }
  function cdTick() {
    if (!S.cd.run) { clearInterval(cdT); return; }
    var left = cdLeft();
    if (left <= 0) { clearInterval(cdT); S.cd.run = false; S.cd.left = 0; S.cd.done = true; save(); play('end'); buzz([200, 100, 200, 100, 400]); say('Time is up'); UI.toast('Countdown done · ' + mmss(S.cd.dur)); }
    else { var sec2 = Math.ceil(left - 0.001); if (sec2 <= S.set.cd && sec2 !== cdTick.last) { cdTick.last = sec2; play('tick'); } }
    if (UI.top() === 'clock' && CP === 1) paintCd();
    paintClockSub();
  }
  $$('#cd-grid [data-cd]').forEach(function (b) { b.onclick = function () { cdStart(+b.getAttribute('data-cd')); }; });
  $('#cd-own').onclick = function () { pick({ title: 'Countdown', time: true, v: S.cd.dur && CDQ.indexOf(S.cd.dur) < 0 ? S.cd.dur : 240, chips: [45, 240, 420, 720, 900, 1200, 1800, 2700], max: 3600, done: function (v) { cdStart(v); } }); };
  $('#cd-p').onclick = function () {
    if (S.cd.done && !S.cd.run) { cdStart(S.cd.dur || 60); return; }
    if (S.cd.run) { S.cd.left = cdLeft(); S.cd.run = false; clearInterval(cdT); } else { S.cd.end = Date.now() + S.cd.left * 1000; S.cd.run = true; cdLoop(); }
    save(); paintCd(); paintClockSub();
  };
  $('#cd-x').onclick = function () { clearInterval(cdT); S.cd = { dur: S.cd.dur, end: 0, left: 0, run: false, done: false }; save(); paintCd(); paintClockSub(); };
  $('#cd-plus').onclick = function () { if (S.cd.run) S.cd.end += 60000; else S.cd.left += 60; S.cd.dur += 60; save(); paintCd(); };
  function paintClockSub() { var t = S.cd.run ? 'Countdown · ' + mmss(Math.ceil(cdLeft())) + ' left' : S.sw.run ? 'Stopwatch running' : S.cd.done ? 'Countdown done' : 'A stopwatch and a quick countdown'; var el = $('#c-sub'); if (el && el.textContent !== t) el.textContent = t; }
  $('#c-seg').addEventListener('change', function (e) { CP = e.detail.index; if (CP === 0) paintSw(); else paintCd(); });
  function renderClock() { paintSw(); paintCd(); paintClockSub(); }
  if (S.cd.run) cdLoop();

  /* ---------- history ---------- */
  var YR = 'w', YM = (function () { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })(), YD = null;
  var DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  function renderHist() {
    var hs = S.hist.slice().sort(function (a, b) { return b.at - a.at; });
    $('#y-empty').innerHTML = hs.length ? '' : '<div class="ui-empty"><svg viewBox="0 0 120 100" width="150" height="125" aria-hidden="true"><rect x="10" y="16" width="100" height="74" rx="14" style="fill:var(--surface)"/><rect x="10" y="16" width="100" height="22" rx="11" style="fill:var(--accent)"/><rect x="10" y="27" width="100" height="11" style="fill:var(--accent)"/><g style="fill:var(--fill)"><circle cx="30" cy="54" r="6"/><circle cx="50" cy="54" r="6"/><circle cx="90" cy="54" r="6"/><circle cx="30" cy="74" r="6"/><circle cx="70" cy="74" r="6"/><circle cx="90" cy="74" r="6"/></g><circle cx="70" cy="54" r="7" fill="#1fa67a"/><circle cx="50" cy="74" r="7" fill="#ff5a36"/><path d="M66.5 54l2.6 2.6 4.6-5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><h2 class="ui-title" style="margin:6px 0 0">Every workout lands here</h2><p class="ui-muted" style="margin:0;max-width:290px">Finish a timer and it goes on the calendar, with how it felt.</p></div>';
    $('#y-body').hidden = !hs.length;
    var wk = thisWeek();
    $('#y-sub').textContent = hs.length ? hs.length + (hs.length === 1 ? ' workout' : ' workouts') + ' · ' + hm(hs.reduce(function (a, h) { return a + h.secs; }, 0)) + ' in all' : '';
    if (!hs.length) return;
    // the weekly goal (Workout Timer's week)
    var g = S.goal, nW = wk.length, w0 = weekStart(Date.now()), days = {};
    wk.forEach(function (h) { days[Math.floor((startOfDay(h.at) - w0) / DAY)] = 1; });
    $('#y-goal').innerHTML = '<span class="ui-ring" id="y-ring"><div><b>' + nW + '</b><small>' + (g ? 'OF ' + g : 'THIS WEEK') + '</small></div></span><div style="flex:1;min-width:0"><p><b>' + (g ? (nW >= g ? 'Weekly goal done' : (g - nW) + ' more to hit your goal') : 'No weekly goal yet') + '</b>' + (g ? nW + ' of ' + g + ' workouts this week' : 'Tap to set how many a week') + '</p><div class="iv-wk7">' + DOW.map(function (d, i) { return '<i' + (days[i] ? ' class="on"' : '') + ' title="' + d + '"></i>'; }).join('') + '</div></div>';
    UI.ring($('#y-ring'), g ? Math.min(1, nW / g) : 0, 78, 9, nW >= g && g ? '#1fa67a' : undefined);
    var all = hs.reduce(function (a, h) { return a + h.secs; }, 0), wkT = wk.reduce(function (a, h) { return a + h.secs; }, 0);
    var gw = g ? goalWeeks() : 0, mo = new Date(); mo = new Date(mo.getFullYear(), mo.getMonth(), 1).getTime(); if (!g) gw = hs.filter(function (h) { return h.at >= mo; }).length;
    $('#y-figs').innerHTML = '<div class="ui-figure"><b>' + gw + '</b><span>' + (g ? (gw === 1 ? 'week' : 'weeks') + ' at goal' : 'this month') + '</span></div><div class="ui-figure"><b>' + hm(wkT) + '</b><span>this week</span></div><div class="ui-figure"><b>' + hs.length + '</b><span>all time</span></div>';
    paintBars(); paintCal(); paintTop(); paintList();
  }
  function binOf(h) { return h.name || 'Timer'; }
  function paintBars() {
    var items = [], now = new Date(), seen = {}, d, i;
    var add = function (label, from, to) { var hs = S.hist.filter(function (h) { return h.at >= from && h.at < to; }), by = {}; hs.forEach(function (h) { var k = binOf(h); by[k] = by[k] || { v: 0, c: h.c || TCOL[0] }; by[k].v += h.secs / 60; seen[k] = seen[k] || { v: 0, c: h.c || TCOL[0] }; seen[k].v += h.secs / 60; }); var parts2 = Object.keys(by).map(function (k) { return { v: by[k].v, c: by[k].c }; }); items.push({ label: label, v: parts2.reduce(function (a, p) { return a + p.v; }, 0), parts: parts2 }); };
    if (YR === 'w') { var w0 = weekStart(now.getTime()); for (i = 0; i < 7; i++) { d = new Date(w0); d.setDate(d.getDate() + i); var e = new Date(d); e.setDate(e.getDate() + 1); add(DOW[i], d.getTime(), e.getTime()); } $('#y-bt').textContent = 'This week'; }
    else if (YR === 'm') { for (i = 29; i >= 0; i--) { d = new Date(startOfDay(now.getTime())); d.setDate(d.getDate() - i); var e2 = new Date(d); e2.setDate(e2.getDate() + 1); add(String(d.getDate()), d.getTime(), e2.getTime()); } $('#y-bt').textContent = 'Last 30 days'; }
    else { for (i = 11; i >= 0; i--) { d = new Date(now.getFullYear(), now.getMonth() - i, 1); var e3 = new Date(d.getFullYear(), d.getMonth() + 1, 1); add(d.toLocaleDateString('en-GB', { month: 'narrow' }), d.getTime(), e3.getTime()); } $('#y-bt').textContent = 'Last 12 months'; }
    var tot = items.reduce(function (a, x) { return a + x.v; }, 0);
    $('#y-bs').textContent = hm(tot * 60);
    UI.bars($('#y-bars'), { items: items, height: 150, every: YR === 'm' ? 5 : 1, fmt: function (v) { return Math.round(v) + ' min'; } });
    var top = Object.keys(seen).sort(function (a, b) { return seen[b].v - seen[a].v; }).slice(0, 5);
    $('#y-lg').innerHTML = top.map(function (k) { return '<span><i style="background:' + seen[k].c + '"></i>' + esc(k) + '</span>'; }).join('');
  }
  $$('#y-seg [data-r]').forEach(function (b) { b.onclick = function () { YR = b.getAttribute('data-r'); $$('#y-seg [data-r]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); paintBars(); }; });
  function paintCal() {
    var m = YM, first = new Date(m.getFullYear(), m.getMonth(), 1), n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), lead = (first.getDay() + 6) % 7, today = ymd(new Date());
    var by = {}; S.hist.forEach(function (h) { var k = ymd(new Date(h.at)); (by[k] = by[k] || []).push(h); });
    var cells = DOW.map(function (d) { return '<i>' + d + '</i>'; }).join(''), i;
    for (i = 0; i < lead; i++) cells += '<span></span>';
    for (i = 1; i <= n; i++) {
      var key = ymd(new Date(m.getFullYear(), m.getMonth(), i)), hs = by[key] || [], fut = key > today;
      cells += '<button type="button" data-d="' + key + '" class="' + (hs.length ? 'has' : '') + (key === today ? ' today' : '') + '"' + (fut || !hs.length ? ' disabled' : '') + ' aria-label="' + new Date(m.getFullYear(), m.getMonth(), i).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (hs.length ? ', ' + hs.length + (hs.length === 1 ? ' workout' : ' workouts') : '') + '"' + (YD === key ? ' style="background:var(--fill)"' : '') + '>' + i + '<em>' + hs.slice(0, 3).map(function (h) { return '<i style="background:' + (h.c || TCOL[0]) + '"></i>'; }).join('') + '</em></button>';
    }
    $('#y-cal').innerHTML = cells;
    $('#m-lab').textContent = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var now = new Date(), atNow = m.getFullYear() === now.getFullYear() && m.getMonth() === now.getMonth();
    $('#m-next').disabled = atNow; $('#m-next').style.opacity = atNow ? '.3' : '';
    var firstH = S.hist.reduce(function (a, h) { return Math.min(a, h.at); }, Date.now()), atFirst = new Date(firstH).getFullYear() * 12 + new Date(firstH).getMonth() >= m.getFullYear() * 12 + m.getMonth();
    $('#m-prev').disabled = atFirst; $('#m-prev').style.opacity = atFirst ? '.3' : '';
    $$('#y-cal [data-d]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-d'); YD = YD === k ? null : k; paintCal(); paintList(); var l = $('#y-list'); if (l && l.animate && !still()) l.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); }; });
  }
  $('#m-prev').innerHTML = icon('back'); $('#m-next').innerHTML = icon('forward');
  var slideCal = function (dir) { var c = $('#y-cal'); if (c && c.animate && !still()) c.animate([{ opacity: 0, transform: 'translateX(' + (dir * 24) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  $('#m-prev').onclick = function () { YM = new Date(YM.getFullYear(), YM.getMonth() - 1, 1); YD = null; paintCal(); paintTop(); paintList(); slideCal(-1); };
  $('#m-next').onclick = function () { YM = new Date(YM.getFullYear(), YM.getMonth() + 1, 1); YD = null; paintCal(); paintTop(); paintList(); slideCal(1); };
  function monthHist() { var a = YM.getTime(), b = new Date(YM.getFullYear(), YM.getMonth() + 1, 1).getTime(); return S.hist.filter(function (h) { return h.at >= a && h.at < b; }); }
  function paintTop() {
    var by = {}; monthHist().forEach(function (h) { var k = binOf(h); by[k] = by[k] || { n: 0, s: 0, c: h.c || TCOL[0] }; by[k].n++; by[k].s += h.secs; });
    var ks = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n || by[b].s - by[a].s; }).slice(0, 4);
    $('#y-topw').hidden = !ks.length;
    $('#y-tops').textContent = YM.toLocaleDateString('en-GB', { month: 'long' });
    $('#y-top').innerHTML = '<div class="ui-list" style="margin:0">' + ks.map(function (k) { return '<div class="ui-row iv-ses"><span class="sd" style="background:' + by[k].c + '"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(k) + '</span><span class="ui-row-sub">' + hm(by[k].s) + ' in all</span></span><span class="ui-row-value">' + (by[k].n === 1 ? 'Once' : by[k].n + ' times') + '</span></div>'; }).join('') + '</div>';
  }
  function dayWord(k) { var t = new Date(k + 'T12:00:00').getTime(), d = Math.round((startOfDay(Date.now()) - startOfDay(t)) / DAY); return d === 0 ? 'TODAY' : d === 1 ? 'YESTERDAY' : new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase(); }
  function paintList() {
    var hs = (YD ? S.hist.filter(function (h) { return ymd(new Date(h.at)) === YD; }) : monthHist()).sort(function (a, b) { return b.at - a.at; });
    $('#y-lt').textContent = YD ? new Date(YD + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'In ' + YM.toLocaleDateString('en-GB', { month: 'long' });
    $('#y-ls').innerHTML = YD ? '<button class="iv-more" type="button" id="y-alld">Whole month</button>' : hs.length ? hs.length + (hs.length === 1 ? ' workout' : ' workouts') : '';
    var a2 = $('#y-alld'); if (a2) a2.onclick = function () { YD = null; paintCal(); paintList(); };
    if (!hs.length) { $('#y-list').innerHTML = '<p class="ui-muted" style="padding:0 var(--side);margin:0">No workouts in this month.</p>'; return; }
    var html = '', cur = '';
    hs.forEach(function (h) {
      var k = ymd(new Date(h.at));
      if (k !== cur) { if (cur) html += '</div>'; cur = k; html += '<div class="iv-day">' + dayWord(k) + '</div><div class="iv-hlist">'; }
      var bits = [new Date(h.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })];
      if (h.rounds) bits.push(h.rounds + (h.rounds === 1 ? ' round' : ' rounds')); else if (h.n) bits.push(h.n + (h.n === 1 ? ' step' : ' steps'));
      if (!h.full) bits.push('stopped early');
      if (h.note) bits.push(h.note);
      html += '<div class="ui-swipe" data-h="' + h.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row ui-row iv-ses" role="button" tabindex="0" data-open="' + h.id + '"><span class="sd" style="background:' + (h.c || TCOL[0]) + '"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(h.name || 'Timer') + '</span><span class="ui-row-sub">' + esc(bits.join(' · ')) + '</span></span><span class="ui-row-value">' + dur(h.secs) + (h.feel ? face(h.feel) : '') + '</span></div></div>';
    });
    html += '</div>';
    $('#y-list').innerHTML = html;
    $$('#y-list [data-open]').forEach(function (r) { r.onclick = function () { openSes(r.getAttribute('data-open')); }; });
    $$('#y-list [data-h]').forEach(function (w) { UI.swipeRow(w, function () { delHist(w.getAttribute('data-h')); }); });
  }
  function delHist(id) {
    var i = S.hist.findIndex(function (h) { return h.id === id; }); if (i < 0) return;
    var x = S.hist.splice(i, 1)[0]; save(); renderHist(); render();
    UI.toast('Workout deleted', { undo: function () { S.hist.splice(i, 0, x); save(); renderHist(); render(); } });
  }
  // one workout: its figures, rounds, how it felt and a note
  var SES = null;
  function openSes(id) {
    var h = S.hist.filter(function (x) { return x.id === id; })[0]; if (!h) return; SES = h;
    $('#sh-ses').style.setProperty('--pc', h.c || TCOL[0]);
    $('#s-t').textContent = h.name || 'Timer';
    $('#s-when').textContent = new Date(h.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + new Date(h.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + (h.full ? '' : ' · stopped early');
    $('#s-figs').innerHTML = '<div><b>' + mmss(h.secs) + '</b><small>time</small></div><div><b>' + mmss(h.work || h.secs) + '</b><small>working</small></div><div><b>' + (h.rounds != null ? h.rounds : h.n || 0) + '</b><small>' + (h.rounds != null ? 'rounds' : 'steps') + '</small></div>';
    $('#s-splits').innerHTML = h.splits && h.splits.length ? '<span class="iv-lab">Each round</span>' + splitRows(h.splits) : '';
    feelRow('#s-feel', h.feel || 0, function (v) { if (v) h.feel = v; else delete h.feel; save(); paintList(); });
    $('#s-note').value = h.note || '';
    var t = h.tid && tById(h.tid), can = !!t || h.kind === 'amrap' || h.kind === 'fortime' || h.kind === 'emom' || h.kind === 'quick';
    $('#s-again').hidden = !can; $('#s-again').innerHTML = icon('play') + ' Do it again';
    UI.sheet('sh-ses');
  }
  $('#s-note').oninput = function () { if (!SES) return; var v = this.value.trim(); if (v) SES.note = v; else delete SES.note; save(); };
  $('#s-note').onblur = function () { paintList(); };
  $('#s-again').onclick = function () {
    var h = SES; if (!h) return; UI.close('sh-ses');
    setTimeout(function () { var t = h.tid && tById(h.tid); if (t) start(t, { kind: 'timer', c: TCOL[t.col || 0] }); else if (h.kind === 'quick') start(quickT(), { kind: 'quick', c: TCOL[0] }); else startWod(h.kind); }, 260);
  };
  $('#s-del').onclick = function () { var h = SES; if (!h) return; UI.close('sh-ses'); delHist(h.id); };
  $('#y-goal').onclick = function () { pick({ title: 'Weekly goal', time: false, v: S.goal || 3, min: 1, max: 14, unit: ' a week', canOff: true, chips: [1, 2, 3, 4, 5, 6, 7, 10], color: '#1fa67a', done: function (v) { S.goal = v; save(); renderHist(); render(); } }); };

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#st-beep'), S.set.beep); UI.sw($('#st-voice'), S.set.voice); UI.sw($('#st-calls'), S.set.calls); UI.sw($('#st-buzz'), S.set.buzz); UI.sw($('#st-wake'), S.set.wake);
    $('#st-snds').innerHTML = S.set.beep ? SOUNDS.map(function (x) { var on = S.set.sound === x[0]; return '<button class="ui-row" type="button" data-snd="' + x[0] + '" aria-pressed="' + on + '"><span class="iv-sndic">' + icon('play') + '</span><span class="ui-row-main"><span class="ui-row-title">' + x[1] + '</span></span><span class="ui-row-value" style="color:var(--accent)">' + (on ? icon('check') : '') + '</span></button>'; }).join('') : '';
    $$('#st-snds [data-snd]').forEach(function (b) { b.onclick = function () { S.set.sound = b.getAttribute('data-snd'); save(); renderSet(); play('go', true); }; });
    if (!window.speechSynthesis) $('#st-voice-sub').textContent = 'This phone can’t speak here';
    var vs = voices(), v = S.set.vname && vs.filter(function (x) { return x.name === S.set.vname; })[0];
    $('#st-vname').textContent = v ? v.name.replace(/\\s*\\(.*\\)$/, '') : 'The phone’s own';
    $('#st-vpick').hidden = !window.speechSynthesis || !S.set.voice;
    $('#st-goal-v').textContent = S.goal ? S.goal + ' a week' : 'Off';
    $$('#st-cd [data-v]').forEach(function (b) { var on = +b.getAttribute('data-v') === S.set.cd; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { S.set.cd = +b.getAttribute('data-v'); save(); renderSet(); if (S.set.cd) play('tick', true); }; });
  }
  ['beep', 'voice', 'calls', 'buzz', 'wake'].forEach(function (k) { $('#st-' + k).onclick = function () { S.set[k] = !S.set[k]; save(); renderSet(); if (k === 'beep' && S.set.beep) play('go'); if (k === 'voice' && S.set.voice) say('Rest'); if (k === 'calls' && S.set.calls) say('Halfway', true); if (k === 'buzz' && S.set.buzz) buzz(40); }; });
  $('#st-goal').onclick = function () { pick({ title: 'Weekly goal', time: false, v: S.goal || 3, min: 1, max: 14, unit: ' a week', canOff: true, chips: [1, 2, 3, 4, 5, 6, 7, 10], color: '#1fa67a', done: function (v) { S.goal = v; save(); renderSet(); render(); } }); };
  function renderVoices() {
    var vs = voices(), rows = [{ name: '', label: 'The phone’s own', sub: 'Whatever this phone uses' }].concat(vs.map(function (v) { return { name: v.name, label: v.name.replace(/\\s*\\(.*\\)$/, ''), sub: v.lang }; }));
    $('#vo-list').innerHTML = rows.map(function (r) { var on = (S.set.vname || '') === r.name; return '<button class="ui-row" type="button" data-vn="' + esc(r.name) + '" aria-pressed="' + on + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(r.label) + '</span><span class="ui-row-sub">' + esc(r.sub) + '</span></span><span class="ui-row-value" style="color:var(--accent)">' + (on ? icon('check') : '') + '</span></button>'; }).join('');
    $$('#vo-list [data-vn]').forEach(function (b) { b.onclick = function () { S.set.vname = b.getAttribute('data-vn'); save(); renderVoices(); renderSet(); say('Plank. 30 seconds.', true); }; });
  }
  $('#st-vpick').onclick = function () { renderVoices(); UI.sheet('sh-voice'); };
  try { if (window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', function () { if (UI.top() === 'set') renderSet(); }); } catch (e) { /* fine */ }
  $('#st-copy').onclick = function () {
    var q = function (s) { return '"' + String(s || '').replace(/"/g, '""') + '"'; };
    var rows = ['Date,Time,Timer,Minutes,Minutes working,Rounds or steps,Finished,Felt,Note'].concat(S.hist.slice().sort(function (a, b) { return a.at - b.at; }).map(function (h) { var d = new Date(h.at); return ymd(d) + ',' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ',' + q(h.name) + ',' + (Math.round(h.secs / 6) / 10) + ',' + (Math.round((h.work || 0) / 6) / 10) + ',' + (h.rounds != null ? h.rounds : h.n || '') + ',' + (h.full ? 'yes' : 'no') + ',' + (h.feel ? FEEL[h.feel] : '') + ',' + q(h.note); }));
    try { navigator.clipboard.writeText(rows.join('\\n')).then(function () { UI.toast('Copied ' + S.hist.length + (S.hist.length === 1 ? ' workout' : ' workouts')); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#st-wipe').onclick = function () { var was = JSON.stringify({ t: S.timers, h: S.hist }); S.timers = []; S.hist = []; save(); render(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); S.timers = o.t; S.hist = o.h; save(); render(); } }); };

  /* ---------- moving around ---------- */
  $('#h-new').innerHTML = icon('add'); $('#h-new').onclick = function () { openEdit(null, false); };
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'hist') renderHist(); else if (to === 'clock') renderClock(); else render();
      UI.show(to); if (to === 'clock') swGo();
    };
  });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (S.cd.run) cdTick(); if (UI.top() === 'clock') { paintSw(); paintCd(); } });
  try { render(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};