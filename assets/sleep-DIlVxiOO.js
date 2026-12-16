var e=`<!doctype html>
<!-- NAME: Sleep
IDEA: Your night in one score, the sleep you owe, and when your energy will peak today.
SHORT: Score your sleep each night
PALETTE: #0c1124, #f2a85b, #161d38, #eef0fb, #8b7cf6
MODEL: Sleep Cycle, Rise, ShutEye -->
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
"id": "energy",
"label": "Your energy today",
"say": "When you'll feel sharp and when you'll dip",
"icon": "bolt",
"hide": ".sl-h:has(#en-from), #energy"
},
{
"id": "debt",
"label": "Sleep debt",
"say": "How much sleep you owe from the last two weeks",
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

/* the score, on a night sky (our own drawing) */
.sl-hero { position: relative; overflow: hidden; margin: 10px var(--side) 0; padding: 22px 18px 18px; border-radius: 26px; background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--dusk) 30%, var(--surface)) 0%, var(--surface) 62%); text-align: center; }
.sl-hero svg.sky { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sl-ring { position: relative; width: 210px; height: 210px; margin: 0 auto; display: grid; place-items: center; }
.sl-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(135deg); }
.sl-ring .arc { transition: stroke-dashoffset 900ms cubic-bezier(.2, .8, .2, 1); }
.sl-ring div small { display: block; font: 600 12px/16px var(--ui-font); color: var(--ink2); letter-spacing: .02em; }
.sl-ring div b { display: block; font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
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

/* energy through the day (Rise's way), worked out from when you woke */
.sl-energy { margin: 0 var(--side); padding: 14px 12px 12px; }
.sl-energy .now { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin: 0 4px 8px; }
.sl-energy .now b { font: 700 18px/23px var(--ui-font); }
.sl-energy .now span { font: 500 14px/19px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.sl-energy svg { display: block; width: 100%; height: auto; overflow: visible; }
.sl-sched { margin-top: 10px; }
.sl-sched div { display: grid; grid-template-columns: 12px minmax(0, 1fr) auto; align-items: center; gap: 10px; min-height: 40px; padding: 0 4px; }
.sl-sched div + div { border-top: .5px solid var(--line); }
.sl-sched i { width: 10px; height: 10px; border-radius: 50%; }
.sl-sched b { font: 600 15px/20px var(--ui-font); }
.sl-sched small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.sl-sched span.m { min-width: 0; text-align: left; }
.sl-sched span.t { font: 600 14px/19px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sl-sched div.on b { color: var(--accent); }

/* sleep debt */
.sl-debt { margin: 0 var(--side); padding: 16px; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 16px; align-items: center; }
.sl-debt .big b { display: block; font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.sl-debt .big small { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.sl-debt p { margin: 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sl-debt p b { color: var(--ink); font-weight: 600; }
.sl-debtbar { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(14, minmax(0, 1fr)); gap: 3px; align-items: end; height: 44px; }
.sl-debtbar i { display: block; border-radius: 3px 3px 1px 1px; background: var(--fill2); min-height: 3px; }
.sl-debtbar i.owe { background: var(--warmth); }

/* logging a night */
.sl-sbody { padding: 4px var(--side) 0; }
.sl-times { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.sl-time { padding: 14px 14px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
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
.sl-eff em.up { color: var(--good); }
.sl-eff em.dn { color: var(--warmth); }
.sl-hist { display: grid; gap: 8px; padding: 0 var(--side); }
.sl-hrow { display: grid; grid-template-columns: 46px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; }
.sl-hrow .sc { width: 46px; height: 46px; position: relative; display: grid; place-items: center; font: 700 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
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
        <div class="sl-nav"><button class="ui-iconbtn bare" type="button" id="n-prev" aria-label="Night before"></button><b id="n-label"></b><button class="ui-iconbtn bare" type="button" id="n-next" aria-label="Night after"></button></div>
        <div id="night"></div>
        <div class="sl-h"><h2>Your energy today</h2><span id="en-from"></span></div>
        <div class="sl-card sl-energy" id="energy"></div>
        <div class="sl-h"><h2>Sleep debt</h2><span>Last 14 nights</span></div>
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
        <div class="sl-h"><h2>Time asleep</h2><span id="tr-goal"></span></div>
        <div class="sl-card sl-chart"><div id="tr-bars"></div></div>
        <div class="sl-h"><h2>When you slept</h2><span id="tr-reg"></span></div>
        <div class="sl-card sl-chart" id="tr-when"></div>
        <div class="sl-h"><h2>What changes your sleep</h2></div>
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
        <p class="sl-pnote" style="margin-top:0">Slow breathing tells your body it's time to rest. Follow the circle.</p>
        <div class="sl-breath" id="br"><span class="ringo"></span><span class="orb" id="br-orb"></span><div><b id="br-say">Ready</b><span id="br-left"></span></div></div>
        <div class="sl-bopts" id="br-opts"></div>
        <div style="display:flex;justify-content:center;margin-top:14px"><button class="ui-btn" type="button" id="br-go" style="height:48px;padding:0 30px">Start</button></div>
        <div class="sl-h"><h2>Tonight</h2><span id="rt-for"></span></div>
        <div class="sl-card sl-routine" id="routine"></div>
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
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your sleep</h3></div><div class="ui-list" id="s-goal"></div><p class="ui-section-foot ui-footnote">Most adults need 7 to 9 hours, and teenagers 8 to 10. Your debt and score are worked out against your own number.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your nights</h3></div><div class="ui-list" id="s-data"></div><p class="ui-section-foot ui-footnote">Everything stays on this phone. The energy times are a guide from when you woke, not a measurement.</p></div>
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

<div class="ui-sheet" id="sh-info" hidden role="dialog" aria-label="How your score works">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Your score</h2><button class="ui-navbtn" type="button" data-close="sh-info">Done</button></div>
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

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy your nights">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2>Your nights</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'sleep:v1', DAY = 864e5, H = 36e5, M = 6e4;
  var host = window.host || null;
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
  S.set = Object.assign({ goal: 8, wake: '07:00' }, S.set || {});
  var save = function () { UI.store.set(KEY, S); };
  var keys = function () { return Object.keys(S.nights).sort(); };
  var inBed = function (n) { return Math.max(0, n.wake - n.bed); };
  var asleep = function (n) { return Math.max(0, inBed(n) - ((n.lat || 0) + (n.awake || 0)) * M); };
  var goalMs = function () { return S.set.goal * H; };

  var NOTES = [['caffeine', 'Caffeine late', 'cup'], ['alcohol', 'Alcohol', 'glass'], ['exercise', 'Exercise', 'dumbbell'], ['meal', 'Late meal', 'fork'], ['screens', 'Screens in bed', 'phone'], ['stress', 'Stress', 'bolt'], ['nap', 'Nap', 'clock'], ['noise', 'Noise', 'speaker'], ['warm', 'Too warm', 'sun'], ['travel', 'Travel', 'luggage'], ['read', 'Read in bed', 'book'], ['calm', 'Wound down', 'leaf']];
  var NOTE = {}; NOTES.forEach(function (n) { NOTE[n[0]] = { name: n[1], ic: n[2] }; });
  var FEELS = { 1: 'Exhausted', 2: 'Tired', 3: 'OK', 4: 'Rested', 5: 'Refreshed' };

  /* ---------- the score: how long against your goal, how regular, how rested, how much of the night was sleep ---------- */
  function usualBed(beforeKey) {
    var ks = keys().filter(function (k) { return k < beforeKey; }).slice(-7);
    if (ks.length < 3) return null;
    var m = ks.map(function (k) { var b = new Date(S.nights[k].bed); var v = b.getHours() * 60 + b.getMinutes(); return v < 720 ? v + 1440 : v; }).sort(function (a, b) { return a - b; });
    return m[Math.floor(m.length / 2)];
  }
  function score(k) {
    var n = S.nights[k]; if (!n) return null;
    var parts = [], a = asleep(n), ib = inBed(n);
    var dur = Math.round(Math.min(1, a / goalMs()) * 50); parts.push(['Time asleep', dur, 50, hm(a) + ' of your ' + S.set.goal + ' hours']);
    var ub = usualBed(k), b = new Date(n.bed), bm = b.getHours() * 60 + b.getMinutes(); if (bm < 720) bm += 1440;
    var diff = ub == null ? null : Math.abs(bm - ub), reg = diff == null ? 15 : diff <= 30 ? 20 : diff <= 60 ? 14 : diff <= 90 ? 8 : 3;
    parts.push(['Regular bedtime', reg, 20, diff == null ? 'A few more nights and this compares with your usual' : diff <= 30 ? 'Within half an hour of your usual' : Math.round(diff / 6) / 10 + ' hours from your usual']);
    var rest = n.feel ? Math.round((n.feel - 1) / 4 * 20) : 12; parts.push(['How rested you felt', rest, 20, n.feel ? FEELS[n.feel] : 'Not said']);
    var eff = ib ? a / ib : 0, ef = eff >= .9 ? 10 : eff >= .85 ? 8 : eff >= .8 ? 5 : 2; parts.push(['Asleep while in bed', ef, 10, Math.round(eff * 100) + '% of the time']);
    var total = parts.reduce(function (s, p) { return s + p[1]; }, 0);
    return { total: total, parts: parts, label: total >= 85 ? 'Very good' : total >= 70 ? 'Good' : total >= 55 ? 'Fair' : 'Poor' };
  }
  // sleep debt (Rise's way): what you're short of your goal over the last 14 nights, the recent ones counting more
  function debtAt(k) {
    var d = 0, bars = [];
    for (var i = 13; i >= 0; i--) {
      var kk = addDays(k, -i), n = S.nights[kk];
      if (!n) { bars.push(null); continue; }
      var short = Math.max(0, goalMs() - asleep(n)), w = 1 - i * 0.05;
      d += short * w; bars.push(asleep(n));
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
  var MOON = '<svg class="moon" viewBox="0 0 74 74" aria-hidden="true"><circle cx="37" cy="37" r="30" style="fill:var(--warmth)" opacity=".16"/><path d="M45 14a24 24 0 1 0 15 38A25 25 0 0 1 45 14z" style="fill:var(--warmth)"/><circle cx="31" cy="40" r="3.4" fill="#000" opacity=".12"/><circle cx="38" cy="52" r="2.2" fill="#000" opacity=".1"/></svg>';
  function feelFace(v) {
    var mouth = v >= 5 ? 'M10 18.5c2.6 3 7.4 3 10 0' : v === 4 ? 'M10.5 19c2.3 2 6.7 2 9 0' : v === 3 ? 'M11 19.5h8' : v === 2 ? 'M10.5 20.5c2.3-1.8 6.7-1.8 9 0' : 'M10 21c2.6-3 7.4-3 10 0';
    var eyes = v <= 1 ? '<path d="M9.5 13.5h4M16.5 13.5h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : v === 2 ? '<path d="M9.5 13.8c1.2-.9 2.8-.9 4 0M16.5 13.8c1.2-.9 2.8-.9 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' : '<circle cx="11.5" cy="13.2" r="1.7" fill="currentColor"/><circle cx="18.5" cy="13.2" r="1.7" fill="currentColor"/>';
    return '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="13" fill="none" stroke="currentColor" stroke-width="2"/>' + eyes + '<path d="' + mouth + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  function ringSvg(frac, size, width, col) {
    var r = (size - width) / 2, C = 2 * Math.PI * r;
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" style="stroke:var(--fill2)" stroke-width="' + width + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" style="stroke:' + col + '" stroke-width="' + width + '" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + (C * (1 - Math.max(0, Math.min(1, frac)))).toFixed(2) + '"/></svg>';
  }
  var scoreCol = function (t) { return t >= 85 ? 'var(--good)' : t >= 70 ? 'var(--accent)' : t >= 55 ? 'var(--warmth)' : 'var(--bad)'; };

  /* ---------- energy through the day, from when you woke (a guide, not a measurement) ---------- */
  function energyAt(t, debtH) {
    var g = function (c, w) { return Math.exp(-Math.pow((t - c) / w, 2)); };
    var e = 0.52 + 0.32 * g(3.6, 2.1) - 0.22 * g(8, 1.4) + 0.26 * g(11.6, 1.8) - 0.5 / (1 + Math.exp(-(t - 14.6) / 0.9));
    if (t < 1.5) e *= 0.5 + 0.5 * (t / 1.5);
    return Math.max(0.04, e * (1 - Math.min(0.28, debtH * 0.035)));
  }
  var ZONES = [['grog', 'Waking up', 'Grogginess wears off. Hold off hard thinking.', 0, 1.5, '#8b93b8'], ['peak1', 'Morning peak', 'Your best time for focus.', 2.5, 5, 'var(--accent)'], ['dip', 'Afternoon dip', 'A short walk or a nap under 20 minutes helps.', 7, 9, 'var(--deep)'], ['peak2', 'Evening peak', 'A second wind. Good for exercise.', 10.5, 12.5, 'var(--accent)'], ['wind', 'Wind down', 'Dim the lights, put the phone away.', 13.5, 15, 'var(--dusk)']];

  /* ---------- the night: score, times, notes ---------- */
  var V = { k: null };
  function nightKey() { return V.k || (S.nights[today()] ? today() : keys().slice(-1)[0] || today()); }
  function renderNight() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Sleep'; });
    var k = nightKey(), n = S.nights[k], ks = keys(), at = ks.indexOf(k);
    var d0 = addDays(k, -1), lbl = k === today() ? 'Last night' : nice(parse(d0).getTime(), { weekday: 'short', day: 'numeric' }) + ' – ' + nice(parse(k).getTime(), { weekday: 'short', day: 'numeric', month: 'short' });
    $('#n-label').textContent = lbl;
    $('#n-prev').disabled = at === 0 || (!n && !ks.length); $('#n-prev').style.opacity = $('#n-prev').disabled ? '.3' : '';
    $('#n-next').disabled = k >= today() || (at >= 0 && at === ks.length - 1 && !S.nights[today()] && false);
    if (k >= today()) { $('#n-next').disabled = true; } $('#n-next').style.opacity = $('#n-next').disabled ? '.3' : '';
    if (!n) {
      $('#night').innerHTML = '<div class="sl-ask">' + sky(7) + MOON + '<h2>How did you sleep?</h2><p>Tell it when you went to bed and when you woke up. It takes ten seconds.</p><button class="ui-btn" type="button" id="ask-log">Log last night</button></div>';
      $('#ask-log').onclick = function () { openLog(k); };
    } else {
      var sc = score(k), C = 2 * Math.PI * 92, arc = 0.75;
      $('#night').innerHTML = '<div class="sl-hero">' + sky(k.length + new Date(k).getDate()) +
        '<div class="sl-ring"><svg viewBox="0 0 210 210" aria-hidden="true"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--dusk)"/><stop offset="1" style="stop-color:var(--accent)"/></linearGradient></defs><circle cx="105" cy="105" r="92" fill="none" style="stroke:var(--fill2)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (C * arc).toFixed(2) + ' ' + C.toFixed(2) + '"/><circle class="arc" cx="105" cy="105" r="92" fill="none" stroke="url(#sg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (C * arc).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (C * arc).toFixed(2) + '" data-to="' + (C * arc * (1 - sc.total / 100)).toFixed(2) + '"/></svg>' +
        '<div><small>SLEEP SCORE</small><b>' + sc.total + '</b><span>' + sc.label + '</span></div></div>' +
        '<button type="button" class="why" id="why">How it\\'s worked out ' + icon('forward', 'sm') + '</button>' +
        '<div class="sl-three"><div><small>Asleep</small><b>' + hmParts(asleep(n)) + '</b></div><div><small>In bed</small><b>' + hmParts(inBed(n)) + '</b></div><div><small>Sleep debt</small><b>' + hmParts(debtAt(k).ms) + '</b></div></div></div>' +
        '<div class="sl-card sl-tl">' + timeline(n) + (n.notes && n.notes.length ? '<div class="sl-tags">' + n.notes.map(function (id) { var x = NOTE[id] || { name: id, ic: 'star' }; return '<span>' + icon(x.ic) + esc(x.name) + '</span>'; }).join('') + '</div>' : '') + (n.text ? '<p style="margin:10px 0 0;font:400 15px/21px var(--ui-font)">' + esc(n.text) + '</p>' : '') +
        '<div style="display:flex;gap:8px;margin-top:12px"><button class="ui-btn gray sm" type="button" id="edit-n">' + icon('edit', 'sm') + ' Edit</button>' + (n.feel ? '<span style="margin-left:auto;align-self:center;font:500 14px/19px var(--ui-font);color:var(--ink2)">Woke up ' + esc(FEELS[n.feel].toLowerCase()) + '</span>' : '') + '</div></div>';
      requestAnimationFrame(function () { requestAnimationFrame(function () { var a = $('#night .arc'); if (a) a.setAttribute('stroke-dashoffset', a.getAttribute('data-to')); }); });
      $('#why').onclick = function () { info(sc, n); };
      $('#edit-n').onclick = function () { openLog(k); };
    }
    renderEnergy(k); renderDebt(k);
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
  function info(sc, n) {
    $('#info-list').innerHTML = sc.parts.map(function (p) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(p[0]) + '</span><span class="ui-row-sub">' + esc(p[3]) + '</span></span><span class="ui-row-value" style="font-weight:600;color:var(--ink)">' + p[1] + ' / ' + p[2] + '</span></div>'; }).join('');
    $('#info-note').textContent = 'Out of 100. Sleep long enough for you, at a steady time, and the score follows. It comes from what you log, not from sensors.';
    UI.sheet('sh-info');
  }
  $('#n-prev').onclick = function () { var ks = keys(), k = nightKey(), prev = ks.filter(function (x) { return x < k; }).pop(); if (prev) { V.k = prev; renderNight(); } };
  $('#n-next').onclick = function () { var ks = keys(), k = nightKey(), next = ks.filter(function (x) { return x > k; })[0]; V.k = next || today(); if (V.k >= today()) V.k = null; renderNight(); };

  /* ---------- energy ---------- */
  function renderEnergy(k) {
    var n = S.nights[today()], wakeT, from;
    if (n) { wakeT = n.wake; from = 'From your wake-up at ' + clock(n.wake); }
    else { var d = new Date(); d.setHours(0, 0, 0, 0); wakeT = d.getTime() + minsOf(S.set.wake) * M; from = 'From your usual ' + S.set.wake; }
    var debtH = debtAt(today()).ms / H, now = (Date.now() - wakeT) / H;
    var W = 330, Ht = 120, L = 6, R = 6, T = 8, B = 22, span = 17, xs = function (t) { return L + t / span * (W - L - R); }, ys = function (e) { return T + (1 - e) * (Ht - T - B); };
    var pts = []; for (var t = 0; t <= span + 0.01; t += 0.25) pts.push([xs(t), ys(energyAt(t, debtH))]);
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var svg = '<svg viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Your energy through the day"><defs><linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--accent)" stop-opacity="0"/></linearGradient></defs>';
    ZONES.forEach(function (z) { svg += '<rect x="' + xs(z[3]).toFixed(1) + '" y="' + T + '" width="' + (xs(z[4]) - xs(z[3])).toFixed(1) + '" height="' + (Ht - T - B) + '" rx="6" style="fill:' + z[5] + '" opacity=".08"/>'; });
    svg += '<path d="' + d + ' L' + xs(span).toFixed(1) + ' ' + (Ht - B) + ' L' + xs(0) + ' ' + (Ht - B) + ' Z" fill="url(#eg)"/><path d="' + d + '" fill="none" style="stroke:var(--accent)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
    [0, 4, 8, 12, 16].forEach(function (t) { svg += '<text x="' + xs(t).toFixed(1) + '" y="' + (Ht - 6) + '" text-anchor="' + (t === 0 ? 'start' : t === 16 ? 'end' : 'middle') + '" style="fill:var(--ink3);font:500 10px var(--ui-font)">' + clock(wakeT + t * H) + '</text>'; });
    if (now >= 0 && now <= span) svg += '<line x1="' + xs(now).toFixed(1) + '" x2="' + xs(now).toFixed(1) + '" y1="' + T + '" y2="' + (Ht - B) + '" style="stroke:var(--ink2)" stroke-dasharray="2 3"/><circle cx="' + xs(now).toFixed(1) + '" cy="' + ys(energyAt(now, debtH)).toFixed(1) + '" r="5.5" style="fill:var(--ink);stroke:var(--surface)" stroke-width="2.5"/>';
    svg += '</svg>';
    var cur = ZONES.filter(function (z) { return now >= z[3] && now < z[4]; })[0];
    var bedT = wakeT - 0 + 0; var nextWake = new Date(wakeT); nextWake.setDate(nextWake.getDate() + 1); nextWake.setHours(0, 0, 0, 0); nextWake = nextWake.getTime() + minsOf(S.set.wake) * M;
    var bedtime = nextWake - goalMs() - 15 * M;
    var head = now < 0 ? 'Before you\\'re up' : now > span ? 'Time to sleep' : cur ? cur[1] : now < 7 ? 'Steady' : now < 10.5 ? 'Picking up' : 'Easing off';
    $('#en-from').textContent = from;
    $('#energy').innerHTML = '<div class="now"><b>' + esc(head) + '</b><span>Now ' + clock(Date.now()) + '</span></div>' + svg + '<div class="sl-sched">' +
      ZONES.map(function (z) { return '<div class="' + (cur === z ? 'on' : '') + '"><i style="background:' + z[5] + '"></i><span class="m"><b>' + esc(z[1]) + '</b><small>' + esc(z[2]) + '</small></span><span class="t">' + clock(wakeT + z[3] * H) + '–' + clock(wakeT + z[4] * H) + '</span></div>'; }).join('') +
      '<div><i style="background:var(--deep)"></i><span class="m"><b>Bedtime</b><small>For ' + S.set.goal + ' hours before ' + S.set.wake + ' tomorrow</small></span><span class="t">' + clock(bedtime) + '</span></div></div>' +
      (debtH >= 2 ? '<p class="sl-pnote" style="margin:10px 4px 0">With ' + Math.round(debtH * 10) / 10 + ' hours of sleep debt, your peaks are lower today.</p>' : '');
  }

  /* ---------- debt ---------- */
  function renderDebt(k) {
    var D = debtAt(k), h = D.ms / H, max = Math.max(goalMs() * 1.25, Math.max.apply(null, D.bars.map(function (x) { return x || 0; })));
    var nights = D.bars.filter(function (x) { return x != null; }).length;
    $('#debt').innerHTML = '<div class="big"><b>' + (Math.round(h * 10) / 10) + '<span style="font-size:18px;color:var(--ink2);margin-left:3px">h</span></b><small>you owe</small></div>' +
      '<p>' + (nights < 3 ? 'Log a few more nights and this shows how much sleep you owe your body.' : h < 1 ? '<b>You\\'re all square.</b> You\\'ve slept close to your ' + S.set.goal + ' hours.' : h < 5 ? '<b>A little behind.</b> An earlier night or two will pay it back.' : '<b>Quite a lot behind.</b> Go to bed a bit earlier for a few nights rather than sleeping in.') + '</p>' +
      '<div class="sl-debtbar">' + D.bars.map(function (x) { return '<i class="' + (x != null && x < goalMs() ? 'owe' : '') + '" style="height:' + (x == null ? 3 : Math.max(4, x / max * 44)).toFixed(1) + 'px' + (x == null ? ';opacity:.4' : '') + '"></i>'; }).join('') + '</div>';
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
      '<div class="sl-q"><h3>Sleep notes<span>What might have made a difference</span></h3><div class="sl-notes">' + NOTES.map(function (x) { return '<button type="button" class="sl-note' + (LG.notes.indexOf(x[0]) >= 0 ? ' on' : '') + '" data-note="' + x[0] + '">' + icon(x[2]) + x[1] + '</button>'; }).join('') + '</div></div>' +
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
    var sc = score(k); UI.toast(was ? 'Night updated' : 'Saved. Score ' + sc.total + ', ' + sc.label.toLowerCase() + '.');
  }

  /* ---------- Trends ---------- */
  var TV = { n: 7 };
  function renderTrends() {
    var end = today(), list = [], i;
    for (i = TV.n - 1; i >= 0; i--) { var k = addDays(end, -i); list.push({ k: k, n: S.nights[k] }); }
    var got = list.filter(function (x) { return x.n; });
    var avgA = got.length ? got.reduce(function (s, x) { return s + asleep(x.n); }, 0) / got.length : 0;
    var avgS = got.length ? Math.round(got.reduce(function (s, x) { return s + score(x.k).total; }, 0) / got.length) : 0;
    var beds = got.map(function (x) { var b = new Date(x.n.bed), m = b.getHours() * 60 + b.getMinutes(); return m < 720 ? m + 1440 : m; });
    var mean = beds.length ? beds.reduce(function (a, b) { return a + b; }, 0) / beds.length : 0, sd = beds.length > 1 ? Math.sqrt(beds.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / beds.length) : 0;
    $('#tr-figs').innerHTML = '<div class="sl-fig"><small>Average asleep</small><b>' + (got.length ? hm(avgA).replace(' ', '<em></em>') : '–') + '</b></div><div class="sl-fig"><small>Average score</small><b>' + (got.length ? avgS : '–') + '</b></div><div class="sl-fig"><small>Nights logged</small><b>' + got.length + '<em>of ' + TV.n + '</em></b></div>';
    $('#tr-goal').textContent = 'Goal ' + S.set.goal + 'h';
    var every = TV.n <= 7 ? 1 : TV.n <= 30 ? 5 : 15;
    UI.bars($('#tr-bars'), { items: list.map(function (x, j) { return { label: TV.n <= 7 ? nice(parse(x.k).getTime(), { weekday: 'short' }) : String(parse(x.k).getDate()), v: x.n ? Math.round(asleep(x.n) / H * 10) / 10 : 0 }; }), every: every, goal: S.set.goal, goalLabel: S.set.goal + 'h', fmt: function (v) { return v + 'h'; }, height: 150 });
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
    // what changes your sleep: average asleep with each note against without (all nights, at least two of each)
    var all = keys().map(function (k) { return S.nights[k]; }), rows = [];
    NOTES.forEach(function (x) {
      var w = all.filter(function (n) { return (n.notes || []).indexOf(x[0]) >= 0; }), wo = all.filter(function (n) { return (n.notes || []).indexOf(x[0]) < 0; });
      if (w.length < 2 || wo.length < 2) return;
      var a = w.reduce(function (s, n) { return s + asleep(n); }, 0) / w.length, b = wo.reduce(function (s, n) { return s + asleep(n); }, 0) / wo.length;
      rows.push({ x: x, d: (a - b) / M, n: w.length });
    });
    rows = rows.filter(function (r) { return Math.abs(r.d) >= 8; }).sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); }).slice(0, 6);
    $('#tr-eff').innerHTML = rows.length ? rows.map(function (r) { return '<div class="sl-eff"><span class="ic">' + icon(r.x[2]) + '</span><span><b>' + esc(r.x[1]) + '</b><small>' + plural(r.n, 'night') + '</small></span><em class="' + (r.d > 0 ? 'up' : 'dn') + '">' + (r.d > 0 ? '+' : '−') + Math.round(Math.abs(r.d)) + ' min</em></div>'; }).join('') : '<p class="sl-pnote" style="margin:10px 14px">Add sleep notes when you log. Once a note comes up a few times, this shows how much sleep it costs or gives you.</p>';
    // every night
    var L2 = keys().slice().reverse().slice(0, Math.max(TV.n, 14));
    $('#tr-list').innerHTML = L2.length ? L2.map(function (k) { var n = S.nights[k], sc = score(k); return '<button type="button" class="sl-card sl-hrow" data-night="' + k + '"><span class="sc">' + ringSvg(sc.total / 100, 46, 4.5, scoreCol(sc.total)) + sc.total + '</span><span><b>' + esc(nice(parse(k).getTime(), { weekday: 'long', day: 'numeric', month: 'short' })) + '</b><small>' + clock(n.bed) + ' – ' + clock(n.wake) + (n.feel ? ' · ' + esc(FEELS[n.feel]) : '') + '</small></span><span>' + hm(asleep(n)) + '</span></button>'; }).join('') : '<p class="sl-pnote" style="margin:0">Your nights will show here.</p>';
    $$('#tr-list [data-night]').forEach(function (b) { b.onclick = function () { V.k = b.getAttribute('data-night'); if (V.k === today()) V.k = null; renderNight(); UI.show('sl'); }; });
  }
  $$('#tr-seg button').forEach(function (b) { b.onclick = function () { TV.n = +b.getAttribute('data-v'); $$('#tr-seg button').forEach(function (c) { c.classList.toggle('on', c === b); }); renderTrends(); }; });

  /* ---------- Wind down: slow breathing, and tonight's times ---------- */
  var BR = { p: '478', run: false, timer: 0, rounds: 4 };
  var PATTERNS = { '478': ['4-7-8', [['Breathe in', 4], ['Hold', 7], ['Breathe out', 8]]], box: ['Box', [['Breathe in', 4], ['Hold', 4], ['Breathe out', 4], ['Hold', 4]]], slow: ['Slow', [['Breathe in', 4], ['Breathe out', 6]]] };
  function renderBreath() {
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
    var now = Date.now(), t = new Date(); t.setHours(0, 0, 0, 0);
    var wakeT = t.getTime() + DAY + minsOf(S.set.wake) * M, bed = wakeT - goalMs() - 15 * M;
    if (bed - now > 20 * H) { wakeT -= DAY; bed -= DAY; }
    var steps = [['cup', 'Last caffeine', 'It stays in your body for hours', bed - 8 * H], ['fork', 'Last big meal', 'Digesting keeps you up', bed - 3 * H], ['phone', 'Dim the lights, screens away', 'Bright light pushes your sleep later', bed - H], ['leaf', 'Wind down', 'Breathe, read, something slow', bed - 30 * M], ['moon', 'Bedtime', 'For ' + S.set.goal + ' hours of sleep', bed], ['sun', 'Wake up', 'Get daylight early if you can', wakeT]];
    $('#rt-for').textContent = 'Up at ' + S.set.wake;
    $('#routine').innerHTML = steps.map(function (s) { return '<div class="sl-step' + (s[3] < now ? ' past' : '') + '"><span class="ic">' + icon(s[0]) + '</span><span><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></span><span class="t">' + clock(s[3]) + '</span></div>'; }).join('');
  }

  /* ---------- Settings ---------- */
  function renderSet() {
    $('#s-goal').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sleep goal</span></span><span class="ui-stepper"><button type="button" id="g-dn" aria-label="Less">' + icon('minus') + '</button><span id="g-v">' + S.set.goal + 'h</span><button type="button" id="g-up" aria-label="More">' + icon('add') + '</button></span></div>' +
      '<label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Usual wake-up</span><span class="ui-row-sub">For your energy times and bedtime</span></span><input type="time" id="s-wake" value="' + esc(S.set.wake) + '" style="flex:none;width:auto;text-align:right;color:var(--accent);font-weight:600"></label>';
    $('#g-dn').onclick = function () { S.set.goal = Math.max(5, S.set.goal - 0.5); $('#g-v').textContent = S.set.goal + 'h'; save(); };
    $('#g-up').onclick = function () { S.set.goal = Math.min(11, S.set.goal + 0.5); $('#g-v').textContent = S.set.goal + 'h'; save(); };
    $('#s-wake').onchange = function () { if (/^\\d{2}:\\d{2}$/.test(this.value)) { S.set.wake = this.value; save(); } };
    $('#s-data').innerHTML = '<button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy your nights</span><span class="ui-row-sub">Ready for a spreadsheet</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row danger" type="button" id="s-wipe"><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>';
    $('#s-copy').onclick = function () {
      $('#tx-text').value = ['Night,Went to bed,Woke up,In bed (h),Asleep (h),Score,Felt,Notes'].concat(keys().slice().reverse().map(function (k) { var n = S.nights[k]; return [k, clock(n.bed), clock(n.wake), hrs(inBed(n)), hrs(asleep(n)), score(k).total, n.feel ? FEELS[n.feel] : '', '"' + (n.notes || []).map(function (id) { return (NOTE[id] || { name: id }).name; }).join('; ') + '"'].join(','); })).join('\\n');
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

  /* ---------- nights brought in (a spreadsheet, or another app's export) ---------- */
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

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!Object.keys(S.nights).length && root.getAttribute('data-demo') === '1') demo(); save(); }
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
      if (to === 'sl') renderNight(); else if (to === 'tr') renderTrends(); else { renderBreath(); renderRoutine(); }
      UI.show(to);
    };
  });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) { if (BR.run) stopBreath(); return; } if (today() !== lastDay) { lastDay = today(); V.k = null; } renderAll(); });
  setInterval(function () { if (!document.hidden && UI.top() === 'sl') renderEnergy(nightKey()); }, 5 * 60e3);
  renderNight(); UI.show('sl');
})();
<\/script>
<!--IDEAS: Add a nap to a day | Show your average bedtime on weekdays and weekends | Count nights you hit your goal this month-->
</body>
</html>
`;export{e as default};