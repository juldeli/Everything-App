var e=`<!doctype html>
<!-- NAME: Countdowns
IDEA: Count down to everything coming up, from holidays and birthdays to exams, each in its own colour or behind a photo, ticking to the second and shown as a number, a ring, a dot for each day or bars, with UK holidays to add in a tap and the days counted up since things that matter.
SHORT: Days until what is next
PALETTE: #f6f6f8, #ff3b6b, #ffffff, #111114, #2a9df4
MODEL: Countdown: Event Countdown, Countdown, Countdown Star, Days, TimeCount, Countdown Buddy, Pretty Progress -->
<html lang="en" data-seed="#ff3b6b" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-pin="bg:#f9f9fb" data-kit="1" data-next="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f9f9fb">
<title>Countdowns</title>
<script type="application/json" id="ui-features">
[
{
"id": "cal",
"label": "Calendar",
"say": "Every countdown on a month",
"icon": "calendar",
"hide": "[aria-label=Calendar], #h-cal"
},
{
"id": "tags",
"label": "Groups",
"say": "Sort countdowns into groups like Trips or Birthdays",
"icon": "tag",
"hide": "#e-tagw, #s-tagsw"
},
{
"id": "photo",
"label": "Photos",
"say": "Your own photo, or one found for it, behind each countdown",
"icon": "image",
"hide": "#e-phw"
},
{
"id": "style",
"label": "Rings and dots",
"say": "Show the wait as a ring, a dot for each day, or bars",
"icon": "chart",
"hide": "#e-styw, #o-dotsw"
},
{
"id": "up",
"label": "Count up",
"say": "The days since something, with milestones to reach",
"icon": "trend",
"hide": "#e-upw"
},
{
"id": "hols",
"label": "Holidays",
"say": "UK holidays and special days to add in a tap",
"icon": "star",
"hide": "[data-hols], #s-holw"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
.cd-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.cd-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.cd-top h1 { margin: 0; }
.cd-rbs { display: flex; gap: 10px; }
.cd-rb { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: 0 0 0 .5px var(--line); }
.cd-rb:active { transform: scale(.9); transition-duration: 60ms; }
.cd-rb svg.ui-i { width: 21px; height: 21px; }
.cd-tags { display: flex; gap: 8px; overflow-x: auto; padding: 14px var(--side) 2px; scrollbar-width: none; }
.cd-tags::-webkit-scrollbar { display: none; }
.cd-tags button { flex: none; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--surface); color: var(--ink); font: 600 14px/1 var(--ui-font); box-shadow: 0 0 0 .5px var(--line); }
.cd-tags button.on { background: var(--ink); color: var(--bg); box-shadow: none; }

/* one countdown: a full-width bar in its own colour, the number large on the right */
.cd-list { display: grid; gap: 8px; padding: 14px var(--side) 0; }
.cd-sw { border-radius: 18px; overflow: hidden; }
.cd-row { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 12px 0 12px 12px; border-radius: 18px; background: var(--c); color: var(--k, #fff); position: relative; overflow: hidden; min-height: 70px; }
.cd-row::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(255, 255, 255, .1), rgba(255, 255, 255, 0) 55%); pointer-events: none; }
.cd-row:active { filter: brightness(.94); }
.cd-row .ic { width: 44px; height: 44px; border-radius: 13px; flex: none; display: grid; place-items: center; background: rgba(255, 255, 255, .22); }
.cd-row .ic svg.ui-i { width: 26px; height: 26px; color: var(--k, #fff); stroke-width: 1.9; }
.cd-row .m { flex: 1; min-width: 0; }
.cd-row .m b { display: block; font: 700 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cd-row .m small { display: block; font: 500 13px/17px var(--ui-font); color: color-mix(in srgb, var(--k, #fff) 86%, transparent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.cd-row .n { flex: none; align-self: stretch; display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 76px; padding: 0 12px; background: rgba(0, 0, 0, .1); margin: -12px 0; }
.cd-row .n b { font: 800 28px/30px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.cd-row .n small { font: 600 11px/14px var(--ui-font); color: color-mix(in srgb, var(--k, #fff) 86%, transparent); white-space: nowrap; }
.cd-row.past { filter: saturate(.55); }
.cd-row .now { font: 800 18px/22px var(--ui-display); }

/* the bar at the bottom, as the leaders have it: search, coming or gone, add */
.cd-dock { position: absolute; left: var(--side); right: var(--side); bottom: calc(var(--safe-bottom) + 16px); z-index: 6; display: flex; align-items: center; gap: 10px; }
.cd-dock .rd { width: 52px; height: 52px; border-radius: 50%; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--surface) 82%, transparent); color: var(--ink); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--line), 0 10px 24px -12px rgba(0, 0, 0, .35); }
.cd-dock .rd.add { background: var(--ink); color: var(--bg); }
.cd-dock .rd svg.ui-i { width: 24px; height: 24px; }
.cd-dock .seg { flex: 1; height: 52px; border-radius: 26px; display: flex; padding: 4px; background: color-mix(in srgb, var(--surface) 82%, transparent); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 0 0 .5px var(--line), 0 10px 24px -12px rgba(0, 0, 0, .35); }
.cd-dock .seg button { flex: 1; border-radius: 22px; font: 600 15px/1 var(--ui-font); color: var(--ink2); }
.cd-dock .seg button.on { background: var(--bg); color: var(--ink); box-shadow: 0 1px 4px rgba(0, 0, 0, .12); }
.cd-dock .seg small { font: 500 13px/1 var(--ui-font); color: var(--ink3); margin-left: 4px; }
.cd-search { padding: calc(var(--safe-top) + 10px) var(--side) 0; display: flex; align-items: center; gap: 10px; }
.cd-search[hidden] { display: none; }
.cd-search .ui-input { flex: 1; min-width: 0; }
.cd-cancel { flex: none; font: 400 17px/22px var(--ui-font); color: var(--accent); padding: 8px 2px; }
.cd-empty { text-align: center; padding: 34px var(--side) 0; color: var(--ink2); font: 400 16px/22px var(--ui-font); }
.cd-empty svg { width: 170px; height: 130px; display: block; margin: 0 auto 8px; }
.cd-empty .ui-btn { margin-top: 16px; }
@media (min-height: 701px) and (max-height: 740px) { .cd-empty { padding-top: 14px; } .cd-empty svg { height: 108px; } }
.cd-empty .ui-btn svg.ui-i { width: 20px; height: 20px; }
#one .cd-in { width: 100%; }

/* one countdown, opened: its colour fills the screen */
#one { background: var(--c, var(--accent)); color: #fff; }
#one .ui-scroll { display: flex; flex-direction: column; }
.cd-otop { display: flex; justify-content: space-between; align-items: center; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.cd-otop button { height: 40px; min-width: 40px; padding: 0 14px; border-radius: 20px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; background: rgba(255, 255, 255, .2); color: #fff; font: 600 15px/1 var(--ui-font); }
.cd-otop button svg.ui-i { width: 20px; height: 20px; }
.cd-hero { text-align: center; padding: 34px var(--side) 0; }
.cd-hero .big-ic { width: 104px; height: 104px; margin: 0 auto; border-radius: 30px; display: grid; place-items: center; background: rgba(255, 255, 255, .2); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .3); }
.cd-hero .big-ic svg.ui-i { width: 58px; height: 58px; stroke-width: 1.6; color: #fff; }
.cd-hero h2 { margin: 18px 0 0; font: 800 32px/37px var(--ui-display); letter-spacing: -.02em; }
.cd-hero p { margin: 6px 0 0; font: 500 16px/21px var(--ui-font); color: rgba(255, 255, 255, .85); }
.cd-tick { display: flex; justify-content: center; gap: 8px; margin: 26px var(--side) 0; }
.cd-tick div { flex: 1; max-width: 86px; padding: 14px 0 10px; border-radius: 18px; background: rgba(0, 0, 0, .14); text-align: center; }
.cd-tick b { display: block; font: 800 34px/38px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.cd-tick small { display: block; font: 600 12px/15px var(--ui-font); color: rgba(255, 255, 255, .8); margin-top: 2px; }
#one.tight .cd-hero { padding-top: 16px; }
#one.tight .cd-hero .big-ic { width: 76px; height: 76px; border-radius: 23px; }
#one.tight .cd-hero .big-ic svg.ui-i { width: 42px; height: 42px; }
#one.tight .cd-hero h2 { margin-top: 12px; }
#one.tight .cd-tick, #one.tight .cd-wait { margin-top: 18px; }
.cd-wait { margin: 26px var(--side) 0; padding: 16px; border-radius: 20px; background: rgba(255, 255, 255, .16); }
.cd-wait .bar { height: 10px; border-radius: 5px; background: rgba(0, 0, 0, .16); overflow: hidden; margin-top: 10px; }
.cd-wait .bar i { display: block; height: 100%; border-radius: 5px; background: #fff; }
.cd-wait b { font: 700 16px/21px var(--ui-font); }
.cd-wait small { display: block; font: 500 14px/19px var(--ui-font); color: rgba(255, 255, 255, .85); margin-top: 8px; }
.cd-note { margin: 12px var(--side) 0; padding: 16px; border-radius: 20px; background: rgba(255, 255, 255, .16); font: 400 16px/22px var(--ui-font); white-space: pre-wrap; }
.cd-party { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.cd-party i { position: absolute; top: -12px; width: 8px; height: 12px; border-radius: 2px; animation: cd-fall 2.6s cubic-bezier(.3, .6, .5, 1) forwards; }
@keyframes cd-fall { to { transform: translateY(105vh) rotate(540deg); opacity: .8; } }
@media (prefers-reduced-motion: reduce) { .cd-party { display: none; } }

/* the month */
.cd-cal { margin: 14px var(--side) 0; border-radius: 22px; background: var(--surface); padding: 12px; box-shadow: 0 0 0 .5px var(--line); }
.cd-mhead { display: flex; align-items: center; justify-content: space-between; padding: 0 2px 8px; font: 700 17px/22px var(--ui-font); }
.cd-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; }
.cd-grid .wd { font: 600 12px/18px var(--ui-font); color: var(--ink3); padding-bottom: 4px; }
.cd-grid button { height: 46px; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font: 500 16px/1 var(--ui-font); color: var(--ink); }
.cd-grid button.out { visibility: hidden; }
.cd-grid button.today span:first-child { color: var(--accent); font-weight: 800; }
.cd-grid button.sel { background: var(--ink); color: var(--bg); }
.cd-grid button.sel.today span:first-child { color: var(--bg); }
.cd-grid .dots { display: flex; gap: 2px; height: 5px; }
.cd-grid .dots i { width: 5px; height: 5px; border-radius: 50%; background: var(--c); }

/* adding one */
.cd-lab { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin: 18px 0 8px; }
.cd-pre { display: grid; grid-template-columns: 1fr; margin-top: 2px; }
.cd-preview { margin-top: 4px; }
.cd-cols { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; }
.cd-cols button { aspect-ratio: 1; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 3px var(--bg); outline: 2px solid transparent; }
.cd-cols button.on { outline-color: var(--c); }
.cd-icons { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.cd-icons button { aspect-ratio: 1; border-radius: 14px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.cd-icons button svg.ui-i { width: 24px; height: 24px; }
.cd-icons button.on { background: var(--c, var(--accent)); color: #fff; }
.cd-two { display: flex; gap: 10px; }
.cd-two > * { flex: 1; min-width: 0; }
.cd-more { padding: 22px var(--side) 0; }
.cd-more .ui-title3 { margin: 0 0 10px; }
.cd-qgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.cd-qtile { display: flex; align-items: center; gap: 8px; min-height: 58px; padding: 0 12px; border-radius: 16px; background: color-mix(in srgb, var(--qc) 12%, var(--surface)); color: var(--ink); font: 600 16px/20px var(--ui-font); text-align: left; transition: transform var(--t-tick) var(--ease); }
.cd-qtile .l { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cd-qtile:active { transform: scale(.97); }
.cd-qtile .ic { width: 30px; height: 30px; border-radius: 10px; display: grid; place-items: center; background: var(--qc); color: #fff; flex: none; }
.cd-qtile .ic svg.ui-i { width: 19px; height: 19px; }
.cd-quick { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }

/* the next one up, ticking, as the leaders' widget has it */
.cd-next { position: relative; display: flex; flex-direction: column; justify-content: flex-end; width: calc(100% - 2 * var(--side)); min-height: 176px; margin: 14px var(--side) 0; padding: 18px; border-radius: 26px; background: var(--c); color: var(--k, #fff); overflow: hidden; text-align: left; }
.cd-next::after { content: ""; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255, 255, 255, .18), rgba(255, 255, 255, 0) 50%); pointer-events: none; }
.cd-next > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cd-next.ph::before { content: ""; position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(0, 0, 0, .05) 20%, rgba(0, 0, 0, .62)); }
.cd-next .art { position: absolute; right: -18px; top: -18px; opacity: .2; }
.cd-next .art svg.ui-i { width: 136px; height: 136px; stroke-width: 1.2; color: var(--k, #fff); }
.cd-next .k, .cd-next h2, .cd-next p, .cd-next .dig { position: relative; z-index: 2; }
.cd-next .k { display: inline-flex; align-items: center; gap: 5px; font: 600 13px/17px var(--ui-font); opacity: .9; }
.cd-next .k svg.ui-i { width: 14px; height: 14px; }
.cd-next h2 { margin: 2px 0 0; font: 800 26px/31px var(--ui-display); letter-spacing: -.02em; overflow-wrap: anywhere; }
.cd-next p { margin: 2px 0 0; font: 500 14px/19px var(--ui-font); opacity: .92; }
.cd-next .dig { display: flex; gap: 8px; margin-top: 14px; }
.cd-next .dig div { flex: 1; padding: 8px 0 6px; border-radius: 14px; background: rgba(0, 0, 0, .2); text-align: center; }
.cd-next.ph .dig div { background: rgba(0, 0, 0, .3); -webkit-backdrop-filter: blur(14px) saturate(1.2); backdrop-filter: blur(14px) saturate(1.2); }
#home .ui-scroll { padding-bottom: calc(92px + var(--safe-bottom)); }
.cd-next .dig b { display: block; font: 800 26px/30px var(--ui-display); font-variant-numeric: tabular-nums; }
.cd-next .dig small { display: block; font: 600 11px/14px var(--ui-font); opacity: .85; }
.cd-next:active { filter: brightness(.95); }
.cd-sec { display: flex; align-items: baseline; justify-content: space-between; padding: 22px var(--side) 0; font: 700 20px/25px var(--ui-font); }
.cd-sec span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.cd-tags .sep { flex: none; width: 1px; height: 22px; align-self: center; background: var(--line); }

/* a row with a photo behind it */
.cd-row.ph { background: #2a2a2e; }
.cd-row.ph > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.cd-row.ph::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0, 0, 0, .66), rgba(0, 0, 0, .28)); }
.cd-row > .ic, .cd-row > .m, .cd-row > .n { position: relative; z-index: 1; }
.cd-row .pin { display: inline-block; width: 13px; height: 13px; margin-right: 4px; vertical-align: -1px; }

/* the wait drawn on a row: a ring, dots or bars */
.cd-row .n.vis { min-width: 96px; gap: 3px; }
.cd-mring { position: relative; width: 50px; height: 50px; }
.cd-mring svg { width: 50px; height: 50px; transform: rotate(-90deg); display: block; }
.cd-mring b { position: absolute; inset: 0; display: grid; place-items: center; font: 800 17px/1 var(--ui-display) !important; }
.cd-mdots { display: grid; grid-template-columns: repeat(10, 5px); gap: 3px; }
.cd-mdots i { width: 5px; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, .32); }
.cd-mdots i.on { background: #fff; }
.cd-mbars { display: flex; align-items: stretch; gap: 3px; height: 26px; }
.cd-mbars i { width: 4px; border-radius: 2px; background: rgba(255, 255, 255, .32); }
.cd-mbars i.on { background: #fff; }
.cd-row .n.vis b.sm { font: 800 17px/20px var(--ui-display); }

/* opened, behind a photo */
.cd-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; }
.cd-bg img { width: 100%; height: 100%; object-fit: cover; }
.cd-bg::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, .38), rgba(0, 0, 0, .58)); }
#one .ui-scroll { position: relative; z-index: 1; }
.cd-otop .r { display: flex; gap: 8px; }
.cd-otop .r button.on { background: #fff; color: var(--c); }
.cd-since { margin: 14px var(--side) 0; text-align: center; font: 600 16px/22px var(--ui-font); color: rgba(255, 255, 255, .9); }

/* the wait as dots, one for each day (Pretty Progress) */
.cd-dotsw { margin: 12px var(--side) 0; padding: 16px; border-radius: 20px; background: rgba(255, 255, 255, .16); }
.cd-dotsw b { font: 700 16px/21px var(--ui-font); }
.cd-dotsw small { display: block; font: 500 14px/19px var(--ui-font); color: rgba(255, 255, 255, .85); margin-top: 8px; }
.cd-dots { display: grid; grid-template-columns: repeat(14, minmax(0, 1fr)); gap: 6px; margin-top: 12px; }
.cd-dots i { aspect-ratio: 1; border-radius: 50%; background: rgba(255, 255, 255, .26); }
.cd-dots i.on { background: #fff; }
.cd-dots i.now { background: transparent; box-shadow: inset 0 0 0 2px #fff; }
/* words and marks on the countdown's own colour take its ink: white, or dark on a colour too pale for white */
#one { color: var(--k, #fff); }
#one .cd-otop button, #one .cd-hero .big-ic svg.ui-i { color: var(--k, #fff); }
#one .cd-hero p, #one .cd-tick small, #one .cd-wait small, #one .cd-dotsw small { color: color-mix(in srgb, var(--k, #fff) 86%, transparent); }
#one .cd-since { color: color-mix(in srgb, var(--k, #fff) 92%, transparent); }
#one .cd-wait .bar i, #one .cd-dots i.on, #one .cd-otop .r button.on { background: var(--k, #fff); }
#one .cd-otop .r button.on { color: var(--c); }
#one .cd-dots i { background: color-mix(in srgb, var(--k, #fff) 26%, transparent); }
#one .cd-dots i.now { background: transparent; box-shadow: inset 0 0 0 2px var(--k, #fff); }
.cd-row .cd-mdots i, .cd-row .cd-mbars i { background: color-mix(in srgb, var(--k, #fff) 32%, transparent); }
.cd-row .cd-mdots i.on, .cd-row .cd-mbars i.on { background: var(--k, #fff); }

/* milestones when counting up */
.cd-miles { margin: 12px var(--side) 0; padding: 4px 16px; border-radius: 20px; background: rgba(255, 255, 255, .16); }
.cd-mile { display: flex; align-items: center; gap: 12px; padding: 11px 0; }
.cd-mile + .cd-mile { box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .28); }
.cd-mile .ck { width: 28px; height: 28px; border-radius: 50%; flex: none; display: grid; place-items: center; background: rgba(255, 255, 255, .22); color: transparent; }
.cd-mile .ck.on { background: #fff; color: var(--c); }
.cd-mile .ck svg.ui-i { width: 16px; height: 16px; }
.cd-mile .m { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); }
.cd-mile .m small { display: block; font: 500 13px/17px var(--ui-font); color: rgba(255, 255, 255, .85); }
#one .cd-mile .m small { color: color-mix(in srgb, var(--k, #fff) 86%, transparent); }
#one .cd-mile + .cd-mile { box-shadow: inset 0 .5px 0 color-mix(in srgb, var(--k, #fff) 28%, transparent); }
#one .cd-mile .ck { background: color-mix(in srgb, var(--k, #fff) 22%, transparent); }
#one .cd-mile .ck.on { background: var(--k, #fff); }

/* holidays and special days */
.cd-hol { display: flex; align-items: center; gap: 12px; padding: 10px 0; }
.cd-hol + .cd-hol { box-shadow: inset 0 .5px 0 var(--line); }
.cd-hol .ic { width: 40px; height: 40px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--c); color: #fff; }
.cd-hol .ic svg.ui-i { width: 22px; height: 22px; }
.cd-hol .m { flex: 1; min-width: 0; }
.cd-hol .m b { display: block; font: 600 16px/21px var(--ui-font); }
.cd-hol .m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.cd-hol button { flex: none; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--accent); color: var(--accent-ink); font: 700 14px/1 var(--ui-font); }
.cd-hol button[disabled] { background: var(--fill); color: var(--ink3); }

/* adding one: a photo, and how the wait is shown */
.cd-phed { display: flex; align-items: center; gap: 12px; }
.cd-phed img { width: 76px; height: 76px; border-radius: 16px; object-fit: cover; flex: none; }
.cd-phed .btns { display: flex; flex-wrap: wrap; gap: 8px; }
.cd-phed small { display: block; width: 100%; font: 400 13px/17px var(--ui-font); color: var(--ink3); }
.cd-find { display: flex; gap: 8px; margin-top: 10px; }
.cd-find .ui-input { flex: 1; min-width: 0; }
.cd-sty { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.cd-sty button { display: grid; justify-items: center; gap: 6px; padding: 10px 4px 8px; border-radius: 14px; background: var(--fill); color: var(--ink); font: 600 13px/16px var(--ui-font); }
.cd-sty button.on { background: var(--c, var(--accent)); color: #fff; }
.cd-sty button svg { width: 32px; height: 32px; }

/* the first screen after a published one (kit/next) */
.cd-qtile .ic.p3 { background: none; }
.cd-qtile .ic.p3 img { width: 30px; height: 30px; object-fit: contain; }
.cd-empty .ui-btn svg.ui-i { width: 20px; height: 20px; margin: 0; }
.nx-none { display: block; width: 88px; height: 88px; margin: 0 auto 14px; }
.cd-top { padding: calc(var(--safe-top) + 12px) 10px 0 16px; }
.cd-top .ui-largetitle { font: 700 33px/40px var(--ui-font); letter-spacing: -.02em; }
.nx-gear { width: 44px; height: 44px; display: grid; place-items: center; color: var(--ink); flex: none; }
.nx-gear svg.ui-i { width: 26px; height: 26px; }
.nx-list { padding: 14px 16px 0; gap: 6px; }
.nx-list .cd-sw { border-radius: 14px; box-shadow: 0 1px 2px rgba(22, 22, 34, .05), 0 6px 18px -8px rgba(22, 22, 34, .14); }
.nx-row { display: flex; align-items: center; width: 100%; min-height: 62px; text-align: left; background: var(--surface); color: var(--ink); border-radius: 14px; overflow: hidden; }
.nx-row .d { flex: none; width: 74px; margin-right: 14px; align-self: stretch; display: flex; flex-direction: column; justify-content: center; text-align: center; background: var(--c); color: var(--k, #fff); }
.nx-row .d b { font: 700 22px/26px var(--ui-font); font-variant-numeric: tabular-nums; }
.nx-row .d b.long { font-size: 18px; }
.nx-row .d small { font: 500 12px/16px var(--ui-font); }
.nx-row .m { flex: 1; min-width: 0; }
.nx-row .m b { display: block; font: 600 18px/23px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-row .m small { display: block; font: 400 14px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-row img { flex: none; width: 42px; height: 42px; margin: 0 14px 0 10px; object-fit: contain; }
.nx-row img.ph { border-radius: 10px; object-fit: cover; }
.nx-row.past { opacity: .72; }
.nx-fab { position: absolute; z-index: 6; right: 20px; bottom: calc(var(--safe-bottom) + 20px); width: 54px; height: 54px; border-radius: 50%; display: grid; place-items: center; background: var(--ink); color: var(--bg); box-shadow: 0 2px 5px rgba(22, 22, 34, .12), 0 12px 24px -8px rgba(22, 22, 34, .4); }
.nx-fab svg.ui-i { width: 26px; height: 26px; }
.nx-back { display: block; margin: 14px 16px 0; min-height: 44px; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.cd-sec { padding: 26px 16px 0; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- every countdown -->
  <section class="ui-screen" id="home">
    <div class="ui-scroll">
      <div class="cd-in">
        <div class="cd-top"><h1 class="ui-largetitle">Days to go</h1><button class="nx-gear" type="button" id="h-set" aria-label="Settings"></button></div>
        <div class="cd-search" id="srch-w" hidden><input enterkeyhint="search" class="ui-input" id="srch" type="search" placeholder="Search your countdowns" autocomplete="off"><button class="cd-cancel" type="button" id="srch-x">Cancel</button></div>
        <div class="cd-tags" id="tags"></div>
        <div id="next"></div>
        <div class="cd-list nx-list" id="list"></div>
        <div id="ups"></div>
      </div>
    </div>
    <button class="nx-fab" type="button" id="d-add" aria-label="Add a countdown"></button>
  </section>

  <!-- one countdown -->
  <section class="ui-screen" id="one" hidden>
    <div class="cd-bg" id="o-bg" hidden></div>
    <div class="ui-scroll" style="position:relative">
      <div class="cd-party" id="party"></div>
      <div class="cd-in">
        <div class="cd-otop"><button type="button" id="o-back" aria-label="Back"></button><div class="r"><button type="button" id="o-share" aria-label="Copy it to send"></button><button type="button" id="o-pin" aria-label="Pin it to the top"></button><button type="button" id="o-edit">Edit</button></div></div>
        <div class="cd-hero"><div class="big-ic" id="o-ic"></div><h2 id="o-t"></h2><p id="o-d"></p></div>
        <div class="cd-tick" id="o-tick"></div>
        <div class="cd-since" id="o-since" hidden></div>
        <div class="cd-wait" id="o-wait"></div>
        <div class="cd-dotsw" id="o-dotsw" hidden></div>
        <div class="cd-miles" id="o-miles" hidden></div>
        <div class="cd-note" id="o-note" hidden></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- the month -->
  <section class="ui-screen" id="cal" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Calendar</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="c-today">Today</button></div></header>
    <div class="ui-scroll">
      <div class="cd-in">
        <div class="cd-top" style="padding-top:4px"><h1 class="ui-largetitle">Calendar</h1></div>
        <div class="cd-cal"><div class="cd-mhead"><button class="ui-iconbtn" type="button" id="c-prev" aria-label="Month before"></button><span id="c-lab"></span><button class="ui-iconbtn" type="button" id="c-next" aria-label="Month after"></button></div><div class="cd-grid" id="c-grid"></div></div>
        <div class="cd-list" id="c-list"></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- settings -->
  <section class="ui-screen" id="set" data-sub="Kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="cd-in">
        <div class="cd-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <button class="ui-row" type="button" id="h-cal"><span class="ui-row-main"><span class="ui-row-title">The month</span></span></button>
          <button class="ui-row" type="button" id="d-find"><span class="ui-row-main"><span class="ui-row-title">Search</span></span></button>
          <button class="ui-row" type="button" id="d-past"><span class="ui-row-main"><span class="ui-row-title">Days gone by</span></span><span class="ui-row-value" id="n-past"></span></button>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Show</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Hours and minutes when close</span><span class="ui-row-sub">Under a day to go, count in hours, then minutes</span></span><button class="ui-switch" type="button" role="switch" id="s-hrs" aria-label="Hours and minutes when close"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Order</span></span><div class="ui-seg" id="s-sort" style="width:216px"><button type="button" data-v="soon">Soonest</button><button type="button" data-v="new">Newest</button><button type="button" data-v="az">A to Z</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Week starts on</span></span><div class="ui-seg" id="s-wk" style="width:160px"><button type="button" data-v="1">Monday</button><button type="button" data-v="0">Sunday</button></div></div>
        </div></div>
        <div class="ui-section" id="s-holw" style="margin-top:28px"><div class="ui-list"><button class="ui-row" type="button" data-hols><span class="ui-row-icon" data-ti="star" style="--tile:#ff9500"></span><span class="ui-row-main"><span class="ui-row-title">Add holidays and special days</span><span class="ui-row-sub">Christmas, Easter, bank holidays and more</span></span></button></div></div>
        <div class="ui-section" id="s-tagsw" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Groups</h3></div><div class="ui-list" id="s-tags"></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every countdown</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every countdown and group. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>
</div>

<!-- a countdown, new or changed -->
<div class="ui-sheet full" id="sh-ed" hidden role="dialog" aria-label="Countdown">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-t">New countdown</h2><button class="ui-navbtn strong" type="button" id="e-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="cd-preview" id="e-prev"></div>
    <span class="cd-lab">What are you counting down to?</span>
    <input enterkeyhint="done" class="ui-input" id="e-name" type="text" maxlength="40" placeholder="Holiday, a birthday, an exam…" autocomplete="off">
    <div class="cd-quick" id="e-quick"></div>
    <div id="e-upw"><div class="ui-list" style="margin:16px 0 0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Count up instead</span><span class="ui-row-sub">The days since it happened, with milestones</span></span><button class="ui-switch" type="button" role="switch" id="e-up" aria-label="Count up instead"></button></div></div></div>
    <span class="cd-lab" id="e-whenlab">When</span>
    <div class="cd-two"><input class="ui-input" id="e-date" type="date"><input class="ui-input" id="e-time" type="time"></div>
    <div id="e-repw"><span class="cd-lab">Comes round again</span>
    <div class="ui-seg" id="e-rep"><button type="button" data-v="">Never</button><button type="button" data-v="y">Every year</button><button type="button" data-v="m">Month</button><button type="button" data-v="w">Week</button></div></div>
    <div id="e-born-w" hidden><span class="cd-lab">Born in (to show their age)</span><input enterkeyhint="done" class="ui-input" id="e-born" type="number" inputmode="numeric" min="1900" max="2100" placeholder="Optional, like 1990"></div>
    <div id="e-tagw"><span class="cd-lab">Group</span>
    <div class="ui-chips" id="e-tag"></div></div>
    <span class="cd-lab">Colour</span>
    <div class="cd-cols" id="e-col"></div>
    <div id="e-phw"><span class="cd-lab">Photo</span><div class="cd-phed" id="e-ph"></div><div class="cd-find" id="e-findw" hidden><input enterkeyhint="search" class="ui-input" id="e-findq" type="search" placeholder="Lisbon, a beach, a birthday cake…" aria-label="Words to find a picture"><button class="ui-btn gray" type="button" id="e-findgo">Find</button></div></div>
    <div id="e-styw"><span class="cd-lab">Show the wait as</span><div class="cd-sty" id="e-sty"></div></div>
    <span class="cd-lab">Picture</span>
    <div class="cd-icons" id="e-ic"></div>
    <span class="cd-lab">A note</span>
    <textarea class="ui-input" id="e-note" rows="3" maxlength="300" placeholder="Optional: where, what to pack, what to bring"></textarea>
    <div id="e-del-w" hidden><button class="ui-btn gray block" type="button" id="e-del" style="margin-top:18px;color:var(--bad)">Delete this countdown</button></div>
    <div style="height:20px"></div>
  </div></div>
</div>

<!-- a group -->
<div class="ui-sheet" id="sh-tag" hidden role="dialog" aria-label="Group">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-cancel">Cancel</button><h2 id="t-t">Group</h2><button class="ui-navbtn strong" type="button" id="t-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input enterkeyhint="done" class="ui-input" id="t-name" type="text" maxlength="20" placeholder="Like Family, or Uni" autocomplete="off" style="margin-top:6px">
    <div id="t-del-w" hidden><button class="ui-btn gray block" type="button" id="t-del" style="margin-top:16px;color:var(--bad)">Delete this group</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- holidays and special days -->
<div class="ui-sheet full" id="sh-hol" hidden role="dialog" aria-label="Holidays and special days">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="h-done">Done</button><h2>Holidays</h2><span style="width:56px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="cd-hint" style="margin:0;font:400 15px/21px var(--ui-font);color:var(--ink2)">Each comes round every year on its own day, even the ones that move, like Easter. Bank holidays are for England and Wales.</p>
    <div id="h-list" style="margin-top:8px"></div>
    <div style="height:24px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'countdown:v1', MIN = 6e4, HR = 36e5, DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var COLS = ['#ff3b6b', '#ff7a1a', '#f5b301', '#34c759', '#12b5a5', '#2a9df4', '#3d5afe', '#8e44ec', '#e040a0', '#a2845e', '#5f6b7a', '#111114'];
  // Words on a bar read at 3 to 1 or better: a light colour is deepened a little for the bar, and one that would have to
  // turn muddy to carry white (yellow) carries dark words instead.
  function lum(h) { var v = parseInt(String(h).slice(1, 7), 16); return [v >> 16, (v >> 8) & 255, v & 255].map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }).reduce(function (a, c, i) { return a + c * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function onWhite(h) { return 1.05 / (lum(h) + 0.05); }
  function darker(h, k) { var v = parseInt(String(h).slice(1, 7), 16); return '#' + [v >> 16, (v >> 8) & 255, v & 255].map(function (c) { return ('0' + Math.round(c * (1 - k)).toString(16)).slice(-2); }).join(''); }
  var DEEP = {};
  function deep(h) { if (!/^#[0-9a-f]{6}$/i.test(h || '')) return h; if (DEEP[h]) return DEEP[h]; var k = 0, c = h; while (onWhite(c) < 3.2 && k < 0.2) { k += 0.03; c = darker(h, k); } return (DEEP[h] = onWhite(c) >= 3.2 ? c : h); }
  function inkOn(h) { return /^#[0-9a-f]{6}$/i.test(h || '') && onWhite(deep(h)) < 3.2 ? '#1d1d1f' : '#fff'; }
  var ICONS = ['calendar', 'gift', 'heart', 'luggage', 'star', 'book', 'pen', 'trophy', 'music', 'people', 'briefcase', 'tree', 'fir', 'snow', 'sun', 'moon', 'cup', 'glass', 'car', 'home', 'walk', 'dumbbell', 'game', 'tv', 'camera', 'cart', 'shirt', 'umbrella', 'bolt', 'flame', 'leaf', 'medal', 'bed', 'phone', 'target', 'clock'];
  var TAGS0 = [['bday', 'Birthdays'], ['trip', 'Trips'], ['exam', 'Exams'], ['life', 'Life'], ['work', 'Work']];
  var QUICK = [['Holiday', 'luggage', '#2a9df4', 'trip', ''], ['Birthday', 'gift', '#ff3b6b', 'bday', 'y'], ['Exam', 'pen', '#8e44ec', 'exam', ''], ['Christmas', 'fir', '#34c759', 'life', 'y'], ['Anniversary', 'heart', '#e040a0', 'life', 'y'], ['Gig', 'music', '#ff7a1a', 'life', '']];

  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return new Date(y, Math.floor(n / 31) - 1, n % 31 + 1); }
  // the nth weekday of a month (n = -1 is the last one)
  function nthDow(y, mo, dow, n) { if (n > 0) { var d = new Date(y, mo, 1); d.setDate(1 + (dow - d.getDay() + 7) % 7 + (n - 1) * 7); return d; } var e = new Date(y, mo + 1, 0); e.setDate(e.getDate() - (e.getDay() - dow + 7) % 7); return e; }
  var fromEaster = function (n) { return function (y) { var d = easter(y); d.setDate(d.getDate() + n); return d; }; };
  var fixed = function (mo, day) { return function (y) { return new Date(y, mo, day); }; };
  var HOLS = [
    ['ny', 'New Year’s Day', 'star', '#f5b301', fixed(0, 1), 'Bank holiday'], ['burns', 'Burns Night', 'glass', '#3d5afe', fixed(0, 25)], ['val', 'Valentine’s Day', 'heart', '#e040a0', fixed(1, 14)],
    ['pancake', 'Pancake Day', 'cup', '#f5b301', fromEaster(-47)], ['david', 'St David’s Day', 'leaf', '#34c759', fixed(2, 1)], ['mum', 'Mother’s Day', 'gift', '#ff3b6b', fromEaster(-21), 'Mothering Sunday'],
    ['patrick', 'St Patrick’s Day', 'leaf', '#34c759', fixed(2, 17)], ['clockf', 'Clocks go forward', 'clock', '#5f6b7a', function (y) { return nthDow(y, 2, 0, -1); }, 'An hour less sleep'],
    ['fools', 'April Fools’ Day', 'star', '#ff7a1a', fixed(3, 1)], ['goodfri', 'Good Friday', 'calendar', '#a2845e', fromEaster(-2), 'Bank holiday'], ['easter', 'Easter Sunday', 'sun', '#f5b301', fromEaster(0)],
    ['eastermon', 'Easter Monday', 'calendar', '#12b5a5', fromEaster(1), 'Bank holiday'], ['george', 'St George’s Day', 'star', '#ff3b6b', fixed(3, 23)],
    ['mayday', 'Early May bank holiday', 'sun', '#ff7a1a', function (y) { return nthDow(y, 4, 1, 1); }, 'Bank holiday'], ['spring', 'Spring bank holiday', 'sun', '#12b5a5', function (y) { return nthDow(y, 4, 1, -1); }, 'Bank holiday'],
    ['dad', 'Father’s Day', 'gift', '#2a9df4', function (y) { return nthDow(y, 5, 0, 3); }], ['midsummer', 'Midsummer', 'sun', '#f5b301', fixed(5, 21), 'The longest day'],
    ['summerbh', 'Summer bank holiday', 'sun', '#ff7a1a', function (y) { return nthDow(y, 7, 1, -1); }, 'Bank holiday'], ['halloween', 'Halloween', 'moon', '#ff7a1a', fixed(9, 31)],
    ['clockb', 'Clocks go back', 'clock', '#5f6b7a', function (y) { return nthDow(y, 9, 0, -1); }, 'An hour more sleep'], ['bonfire', 'Bonfire Night', 'flame', '#ff3b6b', fixed(10, 5)],
    ['remember', 'Remembrance Sunday', 'leaf', '#c2255c', function (y) { return nthDow(y, 10, 0, 2); }], ['blackfri', 'Black Friday', 'cart', '#111114', function (y) { var d = nthDow(y, 10, 4, 4); d.setDate(d.getDate() + 1); return d; }],
    ['andrew', 'St Andrew’s Day', 'star', '#2a9df4', fixed(10, 30)], ['xmaseve', 'Christmas Eve', 'snow', '#2a9df4', fixed(11, 24)], ['xmas', 'Christmas Day', 'fir', '#34c759', fixed(11, 25), 'Bank holiday'],
    ['boxing', 'Boxing Day', 'gift', '#e040a0', fixed(11, 26), 'Bank holiday'], ['nye', 'New Year’s Eve', 'glass', '#8e44ec', fixed(11, 31)]
  ];
  var holOf = function (id) { return HOLS.filter(function (h) { return h[0] === id; })[0]; };
  function holNext(h, from) { var now = new Date(from || Date.now()); now.setHours(0, 0, 0, 0); var y = now.getFullYear(), d = h[4](y); if (d < now) d = h[4](y + 1); return d.getTime(); }
  // milestones when counting up: days, months and years since
  var MILES = [['d', 7, 'A week'], ['m', 1, 'A month'], ['d', 50, '50 days'], ['d', 100, '100 days'], ['m', 6, 'Six months'], ['d', 200, '200 days'], ['y', 1, 'A year'], ['d', 500, '500 days'], ['y', 2, 'Two years'], ['d', 1000, '1,000 days'], ['y', 3, 'Three years'], ['y', 5, 'Five years'], ['d', 2000, '2,000 days'], ['y', 10, 'Ten years'], ['d', 5000, '5,000 days'], ['y', 20, 'Twenty years']];
  function mileAt(it, m) { var d = new Date(it.t); d.setHours(0, 0, 0, 0); if (m[0] === 'd') d.setDate(d.getDate() + m[1]); else if (m[0] === 'm') d.setMonth(d.getMonth() + m[1]); else d.setFullYear(d.getFullYear() + m[1]); return d.getTime(); }
  // years, months and days between two days, the way people say it
  function ymdBetween(a, b) { var x = new Date(a), y = new Date(b); x.setHours(0, 0, 0, 0); y.setHours(0, 0, 0, 0); var yr = y.getFullYear() - x.getFullYear(), mo = y.getMonth() - x.getMonth(), dd = y.getDate() - x.getDate(); if (dd < 0) { mo--; dd += new Date(y.getFullYear(), y.getMonth(), 0).getDate(); } if (mo < 0) { yr--; mo += 12; } return [yr, mo, dd]; }
  function ymdWords(p) { var out = []; if (p[0]) out.push(p[0] + (p[0] === 1 ? ' year' : ' years')); if (p[1]) out.push(p[1] + (p[1] === 1 ? ' month' : ' months')); if (p[2] || !out.length) out.push(p[2] + (p[2] === 1 ? ' day' : ' days')); return out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out[out.length - 1] : out[0]; }

  // a drawn picture of a trip, our own, for the example
  var LISBON = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset=".55" stop-color="#ffc98a"/><stop offset="1" stop-color="#ffe3b5"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7bd5"/><stop offset="1" stop-color="#1f4f99"/></linearGradient></defs><rect width="400" height="240" fill="url(#s)"/><circle cx="300" cy="96" r="34" fill="#fff4d6"/><path d="M0 150 Q60 112 120 132 T240 120 T400 126 V240 H0Z" fill="#c9734f"/><g fill="#f4e3c8"><rect x="34" y="118" width="26" height="30"/><rect x="66" y="110" width="22" height="38"/><rect x="94" y="122" width="30" height="26"/><rect x="150" y="112" width="24" height="34"/><rect x="180" y="104" width="20" height="42"/><rect x="206" y="116" width="28" height="30"/><rect x="262" y="110" width="22" height="34"/><rect x="290" y="118" width="30" height="28"/></g><g fill="#d4583a"><path d="M32 118h30l-15-10z"/><path d="M64 110h26l-13-10z"/><path d="M148 112h28l-14-10z"/><path d="M178 104h24l-12-10z"/><path d="M260 110h26l-13-10z"/></g><path d="M0 160 H400 V240 H0Z" fill="url(#w)"/><path d="M40 182h50M140 198h70M250 178h60M300 206h46" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M196 170 l10 -30 l10 30 z" fill="#fff"/><path d="M186 172 h40 l-8 8 h-24z" fill="#7a4b2a"/></svg>');

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.items = Array.isArray(S.items) ? S.items : []; S.items.forEach(function (it) { if (it && it.ic === 'tree' && (it.hol === 'xmas' || /christmas|xmas/i.test(String(it.n || '')))) it.ic = 'fir'; }); S.tags = Array.isArray(S.tags) ? S.tags : TAGS0.slice(); S.hrs = S.hrs !== false; S.wk = S.wk === 0 ? 0 : 1; S.sort = S.sort || 'soon'; S.v = 2;
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function at(days, h, m) { var d = new Date(); d.setHours(h || 0, m || 0, 0, 0); d.setDate(d.getDate() + days); return d.getTime(); }
  function demo() {
    var now = Date.now();
    S.items = [
      { id: uid(), n: 'Maths paper 1', t: at(0, 18, 30), allday: false, c: '#8e44ec', ic: 'pen', tag: 'exam', note: 'Calculator, ruler, black pens. Main hall.', made: now - 20 * DAY },
      { id: uid(), n: 'Lisbon with Sam', t: at(9, 6, 40), allday: false, c: '#2a9df4', ic: 'luggage', tag: 'trip', note: 'Passports in the top drawer.', made: now - 60 * DAY, ph: LISBON, pin: true, sty: 'dots' },
      { id: uid(), n: 'Mum', t: at(17), allday: true, c: '#ff3b6b', ic: 'gift', tag: 'bday', rep: 'y', born: 1966, made: now - 200 * DAY },
      { id: uid(), n: 'Christmas Day', t: holNext(holOf('xmas')), allday: true, c: '#34c759', ic: 'fir', tag: 'life', rep: 'y', hol: 'xmas', made: now - 30 * DAY },
      { id: uid(), n: 'Driving test', t: at(31, 10, 15), allday: false, c: '#ff7a1a', ic: 'car', tag: 'life', made: now - 40 * DAY, sty: 'ring' },
      { id: uid(), n: 'Chemistry', t: at(44, 9), allday: false, c: '#12b5a5', ic: 'book', tag: 'exam', note: 'Paper 2, room 4', made: now - 20 * DAY },
      { id: uid(), n: 'Leah and Tom’s wedding', t: at(95), allday: true, c: '#e040a0', ic: 'heart', tag: 'life', made: now - 90 * DAY },
      { id: uid(), n: 'Half term', t: at(58), allday: true, c: '#f5b301', ic: 'sun', tag: 'life', made: now - 10 * DAY, sty: 'bars' },
      { id: uid(), n: 'Valentine’s Day', t: holNext(holOf('val')), allday: true, c: '#e040a0', ic: 'heart', tag: 'life', rep: 'y', hol: 'val', made: now - 5 * DAY },
      { id: uid(), n: 'Easter Sunday', t: holNext(holOf('easter')), allday: true, c: '#f5b301', ic: 'sun', tag: 'life', rep: 'y', hol: 'easter', made: now - 5 * DAY },
      { id: uid(), n: 'Off the cigarettes', t: at(-87, 8, 0), allday: true, c: '#34c759', ic: 'leaf', tag: 'life', up: true, made: now - 87 * DAY },
      { id: uid(), n: 'Together', t: at(-1460), allday: true, c: '#ff3b6b', ic: 'heart', tag: 'life', up: true, made: now - 400 * DAY },
      { id: uid(), n: 'Gig at the Roundhouse', t: at(-6, 19, 30), allday: false, c: '#3d5afe', ic: 'music', tag: 'life', made: now - 50 * DAY }
    ];
  }

  /* ---------- the next time it comes round ---------- */
  function when(it, from) { // a yearly, monthly or weekly one moves on once it has passed (a whole day for all-day ones)
    var t = it.t, now = from || Date.now(), grace = it.allday ? DAY : 0;
    if (it.up) return t;
    if (it.hol && holOf(it.hol)) { var h0 = holOf(it.hol), nd = new Date(now); nd.setHours(0, 0, 0, 0); var hy = nd.getFullYear(), hd = h0[4](hy); if (hd.getTime() + DAY <= now) hd = h0[4](hy + 1); return hd.getTime(); }
    if (!it.rep) return t;
    var d = new Date(t), guard = 0;
    while (d.getTime() + grace <= now && guard++ < 600) {
      if (it.rep === 'y') d.setFullYear(d.getFullYear() + 1); else if (it.rep === 'm') d.setMonth(d.getMonth() + 1); else d.setDate(d.getDate() + 7);
    }
    return d.getTime();
  }
  function dayDiff(t) { var a = new Date(); a.setHours(0, 0, 0, 0); var b = new Date(t); b.setHours(0, 0, 0, 0); return Math.round((b - a) / DAY); }
  function left(it) { // the number and its words on the right of a row
    var t = when(it), now = Date.now(), ms = t - now, dd = dayDiff(t);
    if (it.up) { var since = Math.max(0, -dd); return since === 0 ? { n: '', w: 'today', now: true, up: true } : { n: since.toLocaleString('en-GB'), w: since === 1 ? 'day since' : 'days since', up: true }; }
    if (it.allday ? dd === 0 : ms <= 0 && ms > -HR * 3) return { n: '', w: 'today', now: true };
    if (ms < 0 || (it.allday && dd < 0)) { var ago = -dd; return ago === 1 ? { n: 1, w: 'day ago' } : { n: ago, w: 'days ago', past: true }; }
    if (!it.allday && S.hrs && ms < DAY) { if (ms < HR) { var m = Math.max(1, Math.ceil(ms / MIN)); return { n: m, w: m === 1 ? 'min to go' : 'mins to go' }; } var h = Math.floor(ms / HR); return { n: h, w: h === 1 ? 'hour to go' : 'hours to go' }; }
    return { n: dd, w: dd === 1 ? 'day to go' : 'days to go' };
  }
  function dateLine(it) {
    var t = when(it), d = new Date(t), s = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
    if (!it.allday) s += ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (it.up) return 'Since ' + s;
    if (it.rep === 'y' && it.born) s += ' · turns ' + (d.getFullYear() - it.born);
    else if (it.hol) { var h = holOf(it.hol); s += h && h[5] ? ' · ' + h[5].toLowerCase() : ' · every year'; }
    else if (it.rep) s += ' · every ' + { y: 'year', m: 'month', w: 'week' }[it.rep];
    return s;
  }
  function isPast(it) { return !it.up && !it.rep && !it.hol && (it.allday ? dayDiff(it.t) < 0 : it.t < Date.now() - HR * 3); }
  // how much of the wait is done: from when it was added to when it comes
  function waitDone(it) { var t = when(it), made = it.made || (t - 30 * DAY); if (it.rep || it.hol) { var prev = new Date(t); if (it.rep === 'm') prev.setMonth(prev.getMonth() - 1); else if (it.rep === 'w') prev.setDate(prev.getDate() - 7); else prev.setFullYear(prev.getFullYear() - 1); made = Math.max(made, prev.getTime()); } var span = Math.max(1, t - made); return Math.max(0, Math.min(1, (Date.now() - made) / span)); }

  /* ---------- the drawings, made for this app ---------- */
  function calArt() {
    return '<svg viewBox="0 0 170 130" aria-hidden="true"><g class="ui-sway">' + UI.obj3('party', 170, 130, .85) + '</g></svg>';
  }

  /* ---------- the list ---------- */
  var mode = 'next', tag = '', q = '', span = '', heroId = null;
  // the right of a row: the number, or the wait drawn as a ring, a dot for each part of it, or bars (Pretty Progress)
  function vis(it, l) {
    var sty = UI.on('style') ? it.sty || 'num' : 'num';
    if (l.now) return '<span class="n"><span class="now">Today</span><small>' + (it.up ? 'it began' : 'it is here') + '</small></span>';
    if (sty === 'num' || it.up || isPast(it)) return '<span class="n"><b>' + l.n + '</b><small>' + l.w + '</small></span>';
    var f = waitDone(it), i, h = '';
    if (sty === 'ring') { var C = 2 * Math.PI * 21; return '<span class="n vis"><span class="cd-mring"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="21" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="5"/><circle cx="25" cy="25" r="21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '"/></svg><b>' + l.n + '</b></span><small>' + l.w + '</small></span>'; }
    if (sty === 'dots') { var on = Math.round(f * 30); for (i = 0; i < 30; i++) h += '<i' + (i < on ? ' class="on"' : '') + '></i>'; return '<span class="n vis"><b class="sm">' + l.n + '</b><span class="cd-mdots" aria-hidden="true">' + h + '</span><small>' + l.w + '</small></span>'; }
    var on2 = Math.round(f * 12); for (i = 0; i < 12; i++) h += '<i' + (i < on2 ? ' class="on"' : '') + '></i>'; return '<span class="n vis"><b class="sm">' + l.n + '</b><span class="cd-mbars" aria-hidden="true">' + h + '</span><small>' + l.w + '</small></span>';
  }

  var PIC3 = { calendar: 'calendar', gift: 'birthday-cake', heart: 'heart', luggage: 'plane', star: 'glowing-star', book: 'open-book', pen: 'pencil', trophy: 'trophy', music: 'music', people: 'party', briefcase: 'backpack', tree: 'tree', fir: 'fir', snow: 'snowflake', sun: 'sun', moon: 'moon', cup: 'coffee', glass: 'cocktail', car: 'car', home: 'house', walk: 'map', dumbbell: 'basketball', game: 'game', tv: 'film', camera: 'camera', cart: 'shopping-bags', shirt: 'shirt', umbrella: 'umbrella', bolt: 'light-bulb', flame: 'fire', leaf: 'seedling', medal: 'gold-medal', bed: 'bed', phone: 'phone', target: 'target', clock: 'alarm-clock' };
  var pic3 = function (n) { return '<img alt="" draggable="false" src="' + esc((root.getAttribute('data-kit3d') || 'kit3d/') + n + '.webp') + '">'; };
  function nxRow(it) {
    var x = left(it), ph3 = UI.on('photo') && it.ph;
    return '<div class="ui-swipe cd-sw" data-id="' + it.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row nx-row' + (isPast(it) ? ' past' : '') + '" type="button" data-open="' + it.id + '" style="--c:' + deep(it.c) + ';--k:' + inkOn(it.c) + '"><span class="d"><b' + (String(x.n).length > 4 ? ' class="long"' : '') + '>' + (x.now ? 0 : x.n) + '</b><small>' + x.w.replace(' to go', '').replace(' since', '') + '</small></span><span class="m"><b>' + esc(it.n) + '</b><small>' + esc(dateLine(it).replace(/ · .*/, '')) + '</small></span>' + (ph3 ? '<img class="ph" alt="" src="' + it.ph + '">' : pic3(PIC3[it.ic] || 'calendar')) + '</button></div>';
  }
  function row(it) {
    var l = left(it), past = isPast(it), ph = UI.on('photo') && it.ph;
    return '<div class="ui-swipe cd-sw" data-id="' + it.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row cd-row' + (past ? ' past' : '') + (ph ? ' ph' : '') + '" type="button" data-open="' + it.id + '" style="--c:' + deep(it.c) + ';--k:' + inkOn(it.c) + '">' + (ph ? '<img alt="" src="' + it.ph + '">' : '') + '<span class="ic">' + icon(it.ic || 'calendar') + '</span><span class="m"><b>' + (it.pin ? icon('starfill').replace('<svg class="ui-i', '<svg class="ui-i pin') : '') + esc(it.n) + '</b><small>' + esc(dateLine(it)) + '</small></span>' + vis(it, l) + '</button></div>';
  }
  // the one coming next, big, ticking to the second (Event Countdown's widget)
  function digits(it) {
    var l = left(it); if (l.now) return '<div><b>Today</b><small>it is here</small></div>';
    var ms = Math.max(0, when(it) - Date.now()), d = Math.floor(ms / DAY), h = Math.floor(ms % DAY / HR), m = Math.floor(ms % HR / MIN), s = Math.floor(ms % MIN / 1000);
    return [[d.toLocaleString('en-GB'), d === 1 ? 'day' : 'days'], [pad(h), 'hours'], [pad(m), 'mins'], [pad(s), 'secs']].map(function (x) { return '<div><b' + (String(x[0]).length > 4 ? ' style="font-size:25px"' : '') + '>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('');
  }
  function hero(it) {
    var ph = UI.on('photo') && it.ph;
    return '<button class="cd-next' + (ph ? ' ph' : '') + '" type="button" data-open="' + it.id + '" style="--c:' + deep(it.c) + ';--k:' + (ph ? '#fff' : inkOn(it.c)) + '">' + (ph ? '<img alt="" src="' + it.ph + '">' : '<span class="art">' + icon(it.ic || 'calendar') + '</span>') + '<span class="k">' + (it.pin ? icon('starfill') + 'Pinned' : icon('clock') + 'Next up') + '</span><h2>' + esc(it.n) + '</h2><p>' + esc(dateLine(it)) + '</p><span class="dig" id="next-dig">' + digits(it) + '</span></button>';
  }
  function wire(scope) {
    $$(scope + ' .ui-swipe').forEach(function (w) { var it = byId(w.getAttribute('data-id')); UI.swipeRow(w, function () { remove(it); }); });
    $$(scope + ' [data-open]').forEach(function (b) { b.onclick = function () { openOne(byId(b.getAttribute('data-open'))); }; });
  }
  function order(list, past) {
    return list.sort(function (a, b) {
      if (!!a.pin !== !!b.pin) return a.pin ? -1 : 1;
      if (S.sort === 'az') return a.n.localeCompare(b.n, 'en-GB');
      if (S.sort === 'new') return (b.made || 0) - (a.made || 0);
      return past ? b.t - a.t : when(a) - when(b);
    });
  }
  function renderHome() {
    var all = S.items, ups = UI.on('up') ? all.filter(function (i) { return i.up; }) : [], cds = all.filter(function (i) { return !i.up; });
    var next = cds.filter(function (i) { return !isPast(i); }), past = cds.filter(isPast);
    $('#n-past').textContent = past.length || '';
    var used = {}; all.forEach(function (i) { if (i.tag) used[i.tag] = 1; });
    var tags = UI.on('tags') ? S.tags.filter(function (t) { return used[t[0]]; }) : [];
    if (tag && !used[tag]) tag = '';
    var times = mode === 'next' && next.length > 3 ? [['wk', 'Next 7 days'], ['mo', 'Next 30 days']] : [];
    if (!times.length) span = '';
    $('#tags').hidden = $('#srch-w').hidden || (!times.length && tags.length < 2); // the groups come with the search
    $('#home .ui-largetitle').textContent = mode === 'past' ? 'Gone by' : 'Days to go';
    $('#tags').innerHTML = '<button type="button" data-tag="" class="' + (tag || span ? '' : 'on') + '">All</button>' + times.map(function (t) { return '<button type="button" data-span="' + t[0] + '" class="' + (span === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + (tags.length > 1 ? (times.length ? '<span class="sep"></span>' : '') + tags.map(function (t) { return '<button type="button" data-tag="' + t[0] + '" class="' + (tag === t[0] ? 'on' : '') + '">' + esc(t[1]) + '</button>'; }).join('') : '');
    $$('#tags [data-tag]').forEach(function (b) { b.onclick = function () { tag = b.getAttribute('data-tag'); if (!tag) span = ''; renderHome(); }; });
    $$('#tags [data-span]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-span'); span = span === v ? '' : v; renderHome(); }; });
    var match = function (i) { return (!tag || i.tag === tag) && (!q || i.n.toLowerCase().indexOf(q) >= 0) && (!span || i.up || dayDiff(when(i)) <= (span === 'wk' ? 7 : 30)); };
    var list = order((mode === 'next' ? next : past).filter(match), mode === 'past');
    var upl = mode === 'next' && !span ? ups.filter(match).sort(function (a, b) { return S.sort === 'az' ? a.n.localeCompare(b.n, 'en-GB') : a.t - b.t; }) : [];
    if (!all.length) {
      $('#next').innerHTML = ''; $('#ups').innerHTML = ''; heroId = null;
      $('#list').innerHTML = '<div class="cd-empty">' + pic3('calendar').replace('<img', '<img class="nx-none"') + 'Nothing to count down to yet. Add a holiday, a birthday or an exam.<br><button class="ui-btn" type="button" id="e-first">' + icon('add') + 'Add a countdown</button></div>' + moreTiles(0);
      $('#e-first').onclick = function () { openEd(null); }; wireMore(); return;
    }
    // the first one coming, big and ticking, when nothing is being looked for
    var top = null; heroId = top ? top.id : null;
    $('#next').innerHTML = top ? hero(top) : '';
    if (top) list = list.slice(1);
    // a short list never leaves half the screen empty (15 December): something new to count down to, one tap each
    var few = !q && list.length + (top ? 1 : 0) + upl.length < 4;
    $('#list').innerHTML = (list.length ? list.map(nxRow).join('') : top ? '' : '<div class="cd-empty" style="padding-top:18px">' + (q ? 'Nothing called that.' : mode === 'past' ? 'Nothing has gone by yet.' : 'Nothing coming up here.') + '</div>') + (few && !upl.length && mode === 'next' ? moreTiles(list.length) : '') + (mode === 'past' ? '<button class="nx-back" type="button" id="nx-b">Back to what is coming</button>' : '');
    if ($('#nx-b')) $('#nx-b').onclick = function () { mode = 'next'; renderHome(); };
    $('#list').hidden = !$('#list').innerHTML;
    $('#ups').innerHTML = upl.length ? '<div class="cd-sec">Counting up<span>' + upl.length + '</span></div><div class="cd-list nx-list">' + upl.map(nxRow).join('') + '</div>' + (few ? moreTiles(1) : '') : '';
    wire('#next'); wire('#list'); wire('#ups'); wireMore();
  }
  function moreTiles(n) {
    return '<div class="cd-more"><h2 class="ui-title3">' + (n ? 'Something else to look forward to?' : 'Something to look forward to?') + '</h2><div class="cd-qgrid">' + QUICK.map(function (x, i) { return '<button class="cd-qtile" type="button" data-qq="' + i + '" style="--qc:' + x[2] + '"><span class="ic p3">' + pic3(PIC3[x[1]]) + '</span><span class="l">' + x[0] + '</span></button>'; }).join('') + (UI.on('hols') ? '<button class="cd-qtile" type="button" data-hols style="--qc:#f5b301"><span class="ic p3">' + pic3('glowing-star') + '</span><span class="l">Holidays</span></button>' : '') + (UI.on('up') ? '<button class="cd-qtile" type="button" data-qup style="--qc:#34c759"><span class="ic p3">' + pic3('hourglass') + '</span><span class=\\"l\\">Days since</span></button>' : '') + '</div></div>';
  }
  function wireMore() {
    $$('[data-qq]').forEach(function (b) { b.onclick = function () { openEd(null); var c = $('#e-quick [data-q="' + b.getAttribute('data-qq') + '"]'); if (c) c.click(); }; });
    $$('#home [data-hols]').forEach(function (b) { b.onclick = openHols; });
    $$('[data-qup]').forEach(function (b) { b.onclick = function () { openEd(null, null, true); }; });
  }
  // the big one ticks every second while it is on show
  setInterval(function () { if (!heroId || UI.top() !== 'home' || document.hidden) return; var el = $('#next-dig'), it = byId(heroId); if (el && it) el.innerHTML = digits(it); }, 1000);
  function byId(id) { return S.items.filter(function (i) { return i.id === id; })[0]; }
  function remove(it) {
    var i = S.items.indexOf(it); if (i < 0) return; S.items.splice(i, 1); save(); renderAll();
    UI.toast('Deleted ' + it.n, { ms: 6000, undo: function () { S.items.splice(i, 0, it); save(); renderAll(); } });
  }
  $('#d-past').onclick = function () { mode = 'past'; renderHome(); UI.pop(); };
  $('#d-add').onclick = function () { openEd(null); };
  // the search takes the title's place while it is open, the way iPhone search does
  function searchOpen(on) { var w = $('#srch-w'); w.hidden = !on; $('.cd-top').hidden = on; if (on) $('#srch').focus(); else { q = ''; $('#srch').value = ''; renderHome(); } }
  $('#d-find').onclick = function () { UI.pop(); searchOpen(true); renderHome(); };
  $('#srch-x').onclick = function () { searchOpen(false); };
  $('#srch').addEventListener('input', function () { q = this.value.trim().toLowerCase(); renderHome(); });

  /* ---------- one, opened ---------- */
  var open = null, tickT = 0;
  function openOne(it) {
    open = it;
    var ph = UI.on('photo') && it.ph;
    // A pale colour is deepened until white words read on it, or carries dark words when that would make it muddy (yellow)
    $('#one').style.setProperty('--c', deep(it.c)); $('#one').style.setProperty('--k', ph ? '#fff' : inkOn(it.c)); $('#o-bg').hidden = !ph; $('#o-bg').innerHTML = ph ? '<img alt="" src="' + it.ph + '">' : '';
    $('#o-ic').innerHTML = icon(it.ic || 'calendar'); $('#o-t').textContent = it.n; $('#o-d').textContent = dateLine(it) + (ph && it.phc ? ' · Photo: ' + it.phc : '');
    $('#o-note').hidden = !it.note; $('#o-note').textContent = it.note || '';
    $('#o-pin').classList.toggle('on', !!it.pin); $('#o-pin').setAttribute('aria-pressed', !!it.pin); $('#o-pin').innerHTML = icon(it.pin ? 'starfill' : 'star');
    $('#party').innerHTML = '';
    UI.push('one'); tick(); clearInterval(tickT); tickT = setInterval(tick, 1000);
    paintDots(); paintMiles(); fitOne();
    if (left(it).now) party();
  }
  // A page only a little too long for the screen is drawn a little tighter, so it fits instead of scrolling by a few points
  function fitOne() {
    var scr = $('#one'), sc = $('#one .ui-scroll'), sp = sc.querySelector('[data-snug]');
    scr.classList.remove('tight'); sc.style.paddingBottom = '';
    if (sp) { sp.style.height = sp.getAttribute('data-snug'); sp.removeAttribute('data-snug'); }
    var over = sc.scrollHeight - sc.clientHeight;
    if (over > 46 && over < 116) scr.classList.add('tight');
  }
  function tick() {
    if (!open || UI.top() !== 'one') { clearInterval(tickT); return; }
    var t = when(open), now = Date.now(), ms = t - now, past = ms < 0, a = Math.abs(ms);
    var d = Math.floor(a / DAY), h = Math.floor(a % DAY / HR), m = Math.floor(a % HR / MIN), s = Math.floor(a % MIN / 1000);
    $('#o-tick').innerHTML = [[d.toLocaleString('en-GB'), d === 1 ? 'day' : 'days'], [pad(h), 'hours'], [pad(m), 'mins'], [pad(s), 'secs']].map(function (x) { return '<div><b' + (String(x[0]).length > 4 ? ' style="font-size:25px"' : '') + '>' + x[0] + '</b><small>' + x[1] + '</small></div>'; }).join('');
    if (open.up) {
      // counting up: how long it has been, and the next milestone to reach
      var p = ymdBetween(t, now); $('#o-since').hidden = false; $('#o-since').textContent = 'That’s ' + ymdWords(p) + '.';
      var nx = MILES.map(function (mm) { return { m: mm, at: mileAt(open, mm) }; }).filter(function (x) { return x.at > now; })[0], prev = MILES.map(function (mm) { return mileAt(open, mm); }).filter(function (x) { return x <= now; }).pop() || new Date(t).setHours(0, 0, 0, 0);
      if (nx) { var f = Math.max(0, Math.min(1, (now - prev) / Math.max(1, nx.at - prev))), dl = Math.max(0, dayDiff(nx.at)); $('#o-wait').innerHTML = '<b>Next: ' + nx.m[2] + '</b><div class="bar"><i style="width:' + (f * 100).toFixed(1) + '%"></i></div><small>' + (dl === 0 ? 'That’s today.' : dl === 1 ? 'Tomorrow, ' : 'In ' + dl + ' days, ') + (dl ? new Date(nx.at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '.' : '') + '</small>'; }
      else $('#o-wait').innerHTML = '<b>Every milestone reached</b><small>' + ymdWords(p) + ' and counting.</small>';
      return;
    }
    $('#o-since').hidden = true;
    var f2 = waitDone(open), wk = Math.floor(a / (7 * DAY)), sleeps = Math.max(0, dayDiff(t)), mo = ymdBetween(now, t);
    $('#o-wait').innerHTML = past ? '<b>' + (left(open).now ? 'It is today' : 'This has gone by') + '</b><small>' + (left(open).now ? 'Enjoy it.' : d + (d === 1 ? ' day' : ' days') + ' ago.') + '</small>' :
      '<b>' + Math.round(f2 * 100) + '% of the wait done</b><div class="bar"><i style="width:' + (f2 * 100).toFixed(1) + '%"></i></div><small>' + (sleeps === 1 ? 'One more sleep.' : sleeps + ' sleeps' + (wk >= 2 ? ', or ' + wk + ' weeks' : '') + (mo[0] || mo[1] ? ', or ' + ymdWords(mo) : '') + '.') + ' ' + Math.round(a / HR).toLocaleString('en-GB') + ' hours to go.</small>';
  }
  // the wait as a dot for each day (or each week, when it is a long one), the days gone filled in
  function paintDots() {
    var w = $('#o-dotsw'), it = open;
    if (!it || !UI.on('style') || it.up || isPast(it) || left(it).now) { w.hidden = true; return; }
    var t = when(it), made = new Date(it.made || t - 30 * DAY); made.setHours(0, 0, 0, 0);
    var days = Math.max(1, Math.round((new Date(t).setHours(0, 0, 0, 0) - made.getTime()) / DAY)), per = days <= 140 ? 1 : days <= 980 ? 7 : 30, n = Math.ceil(days / per), gone = Math.floor((Date.now() - made.getTime()) / DAY / per), h = '';
    for (var i = 0; i < n; i++) h += '<i class="' + (i < gone ? 'on' : i === gone ? 'now' : '') + '"></i>';
    w.hidden = false;
    w.innerHTML = '<b>' + (per === 1 ? 'A dot for each day' : per === 7 ? 'A dot for each week' : 'A dot for each month') + '</b><div class="cd-dots" aria-hidden="true">' + h + '</div><small>' + gone.toLocaleString('en-GB') + ' gone, ' + Math.max(0, n - gone).toLocaleString('en-GB') + ' to go, counted from ' + made.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' when you added it.</small>';
  }
  // milestones when counting up: the ones reached, and the next few
  function paintMiles() {
    var w = $('#o-miles'), it = open; if (!it || !it.up) { w.hidden = true; return; }
    var now = Date.now(), all = MILES.map(function (m) { return { m: m, at: mileAt(it, m) }; }), done = all.filter(function (x) { return x.at <= now; }), next = all.filter(function (x) { return x.at > now; }).slice(0, 3);
    var list = done.slice(-4).concat(next);
    w.hidden = false;
    w.innerHTML = list.map(function (x) { var on = x.at <= now, dl = dayDiff(x.at); return '<div class="cd-mile"><span class="ck' + (on ? ' on' : '') + '">' + icon('check') + '</span><span class="m">' + x.m[2] + '<small>' + (on ? 'Reached on ' + new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : (dl === 1 ? 'Tomorrow' : 'In ' + dl.toLocaleString('en-GB') + ' days') + ', ' + new Date(x.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })) + '</small></span></div>'; }).join('');
  }
  function shareText(it) {
    var l = left(it), d = new Date(when(it)), date = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (it.up) return it.n + ': ' + (l.now ? 'it began today' : ymdWords(ymdBetween(it.t, Date.now())) + ' since ' + date);
    return it.n + ': ' + (l.now ? 'it’s today' : l.n + ' ' + l.w) + ' (' + date + (it.allday ? '' : ', ' + pad(d.getHours()) + ':' + pad(d.getMinutes())) + ')';
  }
  $('#o-share').onclick = function () { if (!open) return; var text = shareText(open); (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { UI.toast('Copied. Paste it to anyone'); }, function () { UI.toast('Could not copy here'); }); };
  $('#o-pin').onclick = function () { if (!open) return; open.pin = !open.pin; save(); $('#o-pin').classList.toggle('on', open.pin); $('#o-pin').setAttribute('aria-pressed', open.pin); $('#o-pin').innerHTML = icon(open.pin ? 'starfill' : 'star'); UI.toast(open.pin ? 'Pinned to the top' : 'Not pinned'); };
  function party() {
    var h = ''; for (var i = 0; i < 40; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + ['#fff', '#f5b301', '#ffd1dc', '#9be7ff'][i % 4] + ';animation-delay:' + (Math.random() * .8).toFixed(2) + 's;transform:rotate(' + Math.round(Math.random() * 180) + 'deg)"></i>';
    $('#party').innerHTML = h;
  }
  $('#o-back').onclick = function () { clearInterval(tickT); open = null; UI.pop(); renderAll(); };
  $('#o-edit').onclick = function () { if (open) openEd(open); };

  /* ---------- the month ---------- */
  var month = new Date(); month.setDate(1); var sel = ymd();
  function renderCal() {
    month.setHours(0, 0, 0, 0);
    $('#c-lab').textContent = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var nowM = new Date(); $('#c-today').hidden = sel === ymd() && month.getMonth() === nowM.getMonth() && month.getFullYear() === nowM.getFullYear();
    var first = new Date(month), off = (first.getDay() - S.wk + 7) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    var names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], h = '';
    for (var k = 0; k < 7; k++) h += '<span class="wd">' + names[(k + S.wk) % 7] + '</span>';
    var on = {};
    S.items.forEach(function (it) { // every time it falls in this month
      var t = it.t, guard = 0, end = new Date(month.getFullYear(), month.getMonth() + 1, 1).getTime();
      if (it.hol && holOf(it.hol)) { var hd = holOf(it.hol)[4](month.getFullYear()).getTime(); if (hd >= month.getTime() && hd < end) { var kh = ymd(new Date(hd)); (on[kh] = on[kh] || []).push(it); } return; }
      if (it.up && !UI.on('up')) return;
      if (it.rep) { var d0 = new Date(it.t); while (d0.getTime() < month.getTime() && guard++ < 600) { if (it.rep === 'y') d0.setFullYear(d0.getFullYear() + 1); else if (it.rep === 'm') d0.setMonth(d0.getMonth() + 1); else d0.setDate(d0.getDate() + 7); } t = d0.getTime(); }
      guard = 0; while (t < end && guard++ < 10) { if (t >= month.getTime()) { var k2 = ymd(new Date(t)); (on[k2] = on[k2] || []).push(it); } if (!it.rep) break; var d1 = new Date(t); if (it.rep === 'y') d1.setFullYear(d1.getFullYear() + 1); else if (it.rep === 'm') d1.setMonth(d1.getMonth() + 1); else d1.setDate(d1.getDate() + 7); t = d1.getTime(); }
    });
    for (var i = 0; i < off; i++) h += '<button class="out" type="button" tabindex="-1" aria-hidden="true"></button>';
    for (var dd = 1; dd <= days; dd++) {
      var key = ymd(new Date(month.getFullYear(), month.getMonth(), dd)), its = on[key] || [];
      h += '<button type="button" data-day="' + key + '" class="' + (key === ymd() ? 'today ' : '') + (key === sel ? 'sel' : '') + '"><span>' + dd + '</span><span class="dots">' + its.slice(0, 3).map(function (x) { return '<i style="--c:' + x.c + '"></i>'; }).join('') + '</span></button>';
    }
    $('#c-grid').innerHTML = h;
    $$('#c-grid [data-day]').forEach(function (b) { b.onclick = function () { sel = b.getAttribute('data-day'); renderCal(); }; });
    var list = on[sel] || [];
    $('#c-list').innerHTML = list.length ? list.map(row).join('') : '<div class="cd-empty" style="padding-top:18px">Nothing on ' + new Date(sel + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '.<br><button class="ui-btn tinted" type="button" id="c-add" style="margin-top:12px">' + icon('add') + 'Add one on this day</button></div>';
    if ($('#c-add')) $('#c-add').onclick = function () { openEd(null, sel); };
    wire('#c-list');
  }
  $('#c-prev').onclick = function () { month.setMonth(month.getMonth() - 1); renderCal(); };
  $('#c-next').onclick = function () { month.setMonth(month.getMonth() + 1); renderCal(); };
  $('#c-today').onclick = function () { month = new Date(); month.setDate(1); sel = ymd(); renderCal(); };
  $('#h-cal').onclick = function () { renderCal(); UI.push('cal'); };

  /* ---------- adding or changing one ---------- */
  var E = null;
  function openEd(it, day, up) {
    var d = it ? new Date(it.t) : day ? new Date(day + 'T12:00') : up ? new Date() : new Date(Date.now() + 7 * DAY);
    E = it ? JSON.parse(JSON.stringify(it)) : { id: uid(), n: '', t: d.getTime(), allday: true, c: COLS[S.items.length % COLS.length], ic: up ? 'leaf' : 'calendar', tag: '', rep: '', made: Date.now(), up: !!up };
    $('#e-findw').hidden = true; $('#e-findq').value = '';
    E._edit = !!it;
    $('#e-t').textContent = it ? 'Edit' : 'New countdown';
    $('#e-name').value = E.n; $('#e-date').value = ymd(d); $('#e-time').value = E.allday ? '' : pad(d.getHours()) + ':' + pad(d.getMinutes());
    $('#e-born').value = E.born || ''; $('#e-note').value = E.note || '';
    $('#e-quick').hidden = !!it;
    $('#e-quick').innerHTML = QUICK.map(function (x, i) { return '<button class="ui-chip" type="button" data-q="' + i + '">' + x[0] + '</button>'; }).join('') + (UI.on('hols') ? '<button class="ui-chip" type="button" data-hols>' + icon('star') + ' Holidays</button>' : '');
    $$('#e-quick [data-hols]').forEach(function (b) { b.onclick = function () { UI.close('sh-ed'); setTimeout(openHols, 260); }; });
    $$('#e-quick [data-q]').forEach(function (b) { b.onclick = function () { var x = QUICK[+b.getAttribute('data-q')]; if (!$('#e-name').value.trim()) $('#e-name').value = x[0]; E.ic = x[1]; E.c = x[2]; E.tag = x[3]; E.rep = x[4]; paint(); }; });
    $('#e-del-w').hidden = !it;
    paint(); UI.sheet('sh-ed');
    if (!it) setTimeout(function () { try { $('#e-name').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 350);
  }
  function paint() {
    $$('#e-rep button').forEach(function (b) { var on = b.getAttribute('data-v') === (E.rep || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    UI.sw($('#e-up'), !!E.up); $('#e-repw').hidden = !!E.up || !!E.hol;
    $('#e-born-w').hidden = E.rep !== 'y' || !!E.up || !!E.hol;
    $('#e-whenlab').textContent = E.up ? 'Since' : 'When';
    $('#e-name').placeholder = E.up ? 'Quit smoking, together, a new job…' : 'Holiday, a birthday, an exam…';
    $('#e-styw').hidden = !!E.up; paintSty(); paintPh();
    $('#e-tag').innerHTML = '<button class="ui-chip' + (E.tag ? '' : ' on') + '" type="button" data-t="">None</button>' + S.tags.map(function (t) { return '<button class="ui-chip' + (E.tag === t[0] ? ' on' : '') + '" type="button" data-t="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('');
    $$('#e-tag [data-t]').forEach(function (b) { b.onclick = function () { E.tag = b.getAttribute('data-t'); paint(); }; });
    $('#e-col').innerHTML = COLS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (E.c === c ? 'on' : '') + '" style="--c:' + c + '" aria-label="Colour"></button>'; }).join('');
    $$('#e-col [data-c]').forEach(function (b) { b.onclick = function () { E.c = b.getAttribute('data-c'); paint(); }; });
    $('#e-ic').style.setProperty('--c', E.c);
    $('#e-ic').innerHTML = ICONS.map(function (n) { return '<button type="button" data-i="' + n + '" class="' + (E.ic === n ? 'on' : '') + '" aria-label="' + n + '">' + icon(n) + '</button>'; }).join('');
    $$('#e-ic [data-i]').forEach(function (b) { b.onclick = function () { E.ic = b.getAttribute('data-i'); paint(); }; });
    preview();
  }
  function read() {
    E.n = $('#e-name').value.trim(); var dv = $('#e-date').value, tv = $('#e-time').value;
    if (dv) { var p = dv.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); if (tv) { var q2 = tv.split(':'); d.setHours(+q2[0], +q2[1], 0, 0); E.allday = false; } else E.allday = true; E.t = d.getTime(); }
    var b = parseInt($('#e-born').value, 10); E.born = E.rep === 'y' && b > 1900 && b < 2100 ? b : 0;
    E.note = $('#e-note').value.trim();
  }
  function preview() { read(); var it = JSON.parse(JSON.stringify(E)); if (!it.n) it.n = 'Your countdown'; $('#e-prev').innerHTML = row(it).replace('ui-swipe ', '').replace('<button class="ui-swipe-act" type="button">Delete</button>', ''); var r = $('#e-prev .cd-row'); if (r) { r.removeAttribute('data-open'); r.setAttribute('tabindex', '-1'); r.style.pointerEvents = 'none'; } }
  ['#e-name', '#e-date', '#e-time', '#e-born'].forEach(function (s) { $(s).addEventListener('input', preview); });
  $('#e-up').onclick = function () { E.up = !E.up; if (E.up) { E.rep = ''; var dv = $('#e-date').value; if (!dv || dv > ymd()) $('#e-date').value = ymd(); } paint(); };
  // how the wait shows on its row: a number, a ring, dots or bars (Pretty Progress)
  var STYS = [['num', 'Number', '<svg viewBox="0 0 32 32" aria-hidden="true"><text x="16" y="23" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="19" fill="currentColor">12</text></svg>'],
    ['ring', 'Ring', '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="4"/><path d="M16 5a11 11 0 0 1 10.5 14.3" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'],
    ['dots', 'Dots', '<svg viewBox="0 0 32 32" aria-hidden="true">' + [0, 1, 2, 3].map(function (r) { return [0, 1, 2, 3].map(function (c) { return '<circle cx="' + (7 + c * 6) + '" cy="' + (7 + r * 6) + '" r="2.2" fill="currentColor"' + (r * 4 + c > 9 ? ' fill-opacity=".3"' : '') + '/>'; }).join(''); }).join('') + '</svg>'],
    ['bars', 'Bars', '<svg viewBox="0 0 32 32" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (4 + i * 4.4) + '" y="7" width="2.6" height="18" rx="1.3" fill="currentColor"' + (i > 3 ? ' fill-opacity=".3"' : '') + '/>'; }).join('') + '</svg>']];
  function paintSty() {
    var cur = E.sty || 'num'; $('#e-sty').style.setProperty('--c', E.c);
    $('#e-sty').innerHTML = STYS.map(function (x) { var on = x[0] === cur; return '<button type="button" data-sty="' + x[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + x[2] + x[1] + '</button>'; }).join('');
    $$('#e-sty [data-sty]').forEach(function (b) { b.onclick = function () { E.sty = b.getAttribute('data-sty'); paintSty(); preview(); }; });
  }
  // a photo behind it: their own, or one found for it
  function paintPh() {
    var can = window.host && typeof window.host.photo === 'function', web = window.host && typeof window.host.web === 'function', el = $('#e-ph');
    el.innerHTML = (E.ph ? '<img alt="" src="' + E.ph + '">' : '') + '<span class="btns">' + (can ? '<button class="ui-btn gray sm" type="button" id="e-phown">' + icon('camera') + (E.ph ? ' Another' : ' Your photo') + '</button>' : '') + (web ? '<button class="ui-btn gray sm" type="button" id="e-phfind">' + icon('search') + ' Find one</button>' : '') + (E.ph ? '<button class="ui-btn plain sm" type="button" id="e-phx" style="color:var(--bad)">Remove</button>' : '') + (E.ph && E.phc ? '<small>Photo: ' + esc(E.phc) + '</small>' : '') + (!can && !web ? '<small>Photos can be added in the app on your phone.</small>' : '') + '</span>';
    if ($('#e-phown')) $('#e-phown').onclick = async function () { try { var p = await window.host.photo(); if (p && p.thumb) { if (phBytes() + p.thumb.length > 2.4e6) { UI.toast('There’s no room for more photos. Remove some first'); return; } E.ph = p.thumb; E.phc = ''; paintPh(); preview(); } } catch (e) { /* fine */ } };
    if ($('#e-phfind')) $('#e-phfind').onclick = function () { $('#e-findw').hidden = false; if (!$('#e-findq').value) $('#e-findq').value = $('#e-name').value.trim(); $('#e-findq').focus(); };
    if ($('#e-phx')) $('#e-phx').onclick = function () { E.ph = null; E.phc = ''; paintPh(); preview(); };
  }
  var phBytes = function () { return S.items.reduce(function (a, x) { return a + (x.ph && x.ph.indexOf('data:image/svg') ? x.ph.length : 0); }, 0); };
  $('#e-findgo').onclick = async function () {
    var w = $('#e-findq').value.trim(); if (!w) { UI.need('#e-findq', 'Type what it’s of'); return; }
    var b = this; b.disabled = true; b.textContent = 'Finding…';
    var r = null; try { r = await window.host.web('image', { q: w }); } catch (e) { r = null; }
    b.disabled = false; b.textContent = 'Find';
    if (!r) { UI.toast('Nothing was looked up. Tap Find to try again'); return; } // "Not now", or no signal: not the same as none found
    if (!r.found || !r.image) { UI.toast('No picture found for that. Try other words'); return; }
    if (phBytes() + r.image.length > 2.4e6) { UI.toast('There’s no room for more photos. Remove some first'); return; }
    E.ph = r.image; E.phc = r.credit || ''; $('#e-findw').hidden = true; paintPh(); preview();
  };
  $$('#e-rep button').forEach(function (b) { b.onclick = function () { E.rep = b.getAttribute('data-v'); paint(); }; });
  $('#e-cancel').onclick = function () { UI.close('sh-ed'); };
  $('#e-save').onclick = function () {
    read(); if (!E.n) { UI.need('#e-name', 'What is it you are counting down to?'); return; }
    if (!$('#e-date').value) { UI.need('#e-date', 'Pick a day'); return; }
    if (E.up && E.t > Date.now()) { UI.need('#e-date', 'Pick a day that has already come'); return; }
    if (E.up) { E.rep = ''; delete E.hol; }
    var it = byId(E.id), edit = E._edit; delete E._edit;
    if (it) { for (var k in E) it[k] = E[k]; } else S.items.push(E);
    save(); UI.close('sh-ed'); renderAll();
    if (open && open.id === E.id) openOne(byId(E.id)); else UI.toast(edit ? 'Saved' : E.up ? 'Counting up: ' + left(E).n + ' ' + left(E).w : left(E).now ? 'It is today' : left(E).past ? 'Added to Gone' : left(E).n + ' ' + left(E).w);
  };
  $('#e-del').onclick = function () { var it = byId(E.id); UI.close('sh-ed'); if (UI.top() === 'one') { clearInterval(tickT); open = null; UI.pop(); } if (it) remove(it); };

  /* ---------- holidays and special days, one tap each (Countdown's holidays) ---------- */
  function openHols() { paintHols(); UI.sheet('sh-hol'); }
  function paintHols() {
    var list = HOLS.map(function (h) { return { h: h, t: holNext(h) }; }).sort(function (a, b) { return a.t - b.t; });
    $('#h-list').innerHTML = list.map(function (x) {
      var h = x.h, have = S.items.some(function (i) { return i.hol === h[0]; }), dd = dayDiff(x.t);
      return '<div class="cd-hol"><span class="ic" style="--c:' + h[3] + '">' + icon(h[2]) + '</span><span class="m"><b>' + esc(h[1]) + '</b><small>' + new Date(x.t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) + ' · ' + (dd === 0 ? 'today' : dd === 1 ? 'tomorrow' : 'in ' + dd + ' days') + (h[5] ? ' · ' + h[5].toLowerCase() : '') + '</small></span><button type="button" data-hol="' + h[0] + '"' + (have ? ' disabled' : '') + '>' + (have ? 'Added' : 'Add') + '</button></div>';
    }).join('');
    $$('#h-list [data-hol]').forEach(function (b) { b.onclick = function () {
      var h = holOf(b.getAttribute('data-hol')); if (!h || S.items.some(function (i) { return i.hol === h[0]; })) return;
      var it = { id: uid(), n: h[1], t: holNext(h), allday: true, c: h[3], ic: h[2], tag: S.tags.some(function (t) { return t[0] === 'life'; }) ? 'life' : '', rep: 'y', hol: h[0], made: Date.now() };
      S.items.push(it); save(); renderAll(); paintHols();
      var l = left(it); UI.toast(h[1] + (l.now ? ' is today' : ': ' + l.n + ' ' + l.w), { undo: function () { var i = S.items.indexOf(it); if (i >= 0) S.items.splice(i, 1); save(); renderAll(); paintHols(); } });
    }; });
  }
  $('#h-done').onclick = function () { UI.close('sh-hol'); };

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#s-hrs'), S.hrs);
    $$('#s-sort button').forEach(function (b) { var on = b.getAttribute('data-v') === S.sort; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $$('#s-wk button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.wk); });
    $('#s-tags').innerHTML = S.tags.map(function (t, i) { var n = S.items.filter(function (x) { return x.tag === t[0]; }).length; return '<button class="ui-row" type="button" data-rt="' + i + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(t[1]) + '</span></span><span class="ui-row-value">' + n + '</span></button>'; }).join('') + '<button class="ui-row" type="button" id="s-newtag"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add a group</span></span></button>';
    $$('#s-tags [data-rt]').forEach(function (b) { b.onclick = function () { openTag(+b.getAttribute('data-rt')); }; });
    $('#s-newtag').onclick = function () { openTag(-1); };
  }
  var tagAt = -1;
  function openTag(i) { tagAt = i; $('#t-t').textContent = i < 0 ? 'New group' : 'Group'; $('#t-name').value = i < 0 ? '' : S.tags[i][1]; $('#t-del-w').hidden = i < 0; UI.sheet('sh-tag'); }
  $('#t-cancel').onclick = function () { UI.close('sh-tag'); };
  $('#t-save').onclick = function () {
    var v = $('#t-name').value.trim().slice(0, 20); if (!v) { UI.need('#t-name', 'Give the group a name'); return; }
    if (tagAt < 0) S.tags.push([uid(), v]); else S.tags[tagAt][1] = v;
    save(); UI.close('sh-tag'); renderSet(); renderHome();
  };
  $('#t-del').onclick = function () {
    var t = S.tags[tagAt], was = JSON.parse(JSON.stringify(S)); S.tags.splice(tagAt, 1); S.items.forEach(function (x) { if (x.tag === t[0]) x.tag = ''; });
    save(); UI.close('sh-tag'); renderSet(); renderHome();
    UI.toast('Group deleted', { ms: 6000, undo: function () { S = was; save(); renderSet(); renderHome(); } });
  };
  $('#s-hrs').onclick = function () { S.hrs = !S.hrs; save(); renderSet(); renderHome(); };
  $$('#s-sort button').forEach(function (b) { b.onclick = function () { S.sort = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  $$('#set [data-hols]').forEach(function (b) { b.onclick = openHols; });
  $$('#s-wk button').forEach(function (b) { b.onclick = function () { S.wk = +b.getAttribute('data-v'); save(); renderSet(); }; });
  $('#s-copy').onclick = function () {
    var rows = [['Name', 'Date', 'Time', 'Repeats', 'Group', 'Note']].concat(S.items.map(function (i) { var d = new Date(i.up ? i.t : when(i)), tg = S.tags.filter(function (t) { return t[0] === i.tag; })[0]; return [i.n, ymd(d), i.allday ? '' : pad(d.getHours()) + ':' + pad(d.getMinutes()), i.up ? 'counting up since' : i.rep ? { y: 'yearly', m: 'monthly', w: 'weekly' }[i.rep] : '', tg ? tg[1] : '', i.note || '']; }));
    var text = rows.map(function (r) { return r.join('\\t'); }).join('\\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { UI.toast(S.items.length === 1 ? 'Copied your countdown' : 'Copied ' + S.items.length + ' countdowns'); }, function () { UI.toast('Could not copy here'); });
  };
  $('#s-wipe').onclick = function () { var old = JSON.parse(JSON.stringify(S)); S.items = []; save(); renderAll(); UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderAll(); } }); };
  $('#h-set').onclick = function () { renderSet(); UI.push('set'); };

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); if (UI.top() === 'cal') renderCal(); }
  $('#h-set').innerHTML = icon('settings'); $('#d-add').innerHTML = icon('add');
  $('#o-back').innerHTML = icon('back'); $('#c-prev').innerHTML = icon('back'); $('#c-next').innerHTML = icon('forward'); $('#o-share').innerHTML = icon('share');
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  setInterval(function () { if (UI.top() === 'home' && !document.hidden) renderHome(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  if (window.host && window.host.imported && !S.items.length) {
    try { window.host.imported.forEach(function (b) { (b.rows || []).forEach(function (r) { var t = new Date(r.date || r.when || '').getTime(); if (isFinite(t) && (r.name || r.title)) S.items.push({ id: uid(), n: String(r.name || r.title).slice(0, 40), t: t, allday: true, c: COLS[S.items.length % COLS.length], ic: 'calendar', tag: '', rep: '', made: Date.now() }); }); }); if (S.items.length) save(); } catch (e) { /* nothing brought in */ }
  }
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};