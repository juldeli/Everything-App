var e=`<!doctype html>
<!-- NAME: Fasting
IDEA: A fasting timer: pick your window, start in one tap, see roughly what your body is doing, and look back on every fast.
SHORT: Your fasting window, timed
PALETTE: #14161c, #ff6b3d, #1e2129, #f3f1ec, #ffb347
MODEL: Zero, BodyFast, Fastic, Intermittent Fasting Tracker, Window -->
<html lang="en" data-seed="#ff6b3d" data-mood="dark" data-corners="round" data-density="regular" data-setlook="mono" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#14161c">
<title>Fasting</title>
<script type="application/json" id="ui-features">
[
{
"id": "week",
"label": "Your week",
"say": "This week's fasts as bars against your goal",
"icon": "calendar",
"hide": ".fs-sec:has(#week)"
},
{
"id": "figs",
"label": "Weeks and averages",
"say": "Weeks at your goal, your average and your longest",
"icon": "chart",
"hide": ".fs-sec:has(#figs)"
},
{
"id": "hist",
"label": "History",
"say": "Every fast, to look back on or edit",
"icon": "list",
"hide": "[aria-label=History]"
},
{
"id": "water",
"label": "Water while you fast",
"say": "Glasses of water today, one tap each",
"icon": "drop",
"hide": "#water"
},
{
"id": "weight",
"label": "Weight",
"say": "Log your weight and see it alongside your fasts",
"icon": "scale",
"hide": "#wt-w, #s-unit-w"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --ember: #ff6b3d; --glow: #ffb347; --eat: #4cc38a; }
.fs-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.fs-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.fs-top h1 { margin: 0; }
.fs-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fs-rbs { display: flex; gap: 10px; }
.fs-rb { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); }
.fs-rb:active { transform: scale(.9); transition-duration: 60ms; }
.fs-rb svg.ui-i { width: 21px; height: 21px; }

/* the plan, one tap to change */
.fs-plan { display: flex; justify-content: center; margin-top: 14px; }
.fs-plan button { display: inline-flex; align-items: center; gap: 8px; height: 38px; padding: 0 16px; border-radius: 19px; background: var(--surface); color: var(--ink); font: 700 15px/1 var(--ui-font); }
.fs-plan button b { color: var(--accent); }
.fs-plan button svg.ui-i { width: 16px; height: 16px; color: var(--ink2); }

/* the ring: one big clock with the window drawn round it */
.fs-dial { position: relative; width: min(300px, 76vw, 40vh); aspect-ratio: 1; margin: 18px auto 0; }
.fs-dial svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.fs-dial .mid { position: absolute; inset: 0; display: grid; place-content: center; text-align: center; }
.fs-dial .lab { font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.fs-dial .time { font: 800 48px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 6px 0; }
.fs-dial .sub { font: 600 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.fs-dial .sub b { color: var(--accent); font-weight: 700; }
.fs-dial.done .sub b { color: color-mix(in oklab, var(--eat) 66%, var(--ink)); }
.fs-dial .flame { width: 34px; height: 34px; margin: 0 auto 2px; color: var(--accent); }
.fs-dial.eat .flame { color: var(--eat); }
@media (prefers-reduced-motion: no-preference) { .fs-dial.on .flame { animation: fs-flick 2.2s ease-in-out infinite; transform-origin: 50% 90%; } }
@keyframes fs-flick { 50% { transform: scale(1.08) rotate(-2deg); } }

.fs-se { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 18px var(--side) 0; }
.fs-se button { text-align: left; padding: 12px 14px; border-radius: 18px; background: var(--surface); color: var(--ink); }
.fs-se small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.fs-se b { display: block; margin-top: 2px; font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-se button:disabled { opacity: .55; }
.fs-go { margin: 14px var(--side) 0; }
.fs-go .ui-btn { height: 56px; font-size: 18px; }
.fs-go .ui-btn.end { background: var(--surface); color: var(--ink); }

/* this week, straight on the page */
.fs-sec { margin-top: 30px; }
/* On the tallest phones the home screen only just runs over: tighten it so it fits instead of giving a little (0.41). */
@media (min-height: 880px) and (max-height: 960px) { .fs-dial { margin-top: 2px; } .fs-sec { margin-top: 16px; } }
.fs-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.fs-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.fs-sh span, .fs-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fs-sh button { color: var(--accent); font-weight: 600; }
.fs-week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; padding: 0 var(--side); }
.fs-day { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.fs-day .bar { position: relative; width: 100%; max-width: 34px; height: 110px; border-radius: 12px; background: var(--surface); overflow: hidden; }
.fs-day .bar i { position: absolute; left: 0; right: 0; bottom: 0; border-radius: 12px; background: linear-gradient(180deg, var(--glow), var(--ember)); }
.fs-day .bar i.miss { background: color-mix(in srgb, var(--ink) 30%, transparent); }
.fs-day .bar .goal { position: absolute; left: 0; right: 0; border-top: 1.5px dashed color-mix(in srgb, var(--ink) 40%, transparent); }
.fs-day small { font: 600 12px/14px var(--ui-font); color: var(--ink2); }
.fs-day small.today { color: var(--accent); }
.fs-day b { font: 700 12px/14px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); }
.fs-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fs-fig span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }

/* history */
.fs-list { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); }
.fs-row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; width: 100%; text-align: left; color: var(--ink); background: var(--surface); }
.fs-sw + .fs-sw .fs-row { box-shadow: inset 0 .5px 0 var(--line); }
.fs-row .mini { width: 38px; height: 38px; flex: none; }
.fs-row .m { flex: 1; min-width: 0; }
.fs-row .m b { display: block; font: 600 16px/21px var(--ui-font); }
.fs-row .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fs-row .d { font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-none { padding: 18px var(--side); color: var(--ink2); font: 500 15px/20px var(--ui-font); }

/* plans */
.fs-plans { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.fs-pl { text-align: left; padding: 14px; border-radius: 20px; background: var(--fill); color: var(--ink); min-height: 104px; display: flex; flex-direction: column; gap: 4px; }
.fs-pl.on { background: color-mix(in srgb, var(--accent) 22%, var(--fill)); box-shadow: inset 0 0 0 2px var(--accent); }
.fs-pl b { font: 800 24px/1 var(--ui-display); letter-spacing: -0.02em; }
.fs-pl span { font: 600 14px/18px var(--ui-font); }
.fs-pl small { font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: auto; }
.fs-note { margin: 14px 0 0; padding: 12px 14px; border-radius: 16px; background: color-mix(in srgb, var(--glow) 14%, transparent); font: 500 14px/19px var(--ui-font); }
.fs-big { text-align: center; font: 800 44px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 10px 0 4px; }
.fs-cap { text-align: center; color: var(--ink2); font: 500 14px/19px var(--ui-font); margin: 0 0 14px; }
.fs-done-art { width: 150px; height: 150px; margin: 4px auto 0; display: block; }
.fs-feel { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.fs-feel button { height: 70px; border-radius: 18px; background: var(--fill); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; font: 600 12px/14px var(--ui-font); color: var(--ink); }
.fs-feel button.on { background: color-mix(in srgb, var(--accent) 24%, var(--fill)); box-shadow: inset 0 0 0 2px var(--accent); }
.fs-feel svg { width: 26px; height: 26px; }
.fs-lab { display: block; margin: 14px 0 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.fs-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

/* 17 December 2026: more depth */
.fs-water { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 12px; margin: 14px var(--side) 0; padding: 12px 14px; border-radius: 18px; background: var(--surface); }
.fs-water small { display: block; font: 600 12px/16px var(--ui-font); color: var(--ink2); }
.fs-water b { display: block; font: 700 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.fs-glasses { display: flex; gap: 3px; margin-top: 6px; }
.fs-glasses svg { width: 14px; height: 18px; }
.fs-wbtns { display: flex; gap: 8px; }
.fs-wbtns button { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.fs-wbtns button.add { background: #3aa0e8; color: #fff; }
.fs-wbtns button svg.ui-i { width: 20px; height: 20px; }
.fs-wbtns button:active { transform: scale(.92); }
.fs-tiprow { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 14px; text-align: left; color: var(--ink); background: var(--surface); }
.fs-tiprow + .fs-tiprow { box-shadow: inset 0 .5px 0 var(--line); }
.fs-tiprow .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--accent); }
.fs-tiprow .ic svg.ui-i { width: 19px; height: 19px; }
.fs-tiprow b { display: block; font: 600 15px/20px var(--ui-font); }
.fs-tiprow small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.fs-tiprow > svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.fs-tip p { margin: 0 0 12px; font: 400 16px/23px var(--ui-font); }
.fs-tip p.src { font: 400 13px/18px var(--ui-font); color: var(--ink3); }
.fs-tl { position: relative; display: grid; gap: 4px; }
.fs-figs.six { grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 16px; }
.fs-cmp { margin: 14px var(--side) 0; padding: 12px 14px; border-radius: 16px; background: var(--surface); font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.fs-cmp:empty { display: none; }
.fs-cmp b { color: var(--ink); }
.fs-card { margin: 0 var(--side); padding: 14px 12px 10px; border-radius: 20px; background: var(--surface); }
.fs-card svg { display: block; width: 100%; height: auto; overflow: visible; }
.fs-lg { display: flex; gap: 14px; margin: 8px 4px 0; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.fs-lg i { display: inline-block; width: 9px; height: 9px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
.fs-wtop { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin: 0 4px 10px; }
.fs-wtop b { font: 800 28px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fs-wtop span { font: 600 14px/19px var(--ui-font); color: var(--ink2); }
.fs-wtop span.dn { color: color-mix(in oklab, var(--eat) 66%, var(--ink)); }
.fs-wlist { margin-top: 10px; }
.fs-wrow { display: flex; justify-content: space-between; width: 100%; padding: 10px 4px; font: 500 15px/20px var(--ui-font); color: var(--ink); border-top: .5px solid var(--line); }
.fs-wrow span { color: var(--ink2); }
.fs-wtin { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 8px 0 4px; }
.fs-wtin input { width: 130px; height: 64px; border: 0; border-radius: 18px; background: var(--fill); color: var(--ink); text-align: center; font: 800 32px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.fs-wtin input.small { width: 96px; }
.fs-wtin span { font: 700 18px/1 var(--ui-font); color: var(--ink2); }
.fs-badges { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.fs-bd { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: 18px; background: var(--surface); text-align: center; }
.fs-bd svg { width: 48px; height: 48px; }
.fs-bd b { font: 600 12px/15px var(--ui-font); }
.fs-bd small { font: 500 11px/14px var(--ui-font); color: var(--ink2); }
.fs-bd.no svg { opacity: .32; filter: grayscale(1); }
.fs-bd.no b { color: var(--ink2); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Timer -->
  <section class="ui-screen" id="home">
    <div class="ui-scroll">
      <div class="fs-in">
        <div class="fs-top"><div><h1 class="ui-largetitle">Fasting</h1><p id="home-sub"></p></div><div class="fs-rbs"><button class="fs-rb" type="button" data-hist aria-label="History"></button><button class="fs-rb" type="button" data-settings aria-label="Settings"></button></div></div>
        <div class="fs-plan"><button type="button" id="plan-btn"></button></div>
        <div class="fs-dial" id="dial"></div>
        <div class="fs-se"><button type="button" id="st-btn"><small id="st-lab">Started</small><b id="st-val"></b></button><button type="button" id="en-btn" disabled><small id="en-lab">Goal</small><b id="en-val"></b></button></div>
        <div class="fs-go"><button class="ui-btn block" type="button" id="go"></button></div>
        <div id="water"></div>
        <div class="fs-sec"><div class="fs-sh"><h2>This week</h2><span id="wk-s"></span></div><div class="fs-week" id="week"></div></div>
        <div class="fs-sec"><div class="fs-figs" id="figs"></div></div>
        <div class="fs-sec"><div class="fs-sh"><h2>Good to know</h2></div><div class="fs-list" id="tips"></div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- History -->
  <section class="ui-screen" id="hist" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">History</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="h-add" aria-label="Add a past fast"></button></div></header>
    <div class="ui-scroll">
      <div class="fs-in">
        <div class="fs-top" style="padding-top:4px"><div><h1 class="ui-largetitle">History</h1><p id="h-sub"></p></div></div>
        <div class="fs-sec" style="margin-top:18px"><div class="fs-figs six" id="h-figs"></div><p class="fs-cmp" id="h-cmp"></p></div>
        <div class="fs-sec"><div class="fs-sh"><h2>When you fasted</h2><span>Last 14 days</span></div><div class="fs-card" id="h-when"></div></div>
        <div class="fs-sec"><div class="fs-sh"><h2>Last 30 days</h2><span id="h30-s"></span></div><div style="padding:0 var(--side)"><div id="h30"></div></div></div>
        <div class="fs-sec" id="wt-w"><div class="fs-sh"><h2>Weight</h2><button type="button" id="wt-add">Log weight</button></div><div class="fs-card" id="wt"></div></div>
        <div class="fs-sec"><div class="fs-sh"><h2>Milestones</h2><span id="h-bd-s"></span></div><div class="fs-badges" id="h-bd"></div></div>
        <div class="fs-sec"><div class="fs-sh"><h2>Every fast</h2></div><div class="fs-list" id="h-list"></div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your fasts, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="fs-in">
        <div class="fs-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-plan"><span class="ui-row-main"><span class="ui-row-title">Fasting plan</span></span><span class="ui-row-value" id="s-plan-v"></span></button>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Weekly goal</span><span class="ui-row-sub">Fasts a week</span></span><b id="s-wk" style="font:700 17px/22px var(--ui-font);margin-right:12px;font-variant-numeric:tabular-nums"></b><span class="ui-stepper"><button type="button" id="s-wk-m" aria-label="Fewer"></button><button type="button" id="s-wk-p" aria-label="More"></button></span></div>
          <label class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound when the goal is reached</span></span><button class="ui-switch" type="button" role="switch" id="s-sound"></button></label>
        </div></div>
        <div class="ui-section" id="s-unit-w" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Weight in</h3></div><div class="ui-pad"><div class="ui-seg" id="s-unit"><button type="button" data-u="kg">kg</button><button type="button" data-u="st">st and lb</button><button type="button" data-u="lb">lb</button></div></div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every fast</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the health facts here come from</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every fast, and the one running now. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="ui-footnote" style="padding:14px var(--side) 0">This is a timer, not medical advice, and fasting is not for everyone. It isn't recommended if you're under 18, pregnant or breastfeeding, or have or have had an eating disorder. If you have a health condition or take medicine, talk to your GP first. Stop if you feel unwell. If food is becoming hard to think about, Beat's helpline in England is 0808 801 0677, and Good to know has the others.</p>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>
</div>

<!-- plans -->
<div class="ui-sheet" id="sh-plan" hidden role="dialog" aria-label="Fasting plan">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="pl-cancel">Cancel</button><h2>Your plan</h2><button class="ui-navbtn strong" type="button" id="pl-save">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="fs-plans" id="pl-list"></div>
    <span class="fs-lab">Or your own, in hours</span>
    <div class="ui-row2" style="display:flex;gap:10px"><input class="ui-input" id="pl-own" type="number" inputmode="numeric" min="10" placeholder="10 to 20" enterkeyhint="done"></div>
    <div id="pl-note"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a time -->
<div class="ui-sheet" id="sh-time" hidden role="dialog" aria-label="Time">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="tm-cancel">Cancel</button><h2 id="tm-t">Started</h2><button class="ui-navbtn strong" type="button" id="tm-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-chips" id="tm-quick" style="margin-bottom:12px"></div>
    <input class="ui-input" id="tm-in" type="datetime-local">
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a weight -->
<div class="ui-sheet" id="sh-wt" hidden role="dialog" aria-label="Log weight">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-wt">Cancel</button><h2 id="wt-t">Log weight</h2><button class="ui-navbtn strong" type="button" id="wt-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><div class="fs-wtin" id="wt-in"></div><span class="fs-lab">When</span><input class="ui-input" id="wt-when" type="date"><div id="wt-del-w" hidden><button class="ui-btn gray block" type="button" id="wt-del" style="margin-top:16px;color:var(--bad)">Delete this weight</button></div><div style="height:18px"></div></div></div>
</div>

<!-- good to know -->
<div class="ui-sheet" id="sh-tip" hidden role="dialog" aria-labelledby="tp-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="tp-t"></h2><button class="ui-navbtn" type="button" data-close="sh-tip">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad fs-tip" id="tp-body"></div><div style="height:18px"></div></div>
</div>

<!-- the end of a fast -->
<div class="ui-sheet" id="sh-end" hidden role="dialog" aria-label="Fast ended">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="en-cancel">Keep going</button><h2 id="en-t">End fast</h2><button class="ui-navbtn strong" type="button" id="en-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span id="en-art"></span>
    <div class="fs-big" id="en-big"></div>
    <p class="fs-cap" id="en-cap"></p>
    <span class="fs-lab" style="margin-top:0">Started</span><input class="ui-input" id="en-st" type="datetime-local"><span class="fs-lab">Ended</span><input class="ui-input" id="en-en" type="datetime-local">
    <span class="fs-lab">How did it feel?</span>
    <div class="fs-feel" id="en-feel"></div>
    <span class="fs-lab">A note</span><input enterkeyhint="done" class="ui-input" id="en-note" type="text" maxlength="80" placeholder="Optional">
    <div id="en-del-w" hidden><button class="ui-btn gray block" type="button" id="en-del" style="margin-top:16px;color:var(--bad)">Delete this fast</button></div>
    <div style="height:18px"></div>
  </div></div>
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
{"id":"hd-fasting","by":"healthdirect, Australia’s public health service","title":"Intermittent fasting","for":"Who it isn’t for, water, eating normally, and when to stop"},
{"id":"mgb-fasting","by":"Mass General Brigham","title":"Intermittent Fasting Benefits, Risks, and How it Works","for":"What you can drink"},
{"id":"nhs-drinks","by":"NHS","title":"Water, drinks and hydration","for":"6 to 8 cups or glasses a day"},
{"id":"beat-helpline","by":"Beat, the eating disorder charity","title":"I need support now","for":"The helplines and when they are open"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'fasting:v1', MIN = 6e4, HR = 36e5, DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var hm = function (t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var dayName = function (t) { var d = new Date(t), today = ymd(), k = ymd(d); return k === today ? 'Today' : k === ymd(new Date(Date.now() - DAY)) ? 'Yesterday' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var when = function (t) { return dayName(t) + ', ' + hm(t); };
  var clock = function (ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 3600) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); };
  var hrs = function (ms) { var m = Math.round(ms / MIN); return Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + pad(m % 60) + 'm' : ''); };
  var local = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var fromLocal = function (v) { var t = v ? new Date(v).getTime() : NaN; return isFinite(t) ? t : NaN; };
  var PLANS = [[12, '12:12', 'Starting out', 'Eat in 12 hours'], [13, '13:11', 'Gentle start', 'A long night'], [14, '14:10', 'Easy', 'Eat in 10 hours'], [16, '16:8', 'The classic', 'Eat in 8 hours'], [18, '18:6', 'Stepping up', 'Eat in 6 hours'], [20, '20:4', 'Hard', 'Eat in 4 hours']], MOST = 20;
  // Nothing longer than that is offered (22 December 2026). Whoever already has a longer plan keeps it, by the name it had.
  var WAS = [23, 'One meal', 'The one you have', 'One meal a day'];
  var featOn = function (id) { return !UI.on || UI.on(id); };
  var FEEL = [['great', 'Great'], ['good', 'Good'], ['ok', 'OK'], ['hungry', 'Hungry'], ['rough', 'Rough']];

  /* ---------- the drawings, made for this app ---------- */
  var FLAME = '<svg class="flame" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5c.6 3.2 4.8 5.4 4.8 10.2A4.8 4.8 0 0 1 12 21.5a4.8 4.8 0 0 1-4.8-4.8c0-2.4 1.3-3.8 2.3-5 .2 1.5.9 2.4 1.9 2.8-.4-3.5.6-6.8.6-12z"/></svg>';
  var PLATE = '<svg class="flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="6.5"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v5a1.5 1.5 0 0 0 3 0V4M4.5 9v11M20.5 4c-1.4 1.2-2 3-2 5 0 1.2.7 2 2 2V20"/></svg>';
  function faces(k) {
    var mouth = { great: 'M8 14c1.2 2 6.8 2 8 0', good: 'M8.5 14.5c1.4 1.2 5.6 1.2 7 0', ok: 'M9 15h6', hungry: 'M9 15.5c1-.8 5-.8 6 0', rough: 'M8.5 16c1.4-1.6 5.6-1.6 7 0' }[k];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><path d="' + mouth + '"/></svg>';
  }
  function trophyArt() {
    return '<svg class="fs-done-art" viewBox="0 0 150 150" aria-hidden="true"><defs><radialGradient id="fg" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient><linearGradient id="ff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset=".6" stop-color="#ff8a3d"/><stop offset="1" stop-color="#e2492a"/></linearGradient></defs>' +
      '<circle cx="75" cy="80" r="68" fill="url(#fg)"/><path d="M75 18c4 22 32 36 32 68a32 32 0 0 1-64 0c0-16 9-26 15-34 1.4 10 6 16 12.6 18.6C68 47 75 26 75 18z" fill="url(#ff)"/>' +
      '<path d="M75 74c2 10 14 16 14 28a14 14 0 0 1-28 0c0-7 4-11 7-15 .6 4.4 2.6 7 5.6 8.2C72 89 75 81 75 74z" fill="#fff1c9"/></svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.plan = S.plan || 16; S.run = S.run || null; S.fasts = Array.isArray(S.fasts) ? S.fasts : []; S.weekly = S.weekly || 5; S.sound = S.sound !== false;
  S.water = S.water && typeof S.water === 'object' ? S.water : {}; S.weights = Array.isArray(S.weights) ? S.weights : []; S.unit = S.unit || 'kg';
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), seed = 3, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var d = 13; d >= 1; d--) {
      if (d === 9 || d === 4) continue;
      var day = new Date(now - d * DAY); day.setHours(20, Math.round(rnd() * 50), 0, 0);
      var len = (d === 6 ? 12.4 : 15.2 + rnd() * 2.6) * HR;
      S.fasts.push({ id: uid(), s: day.getTime(), e: day.getTime() + len, goal: 16, feel: FEEL[Math.floor(rnd() * 3)][0] });
    }
    var st = new Date(now - DAY); st.setHours(20, 30, 0, 0); S.run = { s: st.getTime(), goal: 16 };
    S.water[ymd()] = 3; S.weekly = 4;
    [82.4, 82.1, 81.9, 81.6, 81.2, 81.3, 80.8].forEach(function (kg, i) { S.weights.push({ id: uid(), t: now - (36 - i * 6) * DAY, kg: kg }); });
    if (now - S.run.s > 30 * HR) S.run.s = now - 11 * HR;
  }

  /* ---------- the timer ---------- */
  var tick = 0, chimed = false;
  function planOf(h) { return PLANS.concat([WAS]).filter(function (p) { return p[0] === h; })[0]; }
  function longOne() { return S.run && S.run.goal > MOST ? S.run.goal : S.plan > MOST ? S.plan : 0; } // a longer plan they had before
  function planName(h) { var p = planOf(h); return p ? p[1] : h + ' hours'; }
  function renderHome() {
    var r = S.run, now = Date.now();
    $('#plan-btn').innerHTML = icon('timer') + '<span>Plan</span><b>' + esc(planName(r ? r.goal : S.plan)) + '</b>' + icon('down');
    $('#plan-btn').disabled = false;
    var goalMs = (r ? r.goal : S.plan) * HR, el = r ? now - r.s : 0, done = r && el >= goalMs;
    var last = S.fasts.slice().sort(function (a, b) { return b.e - a.e; })[0], win = windowOf(last), f = r ? Math.min(1, el / goalMs) : win ? Math.min(1, (now - last.e) / (win - last.e)) : 0;
    $('#home-sub').textContent = r ? (done ? (el > DAY ? 'That is over a day. End it, and set when you ate.' : 'Goal reached. End the fast when you eat.') : 'Fasting since ' + when(r.s)) : last ? 'Eating window. Last fast ' + hrs(last.e - last.s) : 'Start your first fast when you finish eating';
    $('#dial').className = 'fs-dial' + (r ? ' on' : ' eat') + (done ? ' done' : '');
    $('#dial').innerHTML = ring(f, r) + '<div class="mid">' + (r ? FLAME : PLATE) + '<div class="lab">' + (r ? (done ? 'Past your goal' : 'Elapsed') : win ? (win > now ? 'Eating window' : 'Window closed') : 'Ready when you are') + '</div><div class="time" id="t-big">' + (r ? clock(el) : win > now ? clock(win - now) : S.plan + ' hours') + '</div><div class="sub" id="t-sub">' + (r ? (done ? '<b>+' + clock(el - goalMs) + '</b> over ' + planName(r.goal) : '<b>' + clock(goalMs - el) + '</b> to go') : win ? (win > now ? 'Closes at <b>' + hm(win) + '</b>' : 'Start your next fast') : 'Your plan: ' + esc(planName(S.plan))) + '</div></div>';
    renderWater();
    $('#st-lab').textContent = r ? 'Started' : 'Last ate';
    $('#st-val').textContent = r ? when(r.s) : last ? when(last.e) : '–';
    $('#st-btn').disabled = !r;
    $('#en-lab').textContent = r ? 'Goal' : 'Next fast';
    $('#en-val').textContent = r ? when(r.s + goalMs) : 'Now';
    var go = $('#go'); go.textContent = r ? (done ? 'End fast' : 'End fast early') : 'Start ' + planName(S.plan) + ' fast'; go.className = 'ui-btn block' + (r && !done ? ' end' : '');
    renderWeek(); renderFigs();
  }
  // the ring: the track, the part done, a knob at the end
  function ring(f, r) {
    var R = 44, C = 2 * Math.PI * R, ticks = '';
    for (var i = 0; i < 24; i++) { var a = i / 24 * 2 * Math.PI - Math.PI / 2, r1 = i % 6 ? 48.5 : 47.5; ticks += '<line x1="' + (50 + r1 * Math.cos(a)).toFixed(2) + '" y1="' + (50 + r1 * Math.sin(a)).toFixed(2) + '" x2="' + (50 + 49.6 * Math.cos(a)).toFixed(2) + '" y2="' + (50 + 49.6 * Math.sin(a)).toFixed(2) + '" stroke="var(--ink3)" stroke-width=".5"/>'; }
    var a = f * 2 * Math.PI - Math.PI / 2, kx = 50 + R * Math.cos(a), ky = 50 + R * Math.sin(a);
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--ember)"/></linearGradient></defs>' + ticks +
      '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="var(--surface)" stroke-width="7"/>' +
      (r ? '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="url(#fr)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 50 50)"/>' +
        '<circle cx="' + kx.toFixed(2) + '" cy="' + ky.toFixed(2) + '" r="5.2" fill="var(--bg)" stroke="url(#fr)" stroke-width="2.4"/>' : '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="var(--eat)" stroke-width="7" stroke-opacity=".22"/>' + (f > 0 ? '<circle cx="50" cy="50" r="' + R + '" fill="none" stroke="var(--eat)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 50 50)"/>' : '')) + '</svg>';
  }
  function paintTick() {
    var r = S.run, now = Date.now(), b = $('#t-big'), s = $('#t-sub'); if (!b) return;
    if (!r) { var last = S.fasts.slice().sort(function (a, c) { return c.e - a.e; })[0], win = windowOf(last); if (win > now) b.textContent = clock(win - now); else if (win && /:/.test(b.textContent)) renderHome(); return; }
    var goalMs = r.goal * HR, el = now - r.s;
    if (el >= goalMs && !$('#dial').classList.contains('done')) { renderHome(); if (!chimed) { chimed = true; chime(); UI.toast('You reached ' + planName(r.goal) + '. Nicely done.'); } return; }
    b.textContent = clock(el); s.innerHTML = el >= goalMs ? '<b>+' + clock(el - goalMs) + '</b> over ' + planName(r.goal) : '<b>' + clock(goalMs - el) + '</b> to go';
    if (now % 30000 < 1000) renderHome(); // the ring moves on every half minute
  }
  clearInterval(tick); tick = setInterval(function () { if (!document.hidden && UI.top() === 'home') paintTick(); }, 1000);
  var actx = null;
  function chime() { if (!S.sound) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); [[659, 0], [988, .16]].forEach(function (n) { var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + n[1]; o.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1.1); }); } catch (e) { /* no sound here */ } }
  $('#go').onclick = function () {
    if (!S.run) { S.run = { s: Date.now(), goal: S.plan }; chimed = false; save(); renderHome(); UI.toast('Fast started. ' + planName(S.plan) + ' ends at ' + hm(S.run.s + S.plan * HR), { undo: function () { S.run = null; save(); renderHome(); } }); return; }
    openEnd(null);
  };


  // the eating window after a fast: the day's hours left over from the plan (16:8 leaves 8), counted from when it ended
  function windowOf(last) { if (!last || S.run) return null; var w = last.e + Math.max(1, 24 - S.plan) * HR; return Date.now() - w > 12 * HR ? null : w; }
  // water while you fast: glasses of 250 ml, one tap each. The NHS says 6 to 8 cups or glasses of fluid a day
  function renderWater() {
    var el = $('#water'); if (!el) return;
    if (!featOn('water')) { el.innerHTML = ''; return; }
    var k = ymd(), n = S.water[k] || 0, goal = 8, g = '';
    for (var i = 0; i < Math.max(goal, n); i++) g += '<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M1.5 1.5h11l-1.3 14.2a1 1 0 0 1-1 .8H3.8a1 1 0 0 1-1-.8z" fill="' + (i < n ? '#3aa0e8' : 'none') + '" stroke="' + (i < n ? '#3aa0e8' : 'var(--ink3)') + '" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    el.innerHTML = '<div class="fs-water"><div><small>' + (n ? 'Water today' : 'Water, today\\'s goal') + '</small><b>' + (n || goal) + (n === 1 ? ' glass' : ' glasses') + (n ? ', ' + String(Math.round(n * 25) / 100) + ' l' : '') + '</b><div class="fs-glasses">' + g + '</div></div><div class="fs-wbtns"><button type="button" id="w-m" aria-label="One glass less"' + (n ? '' : ' disabled style="opacity:.35"') + '>' + icon('minus') + '</button><button type="button" class="add" id="w-p" aria-label="Add a glass of water">' + icon('add') + '</button></div></div>';
    $('#w-p').onclick = function () { S.water[k] = (S.water[k] || 0) + 1; save(); renderWater(); UI.toast(S.water[k] === goal ? 'Eight glasses today. Well done.' : 'A glass of water added'); };
    $('#w-m').onclick = function () { if (!S.water[k]) return; S.water[k]--; if (!S.water[k]) delete S.water[k]; save(); renderWater(); };
  }
  // good to know, in our own words, from the pages in Sources
  var TIPS = [
    ['drop', 'Drink plenty of water', 'At any time, fasting or not', ['You can drink water whenever you like, and you may need more than usual so you don\\'t get dehydrated. Black coffee, plain tea and herbal tea are fine too. Milk, sugar and sugary drinks are not part of a fast.']],
    ['fork', 'Eat normally in your window', 'With a focus on good food', ['The hours you eat in are for normal, nutritious meals. Fasting isn\\'t a reason to eat whatever you like, or to eat too little.']],
    ['moon', 'What a 16:8 day looks like', 'Much of it can be overnight', ['If you finish your evening meal at 8pm and have a late breakfast at noon, that is 16 hours, and you sleep through most of it.']],
    ['heart', 'When to stop', 'If you don\\'t feel right', ['It is common to feel hungry at first, and some people get headaches. If you feel weak, anxious or irritable, or can\\'t concentrate or do your usual things, stop fasting and talk to your GP.']],
    ['person', 'Not for everyone', 'When to talk to your GP first', ['Fasting isn\\'t recommended if you\\'re under 18, an older adult or underweight, if you\\'re pregnant or breastfeeding, or if you have or have had an eating disorder. If you have a health condition or take medicine, talk to your GP first.', 'If food is becoming hard to think about, Beat\\'s helplines are free on weekdays from 3pm to 8pm: 0808 801 0677 in England, 0808 801 0432 in Scotland, 0808 801 0433 in Wales and 0808 801 0434 in Northern Ireland.']]
  ];
  function renderTips() {
    $('#tips').innerHTML = TIPS.map(function (t, i) { return '<button type="button" class="fs-tiprow" data-tip="' + i + '"><span class="ic">' + icon(t[0]) + '</span><span><b>' + esc(t[1]) + '</b><small>' + esc(t[2]) + '</small></span>' + icon('forward') + '</button>'; }).join('');
    $$('#tips [data-tip]').forEach(function (b) { b.onclick = function () { var t = TIPS[+b.getAttribute('data-tip')]; $('#tp-t').textContent = t[1]; $('#tp-body').innerHTML = t[3].map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '<p class="src">General guidance, not medical advice.</p>'; UI.sheet('sh-tip'); }; });
  }

  /* ---------- this week and the figures ---------- */
  function fastOn(k) { var list = S.fasts.filter(function (f) { return ymd(new Date(f.e)) === k; }); return list.sort(function (a, b) { return (b.e - b.s) - (a.e - a.s); })[0] || null; }
  function renderWeek() {
    var today = new Date(), mon = new Date(today); mon.setHours(12, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
    var html = '', n = 0, top = 24;
    for (var i = 0; i < 7; i++) {
      var d = new Date(mon); d.setDate(mon.getDate() + i); var k = ymd(d), f = fastOn(k), len = f ? (f.e - f.s) / HR : 0, isToday = k === ymd(); if (f && len >= f.goal) n++;
      var runNow = isToday && S.run ? (Date.now() - S.run.s) / HR : 0, show = Math.max(len, runNow);
      html += '<div class="fs-day"><b>' + (show ? Math.floor(show) + 'h' : '') + '</b><div class="bar"><span class="goal" style="bottom:' + (S.plan / top * 100) + '%"></span>' + (show ? '<i class="' + (f && len < f.goal && !runNow ? 'miss' : '') + '" style="height:' + Math.min(100, show / top * 100) + '%"></i>' : '') + '</div><small class="' + (isToday ? 'today' : '') + '">' + d.toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</small></div>';
    }
    $('#week').innerHTML = html; $('#wk-s').textContent = n ? n + ' of ' + S.weekly + ' this week' : 'Goal ' + S.weekly + ' this week';
  }
  // Weeks with as many fasts at their goal as they set themselves (22 December 2026). No days in a row here: fasting is so
  // many times a week, and an app must never push anyone to eat less every single day. A week goes by its Monday.
  function monday(t) { var d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); }
  function goalWeeks() { var by = {}, seen = {}; S.fasts.forEach(function (f) { var k = ymd(new Date(f.e)), w = monday(f.e); if (f.e - f.s >= f.goal * HR && !seen[k]) { seen[k] = 1; by[w] = (by[w] || 0) + 1; } }); return by; }
  function weekGoal() { var by = goalWeeks(); return Object.keys(by).filter(function (w) { return by[w] >= S.weekly; }).length; }
  function renderFigs() {
    var list = S.fasts, total = list.length, avg = total ? list.reduce(function (s, f) { return s + f.e - f.s; }, 0) / total : 0, best = list.reduce(function (m, f) { return Math.max(m, f.e - f.s); }, 0);
    var wg = weekGoal(); $('#figs').parentElement.hidden = !total; // nothing to count before the first fast
    $('#figs').innerHTML = '<div class="fs-fig"><b>' + wg + '</b><span>' + (wg === 1 ? 'week' : 'weeks') + ' at goal</span></div><div class="fs-fig"><b>' + (total ? hrs(avg) : '–') + '</b><span>average fast</span></div><div class="fs-fig"><b>' + (total ? hrs(best) : '–') + '</b><span>longest</span></div>';
  }

  /* ---------- plans ---------- */
  var PL = 16;
  function openPlan() { PL = S.run ? S.run.goal : S.plan; $('#pl-own').value = planOf(PL) ? '' : PL; paintPlans(); UI.sheet('sh-plan'); }
  function paintPlans() {
    $('#pl-list').innerHTML = PLANS.concat(longOne() === WAS[0] ? [WAS] : []).map(function (p) { return '<button class="fs-pl' + (p[0] === PL ? ' on' : '') + '" type="button" data-h="' + p[0] + '"><b>' + p[1] + '</b><span>' + p[2] + '</span><small>' + p[3] + '</small></button>'; }).join('');
    $$('#pl-list [data-h]').forEach(function (b) { b.onclick = function () { PL = +b.getAttribute('data-h'); $('#pl-own').value = ''; paintPlans(); }; });
    $('#pl-note').innerHTML = '<p class="fs-note">' + (PL > MOST ? 'Fasts over ' + MOST + ' hours are not offered here now. Yours stays until you pick another. Talk to your GP about long fasts.' : 'Fasting isn\\'t recommended if you\\'re under 18, pregnant or breastfeeding, or have or have had an eating disorder. If you have a health condition or take medicine, talk to your GP first.') + '</p>';
  }
  $('#pl-own').addEventListener('input', function () { var v = parseInt(this.value, 10); if (v >= 10 && (v <= MOST || v === longOne())) { PL = v; paintPlans(); } });
  $('#pl-cancel').onclick = function () { UI.close('sh-plan'); };
  $('#pl-save').onclick = function () {
    var own = $('#pl-own').value; if (own && !(+own >= 10 && (+own <= MOST || +own === longOne()))) { UI.need('#pl-own', 'Pick 10 to 20 hours'); return; }
    S.plan = PL; if (S.run) { S.run.goal = PL; chimed = Date.now() - S.run.s >= PL * HR; } save(); UI.close('sh-plan'); renderHome(); UI.toast('Plan: ' + planName(PL));
  };
  $('#plan-btn').onclick = openPlan;

  /* ---------- moving the start ---------- */
  $('#st-btn').onclick = function () {
    if (!S.run) return;
    $('#tm-in').value = local(S.run.s); $('#tm-in').max = local(Date.now());
    $('#tm-quick').innerHTML = [['now', 'Now'], [-30, '30 min ago'], [-60, 'An hour ago'], [-120, '2 hours ago']].map(function (q) { return '<button class="ui-chip" type="button" data-q="' + q[0] + '">' + q[1] + '</button>'; }).join('');
    $$('#tm-quick [data-q]').forEach(function (b) { b.onclick = function () { var q = b.getAttribute('data-q'); $('#tm-in').value = local(Date.now() + (q === 'now' ? 0 : +q * MIN)); $$('#tm-quick .ui-chip').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    UI.sheet('sh-time');
  };
  $('#tm-cancel').onclick = function () { UI.close('sh-time'); };
  $('#tm-save').onclick = function () {
    var t = fromLocal($('#tm-in').value);
    if (!isFinite(t)) { UI.need('#tm-in', 'Pick when you started'); return; }
    if (t > Date.now()) { UI.need('#tm-in', 'That is in the future'); return; }
    if (Date.now() - t > 48 * HR) { UI.need('#tm-in', 'That is over two days ago'); return; }
    if (!S.run) { UI.close('sh-time'); return; } // the start was undone while this sheet was open
    S.run.s = t; chimed = Date.now() - t >= S.run.goal * HR; save(); UI.close('sh-time'); renderHome(); UI.toast('Started at ' + when(t));
  };

  /* ---------- ending, and editing a past fast ---------- */
  var EN = { f: null, feel: '' };
  function openEnd(f) {
    EN = { f: f, feel: f ? f.feel || '' : '' };
    var s = f ? f.s : S.run.s, e = f ? f.e : Date.now(), goal = f ? f.goal : S.run.goal;
    $('#en-t').textContent = f ? (f.id === 'new' ? 'Add a fast' : 'Edit fast') : 'End fast';
    $('#en-cancel').textContent = f ? 'Cancel' : 'Keep going';
    $('#en-st').value = local(s); $('#en-en').value = local(e); $('#en-note').value = f ? f.note || '' : '';
    $('#en-del-w').hidden = !f || f.id === 'new';
    paintEnd(goal); paintFeel(); UI.sheet('sh-end');
  }
  function paintEnd(goal) {
    var s = fromLocal($('#en-st').value), e = fromLocal($('#en-en').value), len = e - s, g = goal || (EN.f ? EN.f.goal : S.run ? S.run.goal : S.plan), hit = len >= g * HR;
    $('#en-art').innerHTML = hit ? trophyArt() : '';
    $('#en-big').textContent = isFinite(len) && len > 0 ? hrs(len) : '–';
    $('#en-cap').textContent = !(len > 0) ? 'Ended must be after started' : hit ? 'You hit your ' + planName(g) + ' goal.' : 'Your goal was ' + planName(g) + '. Every fast counts.';
  }
  function paintFeel() {
    $('#en-feel').innerHTML = FEEL.map(function (x) { return '<button type="button" data-f="' + x[0] + '" class="' + (EN.feel === x[0] ? 'on' : '') + '">' + faces(x[0]) + x[1] + '</button>'; }).join('');
    $$('#en-feel [data-f]').forEach(function (b) { b.onclick = function () { EN.feel = EN.feel === b.getAttribute('data-f') ? '' : b.getAttribute('data-f'); paintFeel(); }; });
  }
  $('#en-st').addEventListener('input', function () { paintEnd(); }); $('#en-en').addEventListener('input', function () { paintEnd(); });
  $('#en-cancel').onclick = function () { UI.close('sh-end'); };
  $('#en-save').onclick = function () {
    var s = fromLocal($('#en-st').value), e = fromLocal($('#en-en').value);
    if (!isFinite(s) || !isFinite(e) || e <= s) { UI.need('#en-en', 'Ended must be after started'); return; }
    if (e > Date.now() + MIN) { UI.need('#en-en', 'That is in the future'); return; }
    if (e - s > 72 * HR) { UI.need('#en-st', 'That is over three days: check the times'); return; }
    var f = EN.f && EN.f.id !== 'new' ? EN.f : null;
    if (!f) { f = { id: uid(), goal: EN.f ? EN.f.goal : S.run.goal }; S.fasts.push(f); }
    f.s = s; f.e = e; f.feel = EN.feel; f.note = $('#en-note').value.trim();
    var wasRun = !EN.f; if (wasRun) S.run = null;
    save(); UI.close('sh-end'); renderHome(); if (UI.top() === 'hist') renderHist();
    UI.toast(wasRun ? 'Fast saved: ' + hrs(e - s) : 'Saved', wasRun ? { undo: function () { S.fasts = S.fasts.filter(function (x) { return x !== f; }); S.run = { s: s, goal: f.goal }; save(); renderHome(); } } : undefined);
  };
  $('#en-del').onclick = function () { var f = EN.f; UI.close('sh-end'); removeFast(f.id); };
  function removeFast(id) {
    var i = S.fasts.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var f = S.fasts[i];
    S.fasts.splice(i, 1); save(); renderHome(); if (UI.top() === 'hist') renderHist();
    UI.toast('Fast deleted', { undo: function () { S.fasts.push(f); save(); renderHome(); if (UI.top() === 'hist') renderHist(); } });
  }

  /* ---------- history ---------- */
  // the six figures, and this month against last
  function longestRun() {
    var best = 0, run = 0, d = new Date(); d.setDate(d.getDate() - 400);
    for (var i = 0; i <= 400; i++) { var f = fastOn(ymd(d)); if (f && f.e - f.s >= f.goal * HR * .9) { run++; best = Math.max(best, run); } else if (ymd(d) !== ymd()) run = 0; d.setDate(d.getDate() + 1); }
    return best;
  }
  function renderHistFigs() {
    var list = S.fasts, n = list.length, tot = list.reduce(function (s, f) { return s + f.e - f.s; }, 0), longest = list.reduce(function (m, f) { return Math.max(m, f.e - f.s); }, 0);
    var wg = weekGoal(); $('#h-figs').hidden = !n;
    $('#h-figs').innerHTML = [[n, 'fasts'], [Math.round(tot / HR) + 'h', 'fasted in all'], [n ? hrs(tot / n) : '–', 'average'], [n ? hrs(longest) : '–', 'longest'], [(goalWeeks()[monday(Date.now())] || 0) + ' of ' + S.weekly, 'this week'], [wg, (wg === 1 ? 'week' : 'weeks') + ' at goal']].map(function (x) { return '<div class="fs-fig"><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('');
    var now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime(), m1 = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime();
    var a = list.filter(function (f) { return f.e >= m0; }), b = list.filter(function (f) { return f.e >= m1 && f.e < m0; });
    var avg = function (l) { return l.reduce(function (s, f) { return s + f.e - f.s; }, 0) / l.length; };
    $('#h-cmp').innerHTML = a.length && b.length ? 'This month your fasts average <b>' + hrs(avg(a)) + '</b>, ' + (avg(a) >= avg(b) ? 'longer than' : 'shorter than') + ' last month\\'s ' + hrs(avg(b)) + '.' : '';
  }
  // when you fasted, day by day on a 24-hour clock
  function renderWhen() {
    var W = 330, Hh = 200, L = 34, T = 6, B = 20, n = 14, cw = (W - L - 4) / n, y = function (m) { return T + m / 1440 * (Hh - T - B); }, now = Date.now();
    var all = S.fasts.slice(); if (S.run) all.push({ s: S.run.s, e: now, run: 1 });
    var svg = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="When you fasted over the last 14 days">';
    [0, 360, 720, 1080, 1440].forEach(function (m) { svg += '<line x1="' + L + '" x2="' + W + '" y1="' + y(m).toFixed(1) + '" y2="' + y(m).toFixed(1) + '" style="stroke:var(--line)" stroke-dasharray="2 4"/><text x="' + (L - 6) + '" y="' + (y(m) + 3.5).toFixed(1) + '" text-anchor="end" style="fill:var(--ink3);font:500 10px var(--ui-font)">' + pad(m / 60) + ':00</text>'; });
    for (var i = 0; i < n; i++) {
      var d = new Date(now - (n - 1 - i) * DAY); d.setHours(0, 0, 0, 0); var a = d.getTime(), b = a + DAY, x = L + i * cw + cw * .2, bw = cw * .6;
      svg += '<rect x="' + x.toFixed(1) + '" y="' + y(0).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + (y(1440) - y(0)).toFixed(1) + '" rx="' + (bw / 2).toFixed(1) + '" style="fill:color-mix(in srgb, var(--eat) 22%, transparent)"/>';
      all.forEach(function (f) { var s1 = Math.max(f.s, a), e1 = Math.min(f.e, b); if (e1 <= s1) return; svg += '<rect x="' + x.toFixed(1) + '" y="' + y((s1 - a) / MIN).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(2, y((e1 - a) / MIN) - y((s1 - a) / MIN)).toFixed(1) + '" rx="' + Math.min(bw / 2, 4).toFixed(1) + '" style="fill:var(--ember)"' + (f.run ? ' opacity=".7"' : '') + '/>'; });
      svg += '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (Hh - 4) + '" text-anchor="middle" style="fill:' + (i === n - 1 ? 'var(--accent)' : 'var(--ink3)') + ';font:600 10px var(--ui-font)">' + d.toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</text>';
    }
    $('#h-when').innerHTML = svg + '</svg><div class="fs-lg"><span><i style="background:var(--ember)"></i>Fasting</span><span><i style="background:color-mix(in srgb, var(--eat) 40%, transparent)"></i>Eating</span></div>';
  }
  // milestones, each with our own badge
  var BADGES = [['n1', 'First fast', 1, 'n'], ['n5', '5 fasts', 5, 'n'], ['n10', '10 fasts', 10, 'n'], ['n25', '25 fasts', 25, 'n'], ['n50', '50 fasts', 50, 'n'], ['n100', '100 fasts', 100, 'n'], ['w1', 'A week at your goal', 1, 'w'], ['w4', '4 weeks at your goal', 4, 'w'], ['h18', 'An 18-hour fast', 18, 'l'], ['h24', 'A 24-hour fast', 24, 'l'], ['t100', '100 hours in all', 100, 't'], ['t500', '500 hours in all', 500, 't']];
  function badgeArt(id, on) {
    var col = { n: '#ff6b3d', w: '#ffb347', l: '#e2492a', t: '#4cc38a' }[id[0] === 'h' ? 'l' : id[0]] || '#ff6b3d', num = id.replace(/\\D/g, '');
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l5.6 4.1 6.9-.4 2.3 6.5 5.6 4.1-2.1 6.6 2.1 6.6-5.6 4.1-2.3 6.5-6.9-.4L24 45l-5.6-4.1-6.9.4-2.3-6.5-5.6-4.1 2.1-6.6-2.1-6.6 5.6-4.1 2.3-6.5 6.9.4z" fill="' + col + '"/><circle cx="24" cy="24" r="13" fill="' + (on ? '#fff' : '#f4efe6') + '" opacity=".92"/>' +
      (id[0] === 'w' ? '<path d="M24 14c.6 3 4.5 5 4.5 9.6A4.5 4.5 0 0 1 24 28a4.5 4.5 0 0 1-4.5-4.4c0-2.2 1.2-3.6 2.2-4.7.2 1.4.8 2.2 1.8 2.6-.4-3.2.5-6.3.5-7.5z" fill="' + col + '"/><text x="24" y="35" text-anchor="middle" style="font:800 7px var(--ui-font)" fill="' + col + '">' + num + 'w</text>'
        : '<text x="24" y="' + (num.length > 2 ? 28 : 29) + '" text-anchor="middle" style="font:800 ' + (num.length > 2 ? 11 : 14) + 'px var(--ui-font)" fill="' + col + '">' + num + (id[0] === 'h' || id[0] === 't' ? 'h' : '') + '</text>') + '</svg>';
  }
  function renderBadges() {
    var n = S.fasts.length, best = Math.max(weekGoal(), Math.floor(longestRun() / 7)), longest = S.fasts.reduce(function (m, f) { return Math.max(m, f.e - f.s); }, 0) / HR, tot = S.fasts.reduce(function (s, f) { return s + f.e - f.s; }, 0) / HR, got = 0;
    var shown = BADGES.filter(function (b) { return b[0] !== 'h24' || longest >= 24; }); // not something to aim for: only for whoever has it
    $('#h-bd').innerHTML = shown.map(function (b) {
      var v = b[3] === 'n' ? n : b[3] === 'w' ? best : b[3] === 'l' ? longest : tot, on = v >= b[2]; if (on) got++;
      return '<div class="fs-bd' + (on ? '' : ' no') + '">' + badgeArt(b[0], on) + '<b>' + esc(b[1]) + '</b><small>' + (on ? 'Done' : (b[3] === 'l' ? 'Longest ' + Math.floor(v) + 'h' : Math.floor(v) + ' of ' + b[2])) + '</small></div>';
    }).join('');
    $('#h-bd-s').textContent = got + ' of ' + shown.length;
  }
  // weight alongside the fasts
  var wtText = function (kg) { if (S.unit === 'lb') return (Math.round(kg * 2.20462 * 10) / 10) + ' lb'; if (S.unit === 'st') { var lb = Math.round(kg * 2.20462); return Math.floor(lb / 14) + ' st ' + (lb % 14) + ' lb'; } return (Math.round(kg * 10) / 10) + ' kg'; };
  function renderWeight() {
    var el = $('#wt'); if (!el) return;
    var list = S.weights.slice().sort(function (a, b) { return a.t - b.t; });
    if (!list.length) { el.innerHTML = '<p class="fs-none" style="padding:6px 4px">Log your weight now and then to see it alongside your fasts.</p>'; return; }
    var last = list[list.length - 1], first = list[0], ch = last.kg - first.kg;
    el.innerHTML = '<div class="fs-wtop"><b>' + wtText(last.kg) + '</b><span class="' + (ch < 0 ? 'dn' : '') + '">' + (list.length > 1 ? (ch < 0 ? '−' : ch > 0 ? '+' : '') + wtText(Math.abs(ch)).replace(/^0 st /, '') + ' since ' + new Date(first.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Your first weight') + '</span></div><div id="wt-line"></div>' +
      '<div class="fs-wlist">' + list.slice(-4).reverse().map(function (w) { return '<button type="button" class="fs-wrow" data-w="' + w.id + '"><b>' + wtText(w.kg) + '</b><span>' + dayName(w.t) + '</span></button>'; }).join('') + '</div>';
    if (list.length > 1) UI.line($('#wt-line'), { points: list.map(function (w) { return { t: w.t, v: S.unit === 'kg' ? w.kg : w.kg * 2.20462 }; }), height: 110, fmt: function (v) { return S.unit === 'kg' ? Math.round(v * 10) / 10 + ' kg' : Math.round(v) + ' lb'; } });
    $$('#wt [data-w]').forEach(function (b) { b.onclick = function () { openWeight(S.weights.filter(function (x) { return x.id === b.getAttribute('data-w'); })[0]); }; });
  }
  var WT = null;
  function openWeight(w) {
    WT = w || null; var kg = w ? w.kg : (S.weights.slice().sort(function (a, b) { return b.t - a.t; })[0] || {}).kg || '';
    $('#wt-t').textContent = w ? 'Edit weight' : 'Log weight';
    var lb = kg ? Math.round(kg * 2.20462 * 10) / 10 : '';
    $('#wt-in').innerHTML = S.unit === 'st' ? '<input enterkeyhint="done" class="small" id="wt-a" type="number" inputmode="numeric" min="3" max="50" value="' + (kg ? Math.floor(Math.round(lb) / 14) : '') + '"><span>st</span><input enterkeyhint="done" class="small" id="wt-b" type="number" inputmode="decimal" min="0" max="13.9" step="0.1" value="' + (kg ? Math.round(lb) % 14 : '') + '"><span>lb</span>'
      : '<input enterkeyhint="done" id="wt-a" type="number" inputmode="decimal" step="0.1" min="20" max="' + (S.unit === 'lb' ? 700 : 320) + '" value="' + (kg ? (S.unit === 'lb' ? lb : Math.round(kg * 10) / 10) : '') + '"><span>' + S.unit + '</span>';
    $('#wt-when').value = ymd(w ? new Date(w.t) : new Date()); $('#wt-when').max = ymd(); $('#wt-del-w').hidden = !w;
    UI.sheet('sh-wt');
  }
  $('#wt-save').onclick = function () {
    var a = parseFloat($('#wt-a').value), b = $('#wt-b') ? parseFloat($('#wt-b').value) || 0 : 0, kg = S.unit === 'st' ? (a * 14 + b) / 2.20462 : S.unit === 'lb' ? a / 2.20462 : a;
    if (!(kg >= 20 && kg <= 320)) { UI.need('#wt-a', 'Type your weight'); return; }
    var d = $('#wt-when').value, t = d ? new Date(d + 'T12:00').getTime() : Date.now(); if (!isFinite(t) || t > Date.now() + DAY) t = Date.now();
    if (WT) { WT.kg = Math.round(kg * 100) / 100; WT.t = t; } else S.weights.push({ id: uid(), t: t, kg: Math.round(kg * 100) / 100 });
    save(); UI.close('sh-wt'); renderWeight(); UI.toast('Weight saved: ' + wtText(kg));
  };
  $('#wt-del').onclick = function () { var w = WT; S.weights = S.weights.filter(function (x) { return x !== w; }); save(); UI.close('sh-wt'); renderWeight(); UI.toast('Weight deleted', { undo: function () { S.weights.push(w); save(); renderWeight(); } }); };
  $('#wt-add').onclick = function () { openWeight(null); };

  function renderHist() {
    var list = S.fasts.slice().sort(function (a, b) { return b.e - a.e; });
    $('#h-sub').textContent = list.length ? 'Since ' + new Date(list[list.length - 1].s).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'Your fasts show here';
    renderHistFigs(); renderWhen(); renderBadges(); renderWeight();
    var items = [], hit = 0, days = 0;
    for (var i = 29; i >= 0; i--) { var d = new Date(Date.now() - i * DAY), k = ymd(d), f = fastOn(k), len = f ? (f.e - f.s) / HR : 0; if (f) { days++; if (len >= f.goal) hit++; } items.push({ label: d.toLocaleDateString('en-GB', { day: 'numeric' }), v: len, parts: [{ v: 1, color: f && len < f.goal ? 'color-mix(in srgb, var(--ink) 30%, transparent)' : 'var(--ember)' }] }); }
    UI.bars($('#h30'), { items: items, goal: S.plan, goalLabel: planName(S.plan), fmt: function (v) { return Math.round(v * 10) / 10 + 'h'; }, height: 130, every: 5 });
    $('#h30-s').textContent = days ? hit + ' of ' + days + ' reached the goal' : '';
    if (!list.length) { $('#h-list').innerHTML = '<div class="fs-none">Nothing yet. Start a fast from the timer, or add one you did with +.</div>'; return; }
    $('#h-list').innerHTML = list.map(function (f) {
      var len = f.e - f.s, fr = Math.min(1, len / (f.goal * HR)), C = 2 * Math.PI * 15;
      return '<div class="ui-swipe fs-sw" data-id="' + f.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row fs-row" type="button" data-f="' + f.id + '"><svg class="mini" viewBox="0 0 38 38" aria-hidden="true"><circle cx="19" cy="19" r="15" fill="none" stroke="var(--fill)" stroke-width="4"/><circle cx="19" cy="19" r="15" fill="none" stroke="' + (fr >= 1 ? 'var(--ember)' : 'var(--ink3)') + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (C * fr).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 19 19)"/></svg><span class="m"><b>' + dayName(f.e) + '</b><small>' + hm(f.s) + ' to ' + hm(f.e) + ', goal ' + esc(planName(f.goal)) + (f.feel ? ', felt ' + f.feel : '') + '</small></span><span class="d">' + hrs(len) + '</span></button></div>';
    }).join('');
    $$('#h-list [data-f]').forEach(function (b) { b.onclick = function () { openEnd(S.fasts.filter(function (x) { return x.id === b.getAttribute('data-f'); })[0]); }; });
    $$('#h-list .fs-sw').forEach(function (w) { UI.swipeRow(w, function () { removeFast(w.getAttribute('data-id')); }); });
  }
  $('#h-add').innerHTML = icon('add');
  $('#h-add').onclick = function () { var e = new Date(); e.setHours(12, 0, 0, 0); if (e > Date.now()) e.setDate(e.getDate() - 1); openEnd({ id: 'new', s: e.getTime() - S.plan * HR, e: e.getTime(), goal: S.plan }); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#s-plan-v').textContent = planName(S.plan); $('#s-wk').textContent = S.weekly;
    var sw = $('#s-sound'); sw.setAttribute('aria-checked', S.sound ? 'true' : 'false'); sw.classList.toggle('on', S.sound);
    $$('#s-unit [data-u]').forEach(function (b) { var on = b.getAttribute('data-u') === S.unit; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = function () { S.unit = b.getAttribute('data-u'); save(); renderSet(); }; });
  }
  $('#s-plan').onclick = openPlan;
  $('#s-wk-m').innerHTML = icon('minus'); $('#s-wk-p').innerHTML = icon('add');
  $('#s-wk-m').onclick = function () { S.weekly = Math.max(1, S.weekly - 1); save(); renderSet(); };
  $('#s-wk-p').onclick = function () { S.weekly = Math.min(7, S.weekly + 1); save(); renderSet(); };
  $('#s-sound').onclick = function () { S.sound = !S.sound; save(); renderSet(); };
  $('#s-copy').onclick = function () {
    var rows = ['Started,Ended,Hours,Goal,Felt,Note'].concat(S.fasts.slice().sort(function (a, b) { return a.s - b.s; }).map(function (f) { return local(f.s).replace('T', ' ') + ',' + local(f.e).replace('T', ' ') + ',' + (Math.round((f.e - f.s) / HR * 10) / 10) + ',' + f.goal + ',' + (f.feel || '') + ',"' + (f.note || '').replace(/"/g, "'") + '"'; }));
    UI.copy(rows.join('\\n'), 'Copied ' + S.fasts.length + ' fasts');
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S.fasts = []; S.run = null; S.water = {}; S.weights = []; save(); renderSet(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderSet(); renderHome(); } });
  };


  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is worked out from the times you put in. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }
  $('#s-src').onclick = openSources;

  /* ---------- moving around ---------- */
  $$('[data-hist]').forEach(function (b) { b.innerHTML = icon('history'); b.onclick = function () { UI.push('hist'); renderHist(); }; });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  renderTips(); renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};