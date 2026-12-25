var e=`<!doctype html>
<!-- NAME: Sleep
IDEA: How long you slept against your own goal, tonight's bedtime, what your nights have in common, and sounds to fall asleep to.
SHORT: Your nights next to your goal
PALETTE: #0c1124, #f2a85b, #161d38, #eef0fb, #8b7cf6
MODEL: Sleep Cycle, Rise, ShutEye, Pillow, SleepWatch -->
<html lang="en" data-seed="#f2a85b" data-mood="dark" data-corners="round" data-density="regular" data-setlook="mono" data-kit="1"
  data-pin-dark="bg:#0c1124;surface:#161d38;surface2:#1b2342;ink:#eef0fb;ink2:#a7aecb;ink3:#6f7799;line:#262f52;fill:#1f2747;fill2:#2a3358;accent:#f2a85b;accent-soft:#3a2f2c;accent-ink:#1a1206">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0c1124">
<title>Sleep</title>
<script type="application/json" id="ui-features">
[
{
"id": "debt",
"label": "Under your goal",
"say": "How far under your goal your last two weeks add up to",
"icon": "scale",
"hide": ".sl-h:has(+ #debt), #debt"
},
{
"id": "tr",
"label": "Trends",
"say": "Weeks and months of sleep, and what changes it",
"icon": "trend",
"hide": "[data-tab=tr]"
},
{
"id": "wd",
"label": "Wind down",
"say": "Breathing and a bedtime routine",
"icon": "moon",
"hide": "[data-tab=wd]"
},
{
"id": "sounds",
"label": "Sounds to sleep to",
"say": "Rain, waves, a fan and more, mixed your way",
"icon": "speaker",
"hide": "#sounds-wrap"
},
{
"id": "guides",
"label": "Drift off",
"say": "A body scan and more, read to you at bedtime",
"icon": "bed",
"hide": "#guides-wrap"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --dusk: #8b7cf6; --deep: #4f6bdc; --warmth: #f2a85b; --lift: 0 1px 2px rgba(10, 14, 30, .05), 0 8px 22px rgba(10, 14, 30, .07); }
:root[data-dark] { --lift: none; }
.sl-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.sl-card { background: var(--surface); border-radius: var(--r-card); box-shadow: var(--lift); }
.sl-pnote { margin: 8px var(--side) 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sl-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 4px; }
.sl-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sl-top .acts { display: flex; gap: 8px; flex: none; }
.sl-top .ui-roundbtn { width: 36px; height: 36px; box-shadow: var(--lift); }
.sl-top .ui-roundbtn svg.ui-i { width: 20px; height: 20px; }
.sl-h { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 26px var(--side) 10px; }
.sl-h h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.01em; }
.sl-h > span { font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sl-h > button { font: 500 16px/20px var(--ui-font); color: var(--accent); }

/* the night we're looking at */
.sl-nav { display: flex; align-items: center; justify-content: space-between; padding: 2px calc(var(--side) - 8px) 0; }
.sl-nav b { font: 600 15px/20px var(--ui-font); color: var(--ink2); text-align: center; }

/* how long you slept, on a night sky (our own drawing) */
.sl-hero { position: relative; overflow: hidden; margin: 10px var(--side) 0; padding: 22px 18px 18px; border-radius: 26px; background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--dusk) 30%, var(--surface)) 0%, var(--surface) 62%); text-align: center; }
.sl-hero svg.sky { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sl-ring { position: relative; width: 210px; height: 210px; margin: 0 auto; display: grid; place-items: center; }
.sl-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(135deg); }
.sl-ring .arc { transition: stroke-dashoffset 900ms cubic-bezier(.2, .8, .2, 1); }
.sl-ring div small { display: block; margin-bottom: 4px; font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.sl-ring div b { display: block; font: 800 46px/1.1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.sl-ring div b em { font-style: normal; font-size: 22px; letter-spacing: 0; margin: 0 2px 0 1px; }
.sl-ring div span { display: block; margin-top: 4px; font: 600 16px/21px var(--ui-font); color: var(--accent); }
.sl-hero .why { position: relative; display: inline-flex; align-items: center; gap: 4px; margin-top: 6px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sl-hero .why svg.ui-i { width: 15px; height: 15px; }
.sl-three { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 18px; }
.sl-three div { padding: 10px 6px; border-radius: 14px; background: color-mix(in srgb, var(--bg) 45%, transparent); }
.sl-three small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.sl-three b { display: block; margin-top: 2px; font: 700 18px/23px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sl-three b em { font-style: normal; font-size: 13px; color: var(--ink2); margin: 0 1px; }
.sl-ask { margin: 10px var(--side) 0; padding: 24px 18px 20px; text-align: center; border-radius: 26px; background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--dusk) 30%, var(--surface)) 0%, var(--surface) 62%); position: relative; overflow: hidden; }
.sl-ask svg.sky { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sl-ask svg.moon { position: relative; width: 74px; height: 74px; display: block; margin: 0 auto 10px; }
.sl-ask h2 { position: relative; margin: 0; font: 800 24px/30px var(--ui-display); letter-spacing: -0.02em; }
.sl-ask p { position: relative; margin: 6px auto 16px; max-width: 290px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.sl-ask .ui-btn { position: relative; height: 48px; padding: 0 26px; font-size: 17px; }

/* the night as a bar from bed to waking */
.sl-tl { margin: 12px var(--side) 0; padding: 14px 16px 12px; }
.sl-tl .row { display: flex; justify-content: space-between; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.sl-tl .row small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.sl-tl .row div:last-child { text-align: right; }
.sl-tl svg { display: block; width: 100%; height: 34px; margin-top: 10px; }
.sl-tl .lg { display: flex; gap: 14px; margin-top: 8px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.sl-tl .lg i { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
.sl-tl .ui-btn svg.ui-i { width: 16px; height: 16px; }
.sl-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.sl-tags span { display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 10px; border-radius: 14px; background: var(--fill); font: 500 13px/1 var(--ui-font); }
.sl-tags svg.ui-i { width: 14px; height: 14px; color: var(--ink2); }

/* how far under the goal the last two weeks add up to */
.sl-debt { margin: 0 var(--side); padding: 16px; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: center; }
.sl-debt .big b { display: block; font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.sl-debt .big small { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sl-debt p { margin: 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sl-debt p b { color: var(--ink); font-weight: 600; }
.sl-debtbar { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(14, minmax(0, 1fr)); gap: 3px; align-items: end; height: 44px; }
.sl-debtbar i { display: block; border-radius: 3px 3px 1px 1px; background: var(--fill2); min-height: 3px; }
.sl-debtbar i.under { background: var(--warmth); }

/* logging a night */
.sl-sbody { padding: 4px var(--side) 0; }
.sl-times { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.sl-time { display: block; padding: 14px 14px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
:root[data-dark] .sl-time { background: var(--fill); }
.sl-time small { display: flex; align-items: center; gap: 6px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.sl-time small svg.ui-i { width: 16px; height: 16px; }
.sl-time input { display: block; width: 100%; margin-top: 6px; padding: 0; border: 0; outline: 0; background: transparent; color: var(--ink); font: 800 28px/36px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; -webkit-appearance: none; appearance: none; min-height: 38px; }
.sl-time input::-webkit-calendar-picker-indicator { filter: invert(.6); }
.sl-time .d { margin-top: 2px; font: 500 13px/17px var(--ui-font); color: var(--ink3); }
.sl-dur { margin: 12px 0 0; text-align: center; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.sl-dur b { color: var(--ink); }
.sl-q { margin-top: 22px; }
.sl-q h3 { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 10px; font: 700 16px/21px var(--ui-font); }
.sl-q h3 span { font: 500 13px/17px var(--ui-font); color: var(--ink3); }
.sl-q .ui-chips { gap: 6px; }
.sl-q .ui-chip { height: 34px; }
.sl-feel { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.sl-feel button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 2px 8px; border-radius: 14px; background: var(--fill); font: 600 12px/15px var(--ui-font); color: var(--ink2); transition: background var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.sl-feel button svg { width: 30px; height: 30px; }
.sl-feel button.on { background: var(--accent); color: var(--accent-ink); }
.sl-feel button:active { transform: scale(.94); transition-duration: 60ms; }
.sl-notes { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; }
.sl-note { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: 14px; background: var(--fill); font: 500 12px/15px var(--ui-font); color: var(--ink2); text-align: center; transition: background var(--t-tick) linear, color var(--t-tick) linear; }
.sl-note svg.ui-i { width: 22px; height: 22px; }
.sl-note.on { background: color-mix(in srgb, var(--accent) 22%, var(--fill)); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--accent); }
.sl-note:active { transform: scale(.95); }
.sl-save { padding: 22px 0 8px; }
.sl-save .ui-btn { width: 100%; height: 50px; font-size: 17px; }

/* trends */
.sl-figs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 14px var(--side) 0; }
.sl-fig small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.sl-fig b { display: block; font: 700 22px/28px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.sl-fig b em { font-style: normal; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin-left: 2px; letter-spacing: 0; }
.sl-seg { margin: 14px var(--side) 0; }
.sl-chart { margin: 0 var(--side); padding: 16px 12px 10px; }
.sl-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
.sl-effects { margin: 0 var(--side); padding: 4px 0; }
.sl-eff { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 54px; padding: 6px 14px; }
.sl-eff + .sl-eff { border-top: .5px solid var(--line); }
.sl-eff .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); }
.sl-eff .ic svg.ui-i { width: 19px; height: 19px; }
.sl-eff b { display: block; font: 600 15px/20px var(--ui-font); }
.sl-eff small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.sl-eff em { font-style: normal; font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.sl-eff em.up { color: color-mix(in oklab, var(--good) 70%, var(--ink)); }
.sl-eff em.dn { color: color-mix(in oklab, var(--warmth) 62%, var(--ink)); }
.sl-hist { display: grid; gap: 8px; padding: 0 var(--side); }
.sl-hrow { display: grid; grid-template-columns: 46px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; }
.sl-hrow .sc { width: 46px; height: 46px; position: relative; display: grid; place-items: center; font: 700 12px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.sl-hrow .sc svg { position: absolute; inset: 0; transform: rotate(-90deg); }
.sl-hrow b { display: block; font: 600 15px/20px var(--ui-font); }
.sl-hrow small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.sl-hrow > span:last-child { font: 700 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }

/* winding down */
.sl-breath { position: relative; width: min(270px, 72vw); aspect-ratio: 1; margin: 18px auto 0; display: grid; place-items: center; }
.sl-breath .orb { position: absolute; inset: 18%; border-radius: 50%; background: radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--dusk) 70%, #fff) 0%, var(--dusk) 45%, color-mix(in srgb, var(--dusk) 40%, var(--bg)) 100%); box-shadow: 0 0 60px color-mix(in srgb, var(--dusk) 45%, transparent); transform: scale(.62); transition: transform 4s cubic-bezier(.45, 0, .55, 1); }
.sl-breath .ringo { position: absolute; inset: 4%; border-radius: 50%; border: 1.5px dashed color-mix(in srgb, var(--dusk) 50%, transparent); }
.sl-breath div { position: relative; text-align: center; }
.sl-breath div b { display: block; font: 700 24px/30px var(--ui-display); }
.sl-breath div b { color: #fff; }
.sl-breath div span { display: block; margin-top: 2px; font: 600 15px/20px var(--ui-font); color: rgba(255, 255, 255, .78); font-variant-numeric: tabular-nums; }
.sl-bopts { display: flex; justify-content: center; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
.sl-routine { margin: 0 var(--side); padding: 4px 0; }
.sl-step { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 56px; padding: 6px 14px; }
.sl-step + .sl-step { border-top: .5px solid var(--line); }
.sl-step .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--accent); }
.sl-step .ic svg.ui-i { width: 19px; height: 19px; }
.sl-step b { display: block; font: 600 15px/20px var(--ui-font); }
.sl-step small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.sl-step span.t { font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.sl-step.past { opacity: .5; }

@media (prefers-reduced-motion: reduce) { .sl-ring .arc, .sl-breath .orb { transition-duration: 1ms; } }

/* 17 December 2026: as deep as the leaders of the kind */
.sl-wk { margin: 6px calc(var(--side) - 4px) 0; }
.sl-nav { margin-top: 2px; }
.sl-tags .feel svg { width: 16px; height: 16px; }
.sl-naps { display: grid; gap: 6px; margin-top: 12px; }
.sl-nap { display: grid; grid-template-columns: 32px minmax(0, 1fr) auto; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border-radius: 14px; background: var(--fill); text-align: left; }
.sl-nap .ic { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--warmth) 22%, transparent); color: var(--warmth); }
.sl-nap .ic svg.ui-i { width: 17px; height: 17px; }
.sl-nap b { display: block; font: 600 15px/20px var(--ui-font); }
.sl-nap small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.sl-nap > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.sl-tl .acts2 { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
.sl-nmin { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.sl-nmin button { height: 46px; border-radius: 14px; background: var(--fill); font: 600 15px/20px var(--ui-font); color: var(--ink); transition: background var(--t-tick) linear; }
.sl-nmin button.on { background: var(--accent); color: var(--accent-ink); }

/* for you: what your own nights say */
.sl-fy { display: grid; gap: 8px; padding: 0 var(--side); }
.sl-fyc { display: grid; grid-template-columns: 38px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); text-align: left; }
.sl-fyc .ic { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.sl-fyc.good .ic { background: color-mix(in srgb, var(--good) 20%, transparent); color: var(--good); }
.sl-fyc.warn .ic { background: color-mix(in srgb, var(--warmth) 22%, transparent); color: var(--warmth); }
/*lines>*/
.sl-fyc.coach .ic { background: color-mix(in srgb, var(--dusk) 26%, transparent); color: var(--dusk); }
/*<lines*/
.sl-fyc .ic svg.ui-i { width: 20px; height: 20px; }
.sl-fyc b { display: block; font: 600 15px/20px var(--ui-font); }
.sl-fyc small { display: block; margin-top: 1px; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sl-fyc > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }

/*lines>*/
/* the coach */
.sl-chat { display: flex; flex-direction: column; gap: 10px; padding: 6px var(--side) 0; }
.sl-msg { max-width: 86%; padding: 10px 14px; border-radius: 20px; font: 500 16px/22px var(--ui-font); white-space: pre-wrap; overflow-wrap: anywhere; }
.sl-msg.ai { align-self: flex-start; background: var(--fill); color: var(--ink); border-bottom-left-radius: 6px; }
.sl-msg.me { align-self: flex-end; background: var(--accent); color: var(--accent-ink); border-bottom-right-radius: 6px; }
.sl-msg.wait { color: var(--ink2); }
.sl-msg.wait i { display: inline-block; width: 6px; height: 6px; margin: 0 2px; border-radius: 50%; background: currentColor; opacity: .5; }
.sl-prompts { display: flex; flex-wrap: wrap; gap: 8px; padding: 14px var(--side) 0; }
.sl-prompts button { padding: 9px 14px; border-radius: 18px; background: var(--accent-soft); color: var(--accent); font: 600 15px/20px var(--ui-font); text-align: left; }
.sl-aisay { padding: 10px var(--side) 0; font: 500 13px/18px var(--ui-font); color: var(--ink3); }
.sl-compose { position: sticky; bottom: 0; display: flex; gap: 8px; align-items: flex-end; margin-top: 14px; padding: 10px var(--side) calc(10px + var(--safe-bottom)); background: var(--surface); border-top: .5px solid var(--line); }
.sl-compose textarea { flex: 1; min-width: 0; resize: none; height: 44px; max-height: 120px; padding: 11px 14px; border: 0; border-radius: 22px; background: var(--fill); color: var(--ink); font: 500 16px/22px var(--ui-font); outline: none; }
.sl-compose button { width: 44px; height: 44px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); }
.sl-compose button svg.ui-i { width: 22px; height: 22px; transform: rotate(-90deg); }
/*<lines*/

/* trends: changes, the month as rings, the middle of your sleep */
.sl-fig i { display: block; margin-top: 1px; font: 600 12px/16px var(--ui-font); font-style: normal; color: var(--ink3); font-variant-numeric: tabular-nums; }
.sl-fig i.up { color: color-mix(in oklab, var(--good) 70%, var(--ink)); }
.sl-fig i.dn { color: color-mix(in oklab, var(--warmth) 62%, var(--ink)); }
.sl-lg { display: flex; gap: 14px; margin: 8px 4px 0; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.sl-lg:empty, #tr-vs:empty { display: none; }
.sl-lg i { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
.sl-month { margin: 0 var(--side); padding: 10px 8px 12px; }
.sl-month .ui-cal-head { padding: 0 2px 4px; }
.sl-mgrid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px 2px; }
.sl-mgrid > i { font: 600 11px/16px var(--ui-font); font-style: normal; color: var(--ink3); text-align: center; }
.sl-md { position: relative; display: grid; place-items: center; width: 100%; max-width: 40px; aspect-ratio: 1; margin: 0 auto; border-radius: 50%; font: 600 12px/1 var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink); }
.sl-md svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.sl-md span { position: relative; }
.sl-md.none { color: var(--ink3); }
.sl-md.fut { color: var(--ink3); }
.sl-md.today span { color: var(--accent); }
button.sl-md:active { transform: scale(.92); }
.sl-mfoot { margin: 10px 4px 0; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.sl-clock { margin: 0 var(--side); padding: 16px; }
.sl-clock .type { display: block; font: 800 24px/30px var(--ui-display); letter-spacing: -0.02em; }
.sl-clock p { margin: 4px 0 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sl-clock p.small { margin-top: 10px; font-size: 13px; line-height: 18px; color: var(--ink3); }
.sl-clock svg { display: block; width: 100%; height: auto; margin: 14px 0 2px; overflow: visible; }

/* sounds to fall asleep to, mixed your way */
.sl-snds { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.sl-snd { position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 6px 12px; border-radius: 20px; background: var(--surface); color: var(--ink); font: 600 14px/18px var(--ui-font); min-width: 0; transition: background var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.sl-snd:active { transform: scale(.96); transition-duration: 60ms; }
.sl-snd svg { width: 56px; height: 56px; }
.sl-snd span { display: block; text-align: center; }
.sl-snd.on { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent); }
.sl-snd.on::after { content: ""; position: absolute; top: 10px; right: 10px; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); }
.sl-snd.on svg { animation: sl-hum 2.8s ease-in-out infinite; }
@keyframes sl-hum { 50% { transform: scale(1.06); } }
html.ui-still .sl-snd.on svg { animation: none; }
.sl-mix { margin: 12px var(--side) 0; padding: 6px 14px 14px; }
.sl-mrow { display: grid; grid-template-columns: 32px 86px minmax(0, 1fr) 36px; align-items: center; gap: 10px; min-height: 50px; }
.sl-mrow + .sl-mrow { border-top: .5px solid var(--line); }
.sl-mrow .ic svg { width: 30px; height: 30px; display: block; }
.sl-mrow b { font: 600 14px/18px var(--ui-font); }
.sl-mrow input[type=range] { width: 100%; margin: 0; accent-color: var(--accent); }
.sl-mrow .ui-iconbtn svg.ui-i { width: 18px; height: 18px; }
.sl-sndbar { padding: 14px var(--side) 0; }

/* drift off: sessions read aloud by the phone's own voice */
.sl-guides { display: grid; gap: 8px; padding: 0 var(--side); }
.sl-guide { display: grid; grid-template-columns: 64px minmax(0, 1fr) 40px; align-items: center; gap: 14px; width: 100%; padding: 10px 12px 10px 10px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); text-align: left; }
.sl-guide:active { transform: scale(.98); }
.sl-guide .art { width: 64px; height: 64px; border-radius: 16px; overflow: hidden; display: block; }
.sl-guide .art svg { width: 100%; height: 100%; display: block; }
.sl-guide b { display: block; font: 600 16px/21px var(--ui-font); }
.sl-guide small { display: block; margin-top: 2px; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sl-guide .go { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); }
.sl-guide .go svg.ui-i { width: 18px; height: 18px; }
.sl-player { padding: 0 var(--side) 14px; text-align: center; }
.sl-pscene { position: relative; height: 210px; border-radius: 26px; overflow: hidden; }
.sl-pscene svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.sl-pline { min-height: 96px; margin: 22px auto 0; max-width: 340px; font: 600 21px/29px var(--ui-display); letter-spacing: -0.01em; transition: opacity 500ms ease; }
.sl-pline.fade { opacity: 0; }
.sl-pbar { height: 4px; margin-top: 18px; border-radius: 2px; background: var(--fill2); overflow: hidden; }
.sl-pbar i { display: block; height: 100%; width: 0; border-radius: 2px; background: var(--accent); transition: width 600ms ease; }
.sl-ptime { display: flex; justify-content: space-between; margin-top: 6px; font: 500 13px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.sl-pctl { display: flex; justify-content: center; gap: 10px; margin-top: 18px; }
.sl-pctl .ui-btn { height: 52px; min-width: 150px; font-size: 17px; }
.sl-player .sl-pnote { margin: 16px 0 0; }

/* good to know */
.sl-tips { margin: 0 var(--side); padding: 2px 0; }
.sl-tiprow { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 14px; text-align: left; }
.sl-tiprow + .sl-tiprow { border-top: .5px solid var(--line); }
.sl-tiprow .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--accent); }
.sl-tiprow .ic svg.ui-i { width: 19px; height: 19px; }
.sl-tiprow b { display: block; font: 600 15px/20px var(--ui-font); }
.sl-tiprow small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.sl-tiprow > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.sl-tip { padding: 0 var(--side) 18px; }
.sl-tip p { margin: 0 0 12px; font: 400 16px/23px var(--ui-font); }
.sl-tip p.src { font: 400 13px/18px var(--ui-font); color: var(--ink3); }
@media (prefers-reduced-motion: reduce) { .sl-snd.on svg { animation: none; } .sl-pline { transition-duration: 1ms; } }
/* the small way to where a fact comes from: as high as a finger, in line with the words above it */
.sl-srcb { display: block; min-height: 44px; margin: 0 0 -8px; padding: 0 12px 0 0; font: 600 14px/19px var(--ui-font); color: var(--accent); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Sleep -->
  <section class="ui-screen has-tabbar" id="sl">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title" data-appname>Sleep</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="sl-in">
        <div class="sl-top"><h1 class="ui-largetitle"><span data-appname>Sleep</span></h1><div class="acts"><button class="ui-roundbtn" type="button" id="log-btn" aria-label="Log a night"></button><button class="ui-roundbtn" type="button" id="open-set" aria-label="Settings"></button></div></div>
        <div class="sl-wk" id="wk"></div>
        <div class="sl-nav"><button class="ui-iconbtn bare" type="button" id="n-prev" aria-label="Night before"></button><b id="n-label"></b><button class="ui-iconbtn bare" type="button" id="n-next" aria-label="Night after"></button></div>
        <div id="night"></div>
        <div id="foryou"></div>
        <div class="sl-h"><h2>Tonight</h2><button type="button" id="tn-more">Wind down</button></div>
        <div class="sl-card sl-tl" id="tonight" style="margin-top:0"></div>
        <div class="sl-h"><h2>Under your goal</h2><span>Last 14 nights</span></div>
        <div class="sl-card sl-debt" id="debt"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="sl"><span data-ti="moon"></span>Sleep</button>
      <button class="ui-tab" type="button" data-tab="tr"><span data-ti="chart"></span>Trends</button>
      <button class="ui-tab" type="button" data-tab="wd"><span data-ti="leaf"></span>Wind down</button>
    </nav>
  </section>

  <!-- Trends -->
  <section class="ui-screen has-tabbar" id="tr" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Trends</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="sl-in">
        <div class="sl-top"><h1 class="ui-largetitle">Trends</h1></div>
        <div class="ui-seg sl-seg" id="tr-seg"><button type="button" data-v="7" class="on">Week</button><button type="button" data-v="30">Month</button><button type="button" data-v="90">3 months</button></div>
        <div class="sl-figs" id="tr-figs"></div>
        <p class="sl-pnote" id="tr-vs"></p>
        <div class="sl-h"><h2>Time asleep</h2><span id="tr-goal"></span></div>
        <div class="sl-card sl-chart"><div id="tr-bars"></div><div class="sl-lg" id="tr-lg"></div></div>
        <div class="sl-h"><h2>When you slept</h2><span id="tr-reg"></span></div>
        <div class="sl-card sl-chart" id="tr-when"></div>
        <div class="sl-h"><h2>Your nights</h2></div>
        <div class="sl-card sl-month" id="tr-month"></div>
        <div class="sl-h"><h2>By day of the week</h2><span>Last 90 days</span></div>
        <div class="sl-card sl-chart" id="tr-wd"></div>
        <div class="sl-h"><h2>The middle of your sleep</h2></div>
        <div class="sl-card sl-clock" id="tr-clock"></div>
        <div class="sl-h"><h2>With each note, and without</h2></div>
        <div class="sl-card sl-effects" id="tr-eff"></div>
        <div class="sl-h"><h2>Every night</h2></div>
        <div class="sl-hist" id="tr-list"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="sl"><span data-ti="moon"></span>Sleep</button>
      <button class="ui-tab on" type="button" data-tab="tr"><span data-ti="chart"></span>Trends</button>
      <button class="ui-tab" type="button" data-tab="wd"><span data-ti="leaf"></span>Wind down</button>
    </nav>
  </section>

  <!-- Wind down -->
  <section class="ui-screen has-tabbar" id="wd" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Wind down</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="sl-in">
        <div class="sl-top"><h1 class="ui-largetitle">Wind down</h1></div>
        <p class="sl-pnote" style="margin-top:0">Slow breathing before bed. Follow the circle, and stop if you feel dizzy.</p>
        <div class="sl-breath" id="br"><span class="ringo"></span><span class="orb" id="br-orb" data-glow></span><div><b id="br-say">Ready</b><span id="br-left"></span></div></div>
        <div class="sl-bopts" id="br-opts"></div>
        <div style="display:flex;justify-content:center;margin-top:14px"><button class="ui-btn" type="button" id="br-go" style="height:48px;padding:0 30px">Start</button></div>
        <div id="sounds-wrap">
        <div class="sl-h"><h2>Sounds to sleep to</h2><span id="snd-state"></span></div>
        <div class="sl-snds" id="snds"></div>
        <div id="mix"></div>
        <div class="sl-sndbar"><div class="ui-seg" id="snd-for"><button type="button" data-m="15">15 min</button><button type="button" data-m="30">30 min</button><button type="button" data-m="60">1 hour</button></div></div>
        <p class="sl-pnote" style="margin-top:10px">Tap up to four to mix them. Your phone makes them as they play, with no internet needed, and they fade out gently at the end. <span id="snd-lock"></span></p>
        </div>
        <div id="guides-wrap">
        <div class="sl-h"><h2>Drift off</h2><span>Read to you</span></div>
        <div class="sl-guides" id="guides"></div>
        </div>
        <div class="sl-h"><h2>Tonight</h2><span id="rt-for"></span></div>
        <div class="sl-card sl-routine" id="routine"></div>
        <div class="sl-h"><h2>Good to know</h2></div>
        <div class="sl-card sl-tips" id="tips"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="sl"><span data-ti="moon"></span>Sleep</button>
      <button class="ui-tab" type="button" data-tab="tr"><span data-ti="chart"></span>Trends</button>
      <button class="ui-tab on" type="button" data-tab="wd"><span data-ti="leaf"></span>Wind down</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your nights, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="sl-in">
        <div style="padding:2px var(--side) 0"><h1 style="margin:0;font:800 28px/34px var(--ui-display);letter-spacing:-0.02em">Settings</h1></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your sleep</h3></div><div class="ui-list" id="s-goal"></div><p class="ui-section-foot ui-footnote">The NHS says adults need 7 to 9 hours, and children 9 to 13.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your nights</h3></div><div class="ui-list" id="s-data"></div><p class="ui-section-foot ui-footnote">What you save stays on this phone.<!--lines>--><span id="s-coach"> The coach is sent only the question you type to it, never your nights.</span><!--<lines--> Everything here comes from what you log, not from sensors. It is a diary, not medical advice.</p></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

</div>

<div class="ui-sheet full" id="sh-log" hidden role="dialog" aria-labelledby="lg-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-log">Cancel</button><h2 id="lg-t">Last night</h2><button class="ui-navbtn" type="button" id="lg-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="sl-sbody" id="lg-body"></div></div>
</div>

<div class="ui-sheet" id="sh-info" hidden role="dialog" aria-label="How your time asleep is worked out">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Time asleep</h2><button class="ui-navbtn" type="button" data-close="sh-info">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-list" id="info-list"></div><p class="sl-pnote" id="info-note"></p></div>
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

<div class="ui-sheet" id="sh-nap" hidden role="dialog" aria-labelledby="np-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-nap">Cancel</button><h2 id="np-t">Add a nap</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="sl-sbody" id="np-body"></div></div>
</div>

<!--lines>--><div class="ui-sheet full" id="sh-coach" hidden role="dialog" aria-label="Sleep coach">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Sleep coach</h2><button class="ui-navbtn" type="button" data-close="sh-coach">Close</button></div>
  <div class="ui-sheet-body" id="k-body">
    <p class="sl-pnote" id="k-mine" style="margin:4px var(--side) 12px"></p>
    <div class="sl-chat" id="k-chat"></div>
    <div class="sl-prompts" id="k-prompts"></div>
    <p class="sl-aisay">Only the question you type is sent to Claude, never your nights. Anthropic deletes what we send within 30 days. Written by AI, so it can be wrong, and it isn't medical advice.</p>
    <div class="sl-compose"><textarea enterkeyhint="send" id="k-in" rows="1" maxlength="400" placeholder="Ask a question about sleep"></textarea><button type="button" id="k-send" aria-label="Send"></button></div>
  </div>
</div><!--<lines-->

<div class="ui-sheet full" id="sh-guide" hidden role="dialog" aria-labelledby="gd-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="gd-t"></h2><button class="ui-navbtn" type="button" data-close="sh-guide">Done</button></div>
  <div class="ui-sheet-body"><div class="sl-player" id="gd-body"></div></div>
</div>

<div class="ui-sheet" id="sh-tip" hidden role="dialog" aria-labelledby="tp-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="tp-t"></h2><button class="ui-navbtn" type="button" data-close="sh-tip">Done</button></div>
  <div class="ui-sheet-body"><div class="sl-tip" id="tp-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy your nights">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2>Your nights</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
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
{"id":"nhs-insomnia","by":"NHS","title":"Insomnia","for":"How much sleep people need, and what helps: the same times, tea, coffee and alcohol, exercise, naps, and when to see a GP"},
{"id":"nhs-sleep-better","by":"NHS Every Mind Matters","title":"Fall asleep faster and sleep better","for":"An hour without screens, and getting up after about 20 minutes awake"},
{"id":"sleep-charity-room","by":"The Sleep Charity","title":"Sleep Environment","for":"16 to 18°C"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'sleep:v1', DAY = 864e5, H = 36e5, M = 6e4;
  var host = window.host || null;
  /*lines>*/
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  /*<lines*/
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var hm = function (ms) { var m = Math.max(0, Math.round(ms / M)); return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
  var hmParts = function (ms) { var m = Math.max(0, Math.round(ms / M)); return '<span>' + Math.floor(m / 60) + '</span><em>h</em><span>' + String(m % 60).padStart(2, '0') + '</span><em>m</em>'; };
  var hrs = function (ms) { return Math.round(ms / H * 10) / 10; };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var minsOf = function (hhmm) { var p = String(hhmm || '07:00').split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); };
  var hhmm = function (mins) { mins = ((Math.round(mins) % 1440) + 1440) % 1440; return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); };

  /* ---------- what is kept: one night for each morning ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !S.nights;
  if (fresh) S = {};
  S.nights = S.nights && typeof S.nights === 'object' ? S.nights : {};
  S.set = Object.assign({ goal: 8, wake: '07:00', naps: true }, S.set || {});
  S.naps = S.naps && typeof S.naps === 'object' ? S.naps : {};
  S.snd = Object.assign({ vol: {}, mins: 30 }, S.snd && typeof S.snd === 'object' ? S.snd : {});
  if (!S.snd.vol || typeof S.snd.vol !== 'object') S.snd.vol = {};
  if (!(S.snd.mins > 0)) S.snd.mins = 60; // until 23 December 2026 it could be 0, for as long as it was open: no phone here can do that, as a locked one stops the sound
  var save = function () { UI.store.set(KEY, S); };
  var keys = function () { return Object.keys(S.nights).sort(); };
  var inBed = function (n) { return Math.max(0, n.wake - n.bed); };
  var asleep = function (n) { return Math.max(0, inBed(n) - ((n.lat || 0) + (n.awake || 0)) * M); };
  var goalMs = function () { return S.set.goal * H; };
  // naps belong to the day they were taken, after that morning's night
  var napsOf = function (k) { return (S.naps[k] || []).slice().sort(function (a, b) { return a.t - b.t; }); };
  var napMs = function (k) { return (S.naps[k] || []).reduce(function (s, x) { return s + (x.mins || 0) * M; }, 0); };
  var dayAsleep = function (k) { var n = S.nights[k]; return n ? asleep(n) + (S.set.naps ? napMs(k) : 0) : 0; };
  var mins = function (m) { m = Math.round(Math.abs(m)); return m < 60 ? m + ' minutes' : Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
  var avgOf = function (a) { return a.length ? a.reduce(function (s, x) { return s + x; }, 0) / a.length : 0; };
  var WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  var NOTES = [['caffeine', 'Caffeine late', 'cup'], ['alcohol', 'Alcohol', 'glass'], ['exercise', 'Exercise', 'dumbbell'], ['meal', 'Late meal', 'fork'], ['screens', 'Screens in bed', 'phone'], ['stress', 'Stress', 'bolt'], ['nap', 'Nap', 'clock'], ['noise', 'Noise', 'speaker'], ['warm', 'Too warm', 'sun'], ['travel', 'Travel', 'luggage'], ['read', 'Read in bed', 'book'], ['calm', 'Wound down', 'leaf']];
  var NOTE = {}; NOTES.forEach(function (n) { NOTE[n[0]] = { name: n[1], ic: n[2] }; });
  var FEELS = { 1: 'Exhausted', 2: 'Tired', 3: 'OK', 4: 'Rested', 5: 'Refreshed' };

  /* ---------- a night next to your goal: how much of it you slept, and nothing else (22 December 2026). It was a score out of 100
     from the time, the bedtime and how they felt, which no health body measures sleep by ---------- */
  function usualBed(beforeKey) {
    var ks = keys().filter(function (k) { return k < beforeKey; }).slice(-7);
    if (ks.length < 3) return null;
    var m = ks.map(function (k) { var b = new Date(S.nights[k].bed); var v = b.getHours() * 60 + b.getMinutes(); return v < 720 ? v + 1440 : v; }).sort(function (a, b) { return a - b; });
    return m[Math.floor(m.length / 2)];
  }
  var partOf = function (k) { var n = S.nights[k]; return n ? asleep(n) / goalMs() : null; };
  var pct = function (k) { return Math.round(partOf(k) * 100) + '%'; };
  // at the goal (or within a quarter of an hour of it) in the app's own colour, under it in the dusk one: never a red for a night
  var ringCol = function (k) { return partOf(k) * goalMs() >= goalMs() - 15 * M ? 'var(--accent)' : 'var(--dusk)'; };
  // the hours under the goal over the last 14 nights, added up, naps counted if they count them
  function underAt(k) {
    var d = 0, bars = [];
    for (var i = 13; i >= 0; i--) {
      var kk = addDays(k, -i); if (!S.nights[kk]) { bars.push(null); continue; }
      var got = dayAsleep(kk); d += Math.max(0, goalMs() - got); bars.push(got);
    }
    return { ms: d, bars: bars };
  }

  /* ---------- drawings (our own) ---------- */
  function sky(seed) {
    var s = '<svg class="sky" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">', r = seed || 3;
    var rnd = function () { r = (r * 16807) % 2147483647; return (r - 1) / 2147483646; };
    for (var i = 0; i < 26; i++) { var x = rnd() * 360, y = rnd() * 170, z = rnd() * 1.4 + .4; s += '<circle' + (i % 3 ? '' : ' class="ui-twinkle" style="animation-delay:-' + (i * .45).toFixed(2) + 's"') + ' cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + z.toFixed(2) + '" fill="#fff" opacity="' + (.25 + rnd() * .5).toFixed(2) + '"/>'; }
    return s + '<path d="M0 270c60-26 120-30 180-14s120 18 180-8v52H0z" style="fill:var(--bg)" opacity=".35"/></svg>';
  }
  var MOON = '<svg class="moon" viewBox="0 0 74 74" aria-hidden="true">' + UI.obj3('moon', 74, 74, 1) + '</svg>';
  function feelFace(v) {
    var mouth = v >= 5 ? 'M10 18.5c2.6 3 7.4 3 10 0' : v === 4 ? 'M10.5 19c2.3 2 6.7 2 9 0' : v === 3 ? 'M11 19.5h8' : v === 2 ? 'M10.5 20.5c2.3-1.8 6.7-1.8 9 0' : 'M10 21c2.6-3 7.4-3 10 0';
    var eyes = v <= 1 ? '<path d="M9.5 13.5h4M16.5 13.5h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : v === 2 ? '<path d="M9.5 13.8c1.2-.9 2.8-.9 4 0M16.5 13.8c1.2-.9 2.8-.9 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<circle cx="11.5" cy="13.2" r="1.7" fill="currentColor"/><circle cx="18.5" cy="13.2" r="1.7" fill="currentColor"/>';
    return '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="none" stroke="currentColor" stroke-width="2"/>' + eyes + '<path d="' + mouth + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  function ringSvg(frac, size, width, col) {
    var r = (size - width) / 2, C = 2 * Math.PI * r;
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" style="stroke:var(--fill2)" stroke-width="' + width + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" style="stroke:' + col + '" stroke-width="' + width + '" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - Math.max(0, Math.min(1, frac)))).toFixed(2) + '"/></svg>';
  }

  /* ---------- the night: time asleep, times, notes ---------- */
  var V = { k: null }, WK = { end: null };
  // the night shown: the one picked, else last night (logged or not, so the morning starts with it)
  function nightKey() { return V.k || today(); }
  // the week as rings: each night as a part of the goal, tap one to see it, swipe for weeks before
  function renderWeek(k, keep) {
    var t = today();
    if (!keep && (!WK.end || k > WK.end || k <= addDays(WK.end, -7))) WK.end = addDays(k, 3) > t ? t : addDays(k, 3);
    UI.week($('#wk'), {
      sel: k, end: WK.end,
      frac: function (d) { var f = partOf(d); return f == null ? null : Math.max(.04, Math.min(1, f)); },
      color: function (d) { return S.nights[d] ? ringCol(d) : 'var(--accent)'; },
      onTap: function (d) { var dir = d > nightKey() ? 1 : d < nightKey() ? -1 : 0; V.k = d; renderNight(); slideNight(dir); },
      onWeek: function (dir) { var e = addDays(WK.end, dir * 7), first = keys()[0]; if (e > today()) e = today(); if (dir < 0 && (!first || addDays(e, 6) < first)) return; WK.end = e; renderWeek(nightKey(), true); }
    });
  }
  function renderNight() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Sleep'; });
    var k = nightKey(), n = S.nights[k], ks = keys();
    renderWeek(k);
    var d0 = addDays(k, -1), lbl = k === today() ? 'Last night' : nice(parse(d0).getTime(), { weekday: 'short', day: 'numeric' }) + ' – ' + nice(parse(k).getTime(), { weekday: 'short', day: 'numeric', month: 'short' });
    $('#n-label').textContent = lbl;
    var hasPrev = ks.some(function (x) { return x < k; });
    $('#n-prev').disabled = !hasPrev; $('#n-prev').style.opacity = hasPrev ? '' : '.3';
    $('#n-next').disabled = k >= today(); $('#n-next').style.opacity = $('#n-next').disabled ? '.3' : '';
    if (!n) {
      $('#night').innerHTML = '<div class="sl-ask">' + sky(7) + MOON + '<h2>How did you sleep?</h2><p>Tell it when you went to bed and when you woke up. It takes ten seconds.</p><button class="ui-btn" type="button" id="ask-log">' + (k === today() ? 'Log last night' : 'Log this night') + '</button></div>';
      $('#ask-log').onclick = function () { openLog(k); };
    } else {
      var C = 2 * Math.PI * 92, arc = 0.75, naps = napsOf(k), a = asleep(n), part = Math.min(1, partOf(k)), ub = usualBed(k), am = Math.round(a / M), off = a - goalMs();
      var tags = (n.feel ? '<span class="feel">' + feelFace(n.feel) + 'Woke up ' + esc(FEELS[n.feel].toLowerCase()) + '</span>' : '') + (n.notes || []).map(function (id) { var x = NOTE[id] || { name: id, ic: 'star' }; return '<span>' + icon(x.ic) + esc(x.name) + '</span>'; }).join('');
      $('#night').innerHTML = '<div class="sl-hero">' + sky(k.length + new Date(k).getDate()) +
        '<div class="sl-ring"><svg viewBox="0 0 210 210" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--dusk)"/><stop offset="1" style="stop-color:var(--accent)"/></linearGradient></defs><circle cx="105" cy="105" r="92" fill="none" style="stroke:var(--fill2)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (C * arc).toFixed(2) + ' ' + C.toFixed(2) + '"/><circle class="arc" cx="105" cy="105" r="92" fill="none" stroke="url(#sg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (C * arc).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (C * arc).toFixed(2) + '" data-to="' + (C * arc * (1 - part)).toFixed(2) + '"/></svg>' +
        '<div><small>Asleep</small><b>' + Math.floor(am / 60) + '<em>h</em>' + String(am % 60).padStart(2, '0') + '<em>m</em></b><span>' + pct(k) + ' of your ' + S.set.goal + 'h</span></div></div>' +
        '<div style="text-align:center"><button type="button" class="why" id="why">How this is worked out' + icon('forward', 'sm') + '</button></div>' +
        '<div class="sl-three"><div><small>In bed</small><b>' + hmParts(inBed(n)) + '</b></div><div><small>Usual bedtime</small><b>' + (ub == null ? '–' : hhmm(ub)) + '</b></div><div><small>' + (off < 0 ? 'Under goal' : 'Over goal') + '</small><b>' + hmParts(Math.abs(off)) + '</b></div></div></div>' +
        '<div class="sl-card sl-tl">' + timeline(n) + (tags ? '<div class="sl-tags">' + tags + '</div>' : '') + (n.text ? '<p style="margin:10px 0 0;font:400 15px/21px var(--ui-font)">' + esc(n.text) + '</p>' : '') +
        (naps.length ? '<div class="sl-naps">' + naps.map(function (x, i) { return '<button type="button" class="sl-nap" data-nap="' + i + '"><span class="ic">' + icon('sun') + '</span><span><b>Nap at ' + clock(x.t) + '</b><small>' + mins(x.mins) + '' + '</small></span>' + icon('forward') + '</button>'; }).join('') + '</div>' : '') +
        '<div class="acts2"><button class="ui-btn gray sm" type="button" id="edit-n">' + icon('edit', 'sm') + ' Edit</button><button class="ui-btn gray sm" type="button" id="add-nap">' + icon('add', 'sm') + ' Add a nap</button></div></div>';
      requestAnimationFrame(function () { requestAnimationFrame(function () { var a = $('#night .arc'); if (a) a.setAttribute('stroke-dashoffset', a.getAttribute('data-to')); }); });
      $('#why').onclick = function () { info(n); };
      $('#edit-n').onclick = function () { openLog(k); };
      $('#add-nap').onclick = function () { openNap(k); };
      $$('#night [data-nap]').forEach(function (b) { b.onclick = function () { openNap(k, +b.getAttribute('data-nap')); }; });
    }
    renderForYou(); renderTonight(); renderUnder(k);
  }
  function timeline(n) {
    var b = new Date(n.bed), w = new Date(n.wake), lat = (n.lat || 0) * M, aw = (n.awake || 0) * M, span = Math.max(1, n.wake - n.bed);
    var x = function (t) { return (8 + (t - n.bed) / span * 304).toFixed(1); };
    var s = '<svg viewBox="0 0 320 34" preserveAspectRatio="none" aria-hidden="true"><rect x="8" y="9" width="304" height="16" rx="8" style="fill:var(--fill2)"/>';
    var sleepStart = n.bed + lat, sleepEnd = n.wake;
    s += '<rect x="' + x(sleepStart) + '" y="9" width="' + (x(sleepEnd) - x(sleepStart)).toFixed(1) + '" height="16" rx="8" style="fill:var(--deep)"/>';
    if (aw) { var mid = sleepStart + (sleepEnd - sleepStart) * 0.55; s += '<rect x="' + x(mid) + '" y="9" width="' + Math.max(3, (x(mid + aw) - x(mid))).toFixed(1) + '" height="16" style="fill:var(--warmth)"/>'; }
    s += '</svg>';
    return '<div class="row"><div><small>Went to bed</small>' + clock(n.bed) + '</div><div><small>Woke up</small>' + clock(n.wake) + '</div></div>' + s +
      '<div class="lg"><span><i style="background:var(--deep)"></i>Asleep</span>' + (lat ? '<span><i style="background:var(--fill2)"></i>Falling asleep ' + n.lat + ' min</span>' : '') + (aw ? '<span><i style="background:var(--warmth)"></i>Awake ' + n.awake + ' min</span>' : '') + '</div>';
  }
  function info(n) {
    var row = function (t, sub, v) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + t + '</span>' + (sub ? '<span class="ui-row-sub">' + sub + '</span>' : '') + '</span><span class="ui-row-value" style="font-weight:600;color:var(--ink)">' + v + '</span></div>'; };
    $('#info-list').innerHTML = row('In bed', clock(n.bed) + ' to ' + clock(n.wake), hm(inBed(n))) + row('Falling asleep', n.lat ? 'Taken off' : 'Not said', n.lat ? n.lat + ' min' : '–') + row('Awake in the night', n.awake ? 'Taken off' : n.awake === 0 ? 'Not at all' : 'Not said', n.awake ? n.awake + ' min' : '–') + row('Asleep', '', hm(asleep(n))) + row('Your goal', 'Change it in Settings', S.set.goal + 'h');
    $('#info-note').textContent = 'An estimate from the times you logged, not from sensors. The ring is how much of your own goal that is. It says nothing about how well you slept.';
    UI.sheet('sh-info');
  }
  // Another night slides in from the side it comes from, so moving between nights is never a jump.
  function slideNight(dir) { var el = $('#night'); if (!el || !dir) return; el.classList.add('ui-pane'); el.classList.remove('from-r', 'from-l'); void el.offsetWidth; el.classList.add(dir > 0 ? 'from-r' : 'from-l'); }
  $('#n-prev').onclick = function () { var ks = keys(), k = nightKey(), prev = ks.filter(function (x) { return x < k; }).pop(); if (prev) { V.k = prev; renderNight(); slideNight(-1); } };
  $('#n-next').onclick = function () { var ks = keys(), k = nightKey(), next = ks.filter(function (x) { return x > k; })[0]; V.k = next || today(); if (V.k >= today()) V.k = null; renderNight(); slideNight(1); };


  /* ---------- naps ---------- */
  var NP = null;
  function openNap(k, i) {
    var list = napsOf(k), x = i != null ? list[i] : null, raw = S.naps[k] || [];
    var t = x ? x.t : null;
    if (!t) { var d = parse(k); d.setHours(14, 0, 0, 0); t = d.getTime(); if (k === today() && t > Date.now()) t = Math.floor((Date.now() - 20 * M) / (5 * M)) * 5 * M; }
    NP = { k: k, idx: x ? raw.indexOf(x) : -1, t: t, mins: x ? x.mins : 20 };
    $('#np-t').textContent = x ? 'Your nap' : 'Add a nap';
    var d2 = new Date(NP.t), hh = String(d2.getHours()).padStart(2, '0') + ':' + String(d2.getMinutes()).padStart(2, '0');
    $('#np-body').innerHTML = '<div class="sl-q" style="margin-top:4px"><h3>Started at<span>' + esc(nice(parse(k).getTime(), { weekday: 'long', day: 'numeric', month: 'short' })) + '</span></h3><label class="sl-time"><small>' + icon('clock') + 'Time</small><input type="time" id="np-time" value="' + hh + '"></label></div>' +
      '<div class="sl-q"><h3>How long</h3><div class="sl-nmin">' + [10, 15, 20, 30, 45, 60].map(function (m) { return '<button type="button" data-mins="' + m + '"' + (NP.mins === m ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + (m < 60 ? m + ' min' : '1 hour') + '</button>'; }).join('') + '</div></div>' +
      '<p class="sl-pnote" style="margin:14px 0 0">If you have trouble sleeping at night, the NHS says not to nap in the day.</p>' +
      '<div class="sl-save"><button class="ui-btn" type="button" id="np-go">' + (x ? 'Save changes' : 'Save nap') + '</button>' + (x ? '<button class="ui-btn plain block" type="button" id="np-del" style="color:var(--bad);margin-top:6px">Delete this nap</button>' : '') + '</div>';
    $$('#np-body [data-mins]').forEach(function (b) { b.onclick = function () { NP.mins = +b.getAttribute('data-mins'); $$('#np-body [data-mins]').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }; });
    $('#np-go').onclick = saveNap;
    if ($('#np-del')) $('#np-del').onclick = function () { var keep = (S.naps[k] || []).slice(); S.naps[k] = keep.filter(function (_, j) { return j !== NP.idx; }); if (!S.naps[k].length) delete S.naps[k]; save(); UI.close('sh-nap'); renderAll(); UI.toast('Nap deleted', { undo: function () { S.naps[k] = keep; save(); renderAll(); } }); };
    UI.sheet('sh-nap');
  }
  function saveNap() {
    var v = $('#np-time').value;
    if (!/^\\d{2}:\\d{2}$/.test(v)) { UI.need('#np-time', 'Pick when the nap started'); return; }
    var d = parse(NP.k); d.setHours(+v.slice(0, 2), +v.slice(3, 5), 0, 0);
    if (d.getTime() > Date.now()) { UI.need('#np-time', 'That time hasn\\'t come yet'); return; }
    var list = (S.naps[NP.k] || []).slice(), item = { t: d.getTime(), mins: NP.mins };
    if (NP.idx >= 0) list[NP.idx] = item; else list.push(item);
    S.naps[NP.k] = list; save(); UI.close('sh-nap'); renderAll();
    UI.toast(NP.idx >= 0 ? 'Nap updated' : 'Nap saved' + (S.set.naps ? '. It counts in your day.' : ''));
  }

  /* ---------- for you: what your own nights say. A pattern in the log, said as one: never what caused it ---------- */
  // average sleep on nights with each note against nights without it
  function effects() {
    var all = keys().map(function (k) { return S.nights[k]; }), rows = [];
    NOTES.forEach(function (x) {
      var w = all.filter(function (n) { return (n.notes || []).indexOf(x[0]) >= 0; }), wo = all.filter(function (n) { return (n.notes || []).indexOf(x[0]) < 0; });
      if (w.length < 2 || wo.length < 2) return;
      rows.push({ x: x, d: (avgOf(w.map(asleep)) - avgOf(wo.map(asleep))) / M, n: w.length });
    });
    return rows;
  }
  var SAY = { caffeine: 'Late caffeine', alcohol: 'Alcohol', exercise: 'Exercise', meal: 'A late meal', screens: 'Screens in bed', stress: 'Stress', nap: 'A nap in the day', noise: 'Noise', warm: 'A warm room', travel: 'Travel', read: 'Reading in bed', calm: 'Winding down' };
  var bedMin = function (n) { var b = new Date(n.bed), m = b.getHours() * 60 + b.getMinutes(); return m < 720 ? m + 1440 : m; };
  function midOf(n) { var d = new Date((n.bed + (n.lat || 0) * M + n.wake) / 2), m = d.getHours() * 60 + d.getMinutes(); return m >= 720 ? m - 1440 : m; }
  var freeNight = function (k) { var w = parse(k).getDay(); return w === 0 || w === 6; }; // ends on a Saturday or Sunday morning
  function insights() {
    var ks = keys(), out = [];
    if (ks.length < 5) return out;
    // how many of the latest nights, one after another, reached the goal: said once it is two, never counted up as a run to keep
    var run = 0;
    for (var i = ks.length - 1; i >= 0; i--) { if (i < ks.length - 1 && addDays(ks[i], 1) !== ks[i + 1]) break; if (asleep(S.nights[ks[i]]) >= goalMs() - 15 * M) run++; else break; }
    if (run >= 2) out.push({ ic: 'star', tone: 'good', t: 'Your last ' + run + ' nights all reached your goal', s: 'The NHS suggests the same times every day, weekends too.' });
    var ef = effects().filter(function (r) { return Math.abs(r.d) >= 15; });
    var worst = ef.filter(function (r) { return r.d < 0; }).sort(function (a, b) { return a.d - b.d; })[0];
    var best = ef.filter(function (r) { return r.d > 0; }).sort(function (a, b) { return b.d - a.d; })[0];
    if (worst) out.push({ ic: worst.x[2], tone: 'warn', t: (SAY[worst.x[0]] || worst.x[1]) + ', less sleep', s: 'About ' + mins(worst.d) + ' less on the ' + worst.n + ' nights you noted it.' });
    if (best) out.push({ ic: best.x[2], tone: 'good', t: (SAY[best.x[0]] || best.x[1]) + ', more sleep', s: 'About ' + mins(best.d) + ' more on the ' + best.n + ' nights you noted it.' });
    // a night of the week that stands out (the evening it starts)
    var recent = ks.filter(function (k) { return k > addDays(today(), -91); });
    if (recent.length >= 14) {
      var byW = [[], [], [], [], [], [], []];
      recent.forEach(function (k) { byW[parse(addDays(k, -1)).getDay()].push(asleep(S.nights[k])); });
      var worstW = null;
      byW.forEach(function (a, w) {
        if (a.length < 2) return;
        var others = []; byW.forEach(function (b, j) { if (j !== w) others = others.concat(b); });
        var diff = (avgOf(a) - avgOf(others)) / M;
        if (diff <= -25 && (!worstW || diff < worstW.d)) worstW = { w: w, d: diff };
      });
      if (worstW) out.push({ ic: 'calendar', tone: 'warn', t: 'Less sleep on ' + WEEKDAY[worstW.w] + ' nights', s: 'About ' + mins(worstW.d) + ' less than on your other nights.' });
    }
    // a steady bedtime, or one that moves around
    var last7 = ks.filter(function (k) { return k > addDays(today(), -9); }).slice(-7);
    if (last7.length >= 5) {
      var beds = last7.map(function (k) { return bedMin(S.nights[k]); }).sort(function (a, b) { return a - b; }), med = beds[Math.floor(beds.length / 2)];
      var near = beds.filter(function (b) { return Math.abs(b - med) <= 30; }).length, spread = beds[beds.length - 1] - beds[0];
      if (near >= 5) out.push({ ic: 'moon', tone: 'good', t: 'A steady bedtime', s: near + ' of your last ' + last7.length + ' nights started within half an hour of each other.' });
      else if (spread >= 120) out.push({ ic: 'clock', tone: 'warn', t: 'Your bedtime moves around', s: 'It moved by about ' + mins(spread) + ' this week. The NHS suggests around the same time each night.' });
    }
    // later nights at weekends
    var month = ks.filter(function (k) { return k > addDays(today(), -29); }), fr = month.filter(freeNight), wk = month.filter(function (k) { return !freeNight(k); });
    if (fr.length >= 2 && wk.length >= 3) {
      var lag = avgOf(fr.map(function (k) { return midOf(S.nights[k]); })) - avgOf(wk.map(function (k) { return midOf(S.nights[k]); }));
      if (lag >= 60) out.push({ ic: 'luggage', tone: 'warn', t: 'Later nights at weekends', s: 'On Friday and Saturday nights your sleep is about ' + mins(lag) + ' later.' });
    }
    return out.slice(0, 3);
  }
  /*lines>*/
  // No box that asks an AI in the App Store version (lib/host.ts). What stands between two marks like these is not in the iPhone app at all
  // (vite.config.ts, 23 December 2026): the card, the chat behind it and every word of both.
  var canTalk = function () { return !!(host && typeof host.ai === 'function') && !document.documentElement.getAttribute('data-store'); };
  /*<lines*/
  function renderForYou() {
    var list = insights(), last = '';
    /*lines>*/
    if (canTalk()) last = '<button type="button" class="sl-fyc coach" id="open-coach"><span class="ic">' + icon('chat') + '</span><span><b>Ask the sleep coach</b><small>It sees only the question you type, not your nights</small></span>' + icon('forward') + '</button>';
    /*<lines*/
    if (!list.length && !last) { $('#foryou').innerHTML = ''; return; }
    $('#foryou').innerHTML = '<div class="sl-h"><h2>For you</h2>' + (list.length ? '<span>From your nights</span>' : '') + '</div><div class="sl-fy">' +
      list.map(function (x) { return '<div class="sl-fyc ' + x.tone + '"><span class="ic">' + icon(x.ic) + '</span><span><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span></div>'; }).join('') +
      last + '</div>';
    /*lines>*/
    if (last) $('#open-coach').onclick = function () { paintChat(); UI.sheet('sh-coach'); };
    /*<lines*/
  }

  /*lines>*/
  /* ---------- the coach, only where the phone can ask. It is sent the question they typed and nothing else (22 December 2026): no
     nights, no goal, no earlier question. What their own log says is put beside the answer here, on the phone. ---------- */
  var talk = { msgs: [], busy: false }, PROMPTS = ['How can I fall asleep faster?', 'I keep waking up at 3am. What can I try?', 'What helps after a bad night?'];
  // what came back: the coach's few sentences, one of ours when it was not asked, or words on their own (the old way)
  var saidOf = function (a) { return String(typeof a === 'string' ? a : a ? a.no || a.text || a.answer || a.reply || '' : '').trim(); };
  function paintChat() {
    var ks = keys().slice(-7); $('#k-mine').textContent = ks.length ? 'From your log, which stays here: ' + hm(avgOf(ks.map(function (k) { return asleep(S.nights[k]); }))) + ' asleep on average over ' + (ks.length === 1 ? 'one night' : 'your last ' + ks.length + ' nights') + ', next to your ' + S.set.goal + ' hours. Type anything you want it to know.' : 'Type anything you want it to know about how you sleep.';
    $('#k-chat').innerHTML = talk.msgs.map(function (m) { return '<div class="sl-msg ' + m.who + '">' + esc(m.text) + '</div>'; }).join('') + (talk.busy ? '<div class="sl-msg ai wait"><i></i><i></i><i></i></div>' : '');
    $('#k-prompts').innerHTML = talk.msgs.length ? '' : PROMPTS.map(function (p) { return '<button type="button">' + esc(p) + '</button>'; }).join('');
    $$('#k-prompts button').forEach(function (b) { b.onclick = function () { sendTalk(b.textContent); }; });
    var body = $('#k-body'); setTimeout(function () { body.scrollTop = body.scrollHeight; }, 30);
  }
  async function sendTalk(text) {
    text = String(text || '').trim(); if (!text) { UI.need('#k-in', 'Write a question first.'); return; }
    if (talk.busy) return;
    talk.msgs.push({ who: 'me', text: text.slice(0, 400) }); talk.busy = true; $('#k-in').value = ''; paintChat();
    var a = null; try { a = await host.ai(text.slice(0, 400), { job: 'coach', about: 'sleep' }); } catch (e) { a = null; }
    talk.busy = false;
    talk.msgs.push({ who: 'ai', text: saidOf(a).slice(0, 1400) || (await saidNo() ? 'Nothing was asked. Send it again when you want to.' : 'It couldn\\'t answer just now. Try again in a moment.') });
    paintChat();
  }
  $('#k-send').innerHTML = icon('forward');
  $('#k-send').onclick = function () { sendTalk($('#k-in').value); };
  $('#k-in').onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendTalk($('#k-in').value); } };
  /*<lines*/

  /* ---------- tonight: when to go to bed for the goal and the usual wake-up, with a quarter of an hour to fall asleep ---------- */
  function tonight() {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var wake = t.getTime() + DAY + minsOf(S.set.wake) * M, bed = wake - goalMs() - 15 * M;
    if (bed - Date.now() > 20 * H) { wake -= DAY; bed -= DAY; }
    return { bed: bed, wake: wake };
  }
  function renderTonight() {
    var T = tonight();
    $('#tonight').innerHTML = '<div class="row"><div><small>Go to bed</small>' + clock(T.bed) + '</div><div><small>Wake up</small>' + clock(T.wake) + '</div></div><p class="sl-mfoot" style="margin:8px 0 0">For your ' + S.set.goal + ' hours, with 15 minutes to fall asleep.</p>';
    $('#tn-more').hidden = !UI.on('wd'); $('#tn-more').onclick = function () { renderBreath(); renderRoutine(); UI.show('wd'); };
  }

  /* ---------- the hours under the goal: a sum of their own nights, never something owed ---------- */
  function renderUnder(k) {
    var D = underAt(k), h = Math.round(D.ms / H * 10) / 10, max = Math.max(goalMs() * 1.25, Math.max.apply(null, D.bars.map(function (x) { return x || 0; })));
    var nights = D.bars.filter(function (x) { return x != null; }).length;
    $('#debt').innerHTML = (nights ? '<div class="big"><b>' + h + '<span style="font-size:18px;color:var(--ink2);margin-left:3px">h</span></b><small>under</small></div>' : '') + // nothing to add up before there is a night
      '<p' + (nights ? '' : ' style="grid-column:1/-1"') + '>' + (nights < 3 ? 'Log a few more nights and this adds up the hours you slept under your goal.' : h < 1 ? '<b>Close to your goal.</b> You slept about your ' + S.set.goal + ' hours on the ' + nights + ' nights you logged.' : 'The nights under your ' + S.set.goal + ' hours, added up over the ' + nights + ' you logged' + (S.set.naps ? ', naps counted' : '') + '.') + '</p>' +
      '<div class="sl-debtbar">' + D.bars.map(function (x) { return '<i class="' + (x != null && x < goalMs() ? 'under' : '') + '" style="height:' + (x == null ? 3 : Math.max(4, x / max * 44)).toFixed(1) + 'px' + (x == null ? ';opacity:.4' : '') + '"></i>'; }).join('') + '</div>';
  }

  /* ---------- logging a night ---------- */
  var LG = null;
  function openLog(k) {
    var n = S.nights[k];
    if (n) LG = Object.assign({ k: k }, clone(n));
    else {
      var w = parse(k); w.setHours(0, 0, 0, 0); var wake = w.getTime() + minsOf(S.set.wake) * M;
      var prev = keys().slice(-1)[0], pn = prev && S.nights[prev];
      var bedMins = pn ? new Date(pn.bed).getHours() * 60 + new Date(pn.bed).getMinutes() : minsOf(S.set.wake) - S.set.goal * 60 - 15;
      var bed = w.getTime() + (bedMins > 720 ? bedMins - 1440 : bedMins) * M;
      if (k === today() && wake > Date.now()) wake = Math.round(Date.now() / (5 * M)) * 5 * M;
      LG = { k: k, bed: bed, wake: wake, lat: null, awake: null, feel: 0, notes: [], text: '' };
    }
    $('#lg-t').textContent = k === today() ? 'Last night' : 'Night to ' + nice(parse(k).getTime(), { weekday: 'short', day: 'numeric', month: 'short' });
    renderLog(); UI.sheet('sh-log');
  }
  function renderLog() {
    var t = function (ms) { var d = new Date(ms); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
    var chips = function (attr, opts, cur) { return '<div class="ui-chips">' + opts.map(function (o) { return '<button type="button" class="ui-chip' + (cur === o[0] ? ' on' : '') + '" data-' + attr + '="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; };
    $('#lg-body').innerHTML = '<div class="sl-times"><label class="sl-time"><small>' + icon('moon') + 'Went to bed</small><input type="time" id="lg-bed" value="' + t(LG.bed) + '"><div class="d" id="lg-bedd"></div></label><label class="sl-time"><small>' + icon('sun') + 'Woke up</small><input type="time" id="lg-wake" value="' + t(LG.wake) + '"><div class="d" id="lg-waked"></div></label></div>' +
      '<p class="sl-dur" id="lg-dur"></p>' +
      '<div class="sl-q"><h3>How do you feel?</h3><div class="sl-feel">' + [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" data-feel="' + v + '"' + (LG.feel === v ? ' class="on"' : '') + '>' + feelFace(v) + FEELS[v] + '</button>'; }).join('') + '</div></div>' +
      '<div class="sl-q"><h3>Fell asleep after<span>Optional</span></h3>' + chips('lat', [[5, 'Straight away'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, 'An hour'], [90, 'Longer']], LG.lat) + '</div>' +
      '<div class="sl-q"><h3>Awake in the night<span>Optional</span></h3>' + chips('awake', [[0, 'Not at all'], [10, '10 min'], [20, '20 min'], [40, '40 min'], [60, 'An hour'], [120, '2 hours']], LG.awake) + '</div>' +
      '<div class="sl-q"><h3>Sleep notes<span>What might have made a difference</span></h3><div class="sl-notes">' + NOTES.filter(function (x) { return x[0] !== 'alcohol' || root.getAttribute('data-who') !== 'young' || LG.notes.indexOf(x[0]) >= 0; }).map(function (x) { return '<button type="button" class="sl-note' + (LG.notes.indexOf(x[0]) >= 0 ? ' on' : '') + '" data-note="' + x[0] + '">' + icon(x[2]) + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="sl-q"><h3>Anything else<span>Dreams, how the night went</span></h3><textarea class="ui-input" id="lg-text" rows="3" maxlength="1000" placeholder="Write it here…" style="min-height:84px">' + esc(LG.text || '') + '</textarea></div>' +
      '<div class="sl-save"><button class="ui-btn" type="button" id="lg-go">Save night</button>' + (S.nights[LG.k] ? '<button class="ui-btn plain block" type="button" id="lg-del" style="color:var(--bad);margin-top:6px">Delete this night</button>' : '') + '</div>';
    var setT = function (which, val) {
      var p = (val || '').split(':'); if (p.length < 2) return;
      var mins = (+p[0]) * 60 + (+p[1]), day = parse(LG.k); day.setHours(0, 0, 0, 0);
      if (which === 'wake') LG.wake = day.getTime() + mins * M;
      else LG.bed = day.getTime() + (mins >= 14 * 60 ? mins - 1440 : mins) * M;
      durText();
    };
    $('#lg-bed').onchange = $('#lg-bed').oninput = function () { setT('bed', this.value); };
    $('#lg-wake').onchange = $('#lg-wake').oninput = function () { setT('wake', this.value); };
    $$('#lg-body [data-feel]').forEach(function (b) { b.onclick = function () { var v = +b.getAttribute('data-feel'); LG.feel = LG.feel === v ? 0 : v; $$('#lg-body [data-feel]').forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-feel') === LG.feel); }); }; });
    $$('#lg-body [data-lat]').forEach(function (b) { b.onclick = function () { var v = +b.getAttribute('data-lat'); LG.lat = LG.lat === v ? null : v; $$('#lg-body [data-lat]').forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-lat') === LG.lat); }); durText(); }; });
    $$('#lg-body [data-awake]').forEach(function (b) { b.onclick = function () { var v = +b.getAttribute('data-awake'); LG.awake = LG.awake === v ? null : v; $$('#lg-body [data-awake]').forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-awake') === LG.awake); }); durText(); }; });
    $$('#lg-body [data-note]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-note'), i = LG.notes.indexOf(id); if (i >= 0) LG.notes.splice(i, 1); else LG.notes.push(id); b.classList.toggle('on', i < 0); }; });
    $('#lg-text').oninput = function () { LG.text = this.value; };
    $('#lg-go').onclick = saveLog;
    var del = $('#lg-del'); if (del) del.onclick = function () { var k = LG.k, gone = S.nights[k]; delete S.nights[k]; save(); UI.close('sh-log'); renderAll(); UI.toast('Night deleted', { undo: function () { S.nights[k] = gone; save(); renderAll(); } }); };
    durText();
  }
  function durText() {
    var ib = LG.wake - LG.bed, ok = ib > 30 * M && ib < 20 * H;
    $('#lg-bedd').textContent = nice(LG.bed, { weekday: 'short', day: 'numeric', month: 'short' });
    $('#lg-waked').textContent = nice(LG.wake, { weekday: 'short', day: 'numeric', month: 'short' });
    $('#lg-dur').innerHTML = ok ? 'In bed <b>' + hm(ib) + '</b>' + ((LG.lat || LG.awake) ? ' · asleep about <b>' + hm(Math.max(0, ib - ((LG.lat || 0) + (LG.awake || 0)) * M)) + '</b>' : '') : '<span style="color:var(--bad)">Check the times: that\\'s ' + (ib <= 30 * M ? 'under half an hour' : 'over 20 hours') + '.</span>';
  }
  $('#lg-save').onclick = function () { saveLog(); };
  function saveLog() {
    var ib = LG.wake - LG.bed;
    if (!(ib > 30 * M && ib < 20 * H)) { UI.toast('Check the times first'); return; }
    if (LG.wake > Date.now() + 5 * M) { UI.toast('That wake-up time hasn\\'t happened yet'); return; }
    var k = LG.k, n = { bed: LG.bed, wake: LG.wake, lat: LG.lat, awake: LG.awake, feel: LG.feel || 0, notes: LG.notes.slice(), text: (LG.text || '').trim() };
    var was = !!S.nights[k]; S.nights[k] = n; save(); UI.close('sh-log'); V.k = k === today() ? null : k; renderAll();
    UI.toast(was ? 'Night updated' : 'Saved. ' + hm(asleep(n)) + ' asleep.');
  }

  /* ---------- Trends ---------- */
  var TV = { n: 7 };
  function renderTrends() {
    var end = today(), list = [], i;
    for (i = TV.n - 1; i >= 0; i--) { var k = addDays(end, -i); list.push({ k: k, n: S.nights[k] }); }
    var got = list.filter(function (x) { return x.n; });
    var avgA = got.length ? got.reduce(function (s, x) { return s + asleep(x.n); }, 0) / got.length : 0;
    var atG = function (k) { return partOf(k) * goalMs() >= goalMs() - 15 * M; }, hit = got.filter(function (x) { return atG(x.k); }).length;
    var beds = got.map(function (x) { var b = new Date(x.n.bed), m = b.getHours() * 60 + b.getMinutes(); return m < 720 ? m + 1440 : m; });
    var mean = beds.length ? beds.reduce(function (a, b) { return a + b; }, 0) / beds.length : 0, sd = beds.length > 1 ? Math.sqrt(beds.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / beds.length) : 0;
    // against the same number of days before
    var prev = []; for (i = 2 * TV.n - 1; i >= TV.n; i--) { var pk = addDays(end, -i); if (S.nights[pk]) prev.push(pk); }
    var pA = prev.length ? avgOf(prev.map(function (k) { return asleep(S.nights[k]); })) : null, pH = prev.length ? prev.filter(atG).length : null;
    var chg = function (d, unit) { if (d == null || !got.length) return '<i>&nbsp;</i>'; var r = Math.round(d); return r ? '<i class="' + (r > 0 ? 'up' : 'dn') + '">' + (r > 0 ? '+' : '−') + Math.abs(r) + unit + '</i>' : '<i>No change</i>'; };
    $('#tr-figs').innerHTML = '<div class="sl-fig"><small>Average asleep</small><b>' + (got.length ? hm(avgA).replace(' ', '<em></em>') : '–') + '</b>' + chg(pA == null ? null : (avgA - pA) / M, ' min') + '</div><div class="sl-fig"><small>At your goal</small><b>' + (got.length ? hit + '<em>of ' + got.length + '</em>' : '–') + '</b>' + chg(pH == null ? null : hit - pH, '') + '</div><div class="sl-fig"><small>Nights logged</small><b>' + got.length + '<em>of ' + TV.n + '</em></b><i>&nbsp;</i></div>';
    $('#tr-vs').textContent = got.length && prev.length ? 'Small numbers compare with the ' + (TV.n === 7 ? 'week' : TV.n === 30 ? 'month' : '3 months') + ' before.' : '';
    $('#tr-goal').textContent = 'Goal ' + S.set.goal + 'h';
    var every = TV.n <= 7 ? 1 : TV.n <= 30 ? 5 : 15;
    var napsIn = S.set.naps && list.some(function (x) { return x.n && napMs(x.k); });
    UI.bars($('#tr-bars'), { items: list.map(function (x) { var a = x.n ? asleep(x.n) / H : 0, np = x.n && S.set.naps ? napMs(x.k) / H : 0; return { label: TV.n <= 7 ? nice(parse(x.k).getTime(), { weekday: 'short' }) : String(parse(x.k).getDate()), v: Math.round((a + np) * 10) / 10, parts: np ? [{ v: a, color: 'var(--accent)' }, { v: np, color: 'var(--dusk)' }] : null }; }), every: every, goal: S.set.goal, goalLabel: S.set.goal + 'h', fmt: function (v) { return v + 'h'; }, height: 150 });
    $('#tr-lg').innerHTML = napsIn ? '<span><i style="background:var(--accent)"></i>Night</span><span><i style="background:var(--dusk)"></i>Naps</span>' : '';
    // when you slept: a bar from bed to waking for each night, on a clock from 8pm to midday
    var W = 330, Ht = 190, L = 38, T = 8, B = 20, n = list.length, cw = (W - L - 4) / n;
    var y = function (mins) { return T + (mins - 1200) / (720 + 1440 - 1200) * (Ht - T - B); };
    var svg = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Bedtimes and wake times">';
    [1200, 1320, 1440, 1560, 1680, 1800, 1920, 2040, 2160].forEach(function (m, j) { if (j % 2) return; svg += '<line x1="' + L + '" x2="' + W + '" y1="' + y(m).toFixed(1) + '" y2="' + y(m).toFixed(1) + '" style="stroke:var(--line)" stroke-dasharray="2 4"/><text x="' + (L - 6) + '" y="' + (y(m) + 3.5).toFixed(1) + '" text-anchor="end" style="fill:var(--ink3);font:500 10px var(--ui-font)">' + hhmm(m % 1440) + '</text>'; });
    list.forEach(function (x, j) {
      if (!x.n) return;
      var b = new Date(x.n.bed), w = new Date(x.n.wake), bm = b.getHours() * 60 + b.getMinutes(), wm = w.getHours() * 60 + w.getMinutes();
      if (bm < 720) bm += 1440; wm += 1440; if (wm <= bm) wm += 1440;
      bm = Math.max(1200, Math.min(2160, bm)); wm = Math.max(1200, Math.min(2160, wm));
      var bw = Math.max(3, Math.min(16, cw * 0.62)), xx = L + j * cw + (cw - bw) / 2;
      svg += '<rect x="' + xx.toFixed(1) + '" y="' + y(bm).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(2, y(wm) - y(bm)).toFixed(1) + '" rx="' + (bw / 2).toFixed(1) + '" style="fill:var(--deep)"/>';
    });
    $('#tr-when').innerHTML = got.length ? svg + '</svg>' : '<p class="sl-pnote" style="margin:4px">Each night shows here as a bar from bed to waking.</p>';
    $('#tr-reg').textContent = beds.length > 2 ? 'Bedtime varies ±' + Math.round(sd) + ' min' : '';
    renderMonth(); renderWeekdays(); renderClock();
    // average asleep on nights with each note against nights without it (all nights, at least two of each): a pattern, not a cause
    var all = keys().map(function (k) { return S.nights[k]; }), rows = [];
    NOTES.forEach(function (x) {
      var w = all.filter(function (n) { return (n.notes || []).indexOf(x[0]) >= 0; }), wo = all.filter(function (n) { return (n.notes || []).indexOf(x[0]) < 0; });
      if (w.length < 2 || wo.length < 2) return;
      var a = w.reduce(function (s, n) { return s + asleep(n); }, 0) / w.length, b = wo.reduce(function (s, n) { return s + asleep(n); }, 0) / wo.length;
      rows.push({ x: x, d: (a - b) / M, n: w.length });
    });
    rows = rows.filter(function (r) { return Math.abs(r.d) >= 8; }).sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); }).slice(0, 6);
    $('#tr-eff').innerHTML = rows.length ? rows.map(function (r) { return '<div class="sl-eff"><span class="ic">' + icon(r.x[2]) + '</span><span><b>' + esc(r.x[1]) + '</b><small>' + plural(r.n, 'night') + '</small></span><em class="' + (r.d > 0 ? 'up' : 'dn') + '">' + (r.d > 0 ? '+' : '−') + Math.round(Math.abs(r.d)) + ' min</em></div>'; }).join('') + '<p class="sl-pnote" style="margin:8px 14px 10px;font-size:13px;line-height:18px">Time asleep on nights with the note, next to nights without it. A pattern in your log, not proof of why.</p>' : '<p class="sl-pnote" style="margin:10px 14px">Add sleep notes when you log. Once a note comes up a few times, this shows how long you slept on those nights next to the others.</p>';
    // every night
    var L2 = keys().slice().reverse().slice(0, Math.max(TV.n, 14));
    $('#tr-list').innerHTML = L2.length ? L2.map(function (k) { var n = S.nights[k]; return '<button type="button" class="sl-card sl-hrow" data-night="' + k + '"><span class="sc">' + ringSvg(partOf(k), 46, 4.5, ringCol(k)) + pct(k) + '</span><span><b>' + esc(nice(parse(k).getTime(), { weekday: 'long', day: 'numeric', month: 'short' })) + '</b><small>' + clock(n.bed) + ' – ' + clock(n.wake) + (n.feel ? ' · ' + esc(FEELS[n.feel]) : '') + '</small></span><span>' + hm(asleep(n)) + '</span></button>'; }).join('') : '<p class="sl-pnote" style="margin:0">Your nights will show here.</p>';
    $$('#tr-list [data-night]').forEach(function (b) { b.onclick = function () { V.k = b.getAttribute('data-night'); if (V.k === today()) V.k = null; renderNight(); UI.show('sl'); }; });
  }
  $$('#tr-seg button').forEach(function (b) { b.onclick = function () { TV.n = +b.getAttribute('data-v'); $$('#tr-seg button').forEach(function (c) { c.classList.toggle('on', c === b); }); renderTrends(); }; });
  // your nights as a month of rings: tap one to see it
  var TM = { m: null };
  function renderMonth() {
    var now = new Date(), m = TM.m || new Date(now.getFullYear(), now.getMonth(), 1), t = today(), first = keys()[0];
    var atNow = m.getFullYear() === now.getFullYear() && m.getMonth() === now.getMonth(), canBack = !!first && first < ymd(m);
    var lead = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), cells = '', logged = 0, atGoal = 0;
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var k = ymd(new Date(m.getFullYear(), m.getMonth(), d)), sc = S.nights[k];
      if (sc) { logged++; if (asleep(S.nights[k]) >= goalMs() - 15 * M) atGoal++; }
      cells += sc ? '<button type="button" class="sl-md' + (k === t ? ' today' : '') + '" data-night="' + k + '" aria-label="' + esc(nice(parse(k).getTime(), { weekday: 'long', day: 'numeric', month: 'long' })) + ', ' + hm(asleep(sc)) + ' asleep">' + ringSvg(partOf(k), 40, 3.5, ringCol(k)) + '<span>' + d + '</span></button>'
        : '<span class="sl-md ' + (k > t ? 'fut' : 'none') + (k === t ? ' today' : '') + '"><span>' + d + '</span></span>';
    }
    $('#tr-month').innerHTML = '<div class="ui-cal-head"><button type="button" class="ui-iconbtn bare" data-mo="-1" aria-label="Month before"' + (canBack ? '' : ' disabled style="opacity:.3"') + '>' + icon('back') + '</button><b>' + m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</b><button type="button" class="ui-iconbtn bare" data-mo="1" aria-label="Month after"' + (atNow ? ' disabled style="opacity:.3"' : '') + '>' + icon('forward') + '</button></div>' +
      '<div class="sl-mgrid">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (w) { return '<i>' + w + '</i>'; }).join('') + cells + '</div>' +
      '<p class="sl-mfoot">' + (logged ? plural(logged, 'night') + ' logged, ' + atGoal + ' at your goal' : 'Nights you log show here as rings.') + '</p>';
    $$('#tr-month [data-mo]').forEach(function (b) { b.onclick = function () { TM.m = new Date(m.getFullYear(), m.getMonth() + Number(b.getAttribute('data-mo')), 1); renderMonth(); }; });
    $$('#tr-month [data-night]').forEach(function (b) { b.onclick = function () { V.k = b.getAttribute('data-night'); renderNight(); UI.show('sl'); }; });
  }
  // the night that starts each evening of the week
  function renderWeekdays() {
    var byW = [[], [], [], [], [], [], []], from = addDays(today(), -91);
    keys().filter(function (k) { return k > from; }).forEach(function (k) { byW[(parse(addDays(k, -1)).getDay() + 6) % 7].push(dayAsleep(k)); });
    if (!byW.some(function (a) { return a.length; })) { $('#tr-wd').innerHTML = '<p class="sl-pnote" style="margin:4px">Each night of the week shows here once you\\'ve logged a few.</p>'; return; }
    UI.bars($('#tr-wd'), { items: byW.map(function (a, i) { return { label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i], v: a.length ? Math.round(avgOf(a) / H * 10) / 10 : 0 }; }), goal: S.set.goal, goalLabel: S.set.goal + 'h', fmt: function (v) { return v + 'h'; }, height: 120 });
  }
  // the middle of their sleep on a line, all nights and weekends: a time and nothing more (22 December 2026: it named them an early
  // bird or a night owl, and said when they were sharpest)
  function renderClock() {
    var ks = keys().filter(function (k) { return k > addDays(today(), -31); });
    if (ks.length < 5) { $('#tr-clock').innerHTML = '<p style="margin:0">Log five nights and this shows the time halfway between falling asleep and waking up, and how far it moves at weekends.</p>'; return; }
    var all = avgOf(ks.map(function (k) { return midOf(S.nights[k]); })), fr = ks.filter(freeNight), we = fr.length >= 2 ? avgOf(fr.map(function (k) { return midOf(S.nights[k]); })) : null;
    var W = 320, x = function (m) { return 30 + (Math.max(0, Math.min(420, m))) / 420 * (W - 60); };
    var svg = '<svg viewBox="0 0 ' + W + ' 66" role="img" aria-label="The middle of your sleep on a line from midnight to 7am"><defs><linearGradient id="clk" x1="0" x2="1"><stop offset="0" style="stop-color:var(--warmth)"/><stop offset="1" style="stop-color:var(--dusk)"/></linearGradient></defs>' +
      '<rect x="30" y="25" width="' + (W - 60) + '" height="10" rx="5" fill="url(#clk)" opacity=".9"/>';
    [60, 180, 300].forEach(function (m) { svg += '<text x="' + x(m).toFixed(1) + '" y="60" text-anchor="middle" style="fill:var(--ink3);font:500 10px var(--ui-font)">' + hhmm(m) + '</text>'; });
    if (we != null && Math.abs(we - all) >= 20) svg += '<circle cx="' + x(we).toFixed(1) + '" cy="30" r="7" style="fill:var(--surface);stroke:var(--ink2)" stroke-width="2" stroke-dasharray="2.5 2"/>';
    svg += '<circle cx="' + x(all).toFixed(1) + '" cy="30" r="9" style="fill:var(--surface);stroke:var(--ink)" stroke-width="3"/><text x="' + x(all).toFixed(1) + '" y="12" text-anchor="middle" style="fill:var(--ink);font:700 12px var(--ui-font)">' + hhmm(all) + '</text></svg>';
    $('#tr-clock').innerHTML = '<span class="type">About ' + hhmm(all) + '</span><p>Halfway between falling asleep and waking up' + (we != null && Math.abs(we - all) >= 20 ? ', and about ' + hhmm(we) + ' at weekends (the dotted ring)' : '') + '.</p>' + svg + '<p class="small">Worked out from your last month of nights.</p>';
  }


  /* ---------- Wind down: slow breathing, and tonight's times ---------- */
  var BR = { p: '478', run: false, timer: 0, rounds: 4 };
  var PATTERNS = { '478': ['4-7-8', [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]]], box: ['Box', [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]]], slow: ['Slow', [['Breathe in', 4], ['Breathe out', 6]]] };
  /* ---------- sounds to sleep to, made by the phone as they play, up to four mixed ---------- */
  var SND = [
    ['rain', 'Rain', '<svg viewBox="0 0 256 256" fill="#9fd0ff" aria-hidden="true"><path d="M224,92a68,68,0,0,1-68,68H76A44,44,0,1,1,90.2,74.34v.11A68.06,68.06,0,0,1,224,92Z" opacity="0.2"/><path d="M158.66,196.44l-32,48a8,8,0,1,1-13.32-8.88l32-48a8,8,0,0,1,13.32,8.88ZM232,92a76.08,76.08,0,0,1-76,76H132.28l-29.62,44.44a8,8,0,1,1-13.32-8.88L113.05,168H76A52,52,0,0,1,76,64a53.26,53.26,0,0,1,8.92.76A76.08,76.08,0,0,1,232,92Zm-16,0A60.06,60.06,0,0,0,96,88.46a8,8,0,0,1-16-.92q.21-3.66.77-7.23A38.11,38.11,0,0,0,76,80a36,36,0,0,0,0,72h80A60.07,60.07,0,0,0,216,92Z"/></svg>'],
    ['sea', 'Waves', '<svg viewBox="0 0 256 256" fill="#5aa9f5" aria-hidden="true"><path d="M216,70.39v112c-72,59.69-104-56.47-176,3.22v-112C112,13.92,144,130.08,216,70.39Z" opacity="0.2"/><path d="M222.16,177.25a8,8,0,0,1-1,11.25c-17.36,14.39-32.86,19.5-47,19.5-18.58,0-34.82-8.82-49.93-17-25.35-13.76-47.24-25.64-79.07.74a8,8,0,1,1-10.22-12.31c40.17-33.28,70.32-16.92,96.93-2.48,25.35,13.75,47.24,25.63,79.07-.74A8,8,0,0,1,222.16,177.25Zm-11.27-57c-31.83,26.38-53.72,14.5-79.07.74-26.61-14.43-56.76-30.79-96.93,2.49a8,8,0,0,0,10.22,12.31c31.83-26.38,53.72-14.5,79.07-.74,15.11,8.19,31.35,17,49.93,17,14.14,0,29.64-5.11,47-19.5a8,8,0,1,0-10.22-12.31ZM45.11,79.8c31.83-26.37,53.72-14.49,79.07-.74,15.11,8.2,31.35,17,49.93,17,14.14,0,29.64-5.12,47-19.5a8,8,0,1,0-10.22-12.31c-31.83,26.38-53.72,14.5-79.07.74C105.21,50.58,75.06,34.22,34.89,67.5A8,8,0,1,0,45.11,79.8Z"/></svg>'],
    ['wind', 'Wind', '<svg viewBox="0 0 256 256" fill="#b9c3ea" aria-hidden="true"><path d="M120,96a24,24,0,1,1,24-24A24,24,0,0,1,120,96Zm88-16a24,24,0,1,0,24,24A24,24,0,0,0,208,80Zm-56,80a24,24,0,1,0,24,24A24,24,0,0,0,152,160Z" opacity="0.2"/><path d="M184,184a32,32,0,0,1-32,32c-13.7,0-26.95-8.93-31.5-21.22a8,8,0,0,1,15-5.56C137.74,195.27,145,200,152,200a16,16,0,0,0,0-32H40a8,8,0,0,1,0-16H152A32,32,0,0,1,184,184Zm-64-80a32,32,0,0,0,0-64c-13.7,0-26.95,8.93-31.5,21.22a8,8,0,0,0,15,5.56C105.74,60.73,113,56,120,56a16,16,0,0,1,0,32H24a8,8,0,0,0,0,16Zm88-32c-13.7,0-26.95,8.93-31.5,21.22a8,8,0,0,0,15,5.56C193.74,92.73,201,88,208,88a16,16,0,0,1,0,32H32a8,8,0,0,0,0,16H208a32,32,0,0,0,0-64Z"/></svg>'],
    ['fire', 'Campfire', '<svg viewBox="0 0 256 256" fill="#f2a85b" aria-hidden="true"><path d="M180,108a52,52,0,0,1-52,52,24,24,0,0,0,24-24c0-24-24-40-24-40s-24,16-24,40a24,24,0,0,0,24,24,52,52,0,0,1-52-52c0-44,52-76,52-76S180,64,180,108Z" opacity="0.2"/><path d="M128,168a60.07,60.07,0,0,0,60-60c0-47.92-53.53-81.41-55.81-82.81a8,8,0,0,0-8.38,0A156,156,0,0,0,96.24,48C77.77,67.13,68,87.9,68,108A60.07,60.07,0,0,0,128,168Zm-16-32c0-13.57,10-24.46,16-29.79,6,5.33,16,16.22,16,29.79a16,16,0,0,1-32,0Zm16-94.34C139.74,50,172,76,172,108a43.83,43.83,0,0,1-12.09,30.24c.05-.74.09-1.49.09-2.24,0-28-26.44-45.91-27.56-46.66a8,8,0,0,0-8.88,0C122.44,90.09,96,108,96,136c0,.75,0,1.5.09,2.24A43.83,43.83,0,0,1,84,108C84,76,116.27,50,128,41.66Zm95.62,184.76a8,8,0,0,1-10.05,5.2L128,204.39,42.43,231.62a8,8,0,1,1-4.85-15.25l64-20.37-64-20.38a8,8,0,1,1,4.85-15.24L128,187.6l85.57-27.22a8,8,0,1,1,4.85,15.24l-64,20.38,64,20.37A8,8,0,0,1,223.62,226.42Z"/></svg>'],
    ['stream', 'Stream', '<svg viewBox="0 0 256 256" fill="#5aa9f5" aria-hidden="true"><path d="M208,144a80,80,0,0,1-160,0c0-72,80-128,80-128S208,72,208,144Z" opacity="0.2"/><path d="M174,47.75a254.19,254.19,0,0,0-41.45-38.3,8,8,0,0,0-9.18,0A254.19,254.19,0,0,0,82,47.75C54.51,79.32,40,112.6,40,144a88,88,0,0,0,176,0C216,112.6,201.49,79.32,174,47.75ZM128,216a72.08,72.08,0,0,1-72-72c0-57.23,55.47-105,72-118,16.53,13,72,60.75,72,118A72.08,72.08,0,0,1,128,216Zm55.89-62.66a57.6,57.6,0,0,1-46.56,46.55A8.75,8.75,0,0,1,136,200a8,8,0,0,1-1.32-15.89c16.57-2.79,30.63-16.85,33.44-33.45a8,8,0,0,1,15.78,2.68Z"/></svg>'],
    ['fan', 'Fan', '<svg viewBox="0 0 256 256" fill="#7fd1c3" aria-hidden="true"><path d="M136.5,150.45A52,52,0,1,1,33,155.13l71.91-20.54h0A24,24,0,0,0,128,152a23.75,23.75,0,0,0,8.5-1.56Zm-32.19-26.31h0a24,24,0,0,1,29.52-19.42h0L152,32.17a52,52,0,1,0-47.69,92ZM201,105.5a52,52,0,0,0-57.84,3.91h0a24,24,0,0,1,2.06,35.26h0l53.74,52a52,52,0,0,0,2-91.2Z" opacity="0.2"/><path d="M233,135a60,60,0,0,0-89.62-35.45l16.39-65.44a8,8,0,0,0-3.45-8.68A60,60,0,1,0,95.69,128.91L30.82,147.44a8,8,0,0,0-5.8,7.32,60,60,0,0,0,44.42,60.66,60.52,60.52,0,0,0,15.62,2.07,60.07,60.07,0,0,0,59.88-62l48.48,46.92a8,8,0,0,0,9.25,1.35A60,60,0,0,0,233,135Zm-121-7a16,16,0,1,1,16,16A16,16,0,0,1,112,128ZM80,76a44,44,0,0,1,62.75-39.82L127.77,96A32,32,0,0,0,99.85,112.8,43.85,43.85,0,0,1,80,76Zm27,119.57a44,44,0,0,1-65.86-34.43l59.31-16.94A32,32,0,0,0,128,160l.91,0A43.82,43.82,0,0,1,107,195.57Zm106.17-23a43.92,43.92,0,0,1-13,14.14l-44.32-42.89a31.91,31.91,0,0,0-.59-32.57,44,44,0,0,1,57.91,61.32Z"/></svg>'],
    ['white', 'White noise', '<svg viewBox="0 0 256 256" fill="#eef0fb" aria-hidden="true"><path d="M208,96v64H48V96Z" opacity="0.2"/><path d="M56,96v64a8,8,0,0,1-16,0V96a8,8,0,0,1,16,0ZM88,24a8,8,0,0,0-8,8V224a8,8,0,0,0,16,0V32A8,8,0,0,0,88,24Zm40,32a8,8,0,0,0-8,8V192a8,8,0,0,0,16,0V64A8,8,0,0,0,128,56Zm40,32a8,8,0,0,0-8,8v64a8,8,0,0,0,16,0V96A8,8,0,0,0,168,88Zm40-16a8,8,0,0,0-8,8v96a8,8,0,0,0,16,0V80A8,8,0,0,0,208,72Z"/></svg>'],
    ['pink', 'Soft noise', '<svg viewBox="0 0 256 256" fill="#e58fb0" aria-hidden="true"><path d="M232,128c-52,110.85-78,55.43-104,0ZM24,128H128C102,72.57,76,17.15,24,128Z" opacity="0.2"/><path d="M239.24,131.4c-22,46.8-41.4,68.6-61.2,68.6-25.1,0-40.73-33.32-57.28-68.6C107.7,103.56,92.9,72,78,72c-16.4,0-36.31,37.21-46.72,59.4a8,8,0,0,1-14.48-6.8C38.71,77.8,58.16,56,78,56c25.1,0,40.73,33.32,57.28,68.6C148.3,152.44,163.1,184,178,184c16.4,0,36.31-37.21,46.72-59.4a8,8,0,0,1,14.48,6.8Z"/></svg>'],
    ['brown', 'Deep hum', '<svg viewBox="0 0 256 256" fill="#c98a5a" aria-hidden="true"><path d="M192,32H64a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H192a8,8,0,0,0,8-8V40A8,8,0,0,0,192,32ZM128,184a32,32,0,1,1,32-32A32,32,0,0,1,128,184Z" opacity="0.2"/><path d="M192,24H64A16,16,0,0,0,48,40V216a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V40A16,16,0,0,0,192,24Zm0,192H64V40H192ZM116,76a12,12,0,1,1,12,12A12,12,0,0,1,116,76Zm12,116a40,40,0,1,0-40-40A40,40,0,0,0,128,192Zm0-64a24,24,0,1,1-24,24A24,24,0,0,1,128,128Z"/></svg>']
  ];
  var SNDOF = {}; SND.forEach(function (x) { SNDOF[x[0]] = x; });
  var SN = { ctx: null, bus: null, play: {}, end: 0, tick: 0, saveT: 0, out: 0 };
  /* A phone that locks itself stops the sound, and the voice that reads (23 December 2026). So the screen stays on while either is going, also as
     a sound fades out, and not a moment longer. Our page lets go too when the app is left (src/pieces/AppFrame.tsx). Nobody can stop the
     side button, or be sure of a browser, so the page says what a lock does: in the App Store version, where it is always an iPhone, by name. */
  function stayOn() { UI.awake(Object.keys(SN.play).length > 0 || SN.out > Date.now() || !!(GP && GP.run)); }
  var IPHONE = !!root.getAttribute('data-store');
  $('#snd-lock').textContent = IPHONE ? 'A sound keeps the screen on while it plays. It stops if you lock your iPhone.' : 'Keep this page open: a sound stops if your phone locks.';
  var volOf = function (id) { var v = S.snd.vol[id]; return typeof v === 'number' ? Math.max(0, Math.min(1, v)) : .7; };
  function noiseBuf(ctx, kind) {
    var n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, i;
    for (i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w * .5;
      else if (kind === 'brown' || kind === 'crackle') { last = (last + .02 * w) / 1.02; d[i] = last * (kind === 'crackle' ? 1.4 : 3.2); }
      else { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .1; b6 = w * .115926; }
    }
    if (kind === 'crackle') { // a fire's crackles and the odd pop, over its low rumble
      for (var c = 0; c < 52; c++) {
        var at = Math.floor(Math.random() * (n - 2000)), len = Math.floor(ctx.sampleRate * (c % 9 ? .002 + Math.random() * .006 : .018)), amp = c % 9 ? .2 + Math.random() * .6 : .9;
        for (var j = 0; j < len; j++) d[at + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (len / 4));
      }
    }
    return b;
  }
  function audio() {
    if (SN.ctx) { try { SN.ctx.resume(); } catch (e) { /* fine */ } return SN.ctx; }
    var A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    var ctx = new A(), comp = ctx.createDynamicsCompressor(), bus = ctx.createGain();
    bus.connect(comp); comp.connect(ctx.destination); SN.ctx = ctx; SN.bus = bus; return ctx;
  }
  function buildSound(ctx, id) {
    var nodes = [], src = ctx.createBufferSource();
    src.buffer = noiseBuf(ctx, id === 'white' ? 'white' : id === 'fire' ? 'crackle' : (id === 'brown' || id === 'sea' || id === 'fan') ? 'brown' : 'pink'); src.loop = true; nodes.push(src);
    var chain = src, amp = ctx.createGain();
    var f = function (type, freq, q) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = freq; if (q) x.Q.value = q; chain.connect(x); chain = x; return x; };
    var lfo = function (rate, depth, param) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); nodes.push(o); };
    amp.gain.value = 1;
    if (id === 'rain') { f('highpass', 900); f('lowpass', 7000); amp.gain.value = .9; }
    else if (id === 'sea') { var lp = f('lowpass', 600); amp.gain.value = .55; lfo(.09, .45, amp.gain); lfo(.09, 380, lp.frequency); }
    else if (id === 'wind') { var bp = f('bandpass', 420, .7); amp.gain.value = 1.4; lfo(.07, 260, bp.frequency); lfo(.11, .5, amp.gain); }
    else if (id === 'stream') { f('highpass', 400); var b2 = f('bandpass', 1900, .6); amp.gain.value = 1.3; lfo(2.3, .18, amp.gain); lfo(.37, 500, b2.frequency); }
    else if (id === 'fire') { f('highpass', 110); f('lowpass', 5200); amp.gain.value = 1; }
    else if (id === 'fan') { f('lowpass', 420); amp.gain.value = 1.1; }
    else if (id === 'white') amp.gain.value = .35;
    else if (id === 'pink') amp.gain.value = .6;
    chain.connect(amp); src.start();
    var vol = ctx.createGain(); vol.gain.value = 0; amp.connect(vol);
    return { vol: vol, nodes: nodes };
  }
  function addSound(id) {
    if (SN.play[id]) return;
    if (Object.keys(SN.play).length >= 4) { UI.toast('Up to four at once. Take one out first.'); return; }
    var ctx = audio(); if (!ctx) { UI.toast('Sound can\\'t play on this phone'); return; }
    if (!Object.keys(SN.play).length) SN.end = Date.now() + S.snd.mins * 6e4;
    var s = buildSound(ctx, id); s.vol.connect(SN.bus); s.vol.gain.setTargetAtTime(volOf(id), ctx.currentTime, 1.1); SN.play[id] = s;
    clearInterval(SN.tick); SN.tick = setInterval(soundTick, 1000);
    stayOn(); renderSounds();
  }
  function endSound(s, fade) {
    try { s.vol.gain.cancelScheduledValues(SN.ctx.currentTime); s.vol.gain.setTargetAtTime(0, SN.ctx.currentTime, fade || .08); } catch (e) { /* fine */ }
    setTimeout(function () { s.nodes.forEach(function (x) { try { x.stop(); } catch (e) { /* fine */ } }); try { s.vol.disconnect(); } catch (e) { /* fine */ } }, fade ? fade * 4000 : 500);
  }
  function dropSound(id) {
    var s = SN.play[id]; if (!s) return; delete SN.play[id]; endSound(s, .3);
    if (!Object.keys(SN.play).length) { clearInterval(SN.tick); SN.end = 0; }
    stayOn(); renderSounds();
  }
  function stopAllSounds(fade) {
    Object.keys(SN.play).forEach(function (id) { endSound(SN.play[id], fade ? 6 : .15); });
    SN.play = {}; clearInterval(SN.tick); SN.end = 0;
    if (fade) { SN.out = Date.now() + 24e3; setTimeout(stayOn, 24100); } // as long as endSound takes over it
    stayOn(); renderSounds();
  }
  function soundTick() { if (SN.end && Date.now() >= SN.end) stopAllSounds(true); else paintSoundState(); }
  function paintSoundState() {
    var el = $('#snd-state'); if (!el) return;
    if (!Object.keys(SN.play).length) { el.textContent = ''; return; }
    var m = Math.ceil(Math.max(0, SN.end - Date.now()) / 6e4);
    el.textContent = 'Fades out in ' + (m >= 60 ? Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm' : m + ' min');
  }
  function renderSounds() {
    var el = $('#snds'); if (!el) return;
    el.innerHTML = SND.map(function (x) { var on = !!SN.play[x[0]]; return '<button type="button" class="sl-snd' + (on ? ' on' : '') + '" data-snd="' + x[0] + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Stop ' : 'Play ') + x[1].toLowerCase() + '">' + x[2] + '<span>' + x[1] + '</span></button>'; }).join('');
    $$('#snds [data-snd]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-snd'); if (SN.play[id]) dropSound(id); else addSound(id); }; });
    var ids = Object.keys(SN.play);
    $('#mix').innerHTML = ids.length ? '<div class="sl-card sl-mix">' + ids.map(function (id) { var x = SNDOF[id]; return '<div class="sl-mrow"><span class="ic">' + x[2] + '</span><b>' + x[1] + '</b><input type="range" min="0" max="100" step="1" value="' + Math.round(volOf(id) * 100) + '" data-vol="' + id + '" aria-label="' + x[1] + ' volume"><button type="button" class="ui-iconbtn bare" data-rm="' + id + '" aria-label="Take out ' + x[1].toLowerCase() + '">' + icon('close') + '</button></div>'; }).join('') +
      '<button type="button" class="ui-btn gray block" id="snd-stop" style="margin-top:8px">Stop ' + (ids.length > 1 ? 'all' : 'it') + '</button></div>' : '';
    $$('#mix [data-vol]').forEach(function (r) { r.oninput = function () { var id = r.getAttribute('data-vol'), v = +r.value / 100; S.snd.vol[id] = v; var s = SN.play[id]; if (s && SN.ctx) s.vol.gain.setTargetAtTime(v, SN.ctx.currentTime, .05); clearTimeout(SN.saveT); SN.saveT = setTimeout(save, 400); }; });
    $$('#mix [data-rm]').forEach(function (b) { b.onclick = function () { dropSound(b.getAttribute('data-rm')); }; });
    if ($('#snd-stop')) $('#snd-stop').onclick = function () { stopAllSounds(false); };
    $$('#snd-for [data-m]').forEach(function (b) { var on = +b.getAttribute('data-m') === S.snd.mins; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    paintSoundState();
  }
  $$('#snd-for [data-m]').forEach(function (b) { b.onclick = function () { S.snd.mins = +b.getAttribute('data-m'); save(); if (Object.keys(SN.play).length) SN.end = Date.now() + S.snd.mins * 6e4; renderSounds(); }; });

  /* ---------- drift off: sessions read aloud by the phone's own voice ---------- */
  var GUIDES = [
    { id: 'scan', name: 'Body scan', sub: 'Let each part of you grow heavy', lines: [
      ['Get comfortable, on your back or on your side.', 6], ['Let your eyes close when they\\'re ready.', 8], ['Take a slow breath in through your nose, and let it go.', 10],
      ['There\\'s nothing you need to do now. Tonight, the only job is to rest.', 12], ['Bring your attention to your feet. Notice how they feel, warm or cool, heavy or light.', 15],
      ['Let your feet go soft, as if they\\'re sinking into the bed.', 15], ['Now your lower legs and your knees. Let them grow heavy.', 15], ['Your thighs and your hips. Let the bed take all of their weight.', 16],
      ['Notice your belly rising and falling with each breath. You don\\'t need to change it.', 18], ['Your lower back. Let it settle a little deeper.', 15],
      ['Your chest and your upper back. With each breath out, a little more tension leaves.', 18], ['Your hands. Let your fingers uncurl and rest.', 15],
      ['Your arms, from your wrists up to your shoulders. Heavy, and warm.', 16], ['Let your shoulders drop away from your ears.', 15], ['Your neck. Let your head be held completely by the pillow.', 15],
      ['Your jaw. Let your teeth part a little, and your tongue rest.', 15], ['Your cheeks, and the small muscles around your eyes. Let them smooth out.', 16], ['Your forehead. Let it widen and soften.', 15],
      ['Now feel your whole body at once, resting, heavy and still.', 18], ['If a thought arrives, that\\'s fine. Notice it, and let it drift past like a cloud.', 20],
      ['Breathe in slowly. And breathe out, slower still.', 18], ['Your body knows how to sleep. You can let it.', 22], ['Stay here as long as you like.', 25], ['Goodnight.', 4]] },
    { id: 'letgo', name: 'Let the day go', sub: 'Put today down for the night', lines: [
      ['Settle into bed and let your body be still.', 8], ['Take three slow breaths. In through your nose, and a long, slow breath out.', 16],
      ['Think back over today, without judging any of it. Just notice what happened.', 15], ['Was there one small thing that went well? Hold it for a moment.', 18],
      ['Now think of anything still on your mind. Something to do, something to fix.', 15], ['Picture writing it on a piece of paper, folding it, and putting it in a drawer for tomorrow.', 18],
      ['It will still be there in the morning. You don\\'t need to carry it tonight.', 16], ['If another thought comes, put it in the drawer too.', 18],
      ['Bring your attention back to your breathing. In, and out.', 18], ['Feel the weight of the covers, and the pillow under your head.', 18],
      ['With each breath out, let your body sink a little further into the bed.', 20], ['Today is done. Tomorrow will look after itself.', 20], ['Rest now.', 6]] },
    { id: 'count', name: 'Counting down', sub: 'Slow breaths from ten to one', lines: [
      ['Lie still and let your breathing slow down by itself.', 8], ['We\\'ll count down from ten to one, one number for each long breath out.', 8],
      ['Ten. A slow breath in, and a long breath out.', 14], ['Nine. Let your shoulders soften.', 14], ['Eight. Let your hands rest.', 14], ['Seven. Your legs are heavy.', 15],
      ['Six. Your breathing is slow and easy.', 15], ['Five. Let your face relax.', 16], ['Four. Sinking a little deeper.', 16], ['Three. Heavy and warm.', 17],
      ['Two. Nothing to do.', 18], ['One. Just rest.', 20], ['If you\\'re still awake, start again from ten, slower this time.', 20]] }
  ];
  var lineSecs = function (l) { return Math.max(2.5, l[0].split(/\\s+/).length * .46) + l[1]; };
  GUIDES.forEach(function (g) { g.secs = g.lines.reduce(function (s, l) { return s + lineSecs(l); }, 0); });
  function guideArt(id, big) {
    var W = big ? 110 : 64, ox = big ? 23 : 0, gid = 'gsk' + id + (big ? 'b' : ''), st = '', f = function (v) { return (Math.round(v * 10) / 10).toString(); }, r = id.length * 7 + 3, rnd = function () { r = (r * 16807) % 2147483647; return (r - 1) / 2147483646; };
    for (var i = 0; i < (big ? 22 : 6); i++) { var x = rnd() * W, y = 3 + rnd() * 28; st += '<circle' + (big && i % 3 === 0 ? ' class="ui-twinkle" style="animation-delay:-' + (i * .4).toFixed(1) + 's"' : '') + ' cx="' + f(x) + '" cy="' + f(y) + '" r="' + (i % 4 ? .45 : .7) + '" fill="#fff" opacity="' + (.35 + (i % 5) * .1).toFixed(2) + '"/>'; }
    var sky = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2045"/><stop offset="1" stop-color="#3b3d7e"/></linearGradient></defs><rect width="' + W + '" height="64" fill="url(#' + gid + ')"/>', art = '';
    if (id === 'letgo') {
      art = '<circle cx="' + (ox + 40) + '" cy="18" r="7" fill="#f6d9a6"/><path d="M0 38C' + f(W * .16) + ' 33 ' + f(W * .31) + ' 32 ' + f(W * .47) + ' 35S' + f(W * .81) + ' 38 ' + W + ' 34V42H0z" fill="#1f2650"/><rect y="38" width="' + W + '" height="26" fill="#172045"/>' +
        [[34, 44, 12], [36, 49, 8], [38, 54, 4]].map(function (r) { return '<path d="M' + (ox + r[0]) + ' ' + r[1] + 'h' + r[2] + '" stroke="#f6d9a6" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>'; }).join('');
    } else if (id === 'count') {
      art = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var t = i / 9; return '<circle cx="' + f(ox + 8 + t * 48) + '" cy="' + f(14 + Math.pow(t, 1.4) * 38) + '" r="' + f(3.2 - t * 2) + '" fill="' + (i < 5 ? '#f2a85b' : '#a69af8') + '" opacity="' + (1 - t * .45).toFixed(2) + '"/>'; }).join('');
    } else {
      art = '<path d="M' + (ox + 47) + ' 10a11 11 0 1 0 8 18 12 12 0 0 1-8-18z" fill="#f2a85b"/><path d="M0 46C' + f(W * .19) + ' 38 ' + f(W * .38) + ' 37 ' + f(W * .56) + ' 42S' + f(W * .88) + ' 46 ' + W + ' 40V64H0z" fill="#3a3f7a"/><path d="M0 54C' + f(W * .22) + ' 48 ' + f(W * .44) + ' 48 ' + f(W * .66) + ' 52S' + f(W * .9) + ' 54 ' + W + ' 52V64H0z" fill="#161d38"/>';
    }
    return '<svg viewBox="0 0 ' + W + ' 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + sky + st + art + '</svg>';
  }
  /*lines>*/
  $('#s-coach').hidden = !canTalk();
  /*<lines*/
  function renderGuides() {
    $('#guides').innerHTML = GUIDES.map(function (g) { return '<button type="button" class="sl-guide" data-guide="' + g.id + '"><span class="art">' + guideArt(g.id) + '</span><span><b>' + esc(g.name) + '</b><small>' + esc(g.sub) + ', ' + Math.round(g.secs / 60) + ' min</small></span><span class="go">' + icon('play') + '</span></button>'; }).join('');
    $$('#guides [data-guide]').forEach(function (b) { b.onclick = function () { openGuide(b.getAttribute('data-guide')); }; });
  }
  var GP = null;
  var canSpeak = function () { return !!(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function'); };
  var tmm = function (s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function openGuide(id) {
    var g = GUIDES.filter(function (x) { return x.id === id; })[0]; if (!g) return;
    stopGuide(); GP = { g: g, i: 0, run: false, timer: 0, done: false };
    $('#gd-t').textContent = g.name;
    $('#gd-body').innerHTML = '<div class="sl-pscene">' + guideArt(g.id, true) + '</div><p class="sl-pline" id="gd-line">' + esc(g.sub) + '</p><div class="sl-pbar"><i id="gd-bar"></i></div><div class="sl-ptime"><span id="gd-at">0:00</span><span id="gd-left">' + tmm(g.secs) + ' left</span></div>' +
      '<div class="sl-pctl"><button class="ui-btn" type="button" id="gd-play">' + icon('play', 'sm') + ' Start</button></div>' +
      '<p class="sl-pnote">' + (canSpeak() ? 'Read by your phone\\'s own voice. Turn the screen down if it is too bright.' : 'This phone can\\'t read aloud here, so the words show one at a time. Read along slowly.') + (IPHONE ? ' It stops if you lock your iPhone.' : ' Keep this page open: it stops if your phone locks.') + '</p>';
    $('#gd-play').onclick = toggleGuide;
    UI.sheet('sh-guide', { onClose: stopGuide });
  }
  function paintGuide() {
    if (!GP) return;
    var g = GP.g, done = g.lines.slice(0, GP.i).reduce(function (s, l) { return s + lineSecs(l); }, 0);
    $('#gd-bar').style.width = (GP.i / g.lines.length * 100).toFixed(1) + '%';
    $('#gd-at').textContent = tmm(done); $('#gd-left').textContent = tmm(g.secs - done) + ' left';
    stayOn();
    $('#gd-play').innerHTML = GP.done ? icon('repeat', 'sm') + ' Start again' : GP.run ? icon('pause', 'sm') + ' Pause' : GP.i ? icon('play', 'sm') + ' Carry on' : icon('play', 'sm') + ' Start';
  }
  function say(text, done) {
    var fin = function () { if (fin.d) return; fin.d = 1; done(); };
    if (!canSpeak()) { GP.timer = setTimeout(fin, Math.max(2500, text.split(/\\s+/).length * 460)); return; }
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .82; u.pitch = .92; u.onend = fin; u.onerror = fin; speechSynthesis.speak(u); } catch (e) { fin(); return; }
    GP.timer = setTimeout(fin, text.split(/\\s+/).length * 900 + 4000); // in case the phone never says it's finished
  }
  function stepGuide() {
    if (!GP || !GP.run) return;
    var g = GP.g, el = $('#gd-line');
    if (GP.i >= g.lines.length) { GP.run = false; GP.done = true; el.textContent = 'Sleep well.'; paintGuide(); return; }
    var L = g.lines[GP.i], me = GP;
    el.classList.add('fade'); setTimeout(function () { if (GP !== me) return; el.textContent = L[0]; el.classList.remove('fade'); }, 250);
    say(L[0], function () { if (GP !== me || !GP.run) return; clearTimeout(GP.timer); GP.timer = setTimeout(function () { if (GP !== me || !GP.run) return; GP.i++; paintGuide(); stepGuide(); }, L[1] * 1000); });
  }
  function toggleGuide() {
    if (!GP) return;
    if (GP.done) { GP.done = false; GP.i = 0; }
    GP.run = !GP.run;
    if (!GP.run) { clearTimeout(GP.timer); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* fine */ } }
    else stepGuide();
    paintGuide();
  }
  function stopGuide() { if (GP) { GP.run = false; clearTimeout(GP.timer); } GP = null; stayOn(); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* fine */ } }

  function renderBreath() {
    renderSounds();
    $('#br-opts').innerHTML = Object.keys(PATTERNS).map(function (k) { return '<button type="button" class="ui-chip' + (BR.p === k ? ' on' : '') + '" data-pat="' + k + '">' + PATTERNS[k][0] + '</button>'; }).join('') + [4, 8].map(function (r) { return '<button type="button" class="ui-chip' + (BR.rounds === r ? ' on' : '') + '" data-rounds="' + r + '">' + r + ' rounds</button>'; }).join('');
    $$('#br-opts [data-pat]').forEach(function (b) { b.onclick = function () { if (BR.run) stopBreath(); BR.p = b.getAttribute('data-pat'); renderBreath(); }; });
    $$('#br-opts [data-rounds]').forEach(function (b) { b.onclick = function () { if (BR.run) stopBreath(); BR.rounds = +b.getAttribute('data-rounds'); renderBreath(); }; });
    var steps = PATTERNS[BR.p][1], per = steps.reduce(function (s, x) { return s + x[1]; }, 0);
    if (!BR.run) { $('#br-say').textContent = 'Ready'; $('#br-left').textContent = Math.round(per * BR.rounds / 6) / 10 + ' minutes'; }
  }
  function stopBreath() { BR.run = false; clearTimeout(BR.timer); var o = $('#br-orb'); o.style.transitionDuration = '1.2s'; o.style.transform = ''; $('#br-go').textContent = 'Start'; renderBreath(); }
  $('#br-go').onclick = function () {
    if (BR.run) { stopBreath(); return; }
    BR.run = true; $('#br-go').textContent = 'Stop';
    var steps = PATTERNS[BR.p][1], round = 0, i = 0, o = $('#br-orb'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var next = function () {
      if (!BR.run) return;
      if (i >= steps.length) { i = 0; round++; }
      if (round >= BR.rounds) { stopBreath(); $('#br-say').textContent = 'Well done'; $('#br-left').textContent = 'Now, lights off'; return; }
      var st = steps[i]; i++;
      $('#br-say').textContent = st[0]; $('#br-left').textContent = 'Round ' + (round + 1) + ' of ' + BR.rounds;
      o.style.transitionDuration = (reduce ? 0.3 : st[1]) + 's';
      if (/in/.test(st[0])) o.style.transform = 'scale(1)'; else if (/out/.test(st[0])) o.style.transform = 'scale(.62)';
      BR.timer = setTimeout(next, st[1] * 1000);
    };
    next();
  };
  function renderRoutine() {
    // each time is the NHS's: none of these in the 6, 4 and 1 hours before bed (Sources). Bedtime is the goal back from waking up.
    var now = Date.now(), T = tonight(), bed = T.bed;
    var steps = [['cup', 'Last tea, coffee or alcohol', 'None in the 6 hours before bed', bed - 6 * H], ['dumbbell', 'Exercise over', 'None in the 4 hours before bed', bed - 4 * H], ['phone', 'Screens away', 'Relax for the last hour', bed - H], ['leaf', 'Wind down', 'Breathe, read, something slow', bed - 30 * M], ['moon', 'Bedtime', 'For your ' + S.set.goal + ' hours', bed], ['sun', 'Wake up', 'The same time every day if you can', T.wake]];
    $('#rt-for').textContent = 'Up at ' + S.set.wake;
    $('#routine').innerHTML = steps.map(function (s) { return '<div class="sl-step' + (s[3] < now ? ' past' : '') + '"><span class="ic">' + icon(s[0]) + '</span><span><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></span><span class="t">' + clock(s[3]) + '</span></div>'; }).join('');
  }


  /* ---------- good to know: the NHS's advice and The Sleep Charity's, in our own shorter words (each checked against its page on
     22 December 2026, and named in Sources) ---------- */
  var TIPS = [
    ['sun', 'Keep the same times', 'Weekends too', ['Get up at the same time every day, and go to bed at around the same time each night.', 'After a bad night, keep to your usual hours rather than sleeping in.']],
    ['cup', 'Tea, coffee and alcohol', 'None in the 6 hours before bed', ['Drinks with caffeine can keep you awake. That is tea and coffee, and cola and energy drinks too.', 'The NHS says not to have tea, coffee or alcohol, or smoke, in the 6 hours before you go to bed. A big meal late at night doesn\\'t help either.']],
    ['phone', 'Screens away early', 'For the last hour', ['Try not to use a phone, a tablet or a computer for an hour before bed. The light can make it harder to fall asleep.', 'Do something that relaxes you instead, like a bath or a book.']],
    ['dumbbell', 'Exercise in the day', 'Not in the last 4 hours', ['Being active in the day can help you sleep.', 'The NHS says to leave at least 4 hours between exercise and bed.']],
    ['clock', 'Naps', 'If you sleep badly at night', ['If you have trouble sleeping at night, the NHS says not to nap in the day.', 'If you do nap, log it here, and you can see how the night after it went.']],
    ['moon', 'Can\\'t sleep? Get up', 'After about 20 minutes', ['If you\\'re still awake after around 20 minutes, get up and sit somewhere comfortable. Read, or listen to something quiet, until you feel sleepy.']],
    ['bed', 'Cool, dark and quiet', 'Set the room up for sleep', ['Curtains or blinds, an eye mask and ear plugs can all help.', 'The Sleep Charity says the best bedroom temperature is around 16 to 18°C.']]
  ];
  function renderTips() {
    $('#tips').innerHTML = TIPS.map(function (t, i) { return '<button type="button" class="sl-tiprow" data-tip="' + i + '"><span class="ic">' + icon(t[0]) + '</span><span><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></span>' + icon('forward') + '</button>'; }).join('');
    $$('#tips [data-tip]').forEach(function (b) { b.onclick = function () { var t = TIPS[+b.getAttribute('data-tip')]; $('#tp-t').textContent = t[1]; $('#tp-body').innerHTML = t[3].map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<p class="src">General advice from the NHS and The Sleep Charity, not medical advice. See a GP if changing your habits hasn\\'t worked, or if you\\'ve had trouble sleeping for months.</p><button class="sl-srcb" type="button" data-srcs>Sources</button>'; $('#tp-body [data-srcs]').onclick = function () { UI.close('sh-tip'); setTimeout(openSources, 240); }; UI.sheet('sh-tip'); }; });
  }

  /* ---------- Settings ---------- */
  function renderSet() {
    $('#s-goal').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sleep goal</span></span><span class="ui-stepper"><button type="button" id="g-dn" aria-label="Less">' + icon('minus') + '</button><span id="g-v">' + S.set.goal + 'h</span><button type="button" id="g-up" aria-label="More">' + icon('add') + '</button></span></div>' +
      '<label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Usual wake-up</span><span class="ui-row-sub">For tonight\\'s bedtime</span></span><input type="time" id="s-wake" value="' + esc(S.set.wake) + '" style="flex:none;width:auto;text-align:right;color:var(--accent);font-weight:600"></label>' +
      '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Count naps in your sleep</span></span><button class="ui-switch" type="button" role="switch" id="s-naps" aria-label="Count naps in your sleep" aria-checked="' + (S.set.naps ? 'true' : 'false') + '"></button></div>';
    $('#g-dn').onclick = function () { S.set.goal = Math.max(5, S.set.goal - 0.5); $('#g-v').textContent = S.set.goal + 'h'; save(); };
    $('#g-up').onclick = function () { S.set.goal = Math.min(11, S.set.goal + 0.5); $('#g-v').textContent = S.set.goal + 'h'; save(); };
    $('#s-wake').onchange = function () { if (/^\\d{2}:\\d{2}$/.test(this.value)) { S.set.wake = this.value; save(); renderTonight(); } };
    $('#s-naps').onclick = function () { S.set.naps = !S.set.naps; UI.sw(this, S.set.naps); save(); renderAll(); };
    $('#s-data').innerHTML = '<button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy your nights</span><span class="ui-row-sub">Ready for a spreadsheet</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the health facts here come from</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row danger" type="button" id="s-wipe"><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>';
    $('#s-src').onclick = openSources;
    $('#s-copy').onclick = function () {
      $('#tx-text').value = ['Night,Went to bed,Woke up,In bed (h),Asleep (h),Naps (min),Of goal,Felt,Notes'].concat(keys().slice().reverse().map(function (k) { var n = S.nights[k]; return [k, clock(n.bed), clock(n.wake), hrs(inBed(n)), hrs(asleep(n)), Math.round(napMs(k) / M), pct(k), n.feel ? FEELS[n.feel] : '', '"' + (n.notes || []).map(function (id) { return (NOTE[id] || { name: id }).name; }).join('; ') + '"'].join(','); })).join('\\n');
      UI.sheet('sh-text');
    };
    $('#s-wipe').onclick = function () { ask({ t: 'Delete everything?', p: 'Every night you\\'ve logged. You can undo it straight after.', ok: 'Delete everything', danger: true, onOk: function () { var keep = clone(S.nights); S.nights = {}; save(); V.k = null; renderAll(); UI.toast('Everything deleted', { undo: function () { S.nights = keep; save(); renderAll(); }, ms: 6000 }); } }); };
  }
  function ask(o) {
    $('#ak-t').textContent = o.t; $('#ak-p').textContent = o.p || '';
    var ok = $('#ak-ok'); ok.textContent = o.ok; ok.className = 'ui-btn block' + (o.danger ? ' danger' : ''); ok.style.height = '50px';
    ok.onclick = function () { UI.close('sh-ask'); if (o.onOk) setTimeout(o.onOk, 240); };
    $('#ak-no').onclick = function () { UI.close('sh-ask'); };
    UI.sheet('sh-ask');
  }
  $('#tx-copy').onclick = async function () { var t = $('#tx-text'), ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { try { t.focus(); t.select(); ok = document.execCommand('copy'); } catch (x) { ok = false; } } UI.toast(ok ? 'Copied. Paste it into a spreadsheet.' : 'Select the text and copy it'); };

  /* ---------- nights brought in (a spreadsheet) ---------- */
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0;
    var tm = function (v) { var m = String(v == null ? '' : v).match(/(\\d{1,2}):(\\d{2})\\s*([ap]\\.?m)?/i); if (!m) return null; var h = m[3] ? +m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0) : +m[1]; return h * 60 + (+m[2]); };
    lists.forEach(function (list) {
      (list.rows || []).slice(0, 5000).forEach(function (r) {
        var ks = Object.keys(r), pick = function (re) { var k = ks.filter(function (x) { return re.test(x); })[0]; return k == null ? null : r[k]; };
        var day = String(pick(/date|night|day/i) || '').match(/(\\d{4})-(\\d{1,2})-(\\d{1,2})/); if (!day) return;
        var bedM = tm(pick(/bed|start|sleep(?!.*(dur|hour|length))/i)), wakeM = tm(pick(/wake|end|up/i)); if (bedM == null || wakeM == null) return;
        var base = new Date(+day[1], +day[2] - 1, +day[3]).getTime(), wake = base + wakeM * M, bed = base + (bedM >= 14 * 60 ? bedM - 1440 : bedM) * M;
        if (wake - bed < 30 * M || wake - bed > 20 * H) return;
        var k = ymd(new Date(wake)); if (!S.nights[k]) { S.nights[k] = { bed: bed, wake: wake, lat: null, awake: null, feel: 0, notes: [], text: String(pick(/note|comment/i) || '').slice(0, 1000) }; n++; }
      });
    });
    if (n) { save(); setTimeout(function () { UI.toast(plural(n, 'night') + ' brought in'); }, 600); }
  }

  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is added up from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }

  /* ---------- example nights, only for a preview ---------- */
  function demo() {
    var seed = 9, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (var d = 40; d >= 0; d--) {
      if (rnd() < 0.1 && d > 0) continue;
      var k = addDays(today(), -d), base = parse(k).getTime(), wd = parse(k).getDay(), weekend = wd === 0 || wd === 6;
      var notes = []; if (rnd() < .2) notes.push('caffeine'); if (rnd() < .15) notes.push('alcohol'); if (rnd() < .35) notes.push('exercise'); if (rnd() < .3) notes.push('screens'); if (rnd() < .2) notes.push('read'); if (rnd() < .12) notes.push('stress');
      var has = function (id) { return notes.indexOf(id) >= 0; };
      var bedM = (weekend ? 23 * 60 + 30 : 23 * 60) + Math.round((rnd() - .5) * 40) + (has('caffeine') ? 35 : 0) + (has('screens') ? 30 : 0) + (has('stress') ? 15 : 0) - (has('exercise') ? 10 : 0);
      var wakeM = (weekend ? 8 * 60 + 10 : 6 * 60 + 50) + Math.round((rnd() - .5) * 20);
      var lat = has('caffeine') ? 30 : has('stress') ? 40 : has('screens') ? 25 : has('read') || has('exercise') ? 5 : [5, 15, 15][Math.floor(rnd() * 3)];
      var awake = (has('alcohol') ? 40 : 0) + (has('stress') ? 20 : 0) + [0, 0, 10][Math.floor(rnd() * 3)];
      var bed = base + (bedM - 1440) * M, wake = base + wakeM * M;
      if (wake > Date.now()) continue;
      var a = (wake - bed) / H - (lat + awake) / 60, feel = a >= 7.5 ? 4 + (rnd() < .4 ? 1 : 0) : a >= 6.5 ? 3 : 2;
      S.nights[k] = { bed: bed, wake: wake, lat: lat, awake: awake, feel: feel, notes: notes, text: '' };
    }
  }

  function demoNaps() {
    var seed = 31, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (var d = 20; d >= 1; d--) {
      if (rnd() > .2) continue;
      var k = addDays(today(), -d); if (!S.nights[k]) continue;
      S.naps[k] = [{ t: parse(k).getTime() + (13 * 60 + 30 + Math.round(rnd() * 70)) * M, mins: [15, 20, 20, 25, 45][Math.floor(rnd() * 5)] }];
    }
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!Object.keys(S.nights).length && root.getAttribute('data-demo') === '1') { demo(); demoNaps(); } save(); }
  function renderAll() { renderNight(); if (UI.top() === 'tr') renderTrends(); if (UI.top() === 'wd') renderRoutine(); }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#open-set').innerHTML = icon('settings'); $('#log-btn').innerHTML = icon('add');
  $('#n-prev').innerHTML = icon('back'); $('#n-next').innerHTML = icon('forward');
  $('#open-set').onclick = function () { renderSet(); UI.push('set'); };
  $('#log-btn').onclick = function () { openLog(S.nights[today()] ? today() : today()); };
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (BR.run && to !== 'wd') stopBreath();
      if (to !== 'wd' && GP && GP.run) toggleGuide();
      if (to === 'sl') renderNight(); else if (to === 'tr') renderTrends(); else { renderBreath(); renderRoutine(); }
      UI.show(to);
    };
  });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (BR.run) stopBreath(); return; } if (today() !== lastDay) { lastDay = today(); V.k = null; } renderAll(); });
  setInterval(function () { if (!document.hidden && UI.top() === 'sl') renderTonight(); }, 5 * 60e3);
  renderGuides(); renderTips(); renderSounds();
  renderNight(); UI.show('sl');
})();
<\/script>
<!--IDEAS: Show your average bedtime on weekdays and weekends | Add your own sleep note | Show your best night this month-->
</body>
</html>
`;export{e as default};