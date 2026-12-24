var e=`<!doctype html>
<!-- NAME: Calories
IDEA: Your day as a loaf of bread. Snap, say or search what you eat, and see what's left on the board.
SHORT: See what's left to eat today
PALETTE: #f6f2f5, #8a2250, #ffffff, #2b1620, #d0893c
MODEL: Cal AI, Lose It!, MyFitnessPal, Yazio -->
<html lang="en" data-seed="#8a2250" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-kit="1"
  data-pin="bg:#f6f2f5;surface:#ffffff;surface2:#ffffff;ink:#2b1620">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f2f5">
<title>Calories</title>
<script type="application/json" id="ui-features">
[
{
"id": "macros",
"label": "Protein, carbs and fat",
"say": "What is left of each, in ten crumbs under your calories",
"icon": "chart",
"hide": "#trio, #p-mac"
},
{
"id": "snap",
"label": "Snap your plate",
"say": "Take a photo of a meal and the AI reads it",
"icon": "camera",
"hide": "[data-opt=snap]"
},
{
"id": "barcode",
"label": "Scan barcodes",
"say": "Log packets and drinks from their barcode",
"icon": "search",
"hide": "[data-opt=code]"
},
{
"id": "water",
"label": "Water",
"say": "Glasses of water against a daily goal",
"icon": "drop",
"hide": "#water, [data-more=water], .ui-row:has(#s-w)"
},
{
"id": "exercise",
"label": "Exercise",
"say": "Log a walk or a run and eat it back",
"icon": "flame",
"hide": "[data-meal=x], [data-more=burn], .ui-row:has(#s-burn)"
},
{
"id": "progress",
"label": "Progress and weight",
"say": "Your weight, calories and averages over time",
"icon": "trend",
"hide": "[data-tab=prog], [data-more=weigh]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
/* First open (16 December): build your plan first */
#ob .ui-scroll { display: flex; }
.cl-ob { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: calc(var(--safe-top, 0px) + 28px) var(--side) 12px; text-align: center; }
.cl-ob-art { width: min(220px, 56vw); aspect-ratio: 1; }
.cl-ob-art svg { width: 100%; height: 100%; display: block; overflow: visible; }
.cl-ob h1 { margin: 10px 0 0; font: 800 32px/37px var(--ui-display); letter-spacing: -0.03em; text-wrap: balance; }
.cl-ob-sub { margin: 0; max-width: 310px; font: 400 17px/23px var(--ui-font); color: var(--ink2); text-wrap: pretty; }
.cl-ob-how { list-style: none; margin: 14px 0 0; padding: 0; width: 100%; max-width: 340px; display: flex; flex-direction: column; gap: 12px; text-align: left; }
.cl-ob-how li { display: flex; align-items: center; gap: 14px; font: 500 16px/21px var(--ui-font); }
.cl-ob-how b { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); box-shadow: var(--lift); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.cl-ob-foot { flex: none; padding: 10px var(--side) calc(var(--safe-bottom, 0px) + 14px); display: flex; flex-direction: column; gap: 4px; }
.cl-ob-foot .ui-btn.block { height: 54px; border-radius: 27px; font-size: 17px; }
.cl-ob-alt { display: flex; justify-content: center; gap: 4px; }
.cl-ob-alt .ui-btn { height: 44px; font-size: 16px; color: var(--ink2); }
@media (max-height: 700px) { .cl-ob { gap: 6px; padding-top: calc(var(--safe-top, 0px) + 14px); } .cl-ob-art { width: min(150px, 40vw); } .cl-ob h1 { font-size: 28px; line-height: 33px; margin-top: 4px; } .cl-ob-how { gap: 8px; margin-top: 8px; } }
@media (prefers-reduced-motion: no-preference) { .cl-ob-art .arc { animation: cl-ob-arc 1.1s cubic-bezier(.32, .72, 0, 1) .15s both; } }
@keyframes cl-ob-arc { from { stroke-dashoffset: 100; } }
:root { --pro: #e5484d; --carb: #e39a12; --fat: #3d86f0; --lift: 0 1px 2px rgba(17, 17, 17, .04), 0 8px 22px rgba(17, 17, 17, .06); --flame: #f26b1d; }
:root[data-dark] { --lift: none; }
.cl-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.cl-card { background: var(--surface); border-radius: var(--r-card); box-shadow: var(--lift); }
:root[data-dark] .cl-card, :root[data-dark] .ui-hero, :root[data-dark] .ui-mini { background: var(--surface); }
.ui-hero, .ui-mini { box-shadow: var(--lift); }

/* the top row: the name, the streak, settings */
.cl-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 8px; }
.cl-brand { display: flex; align-items: center; gap: 8px; min-width: 0; margin: 0; font: 800 26px/32px var(--ui-display); letter-spacing: -0.03em; }
.cl-brand span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cl-brand svg { width: 28px; height: 28px; flex: none; }
.cl-topacts { display: flex; align-items: center; gap: 8px; flex: none; }
.cl-streak { display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 0 12px 0 9px; border-radius: 999px; background: var(--surface); box-shadow: var(--lift); font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; transition: transform var(--t-tick) var(--ease); }
.cl-streak:active { transform: scale(.92); transition-duration: 60ms; }
.cl-streak svg { width: 20px; height: 20px; }
.cl-gear { width: 36px; height: 36px; box-shadow: var(--lift); }
.cl-gear svg.ui-i { width: 20px; height: 20px; }

/* the day being looked at */
.cl-dayrow { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 18px var(--side) 10px; }
.cl-dayrow h2 { margin: 0; font: 700 22px/28px var(--ui-display); letter-spacing: -0.02em; display: inline-flex; align-items: center; gap: 4px; }
.cl-dayrow h2 button { display: inline-flex; align-items: center; gap: 2px; }
.cl-dayrow h2 svg.ui-i { width: 18px; height: 18px; color: var(--ink3); }
.cl-dayrow .ui-navbtn { height: 30px; min-width: 0; padding: 0 2px; font-size: 15px; font-weight: 600; }

/* the big number and its ring */
.cl-heroa { margin: 0 var(--side); text-align: left; transition: transform var(--t-tick) var(--ease); }
.cl-heroa:active { transform: scale(.985); transition-duration: 80ms; }
.cl-heromain { min-width: 0; flex: 1; }
.cl-heromain .ui-hero-num { font-size: 48px; }
.cl-heromain .ui-hero-lab { color: var(--ink); font-weight: 600; }
.cl-heromain .ui-hero-lab.over { color: var(--warn); }
.cl-herosub { display: flex; gap: 16px; margin-top: 14px; font: 500 12px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.cl-herosub > span { display: flex; flex-direction: column; gap: 2px; min-width: 0; white-space: nowrap; }
.cl-herosub b { color: var(--ink); font: 700 15px/19px var(--ui-font); }
.cl-ring .ui-ring > svg circle.bar { stroke-width: inherit; }
.cl-ringic { width: 30px; height: 30px; color: var(--ink); }
.cl-goalset { display: flex; flex-direction: column; gap: 6px; }
.cl-goalset h3 { margin: 0; font: 700 22px/27px var(--ui-display); letter-spacing: -0.02em; }
.cl-goalset p { margin: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.cl-goalset .acts { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.cl-goalset .ui-btn { height: 40px; padding: 0 16px; font-size: 15px; }
.cl-dash { width: 92px; height: 92px; border-radius: 50%; border: 3px dashed var(--fill2); display: grid; place-items: center; color: var(--ink3); flex: none; }
.cl-dash svg.ui-i { width: 32px; height: 32px; }

/* protein, carbs, fat */
.cl-trio { margin: 10px var(--side) 0; }
.cl-trio .ui-mini { transition: transform var(--t-tick) var(--ease); }
.cl-trio .ui-mini:active { transform: scale(.96); transition-duration: 60ms; }
.cl-trio .ui-mini > span.over { color: var(--warn); }
.cl-mring { align-self: center; }
.cl-mring svg.cl-mi { width: 22px; height: 22px; }

/* water */
.cl-water { margin: 10px var(--side) 0; padding: 14px 14px 14px 16px; display: flex; align-items: center; gap: 12px; }
.cl-water .main { flex: 1; min-width: 0; }
.cl-water .main b { font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.cl-water .main b small { font-weight: 500; color: var(--ink2); font-size: 15px; }
.cl-water .main p { margin: 2px 0 0; font: 500 13px/16px var(--ui-font); color: var(--ink2); }
.cl-glasses { display: flex; gap: 3px; margin-top: 9px; flex-wrap: wrap; }
.cl-glasses svg { width: 17px; height: 22px; }
.cl-wbtn { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); flex: none; transition: transform var(--t-tick) var(--ease); }
.cl-wbtn:active { transform: scale(.88); transition-duration: 60ms; }
.cl-wbtn.add { background: #3d86f0; color: #fff; }
.cl-wbtn svg.ui-i { width: 20px; height: 20px; stroke-width: 2.2; }

/* meals */
.cl-secthead { display: flex; align-items: baseline; justify-content: space-between; padding: 28px var(--side) 10px; }
.cl-secthead h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.02em; }
.cl-secthead span { font: 500 13px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.cl-meals { display: flex; flex-direction: column; gap: 10px; padding: 0 var(--side); }
.cl-meal { overflow: hidden; }
.cl-mhead { display: flex; align-items: center; gap: 12px; padding: 12px 12px 12px 14px; }
.cl-mart { width: 42px; height: 42px; border-radius: 13px; flex: none; display: grid; place-items: center; }
.cl-mart svg { width: 30px; height: 30px; }
.cl-mmain { flex: 1; min-width: 0; }
.cl-mmain b { display: block; font: 600 17px/22px var(--ui-font); }
.cl-mmain span { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.cl-madd { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); flex: none; transition: transform var(--t-tick) var(--ease); }
.cl-madd:active { transform: scale(.86); transition-duration: 60ms; }
.cl-madd svg.ui-i { width: 20px; height: 20px; stroke-width: 2.2; }
.cl-items { border-top: .5px solid var(--line); }
.cl-item { display: flex; align-items: center; gap: 12px; padding: 10px 14px; background: var(--surface); width: 100%; text-align: left; min-height: 64px; }
.cl-item + .cl-item, .ui-swipe + .ui-swipe .cl-item { border-top: .5px solid var(--line); }
.cl-item:active { background: var(--fill); }
.cl-thumb { width: 46px; height: 46px; border-radius: 12px; flex: none; object-fit: cover; background: var(--fill); display: grid; place-items: center; color: var(--ink2); overflow: hidden; }
.cl-thumb svg.ui-i { width: 20px; height: 20px; }
.cl-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cl-imain { flex: 1; min-width: 0; }
.cl-imain b { display: block; font: 600 15px/20px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cl-imain span { display: flex; gap: 8px; margin-top: 3px; font: 500 12px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; }
.cl-imain span i { font-style: normal; display: inline-flex; align-items: center; gap: 3px; }
.cl-imain span i::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.cl-imain span i.p { color: color-mix(in oklab, var(--pro) 70%, var(--ink)); } .cl-imain span i.c { color: color-mix(in oklab, var(--carb) 70%, var(--ink)); } .cl-imain span i.f { color: color-mix(in oklab, var(--fat) 70%, var(--ink)); }
.cl-imain span i.p::after, .cl-imain span i.c::after, .cl-imain span i.f::after { content: none; }
.cl-ikcal { font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; flex: none; text-align: right; }
.cl-ikcal small { display: block; font: 500 11px/14px var(--ui-font); color: var(--ink3); }
.cl-again { display: flex; align-items: center; gap: 10px; width: 100%; padding: 11px 14px; border-top: .5px solid var(--line); font: 600 15px/20px var(--ui-font); color: var(--ink); text-align: left; }
.cl-again:active { background: var(--fill); }
.cl-again svg.ui-i { width: 18px; height: 18px; color: var(--ink2); }
.cl-again span { margin-left: auto; font-weight: 500; color: var(--ink2); font-variant-numeric: tabular-nums; }
.cl-ui-pending .cl-imain b { color: var(--ink2); }
.cl-shimmer { background: linear-gradient(90deg, var(--fill) 0%, var(--fill2) 50%, var(--fill) 100%); background-size: 200% 100%; animation: cl-sh 1.2s linear infinite; border-radius: 6px; }
@keyframes cl-sh { from { background-position: 100% 0; } to { background-position: -100% 0; } }

/* the first meal of a day */
.cl-start { margin: 0 var(--side) 10px; padding: 20px 18px 18px; display: flex; align-items: center; gap: 16px; }
.cl-start svg.art { width: 84px; height: 84px; flex: none; }
.cl-start b { display: block; font: 700 17px/22px var(--ui-font); }
.cl-start p { margin: 4px 0 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }

/* the log menu */
.cl-optart { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; }
.cl-optart svg { width: 30px; height: 30px; }
.ui-opt[disabled] { opacity: .45; }
.cl-recent { display: flex; gap: 8px; overflow-x: auto; padding: 2px var(--side) 6px; scrollbar-width: none; }
.cl-recent::-webkit-scrollbar { display: none; }
.cl-rchip { flex: none; display: flex; align-items: center; gap: 8px; max-width: 220px; height: 44px; padding: 0 8px 0 14px; border-radius: 999px; background: var(--bg); font: 600 14px/18px var(--ui-font); transition: transform var(--t-tick) var(--ease); }
:root[data-dark] .cl-rchip { background: var(--fill); }
.cl-rchip:active { transform: scale(.95); transition-duration: 60ms; }
.cl-rchip span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cl-rchip small { color: var(--ink2); font-weight: 500; font-variant-numeric: tabular-nums; }
.cl-rchip i { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); flex: none; }
.cl-rchip i svg.ui-i { width: 16px; height: 16px; stroke-width: 2.4; }
.cl-sublabel { padding: 22px var(--side) 8px; font: 600 13px/18px var(--ui-font); color: var(--ink2); }

/* reading a photo or words: the estimate */
.cl-shot { position: relative; margin: 6px var(--side) 0; height: 140px; border-radius: 20px; overflow: hidden; background: var(--fill); }
.cl-shot img { width: 100%; height: 100%; object-fit: cover; display: block; }
.cl-shot .scan { position: absolute; left: 0; right: 0; height: 60px; top: -60px; background: linear-gradient(180deg, transparent, rgba(255, 255, 255, .55)); border-bottom: 2px solid #fff; animation: cl-scan 1.6s var(--ease) infinite; }
.cl-shot .corners { position: absolute; inset: 14px; }
.cl-shot .corners i { position: absolute; width: 26px; height: 26px; border: 3px solid #fff; }
.cl-shot .corners i:nth-child(1) { top: 0; left: 0; border-right: 0; border-bottom: 0; border-top-left-radius: 10px; }
.cl-shot .corners i:nth-child(2) { top: 0; right: 0; border-left: 0; border-bottom: 0; border-top-right-radius: 10px; }
.cl-shot .corners i:nth-child(3) { bottom: 0; left: 0; border-right: 0; border-top: 0; border-bottom-left-radius: 10px; }
.cl-shot .corners i:nth-child(4) { bottom: 0; right: 0; border-left: 0; border-top: 0; border-bottom-right-radius: 10px; }
@keyframes cl-scan { 0% { top: -60px; } 100% { top: 100%; } }
@media (prefers-reduced-motion: reduce) { .cl-shot .scan { animation: none; top: 40%; opacity: .5; } .cl-shimmer { animation: none; } }
.cl-busy { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 28px var(--side) 8px; text-align: center; }
.cl-busy b { font: 600 17px/22px var(--ui-font); }
.cl-busy p { margin: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.cl-spin { width: 28px; height: 28px; border-radius: 50%; border: 3px solid var(--fill2); border-top-color: var(--ink); animation: cl-spin .8s linear infinite; }
@keyframes cl-spin { to { transform: rotate(360deg); } }
.cl-esttop { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: 18px var(--side) 4px; }
.cl-esttop .ui-bignum { font-size: 46px; }
.cl-esttop .ui-bignum small { font: 600 18px/1 var(--ui-font); color: var(--ink2); letter-spacing: 0; margin-left: 4px; }
.cl-macros { display: flex; gap: 6px; flex-wrap: wrap; padding: 6px var(--side) 0; }
.cl-mchip { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 11px; border-radius: 999px; background: var(--bg); font: 600 13px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
:root[data-dark] .cl-mchip { background: var(--fill); }
.cl-mchip::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--k, var(--ink)); }
.cl-sure { display: flex; align-items: center; gap: 8px; margin: 12px var(--side) 0; padding: 10px 12px; border-radius: 12px; background: var(--bg); font: 500 13px/18px var(--ui-font); color: var(--ink2); }
:root[data-dark] .cl-sure { background: var(--fill); }
.cl-sure svg.ui-i { width: 18px; height: 18px; flex: none; }
.cl-parts { margin: 14px var(--side) 0; border-radius: 16px; overflow: hidden; background: var(--bg); }
:root[data-dark] .cl-parts { background: var(--fill); }
.cl-part { display: grid; grid-template-columns: minmax(0, 1fr) 66px 70px 30px; gap: 8px; align-items: center; padding: 10px 8px 10px 14px; }
.cl-part + .cl-part { border-top: .5px solid var(--line); }
.cl-part input { min-width: 0; width: 100%; border: 0; outline: 0; background: transparent; font: 400 16px/22px var(--ui-font); color: var(--ink); padding: 4px 0; }
/* a food's name has its own line: "Wholemeal toast with butter" was cut in half beside its numbers (22 December 2026) */
.cl-part input[data-f=name] { grid-column: 1 / -1; }
.cl-part input[data-f=g] { grid-column: 2; }
.cl-part input.n { text-align: right; font-variant-numeric: tabular-nums; background: var(--surface); border-radius: 8px; padding: 6px 8px; }
:root[data-dark] .cl-part input.n { background: var(--bg); }
.cl-part .unit { font: 500 12px/14px var(--ui-font); color: var(--ink3); text-align: right; margin-top: 2px; }
.cl-part .x { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: var(--ink3); }
.cl-part .x svg.ui-i { width: 16px; height: 16px; }
.cl-parthead { display: grid; grid-template-columns: minmax(0, 1fr) 66px 70px 30px; gap: 8px; padding: 12px 8px 4px 14px; font: 600 12px/16px var(--ui-font); color: var(--ink3); }
.cl-parthead span:nth-child(2), .cl-parthead span:nth-child(3) { text-align: right; }
.cl-addpart { display: flex; align-items: center; gap: 8px; width: 100%; padding: 12px 14px; border-top: .5px solid var(--line); color: var(--ink); font: 600 15px/20px var(--ui-font); }
.cl-addpart svg.ui-i { width: 18px; height: 18px; }
.cl-mealpick { padding: 18px var(--side) 0; }
.cl-mealpick .ui-chips { flex-wrap: wrap; }
.cl-namefield { margin: 14px var(--side) 0; }
.cl-namefield .ui-list { margin: 0; }

/* search and amounts */
.cl-sres { margin-top: 6px; }
.cl-frow { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px var(--side); text-align: left; }
.cl-frow:active { background: var(--fill); }
.cl-frow + .cl-frow { box-shadow: inset 0 .5px 0 var(--line); }
.cl-fmain { flex: 1; min-width: 0; }
.cl-fmain b { display: block; font: 600 15px/20px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cl-fmain span { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.cl-fplus { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); flex: none; transition: transform var(--t-tick) var(--ease); }
.cl-fplus:active { transform: scale(.86); transition-duration: 60ms; }
.cl-fplus svg.ui-i { width: 18px; height: 18px; stroke-width: 2.4; }
.cl-fstar { width: 34px; height: 34px; display: grid; place-items: center; color: var(--ink3); flex: none; }
.cl-fstar.on { color: #e9a400; }
.cl-credit { padding: 14px var(--side) 0; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.cl-again { display: block; width: 100%; min-height: 56px; background: none; border: 0; }
.cl-note { padding: 18px var(--side); font: 400 15px/20px var(--ui-font); color: var(--ink2); text-align: center; }
.cl-amtsub { padding: 2px var(--side) 0; text-align: center; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.cl-amt { display: flex; align-items: center; justify-content: center; gap: 10px; }
.cl-amt .ui-seg { width: auto; }
.cl-quick { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; padding: 12px var(--side) 0; }
.cl-macin { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 12px var(--side) 0; }
.cl-macin label { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 14px; background: var(--bg); font: 600 12px/16px var(--ui-font); color: var(--ink2); }
:root[data-dark] .cl-macin label { background: var(--fill); }
.cl-macin label i { font-style: normal; display: inline-flex; align-items: center; gap: 6px; }
.cl-macin label i::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--k); }
.cl-macin input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; font: 700 20px/26px var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; padding: 0; }

/* progress */
.cl-ptitle { padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.cl-seg { padding: 14px var(--side) 0; }
.cl-panel { margin: 12px var(--side) 0; padding: 16px; }
.cl-phead { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.cl-phead h3 { margin: 0; font: 700 17px/22px var(--ui-font); }
.cl-phead span { font: 500 13px/16px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.cl-phead .ui-btn { height: 32px; padding: 0 12px; font-size: 14px; }
.cl-wnow { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
.cl-wnow b { font: 700 34px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.cl-delta { font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink2); }
.cl-delta.good { color: var(--good); }
.cl-wfigs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 14px; padding-top: 12px; border-top: .5px solid var(--line); }
.cl-wfigs div + div { border-left: .5px solid var(--line); padding-left: 12px; }
.cl-wfigs b { display: block; font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.cl-wfigs span { font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.cl-pempty { display: flex; align-items: center; gap: 14px; }
.cl-pempty svg.art { width: 70px; height: 70px; flex: none; }
.cl-pempty p { margin: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.cl-mbars { display: flex; flex-direction: column; gap: 14px; }
.cl-mbar .top { display: flex; justify-content: space-between; font: 600 14px/18px var(--ui-font); margin-bottom: 7px; font-variant-numeric: tabular-nums; }
.cl-mbar .top span { color: var(--ink2); font-weight: 500; }
.cl-mbar .ui-progress { height: 8px; border-radius: 4px; }
.cl-mbar .ui-progress > i { background: var(--k); border-radius: 4px; }
.cl-streakp { display: flex; align-items: center; gap: 14px; }
.cl-streakp svg.art { width: 58px; height: 58px; flex: none; }
.cl-streakp b { display: block; font: 700 22px/27px var(--ui-display); letter-spacing: -0.02em; }
.cl-streakp p { margin: 2px 0 0; font: 400 14px/18px var(--ui-font); color: var(--ink2); }
#p-dots { --dots: var(--flame); --dots-ink: #fff; --dots-w: 28px; margin-top: 14px; }
.ui-mile { --dots: var(--flame); }
.cl-bmi b { font: 700 30px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.cl-streakp .cl-fl { width: 58px; height: 58px; border-radius: 18px; display: grid; place-items: center; flex: none; background: color-mix(in srgb, #f26b1d 12%, var(--surface)); }
.cl-streakp .cl-fl svg { width: 34px; height: 34px; }
.cl-set .ui-section-head h3 { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 0; }

/* foods */
.cl-fsearch { padding: 12px 0 0; }
.cl-fsearch .ui-search { margin: 0 var(--side); }
.cl-flist { margin: 12px var(--side) 0; overflow: hidden; }
.cl-flist .cl-frow { padding-left: 14px; padding-right: 10px; background: var(--surface); }
.cl-flist .cl-frow + .cl-frow, .cl-flist .ui-swipe + .ui-swipe .cl-frow { box-shadow: inset 0 .5px 0 var(--line); }
.cl-fempty { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 8px; padding: 40px 32px 10px; }
.cl-fempty svg.art { width: 120px; height: 100px; margin-bottom: 8px; }
.cl-fempty b { font: 700 20px/25px var(--ui-display); letter-spacing: -0.02em; }
.cl-fempty p { margin: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); max-width: 290px; }

/* the goal, worked out */
.cl-steps { padding: 6px var(--side) 0; }
.cl-steps h3 { margin: 6px 0 4px; font: 700 24px/30px var(--ui-display); letter-spacing: -0.02em; }
.cl-steps > p { margin: 0 0 16px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.cl-choice { display: flex; align-items: center; gap: 14px; width: 100%; padding: 15px 16px; border-radius: 16px; background: var(--bg); text-align: left; margin-bottom: 10px; box-shadow: inset 0 0 0 1.5px transparent; transition: box-shadow var(--t-tick) linear, transform var(--t-tick) var(--ease); }
:root[data-dark] .cl-choice { background: var(--fill); }
.cl-choice:active { transform: scale(.98); transition-duration: 60ms; }
.cl-choice.on { box-shadow: inset 0 0 0 2px var(--accent); }
.cl-choice .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--surface); flex: none; }
.cl-choice .ic svg { width: 26px; height: 26px; }
.cl-choice b { display: block; font: 600 16px/21px var(--ui-font); }
.cl-choice small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.cl-choice .tag { margin-left: auto; flex: none; }
.cl-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.cl-fields label, .cl-field1 { display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 14px; background: var(--bg); font: 600 12px/16px var(--ui-font); color: var(--ink2); }
:root[data-dark] .cl-fields label, :root[data-dark] .cl-field1 { background: var(--fill); }
.cl-fields input, .cl-field1 input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; font: 700 20px/26px var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; padding: 0; }
.cl-fields .two { display: flex; align-items: baseline; gap: 4px; }
.cl-fields .two input { width: 3ch; flex: 1; }
.cl-fields .two em { font-style: normal; font-weight: 600; color: var(--ink3); font-size: 14px; }
.cl-full { grid-column: 1 / -1; }
.cl-result { text-align: center; padding: 10px 0 0; }
.cl-result .ui-bignum { font-size: 60px; }
.cl-result p { margin: 6px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.cl-result .cl-macros { justify-content: center; padding-top: 14px; }
.cl-why { margin-top: 16px; padding: 12px 14px; border-radius: 14px; background: var(--bg); font: 400 14px/19px var(--ui-font); color: var(--ink2); text-align: left; }
:root[data-dark] .cl-why { background: var(--fill); }
.cl-stepbar { display: flex; gap: 4px; padding: 0 var(--side) 6px; }
.cl-stepbar i { flex: 1; height: 4px; border-radius: 2px; background: var(--fill); transition: background var(--t-row) linear; }
.cl-stepbar i.on { background: var(--accent); }
.cl-sheetbar { padding: 14px var(--side) calc(10px + var(--safe-bottom)); display: flex; gap: 10px; }
.cl-sheetbar .ui-btn { flex: 1; }
#say .cl-sheetbar { position: sticky; bottom: 0; background: var(--bg); } /* on a short phone the button was cut by the bottom of the screen (22 December 2026) */

/* settings */
.cl-set .ui-row-value { font-variant-numeric: tabular-nums; }
.cl-set .ui-seg { width: auto; min-width: 150px; }
.cl-foot { padding: 14px calc(var(--side) + 4px) 0; font: 400 13px/18px var(--ui-font); color: var(--ink3); }
.cl-iacts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 20px var(--side) 12px; }
.cl-iacts button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 74px; padding: 10px 6px; border-radius: 16px; background: var(--fill); color: var(--ink); font: 600 13px/16px var(--ui-font); text-align: center; }
.cl-iacts button svg.ui-i { width: 22px; height: 22px; color: var(--accent); }
.cl-iacts button.on svg.ui-i { color: #e9a400; }
.cl-iacts button.bad, .cl-iacts button.bad svg.ui-i { color: var(--bad); }
.cl-iacts button:active { transform: scale(.96); }
/* the small way to where a fact comes from: as high as a finger, in line with the words above it */
.cl-srcb { display: block; min-height: 44px; margin: 0 0 -8px; padding: 0 12px 0 0; font: 600 14px/19px var(--ui-font); color: var(--accent); }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root { --pro: #b3324a; --carb: #c98a1b; --fat: #4c7a5d; --lift: none; --flame: #c2661c; --bd: #cfab84; }
:root[data-dark] { --pro: #e56a80; --carb: #e0a63e; --fat: #7fb294; --bd: #6d4d31; }
.cl-top { padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.cl-name { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); } /* the bar above the app says its name; here the day is the title */
.cl-dayrow { padding: 0; min-width: 0; }
.cl-dayrow h2 { font: 800 34px/41px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; }
.cl-top:has(#to-today:not([hidden])) h2 { font-size: 24px; letter-spacing: -0.025em; }
.cl-top:has(#to-today:not([hidden])) .cl-streak { display: none; }
.cl-topacts .ui-navbtn { font-size: 16px; font-weight: 600; padding: 0 4px; }
.cl-topacts { gap: 0; margin-right: -4px; }
.cl-topacts > button { min-width: 44px; height: 44px; justify-content: center; } /* 44 points each, side by side (24 December 2026) */
.cl-streak { background: none; padding: 0 6px; font: 600 15px/1 var(--ui-font); color: var(--ink2); }
.cl-gear { background: none; }
/* the number, and the loaf on its board across the page */
#hero .ui-hero { display: block; background: none; box-shadow: none; padding: 14px 0 0; border-radius: 0; }
.cl-heromain { display: block; }
.cl-heromain .ui-hero-num { display: inline; font: 800 60px/1 var(--ui-display); letter-spacing: -0.045em; color: var(--accent); }
.cl-heromain .ui-hero-lab { display: inline; margin: 0 0 0 9px; font: 600 17px/22px var(--ui-font); color: var(--ink); }
.cl-herosub { gap: 18px; margin-top: 8px; font: 500 15px/20px var(--ui-font); }
.cl-herosub > span { flex-direction: row; gap: 5px; }
.cl-herosub b { font: 600 15px/20px var(--ui-font); }
.cl-board { display: block; margin-top: 10px; }
.cl-loaf { display: block; width: 100%; height: auto; overflow: visible; }
.cl-loaf .bd { fill: var(--bd); }
.cl-goalset { max-width: 330px; }
/* protein, carbs and fat, on the page itself */
.cl-trio { margin-top: 18px; gap: 18px; }
.cl-trio .ui-mini, :root[data-dark] .cl-trio .ui-mini { background: none; box-shadow: none; padding: 0; gap: 2px; border-radius: 0; }
.cl-crumbs { display: grid; grid-template-columns: repeat(5, 9px); gap: 5px 6px; margin-top: 8px; }
.cl-crumbs i { width: 9px; height: 9px; border-radius: 50%; background: var(--fill2); }
.cl-crumbs i:nth-child(3n) { border-radius: 46% 54% 58% 42%; }
.cl-crumbs i.on { background: var(--k); }
/* the last seven days, each a small slice with as much of it as was eaten */
#week { margin: 26px var(--side) 0; padding: 10px 6px 8px; background: var(--surface); border-radius: var(--r-card); }
.ui-wring { width: 34px; height: 40px; place-items: start center; }
.ui-wring i { height: 32px; display: grid; place-items: center; }
.ui-wday .ui-wring::before { inset: 0 1px auto; height: 32px; }
.ui-wday.sel .ui-wring::before { content: none; }
.ui-wday.sel .ui-wring i { width: 32px; border-radius: 50%; background: var(--accent); }
.ui-wring::after { content: ""; position: absolute; left: 5px; right: 5px; bottom: 0; height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--line-c, var(--accent)) var(--part, 0%), var(--fill2) var(--part, 0%)); }
.ui-wday .ui-wring svg:not(.ui-i) { display: none; }
.ui-wday.none .ui-wring::after { opacity: .5; }
.cl-ob { gap: 12px; }
.cl-ob-art { width: min(360px, 90vw); aspect-ratio: auto; margin-bottom: 26px; }
.cl-ob-how { gap: 20px; margin-top: 30px; }
@media (max-height: 700px) { .cl-ob-art { width: min(270px, 70vw); margin-bottom: 14px; } .cl-ob-how { gap: 14px; margin-top: 16px; } }
/* the button at the foot is a word, not a round plus */
.ui-screen .ui-fab.in-bar { width: auto; height: 44px; padding: 0 17px 0 12px; display: flex; align-items: center; gap: 5px; border-radius: 22px; font: 600 16px/1 var(--ui-font); bottom: calc(9px + var(--safe-bottom)); }
html .ui-screen .ui-fab.in-bar { box-shadow: none; }
.ui-fab.in-bar svg.ui-i { width: 20px; height: 20px; }
.ui-screen:has(> .ui-fab.in-bar) > .ui-tabbar { padding-right: 124px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- First open: build your plan -->
  <section class="ui-screen" id="ob" hidden>
    <div class="ui-scroll">
      <div class="cl-ob">
        <div class="cl-ob-art" id="ob-art"></div>
        <h1>Let's build your plan</h1>
        <p class="cl-ob-sub">A few questions about you, and it works out how much to eat in a day.</p>
        <ol class="cl-ob-how">
          <li><b>1</b><span>Answer a few questions to build your plan</span></li>
          <li><b>2</b><span>Snap, say or search what you eat</span></li>
          <li><b>3</b><span>See what's left for today</span></li>
        </ol>
      </div>
    </div>
    <div class="cl-ob-foot">
      <button class="ui-btn block" type="button" id="ob-go">Build my plan</button>
      <div class="cl-ob-alt"><button class="ui-btn plain" type="button" id="ob-mine">I know my numbers</button><button class="ui-btn plain" type="button" id="ob-later">Later</button></div>
    </div>
  </section>

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <header class="ui-nav float" id="home-nav">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title" id="home-navt">Today</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll" id="home-scroll">
      <div class="cl-in">
        <div class="cl-top">
          <div class="cl-dayrow"><h1 class="cl-name"><span data-appname>Calories</span></h1><h2 class="ui-largetitle"><button type="button" id="day-pick"><span id="day-name">Today</span><span data-i="down"></span></button></h2></div>
          <div class="cl-topacts">
            <button class="ui-navbtn" type="button" id="to-today" hidden>Today</button>
            <button class="cl-streak" type="button" id="streak" aria-label="Your streak"></button>
            <button class="ui-roundbtn cl-gear" type="button" id="open-set" aria-label="Settings"></button>
          </div>
        </div>
        <div id="hero"></div>
        <div class="cl-trio ui-trio" id="trio"></div>
        <div id="week"></div>
        <div class="cl-secthead"><h2>Meals</h2><span id="meals-sum"></span></div>
        <div id="start"></div>
        <div class="cl-meals" id="meals"></div>
        <div class="cl-water cl-card" id="water"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="ui-fab in-bar" type="button" id="fab" aria-label="Log food"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
      <button class="ui-tab" type="button" data-tab="foods"><span data-ti="fork"></span>Foods</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title">Progress</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="cl-in">
        <div class="cl-ptitle"><h1 class="ui-largetitle">Progress</h1></div>
        <div class="cl-seg"><div class="ui-seg" id="range"><button type="button" data-v="7">7 days</button><button type="button" data-v="30">30 days</button><button type="button" data-v="90">90 days</button><button type="button" data-v="365">Year</button></div></div>
        <div class="cl-panel cl-card" id="p-weight"></div>
        <div class="cl-panel cl-card" id="p-kcal"></div>
        <div class="cl-panel cl-card" id="p-mac"></div>
        <div class="cl-panel cl-card" id="p-streak"></div>
        <div class="cl-panel cl-card" id="p-bmi"></div>
        <div style="height:24px"></div>
      </div>
    </div>
    <button class="ui-fab in-bar" type="button" data-fab aria-label="Log food"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
      <button class="ui-tab" type="button" data-tab="foods"><span data-ti="fork"></span>Foods</button>
    </nav>
  </section>

  <!-- Foods -->
  <section class="ui-screen has-tabbar" id="foods" hidden>
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title">Foods</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-create aria-label="Create a food"></button></div>
    </header>
    <div class="ui-scroll">
      <div class="cl-in">
        <div class="ui-titlebar"><h1 class="ui-largetitle">Foods</h1><div class="acts"><button class="ui-roundbtn" type="button" data-create aria-label="Create a food"></button></div></div>
        <div class="cl-fsearch"><label class="ui-search"><span data-i="search"></span><input id="f-q" type="search" placeholder="Search your foods" autocomplete="off" enterkeyhint="search"></label></div>
        <div class="cl-seg"><div class="ui-seg" id="f-tab"><button type="button" data-v="recent">Recent</button><button type="button" data-v="saved">Saved</button><button type="button" data-v="mine">Made by you</button></div></div>
        <div id="f-body"></div>
        <div style="height:24px"></div>
      </div>
    </div>
    <button class="ui-fab in-bar" type="button" data-fab aria-label="Log food"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="home"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
      <button class="ui-tab on" type="button" data-tab="foods"><span data-ti="fork"></span>Foods</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your food log stays on this phone" hidden>
    <header class="ui-nav" id="set-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Settings</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="cl-in cl-set">
        <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your goal</h3></div><div class="ui-list" id="s-goal"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Units</h3></div><div class="ui-list" id="s-units"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Counting</h3></div><div class="ui-list" id="s-count"></div><p class="ui-section-foot ui-footnote">When it's on, calories you burn are added to what's left for the day.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your log</h3></div><div class="ui-list" id="s-data"></div></div>
        <p class="cl-foot">Food data: Open Food Facts. Meals read from a photo or your words are estimated by AI, so check them before you log them. Goals, BMI and calories burned are estimates, not medical advice.</p>
        <div style="height:24px"></div>
      </div>
    </div>
  </section>

</div>

<!-- what to log -->
<div class="ui-sheet" id="log" hidden role="dialog" aria-label="Log food">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="log-title">Log food</h2><button class="ui-navbtn" type="button" data-close="log">Done</button></div>
  <div class="ui-sheet-body">
    <div class="ui-optgrid" id="log-opts"></div>
    <div id="log-recent-wrap"><div class="cl-sublabel">Log again</div><div class="cl-recent" id="log-recent"></div></div>
    <div class="ui-section" style="margin-top:18px"><div class="ui-list" id="log-more"></div></div>
  </div>
</div>

<!-- describe a meal in words -->
<div class="ui-sheet full" id="say" hidden role="dialog" aria-label="Describe what you ate">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="say">Cancel</button><h2>Describe it</h2><span></span></div>
  <div class="ui-sheet-body">
    <div class="ui-pad"><div class="ui-list" style="border-radius:16px"><label class="ui-row" style="align-items:flex-start;min-height:132px"><textarea id="say-in" rows="4" maxlength="400" placeholder="Two eggs on toast and a flat white"></textarea></label></div></div>
    <p class="ui-footnote ui-pad" style="margin-top:8px">Say what and how much, as you'd tell a friend. Tap the microphone on your keyboard to speak it.</p>
    <div class="cl-sublabel">Or start from</div>
    <div class="ui-pad"><div class="ui-chips" id="say-eg" style="flex-wrap:wrap"></div></div>
    <div class="cl-sheetbar"><button class="ui-btn block" type="button" id="say-go" disabled>Work it out</button></div>
  </div>
</div>

<!-- the estimate, to check before logging -->
<div class="ui-sheet full" id="est" hidden role="dialog" aria-label="Check your meal">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="est">Cancel</button><h2 id="est-title">Your meal</h2><span></span></div>
  <div class="ui-sheet-body" id="est-body"></div>
</div>

<!-- search foods -->
<div class="ui-sheet full" id="find" hidden role="dialog" aria-label="Search foods">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="find">Cancel</button><h2>Search foods</h2><span></span></div>
  <div class="ui-sheet-body">
    <label class="ui-search"><span data-i="search"></span><input id="find-q" type="search" placeholder="Porridge, a chicken wrap, crisps" autocomplete="off" enterkeyhint="search"></label>
    <div id="find-body"></div>
  </div>
</div>

<!-- how much -->
<div class="ui-sheet" id="amt" hidden role="dialog" aria-label="How much">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="amt">Cancel</button><h2 id="amt-title">How much?</h2><button class="ui-navbtn strong" type="button" id="amt-add">Add</button></div>
  <div class="ui-sheet-body" id="amt-body"></div>
</div>

<!-- a barcode -->
<div class="ui-sheet" id="code" hidden role="dialog" aria-label="Scan a barcode">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="code">Cancel</button><h2>Barcode</h2><span></span></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" id="code-photo-wrap"><button class="ui-btn block" type="button" id="code-photo"><span data-i="camera"></span>Take a photo of the barcode</button></div>
    <div class="cl-sublabel" id="code-or">Or type the numbers under it</div>
    <div class="ui-pad"><div class="ui-list" style="border-radius:14px"><label class="ui-row"><input enterkeyhint="done" id="code-in" inputmode="numeric" pattern="[0-9]*" maxlength="14" placeholder="5000159461122" autocomplete="off"></label></div></div>
    <div class="cl-sheetbar"><button class="ui-btn tinted block" type="button" id="code-go" disabled>Look it up</button></div>
    <p class="cl-credit" id="code-msg"></p>
  </div>
</div>

<!-- quick add -->
<div class="ui-sheet" id="quick" hidden role="dialog" aria-label="Quick add">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="quick">Cancel</button><h2>Quick add</h2><button class="ui-navbtn strong" type="button" id="q-add" disabled>Add</button></div>
  <div class="ui-sheet-body">
    <div class="ui-bigfield"><input enterkeyhint="done" id="q-kcal" inputmode="numeric" placeholder="0" maxlength="5"><span data-eu>kcal</span></div>
    <div class="ui-pad" style="margin-top:8px"><div class="ui-list" style="border-radius:14px"><label class="ui-row"><input enterkeyhint="done" id="q-name" maxlength="60" placeholder="What was it? (optional)" autocomplete="off"></label></div></div>
    <div class="cl-macin"><label style="--k:var(--pro)"><i>Protein g</i><input enterkeyhint="done" id="q-p" inputmode="decimal" placeholder="0"></label><label style="--k:var(--carb)"><i>Carbs g</i><input enterkeyhint="done" id="q-c" inputmode="decimal" placeholder="0"></label><label style="--k:var(--fat)"><i>Fat g</i><input enterkeyhint="done" id="q-f" inputmode="decimal" placeholder="0"></label></div>
    <div class="cl-mealpick"><div class="ui-chips" id="q-meal"></div></div>
  </div>
</div>

<!-- exercise -->
<div class="ui-sheet" id="burn" hidden role="dialog" aria-label="Exercise">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="burn">Cancel</button><h2>Exercise</h2><button class="ui-navbtn strong" type="button" id="b-add">Add</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad"><div class="ui-chips" id="b-kind" style="flex-wrap:wrap"></div></div>
    <div class="cl-macin" style="grid-template-columns:1fr 1fr;padding-top:16px"><label style="--k:var(--ink3)"><i>Minutes</i><input enterkeyhint="done" id="b-min" inputmode="numeric" maxlength="4" value="30"></label><label style="--k:var(--flame)"><i>Calories burned</i><input enterkeyhint="done" id="b-kcal" inputmode="numeric" maxlength="5"></label></div>
    <p class="ui-footnote ui-pad" style="margin-top:10px" id="b-note"></p>
  </div>
</div>

<!-- weight -->
<div class="ui-sheet" id="weigh" hidden role="dialog" aria-label="Log your weight">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="weigh">Cancel</button><h2>Your weight</h2><button class="ui-navbtn strong" type="button" id="w-save" disabled>Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-bigfield" id="w-fields"></div>
    <div class="ui-pad" style="margin-top:12px"><div class="ui-chips" id="w-when" style="justify-content:center"><button class="ui-chip" type="button" data-v="0">Today</button><button class="ui-chip" type="button" data-v="1">Yesterday</button><button class="ui-chip" type="button" data-v="pick">Pick a day</button></div></div>
    <div class="ui-pad" style="margin-top:12px" id="w-date-wrap" hidden><input class="ui-input" id="w-date" type="date"></div>
  </div>
</div>

<!-- an item already logged -->
<div class="ui-sheet full" id="item" hidden role="dialog" aria-label="Food">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="item">Cancel</button><h2>Edit</h2><button class="ui-navbtn strong" type="button" id="i-save">Save</button></div>
  <div class="ui-sheet-body" id="item-body"></div>
</div>

<!-- create a food -->
<div class="ui-sheet full" id="make" hidden role="dialog" aria-label="Create a food">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="make">Cancel</button><h2>New food</h2><button class="ui-navbtn strong" type="button" id="m-save" disabled>Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-section" style="margin-top:6px"><div class="ui-list"><label class="ui-row"><input enterkeyhint="done" id="m-name" maxlength="60" placeholder="Name, like Mum's lasagne" autocomplete="off"></label><label class="ui-row"><input enterkeyhint="done" id="m-serv" maxlength="30" placeholder="A serving, like 1 slice or 1 bowl" autocomplete="off"></label></div></div>
    <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">In one serving</h3></div>
      <div class="cl-macin" style="grid-template-columns:repeat(2,minmax(0,1fr));padding-top:0"><label style="--k:var(--ink)"><i>Calories <span data-eu>kcal</span></i><input enterkeyhint="done" id="m-kcal" inputmode="numeric" placeholder="0"></label><label style="--k:var(--pro)"><i>Protein g</i><input enterkeyhint="done" id="m-p" inputmode="decimal" placeholder="0"></label><label style="--k:var(--carb)"><i>Carbs g</i><input enterkeyhint="done" id="m-c" inputmode="decimal" placeholder="0"></label><label style="--k:var(--fat)"><i>Fat g</i><input enterkeyhint="done" id="m-f" inputmode="decimal" placeholder="0"></label></div>
    </div>
  </div>
</div>

<!-- the daily goal -->
<div class="ui-sheet full" id="goal" hidden role="dialog" aria-label="Your daily goal">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="g-back">Cancel</button><h2 id="g-title">Your goal</h2><span></span></div>
  <div class="cl-stepbar" id="g-bar"></div>
  <div class="ui-sheet-body" id="g-body"></div>
  <div class="cl-sheetbar" id="g-foot"></div>
</div>

<!-- pick a day -->
<div class="ui-sheet" id="days" hidden role="dialog" aria-label="Pick a day">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Go to a day</h2><button class="ui-navbtn" type="button" data-close="days">Done</button></div>
  <div class="ui-sheet-body"><div id="days-cal" style="padding-top:6px"></div><p class="ui-footnote ui-pad" style="margin-top:10px;text-align:center">Filled days hit their goal; light ones have something logged.</p></div>
</div>

<!-- copy the log -->
<div class="ui-sheet full" id="out" hidden role="dialog" aria-label="Your log">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Your log</h2><button class="ui-navbtn strong" type="button" data-close="out">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad">Every food you've logged, one line each, ready to paste into a spreadsheet.</p><div class="ui-pad" style="margin-top:10px"><textarea class="ui-input" id="out-text" rows="14" readonly style="width:100%;font:400 12px/16px ui-monospace,Menlo,monospace;resize:none"></textarea></div><div class="cl-sheetbar"><button class="ui-btn block" type="button" id="out-copy">Copy</button></div></div>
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
{"id":"mifflin","by":"American Journal of Clinical Nutrition, 1990","title":"A new predictive equation for resting energy expenditure in healthy individuals","for":"The Mifflin-St Jeor sum your goal comes from"},
{"id":"mhcc-calories","by":"Mt. Hood Community College","title":"Assessing Caloric Balance","for":"The same sum in full, and what to multiply it by for how active you are"},
{"id":"hall-kilo","by":"International Journal of Obesity","title":"What is the required energy deficit per unit weight loss?","for":"About 7,700 kcal for each kilo, a rule of thumb"},
{"id":"harvard-calories","by":"Harvard Health Publishing","title":"Calorie counting made easy","for":"The least to eat in a day without a doctor’s help"},
{"id":"phe-energy","by":"Public Health England","title":"Government Dietary Recommendations","for":"The daily figure for 11 to 18 year olds"},
{"id":"umn-balance","by":"University of Minnesota","title":"Balancing Food Choices","for":"The ranges for protein, carbs and fat"},
{"id":"nhs-overweight","by":"NHS","title":"Overweight and obesity in adults","for":"Losing 0.5 to 1 kg a week, and what BMI can’t tell"},
{"id":"nhs-gain","by":"NHS","title":"Healthy ways to gain weight","for":"Adding 300 to 500 calories a day"},
{"id":"nhs-malnutrition","by":"NHS","title":"Malnutrition","for":"Why no goal here loses weight under a BMI of 18.5"},
{"id":"compendium","by":"Compendium of Physical Activities","title":"2024 Adult Compendium","for":"Calories burned: its figure for each activity, times your weight, times the hours"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'calories:v1', DAY = 864e5, KJ = 4.184, LB = 2.20462;
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var can = function (fn) { return !!(host && typeof host[fn] === 'function'); };
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var today = function () { return ymd(new Date()); };
  var num = function (v) { var n = parseFloat(String(v == null ? '' : v).replace(',', '.').replace(/[^0-9.\\-]/g, '')); return isFinite(n) ? n : 0; };
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  var comma = function (n) { return Math.round(n).toLocaleString('en-GB'); };
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var sum = function (list, key) { return list.reduce(function (a, x) { return a + num(x[key]); }, 0); };

  var MEALS = [{ id: 'b', name: 'Breakfast', c: '#f5a524' }, { id: 'l', name: 'Lunch', c: '#3fae5a' }, { id: 'd', name: 'Dinner', c: '#5b7cf0' }, { id: 's', name: 'Snacks', c: '#ec5f7a' }];
  var mealOf = function (id) { return MEALS.filter(function (m) { return m.id === id; })[0] || MEALS[3]; };
  var mealNow = function () { var d = new Date(), h = d.getHours() + d.getMinutes() / 60; return h < 10.5 ? 'b' : h < 14.5 ? 'l' : h < 17 ? 's' : h < 21.5 ? 'd' : 's'; };

  /* ---------- drawings (our own) ---------- */
  var ART = {
    b: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9.6 8.2c3.4-3.3 9.8-2.8 12.7.9 2.7 3.4 4.2 6.8 2.3 10.9-2.2 4.6-8.4 6.4-13.1 4.4-4.3-1.9-6.4-6.7-4.8-11.1.6-1.9 1.6-3.6 2.9-5.1z" fill="#fff" stroke="#efd8ae" stroke-width="1.2"/><circle cx="16.4" cy="15.6" r="4.8" fill="#f7b32b"/><circle cx="14.9" cy="14.1" r="1.4" fill="#fff" opacity=".75"/></svg>',
    l: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4.5 21.2 16 6.8l11.5 14.4z" fill="#f3d39b"/><path d="M4.5 21.2 16 6.8" stroke="#d9a65a" stroke-width="1.6" stroke-linecap="round"/><path d="M5.6 19.2c2.2 1 3.4-.8 5.4-.3 2 .5 2.6 1.6 5 .9 2.3-.7 3.3-1.8 5.5-1.1 1.9.6 2.4 1.1 4.6.6" stroke="#48b04f" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M9.6 16.6h3.8M18.2 16.2h3.6" stroke="#e5484d" stroke-width="2.4" stroke-linecap="round"/><path d="M4.5 21.2h23v2.4a1.6 1.6 0 0 1-1.6 1.6H6.1a1.6 1.6 0 0 1-1.6-1.6z" fill="#e2ab5e"/></svg>',
    d: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 7.2c-1-1.2.6-2.1 0-3.6M16.4 7.6c-1-1.3.7-2.3 0-3.9M20.8 7.2c-1-1.2.6-2.1 0-3.6" stroke="#a7b3d3" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M7.4 15c1.5-3.2 4.2-4.6 6.9-3.3 1.7-2.1 4.8-2.3 6.9-.4 2.1-.6 4 .6 4.6 3.7z" fill="#f2a65a"/><circle cx="12" cy="13" r="1.4" fill="#48b04f"/><circle cx="18.6" cy="12.2" r="1.3" fill="#e5484d"/><circle cx="15.4" cy="11.2" r="1" fill="#fff4d6"/><path d="M4.5 15.2h23a11.5 11.5 0 0 1-23 0z" fill="#5b7cf0"/><path d="M4.5 15.2h23" stroke="#3f5fd6" stroke-width="2" stroke-linecap="round"/><path d="M9 19.5c1.4 2.6 3.8 4 7 4" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".35"/></svg>',
    s: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 10.6c-2.2-1.6-6.9-1.8-8.7 2.2-1.8 4 .2 10.7 3.4 12.7 1.8 1.1 3.5.6 5.3-.2 1.8.8 3.5 1.3 5.3.2 3.2-2 5.2-8.7 3.4-12.7-1.8-4-6.5-3.8-8.7-2.2z" fill="#ec5f7a"/><path d="M16 10.6c.2-2.4 1-4.3 2.7-5.7" stroke="#7a4b2a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M18.5 6.6c1.6-1.9 4.3-2.1 5.7-1.2-.8 1.9-3.3 3.1-5.7 1.2z" fill="#48b04f"/><path d="M10.9 14.6c.6-1.4 1.8-2.1 3-2.1" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6" fill="none"/></svg>',
    flame: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22.2a7.2 7.2 0 0 0 7.2-7.2c0-3.9-2.6-6.2-4-9.2-.4 2.1-1.6 3.5-3 4.3.2-3-1-5.8-3.8-7.8C8.2 6.5 4.8 9.6 4.8 15a7.2 7.2 0 0 0 7.2 7.2z" fill="#f26b1d"/><path d="M12 22.2c-2 0-3.4-1.5-3.4-3.4 0-2.1 1.8-3.4 3.4-5.5 1.6 2.1 3.4 3.4 3.4 5.5 0 1.9-1.5 3.4-3.4 3.4z" fill="#ffc24a"/></svg>',
    flameDim: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22.2a7.2 7.2 0 0 0 7.2-7.2c0-3.9-2.6-6.2-4-9.2-.4 2.1-1.6 3.5-3 4.3.2-3-1-5.8-3.8-7.8C8.2 6.5 4.8 9.6 4.8 15a7.2 7.2 0 0 0 7.2 7.2z" style="fill:var(--fill2)"/></svg>',
    pro: '<svg class="cl-mi" viewBox="0 0 24 24" aria-hidden="true"><path style="fill:var(--pro)" d="M15.4 3.2c3.1.2 5.5 2.9 5.3 6-.2 3.6-3.6 6.2-7.1 5.6l-.7-.1-3.3 3.3.1.6a2.1 2.1 0 1 1-2.5 1.6 2.1 2.1 0 1 1 1.6-2.5l.6.1 3.3-3.3-.1-.7c-.6-3.5 2-6.8 5.6-7z"/><path d="M14.8 6.4c1.4-.2 2.7.6 3.1 1.9" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".55"/></svg>',
    carb: '<svg class="cl-mi" viewBox="0 0 24 24" aria-hidden="true"><path style="stroke:var(--carb)" fill="none" stroke-width="1.8" stroke-linecap="round" d="M12 21.5V7.5"/><g style="fill:var(--carb)"><ellipse cx="9.2" cy="9.6" rx="2" ry="3.1" transform="rotate(-35 9.2 9.6)"/><ellipse cx="14.8" cy="9.6" rx="2" ry="3.1" transform="rotate(35 14.8 9.6)"/><ellipse cx="9.2" cy="14.4" rx="2" ry="3.1" transform="rotate(-35 9.2 14.4)"/><ellipse cx="14.8" cy="14.4" rx="2" ry="3.1" transform="rotate(35 14.8 14.4)"/><ellipse cx="12" cy="5.1" rx="1.9" ry="3"/></g></svg>',
    fat: '<svg class="cl-mi" viewBox="0 0 24 24" aria-hidden="true"><path style="fill:var(--fat)" d="M12 2.6c3.5 4.5 6.8 8 6.8 11.9a6.8 6.8 0 0 1-13.6 0c0-3.9 3.3-7.4 6.8-11.9z"/><path d="M9 14.6c0 1.7 1.1 3.1 2.6 3.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/></svg>',
    plate: '<svg class="art" viewBox="0 0 96 84" aria-hidden="true"><ellipse cx="48" cy="46" rx="31" ry="31" fill="#000" opacity=".05"/><circle cx="48" cy="42" r="30" style="fill:var(--surface);stroke:var(--line)" stroke-width="1.5"/><circle cx="48" cy="42" r="21.5" style="fill:var(--bg)"/><path d="M35 45c2.4-7.6 10-11.8 17.4-9.6 6.4 1.8 9.4 6.4 8.4 11.6-6.4 4.4-18 5.4-25.8-2z" fill="#7cc36b"/><path d="M40 40.5c2.2-1.6 5-2.2 7.6-1.6" stroke="#5aa64b" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="55.5" cy="38.5" r="4.2" fill="#e5484d"/><circle cx="54.3" cy="37.3" r="1.1" fill="#fff" opacity=".6"/><path d="M38 48.5c4.6-3.2 11-3.2 15.6 0-4.6 3.4-11 3.4-15.6 0z" fill="#f4a06b"/><path d="M41 48.5h9.5" stroke="#fff" stroke-width="1" opacity=".6"/><path d="M9 20v13a3.2 3.2 0 0 0 6.4 0V20M12.2 33v31" stroke="#b9b9b4" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M12.2 20v9" stroke="#b9b9b4" stroke-width="2" stroke-linecap="round"/><path d="M87 18.5c-3.4 3.2-4.6 8.4-4.6 13.6v6.2h4.6v25.7" stroke="#b9b9b4" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
    scale: '<svg class="art" viewBox="0 0 70 70" aria-hidden="true"><rect x="8" y="10" width="54" height="52" rx="15" style="fill:var(--bg);stroke:var(--line)" stroke-width="1.5"/><path d="M20 30a15 15 0 0 1 30 0z" style="fill:var(--surface);stroke:var(--line)" stroke-width="1.5"/><path d="M25 30a10 10 0 0 1 20 0" stroke="#3fae5a" stroke-width="3" fill="none" stroke-dasharray="2 3"/><path d="M35 30l5.5-7" style="stroke:var(--ink)" stroke-width="2.4" stroke-linecap="round"/><circle cx="35" cy="30" r="2.4" style="fill:var(--ink)"/><rect x="18" y="40" width="13" height="15" rx="5" style="fill:var(--fill2)"/><rect x="39" y="40" width="13" height="15" rx="5" style="fill:var(--fill2)"/></svg>',
    pantry: '<svg class="art" viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="60" cy="90" rx="50" ry="5" fill="#000" opacity=".05"/><rect x="14" y="34" width="32" height="54" rx="9" fill="#f6d28b"/><rect x="12" y="26" width="36" height="12" rx="5" fill="#e2ab5e"/><rect x="20" y="50" width="20" height="16" rx="3" fill="#fff" opacity=".85"/><path d="M24 56h12M24 61h8" stroke="#d1a050" stroke-width="1.6" stroke-linecap="round"/><rect x="52" y="20" width="34" height="68" rx="6" fill="#5b7cf0"/><rect x="52" y="20" width="34" height="14" rx="6" fill="#3f5fd6"/><circle cx="69" cy="56" r="9" fill="#fff" opacity=".9"/><path d="M65 56.5l2.6 2.6 5-5.2" stroke="#3f5fd6" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M94 88c-3-10 1-23 12-28 4 11 1 23-12 28z" fill="#7cc36b"/><circle cx="99" cy="80" r="9" fill="#ec5f7a"/><path d="M99 71c0-3 1.4-5 3.6-6.4" stroke="#7a4b2a" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    snap: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M3 9.5V6.5A3.5 3.5 0 0 1 6.5 3h3M20.5 3h3A3.5 3.5 0 0 1 27 6.5v3M27 20.5v3a3.5 3.5 0 0 1-3.5 3.5h-3M9.5 27h-3A3.5 3.5 0 0 1 3 23.5v-3" stroke="#c35a12" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M8 15.5h14a7 7 0 0 1-14 0z" fill="#f2a65a"/><circle cx="12.5" cy="13.6" r="2" fill="#48b04f"/><circle cx="17.2" cy="13.2" r="1.7" fill="#e5484d"/></svg>',
    say: '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M6 5h18a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H13l-5.5 4.5V21H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" fill="#3d86f0"/><path d="M8.5 11h13M8.5 15h8.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    code: '<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="3" y="6" width="24" height="18" rx="4" fill="#fff" stroke="#2f9e5b" stroke-width="2"/><path d="M8 10.5v9M11 10.5v9M13.5 10.5v6M16.5 10.5v9M19 10.5v6M22 10.5v9" stroke="#1d1d1f" stroke-width="1.7"/></svg>',
    find: '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="13" cy="13" r="8.5" fill="#efe9ff" stroke="#7c5cf0" stroke-width="2.4"/><path d="M19.5 19.5 26 26" stroke="#7c5cf0" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="14" r="3.6" fill="#ec5f7a"/><path d="M13 10.4c0-1.4.6-2.4 1.6-3" stroke="#7a4b2a" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
    glassOn: '<svg viewBox="0 0 17 22" aria-hidden="true"><path d="M3.4 8.2h10.2l-1 10.9a1.2 1.2 0 0 1-1.2 1.1H5.6a1.2 1.2 0 0 1-1.2-1.1z" fill="#3d86f0"/><path d="M1.8 1.8h13.4l-1.6 17.4a1.6 1.6 0 0 1-1.6 1.5H5a1.6 1.6 0 0 1-1.6-1.5z" fill="none" stroke="#3d86f0" stroke-width="1.5" stroke-linejoin="round"/></svg>',
    glassOff: '<svg viewBox="0 0 17 22" aria-hidden="true"><path d="M1.8 1.8h13.4l-1.6 17.4a1.6 1.6 0 0 1-1.6 1.5H5a1.6 1.6 0 0 1-1.6-1.5z" fill="none" style="stroke:var(--fill2)" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  };
  // a food with no photo gets a cup or a fork, never a picture of how it was logged (a flat white had a speech bubble)
  var foodIcon = function (x) { return x.src === 'quick' && !x.fid ? 'bolt' : /coffee|flat white|latte|cappuccino|espresso|americano|mocha|\\btea\\b|chai|hot chocolate/i.test(x.name || '') ? 'cup' : /juice|smoothie|squash|cola|lemonade|\\bwater\\b|milkshake/i.test(x.name || '') ? 'glass' : 'fork'; };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !S.days;
  if (fresh) S = {};
  S.days = S.days && typeof S.days === 'object' ? S.days : {};
  S.foods = S.foods && typeof S.foods === 'object' ? S.foods : {};
  S.weights = S.weights && typeof S.weights === 'object' ? S.weights : {};
  S.units = Object.assign({ e: 'kcal', w: 'kg', h: 'cm' }, S.units || {});
  S.water = Object.assign({ goal: 2000, glass: 250 }, S.water || {});
  S.opt = Object.assign({ burn: true, show: 'left' }, S.opt || {});
  if (!S.goal || !(num(S.goal.kcal) > 0)) S.goal = null;
  var save = function () { UI.store.set(KEY, S); };

  // Foods they brought in while the app was being made (window.host.imported): a name and its calories, kept as their own foods.
  if (fresh) {
    try {
      (host && Array.isArray(host.imported) ? host.imported : []).forEach(function (list) {
        (list.rows || []).slice(0, 500).forEach(function (r) {
          var keys = Object.keys(r), pick = function (re) { var k = keys.filter(function (x) { return re.test(x); })[0]; return k == null ? null : r[k]; };
          var name = pick(/name|food|item|title|term/i) || keys.map(function (k) { return r[k]; }).filter(function (v) { return typeof v === 'string' && v.trim(); })[0];
          var kcal = num(pick(/kcal|cal|energy/i));
          if (!name || !(kcal > 0)) return;
          var f = { id: uid(), name: String(name).trim().slice(0, 60), serv: { label: '1 serving', k: kcal, p: num(pick(/prot/i)), c: num(pick(/carb/i)), f: num(pick(/fat/i)) }, mine: 1, fav: 1, last: Date.now(), uses: 0 };
          S.foods[f.id] = f;
        });
      });
      if (Object.keys(S.foods).length) save();
    } catch (e) { /* nothing brought */ }
  }
  if (fresh && !Object.keys(S.days).length && root.getAttribute('data-demo') === '1') { demo(); save(); }

  function demo() {
    var t = today(), now = Date.now(), seed = 11;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    S.goal = { kcal: 1850, p: 130, c: 200, f: 60, how: 'worked' };
    S.prof = { sex: 'f', age: 29, cm: 168, kg: 71.8, act: 1.375, aim: 'lose', pace: 0.5, target: 66 };
    var bowl = function (a, b, c) { return 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 92"><rect width="92" height="92" fill="' + a + '"/><circle cx="46" cy="50" r="34" fill="#fff"/><circle cx="46" cy="50" r="26" fill="' + b + '"/><circle cx="36" cy="44" r="7" fill="' + c + '"/><circle cx="55" cy="56" r="6" fill="#7cc36b"/><circle cx="54" cy="40" r="4.5" fill="#fff" opacity=".7"/></svg>'); };
    var F = [
      ['b', 'Porridge with banana and honey', 380, 11, 68, 7, 'photo', bowl('#e9dcc5', '#e8d3a7', '#f5d76e')],
      ['b', 'Flat white', 110, 6, 9, 6, 'words'],
      ['b', 'Scrambled eggs on toast', 420, 22, 32, 22, 'words'],
      ['b', 'Greek yoghurt with berries', 190, 15, 18, 6, 'search'],
      ['l', 'Chicken caesar wrap', 520, 34, 46, 21, 'photo', bowl('#dfe8d8', '#d9c9a3', '#f4a06b')],
      ['l', 'Tomato soup and a roll', 360, 10, 58, 9, 'words'],
      ['l', 'Prawn mayo sandwich', 450, 20, 40, 22, 'code'],
      ['l', 'Tuna pasta salad', 480, 28, 52, 16, 'photo', bowl('#e6e0d4', '#f1d9a0', '#e5484d')],
      ['d', 'Salmon, rice and broccoli', 620, 42, 64, 20, 'photo', bowl('#dde5ef', '#f4a06b', '#7cc36b')],
      ['d', 'Spaghetti bolognese', 680, 34, 82, 22, 'words'],
      ['d', 'Chicken stir fry with noodles', 590, 38, 70, 15, 'photo', bowl('#efe2d6', '#e9b35a', '#e5484d')],
      ['d', 'Vegetable curry and rice', 610, 15, 96, 18, 'words'],
      ['s', 'Apple', 72, 0, 19, 0, 'search'],
      ['s', 'Chocolate bar', 210, 3, 25, 11, 'code'],
      ['s', 'Handful of almonds', 170, 6, 3, 15, 'quick'],
      ['s', 'Banana', 105, 1, 27, 0, 'search']
    ];
    var mk = function (row, k, hour) {
      var it = { id: uid(), meal: row[0], name: row[1], k: row[2], p: row[3], c: row[4], f: row[5], amt: row[6] === 'photo' || row[6] === 'words' ? '1 portion' : '1 serving', src: row[6], at: parse(k).getTime() + hour * 36e5 };
      if (row[7]) it.thumb = row[7];
      return it;
    };
    for (var i = 13; i >= 0; i--) {
      if (i === 3) continue; // a day with nothing logged, so its freeze shows in the week along the top
      var k = add(t, -i), d = { items: [], water: 0, burn: [] };
      var b = F[Math.floor(rnd() * 4)], l = F[4 + Math.floor(rnd() * 4)], dn = F[8 + Math.floor(rnd() * 4)];
      d.items.push(mk(b, k, 8)); if (rnd() < 0.6 && b[1] !== 'Flat white') d.items.push(mk(F[1], k, 8.2));
      if (i === 0) { S.days[k] = d; d.items.push(mk(F[4], k, 12.8)); d.water = 1250; d.burn.push({ id: uid(), name: 'Walking', min: 35, k: 140 }); break; }
      d.items.push(mk(l, k, 13)); d.items.push(mk(dn, k, 19));
      if (rnd() < 0.8) d.items.push(mk(F[12 + Math.floor(rnd() * 4)], k, 16));
      if (rnd() < 0.3) d.items.push(mk(F[13], k, 21));
      d.water = Math.round((1000 + rnd() * 1400) / 250) * 250;
      if (rnd() < 0.4) d.burn.push({ id: uid(), name: rnd() < 0.5 ? 'Running' : 'Gym', min: 40, k: 260 + Math.round(rnd() * 120) });
      S.days[k] = d;
    }
    var w = 73.4;
    for (i = 48; i >= 0; i -= (i > 20 ? 3 : 1)) { w += -0.06 + (rnd() - 0.5) * 0.5; if (i % 2 === 0 || i < 8) S.weights[add(t, -i)] = r1(w); }
    S.weights[t] = 71.8;
    F.forEach(function (row, n) { var f = { id: uid(), name: row[1], serv: { label: row[6] === 'photo' || row[6] === 'words' ? '1 portion' : '1 serving', k: row[2], p: row[3], c: row[4], f: row[5] }, last: now - n * 36e5, uses: 2 + (n % 5), fav: n % 4 === 0 ? 1 : 0 }; S.foods[f.id] = f; });
    var lz = { id: uid(), name: "Mum's lasagne", serv: { label: '1 slice', k: 540, p: 30, c: 44, f: 26 }, mine: 1, fav: 1, last: now - 5 * DAY, uses: 3 };
    S.foods[lz.id] = lz;
  }

  /* ---------- units ---------- */
  var eU = function () { return S.units.e === 'kj' ? 'kJ' : 'kcal'; };
  var eWord = function () { return S.units.e === 'kj' ? 'Kilojoules' : 'Calories'; };
  var eN = function (kcal) { return S.units.e === 'kj' ? kcal * KJ : kcal; };
  var eS = function (kcal) { return comma(eN(kcal)); };
  var eIn = function (v) { return S.units.e === 'kj' ? num(v) / KJ : num(v); };
  var wS = function (kg) {
    if (kg == null) return '–';
    if (S.units.w === 'lb') return r1(kg * LB) + ' lb';
    if (S.units.w === 'st') { var lb = kg * LB, st = Math.floor(lb / 14), rest = Math.round(lb - st * 14); if (rest === 14) { st++; rest = 0; } return st + ' st ' + rest + ' lb'; }
    return r1(kg) + ' kg';
  };
  var wD = function (kg) { var s = kg > 0 ? '+' : kg < 0 ? '−' : ''; var a = Math.abs(kg); return s + (S.units.w === 'kg' ? r1(a) + ' kg' : r1(a * LB) + ' lb'); };
  var wAxis = function (kg) { return S.units.w === 'kg' ? String(r1(kg)) : String(Math.round(kg * LB)); };
  var hS = function (cm) { if (!cm) return '–'; if (S.units.h === 'ft') { var inch = Math.round(cm / 2.54), ft = Math.floor(inch / 12); return ft + ' ft ' + (inch - ft * 12) + ' in'; } return Math.round(cm) + ' cm'; };
  var lS = function (ml) { return ml >= 1000 ? (Math.round(ml / 10) / 100).toString().replace(/\\.?0+$/, '') + ' L' : Math.round(ml) + ' ml'; };

  /* ---------- the sums ---------- */
  var dayData = function (k) { return S.days[k] || null; };
  var dayMake = function (k) { var d = S.days[k] || (S.days[k] = {}); d.items = d.items || []; d.burn = d.burn || []; d.water = num(d.water); return d; };
  function sums(k) {
    var d = dayData(k), t = { k: 0, p: 0, c: 0, f: 0, burn: 0, water: 0, n: 0 };
    if (!d) return t;
    (d.items || []).forEach(function (x) { t.k += num(x.k); t.p += num(x.p); t.c += num(x.c); t.f += num(x.f); t.n++; });
    (d.burn || []).forEach(function (x) { t.burn += num(x.k); });
    t.water = num(d.water);
    return t;
  }
  var budget = function (t) { return S.goal ? num(S.goal.kcal) + (S.opt.burn ? t.burn : 0) : 0; };
  var logged = function (k) { var d = dayData(k); return !!(d && d.items && d.items.length); };
  // days in a row with something eaten logged; the kit gives one missed day a week a freeze (22 December 2026)
  function run() { return UI.streak(Object.keys(S.days).filter(logged)); }
  function latestWeight(upTo) { var ks = Object.keys(S.weights).filter(function (k) { return !upTo || k <= upTo; }).sort(); return ks.length ? { k: ks[ks.length - 1], kg: num(S.weights[ks[ks.length - 1]]) } : null; }
  var kgNow = function () { var w = latestWeight(); return w ? w.kg : S.prof && S.prof.kg ? S.prof.kg : null; };

  /* ---------- the food library: everything logged once is one tap the next time ---------- */
  var foodList = function () { return Object.keys(S.foods).map(function (k) { return S.foods[k]; }); };
  function remember(it) {
    if (!it || !it.name) return;
    var key = it.name.toLowerCase().trim(), f = foodList().filter(function (x) { return x.name.toLowerCase().trim() === key && !x.mine; })[0];
    if (it.fid && S.foods[it.fid]) f = S.foods[it.fid];
    if (!f) { f = { id: uid(), name: it.name, uses: 0 }; S.foods[f.id] = f; }
    if (it.per100 && !f.per100) { f.per100 = it.per100; f.brand = it.brand || f.brand; f.sg = it.sg || f.sg; f.sl = it.sl || f.sl; }
    if (!f.per100 && !f.mine) f.serv = { label: it.amt || '1 serving', k: num(it.k), p: num(it.p), c: num(it.c), f: num(it.f) };
    if (it.thumb && !f.thumb) f.thumb = it.thumb;
    f.uses = (f.uses || 0) + 1; f.last = Date.now();
    return f;
  }
  var recent = function () { return foodList().filter(function (f) { return f.last; }).sort(function (a, b) { return b.last - a.last; }); };
  function foodLine(f) {
    if (f.serv) return (f.brand ? f.brand + ' · ' : '') + f.serv.label + ' · ' + eS(f.serv.k) + ' ' + eU();
    if (f.per100) return (f.brand ? f.brand + ' · ' : '') + (f.sg ? (f.sl || f.sg + ' g') + ' · ' + eS(f.per100.k * f.sg / 100) + ' ' + eU() : '100 g · ' + eS(f.per100.k) + ' ' + eU());
    return '';
  }
  function oneServing(f) {
    if (f.serv) return { k: num(f.serv.k), p: num(f.serv.p), c: num(f.serv.c), f: num(f.serv.f), amt: f.serv.label };
    if (f.per100) { var g = f.sg || 100, m = g / 100; return { k: f.per100.k * m, p: num(f.per100.p) * m, c: num(f.per100.c) * m, f: num(f.per100.f) * m, amt: f.sg ? (f.sl || g + ' g') : '100 g' }; }
    return { k: 0, p: 0, c: 0, f: 0, amt: '1 serving' };
  }

  /* ---------- logging ---------- */
  var V = { day: today(), shown: null, range: 30, ftab: 'recent', fq: '' };
  function logItems(list, meal, k, how) {
    k = k || V.day; var was = run(), d = dayMake(k), base = k === today() ? Date.now() : parse(k).getTime() + 12 * 36e5, ids = [];
    list.forEach(function (x, n) {
      var it = { id: uid(), meal: meal, name: String(x.name || 'Food').slice(0, 80), k: Math.round(num(x.k)), p: r1(num(x.p)), c: r1(num(x.c)), f: r1(num(x.f)), amt: x.amt != null ? x.amt : '1 serving', src: x.src || how || 'food', at: base + n };
      ['thumb', 'parts', 'fid', 'brand', 'g'].forEach(function (key) { if (x[key] != null) it[key] = x[key]; });
      d.items.push(it); ids.push(it.id);
      var f = x.noLib ? null : remember(Object.assign({}, it, { per100: x.per100, sg: x.sg, sl: x.sl, fid: x.fid }));
      if (f && !it.fid) it.fid = f.id;
    });
    save();
    var names = list.length === 1 ? list[0].name : list.length + ' foods';
    var undo = function () { var dd = dayMake(k); dd.items = dd.items.filter(function (x) { return ids.indexOf(x.id) < 0; }); save(); renderAll(); };
    if (k !== V.day) V.day = k;
    renderAll(); bump(ids); UI.milestone(was, run(), { icon: 'flame' }); // the small sheet at 3, 7, 30 and 100 days, once each
    UI.toast(names + ' added to ' + mealOf(meal).name.toLowerCase(), { undo: undo });
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { /* fine */ }
  }
  function bump(ids) {
    setTimeout(function () { ids.forEach(function (id) { var el = document.querySelector('[data-item="' + id + '"]'); if (el && el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ transform: 'scale(.97)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }); }, 30);
  }

  /* ---------- Today ---------- */
  var heroShown = null;

  // The day as a loaf (22 December 2026): the whole loaf is what they may eat, what they eat is cut off the end, and what still stands on
  // the board is what is left. left 0 to 1. Drawn by hand: the crust swells and dips a little, and no two cuts in it are alike.
  function loaf(left) {
    var X0 = 8, X1 = 350, Y = 112, H = 84, f = function (v) { return v.toFixed(1); }, at = function (x) {
      var d = Math.max(0, Math.min(1, Math.min(x - X0, X1 - x) / 50)), k = Math.pow(1 - Math.pow(1 - d, 2.5), 1 / 2.5);
      return Y - k * (H + 2.2 * Math.sin(x / 23) + 1.4 * Math.sin(x / 9.7 + 1)); };
    left = Math.max(0, Math.min(1, left)); var whole = left > .995, end = whole ? X1 : X0 + 12 + (X1 - X0 - 74) * left, o = '', x, i;
    if (left > .004) {
      var line = 'M' + (X0 + 5) + ' ' + Y; for (x = X0 + .6; x <= end; x += x < X0 + 16 || x > X1 - 20 ? 1.5 : 5) line += 'L' + f(x) + ' ' + f(at(x)); line += 'L' + f(end) + ' ' + f(at(end)) + 'L' + f(whole ? end - 5 : end) + ' ' + Y + 'z';
      var low = 'M' + (X0 + 5) + ' ' + Y; for (x = X0 + .6; x <= end; x += x < X0 + 16 || x > X1 - 20 ? 1.5 : 5) low += 'L' + f(x) + ' ' + f(Y - (Y - at(x)) * (.3 + .035 * Math.sin(x / 31))); low += 'L' + f(whole ? end - 5 : end) + ' ' + Y + 'z';
      o += '<path d="' + line + '" fill="#d0893c"/><path d="' + low + '" fill="#b46d28"/>';
      [[34, 25, 1], [79, 31, .92], [121, 27, 1.05], [167, 32, .95], [209, 26, 1], [252, 30, 1.04], [296, 24, .85]].forEach(function (c) {
        var a = c[0], w = c[1] * .62, t = at(a) + 7, b = at(a + w) + 47 * c[2]; if (a + w + 7 > end) return;
        o += '<path d="M' + f(a) + ' ' + f(t) + 'Q' + f(a + w + 5) + ' ' + f(t + 12) + ' ' + f(a + w) + ' ' + f(b) + 'Q' + f(a + w * .28) + ' ' + f(b - 15) + ' ' + f(a) + ' ' + f(t) + 'z" fill="#f1cf92"/><path d="M' + f(a) + ' ' + f(t) + 'Q' + f(a + w * .28) + ' ' + f(b - 15) + ' ' + f(a + w) + ' ' + f(b) + '" fill="none" stroke="#a5611f" stroke-width="1.7" stroke-linecap="round"/>'; });
      if (!whole) { var hh = (Y - at(end)) / H; o += slice(end, hh, .34, 0); if (left < .9) o += slice(end + 49, .96, .54, -11); }
    }
    if (!whole) for (i = 0; i < 5; i++) { x = Math.max(end + 80, 96) + [0, 13, 21, 38, 47][i] * 1.1; if (x < X1 + 4) o += '<circle cx="' + f(x) + '" cy="' + f(Y - 1.4) + '" r="' + [1.5, 2.1, 1.1, 1.8, 1.2][i] + '" fill="#d9a35c"/>'; }
    return '<svg class="cl-loaf" viewBox="0 0 370 132" aria-hidden="true">' + o + '<path d="M4 113.4c60-1.4 120 .8 182 0s124-1.2 178-.2a4.6 4.6 0 0 1 4 5l-.6 6a5.4 5.4 0 0 1-5.4 4.6c-118 1.4-236 .4-354 .8a5.4 5.4 0 0 1-5.6-4.8l-.6-6.400a4.600 4.600 0 0 1 2.200-5z" class="bd"/></svg>';
  }
  // one slice, its cut side to us: w squashes it as it turns away, tip leans it
  function slice(x, h, w, tip) {
    return '<g transform="translate(' + x.toFixed(1) + ' 112) rotate(' + tip + ') scale(' + (w * h).toFixed(3) + ' ' + h.toFixed(3) + ')"><path d="M-37 0c-5-1-6.500-5-6-10 .7-11-.6-22 .4-33-7-5-9.500-13-7-21C-45-79-24-86-1-85.600 23-85 45-79 49.600-64c2.400 8-.6 16-7 21 1 11-.6 23 .2 33.500.4 5-1.600 8.600-6 9.500C12 1.400-13 1.200-37 0z" fill="#b9732c"/><path d="M-32-5c-3.600-.6-4.600-3-4.200-7 .6-11-.4-22 .4-33.600-6-4-9-10.400-7.200-16.600C-39-74-20-79.600-1-79.400c19.400.4 38 5.600 42 17 2 6.200-1 12.600-7 16.600.8 11.600-.4 23 0 33.600.2 4-1 6.600-4.600 7.200C9-3.800-12-3.800-32-5z" fill="#f7e2b5"/><g fill="#e6c68c"><ellipse cx="-14" cy="-55" rx="5" ry="3.200"/><ellipse cx="13" cy="-62" rx="3.600" ry="2.400"/><ellipse cx="17" cy="-35" rx="5.200" ry="3"/><ellipse cx="-9" cy="-25" rx="4" ry="2.600"/></g></g>';
  }
  var stood = null, cutting = 0; // how much of the loaf stands on the screen now
  function cutTo(left) {
    left = Math.max(0, Math.min(1, left)); cancelAnimationFrame(cutting);
    var from = stood, t0 = 0, put = function (v) { stood = v; var el = $('#hero-loaf'); if (el) el.innerHTML = loaf(v); };
    if (from == null || Math.abs(from - left) < .004 || matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('ui-still')) { put(left); return; }
    put(from);
    cutting = requestAnimationFrame(function step(now) { t0 = t0 || now; var k = Math.min(1, (now - t0) / 620); put(from + (left - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) cutting = requestAnimationFrame(step); });
  }
  function flipShow() { S.opt.show = S.opt.show === 'eaten' ? 'left' : 'eaten'; save(); renderHome(); }
  function crumbs(part, key) {
    var n = Math.max(0, Math.min(10, part > 0 ? Math.max(1, Math.round(part * 10)) : 0)), o = '';
    for (var i = 0; i < 10; i++) o += '<i' + (i < n ? ' class="on"' : '') + '></i>';
    return '<span class="cl-crumbs" style="--k:var(--' + key + ')" aria-hidden="true">' + o + '</span>';
  }
  function macroChips(v) { return '<span class="cl-mchip" style="--k:var(--pro)">' + Math.round(v.p) + ' g protein</span><span class="cl-mchip" style="--k:var(--carb)">' + Math.round(v.c) + ' g carbs</span><span class="cl-mchip" style="--k:var(--fat)">' + Math.round(v.f) + ' g fat</span>'; }
  function itemRow(x) {
    var m = mealOf(x.meal);
    var d = !x.thumb && window.UI && UI.pic ? UI.pic(x.name) : '';
    var th = x.thumb ? '<span class="cl-thumb"><img src="' + esc(x.thumb) + '" alt=""></span>' : d ? '<span class="cl-thumb is-pic" style="background:color-mix(in srgb,' + m.c + ' 14%,var(--surface))">' + d + '</span>' : '<span class="cl-thumb" style="background:color-mix(in srgb,' + m.c + ' 14%,var(--surface));color:' + m.c + '">' + icon(foodIcon(x)) + '</span>';
    return '<div class="ui-swipe" data-swipe="' + x.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row"><button class="cl-item" type="button" data-item="' + x.id + '">' + th +
      '<span class="cl-imain"><b>' + esc(x.name) + '</b><span>' + (x.amt ? esc(x.amt) + ' ' : '') + (num(x.p) || num(x.c) || num(x.f) ? '<i class="p">' + Math.round(num(x.p)) + 'g</i><i class="c">' + Math.round(num(x.c)) + 'g</i><i class="f">' + Math.round(num(x.f)) + 'g</i>' : x.amt ? '' : 'Quick add') + '</span></span>' +
      '<span class="cl-ikcal">' + eS(num(x.k)) + '<small>' + eU() + '</small></span></button></div></div>';
  }
  function burnRow(x) {
    return '<div class="ui-swipe" data-bswipe="' + x.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row"><div class="cl-item"><span class="cl-thumb" style="background:color-mix(in srgb,#f26b1d 13%,var(--surface));color:#e0611a">' + icon(x.icon || 'walk') + '</span>' +
      '<span class="cl-imain"><b>' + esc(x.name) + '</b><span>' + (x.min ? x.min + ' min' : 'Exercise') + '</span></span><span class="cl-ikcal">' + eS(num(x.k)) + '<small>' + eU() + '</small></span></div></div></div>';
  }
  function renderHome() {
    var k = V.day, t = sums(k), isT = k === today();
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Calories'; });
    var r = run(); $('#streak').hidden = !r.n; // never a nought to greet anyone with
    $('#streak').innerHTML = '<span>' + r.n + (r.n === 1 ? ' day' : ' days') + '</span>';
    $('#streak').setAttribute('aria-label', r.n + ' day streak');
    var end = add(k, 3); if (end > today()) end = today();
    if (V.end && k <= V.end && k > add(V.end, -7)) end = V.end;
    V.end = end;
    UI.week($('#week'), {
      sel: k, end: end, run: r,
      frac: function (d) { var s = sums(d); if (!s.n) return null; return S.goal ? s.k / Math.max(1, budget(s)) : 1; },
      color: function (d) { var s = sums(d); return S.goal && s.k > budget(s) ? 'var(--warn)' : 'var(--accent)'; },
      onTap: function (d) { V.day = d; renderHome(); },
      onWeek: function (dir) { var e = add(V.end, 7 * dir); if (e > today()) e = today(); if (e === V.end) return; var n = add(V.day, 7 * dir); if (n > e) n = e; V.end = e; V.day = n; renderHome(); }
    });
    $$('#week [data-d]').forEach(function (d) { var s = sums(d.getAttribute('data-d')), part = !s.n ? 0 : S.goal ? s.k / Math.max(1, budget(s)) : 1; d.style.setProperty('--part', Math.round(Math.min(1, part) * 100) + '%'); if (part > 1) d.style.setProperty('--line-c', 'var(--warn)'); });
    var name = isT ? 'Today' : k === add(today(), -1) ? 'Yesterday' : nice(k, { weekday: 'long', day: 'numeric', month: 'long' });
    $('#day-name').textContent = isT || name === 'Yesterday' ? name : nice(k, { weekday: 'short', day: 'numeric', month: 'long' }); $('#home-navt').textContent = name; $('#to-today').hidden = isT;

    // the big number
    var hero = $('#hero');
    if (!S.goal) {
      heroShown = null;
      hero.innerHTML = '<div class="ui-hero cl-heroa"><div class="cl-goalset"><h3>Set your daily goal</h3><p>A few taps and it works out how much to eat in a day.</p><div class="acts"><button class="ui-btn" type="button" data-goal="work">Work it out</button><button class="ui-btn gray" type="button" data-goal="mine">I know mine</button></div></div><span class="cl-board">' + loaf(1) + '</span></div>';
      $$('#hero [data-goal]').forEach(function (b) { b.onclick = function () { openGoal(b.getAttribute('data-goal')); }; });
    } else {
      var b = budget(t), left = b - t.k, over = left < 0, eat = S.opt.show === 'eaten', big = eat ? t.k : Math.abs(left);
      var lab = eWord() + (eat ? ' eaten' : over ? ' over' : ' left');
      hero.innerHTML = '<div class="ui-hero cl-heroa" role="button" tabindex="0" id="hero-btn" aria-label="' + esc(comma(eN(big)) + ' ' + lab.toLowerCase()) + '. Tap to switch between left and eaten">' +
        '<span class="cl-heromain"><b class="ui-hero-num" id="hero-n"></b><span class="ui-hero-lab' + (over && !eat ? ' over' : '') + '">' + lab + '</span>' +
        '<span class="cl-herosub"><span>Goal<b>' + eS(S.opt.burn && t.burn ? b - t.burn : b) + '</b></span><span>Eaten<b>' + eS(t.k) + '</b></span>' + (t.burn ? '<span>Burned<b>' + eS(t.burn) + '</b></span>' : '') + '</span></span>' +
        '<span class="cl-board" id="hero-loaf"></span></div>';
      var hn = $('#hero-n'), from = heroShown == null ? eN(big) : heroShown;
      hn.setAttribute('data-n', from); hn.textContent = comma(from);
      UI.count(hn, eN(big), 620, comma); heroShown = eN(big);
      cutTo(b ? left / b : 0);
      $('#hero-btn').onclick = flipShow;
      $('#hero-btn').onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipShow(); } };
    }

    // protein, carbs, fat
    var eaten = !S.goal || S.opt.show === 'eaten';
    var M = [['p', 'Protein', 'pro', ART.pro], ['c', 'Carbs', 'carb', ART.carb], ['f', 'Fat', 'fat', ART.fat]];
    $('#trio').hidden = !S.goal && !(t.p || t.c || t.f); // no goal and nothing eaten yet: three noughts say nothing (22 December 2026)
    $('#trio').innerHTML = M.map(function (m) {
      var g = S.goal ? num(S.goal[m[0]]) : 0, e = t[m[0]], v = eaten ? e : g - e, over = !eaten && v < 0;
      return '<div class="ui-mini" role="button" tabindex="0" data-flip aria-label="' + Math.round(Math.abs(v)) + ' grams of ' + m[1].toLowerCase() + (eaten ? ' eaten' : over ? ' over' : ' left') + '"><b>' + Math.round(Math.abs(v)) + 'g</b><span' + (over ? ' class="over"' : '') + '>' + m[1] + (eaten ? ' eaten' : over ? ' over' : ' left') + '</span>' + crumbs(g ? (eaten ? e / g : (g - e) / g) : 0, m[2]) + '</div>';
    }).join('');
    $$('#trio [data-flip]').forEach(function (el) { el.onclick = function () { if (S.goal) flipShow(); }; });

    // water
    var cups = Math.max(1, Math.round(S.water.goal / S.water.glass)), had = Math.floor(t.water / S.water.glass + 1e-6), shown = Math.min(12, Math.max(cups, had)), gl = '';
    for (var i = 0; i < shown; i++) gl += i < had ? ART.glassOn : ART.glassOff;
    if (had > 12) gl += '<span class="ui-caption" style="align-self:center;margin-left:2px">+' + (had - 12) + '</span>';
    $('#water').innerHTML = '<div class="main"><b>' + lS(t.water) + ' <small>of ' + lS(S.water.goal) + '</small></b><p>Water, ' + lS(S.water.glass) + ' a glass</p><div class="cl-glasses">' + gl + '</div></div>' +
      '<button class="cl-wbtn" type="button" data-w="-1" aria-label="Take away a glass"' + (t.water ? '' : ' disabled style="opacity:.35"') + '>' + icon('minus') + '</button><button class="cl-wbtn add" type="button" data-w="1" aria-label="Add a glass of water">' + icon('add') + '</button>';
    $$('#water [data-w]').forEach(function (bt) { bt.onclick = function () { water(+bt.getAttribute('data-w')); }; });

    // the first meal of today
    $('#start').innerHTML = !t.n && isT ? '<button class="cl-start cl-card" type="button" id="start-btn" style="width:calc(100% - 2 * var(--side));text-align:left">' + ART.plate + '<span><b>What did you eat?</b><p>Snap a photo, say it in your own words or search. It does the sums.</p></span></button>' : '';
    if ($('#start-btn')) $('#start-btn').onclick = function () { openLog(mealNow()); };
    $('#meals-sum').textContent = t.n ? eS(t.k) + ' ' + eU() : '';

    // meals
    var items = (dayData(k) || {}).items || [], yest = (dayData(add(k, -1)) || {}).items || [];
    var html = MEALS.map(function (m) {
      var its = items.filter(function (x) { return x.meal === m.id; }).sort(function (a, b2) { return a.at - b2.at; }), again = '';
      if (!its.length) { var y = yest.filter(function (x) { return x.meal === m.id; }); if (y.length) again = '<button class="cl-again" type="button" data-again="' + m.id + '">' + icon('copy') + 'Same as yesterday<span>' + eS(sum(y, 'k')) + ' ' + eU() + '</span></button>'; }
      return '<div class="cl-meal cl-card" data-meal="' + m.id + '"><div class="cl-mhead"><span class="cl-mart" style="background:color-mix(in srgb,' + m.c + ' 15%,var(--surface))">' + ((window.UI && UI.pic && UI.pic(m.name)) || ART[m.id]) + '</span><div class="cl-mmain"><b>' + m.name + '</b><span>' + (its.length ? eS(sum(its, 'k')) + ' ' + eU() : 'Nothing yet') + '</span></div>' +
        '<button class="cl-madd" type="button" data-add="' + m.id + '" aria-label="Add to ' + m.name.toLowerCase() + '">' + icon('add') + '</button></div>' + (its.length ? '<div class="cl-items">' + its.map(itemRow).join('') + '</div>' : '') + again + '</div>';
    }).join('');
    var burn = (dayData(k) || {}).burn || [];
    html += '<div class="cl-meal cl-card" data-meal="x"><div class="cl-mhead"><span class="cl-mart" style="background:color-mix(in srgb,#f26b1d 13%,var(--surface))">' + ((window.UI && UI.pic && UI.pic('exercise')) || ART.flame) + '</span><div class="cl-mmain"><b>Exercise</b><span>' + (burn.length ? eS(sum(burn, 'k')) + ' ' + eU() + ' burned' : 'Nothing yet') + '</span></div>' +
      '<button class="cl-madd" type="button" data-burn aria-label="Add exercise">' + icon('add') + '</button></div>' + (burn.length ? '<div class="cl-items">' + burn.map(burnRow).join('') + '</div>' : '') + '</div>';
    $('#meals').innerHTML = html;
    $$('#meals [data-add]').forEach(function (bt) { bt.onclick = function () { openLog(bt.getAttribute('data-add')); }; });
    $$('#meals [data-burn]').forEach(function (bt) { bt.onclick = function () { openBurn(); }; });
    $$('#meals [data-item]').forEach(function (bt) { bt.onclick = function () { openItem(bt.getAttribute('data-item')); }; });
    $$('#meals [data-swipe]').forEach(function (w) { UI.swipeRow(w, function () { delItem(w.getAttribute('data-swipe')); }); });
    $$('#meals [data-bswipe]').forEach(function (w) { UI.swipeRow(w, function () { delBurn(w.getAttribute('data-bswipe')); }); });
    $$('#meals [data-again]').forEach(function (bt) { bt.onclick = function () { copyMeal(bt.getAttribute('data-again')); }; });
  }
  function water(dir) {
    var k = V.day, d = dayMake(k), before = d.water;
    d.water = Math.max(0, num(d.water) + dir * S.water.glass); save(); renderHome();
    if (dir > 0 && before < S.water.goal && d.water >= S.water.goal) UI.toast('That\\'s your water for the day');
    if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) { /* fine */ }
  }
  function delItem(id) {
    var k = V.day, d = dayMake(k), at = -1;
    d.items.forEach(function (x, n) { if (x.id === id) at = n; });
    if (at < 0) return;
    var x = d.items.splice(at, 1)[0]; save(); renderAll();
    UI.toast(x.name + ' removed', { undo: function () { var dd = dayMake(k); dd.items.splice(Math.min(at, dd.items.length), 0, x); save(); renderAll(); } });
  }
  function delBurn(id) {
    var k = V.day, d = dayMake(k), at = -1;
    d.burn.forEach(function (x, n) { if (x.id === id) at = n; });
    if (at < 0) return;
    var x = d.burn.splice(at, 1)[0]; save(); renderAll();
    UI.toast(x.name + ' removed', { undo: function () { var dd = dayMake(k); dd.burn.splice(Math.min(at, dd.burn.length), 0, x); save(); renderAll(); } });
  }
  function copyMeal(mid) {
    var y = ((dayData(add(V.day, -1)) || {}).items || []).filter(function (x) { return x.meal === mid; });
    if (!y.length) return;
    logItems(y.map(function (x) { return Object.assign({}, x, { id: null, src: x.src || 'again' }); }), mid, V.day);
  }

  /* ---------- Progress ---------- */
  // the day the first weight in view was taken: "in a year" was said of one month of weights (22 December 2026)
  var sinceDay = function (k) { return parse(k).toLocaleDateString('en-GB', k.slice(0, 4) === today().slice(0, 4) ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }); };
  function macroParts(s) {
    var p = s.p * 4, c = s.c * 4, f = s.f * 9;
    return [{ v: p, color: 'var(--pro)' }, { v: c, color: 'var(--carb)' }, { v: f, color: 'var(--fat)' }];
  }
  function renderProg() {
    var R = V.range, t = today(), from = add(t, -(R - 1));
    $$('#range button').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === R); });

    // weight
    var ws = Object.keys(S.weights).sort(), inR = ws.filter(function (k) { return k >= from; }), now = latestWeight(), P = $('#p-weight');
    var target = S.prof && num(S.prof.target) > 0 ? num(S.prof.target) : null;
    if (!ws.length) {
      P.innerHTML = '<div class="cl-phead"><h3>Weight</h3></div><div class="cl-pempty">' + ART.scale + '<div><p>Weigh yourself now and then to see where it\\'s heading.</p><button class="ui-btn md" type="button" data-weigh style="margin-top:12px">Log weight</button></div></div>';
    } else {
      var first = inR.length ? num(S.weights[inR[0]]) : now.kg, delta = now.kg - first, aim = S.prof && S.prof.aim;
      var good = (aim === 'lose' && delta < 0) || (aim === 'gain' && delta > 0), startKg = num(S.weights[ws[0]]);
      var togo = target != null ? Math.abs(now.kg - target) : null, reached = target != null && ((aim === 'lose' && now.kg <= target) || (aim === 'gain' && now.kg >= target));
      P.innerHTML = '<div class="cl-phead"><h3>Weight</h3><button class="ui-btn md tinted" type="button" data-weigh>Log weight</button></div>' +
        '<div class="cl-wnow"><b>' + wS(now.kg) + '</b>' + (inR.length > 1 && Math.abs(delta) >= 0.05 ? '<span class="cl-delta' + (good ? ' good' : '') + '">' + wD(delta) + ' since ' + sinceDay(inR[0]) + '</span>' : '') + '</div>' +
        '<div id="w-line"></div><div class="cl-wfigs"><div><b>' + wS(startKg) + '</b><span>Start</span></div><div><b>' + (target != null ? wS(target) : '–') + '</b><span>Goal</span></div><div><b>' + (target == null ? '–' : reached ? 'Reached' : wD(togo).replace(/^[+−]/, '')) + '</b><span>To go</span></div></div>';
      var pts = (inR.length ? inR : [now.k]).map(function (k) { return { t: parse(k).getTime(), v: num(S.weights[k]) }; });
      UI.line($('#w-line'), { points: pts, goal: target, goalLabel: target != null ? 'Goal ' + wS(target) : null, fmt: wAxis, per: S.units.w === 'kg' ? 1 : LB, height: 170, from: parse(from).getTime(), to: parse(t).getTime() });
    }

    // calories by day
    var days = [], i;
    for (i = R - 1; i >= 0; i--) days.push(add(t, -i));
    var logd = days.filter(logged), items;
    if (R <= 30) {
      items = days.map(function (k) { var s = sums(k); return { label: R === 7 ? 'MTWTFSS'[(parse(k).getDay() + 6) % 7] : String(parse(k).getDate()), v: eN(s.k), parts: macroParts(s) }; });
    } else {
      var weeks = [], wk = null;
      days.forEach(function (k) { var mon = add(k, -((parse(k).getDay() + 6) % 7)); if (!wk || wk.mon !== mon) { wk = { mon: mon, ks: [] }; weeks.push(wk); } wk.ks.push(k); });
      items = weeks.map(function (w) {
        var ks = w.ks.filter(logged), n = ks.length || 1, s = { k: 0, p: 0, c: 0, f: 0 };
        ks.forEach(function (k) { var x = sums(k); s.k += x.k / n; s.p += x.p / n; s.c += x.c / n; s.f += x.f / n; });
        return { label: parse(w.mon).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), v: eN(s.k), parts: macroParts(s) };
      });
    }
    var avg = logd.length ? logd.reduce(function (a, k) { return a + sums(k).k; }, 0) / logd.length : 0;
    // nothing in view: the picture and one line, as the weight card has, not an empty chart and three noughts (22 December 2026)
    $('#p-mac').hidden = !logd.length;
    if (!logd.length) $('#p-kcal').innerHTML = '<div class="cl-phead"><h3>' + eWord() + '</h3></div><div class="cl-pempty">' + ART.plate + '<div><p>' + (Object.keys(S.days || {}).some(logged) ? 'Nothing logged in the last ' + (R === 365 ? 'year' : R + ' days') + '.' : 'Log a meal and your days show up here.') + '</p></div></div>';
    else $('#p-kcal').innerHTML = '<div class="cl-phead"><h3>' + eWord() + '</h3><span>' + 'Average ' + eS(avg) + ' ' + eU() + ' a day' + '</span></div><div id="k-bars"></div>' +
      '<div class="ui-legend" style="margin-top:14px"><span><i class="ui-dot" style="background:var(--pro)"></i>Protein</span><span><i class="ui-dot" style="background:var(--carb)"></i>Carbs</span><span><i class="ui-dot" style="background:var(--fat)"></i>Fat</span>' + (R > 30 ? '<span>Each bar is a week\\'s daily average</span>' : '') + '</div>';
    if (logd.length) UI.bars($('#k-bars'), { items: items, goal: S.goal ? eN(S.goal.kcal) : null, goalLabel: S.goal ? 'Goal ' + eS(S.goal.kcal) : null, fmt: comma, height: 150 });

    // protein, carbs and fat
    var n = logd.length || 1, av = { p: 0, c: 0, f: 0 };
    logd.forEach(function (k) { var s = sums(k); av.p += s.p / n; av.c += s.c / n; av.f += s.f / n; });
    var totG = av.p + av.c + av.f || 1;
    $('#p-mac').innerHTML = '<div class="cl-phead"><h3>Protein, carbs and fat</h3><span>Average a day</span></div><div class="cl-mbars">' + [['Protein', 'p', 'pro'], ['Carbs', 'c', 'carb'], ['Fat', 'f', 'fat']].map(function (m) {
      var g = S.goal ? num(S.goal[m[1]]) : 0, v = av[m[1]];
      return '<div class="cl-mbar" style="--k:var(--' + m[2] + ')"><div class="top">' + m[0] + '<span>' + Math.round(v) + ' g' + (g ? ' of ' + Math.round(g) + ' g' : '') + '</span></div><div class="ui-progress"><i style="width:' + Math.min(100, g ? v / g * 100 : v / totG * 100).toFixed(1) + '%"></i></div></div>';
    }).join('') + '</div>';

    // days in a row, and this week as dots (pick B, 21 December 2026)
    var r = run();
    $('#p-streak').innerHTML = '<div class="cl-streakp"><span class="cl-fl">' + (r.n ? ART.flame : ART.flameDim) + '</span><div><b>' + (r.n ? (r.n === 1 ? '1 day' : r.n + ' days') + ' in a row' : 'Start a streak') + '</b><p>' + (r.frozen ? r.note + '. ' : '') + (r.today ? (r.frozen ? '' : 'Logged today. See you tomorrow. ') : r.n ? 'Log something today to keep it going. ' : 'Log a meal and today is day one. ') + (r.best > r.n && r.best > 1 ? 'Best: ' + r.best + ' days.' : '') + '</p></div></div><div class="wide" id="p-dots"></div>';
    UI.dots($('#p-dots'), r);

    // BMI, for adults with a height
    var cm = S.prof && num(S.prof.cm), kg = kgNow(), B = $('#p-bmi');
    if (cm && kg && !(S.prof.age && S.prof.age < 18)) {
      // one plain number, how it is worked out and who it does not fit: no bands, no names for them (22 December 2026)
      var bmi = kg / Math.pow(cm / 100, 2), m = (cm / 100).toFixed(2);
      B.hidden = false;
      B.innerHTML = '<div class="cl-phead"><h3>BMI</h3><span>An estimate</span></div><div class="cl-bmi"><b>' + bmi.toFixed(1) + '</b></div>' +
        '<p class="ui-footnote" style="margin:10px 0 0">Your weight in kilos divided by your height in metres, twice: ' + r1(kg).toFixed(1) + ' ÷ ' + m + ' ÷ ' + m + '. It doesn’t fit everybody: it can’t tell muscle from fat, and the NHS goes by lower figures for people of some backgrounds. Not medical advice: ask your GP what is right for you.</p><button class="cl-srcb" type="button" data-srcs>Sources</button>';
      B.querySelector('[data-srcs]').onclick = openSources;
    } else { B.hidden = true; B.innerHTML = ''; }
    $$('#prog [data-weigh]').forEach(function (b) { b.onclick = function () { openWeigh(); }; });
  }

  /* ---------- Foods ---------- */
  function renderFoods() {
    $$('#f-tab button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === V.ftab); });
    var q = V.fq.trim().toLowerCase(), list;
    if (V.ftab === 'saved') list = foodList().filter(function (f) { return f.fav; });
    else if (V.ftab === 'mine') list = foodList().filter(function (f) { return f.mine; });
    else list = recent();
    list = list.filter(function (f) { return !q || f.name.toLowerCase().indexOf(q) >= 0 || String(f.brand || '').toLowerCase().indexOf(q) >= 0; });
    if (V.ftab !== 'recent') list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    var body = $('#f-body');
    if (!list.length) {
      var msg = q ? ['Nothing matches', 'Try other words, or search every shop-bought food from the + on Today.'] : V.ftab === 'saved' ? ['No saved foods yet', 'Tap the star on a food you have often, and it waits for you here.'] : V.ftab === 'mine' ? ['Make your own foods', 'A family recipe, your usual lunch, anything not in the shops. Make it once and log it in one tap.'] : ['Your foods live here', 'Everything you log shows up here, so the next time it\\'s one tap.'];
      body.innerHTML = '<div class="cl-fempty">' + ART.pantry + '<b>' + msg[0] + '</b><p>' + msg[1] + '</p>' + (V.ftab === 'mine' && !q ? '<button class="ui-btn" type="button" data-create style="margin-top:14px">Create a food</button>' : '') + '</div>';
    } else {
      body.innerHTML = '<div class="cl-flist cl-card">' + list.slice(0, 200).map(function (f) {
        return '<div class="ui-swipe" data-fswipe="' + f.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row"><div class="cl-frow" role="button" tabindex="0" data-food="' + f.id + '">' +
          '<span class="cl-thumb">' + (f.thumb ? '<img src="' + esc(f.thumb) + '" alt="">' : icon(f.mine ? 'pen' : 'fork')) + '</span><span class="cl-fmain"><b>' + esc(f.name) + '</b><span>' + esc(foodLine(f)) + '</span></span>' +
          '<button class="cl-fstar' + (f.fav ? ' on' : '') + '" type="button" data-star="' + f.id + '" aria-label="' + (f.fav ? 'Take out of saved' : 'Save') + '">' + icon(f.fav ? 'starfill' : 'star') + '</button>' +
          '<button class="cl-fplus" type="button" data-plus="' + f.id + '" aria-label="Log ' + esc(f.name) + '">' + icon('add') + '</button></div></div></div>';
      }).join('') + '</div>';
    }
    $$('#f-body [data-food]').forEach(function (r) { r.onclick = function (e) { if (e.target.closest('[data-star],[data-plus]')) return; var f = S.foods[r.getAttribute('data-food')]; if (f) openAmt(libFood(f), mealNow(), true); }; });
    $$('#f-body [data-star]').forEach(function (b) { b.onclick = function () { var f = S.foods[b.getAttribute('data-star')]; if (!f) return; f.fav = f.fav ? 0 : 1; save(); renderFoods(); UI.toast(f.fav ? 'Saved' : 'Taken out of saved'); }; });
    $$('#f-body [data-plus]').forEach(function (b) { b.onclick = function () { var f = S.foods[b.getAttribute('data-plus')]; if (!f) return; V.day = today(); logItems([fromLib(f)], mealNow(), today()); }; });
    $$('#f-body [data-fswipe]').forEach(function (w) { UI.swipeRow(w, function () { var id = w.getAttribute('data-fswipe'), f = S.foods[id]; if (!f) return; delete S.foods[id]; save(); renderFoods(); UI.toast(f.name + ' deleted', { undo: function () { S.foods[id] = f; save(); renderFoods(); } }); }); });
    $$('#f-body [data-create]').forEach(function (b) { b.onclick = openMake; });
  }
  function libFood(f) { return { name: f.name, brand: f.brand, per100: f.per100, sg: f.sg, sl: f.sl, serv: f.serv, fid: f.id, thumb: f.thumb, src: 'food' }; }
  function fromLib(f) { var o = oneServing(f); return { name: f.name, brand: f.brand, k: o.k, p: o.p, c: o.c, f: o.f, amt: o.amt, src: 'food', fid: f.id, thumb: f.thumb }; }

  /* ---------- Settings ---------- */
  function setRow(title, value, act) { return '<button class="ui-row" type="button" data-act="' + act + '"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span></span>' + (value ? '<span class="ui-row-value">' + value + '</span>' : '') + icon('forward', 'ui-chev') + '</button>'; }
  function segRow(title, key, opts) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + title + '</span></span><div class="ui-seg" data-unit="' + key + '">' + opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '"' + (S.units[key] === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div></div>'; }
  function renderSet() {
    var g = S.goal;
    $('#s-goal').innerHTML = setRow('Daily ' + eWord().toLowerCase(), g ? eS(g.kcal) + ' ' + eU() : 'Not set', 'mine') +
      setRow('Protein, carbs, fat', g ? Math.round(g.p) + ' · ' + Math.round(g.c) + ' · ' + Math.round(g.f) + ' g' : '–', 'mine') +
      setRow('Work out my goal', '', 'work') +
      '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Water a day</span></span><div class="ui-stepper"><button type="button" id="s-w-dn" aria-label="Less water">' + icon('minus', 'sm') + '</button><span id="s-w" style="min-width:64px">' + lS(S.water.goal) + '</span><button type="button" id="s-w-up" aria-label="More water">' + icon('add', 'sm') + '</button></div></div>';
    $('#s-units').innerHTML = segRow('Energy', 'e', [['kcal', 'kcal'], ['kj', 'kJ']]) + segRow('Weight', 'w', [['kg', 'kg'], ['st', 'st, lb'], ['lb', 'lb']]) + segRow('Height', 'h', [['cm', 'cm'], ['ft', 'ft, in']]);
    $('#s-count').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Add exercise to what\\'s left</span></span><button class="ui-switch" type="button" role="switch" id="s-burn" aria-label="Add exercise to what\\'s left" aria-checked="' + (S.opt.burn ? 'true' : 'false') + '"></button></div>';
    $('#s-data').innerHTML = setRow('Copy my log', '', 'out') + setRow('Sources', '', 'src') + '<button class="ui-row" type="button" id="s-wipe" data-confirm="Every day you logged, your foods, weigh-ins and goal. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>';
    $$('#set [data-act]').forEach(function (b) { b.onclick = function () { var a = b.getAttribute('data-act'); if (a === 'out') openOut(); else if (a === 'src') openSources(); else openGoal(a); }; });
    $('#s-w-dn').onclick = function () { S.water.goal = Math.max(500, S.water.goal - 250); save(); renderSet(); renderHome(); };
    $('#s-w-up').onclick = function () { S.water.goal = Math.min(5000, S.water.goal + 250); save(); renderSet(); renderHome(); };
    $$('#set [data-unit] button').forEach(function (b) { b.onclick = function () { S.units[b.parentNode.getAttribute('data-unit')] = b.getAttribute('data-v'); heroShown = null; save(); renderSet(); renderAll(); }; });
    $('#s-burn').onclick = function () { S.opt.burn = !S.opt.burn; UI.sw($('#s-burn'), S.opt.burn); save(); renderAll(); };
    $('#s-wipe').onclick = function () {
      var keep = JSON.parse(JSON.stringify(S));
      S.days = {}; S.foods = {}; S.weights = {}; S.goal = null; S.prof = null; heroShown = null; V.day = today(); save(); renderSet(); renderAll();
      UI.toast('Everything deleted', { undo: function () { S = keep; save(); renderSet(); renderAll(); }, ms: 6000 });
    };
  }
  function csv() {
    var rows = [['Date', 'Meal', 'Food', 'Amount', eU(), 'Protein g', 'Carbs g', 'Fat g']];
    Object.keys(S.days).sort().forEach(function (k) { (S.days[k].items || []).forEach(function (x) { rows.push([k, mealOf(x.meal).name, x.name, x.amt || '', Math.round(eN(num(x.k))), r1(num(x.p)), r1(num(x.c)), r1(num(x.f))]); }); });
    return rows.map(function (r) { return r.map(function (v) { v = String(v); return /[",\\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\\n');
  }
  function openOut() { $('#out-text').value = csv(); UI.sheet('out'); }

  /* ---------- the log menu ---------- */
  var LOGMEAL = 'b';
  function mealChips(sel) { return MEALS.map(function (m) { return '<button class="ui-chip' + (m.id === sel ? ' on' : '') + '" type="button" data-m="' + m.id + '">' + m.name + '</button>'; }).join(''); }
  function bindMeal(el, set) { $$(el + ' [data-m]').forEach(function (b) { b.onclick = function () { set(b.getAttribute('data-m')); $$(el + ' [data-m]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; }); }
  function openLog(meal) {
    LOGMEAL = meal || (V.day === today() ? mealNow() : 'd');
    $('#log-title').textContent = meal ? 'Add to ' + mealOf(meal).name.toLowerCase() : 'Log food';
    var opts = [
      ['snap', ART.snap, 'Snap a photo', 'It reads your plate', '#f2a65a', can('photo') && can('food')],
      ['say', ART.say, 'Describe it', 'In your own words', '#3d86f0', can('food')],
      ['code', ART.code, 'Scan a barcode', 'Packets and drinks', '#2f9e5b', can('web')],
      ['find', ART.find, 'Search foods', 'Shop-bought and yours', '#7c5cf0', true]
    ];
    $('#log-opts').innerHTML = opts.map(function (o) { return '<button class="ui-opt" type="button" data-opt="' + o[0] + '"' + (o[5] ? '' : ' disabled') + '><span class="cl-optart" style="background:color-mix(in srgb,' + o[4] + ' 15%,var(--surface))">' + o[1] + '</span><span><b>' + o[2] + '</b><small>' + (o[5] ? o[3] : 'Works inside Everything') + '</small></span></button>'; }).join('');
    var rec = recent().slice(0, 10);
    $('#log-recent-wrap').hidden = !rec.length;
    $('#log-recent').innerHTML = rec.map(function (f) { return '<button class="cl-rchip" type="button" data-rf="' + f.id + '"><span>' + esc(f.name) + '</span><small>' + eS(oneServing(f).k) + '</small><i>' + icon('add') + '</i></button>'; }).join('');
    $('#log-more').innerHTML = [['quick', 'bolt', 'Quick add ' + eWord().toLowerCase()], ['burn', 'walk', 'Exercise'], ['water', 'drop', 'A glass of water'], ['weigh', 'scale', 'Your weight']].map(function (r) { return '<button class="ui-row has-icon" type="button" data-more="' + r[0] + '"><span class="ui-row-icon">' + icon(r[1]) + '</span><span class="ui-row-main"><span class="ui-row-title">' + r[2] + '</span></span>' + icon('forward', 'ui-chev') + '</button>'; }).join('');
    $$('#log-opts [data-opt]').forEach(function (b) { b.onclick = function () { var o = b.getAttribute('data-opt'); UI.close('log'); setTimeout(function () { if (o === 'snap') snap(LOGMEAL); else if (o === 'say') openSay(); else if (o === 'code') openCode(); else openFind(''); }, o === 'snap' ? 120 : 260); }; });
    $$('#log-recent [data-rf]').forEach(function (b) { b.onclick = function () { var f = S.foods[b.getAttribute('data-rf')]; if (!f) return; UI.close('log'); logItems([fromLib(f)], LOGMEAL); }; });
    $$('#log-more [data-more]').forEach(function (b) { b.onclick = function () { var o = b.getAttribute('data-more'); UI.close('log'); setTimeout(function () { if (o === 'quick') openQuick(); else if (o === 'burn') openBurn(); else if (o === 'weigh') openWeigh(); else water(1); }, 260); }; });
    UI.sheet('log');
  }

  /* ---------- a photo or words, read by the AI: the estimate to check ---------- */
  var EST = null;
  var cap = function (s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1); };
  function autoName(parts) { var n = parts.map(function (x) { return x.name; }).filter(Boolean); return n.length <= 2 ? n.join(' and ') : n.slice(0, 2).join(', ') + ' and more'; }
  function totalsOf(parts) { return parts.reduce(function (a, x) { a.k += num(x.k); a.p += num(x.p); a.c += num(x.c); a.f += num(x.f); return a; }, { k: 0, p: 0, c: 0, f: 0 }); }
  function sureText(s) { return s === 'high' ? 'Estimated by AI, so it can be wrong. Change anything that\\'s off.' : s === 'low' ? 'A rough guess by AI, so it can be wrong. Check the amounts before you log it.' : 'Estimated by AI, so it can be wrong. Check the amounts.'; }
  async function snap(meal) {
    if (!can('photo') || !can('food')) return;
    var p = null; try { p = await host.photo(); } catch (e) { p = null; }
    if (!p) return;
    EST = { meal: meal, thumb: p.thumb || null, busy: 'photo', src: 'photo', parts: [], name: '', pid: p.id };
    renderEst(); UI.sheet('est', { onClose: function () { EST = null; } });
    readPhoto();
  }
  async function readPhoto() {
    var E = EST; if (!E) return;
    E.busy = 'photo'; E.fail = E.no = ''; renderEst();
    var r = null; try { r = await host.food({ photo: E.pid }); } catch (e) { r = null; }
    if (EST !== E) return;
    if (r && r.barcode && !(r.items && r.items.length)) { UI.close('est'); lookCode(String(r.barcode), E.meal); return; }
    E.asked = !r && await saidNo(); if (EST !== E) return;
    fillEst(r);
  }
  async function readWords(text, meal) {
    EST = { meal: meal, busy: 'words', src: 'words', parts: [], name: '', text: text };
    renderEst(); UI.sheet('est', { onClose: function () { EST = null; } });
    var E = EST, r = null;
    try { r = await host.food({ text: text }); } catch (e) { r = null; }
    E.asked = !r && await saidNo(); if (EST !== E) return; // they said not now to Claude: not a fault of their words (22 December 2026)
    fillEst(r);
  }
  function fillEst(r) {
    var E = EST; if (!E) return;
    E.busy = '';
    if (!r || !Array.isArray(r.items) || !r.items.length) { // turned down, with a sentence of ours; or never asked (no signal, or "Not now"); or nothing in it to eat
      E.no = r && r.no ? String(r.no) : '';
      E.fail = !r ? (E.src === 'photo' ? 'Your photo wasn\\'t read' : 'Nothing was worked out') : E.src === 'photo' ? 'It couldn\\'t find food in that photo.' : 'It couldn\\'t work that one out.';
      renderEst(); return;
    }
    E.parts = r.items.slice(0, 12).map(function (x) { var g = num(x.grams), k = num(x.kcal); return { name: cap(x.name || 'Food'), g: g, k: k, p: num(x.protein), c: num(x.carbs), f: num(x.fat), g0: g, k0: k, p0: num(x.protein), c0: num(x.carbs), f0: num(x.fat) }; });
    E.sure = r.sure || 'medium'; E.note = String(r.note || '').slice(0, 200);
    E.name = E.parts.length === 1 ? E.parts[0].name : E.src === 'words' && E.text && E.text.length <= 60 ? cap(E.text) : autoName(E.parts);
    renderEst();
  }
  function estTotals() {
    var T = totalsOf(EST.parts);
    var big = $('#est-k'); if (big) big.innerHTML = eS(T.k) + '<small>' + eU() + '</small>';
    var mc = $('#est-m'); if (mc) mc.innerHTML = macroChips(T);
    var go = $('#est-log'); if (go) go.disabled = !EST.parts.filter(function (x) { return x.name && x.k > 0; }).length;
  }
  function renderEst() {
    var E = EST, body = $('#est-body'); if (!E) return;
    $('#est-title').textContent = E.src === 'photo' ? 'Your photo' : 'Your meal';
    var h = E.thumb ? '<div class="cl-shot"><img src="' + esc(E.thumb) + '" alt="Your photo">' + (E.busy ? '<div class="corners"><i></i><i></i><i></i><i></i></div><div class="scan"></div>' : '') + '</div>' : '';
    if (E.busy) {
      body.innerHTML = h + '<div class="cl-busy"><span class="cl-spin"></span><b>' + (E.busy === 'photo' ? 'Reading your photo' : 'Working it out') + '</b><p>' + (E.text ? '“' + esc(E.text) + '”' : 'This takes a few seconds.') + '</p></div>';
      return;
    }
    if (E.no) {
      body.innerHTML = h + '<div class="cl-busy"><p style="color:var(--ink)">' + esc(E.no) + '</p></div><div class="cl-sheetbar"><button class="ui-btn gray block" type="button" id="est-shut">Close</button></div>';
      $('#est-shut').onclick = function () { UI.close('est'); };
      return;
    }
    if (E.fail) {
      body.innerHTML = h + '<div class="cl-busy"><b>' + esc(E.fail) + '</b><p>' + (E.asked ? 'It needs your OK to ask Claude, and that was not given. Try again to say yes.' : E.src === 'photo' ? 'Try again, or say what it was instead.' : 'Try saying it another way, or search for it.') + '</p></div><div class="cl-sheetbar"><button class="ui-btn gray" type="button" id="est-other">' + (E.src === 'photo' ? 'Describe it' : 'Search instead') + '</button><button class="ui-btn" type="button" id="est-retry">Try again</button></div>';
      $('#est-retry').onclick = function () { if (E.src === 'photo') readPhoto(); else { UI.close('est'); setTimeout(function () { openSay(E.text); }, 280); } };
      $('#est-other').onclick = function () { var t = E.text; UI.close('est'); setTimeout(function () { if (E.src === 'photo') openSay(''); else openFind(t || ''); }, 280); };
      return;
    }
    h += '<div class="cl-esttop"><div class="ui-bignum" id="est-k"></div></div><div class="cl-macros" id="est-m"></div>';
    h += '<div class="cl-sure">' + icon('sliders') + '<span>' + sureText(E.sure) + (E.note ? ' ' + esc(E.note) : '') + '</span></div>';
    h += '<div class="cl-namefield"><div class="ui-list" style="border-radius:14px"><label class="ui-row"><input enterkeyhint="done" id="est-name" maxlength="80" placeholder="Name this meal" value="' + esc(E.name) + '" aria-label="Name"></label></div></div>';
    h += '<div class="cl-parts"><div class="cl-parthead"><span>In it</span><span>Grams</span><span>' + eU() + '</span><span></span></div>' + E.parts.map(function (x, i) {
      return '<div class="cl-part" data-pi="' + i + '"><input enterkeyhint="done" value="' + esc(x.name) + '" data-f="name" placeholder="What else?" aria-label="Food"><input enterkeyhint="done" class="n" inputmode="decimal" value="' + (x.g ? Math.round(x.g) : '') + '" data-f="g" placeholder="–" aria-label="Grams"><input enterkeyhint="done" class="n" inputmode="numeric" value="' + (x.k ? Math.round(eN(x.k)) : '') + '" data-f="k" placeholder="0" aria-label="' + eU() + '"><button class="x" type="button" data-rm="' + i + '" aria-label="Take out">' + icon('close') + '</button></div>';
    }).join('') + '<button class="cl-addpart" type="button" id="est-add">' + icon('add') + 'Add something it missed</button></div>';
    h += '<div class="cl-mealpick"><div class="ui-chips" id="est-meal">' + mealChips(E.meal) + '</div></div>';
    h += '<div class="cl-sheetbar"><button class="ui-btn block" type="button" id="est-log">Log it</button></div>';
    body.innerHTML = h; estTotals();
    $('#est-name').oninput = function () { E.name = this.value; };
    $$('#est-body [data-pi] input').forEach(function (inp) {
      inp.oninput = function () {
        var x = E.parts[+inp.parentNode.getAttribute('data-pi')], f = inp.getAttribute('data-f');
        if (f === 'name') { x.name = inp.value; if (E.parts.length === 1) { E.name = inp.value; $('#est-name').value = inp.value; } }
        else if (f === 'g') {
          x.g = num(inp.value);
          if (x.g0 > 0) { var m = x.g / x.g0; x.k = x.k0 * m; x.p = x.p0 * m; x.c = x.c0 * m; x.f = x.f0 * m; inp.parentNode.querySelector('[data-f="k"]').value = x.k ? Math.round(eN(x.k)) : ''; }
        } else {
          x.k = eIn(inp.value);
          if (x.k0 > 0) { var mk = x.k / x.k0; x.p = x.p0 * mk; x.c = x.c0 * mk; x.f = x.f0 * mk; }
        }
        estTotals();
      };
    });
    $$('#est-body [data-rm]').forEach(function (b) { b.onclick = function () { E.parts.splice(+b.getAttribute('data-rm'), 1); if (!E.parts.length) E.parts.push({ name: '', g: 0, k: 0, p: 0, c: 0, f: 0, g0: 0, k0: 0, p0: 0, c0: 0, f0: 0 }); renderEst(); }; });
    $('#est-add').onclick = function () { E.parts.push({ name: '', g: 0, k: 0, p: 0, c: 0, f: 0, g0: 0, k0: 0, p0: 0, c0: 0, f0: 0 }); renderEst(); var ins = $$('#est-body [data-f="name"]'); if (ins.length) ins[ins.length - 1].focus(); };
    bindMeal('#est-meal', function (m) { E.meal = m; });
    $('#est-log').onclick = function () {
      var parts = E.parts.filter(function (x) { return x.name && num(x.k) > 0; });
      if (!parts.length) return;
      var T = totalsOf(parts), one = parts.length === 1, name = (E.name || '').trim() || autoName(parts);
      var it = { name: name, k: T.k, p: T.p, c: T.c, f: T.f, amt: one ? (parts[0].g ? Math.round(parts[0].g) + ' g' : '1 portion') : '1 portion', src: E.src, thumb: E.thumb || null };
      if (!one) it.parts = parts.map(function (x) { return { name: x.name, g: Math.round(num(x.g)), k: Math.round(num(x.k)), p: r1(x.p), c: r1(x.c), f: r1(x.f) }; });
      var meal = E.meal; EST = null; UI.close('est');
      logItems([it], meal);
    };
  }

  /* ---------- in their own words ---------- */
  var EG = ['Two eggs on toast and a flat white', 'Chicken caesar wrap and a can of cola', 'Spaghetti bolognese, a big bowl', 'Jacket potato with beans and cheese', 'Porridge with a banana and honey'];
  function openSay(text) {
    var inp = $('#say-in'); inp.value = text || ''; $('#say-go').disabled = !inp.value.trim();
    $('#say-eg').innerHTML = EG.map(function (e) { return '<button class="ui-chip" type="button">' + esc(e) + '</button>'; }).join('');
    $$('#say-eg .ui-chip').forEach(function (c) { c.onclick = function () { inp.value = c.textContent; $('#say-go').disabled = false; inp.focus(); }; });
    UI.sheet('say'); setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 360);
  }
  $('#say-in').oninput = function () { $('#say-go').disabled = !this.value.trim(); };
  $('#say-go').onclick = function () { var t = $('#say-in').value.trim(); if (!t || !can('food')) return; UI.close('say'); setTimeout(function () { readWords(t, LOGMEAL); }, 260); };

  /* ---------- barcodes ---------- */
  function openCode(digits, msg) {
    var withPhoto = can('photo') && can('food');
    $('#code-in').value = digits || ''; $('#code-go').disabled = (digits || '').length < 6; $('#code-msg').textContent = msg || '';
    $('#code-photo-wrap').hidden = !withPhoto; $('#code-or').textContent = withPhoto ? 'Or type the numbers under it' : 'Type the numbers under the barcode';
    $('#code-photo').disabled = false;
    UI.sheet('code');
  }
  $('#code-in').oninput = function () { this.value = this.value.replace(/\\D/g, ''); $('#code-go').disabled = this.value.length < 6; };
  $('#code-go').onclick = function () { lookCode($('#code-in').value, LOGMEAL); };
  $('#code-photo').onclick = async function () {
    var p = null; try { p = await host.photo(); } catch (e) { p = null; }
    if (!p) return;
    var btn = $('#code-photo'); btn.disabled = true; $('#code-msg').textContent = 'Reading the barcode…';
    var r = null; try { r = await host.food({ photo: p.id }); } catch (e) { r = null; }
    btn.disabled = false;
    var digits = r && r.barcode ? String(r.barcode).replace(/\\D/g, '') : '';
    if (!digits) { $('#code-msg').textContent = r ? 'It couldn\\'t read a barcode in that photo. Try again from closer, or type the numbers.' : 'Your photo wasn\\'t read. Try again, or type the numbers.'; return; }
    $('#code-in').value = digits; lookCode(digits, LOGMEAL);
  };
  async function lookCode(code, meal) {
    code = String(code || '').replace(/\\D/g, '');
    if (!can('web') || code.length < 6) return;
    var open = $('#code').classList.contains('is-open');
    if (open) $('#code-msg').textContent = 'Looking it up…';
    var r = null; try { r = await host.web('barcode', { code: code }); } catch (e) { r = null; }
    if (!r || !r.item || !r.item.per100 || r.item.per100.kcal == null) {
      var msg = !r && await saidNo() ? 'Nothing was looked up. Tap Look it up to try again.' : r ? 'That one isn\\'t in the food database. Search for it by name, or quick add it.' : 'Couldn\\'t look it up just now. Check your signal and try again.';
      if (open) $('#code-msg').textContent = msg; else openCode(code, msg);
      return;
    }
    UI.close('code'); setTimeout(function () { openAmt(fromOFF(r.item, 'code'), meal); }, open ? 260 : 0);
  }
  function fromOFF(x, src) {
    var p = x.per100 || {};
    return { name: cap(x.name), brand: x.brand || '', per100: { k: num(p.kcal), p: num(p.protein), c: num(p.carbs), f: num(p.fat) }, sg: x.serving && num(x.serving.grams) > 0 ? num(x.serving.grams) : null, sl: x.serving && x.serving.label ? String(x.serving.label) : null, src: src };
  }

  /* ---------- searching ---------- */
  var FIND = { q: '', items: null, busy: false, err: '' }, findT = 0, findSeq = 0;
  function openFind(q) { $('#find-q').value = q || ''; FIND = { q: '', items: null, busy: false, err: '' }; renderFind(); UI.sheet('find'); setTimeout(function () { try { $('#find-q').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 360); if (q) runFind(); }
  function renderFind() {
    var q = $('#find-q').value.trim(), ql = q.toLowerCase(), h = '';
    var mine = foodList().filter(function (f) { return q ? f.name.toLowerCase().indexOf(ql) >= 0 || String(f.brand || '').toLowerCase().indexOf(ql) >= 0 : f.last; }).sort(function (a, b) { return (b.last || 0) - (a.last || 0); }).slice(0, q ? 8 : 6);
    if (mine.length) h += '<div class="cl-sublabel">' + (q ? 'Your foods' : 'Recent') + '</div>' + mine.map(function (f) { return '<button class="cl-frow" type="button" data-lib="' + f.id + '"><span class="cl-fmain"><b>' + esc(f.name) + '</b><span>' + esc(foodLine(f)) + '</span></span><span class="cl-fplus" data-lplus="' + f.id + '" aria-label="Log ' + esc(f.name) + '">' + icon('add') + '</span></button>'; }).join('');
    if (q.length >= 2 && can('web')) {
      if (FIND.q === q && FIND.busy) h += '<div class="cl-sublabel">In the shops</div><div class="cl-note"><span class="cl-spin" style="display:inline-block;width:22px;height:22px;border-width:2.5px"></span></div>';
      else if (FIND.q === q && FIND.items) h += '<div class="cl-sublabel">In the shops</div>' + (FIND.items.length ? FIND.items.map(function (x, i) {
        var line = [x.brand, x.serving && num(x.serving.grams) > 0 ? (x.serving.label || x.serving.grams + ' g') + ' · ' + eS(x.per100.kcal * x.serving.grams / 100) + ' ' + eU() : '100 g · ' + eS(x.per100.kcal) + ' ' + eU()].filter(Boolean).join(' · ');
        return '<button class="cl-frow" type="button" data-off="' + i + '"><span class="cl-fmain"><b>' + esc(cap(x.name)) + '</b><span>' + esc(line) + '</span></span>' + icon('forward', 'ui-chev') + '</button>';
      }).join('') + '<p class="cl-credit">Food data: Open Food Facts</p>' : '<p class="cl-note">Nothing in the shops by that name. Try fewer words, or <button class="ui-navbtn" type="button" id="find-quick" style="display:inline;height:auto;min-width:0;padding:0">quick add it</button>.</p>');
      else if (FIND.q === q && FIND.err) h += FIND.no ? '<button class="cl-note cl-again" type="button" id="find-again">' + esc(FIND.err) + '</button>' : '<p class="cl-note">' + esc(FIND.err) + '</p>';
    }
    if (!q && !mine.length) h += '<p class="cl-note">Search for anything from the shops by name, like “oat milk” or “salt and vinegar crisps”.</p>';
    if (q.length >= 2 && !can('web') && !mine.length) h += '<p class="cl-note">Nothing in your foods by that name. Searching the shops works inside Everything.</p>';
    $('#find-body').innerHTML = h;
    $$('#find-body [data-lib]').forEach(function (b) { b.onclick = function (e) { var f = S.foods[b.getAttribute('data-lib')]; if (!f) return; if (e.target.closest('[data-lplus]')) { UI.close('find'); logItems([fromLib(f)], LOGMEAL); return; } openAmt(libFood(f), LOGMEAL); }; });
    $$('#find-body [data-off]').forEach(function (b) { b.onclick = function () { var x = FIND.items[+b.getAttribute('data-off')]; if (x) openAmt(fromOFF(x, 'search'), LOGMEAL); }; });
    if ($('#find-again')) $('#find-again').onclick = runFind;
    if ($('#find-quick')) $('#find-quick').onclick = function () { UI.close('find'); setTimeout(openQuick, 260); };
  }
  async function runFind() {
    var q = $('#find-q').value.trim();
    if (q.length < 2 || !can('web')) { renderFind(); return; }
    var seq = ++findSeq; FIND = { q: q, items: null, busy: true, err: '' }; renderFind();
    var r = null; try { r = await host.web('food', { q: q, n: 25 }); } catch (e) { r = null; }
    var no = !r && await saidNo();
    if (seq !== findSeq) return;
    FIND = { q: q, busy: false, items: r && Array.isArray(r.items) ? r.items.filter(function (x) { return x && x.name && x.per100 && x.per100.kcal != null; }).slice(0, 25) : null, no: no, err: r ? '' : no ? 'Nothing was looked up. Tap to try again.' : 'Couldn\\'t search just now. Check your signal and try again.' };
    if (!FIND.items && !FIND.err) FIND.items = [];
    renderFind();
  }
  $('#find-q').oninput = function () { clearTimeout(findT); renderFind(); findT = setTimeout(runFind, 550); };
  $('#find-q').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(findT); runFind(); this.blur(); } };

  /* ---------- how much ---------- */
  var AMT = null;
  var fmtN = function (n) { n = Math.round(num(n) * 100) / 100; return String(n); };
  function openAmt(food, meal, fromFoods) {
    var unit = food.serv || food.sg ? 'serv' : 'g';
    AMT = { f: food, meal: meal || LOGMEAL || mealNow(), unit: unit, n: unit === 'g' ? 100 : 1, day: fromFoods ? today() : V.day };
    renderAmt(); UI.sheet('amt');
  }
  function amtValues() {
    var f = AMT.f, n = num(AMT.n), base;
    if (AMT.unit === 'g' && f.per100) { var m = n / 100; return { k: f.per100.k * m, p: f.per100.p * m, c: f.per100.c * m, f: f.per100.f * m, amt: Math.round(n) + ' g' }; }
    base = f.serv ? { k: num(f.serv.k), p: num(f.serv.p), c: num(f.serv.c), f: num(f.serv.f), label: f.serv.label } : { k: f.per100.k * f.sg / 100, p: f.per100.p * f.sg / 100, c: f.per100.c * f.sg / 100, f: f.per100.f * f.sg / 100, label: f.sl || f.sg + ' g' };
    return { k: base.k * n, p: base.p * n, c: base.c * n, f: base.f * n, amt: (n === 1 ? '' : fmtN(n) + ' × ') + base.label };
  }
  function amtShow() {
    var v = amtValues();
    $('#amt-k').innerHTML = eS(v.k) + '<small>' + eU() + '</small>';
    $('#amt-m').innerHTML = macroChips(v);
    $('#amt-u').textContent = AMT.unit === 'g' ? 'g' : num(AMT.n) === 1 ? 'serving' : 'servings';
    $('#amt-add').disabled = !(num(AMT.n) > 0);
  }
  function renderAmt() {
    var f = AMT.f, hasG = !!f.per100, hasS = !!(f.serv || f.sg);
    var quick = AMT.unit === 'g' ? [50, 100, 150, 200] : [0.5, 1, 1.5, 2];
    var h = '<div class="cl-amtsub" style="padding-top:4px"><b style="color:var(--ink);font-size:17px;font-weight:600">' + esc(f.name) + '</b>' + (f.brand ? '<br>' + esc(f.brand) : '') + '</div>';
    h += '<div class="ui-bigfield"><input enterkeyhint="done" id="amt-n" inputmode="decimal" value="' + fmtN(AMT.n) + '" aria-label="How much"><span id="amt-u"></span></div>';
    if (hasG && hasS) h += '<div class="cl-amt"><div class="ui-seg" id="amt-unit" style="min-width:220px"><button type="button" data-u="serv"' + (AMT.unit === 'serv' ? ' class="on"' : '') + '>Servings</button><button type="button" data-u="g"' + (AMT.unit === 'g' ? ' class="on"' : '') + '>Grams</button></div></div>';
    h += '<div class="cl-quick">' + quick.map(function (q) { return '<button class="ui-chip' + (num(AMT.n) === q ? ' on' : '') + '" type="button" data-q="' + q + '">' + (AMT.unit === 'g' ? q + ' g' : q === 0.5 ? '½' : q === 1.5 ? '1½' : q) + '</button>'; }).join('') + '</div>';
    h += '<div class="cl-esttop" style="justify-content:center;padding-top:18px"><div class="ui-bignum" style="font-size:34px" id="amt-k"></div></div><div class="cl-macros" style="justify-content:center" id="amt-m"></div>';
    h += '<div class="cl-mealpick"><div class="ui-chips" id="amt-meal" style="justify-content:center">' + mealChips(AMT.meal) + '</div></div>';
    if (f.per100) h += '<p class="cl-credit" style="text-align:center;padding-bottom:4px">In 100 g: ' + eS(f.per100.k) + ' ' + eU() + ', protein ' + r1(f.per100.p) + ' g, carbs ' + r1(f.per100.c) + ' g, fat ' + r1(f.per100.f) + ' g' + (f.sl && AMT.unit === 'serv' && !f.serv ? '. A serving is ' + esc(f.sl) : '') + (f.src === 'code' || f.src === 'search' ? '<br>Food data: Open Food Facts' : '') + '</p>';
    $('#amt-body').innerHTML = h; amtShow();
    $('#amt-n').oninput = function () { AMT.n = num(this.value); $$('#amt-body [data-q]').forEach(function (c) { c.classList.toggle('on', num(c.getAttribute('data-q')) === AMT.n); }); amtShow(); };
    $$('#amt-body [data-q]').forEach(function (c) { c.onclick = function () { AMT.n = num(c.getAttribute('data-q')); $('#amt-n').value = fmtN(AMT.n); $$('#amt-body [data-q]').forEach(function (x) { x.classList.toggle('on', x === c); }); amtShow(); }; });
    $$('#amt-unit [data-u]').forEach(function (b) { b.onclick = function () { var u = b.getAttribute('data-u'); if (u === AMT.unit) return; var g = AMT.unit === 'g' ? num(AMT.n) : num(AMT.n) * (f.sg || 100); AMT.unit = u; AMT.n = u === 'g' ? Math.round(g) : 1; renderAmt(); }; });
    bindMeal('#amt-meal', function (m) { AMT.meal = m; });
  }
  $('#amt-add').onclick = function () {
    if (!AMT || !(num(AMT.n) > 0)) return;
    var v = amtValues(), f = AMT.f, day = AMT.day, meal = AMT.meal;
    logItems([{ name: f.name, brand: f.brand, k: v.k, p: v.p, c: v.c, f: v.f, amt: v.amt, src: f.src || 'search', per100: f.per100, sg: f.sg, sl: f.sl, fid: f.fid, thumb: f.thumb }], meal, day);
    UI.close('amt'); UI.close('find');
  };

  /* ---------- quick add ---------- */
  var QMEAL = 'b';
  function openQuick() {
    ['q-kcal', 'q-name', 'q-p', 'q-c', 'q-f'].forEach(function (id) { $('#' + id).value = ''; });
    QMEAL = LOGMEAL || mealNow(); $('#q-meal').innerHTML = mealChips(QMEAL); bindMeal('#q-meal', function (m) { QMEAL = m; });
    $('#q-add').disabled = true; UI.sheet('quick'); setTimeout(function () { try { $('#q-kcal').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 360);
  }
  $('#q-kcal').oninput = function () { this.value = this.value.replace(/[^\\d]/g, ''); $('#q-add').disabled = !(num(this.value) > 0); };
  $('#q-add').onclick = function () {
    var k = eIn($('#q-kcal').value); if (!(k > 0)) return;
    var name = $('#q-name').value.trim();
    logItems([{ name: name || 'Quick add', k: k, p: num($('#q-p').value), c: num($('#q-c').value), f: num($('#q-f').value), amt: '', src: 'quick', noLib: !name }], QMEAL);
    UI.close('quick');
  };

  /* ---------- exercise ---------- */
  // calories an hour for each kilo, from the 2024 Compendium of Physical Activities (22 December 2026; its codes 17190, 12050,
  // 02061, 01014, 18240, 15610, 02175 and 03033). It asks for its figures to be used as they are, so do not round them.
  var KINDS = [['Walking', 'walk', 3.8], ['Running', 'flame', 9.3], ['Gym', 'dumbbell', 5], ['Cycling', 'timer', 7], ['Swimming', 'drop', 5.8], ['Football', 'target', 7], ['Yoga', 'leaf', 2.3], ['Dancing', 'heart', 5]];
  var B = { i: 0, touched: false };
  function burnGuess() { var kg = kgNow() || 70, mins = num($('#b-min').value); return Math.round(KINDS[B.i][2] * kg * mins / 60); }
  function openBurn() {
    B = { i: 0, touched: false };
    $('#b-kind').innerHTML = KINDS.map(function (k, i) { return '<button class="ui-chip' + (i === B.i ? ' on' : '') + '" type="button" data-k="' + i + '">' + k[0] + '</button>'; }).join('');
    $$('#b-kind [data-k]').forEach(function (c) { c.onclick = function () { B.i = +c.getAttribute('data-k'); $$('#b-kind [data-k]').forEach(function (x) { x.classList.toggle('on', x === c); }); if (!B.touched) $('#b-kcal').value = Math.round(eN(burnGuess())); }; });
    $('#b-min').value = 30; $('#b-kcal').value = Math.round(eN(burnGuess()));
    $('#b-note').textContent = kgNow() ? 'An estimate for your weight of ' + wS(kgNow()) + ', from the Compendium of Physical Activities. Change it if your watch says different.' : 'An estimate for somebody who weighs ' + wS(70) + ', from the Compendium of Physical Activities. Log your weight for a closer number.';
    UI.sheet('burn');
  }
  $('#b-min').oninput = function () { this.value = this.value.replace(/\\D/g, ''); if (!B.touched) $('#b-kcal').value = Math.round(eN(burnGuess())); };
  $('#b-kcal').oninput = function () { this.value = this.value.replace(/\\D/g, ''); B.touched = true; };
  $('#b-add').onclick = function () {
    var k = eIn($('#b-kcal').value); if (!(k > 0)) return;
    var day = V.day, d = dayMake(day), x = { id: uid(), name: KINDS[B.i][0], icon: KINDS[B.i][1], min: num($('#b-min').value) || null, k: Math.round(k) };
    d.burn.push(x); save(); UI.close('burn'); renderAll();
    UI.toast(x.name + ' added', { undo: function () { var dd = dayMake(day); dd.burn = dd.burn.filter(function (y) { return y.id !== x.id; }); save(); renderAll(); } });
  };

  /* ---------- weight ---------- */
  var W = { when: today() };
  function wFields(kg) {
    if (S.units.w === 'st') { var lb = kg ? kg * LB : 0, st = Math.floor(lb / 14), rest = kg ? r1(lb - st * 14) : ''; return '<input enterkeyhint="done" id="w-a" inputmode="numeric" style="width:2.2ch" value="' + (kg ? st : '') + '" placeholder="11" aria-label="Stone"><span>st</span><input enterkeyhint="done" id="w-b" inputmode="decimal" style="width:2.8ch" value="' + rest + '" placeholder="0" aria-label="Pounds"><span>lb</span>'; }
    if (S.units.w === 'lb') return '<input enterkeyhint="done" id="w-a" inputmode="decimal" value="' + (kg ? r1(kg * LB) : '') + '" placeholder="154" aria-label="Pounds"><span>lb</span>';
    return '<input enterkeyhint="done" id="w-a" inputmode="decimal" value="' + (kg ? r1(kg) : '') + '" placeholder="70.0" aria-label="Kilograms"><span>kg</span>';
  }
  function readKg() { var a = num(($('#w-a') || {}).value), b2 = num(($('#w-b') || {}).value); var kg = S.units.w === 'st' ? (a * 14 + b2) / LB : S.units.w === 'lb' ? a / LB : a; return kg >= 25 && kg <= 350 ? kg : 0; }
  function openWeigh() {
    W = { when: today() };
    $('#w-fields').innerHTML = wFields(kgNow());
    $$('#w-when [data-v]').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-v') === '0'); });
    $('#w-date-wrap').hidden = true; $('#w-date').max = today(); $('#w-date').value = today();
    var check = function () { $('#w-save').disabled = !readKg(); };
    $$('#w-fields input').forEach(function (i) { i.oninput = check; }); check();
    UI.sheet('weigh');
  }
  $$('#w-when [data-v]').forEach(function (c) { c.onclick = function () { var v = c.getAttribute('data-v'); $$('#w-when [data-v]').forEach(function (x) { x.classList.toggle('on', x === c); }); $('#w-date-wrap').hidden = v !== 'pick'; W.when = v === 'pick' ? ($('#w-date').value || today()) : add(today(), -num(v)); }; });
  $('#w-date').onchange = function () { if (this.value && this.value <= today()) W.when = this.value; };
  $('#w-save').onclick = function () {
    var kg = readKg(); if (!kg) return;
    var k = W.when, before = S.weights[k];
    S.weights[k] = r1(kg); if (S.prof) S.prof.kg = kgNow(); save(); UI.close('weigh'); renderAll();
    UI.toast('Weight saved: ' + wS(kg), { undo: function () { if (before == null) delete S.weights[k]; else S.weights[k] = before; save(); renderAll(); } });
  };

  /* ---------- an item already logged ---------- */
  var IT = null;
  function openItem(id) {
    var d = dayData(V.day), x = d && (d.items || []).filter(function (i) { return i.id === id; })[0];
    if (!x) return;
    IT = { id: id, day: V.day, x: x, name: x.name, meal: x.meal, mult: 1, base: { k: num(x.k), p: num(x.p), c: num(x.c), f: num(x.f) } };
    renderItem(); UI.sheet('item');
  }
  function itemVals() { return { k: IT.base.k * IT.mult, p: IT.base.p * IT.mult, c: IT.base.c * IT.mult, f: IT.base.f * IT.mult }; }
  function renderItem() {
    var x = IT.x, v = itemVals(), fav = x.fid && S.foods[x.fid] && S.foods[x.fid].fav;
    var h = x.thumb ? '<div class="cl-shot" style="height:150px"><img src="' + esc(x.thumb) + '" alt=""></div>' : '';
    h += '<div class="cl-namefield"><div class="ui-list" style="border-radius:14px"><label class="ui-row"><input enterkeyhint="done" id="i-name" maxlength="80" value="' + esc(IT.name) + '" aria-label="Name"></label></div></div>';
    h += '<div class="ui-section" style="margin-top:18px"><div class="ui-list"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">How much</span><span class="ui-row-sub" id="i-amt"></span></span><div class="ui-stepper"><button type="button" id="i-dn" aria-label="Less">' + icon('minus', 'sm') + '</button><span id="i-mult" style="min-width:48px"></span><button type="button" id="i-up" aria-label="More">' + icon('add', 'sm') + '</button></div></div></div></div>';
    h += '<div class="cl-macin" style="grid-template-columns:repeat(2,minmax(0,1fr));padding-top:14px"><label style="--k:var(--ink)"><i>' + eWord() + '</i><input enterkeyhint="done" id="i-k" inputmode="numeric"></label><label style="--k:var(--pro)"><i>Protein g</i><input enterkeyhint="done" id="i-p" inputmode="decimal"></label><label style="--k:var(--carb)"><i>Carbs g</i><input enterkeyhint="done" id="i-c" inputmode="decimal"></label><label style="--k:var(--fat)"><i>Fat g</i><input enterkeyhint="done" id="i-f" inputmode="decimal"></label></div>';
    if (x.parts && x.parts.length) h += '<div class="cl-sublabel">In it</div><div class="ui-list" style="margin:0 var(--side);border-radius:14px">' + x.parts.map(function (p) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(p.name) + '</span>' + (p.g ? '<span class="ui-row-sub">' + p.g + ' g</span>' : '') + '</span><span class="ui-row-value">' + eS(p.k) + ' ' + eU() + '</span></div>'; }).join('') + '</div>';
    h += '<div class="cl-mealpick"><div class="ui-chips" id="i-meal">' + mealChips(IT.meal) + '</div></div>';
    h += '<div class="cl-iacts"><button type="button" id="i-again">' + icon('copy') + '<span>Log again</span></button>' +
      '<button type="button" id="i-fav" class="' + (fav ? 'on' : '') + '">' + icon(fav ? 'starfill' : 'star') + '<span>' + (fav ? 'Saved' : 'Save food') + '</span></button>' +
      '<button type="button" id="i-del" class="bad">' + icon('delete') + '<span>Delete</span></button></div>';
    $('#item-body').innerHTML = h;
    var showVals = function () { var vv = itemVals(); $('#i-k').value = Math.round(eN(vv.k)); $('#i-p').value = r1(vv.p); $('#i-c').value = r1(vv.c); $('#i-f').value = r1(vv.f); $('#i-mult').textContent = fmtN(IT.mult) + '×'; $('#i-amt').textContent = (IT.mult === 1 ? '' : fmtN(IT.mult) + ' × ') + (x.amt || 'what you logged'); };
    showVals();
    $('#i-name').oninput = function () { IT.name = this.value; };
    $('#i-dn').onclick = function () { IT.mult = Math.max(0.25, Math.round((IT.mult - 0.25) * 100) / 100); showVals(); };
    $('#i-up').onclick = function () { IT.mult = Math.min(20, Math.round((IT.mult + 0.25) * 100) / 100); showVals(); };
    [['i-k', 'k'], ['i-p', 'p'], ['i-c', 'c'], ['i-f', 'f']].forEach(function (pr) { $('#' + pr[0]).oninput = function () { var val = pr[1] === 'k' ? eIn(this.value) : num(this.value); IT.base[pr[1]] = val / IT.mult; }; });
    bindMeal('#i-meal', function (m) { IT.meal = m; });
    $('#i-again').onclick = function () { var vv = itemVals(); UI.close('item'); logItems([{ name: IT.name || x.name, k: vv.k, p: vv.p, c: vv.c, f: vv.f, amt: x.amt, src: 'again', thumb: x.thumb, parts: x.parts, fid: x.fid }], mealNow(), today()); };
    $('#i-fav').onclick = function () { var f = x.fid && S.foods[x.fid]; if (!f) { f = remember(x); x.fid = f.id; } f.fav = f.fav ? 0 : 1; save(); renderItem(); renderFoods(); };
    $('#i-del').onclick = function () { UI.close('item'); delItem(IT.id); };
  }
  $('#i-save').onclick = function () {
    if (!IT) return;
    var x = IT.x, v = itemVals();
    x.name = (IT.name || '').trim() || x.name; x.meal = IT.meal;
    x.k = Math.round(v.k); x.p = r1(v.p); x.c = r1(v.c); x.f = r1(v.f);
    if (IT.mult !== 1) x.amt = fmtN(IT.mult) + ' × ' + (x.amt || 'portion');
    save(); UI.close('item'); renderAll();
  };

  /* ---------- making a food ---------- */
  function openMake() { ['m-name', 'm-serv', 'm-kcal', 'm-p', 'm-c', 'm-f'].forEach(function (id) { $('#' + id).value = ''; }); $('#m-save').disabled = true; UI.sheet('make'); setTimeout(function () { try { $('#m-name').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 360); }
  var makeCheck = function () { $('#m-save').disabled = !($('#m-name').value.trim() && num($('#m-kcal').value) > 0); };
  ['m-name', 'm-kcal'].forEach(function (id) { $('#' + id).oninput = makeCheck; });
  $('#m-save').onclick = function () {
    var f = { id: uid(), name: $('#m-name').value.trim().slice(0, 60), serv: { label: $('#m-serv').value.trim() || '1 serving', k: eIn($('#m-kcal').value), p: num($('#m-p').value), c: num($('#m-c').value), f: num($('#m-f').value) }, mine: 1, fav: 1, last: Date.now(), uses: 0 };
    S.foods[f.id] = f; save(); UI.close('make'); V.ftab = 'mine'; renderFoods();
    UI.toast(f.name + ' saved to your foods');
  };

  /* ---------- the daily goal, worked out ---------- */
  var G = null;
  var ACTS = [[1.2, 'Mostly sitting', 'A desk job and not much exercise'], [1.375, 'A bit active', 'On your feet, or light exercise 1 to 3 days a week'], [1.55, 'Active', 'Exercise 3 to 5 days a week'], [1.725, 'Very active', 'Hard exercise most days, or a physical job']];
  var PACES = [[0.25, 'Gently'], [0.5, 'Steadily'], [0.75, 'Faster'], [1, 'The fastest here']];
  // the least a goal goes to, worked out or typed (22 December 2026): 1,200 for women and 1,500 for men without a doctor's help
  // (Harvard Health); under 18, the government's daily figure for 11 to 18 year olds, so nobody still growing is set less
  function leastOf(sex, age) { return age && age < 18 ? (sex === 'm' ? 2500 : 2000) : sex === 'm' ? 1500 : 1200; }
  // protein, carbs and fat as 25, 45 and 30 in every 100 calories: inside the ranges the US Institute of Medicine gives adults
  // (10 to 35, 45 to 65, 20 to 35). The same for a goal typed by hand.
  function splitOf(k) { return { p: Math.round(k * 0.25 / 4), c: Math.round(k * 0.45 / 4), f: Math.round(k * 0.3 / 9) }; }
  var gSteps = function () { return G.mode === 'mine' ? ['mine'] : G.aim === 'keep' ? ['aim', 'you', 'act', 'res'] : ['aim', 'pace', 'you', 'act', 'res']; };
  function choice(v, title, sub, ic, on, tag) { return '<button class="cl-choice' + (on ? ' on' : '') + '" type="button" data-c="' + v + '">' + (ic ? '<span class="ic">' + icon(ic) + '</span>' : '') + '<span><b>' + title + '</b><small>' + sub + '</small></span>' + (tag ? '<span class="ui-tag good tag">' + tag + '</span>' : '') + '</button>'; }
  function wField(id, kg, label) {
    if (S.units.w === 'st') { var lb = kg ? kg * LB : 0, st = Math.floor(lb / 14); return '<label>' + label + '<span class="two"><input enterkeyhint="done" id="' + id + '-a" inputmode="numeric" maxlength="2" value="' + (kg ? st : '') + '" placeholder="11"><em>st</em><input enterkeyhint="done" id="' + id + '-b" inputmode="decimal" maxlength="4" value="' + (kg ? Math.round(lb - st * 14) : '') + '" placeholder="0"><em>lb</em></span></label>'; }
    if (S.units.w === 'lb') return '<label>' + label + '<span class="two"><input enterkeyhint="done" id="' + id + '-a" inputmode="decimal" maxlength="5" value="' + (kg ? Math.round(kg * LB) : '') + '" placeholder="154"><em>lb</em></span></label>';
    return '<label>' + label + '<span class="two"><input enterkeyhint="done" id="' + id + '-a" inputmode="decimal" maxlength="5" value="' + (kg ? r1(kg) : '') + '" placeholder="70"><em>kg</em></span></label>';
  }
  function wRead(id) { var a = num(($('#' + id + '-a') || {}).value), b2 = num(($('#' + id + '-b') || {}).value); if (!a && !b2) return null; return S.units.w === 'st' ? (a * 14 + b2) / LB : S.units.w === 'lb' ? a / LB : a; }
  function hField() {
    if (S.units.h === 'ft') { var inch = G.cm ? Math.round(G.cm / 2.54) : 0, ft = Math.floor(inch / 12); return '<label>Height<span class="two"><input enterkeyhint="done" id="g-ft" inputmode="numeric" maxlength="1" value="' + (G.cm ? ft : '') + '" placeholder="5"><em>ft</em><input enterkeyhint="done" id="g-in" inputmode="numeric" maxlength="2" value="' + (G.cm ? inch - ft * 12 : '') + '" placeholder="7"><em>in</em></span></label>'; }
    return '<label>Height<span class="two"><input enterkeyhint="done" id="g-cm" inputmode="numeric" maxlength="3" value="' + (G.cm ? Math.round(G.cm) : '') + '" placeholder="170"><em>cm</em></span></label>';
  }
  function hRead() { if (S.units.h === 'ft') { var f = num(($('#g-ft') || {}).value), i = num(($('#g-in') || {}).value); return f || i ? (f * 12 + i) * 2.54 : null; } var c = num(($('#g-cm') || {}).value); return c || null; }
  // Mifflin-St Jeor (1990) for what the body uses at rest, times how active they are, and 7,700 kcal for each kilo. Under 18 it is
  // not that sum, which was made from adults: it is the government's daily figure, whatever they are aiming for.
  function workOut() {
    var kg = G.kg, cm = G.cm, age = num(G.age), teen = age < 18, thin = !teen && G.aim === 'lose' && kg / Math.pow(cm / 100, 2) < 18.5, aim = teen || thin ? 'keep' : G.aim;
    var bmr = 10 * kg + 6.25 * cm - 5 * age + (G.sex === 'm' ? 5 : -161), least = leastOf(G.sex, age), tdee = teen ? least : bmr * G.act;
    var delta = aim === 'keep' ? 0 : G.pace * 7700 / 7 * (aim === 'lose' ? -1 : 1);
    var kcal = tdee + delta, floored = false;
    if (kcal < least) { kcal = least; floored = true; }
    kcal = Math.round(kcal / 10) * 10;
    var sp = splitOf(kcal), lowTarget = G.target && cm && G.target / Math.pow(cm / 100, 2) < 18.5;
    return { kcal: kcal, k: kcal, p: sp.p, c: sp.c, f: sp.f, tdee: Math.round(tdee), delta: Math.round(kcal - tdee), floored: floored, floor: least, teen: teen, thin: thin, aim: aim, lowTarget: lowTarget };
  }
  var leastSay = function (sex, k) { return eS(k) + ' ' + eU() + ', the least for ' + (sex === 'm' ? 'men' : 'women') + ' without a doctor\\'s help'; };
  function whyText(R) {
    var pace = S.units.w === 'kg' ? G.pace + ' kg' : String(Math.round(G.pace * 2.2 * 10) / 10) + ' lb', s;
    if (R.teen) s = 'Under 18, your body is still growing, so this isn\\'t a goal for losing weight. It\\'s the government\\'s daily figure for ' + (G.sex === 'm' ? 'boys' : 'girls') + ' aged 11 to 18. If you\\'re worried about your weight, talk to your GP or school nurse.';
    else if (R.thin) s = 'Your BMI is under 18.5 already, so this goal keeps your weight steady instead of losing it. Talk to your GP before you try to lose weight.';
    else if (R.aim === 'keep') s = 'A body like yours uses about ' + eS(R.tdee) + ' ' + eU() + ' a day, so eating about that should keep your weight steady.';
    else if (R.aim === 'lose') s = 'A body like yours uses about ' + eS(R.tdee) + ' ' + eU() + ' a day. Eating about ' + eS(-R.delta) + ' less should lose around ' + pace + ' a week.';
    else s = 'A body like yours uses about ' + eS(R.tdee) + ' ' + eU() + ' a day. Eating about ' + eS(R.delta) + ' more should add around ' + pace + ' a week.';
    if (R.floored && !R.teen) s += ' It\\'s kept at ' + leastSay(G.sex, R.floor) + ', so it may go a little slower.';
    if (R.lowTarget && !R.teen) s += ' Your goal weight would be a BMI under 18.5, so it isn\\'t shown on your chart.';
    return s + ' You can change it any time in Settings.';
  }
  // which sum it is, once, under the number it leads to
  function sumText(R) {
    if (R.teen) return 'Not medical advice. Protein, carbs and fat are 25, 45 and 30 in every 100 calories.';
    return 'An estimate, not medical advice. It is the Mifflin-St Jeor sum, from your weight, height, age and sex, times ' + G.act + ' for how active you are' + (R.aim === 'keep' ? '' : ', with about ' + (S.units.w === 'kg' ? eS(7700) + ' ' + eU() + ' for each kilo' : eS(3500) + ' ' + eU() + ' for each pound')) + '. Protein, carbs and fat are 25, 45 and 30 in every 100 calories. Ask your doctor first if you\\'re pregnant or breastfeeding, have a health condition or take medicine.';
  }
  function openGoal(mode) {
    var pr = S.prof || {};
    G = { mode: mode, i: 0, aim: pr.aim || null, pace: pr.pace || 0.5, sex: pr.sex || null, age: pr.age || '', cm: pr.cm || null, kg: kgNow() || pr.kg || null, target: pr.target || null, act: pr.act || null,
      k: S.goal ? S.goal.kcal : '', p: S.goal ? S.goal.p : '', c: S.goal ? S.goal.c : '', f: S.goal ? S.goal.f : '' };
    renderGoal(); UI.sheet('goal');
  }
  function renderGoal() {
    var steps = gSteps(), st = steps[Math.min(G.i, steps.length - 1)], body = '', next = 'Next';
    $('#g-title').textContent = G.mode === 'mine' ? 'Your goal' : 'Work out my goal';
    $('#g-bar').innerHTML = steps.length > 1 ? steps.map(function (s, i) { return '<i class="' + (i <= G.i ? 'on' : '') + '"></i>'; }).join('') : '';
    if (st === 'aim') {
      body = '<div class="cl-steps"><h3>What are you aiming for?</h3><p>It sets how much to eat in a day.</p>' + [['lose', 'Lose weight', 'At a steady pace', 'scale'], ['keep', 'Keep my weight', 'Eat what your body uses', 'target'], ['gain', 'Gain weight', 'Build up, or add muscle', 'dumbbell']].map(function (a) { return choice(a[0], a[1], a[2], a[3], G.aim === a[0]); }).join('') + '</div>';
    } else if (st === 'pace') {
      body = '<div class="cl-steps"><h3>How fast?</h3><p>' + (G.aim === 'lose' ? 'The NHS suggests ' + (S.units.w === 'kg' ? '0.5 to 1 kg' : '1 to 2 lb') + ' a week.' : 'The NHS suggests adults add around ' + eS(300) + ' to ' + eS(500) + ' ' + eU() + ' a day.') + '</p>' + PACES.slice(0, G.aim === 'lose' ? 4 : 2).map(function (p) { return choice(String(p[0]), p[1], (S.units.w === 'kg' ? p[0] + ' kg' : String(Math.round(p[0] * 2.2 * 10) / 10) + ' lb') + ' a week', null, G.pace === p[0], p[0] === 0.5 ? 'A good start' : ''); }).join('') + '</div>';
    } else if (st === 'you') {
      body = '<div class="cl-steps"><h3>About you</h3><p>Only used to work out what your body uses in a day. It stays on your phone.</p>' +
        '<div class="ui-seg" id="g-sex" style="margin-bottom:12px"><button type="button" data-v="f"' + (G.sex === 'f' ? ' class="on"' : '') + '>Female</button><button type="button" data-v="m"' + (G.sex === 'm' ? ' class="on"' : '') + '>Male</button></div>' +
        '<div class="cl-fields"><label>Age<input enterkeyhint="done" id="g-age" inputmode="numeric" maxlength="3" value="' + (G.age || '') + '" placeholder="30"></label>' + hField() + wField('g-kg', G.kg, 'Weight now') + (G.aim !== 'keep' ? wField('g-tg', G.target, 'Goal weight') : '') + '</div>' +
        '<p class="ui-footnote" id="g-msg" style="margin-top:12px">' + (G.aim !== 'keep' ? 'A goal weight is optional. It shows on your chart.' : '') + '</p></div>';
    } else if (st === 'act') {
      body = '<div class="cl-steps"><h3>How active are you?</h3><p>On a normal week, not your best one.</p>' + ACTS.map(function (a) { return choice(String(a[0]), a[1], a[2], null, G.act === a[0]); }).join('') + '</div>';
    } else if (st === 'res') {
      var R = workOut(); G.res = R;
      body = '<div class="cl-steps"><div class="cl-result"><p style="margin:8px 0 4px">Your daily goal</p><div class="ui-bignum">' + eS(R.kcal) + '</div><p>' + eU() + ' a day</p><div class="cl-macros">' + macroChips(R) + '</div></div><div class="cl-why">' + whyText(R) + '</div><p class="ui-footnote" style="margin:12px 0 0">' + sumText(R) + '</p><button class="cl-srcb" type="button" data-srcs>Sources</button></div>';
      next = 'Use this goal';
    } else {
      body = '<div class="cl-steps"><h3>Your daily goal</h3><p>Type the number you already go by.</p><div class="ui-bigfield" style="padding:4px 0 12px"><input enterkeyhint="done" id="g-k" inputmode="numeric" maxlength="5" value="' + (G.k ? Math.round(eN(G.k)) : '') + '" placeholder="2000"><span>' + eU() + '</span></div>' +
        '<div class="cl-fields" style="grid-template-columns:repeat(3,minmax(0,1fr))"><label>Protein g<input enterkeyhint="done" id="g-p" inputmode="numeric" maxlength="4" value="' + (G.p ? Math.round(G.p) : '') + '"></label><label>Carbs g<input enterkeyhint="done" id="g-c" inputmode="numeric" maxlength="4" value="' + (G.c ? Math.round(G.c) : '') + '"></label><label>Fat g<input enterkeyhint="done" id="g-f" inputmode="numeric" maxlength="4" value="' + (G.f ? Math.round(G.f) : '') + '"></label></div>' +
        '<button class="ui-btn tinted" type="button" id="g-split" style="margin-top:12px;height:38px;font-size:15px">Split it for me</button><div id="g-ask" hidden style="margin-top:14px"><div class="ui-seg" id="g-sex"><button type="button" data-v="f">Female</button><button type="button" data-v="m">Male</button></div></div><p class="ui-footnote" id="g-msg" style="margin-top:12px"></p></div>';
      next = 'Save';
    }
    // each step slides in from the side it was reached from (the kit's pane moves), never a swap with no movement
    var dir = G.last == null || G.last === G.i ? '' : G.i > G.last ? ' from-r' : ' from-l'; G.last = G.i;
    $('#g-body').innerHTML = '<div class="ui-pane' + dir + '">' + body + '</div>'; $('#g-body').scrollTop = 0;
    $('#g-foot').innerHTML = (G.i ? '<button class="ui-btn gray" type="button" id="g-prev">Back</button>' : '') + (st === 'aim' || st === 'pace' || st === 'act' ? '' : '<button class="ui-btn" type="button" id="g-next">' + next + '</button>');
    $$('#g-body [data-c]').forEach(function (b) {
      b.onclick = function () {
        var v = b.getAttribute('data-c');
        if (st === 'aim') G.aim = v; else if (st === 'pace') G.pace = num(v); else G.act = num(v);
        $$('#g-body [data-c]').forEach(function (x) { x.classList.toggle('on', x === b); });
        setTimeout(function () { G.i++; renderGoal(); }, 200);
      };
    });
    $$('#g-sex [data-v]').forEach(function (b) { b.onclick = function () { G.sex = b.getAttribute('data-v'); $$('#g-sex [data-v]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    if ($('#g-prev')) $('#g-prev').onclick = function () { G.i = Math.max(0, G.i - 1); renderGoal(); };
    if ($('#g-split')) $('#g-split').onclick = function () { var k = eIn($('#g-k').value); if (!(k > 0)) { $('#g-msg').textContent = 'Type your daily number first.'; return; } var sp = splitOf(k); $('#g-p').value = sp.p; $('#g-c').value = sp.c; $('#g-f').value = sp.f; };
    $$('#g-body [data-srcs]').forEach(function (b) { b.onclick = openSources; });
    if ($('#g-next')) $('#g-next').onclick = function () {
      if (st === 'you') {
        G.age = num($('#g-age').value); G.cm = hRead(); G.kg = wRead('g-kg'); G.target = G.aim !== 'keep' ? wRead('g-tg') : null;
        var msg = !G.sex ? 'Pick female or male.' : !(G.age >= 13 && G.age <= 100) ? (G.age && G.age < 13 ? 'This is for people aged 13 and over.' : 'Add your age.') : !(G.cm >= 120 && G.cm <= 230) ? 'Add your height.' : !(G.kg >= 30 && G.kg <= 300) ? 'Add your weight.' : G.target && !(G.target >= 30 && G.target <= 300) ? 'That goal weight doesn\\'t look right.' : '';
        if (msg) { $('#g-msg').textContent = msg; $('#g-msg').style.color = 'var(--bad)'; return; }
        G.i++; renderGoal(); return;
      }
      if (st === 'res') {
        var R = G.res, t = today();
        S.goal = { kcal: R.kcal, p: R.p, c: R.c, f: R.f, how: 'worked' };
        S.prof = { sex: G.sex, age: G.age, cm: Math.round(G.cm), kg: r1(G.kg), act: G.act, aim: R.aim, pace: G.pace, target: R.lowTarget || R.aim === 'keep' ? null : G.target ? r1(G.target) : null };
        if (!Object.keys(S.weights).length || !S.weights[t]) S.weights[t] = r1(G.kg);
        heroShown = null; save(); UI.close('goal'); renderAll(); if (UI.top() === 'set') renderSet();
        UI.toast('Goal set: ' + eS(R.kcal) + ' ' + eU() + ' a day');
        return;
      }
      if (st === 'mine') {
        // the same floor as a goal that is worked out. Between the two floors it has to know which one is theirs, so it asks.
        var k = eIn($('#g-k').value), m = $('#g-msg'), age = num(G.age), least = leastOf(G.sex, age), bad = function (t) { m.textContent = t; m.style.color = 'var(--bad)'; };
        if (!(k > 0)) return bad('Type your daily number.');
        if (!G.sex && k >= 1200 && k < 1500) { $('#g-ask').hidden = false; return bad('The least here is ' + eS(1200) + ' ' + eU() + ' for women and ' + eS(1500) + ' for men without a doctor\\'s help. Pick one, then save.'); }
        if (k < least) return bad(age && age < 18 ? 'Under 18, it can\\'t go below ' + eS(least) + ' ' + eU() + ', the government\\'s daily figure for your age. If you\\'re worried about your weight, talk to your GP or school nurse.' : 'That\\'s below ' + leastSay(G.sex, least) + '.');
        if (k > 6000) { m.textContent = 'That looks too high for one day. Check the number.'; m.style.color = 'var(--bad)'; return; }
        var p = num($('#g-p').value), c = num($('#g-c').value), f = num($('#g-f').value);
        if (!p && !c && !f) { var sp = splitOf(k); p = sp.p; c = sp.c; f = sp.f; }
        S.goal = { kcal: Math.round(k), p: p, c: c, f: f, how: 'mine' };
        heroShown = null; save(); UI.close('goal'); renderAll(); if (UI.top() === 'set') renderSet();
        UI.toast('Goal saved');
      }
    };
  }
  $('#g-back').onclick = function () { UI.close('goal'); };

  /* ---------- going to another day ---------- */
  function openDays() {
    UI.calendar($('#days-cal'), { month: parse(V.day), mark: function (k) { var s = sums(k); if (!s.n) return ''; if (!S.goal) return 'part'; var b = budget(s); return s.k >= b * 0.9 && s.k <= b * 1.05 ? 'on' : 'part'; }, onTap: function (k) { V.day = k; UI.close('days'); renderHome(); } });
    UI.sheet('days');
  }

  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts and sums here come from these pages, in our own shorter words. The rest is added up from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }

  /* ---------- wiring ---------- */
  function renderAll() { renderHome(); if (UI.top() === 'prog') renderProg(); renderFoods(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-i]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-i'), 'sm'); });
  $('#fab').innerHTML = icon('add') + '<span>Food</span>';
  $('#open-set').innerHTML = icon('settings');
  $$('[data-create]').forEach(function (b) { if (!b.textContent.trim()) b.innerHTML = icon('add'); b.onclick = openMake; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#fab').onclick = function () { openLog(null); };
  $$('[data-fab]').forEach(function (b) { b.innerHTML = icon('add') + '<span>Food</span>'; b.onclick = function () { V.day = today(); openLog(null); }; });
  $('#open-set').onclick = function () { renderSet(); UI.push('set'); };
  $('#streak').onclick = function () { renderProg(); UI.show('prog'); };
  $('#day-pick').onclick = openDays;
  $('#to-today').onclick = function () { V.day = today(); renderHome(); };
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'foods') renderFoods(); else if (to === 'home') renderHome();
      UI.show(to); if (to === 'prog') renderProg();
    };
  });
  $$('#range button').forEach(function (b) { b.onclick = function () { V.range = +b.getAttribute('data-v'); renderProg(); }; });
  $$('#f-tab button').forEach(function (b) { b.onclick = function () { V.ftab = b.getAttribute('data-v'); renderFoods(); }; });
  $('#f-q').oninput = function () { V.fq = this.value; renderFoods(); };
  $('#out-copy').onclick = async function () {
    var t = $('#out-text'), ok = false;
    try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { try { t.focus(); t.select(); ok = document.execCommand('copy'); } catch (x) { ok = false; } }
    UI.toast(ok ? 'Copied. Paste it into a spreadsheet.' : 'Select the text and copy it');
  };
  var lastT = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; var t = today(); if (t !== lastT) { if (V.day === lastT) V.day = t; lastT = t; heroShown = null; renderAll(); } });
  // First open, with nothing logged and no goal: build the plan first (16 December).
  // Whichever way they leave it, it is not shown again: the goal card on Today asks after that.
  function obArt() {
    var plate = '<circle cx="100" cy="100" r="58" fill="var(--surface)" style="filter:drop-shadow(0 6px 14px rgba(17,17,17,.10))"/><circle cx="100" cy="100" r="44" fill="none" stroke="var(--fill2)" stroke-width="1.5"/>';
    var food = '<path d="M74 104c2-14 14-22 26-20 6-8 20-8 26 1 8 1 12 9 10 17-4 10-14 14-30 14s-30-3-32-12z" fill="#f2c46b"/><circle cx="86" cy="96" r="9" fill="var(--pro)"/><circle cx="104" cy="90" r="7" fill="#48b04f"/><circle cx="118" cy="100" r="8" fill="var(--fat)" opacity=".85"/><path d="M84 112c8 4 24 5 34 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>';
    var ring = '<circle cx="100" cy="100" r="86" fill="none" stroke="var(--fill2)" stroke-width="12"/><circle class="arc" cx="100" cy="100" r="86" fill="none" stroke="var(--ink)" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="34" transform="rotate(-90 100 100)"/>';
    var dots = '<circle cx="176" cy="60" r="7" fill="var(--carb)"/><circle cx="28" cy="132" r="6" fill="var(--pro)"/><circle cx="160" cy="168" r="5" fill="var(--fat)"/>';
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' + ring + plate + food + '<g class="ui-orbit">' + dots + '</g></svg>';
  }
  function startOb() {
    if (S.goal || S.ob || Object.keys(S.days).length) return false;
    $('#ob-art').innerHTML = loaf(1); UI.show('home'); UI.show('ob'); return true;
  }
  var leaveOb = function (then) { return function () { S.ob = 1; save(); UI.show('home'); if (then) openGoal(then); }; };
  $('#ob-go').onclick = leaveOb('work');
  $('#ob-mine').onclick = leaveOb('mine');
  $('#ob-later').onclick = leaveOb(null);
  renderHome(); renderFoods(); if (!startOb()) UI.show('home');
})();
<\/script>
<!--IDEAS: Show calories by meal on Progress | Add a note to a day | Copy a whole day to today-->
</body>
</html>
`;export{e as default};