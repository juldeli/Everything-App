var e=`<!doctype html>
<!-- NAME: Baby
IDEA: One tap logs a feed, a sleep or a nappy; it times the breast side and the nap, and shows when the next feed and nap are likely.
SHORT: Feeds, sleeps and nappies
PALETTE: #fbf7f2, #e8673a, #ffffff, #22252e, #5b6cd8
MODEL: Huckleberry, Baby Tracker - Newborn Log, Baby+ -->
<html lang="en" data-seed="#e8673a" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fbf7f2">
<title>Baby</title>
<script type="application/json" id="ui-features">
[
{
"id": "next",
"label": "Coming up",
"say": "When the next feed and nap are likely",
"icon": "clock",
"hide": "#next"
},
{
"id": "pump",
"label": "Pumping",
"say": "Log how much from each side",
"icon": "drop",
"hide": "[data-tile=pump]"
},
{
"id": "ribbon",
"label": "The day at a glance",
"say": "Feeds, sleeps and nappies along twenty-four hours",
"icon": "clock",
"hide": "#ribbon"
},
{
"id": "ins",
"label": "Insights",
"say": "Seven days of sleep and feeds, and a weight line",
"icon": "chart",
"hide": "[aria-label=Insights]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --feed: #ef7a3c; --bottle: #e0567a; --sleep: #5b6cd8; --nappy: #f0b429; --pump: #9a68d4; --solid: #3f9e64; --med: #2a9aa6; --temp: #d9534f; --grow: #7a9a3a;
  --lift: 0 1px 2px rgba(34, 37, 46, .05), 0 10px 26px rgba(34, 37, 46, .07); }
:root:not([data-dark]) { --bg: #fbf7f2; }
.bb-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }

/* the top: the baby, their age, and two buttons */
.bb-top { display: flex; align-items: center; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.bb-av { width: 52px; height: 52px; border-radius: 50%; flex: none; display: grid; place-items: center; background: linear-gradient(140deg, #ffd9c2, #ffb48f); color: #8a3a16; font: 800 22px/1 var(--ui-display); box-shadow: inset 0 0 0 3px #fff, 0 6px 16px -6px rgba(232, 103, 58, .55); }
.bb-who { flex: 1; min-width: 0; }
.bb-who h1 { margin: 0; font: 800 26px/30px var(--ui-display); letter-spacing: -0.02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bb-who p { margin: 1px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bb-rb { width: 42px; height: 42px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.bb-rb:active { transform: scale(.9); transition-duration: 60ms; }
.bb-rb svg.ui-i { width: 21px; height: 21px; }

/* what's likely next: a band with a dawn-to-night sky drawn behind it */
.bb-next { position: relative; margin: 16px var(--side) 0; border-radius: 26px; overflow: hidden; color: #fff; background: #2c3570; isolation: isolate; padding: 16px 18px 16px; }
.bb-next svg.sky { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.bb-next h2 { margin: 0 0 10px; font: 700 15px/20px var(--ui-font); color: rgba(255, 255, 255, .78); }
.bb-nx { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.bb-nx > div { min-width: 0; }
.bb-nx b { display: block; font: 800 30px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.bb-nx small { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: rgba(255, 255, 255, .8); }
.bb-nx .k { display: flex; align-items: center; gap: 6px; font: 600 14px/18px var(--ui-font); color: rgba(255, 255, 255, .92); margin-bottom: 4px; }
.bb-nx .k svg { width: 17px; height: 17px; }
.bb-next .note { margin: 12px 0 0; font: 500 12px/16px var(--ui-font); color: rgba(255, 255, 255, .62); }

/* the big tiles: one tap starts or logs */
.bb-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px var(--side) 0; }
.bb-tile { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-height: 112px; padding: 14px 14px 12px; border-radius: 24px; background: var(--tc); color: #fff; text-align: left; box-shadow: 0 10px 22px -14px var(--tc); }
.bb-tile:active { transform: scale(.97); transition-duration: 60ms; }
.bb-tile.dark { color: #3a2a00; }
.bb-tile .ic { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: rgba(255, 255, 255, .22); margin-bottom: auto; }
.bb-tile.dark .ic { background: rgba(255, 255, 255, .45); }
.bb-tile .ic svg { width: 22px; height: 22px; }
.bb-tile b { font: 800 19px/23px var(--ui-display); letter-spacing: -0.01em; margin-top: 10px; }
.bb-tile small { font: 600 13px/17px var(--ui-font); opacity: .86; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.bb-tile .art { position: absolute; right: -10px; top: -8px; width: 86px; height: 86px; opacity: .18; pointer-events: none; }
.bb-tile.run { animation: bb-breathe 2.4s ease-in-out infinite; }
.bb-tile.run small { opacity: 1; font-variant-numeric: tabular-nums; }
.bb-tile .live { position: absolute; right: 12px; top: 14px; display: flex; align-items: center; gap: 5px; font: 700 12px/1 var(--ui-font); padding: 5px 8px; border-radius: 999px; background: rgba(255, 255, 255, .26); }
.bb-tile .live i { width: 7px; height: 7px; border-radius: 50%; background: #fff; }
@keyframes bb-breathe { 50% { box-shadow: 0 10px 30px -10px var(--tc); filter: saturate(1.15); } }
@media (prefers-reduced-motion: reduce) { .bb-tile.run { animation: none; } }

/* today's numbers, straight on the page */
.bb-sec { margin-top: 28px; }
.bb-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; gap: 10px; }
.bb-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.bb-sh span, .bb-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); white-space: nowrap; }
.bb-sh button { color: var(--accent); font-weight: 600; }
.bb-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); }
.bb-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.bb-fig span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.bb-fig i { display: block; width: 22px; height: 4px; border-radius: 2px; background: var(--fc); margin-bottom: 8px; }

/* the day: a ribbon of 24 hours, then the list */
.bb-day { display: flex; align-items: center; justify-content: space-between; padding: 0 var(--side); }
.bb-day .ui-iconbtn { width: 36px; height: 36px; }
.bb-ribbon { margin: 0 var(--side) 14px; }
.bb-ribbon svg { display: block; width: 100%; height: 46px; }
.bb-list { margin: 0 var(--side); border-radius: 22px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.bb-ev { display: flex; align-items: center; gap: 12px; padding: 11px 14px; background: var(--surface); width: 100%; text-align: left; color: var(--ink); }
.bb-ev .dot { width: 34px; height: 34px; border-radius: 11px; flex: none; display: grid; place-items: center; color: #fff; background: var(--tc); }
.bb-ev .dot svg { width: 19px; height: 19px; }
.bb-ev .m { flex: 1; min-width: 0; }
.bb-ev .m b { display: block; font: 600 16px/21px var(--ui-font); }
.bb-ev .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bb-ev time { font: 600 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; flex: none; }
.bb-sw + .bb-sw .bb-ev { box-shadow: inset 0 .5px 0 var(--line); }
.bb-none { padding: 18px var(--side); color: var(--ink2); font: 500 15px/20px var(--ui-font); }

/* first open: inside the page, never a covering sheet */
.bb-first { padding: 10px var(--side) 0; text-align: center; }
.bb-first .art { width: 220px; height: 170px; margin: 6px auto 0; display: block; }
.bb-first h2 { margin: 10px 0 6px; font: 800 26px/31px var(--ui-display); letter-spacing: -0.02em; }
.bb-first p { margin: 0 auto 18px; max-width: 300px; color: var(--ink2); font: 500 16px/22px var(--ui-font); }
.bb-first label { display: block; text-align: left; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin: 12px 0 6px; }

/* sheets */
.bb-big { text-align: center; font: 800 52px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; margin: 6px 0 2px; }
.bb-cap { text-align: center; color: var(--ink2); font: 500 14px/19px var(--ui-font); margin: 0 0 14px; }
.bb-sides { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 6px; }
.bb-side { height: 132px; border-radius: 26px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; background: var(--fill); color: var(--ink); position: relative; }
.bb-side b { font: 800 30px/1 var(--ui-display); }
.bb-side small { font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink2); }
.bb-side.on { background: var(--feed); color: #fff; box-shadow: 0 12px 26px -12px var(--feed); }
.bb-side.on small { color: rgba(255, 255, 255, .9); }
.bb-side .last { position: absolute; top: 10px; font: 700 11px/1 var(--ui-font); padding: 4px 8px; border-radius: 999px; background: color-mix(in srgb, var(--feed) 16%, transparent); color: var(--feed); }
.bb-side.on .last { background: rgba(255, 255, 255, .25); color: #fff; }
.bb-amt { display: flex; align-items: center; justify-content: center; gap: 18px; margin: 4px 0 12px; }
.bb-amt .ui-iconbtn { width: 52px; height: 52px; border-radius: 50%; background: var(--fill); }
.bb-amt b { min-width: 120px; text-align: center; font: 800 46px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.03em; }
.bb-amt b small { font-size: 18px; font-weight: 700; color: var(--ink2); margin-left: 4px; }
.bb-nap { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.bb-nap button { height: 116px; border-radius: 24px; background: var(--fill); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font: 700 16px/20px var(--ui-font); color: var(--ink); }
.bb-nap button svg { width: 40px; height: 40px; }
.bb-nap button:active { transform: scale(.96); transition-duration: 60ms; }
.bb-row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.bb-lab { display: block; margin: 14px 0 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bb-more { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.bb-more button { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 20px; background: var(--fill); text-align: left; font: 600 16px/20px var(--ui-font); color: var(--ink); }
.bb-more button .dot { width: 36px; height: 36px; border-radius: 12px; display: grid; place-items: center; background: var(--tc); color: #fff; flex: none; }
.bb-more button .dot svg { width: 20px; height: 20px; }
.bb-warn { margin: 12px 0 0; padding: 12px 14px; border-radius: 16px; background: color-mix(in srgb, var(--temp) 12%, transparent); color: var(--ink); font: 500 14px/19px var(--ui-font); }
.bb-warn b { color: var(--temp); }

/* insights */
.bb-panel { margin: 0 var(--side); padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.bb-week svg { display: block; width: 100%; }
.bb-legend { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 10px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.bb-legend span { display: flex; align-items: center; gap: 6px; }
.bb-legend i { width: 10px; height: 10px; border-radius: 3px; background: var(--c); }
.bb-seg { padding: 0 var(--side); margin-bottom: 12px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen" id="home">
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title" id="navt">Today</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-ins aria-label="Insights"></button><button class="ui-navbtn" type="button" data-settings aria-label="Settings"></button></div>
    </header>
    <div class="ui-scroll">
      <div class="bb-in">
        <div id="home-body">
          <div class="bb-top"><span class="bb-av" id="av"></span><div class="bb-who"><h1 id="name"></h1><p id="age"></p></div><button class="bb-rb" type="button" data-ins aria-label="Insights"></button><button class="bb-rb" type="button" data-settings aria-label="Settings"></button></div>
          <div class="bb-next" id="next"></div>
          <div class="bb-tiles" id="tiles"></div>
          <div class="bb-sec"><div class="bb-sh"><h2 id="sum-t">Today</h2><span id="sum-s"></span></div><div class="bb-figs" id="figs"></div></div>
          <div class="bb-sec">
            <div class="bb-sh"><h2>The day</h2><span class="bb-day"><button class="ui-iconbtn" type="button" id="d-prev" aria-label="Day before"></button><span id="d-lab" style="padding:0 4px"></span><button class="ui-iconbtn" type="button" id="d-next" aria-label="Day after"></button></span></div>
            <div class="bb-ribbon" id="ribbon"></div>
            <div class="bb-list" id="list"></div>
          </div>
          <div style="height:30px"></div>
        </div>
        <div id="first" hidden>
          <div class="bb-first">
            <span id="first-art"></span>
            <h2>Who are we looking after?</h2>
            <p>Feeds, sleeps and nappies in one tap. It keeps everything on this phone.</p>
            <label for="f-name">Their name</label><input class="ui-input" id="f-name" type="text" maxlength="24" autocomplete="off" placeholder="First name">
            <label for="f-born">Born on</label><input class="ui-input" id="f-born" type="date">
            <button class="ui-btn block" type="button" id="f-go" style="margin-top:18px">Start</button>
          </div>
          <div style="height:30px"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- Insights -->
  <section class="ui-screen" id="ins" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Insights</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bb-in">
        <div class="bb-top" style="padding-top:4px"><div class="bb-who"><h1 class="ui-largetitle" style="font-size:34px;line-height:41px">Insights</h1><p id="in-sub"></p></div></div>
        <div class="bb-sec" style="margin-top:18px"><div class="bb-sh"><h2>The last 7 days</h2><span>Midnight to midnight</span></div><div class="bb-panel bb-week"><div id="in-week"></div><div class="bb-legend"><span style="--c:var(--sleep)"><i></i>Sleep</span><span style="--c:var(--feed)"><i></i>Feed</span><span style="--c:var(--nappy)"><i></i>Nappy</span></div></div></div>
        <div class="bb-sec"><div class="bb-sh"><h2>Sleep</h2><span id="in-sleep-s"></span></div><div class="bb-panel"><div id="in-sleep"></div></div></div>
        <div class="bb-sec"><div class="bb-sh"><h2>Feeds</h2><span id="in-feed-s"></span></div><div class="bb-panel"><div id="in-feed"></div></div></div>
        <div class="bb-sec"><div class="bb-sh"><h2>Nappies</h2><span id="in-nap-s"></span></div><div class="bb-panel"><div id="in-nap"></div></div></div>
        <div class="bb-sec"><div class="bb-sh"><h2>Growth</h2><button type="button" id="in-grow-add">Add</button></div><div class="bb-panel"><div id="in-grow"></div></div></div>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your baby’s log stays on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bb-in">
        <div class="bb-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Baby</h3></div>
          <div class="ui-pad"><input class="ui-input" id="s-name" type="text" maxlength="24" placeholder="Name"><div style="height:10px"></div><input class="ui-input" id="s-born" type="date"></div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Bottles and pumping in</h3></div><div class="ui-pad"><div class="ui-seg" id="s-vol"><button type="button" data-v="ml">ml</button><button type="button" data-v="oz">oz</button></div></div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Weight in</h3></div><div class="ui-pad"><div class="ui-seg" id="s-wt"><button type="button" data-v="kg">kg</button><button type="button" data-v="lb">lb and oz</button></div></div></div>
        <div class="ui-section" style="margin-top:24px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy the log</span><span class="ui-row-sub">As a spreadsheet, for the health visitor or a partner</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every feed, sleep, nappy and note, and your baby’s details. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="ui-footnote" style="padding:14px var(--side) 0">Predictions are a rough guide from what you have logged; every baby is different. If you are worried, call your GP or NHS 111. In an emergency, call 999.</p>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>
</div>

<!-- a feed: breast with a timer per side, or a bottle -->
<div class="ui-sheet" id="sh-feed" hidden role="dialog" aria-label="Feed">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="fd-cancel">Cancel</button><h2 id="fd-t">Feed</h2><button class="ui-navbtn strong" type="button" id="fd-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-seg" id="fd-kind"><button type="button" data-v="breast">Breast</button><button type="button" data-v="bottle">Bottle</button></div>
    <div id="fd-breast">
      <div class="bb-big" id="fd-total">0:00</div>
      <p class="bb-cap" id="fd-cap">Tap a side to start its timer</p>
      <div class="bb-sides"><button class="bb-side" type="button" data-side="L"><span class="last" hidden>Last</span><b>L</b><small id="fd-l">0:00</small></button><button class="bb-side" type="button" data-side="R"><span class="last" hidden>Last</span><b>R</b><small id="fd-r">0:00</small></button></div>
      <button class="ui-btn plain block" type="button" id="fd-manual" style="margin-top:8px">Enter the minutes instead</button>
      <div id="fd-man" hidden><div class="bb-row2"><div><span class="bb-lab">Left, minutes</span><input class="ui-input" id="fd-ml" type="number" inputmode="numeric" min="0" max="120" placeholder="0"></div><div><span class="bb-lab">Right, minutes</span><input class="ui-input" id="fd-mr" type="number" inputmode="numeric" min="0" max="120" placeholder="0"></div></div></div>
    </div>
    <div id="fd-bottle" hidden>
      <div class="bb-amt" style="margin-top:14px"><button class="ui-iconbtn" type="button" id="bo-minus" aria-label="Less"></button><b id="bo-amt">90<small>ml</small></b><button class="ui-iconbtn" type="button" id="bo-plus" aria-label="More"></button></div>
      <div class="ui-chips" id="bo-pre" style="justify-content:center"></div>
      <span class="bb-lab">What was in it</span>
      <div class="ui-seg" id="bo-what"><button type="button" data-v="formula">Formula</button><button type="button" data-v="breast milk">Breast milk</button></div>
    </div>
    <span class="bb-lab">When it started</span><input class="ui-input" id="fd-when" type="datetime-local">
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a sleep: running, or one to add -->
<div class="ui-sheet" id="sh-sleep" hidden role="dialog" aria-label="Sleep">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="sl-cancel">Cancel</button><h2 id="sl-t">Sleep</h2><button class="ui-navbtn strong" type="button" id="sl-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="bb-big" id="sl-big">0:00</div>
    <p class="bb-cap" id="sl-cap"></p>
    <div class="bb-row2"><div><span class="bb-lab">Fell asleep</span><input class="ui-input" id="sl-from" type="datetime-local"></div><div><span class="bb-lab">Woke up</span><input class="ui-input" id="sl-to" type="datetime-local"></div></div>
    <button class="ui-btn tinted block" type="button" id="sl-stop" style="margin-top:16px">Woke up now</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a nappy: one tap -->
<div class="ui-sheet" id="sh-nappy" hidden role="dialog" aria-label="Nappy">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="np-cancel">Cancel</button><h2 id="np-t">Nappy</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="bb-nap" id="np-btns"></div>
    <span class="bb-lab">When</span><input class="ui-input" id="np-when" type="datetime-local">
    <div id="np-del-w" hidden><button class="ui-btn gray block" type="button" id="np-del" style="margin-top:16px;color:var(--bad)">Delete</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- pumping, solids, medicine, temperature, growth -->
<div class="ui-sheet" id="sh-log" hidden role="dialog" aria-label="Log">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="lg-cancel">Cancel</button><h2 id="lg-t"></h2><button class="ui-navbtn strong" type="button" id="lg-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div id="lg-body"></div>
    <span class="bb-lab">When</span><input class="ui-input" id="lg-when" type="datetime-local">
    <div id="lg-warn"></div>
    <div id="lg-del-w" hidden><button class="ui-btn gray block" type="button" id="lg-del" style="margin-top:16px;color:var(--bad)">Delete</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- everything else -->
<div class="ui-sheet" id="sh-more" hidden role="dialog" aria-label="More">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Log something else</h2><button class="ui-navbtn" type="button" id="mo-close">Close</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><div class="bb-more" id="mo-list"></div><div style="height:18px"></div></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'baby:v1', MIN = 6e4, HR = 36e5, DAY = 864e5;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var dayStart = function (k) { return parse(k).getTime(); };
  var addDays = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var hm = function (t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var dur = function (ms) { var m = Math.max(0, Math.round(ms / MIN)); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h ' + pad(m % 60) + 'm'; };
  var clock = function (ms) { var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
  var ago = function (t) { var m = Math.round((Date.now() - t) / MIN); return m < 1 ? 'Just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + 'h ' + pad(m % 60) + 'm ago'; };
  var local = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var fromLocal = function (v, fb) { var t = v ? new Date(v).getTime() : NaN; return isFinite(t) ? t : fb; };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };

  /* ---------- the drawings, made for this app ---------- */
  var B = {
    feed: '<path d="M12 4.5c-3.6 0-6.5 3-6.5 7.4 0 3.8 2.6 7.6 6.5 7.6s6.5-3.8 6.5-7.6c0-4.4-2.9-7.4-6.5-7.4z"/><circle cx="12" cy="12" r="2.2"/>',
    bottle: '<path d="M10 2.8h4M10.5 2.8v2.4L9 7.2v12.3a1.7 1.7 0 0 0 1.7 1.7h2.6a1.7 1.7 0 0 0 1.7-1.7V7.2l-1.5-2V2.8M9 11h3M9 14h3M9 17h3"/>',
    sleep: '<path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1z"/><path d="M15 4h3l-3 3.4h3"/>',
    nappy: '<path d="M3.5 7.5h17v3.2c0 4.8-3.8 7.8-8.5 7.8s-8.5-3-8.5-7.8z"/><path d="M3.5 10.5c2.8 0 4.6 1.6 5.4 5M20.5 10.5c-2.8 0-4.6 1.6-5.4 5"/>',
    pump: '<path d="M5 9.5a5 5 0 0 1 10 0H5zM10 9.5v3M8 12.5h4l-.6 5h-2.8zM15 7.5h2.5a2 2 0 0 1 2 2V12"/>',
    solid: '<path d="M7 3v6.5a2.5 2.5 0 0 0 5 0V3M9.5 12v9M16.5 3c-1.6 1.2-2.5 3.4-2.5 6 0 1.6 1 2.6 2.5 2.6V21"/>',
    med: '<path d="M6.2 13.8l7.6-7.6a3.4 3.4 0 0 1 4.8 4.8l-7.6 7.6a3.4 3.4 0 0 1-4.8-4.8zM10 10l4 4"/>',
    temp: '<path d="M12 3.5a2 2 0 0 1 2 2v8.4a4 4 0 1 1-4 0V5.5a2 2 0 0 1 2-2zM12 10v7"/>',
    grow: '<path d="M4 20 20 4M7 17l1.6 1.6M9.5 14.5l1.6 1.6M12 12l2.4 2.4M14.5 9.5l1.6 1.6M17 7l1.6 1.6"/>',
    more: '<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>',
    wet: '<path d="M12 3.5s-6 6.6-6 10.6a6 6 0 0 0 12 0c0-4-6-10.6-6-10.6z"/>',
    dirty: '<path d="M8 19.5h8a3 3 0 0 0 .6-5.9 3.2 3.2 0 0 0-2.4-4.6A3 3 0 0 0 9 7.3a3.2 3.2 0 0 0-1.6 6.1A3 3 0 0 0 8 19.5z"/>',
    both: '<path d="M8.5 3.5s-4 4.4-4 7.1a4 4 0 0 0 8 0c0-2.7-4-7.1-4-7.1zM14 20.5h5a2 2 0 0 0 .4-4 2.2 2.2 0 0 0-1.6-3.1 2 2 0 0 0-3.6-1.1 2.2 2.2 0 0 0-1 4.2 2 2 0 0 0 .8 4z"/>'
  };
  var bi = function (k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + B[k] + '</svg>'; };
  var KIND = {
    breast: { name: 'Breastfeed', c: 'var(--feed)', ic: 'feed' }, bottle: { name: 'Bottle', c: 'var(--bottle)', ic: 'bottle' },
    sleep: { name: 'Sleep', c: 'var(--sleep)', ic: 'sleep' }, nappy: { name: 'Nappy', c: 'var(--nappy)', ic: 'nappy' },
    pump: { name: 'Pumping', c: 'var(--pump)', ic: 'pump' }, solid: { name: 'Solids', c: 'var(--solid)', ic: 'solid' },
    med: { name: 'Medicine', c: 'var(--med)', ic: 'med' }, temp: { name: 'Temperature', c: 'var(--temp)', ic: 'temp' },
    grow: { name: 'Growth', c: 'var(--grow)', ic: 'grow' }
  };
  function nurseryArt() {
    return '<svg class="art" viewBox="0 0 220 170" aria-hidden="true"><defs><linearGradient id="bn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe1cf"/><stop offset="1" stop-color="#ffd2bb"/></linearGradient></defs>' +
      '<circle cx="110" cy="86" r="78" fill="url(#bn)"/><circle cx="168" cy="40" r="13" fill="#fff6dc"/><circle cx="174" cy="36" r="11" fill="url(#bn)"/>' +
      '<path d="M44 120c10-26 30-38 66-38s56 12 66 38" fill="#5b6cd8"/><path d="M40 122h140a8 8 0 0 1 0 16H40a8 8 0 0 1 0-16z" fill="#3f4fb8"/>' +
      '<circle cx="110" cy="72" r="22" fill="#ffd6bf"/><path d="M89 70c2-14 12-21 21-21s19 7 21 21c-6-6-13-8-21-8s-15 2-21 8z" fill="#8a4a2a"/>' +
      '<path d="M101 76q3 3 6 0M113 76q3 3 6 0" stroke="#5a3418" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="99" cy="82" r="3" fill="#ffb48f" opacity=".7"/><circle cx="121" cy="82" r="3" fill="#ffb48f" opacity=".7"/>' +
      '<path class="ui-heave" d="M70 104c12-10 26-14 40-14s28 4 40 14c-12 6-26 9-40 9s-28-3-40-9z" fill="#f4f1ff"/>' +
      '<g fill="#fff" opacity=".9"><circle cx="58" cy="34" r="2"/><circle cx="76" cy="20" r="1.5"/><circle cx="140" cy="18" r="1.6"/><circle cx="196" cy="70" r="1.4"/></g></svg>';
  }
  function sky(night) {
    return '<svg class="sky" viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="bs" x1="0" y1="0" x2="1" y2="1">' +
      (night ? '<stop offset="0" stop-color="#1e2557"/><stop offset="1" stop-color="#4a3f8f"/>' : '<stop offset="0" stop-color="#3d4fbf"/><stop offset=".7" stop-color="#7b6ad6"/><stop offset="1" stop-color="#f08a6a"/>') +
      '</linearGradient></defs><rect width="360" height="170" fill="url(#bs)"/>' +
      '<path d="M0 150c60-18 120-18 180-6s120 10 180-8v34H0z" fill="#000" opacity=".12"/>' +
      (night ? '<circle cx="296" cy="38" r="15" fill="#fff6dc"/><circle cx="303" cy="33" r="13" fill="#2a2f6a"/>' : '<circle cx="296" cy="40" r="16" fill="#ffd27a" opacity=".95"/>') +
      '<g fill="#fff" opacity=".7"><circle cx="40" cy="26" r="1.3"/><circle cx="120" cy="16" r="1.1"/><circle cx="210" cy="30" r="1.2"/><circle cx="268" cy="14" r=".9"/></g>' +
      '<path d="M258 120c6-12 22-14 30-4 10-6 26 0 26 12H252c0-4 2-7 6-8z" fill="#fff" opacity=".18"/></svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.baby = S.baby || null; S.ev = Array.isArray(S.ev) ? S.ev : []; S.run = S.run || {}; S.set = Object.assign({ vol: 'ml', wt: 'kg' }, S.set || {});
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }

  function demo() {
    var now = Date.now(), born = now - 63 * DAY;
    S.baby = { name: 'Ava', born: ymd(new Date(born)) };
    var ev = [], t0 = dayStart(addDays(ymd(), -6)), seed = 7;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (var t = t0 + 1.5 * HR, i = 0; t < now - 25 * MIN; i++) {
      var breast = i % 3 !== 2;
      if (breast) { var l = Math.round(8 + rnd() * 8), r = Math.round(6 + rnd() * 8); ev.push({ id: uid(), k: 'breast', t: t, end: t + (l + r) * MIN, l: l * MIN, r: r * MIN, last: i % 2 ? 'R' : 'L' }); }
      else ev.push({ id: uid(), k: 'bottle', t: t, ml: [90, 110, 120, 130][Math.floor(rnd() * 4)], what: rnd() > .5 ? 'formula' : 'breast milk' });
      var h = new Date(t).getHours(), sl = h >= 20 || h < 6 ? (2.2 + rnd()) * HR : (0.6 + rnd() * 1.1) * HR;
      var ss = t + 30 * MIN, se = Math.min(ss + sl, now - 10 * MIN); if (se > ss + 10 * MIN) ev.push({ id: uid(), k: 'sleep', t: ss, end: se });
      ev.push({ id: uid(), k: 'nappy', t: t - 6 * MIN, what: rnd() > .62 ? 'both' : rnd() > .3 ? 'wet' : 'dirty' });
      t += (h >= 20 || h < 6 ? 3.3 : 2.7) * HR + rnd() * 30 * MIN;
    }
    for (var d = 6; d >= 0; d--) { var k = addDays(ymd(), -d); ev.push({ id: uid(), k: 'pump', t: dayStart(k) + 10.5 * HR, l: 60 + Math.round(rnd() * 30), r: 50 + Math.round(rnd() * 30) }); }
    [[56, 4.1, 53, 37], [42, 4.6, 55, 38], [28, 5.1, 57, 39], [14, 5.5, 58.5, 39.6], [1, 5.9, 60, 40.2]].forEach(function (g) { ev.push({ id: uid(), k: 'grow', t: now - g[0] * DAY, kg: g[1], cm: g[2], head: g[3] }); });
    ev.push({ id: uid(), k: 'med', t: now - 2 * DAY - 3 * HR, name: 'Vitamin D drops', note: '' });
    S.ev = ev.filter(function (e) { return e.t < now; });
  }

  /* ---------- reading what was logged ---------- */
  var sorted = function () { return S.ev.slice().sort(function (a, b) { return b.t - a.t; }); };
  var last = function (pred) { return sorted().filter(pred)[0] || null; };
  var isFeed = function (e) { return e.k === 'breast' || e.k === 'bottle'; };
  var vol = function (ml) { return S.set.vol === 'oz' ? (Math.round(ml / 29.57 * 10) / 10) + ' oz' : Math.round(ml) + ' ml'; };
  var wtTxt = function (kg) { if (S.set.wt === 'lb') { var oz = kg * 35.274, lb = Math.floor(oz / 16); return lb + ' lb ' + Math.round(oz - lb * 16) + ' oz'; } return (Math.round(kg * 100) / 100) + ' kg'; };
  function ageText() {
    if (!S.baby || !S.baby.born) return '';
    var b = parse(S.baby.born), days = Math.floor((Date.now() - b.getTime()) / DAY);
    if (days < 0) return 'Due ' + b.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    if (days < 14) return plural(days, 'day') + ' old';
    if (days < 120) return plural(Math.floor(days / 7), 'week') + (days % 7 ? ', ' + plural(days % 7, 'day') : '') + ' old';
    var n = new Date(), months = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth() - (n.getDate() < b.getDate() ? 1 : 0);
    return months < 24 ? plural(months, 'month') + ' old' : plural(Math.floor(months / 12), 'year') + ' old';
  }
  function feedDetail(e) {
    if (e.k === 'bottle') return vol(e.ml) + ' ' + (e.what || 'bottle');
    var l = Math.round((e.l || 0) / MIN), r = Math.round((e.r || 0) / MIN);
    return (l ? 'L ' + l + 'm' : '') + (l && r ? ', ' : '') + (r ? 'R ' + r + 'm' : '') || 'Breastfeed';
  }
  function detail(e) {
    switch (e.k) {
      case 'breast': case 'bottle': return feedDetail(e);
      case 'sleep': return e.end ? dur(e.end - e.t) + ', ' + hm(e.t) + ' to ' + hm(e.end) : 'Asleep since ' + hm(e.t);
      case 'nappy': return ({ wet: 'Wet', dirty: 'Dirty', both: 'Wet and dirty' })[e.what] || 'Nappy';
      case 'pump': return 'L ' + vol(e.l || 0) + ', R ' + vol(e.r || 0);
      case 'solid': return (e.food || 'Food') + (e.react ? ', ' + e.react : '');
      case 'med': return e.name || 'Medicine';
      case 'temp': return e.c + ' °C';
      case 'grow': return [e.kg ? wtTxt(e.kg) : '', e.cm ? e.cm + ' cm long' : '', e.head ? 'head ' + e.head + ' cm' : ''].filter(Boolean).join(', ');
    }
    return '';
  }
  // the gap between feeds, from the last ten (the middle one, so a long night does not pull it)
  function feedGap() {
    var f = sorted().filter(isFeed).slice(0, 11).map(function (e) { return e.t; }), g = [];
    for (var i = 0; i < f.length - 1; i++) { var d = f[i] - f[i + 1]; if (d > 40 * MIN && d < 6 * HR) g.push(d); }
    if (g.length < 3) return 0; g.sort(function (a, b) { return a - b; }); return g[Math.floor(g.length / 2)];
  }
  // a rough wake window by age (a guide from common advice; every baby is different)
  function wakeWindow() {
    if (!S.baby || !S.baby.born) return [60, 90];
    var w = (Date.now() - parse(S.baby.born).getTime()) / DAY / 7;
    return w < 4 ? [35, 60] : w < 8 ? [60, 90] : w < 16 ? [75, 120] : w < 28 ? [120, 180] : w < 44 ? [150, 210] : [180, 240];
  }

  /* ---------- the home screen ---------- */
  var V = { day: ymd() };
  var tick = 0;
  function renderHome() {
    var has = !!S.baby;
    $('#home-body').hidden = !has; $('#first').hidden = has;
    if (!has) { $('#first-art').innerHTML = nurseryArt(); return; }
    $('#av').textContent = (S.baby.name || '?').trim().charAt(0).toUpperCase() || '?';
    $('#name').textContent = S.baby.name || 'Baby'; $('#age').textContent = ageText(); $('#navt').textContent = S.baby.name || 'Today';
    renderNext(); renderTiles(); renderFigs(); renderDay();
  }
  function renderNext() {
    var lf = last(isFeed), gap = feedGap(), sleeping = S.run.sleep, ls = last(function (e) { return e.k === 'sleep' && e.end; });
    var h = new Date().getHours(), night = h >= 19 || h < 6, html = sky(night) + '<h2>Coming up</h2><div class="bb-nx">';
    if (lf && gap) { var due = lf.t + gap, late = Date.now() > due; html += '<div><span class="k">' + bi('feed') + 'Next feed</span><b>' + (late ? 'Due now' : hm(due)) + '</b><small>' + (late ? 'It has been ' + dur(Date.now() - lf.t) : 'Or so') + '. Usually every ' + dur(gap) + '</small></div>'; }
    else html += '<div><span class="k">' + bi('feed') + 'Next feed</span><b>' + (lf ? hm(lf.t) : '—') + '</b><small>' + (lf ? 'Last feed. A few more and it learns the rhythm' : 'Log a feed to start') + '</small></div>';
    if (sleeping) html += '<div><span class="k">' + bi('sleep') + 'Asleep</span><b id="nx-sl">' + dur(Date.now() - sleeping.t) + '</b><small>Since ' + hm(sleeping.t) + '</small></div>';
    else if (ls) { var w = wakeWindow(), awake = Date.now() - ls.end, nap = ls.end + w[0] * MIN; html += '<div><span class="k">' + bi('sleep') + 'Next nap</span><b>' + (Date.now() > ls.end + w[1] * MIN ? 'Due now' : hm(nap)) + '</b><small>Awake ' + dur(awake) + '. At this age, ' + dur(w[0] * MIN) + ' to ' + dur(w[1] * MIN) + ' awake</small></div>'; }
    else html += '<div><span class="k">' + bi('sleep') + 'Next nap</span><b>—</b><small>Log a sleep to see it</small></div>';
    html += '</div><p class="note">A rough guide from what you have logged. Every baby is different.</p>';
    $('#next').innerHTML = html;
  }
  function tileTxt(k) {
    if (k === 'feed') { if (S.run.breast) return '<small id="t-feed">' + clock(breastTotal()) + ' feeding</small>'; var f = last(isFeed); return '<small>' + (f ? ago(f.t) + ', ' + esc(feedDetail(f)) : 'Breast or bottle') + '</small>'; }
    if (k === 'sleep') { if (S.run.sleep) return '<small id="t-sleep">' + clock(Date.now() - S.run.sleep.t) + ' asleep</small>'; var s = last(function (e) { return e.k === 'sleep' && e.end; }); return '<small>' + (s ? 'Woke ' + ago(s.end).toLowerCase() : 'Tap when they drop off') + '</small>'; }
    if (k === 'nappy') { var n = last(function (e) { return e.k === 'nappy'; }); return '<small>' + (n ? ago(n.t) + ', ' + detail(n).toLowerCase() : 'Wet or dirty, one tap') + '</small>'; }
    if (k === 'pump') { var p = last(function (e) { return e.k === 'pump'; }); return '<small>' + (p ? ago(p.t) + ', ' + vol((p.l || 0) + (p.r || 0)) : 'Left and right') + '</small>'; }
    return '';
  }
  function renderTiles() {
    var T = [['feed', 'Feed', 'var(--feed)', !!S.run.breast], ['sleep', S.run.sleep ? 'Sleeping' : 'Sleep', 'var(--sleep)', !!S.run.sleep], ['nappy', 'Nappy', 'var(--nappy)', false], ['pump', 'Pumping', 'var(--pump)', false]];
    $('#tiles').innerHTML = T.map(function (t) {
      return '<button class="bb-tile' + (t[0] === 'nappy' ? ' dark' : '') + (t[3] ? ' run' : '') + '" type="button" data-tile="' + t[0] + '" style="--tc:' + t[2] + '"><svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' + B[t[0]] + '</svg>' +
        (t[3] ? '<span class="live"><i></i>Live</span>' : '') + '<span class="ic">' + bi(t[0]) + '</span><b>' + t[1] + '</b>' + tileTxt(t[0]) + '</button>';
    }).join('') + '<button class="bb-tile" type="button" data-tile="more" style="--tc:#3d4458;grid-column:1 / -1;min-height:64px;flex-direction:row;align-items:center;gap:12px"><span class="ic" style="margin:0">' + bi('more') + '</span><b style="margin:0">More</b><small style="margin-left:auto">Solids, medicine, temperature, growth</small></button>';
    $$('#tiles [data-tile]').forEach(function (b) { b.onclick = function () { tapTile(b.getAttribute('data-tile')); }; });
  }
  function tapTile(k) {
    if (k === 'feed') openFeed(null);
    else if (k === 'sleep') { if (S.run.sleep) openSleep(null); else startSleep(); }
    else if (k === 'nappy') openNappy(null);
    else if (k === 'pump') openLog('pump', null);
    else openMore();
  }
  function startSleep() {
    S.run.sleep = { t: Date.now() }; save(); renderHome(); startTick();
    UI.toast('Sleep started at ' + hm(S.run.sleep.t), { undo: function () { delete S.run.sleep; save(); renderHome(); } });
  }
  function dayEvents(k) { var a = dayStart(k), b = a + DAY; return sorted().filter(function (e) { return (e.t >= a && e.t < b) || (e.k === 'sleep' && e.end && e.end > a && e.t < a); }); }
  function sleepIn(a, b) { var ms = 0; S.ev.forEach(function (e) { if (e.k === 'sleep' && e.end) ms += Math.max(0, Math.min(e.end, b) - Math.max(e.t, a)); }); if (S.run.sleep) ms += Math.max(0, Math.min(Date.now(), b) - Math.max(S.run.sleep.t, a)); return ms; }
  function stats(k) {
    var a = dayStart(k), b = a + DAY, e = S.ev.filter(function (x) { return x.t >= a && x.t < b; });
    var feeds = e.filter(isFeed), ml = feeds.reduce(function (s, x) { return s + (x.ml || 0); }, 0), np = e.filter(function (x) { return x.k === 'nappy'; });
    return { feeds: feeds.length, ml: ml, sleep: sleepIn(a, Math.min(b, Date.now())), wet: np.filter(function (x) { return x.what !== 'dirty'; }).length, dirty: np.filter(function (x) { return x.what !== 'wet'; }).length, nappies: np.length };
  }
  function renderFigs() {
    var s = stats(ymd());
    $('#sum-s').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long' });
    $('#figs').innerHTML = '<div class="bb-fig" style="--fc:var(--feed)"><i></i><b>' + s.feeds + '</b><span>' + (s.feeds === 1 ? 'feed' : 'feeds') + (s.ml ? ', ' + vol(s.ml) + ' bottle' : '') + '</span></div>' +
      '<div class="bb-fig" style="--fc:var(--sleep)"><i></i><b>' + dur(s.sleep).replace(' min', 'm') + '</b><span>asleep</span></div>' +
      '<div class="bb-fig" style="--fc:var(--nappy)"><i></i><b>' + s.nappies + '</b><span>' + s.wet + ' wet, ' + s.dirty + ' dirty</span></div>';
  }
  function ribbon(k) {
    var a = dayStart(k), W = 360, x = function (t) { return Math.max(0, Math.min(W, (t - a) / DAY * W)); }, g = '';
    g += '<rect x="0" y="14" width="' + W + '" height="18" rx="9" fill="var(--fill)"/>';
    S.ev.concat(S.run.sleep ? [{ k: 'sleep', t: S.run.sleep.t, end: Date.now() }] : []).forEach(function (e) {
      if (e.k === 'sleep' && e.end && e.end > a && e.t < a + DAY) g += '<rect x="' + x(e.t).toFixed(1) + '" y="14" width="' + Math.max(2, x(e.end) - x(e.t)).toFixed(1) + '" height="18" rx="6" fill="var(--sleep)"/>';
    });
    S.ev.forEach(function (e) { if (e.t >= a && e.t < a + DAY) { if (isFeed(e)) g += '<rect x="' + (x(e.t) - 1.5).toFixed(1) + '" y="9" width="3" height="28" rx="1.5" fill="var(--feed)"/>'; else if (e.k === 'nappy') g += '<circle cx="' + x(e.t).toFixed(1) + '" cy="40" r="3" fill="var(--nappy)"/>'; } });
    if (k === ymd()) g += '<path d="M' + x(Date.now()).toFixed(1) + ' 4v40" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="2 3"/>';
    [0, 6, 12, 18].forEach(function (hh) { g += '<text x="' + (hh / 24 * W + 2) + '" y="8" font-size="8" fill="var(--ink3)" font-family="system-ui">' + (hh ? pad(hh) : '00') + '</text>'; });
    return '<svg viewBox="0 0 ' + W + ' 46" preserveAspectRatio="none" aria-hidden="true">' + g + '</svg>';
  }
  function renderDay() {
    var k = V.day, today = ymd(), list = dayEvents(k);
    $('#d-lab').textContent = k === today ? 'Today' : k === addDays(today, -1) ? 'Yesterday' : parse(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    $('#d-next').disabled = k >= today; $('#d-next').style.opacity = k >= today ? .3 : 1;
    $('#ribbon').innerHTML = ribbon(k);
    if (!list.length) { $('#list').innerHTML = '<div class="bb-none">Nothing logged ' + (k === today ? 'yet today. Tap a tile above.' : 'that day.') + '</div>'; return; }
    $('#list').innerHTML = list.map(function (e) { var K = KIND[e.k]; return '<div class="ui-swipe bb-sw" data-id="' + e.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row bb-ev" type="button" data-ev="' + e.id + '"><span class="dot" style="--tc:' + K.c + '">' + bi(K.ic) + '</span><span class="m"><b>' + K.name + '</b><small>' + esc(detail(e)) + '</small></span><time>' + hm(e.t) + '</time></button></div>'; }).join('');
    $$('#list [data-ev]').forEach(function (b) { b.onclick = function () { openEvent(b.getAttribute('data-ev')); }; });
    $$('#list .bb-sw').forEach(function (w) { UI.swipeRow(w, function () { removeEv(w.getAttribute('data-id')); }); });
  }
  function removeEv(id) {
    var i = S.ev.findIndex(function (e) { return e.id === id; }); if (i < 0) return; var e = S.ev[i];
    S.ev.splice(i, 1); save(); renderHome(); if (UI.top() === 'ins') renderIns();
    UI.toast(KIND[e.k].name + ' deleted', { undo: function () { S.ev.push(e); save(); renderHome(); if (UI.top() === 'ins') renderIns(); } });
  }
  $('#d-prev').innerHTML = icon('back'); $('#d-next').innerHTML = icon('forward');
  $('#d-prev').onclick = function () { V.day = addDays(V.day, -1); renderDay(); };
  $('#d-next').onclick = function () { if (V.day < ymd()) { V.day = addDays(V.day, 1); renderDay(); } };
  function openEvent(id) {
    var e = S.ev.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    if (isFeed(e)) openFeed(e); else if (e.k === 'sleep') openSleep(e); else if (e.k === 'nappy') openNappy(e); else openLog(e.k, e);
  }

  /* ---------- the live clocks ---------- */
  function startTick() {
    clearInterval(tick);
    if (!S.run.sleep && !S.run.breast) return;
    tick = setInterval(function () {
      if (document.hidden) return;
      var a = $('#t-sleep'); if (a && S.run.sleep) a.textContent = clock(Date.now() - S.run.sleep.t) + ' asleep';
      var b = $('#t-feed'); if (b && S.run.breast) b.textContent = clock(breastTotal()) + ' feeding';
      var n = $('#nx-sl'); if (n && S.run.sleep) n.textContent = dur(Date.now() - S.run.sleep.t);
      if ($('#sh-feed').classList.contains('is-open')) paintBreast();
      if ($('#sh-sleep').classList.contains('is-open') && F.sl && !F.sl.id) paintSleep();
    }, 1000);
  }

  /* ---------- a feed ---------- */
  var F = { e: null, kind: 'breast', ml: 90, what: 'formula', sl: null };
  function breastTotal() { var r = S.run.breast; if (!r) return 0; return (r.l || 0) + (r.r || 0) + (r.on ? Date.now() - r.since : 0); }
  function sideMs(side) { var r = S.run.breast; if (!r) return 0; return (side === 'L' ? r.l || 0 : r.r || 0) + (r.on === side ? Date.now() - r.since : 0); }
  function lastSide() { var b = last(function (e) { return e.k === 'breast'; }); return b ? b.last : ''; }
  function openFeed(e) {
    F.e = e; F.kind = e ? e.k : (S.run.breast ? 'breast' : (last(isFeed) || { k: 'breast' }).k);
    F.ml = e && e.ml ? e.ml : (last(function (x) { return x.k === 'bottle'; }) || { ml: S.set.vol === 'oz' ? 118 : 90 }).ml;
    F.what = e && e.what ? e.what : (last(function (x) { return x.k === 'bottle'; }) || { what: 'formula' }).what;
    $('#fd-t').textContent = e ? 'Edit feed' : 'Feed';
    $('#fd-when').value = local(e ? e.t : (S.run.breast ? S.run.breast.t : Date.now()));
    $('#fd-man').hidden = !e || e.k !== 'breast'; $('#fd-manual').hidden = !!e;
    if (e && e.k === 'breast') { $('#fd-ml').value = Math.round((e.l || 0) / MIN) || ''; $('#fd-mr').value = Math.round((e.r || 0) / MIN) || ''; } else { $('#fd-ml').value = ''; $('#fd-mr').value = ''; }
    paintFeed(); UI.sheet('sh-feed', { onClose: function () { renderHome(); } }); startTick();
  }
  function paintFeed() {
    $$('#fd-kind [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === F.kind); });
    $('#fd-breast').hidden = F.kind !== 'breast'; $('#fd-bottle').hidden = F.kind !== 'bottle';
    paintBreast(); paintBottle();
  }
  function paintBreast() {
    var r = S.run.breast, ls = lastSide(), editing = !!F.e;
    $('#fd-total').textContent = editing ? dur(((+$('#fd-ml').value || 0) + (+$('#fd-mr').value || 0)) * MIN) : clock(breastTotal());
    $('#fd-cap').textContent = editing ? 'Change the minutes below' : r && r.on ? 'Feeding on the ' + (r.on === 'L' ? 'left' : 'right') + '. Tap it to pause, the other to switch' : r ? 'Paused. Tap a side to carry on, or Save' : ls ? 'Last feed ended on the ' + (ls === 'L' ? 'left' : 'right') + '. Start on the ' + (ls === 'L' ? 'right' : 'left') : 'Tap a side to start its timer';
    $$('.bb-side').forEach(function (b) { var s = b.getAttribute('data-side'); b.classList.toggle('on', !!(r && r.on === s)); b.querySelector('.last').hidden = !(ls && ls === s && !r); b.disabled = editing; b.style.opacity = editing ? .45 : 1; });
    $('#fd-l').textContent = clock(sideMs('L')); $('#fd-r').textContent = clock(sideMs('R'));
  }
  function paintBottle() {
    $('#bo-amt').innerHTML = (S.set.vol === 'oz' ? Math.round(F.ml / 29.57 * 10) / 10 : Math.round(F.ml)) + '<small>' + S.set.vol + '</small>';
    var pre = S.set.vol === 'oz' ? [2, 3, 4, 5, 6] : [60, 90, 120, 150, 180];
    $('#bo-pre').innerHTML = pre.map(function (p) { var ml = S.set.vol === 'oz' ? p * 29.57 : p; return '<button class="ui-chip' + (Math.abs(F.ml - ml) < 1 ? ' on' : '') + '" type="button" data-ml="' + ml + '">' + p + ' ' + S.set.vol + '</button>'; }).join('');
    $$('#bo-pre [data-ml]').forEach(function (b) { b.onclick = function () { F.ml = +b.getAttribute('data-ml'); paintBottle(); }; });
    $$('#bo-what [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === F.what); b.onclick = function () { F.what = b.getAttribute('data-v'); paintBottle(); }; });
  }
  $$('#fd-kind [data-v]').forEach(function (b) { b.onclick = function () { F.kind = b.getAttribute('data-v'); paintFeed(); }; });
  $$('.bb-side').forEach(function (b) { b.onclick = function () {
    var s = b.getAttribute('data-side'), r = S.run.breast, now = Date.now();
    if (!r) { r = S.run.breast = { t: now, l: 0, r: 0, on: '', since: 0, last: s }; }
    if (r.on) { if (r.on === 'L') r.l += now - r.since; else r.r += now - r.since; }
    if (r.on === s) { r.on = ''; } else { r.on = s; r.since = now; r.last = s; }
    save(); paintBreast(); startTick();
  }; });
  $('#fd-manual').onclick = function () { $('#fd-man').hidden = false; $('#fd-manual').hidden = true; $('#fd-ml').focus(); };
  ['#fd-ml', '#fd-mr'].forEach(function (s) { $(s).addEventListener('input', function () { if (F.e) paintBreast(); }); });
  $('#bo-minus').innerHTML = icon('minus'); $('#bo-plus').innerHTML = icon('add');
  $('#bo-minus').onclick = function () { F.ml = Math.max(S.set.vol === 'oz' ? 14.8 : 10, F.ml - (S.set.vol === 'oz' ? 14.785 : 10)); paintBottle(); };
  $('#bo-plus').onclick = function () { F.ml = Math.min(400, F.ml + (S.set.vol === 'oz' ? 14.785 : 10)); paintBottle(); };
  $('#fd-cancel').onclick = function () { UI.close('sh-feed'); };
  $('#fd-save').onclick = function () {
    var when = fromLocal($('#fd-when').value, Date.now()), e = F.e;
    if (F.kind === 'bottle') {
      if (e && e.k !== 'bottle') { removeQuiet(e); e = null; }
      if (!e) { e = { id: uid(), k: 'bottle' }; S.ev.push(e); }
      e.t = when; e.ml = Math.round(F.ml); e.what = F.what; delete e.l; delete e.r; delete e.end;
      if (!F.e && S.run.breast && !breastTotal()) delete S.run.breast;
    } else {
      var l, r, side;
      var manL = +$('#fd-ml').value || 0, manR = +$('#fd-mr').value || 0, man = !$('#fd-man').hidden && (manL || manR);
      if (man || F.e) { l = manL * MIN; r = manR * MIN; side = manR && !manL ? 'R' : manL && !manR ? 'L' : (e && e.last) || 'R'; }
      else { var run = S.run.breast; if (!run || !breastTotal()) { UI.need('.bb-sides', 'Tap a side to time it, or enter the minutes'); return; } if (run.on) { if (run.on === 'L') run.l += Date.now() - run.since; else run.r += Date.now() - run.since; } l = run.l; r = run.r; side = run.last; when = Math.min(when, run.t); }
      if (!l && !r) { UI.need('#fd-man', 'Add the minutes on each side'); return; }
      if (e && e.k !== 'breast') { removeQuiet(e); e = null; }
      if (!e) { e = { id: uid(), k: 'breast' }; S.ev.push(e); }
      e.t = when; e.l = l; e.r = r; e.end = when + l + r; e.last = side; delete e.ml; delete e.what;
      if (!F.e) delete S.run.breast;
    }
    save(); UI.close('sh-feed'); renderHome(); startTick();
    UI.toast(F.e ? 'Feed changed' : 'Feed saved');
  };
  function removeQuiet(e) { var i = S.ev.indexOf(e); if (i >= 0) S.ev.splice(i, 1); }

  /* ---------- a sleep ---------- */
  function openSleep(e) {
    var running = !e && S.run.sleep;
    F.sl = e ? e : running ? { t: S.run.sleep.t } : { id: 'new', t: Date.now() - HR, end: Date.now() };
    $('#sl-t').textContent = e ? 'Edit sleep' : running ? 'Sleeping' : 'Add a sleep';
    $('#sl-from').value = local(F.sl.t); $('#sl-to').value = F.sl.end ? local(F.sl.end) : '';
    $('#sl-stop').hidden = !running; $('#sl-to').parentNode.style.opacity = running ? .5 : 1;
    paintSleep(); UI.sheet('sh-sleep', { onClose: function () { renderHome(); } }); startTick();
  }
  function paintSleep() {
    var a = fromLocal($('#sl-from').value, F.sl.t), b = F.sl.id ? fromLocal($('#sl-to').value, F.sl.end || Date.now()) : Date.now();
    var running = !F.sl.id && !F.sl.end && S.run.sleep;
    $('#sl-big').textContent = running ? clock(Date.now() - a) : dur(Math.max(0, b - a));
    $('#sl-cap').textContent = running ? 'Asleep since ' + hm(a) : b > a ? hm(a) + ' to ' + hm(b) : 'Woke up must be after fell asleep';
  }
  $('#sl-from').addEventListener('input', paintSleep); $('#sl-to').addEventListener('input', paintSleep);
  $('#sl-cancel').onclick = function () { UI.close('sh-sleep'); };
  $('#sl-stop').onclick = function () { $('#sl-to').value = local(Date.now()); finishSleep(); };
  function finishSleep() {
    var a = fromLocal($('#sl-from').value, F.sl.t), b = fromLocal($('#sl-to').value, NaN);
    var running = !F.sl.id && !F.sl.end && S.run.sleep;
    if (running && !isFinite(b)) { S.run.sleep.t = a; save(); UI.close('sh-sleep'); renderHome(); UI.toast('Still asleep, from ' + hm(a)); return; }
    if (!isFinite(b)) { UI.need('#sl-to', 'Add when they woke up'); return; }
    if (b <= a) { UI.need('#sl-to', 'Woke up must be after fell asleep'); return; }
    if (b - a > 16 * HR) { UI.need('#sl-from', 'That is over 16 hours: check the times'); return; }
    var e = F.sl.id && F.sl.id !== 'new' ? F.sl : null;
    if (!e) { e = { id: uid(), k: 'sleep' }; S.ev.push(e); }
    e.t = a; e.end = Math.min(b, Date.now());
    if (running) delete S.run.sleep;
    save(); UI.close('sh-sleep'); renderHome(); startTick();
    UI.toast('Slept ' + dur(e.end - e.t));
  }
  $('#sl-save').onclick = finishSleep;

  /* ---------- a nappy ---------- */
  var NP = null;
  function openNappy(e) {
    NP = e; $('#np-t').textContent = e ? 'Edit nappy' : 'Nappy';
    $('#np-when').value = local(e ? e.t : Date.now()); $('#np-del-w').hidden = !e;
    $('#np-btns').innerHTML = [['wet', 'Wet'], ['dirty', 'Dirty'], ['both', 'Both']].map(function (n) { return '<button type="button" data-np="' + n[0] + '"' + (e && e.what === n[0] ? ' style="background:color-mix(in srgb, var(--nappy) 30%, var(--fill))"' : '') + '><span style="color:' + (n[0] === 'wet' ? '#3a8fd9' : n[0] === 'dirty' ? '#a0682c' : '#c08a1e') + '">' + bi(n[0]) + '</span>' + n[1] + '</button>'; }).join('');
    $$('#np-btns [data-np]').forEach(function (b) { b.onclick = function () {
      var what = b.getAttribute('data-np'), when = fromLocal($('#np-when').value, Date.now());
      if (NP) { NP.what = what; NP.t = when; } else S.ev.push({ id: uid(), k: 'nappy', t: when, what: what });
      save(); UI.close('sh-nappy'); renderHome(); UI.toast((NP ? 'Changed to ' : '') + ({ wet: 'Wet', dirty: 'Dirty', both: 'Wet and dirty' })[what] + (NP ? '' : ' nappy logged'));
    }; });
    UI.sheet('sh-nappy');
  }
  $('#np-cancel').onclick = function () { UI.close('sh-nappy'); };
  $('#np-del').onclick = function () { var id = NP.id; UI.close('sh-nappy'); removeEv(id); };

  /* ---------- pumping, solids, medicine, temperature, growth ---------- */
  var LG = { k: '', e: null };
  function openLog(k, e) {
    LG = { k: k, e: e }; var K = KIND[k], v = e || {}, h = '';
    $('#lg-t').textContent = (e ? 'Edit ' : '') + K.name.toLowerCase().replace(/^./, function (c) { return e ? c : c.toUpperCase(); });
    var u = S.set.vol;
    if (k === 'pump') h = '<div class="bb-row2"><div><span class="bb-lab">Left, ' + u + '</span><input class="ui-input" id="lg-a" type="number" inputmode="decimal" min="0" value="' + (v.l ? (u === 'oz' ? Math.round(v.l / 29.57 * 10) / 10 : v.l) : '') + '" placeholder="0"></div><div><span class="bb-lab">Right, ' + u + '</span><input class="ui-input" id="lg-b" type="number" inputmode="decimal" min="0" value="' + (v.r ? (u === 'oz' ? Math.round(v.r / 29.57 * 10) / 10 : v.r) : '') + '" placeholder="0"></div></div>';
    if (k === 'solid') h = '<span class="bb-lab">What they had</span><input class="ui-input" id="lg-a" type="text" maxlength="40" value="' + esc(v.food || '') + '" placeholder="Mashed banana"><span class="bb-lab">How it went</span><div class="ui-seg" id="lg-react"><button type="button" data-v="loved it">Loved it</button><button type="button" data-v="ate some">Ate some</button><button type="button" data-v="not keen">Not keen</button></div>';
    if (k === 'med') h = '<span class="bb-lab">Medicine</span><input class="ui-input" id="lg-a" type="text" maxlength="40" value="' + esc(v.name || '') + '" placeholder="Name"><span class="bb-lab">How much was given</span><input class="ui-input" id="lg-b" type="text" maxlength="30" value="' + esc(v.note || '') + '" placeholder="As on the label"><p class="ui-footnote" style="margin-top:8px">Check the dose on the label or with your pharmacist.</p>';
    if (k === 'temp') h = '<span class="bb-lab">Temperature, °C</span><input class="ui-input" id="lg-a" type="number" inputmode="decimal" step="0.1" min="30" max="44" value="' + (v.c || '') + '" placeholder="37.0">';
    if (k === 'grow') h = '<div class="bb-row2"><div><span class="bb-lab">Weight, kg</span><input class="ui-input" id="lg-a" type="number" inputmode="decimal" step="0.01" min="0" value="' + (v.kg || '') + '" placeholder="5.20"></div><div><span class="bb-lab">Length, cm</span><input class="ui-input" id="lg-b" type="number" inputmode="decimal" step="0.1" min="0" value="' + (v.cm || '') + '" placeholder="58"></div></div><span class="bb-lab">Head, cm</span><input class="ui-input" id="lg-c" type="number" inputmode="decimal" step="0.1" min="0" value="' + (v.head || '') + '" placeholder="39">';
    $('#lg-body').innerHTML = h; $('#lg-when').value = local(e ? e.t : Date.now()); $('#lg-del-w').hidden = !e; $('#lg-warn').innerHTML = '';
    LG.react = v.react || '';
    $$('#lg-react [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === LG.react); b.onclick = function () { LG.react = b.getAttribute('data-v'); $$('#lg-react [data-v]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    if (k === 'temp') $('#lg-a').addEventListener('input', tempWarn);
    UI.sheet('sh-log'); if (!e) setTimeout(function () { var a = $('#lg-a'); if (a) try { a.focus({ preventScroll: true }); } catch (x) { /* fine */ } }, 360);
  }
  function weeksOld() { return S.baby && S.baby.born ? (Date.now() - parse(S.baby.born).getTime()) / DAY / 7 : 99; }
  // NHS: a baby under 3 months with a temperature of 38°C or higher needs a GP or NHS 111 straight away
  function tempWarn() {
    var c = parseFloat($('#lg-a').value), w = '';
    if (c >= 38 && weeksOld() < 13) w = '<div class="bb-warn"><b>Under 3 months with 38 °C or more:</b> call your GP or NHS 111 now. In an emergency, call 999.</div>';
    else if (c >= 38) w = '<div class="bb-warn"><b>That is a high temperature.</b> If you are worried, call your GP or NHS 111.</div>';
    $('#lg-warn').innerHTML = w;
  }
  $('#lg-cancel').onclick = function () { UI.close('sh-log'); };
  $('#lg-del').onclick = function () { var id = LG.e.id; UI.close('sh-log'); removeEv(id); };
  $('#lg-save').onclick = function () {
    var k = LG.k, a = $('#lg-a'), b = $('#lg-b'), c = $('#lg-c'), when = fromLocal($('#lg-when').value, Date.now()), d = {}, u = S.set.vol === 'oz' ? 29.57 : 1;
    if (k === 'pump') { d.l = Math.round((parseFloat(a.value) || 0) * u); d.r = Math.round((parseFloat(b.value) || 0) * u); if (!d.l && !d.r) { UI.need(a, 'Add how much from each side'); return; } }
    if (k === 'solid') { d.food = a.value.trim(); if (!d.food) { UI.need(a, 'What did they have?'); return; } d.react = LG.react; }
    if (k === 'med') { d.name = a.value.trim(); if (!d.name) { UI.need(a, 'Which medicine?'); return; } d.note = b.value.trim(); }
    if (k === 'temp') { d.c = Math.round(parseFloat(a.value) * 10) / 10; if (!(d.c >= 30 && d.c <= 44)) { UI.need(a, 'Add the temperature in °C'); return; } }
    if (k === 'grow') { d.kg = parseFloat(a.value) || 0; d.cm = parseFloat(b.value) || 0; d.head = parseFloat(c.value) || 0; if (!d.kg && !d.cm && !d.head) { UI.need(a, 'Add a weight, length or head size'); return; } }
    var e = LG.e; if (!e) { e = { id: uid(), k: k }; S.ev.push(e); }
    Object.keys(d).forEach(function (x) { e[x] = d[x]; }); e.t = when;
    save(); UI.close('sh-log'); renderHome(); if (UI.top() === 'ins') renderIns();
    UI.toast(KIND[k].name + (LG.e ? ' changed' : ' logged'));
    if (k === 'temp' && d.c >= 38 && weeksOld() < 13) setTimeout(function () { UI.toast('Under 3 months with 38 °C or more: call your GP or NHS 111 now', { ms: 9000 }); }, 600);
  };

  function openMore() {
    $('#mo-list').innerHTML = [['bottle', 'Bottle'], ['solid', 'Solids'], ['med', 'Medicine'], ['temp', 'Temperature'], ['grow', 'Growth'], ['sleep', 'Past sleep']].map(function (m) { return '<button type="button" data-mo="' + m[0] + '"><span class="dot" style="--tc:' + KIND[m[0]].c + '">' + bi(KIND[m[0]].ic) + '</span>' + m[1] + '</button>'; }).join('');
    $$('#mo-list [data-mo]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-mo'); UI.close('sh-more'); setTimeout(function () { if (k === 'bottle') { openFeed(null); F.kind = 'bottle'; paintFeed(); } else if (k === 'sleep') openSleep({ id: 'new', t: Date.now() - HR, end: Date.now() }); else openLog(k, null); }, 300); }; });
    UI.sheet('sh-more');
  }
  $('#mo-close').onclick = function () { UI.close('sh-more'); };

  /* ---------- first open ---------- */
  $('#f-born').max = ymd();
  $('#f-go').onclick = function () {
    var n = $('#f-name').value.trim().slice(0, 24), b = $('#f-born').value;
    if (!n) { UI.need('#f-name', 'Add their name'); return; }
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(b)) { UI.need('#f-born', 'Add the day they were born'); return; }
    S.baby = { name: n, born: b }; save(); renderHome(); UI.toast('Welcome, ' + n);
  };

  /* ---------- insights ---------- */
  function renderIns() {
    var today = ymd(), days = []; for (var i = 6; i >= 0; i--) days.push(addDays(today, -i));
    $('#in-sub').textContent = S.baby ? S.baby.name + ', ' + ageText() : '';
    // the week: each day a row of 24 hours
    var W = 340, rowH = 22, g = '', L = 34;
    days.forEach(function (k, r) {
      var a = dayStart(k), y = r * (rowH + 8), x = function (t) { return L + Math.max(0, Math.min(1, (t - a) / DAY)) * (W - L); };
      g += '<text x="0" y="' + (y + 15) + '" font-size="11" font-weight="600" fill="var(--ink2)" font-family="system-ui">' + (k === today ? 'Today' : parse(k).toLocaleDateString('en-GB', { weekday: 'short' })) + '</text>';
      g += '<rect x="' + L + '" y="' + y + '" width="' + (W - L) + '" height="' + rowH + '" rx="6" fill="var(--fill)"/>';
      S.ev.concat(S.run.sleep ? [{ k: 'sleep', t: S.run.sleep.t, end: Date.now() }] : []).forEach(function (e) { if (e.k === 'sleep' && e.end > a && e.t < a + DAY) g += '<rect x="' + x(e.t).toFixed(1) + '" y="' + y + '" width="' + Math.max(1.5, x(e.end) - x(e.t)).toFixed(1) + '" height="' + rowH + '" rx="4" fill="var(--sleep)"/>'; });
      S.ev.forEach(function (e) { if (e.t >= a && e.t < a + DAY) { if (isFeed(e)) g += '<rect x="' + (x(e.t) - 1.2).toFixed(1) + '" y="' + (y + 2) + '" width="2.4" height="' + (rowH - 4) + '" rx="1.2" fill="var(--feed)"/>'; else if (e.k === 'nappy') g += '<circle cx="' + x(e.t).toFixed(1) + '" cy="' + (y + rowH - 3) + '" r="2" fill="var(--nappy)"/>'; } });
    });
    var H = days.length * (rowH + 8) + 14;
    [0, 6, 12, 18, 24].forEach(function (hh) { g += '<text x="' + (L + hh / 24 * (W - L) - (hh === 24 ? 12 : 0)) + '" y="' + (H - 2) + '" font-size="9" fill="var(--ink3)" font-family="system-ui">' + pad(hh % 24) + '</text>'; });
    $('#in-week').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g + '</svg>';
    var st = days.map(function (k) { return { k: k, s: stats(k) }; }), lab = function (k) { return k === today ? 'Today' : parse(k).toLocaleDateString('en-GB', { weekday: 'narrow' }); };
    var full = st.slice(0, 6), avg = function (f) { return full.reduce(function (s, x) { return s + f(x.s); }, 0) / full.length; };
    UI.bars($('#in-sleep'), { items: st.map(function (x) { return { label: lab(x.k), v: x.s.sleep / HR, parts: [{ v: 1, color: 'var(--sleep)' }] }; }), fmt: function (v) { return (Math.round(v * 10) / 10) + 'h'; }, height: 120 });
    $('#in-sleep-s').textContent = 'About ' + (Math.round(avg(function (s) { return s.sleep / HR; }) * 10) / 10) + 'h a day';
    UI.bars($('#in-feed'), { items: st.map(function (x) { return { label: lab(x.k), v: x.s.feeds, parts: [{ v: 1, color: 'var(--feed)' }] }; }), height: 110 });
    $('#in-feed-s').textContent = 'About ' + Math.round(avg(function (s) { return s.feeds; })) + ' a day';
    UI.bars($('#in-nap'), { items: st.map(function (x) { return { label: lab(x.k), v: x.s.nappies, parts: [{ v: x.s.nappies - Math.min(x.s.wet, x.s.dirty), color: 'var(--nappy)' }, { v: Math.min(x.s.wet, x.s.dirty), color: '#c08a1e' }] }; }), height: 110 });
    $('#in-nap-s').textContent = 'About ' + Math.round(avg(function (s) { return s.nappies; })) + ' a day';
    var gr = S.ev.filter(function (e) { return e.k === 'grow' && e.kg; }).sort(function (a, b) { return a.t - b.t; });
    if (gr.length) { UI.line($('#in-grow'), { points: gr.map(function (e) { return { t: e.t, v: S.set.wt === 'lb' ? e.kg * 2.2046 : e.kg }; }), fmt: function (v) { return S.set.wt === 'lb' ? (Math.round(v * 10) / 10) + ' lb' : (Math.round(v * 100) / 100) + ' kg'; }, height: 150 }); }
    else $('#in-grow').innerHTML = '<p class="bb-none" style="padding:6px 2px">Add a weight from the red book or a weigh-in to see the line.</p>';
  }
  $('#in-grow-add').onclick = function () { openLog('grow', null); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#s-name').value = S.baby ? S.baby.name : ''; $('#s-born').value = S.baby ? S.baby.born : ''; $('#s-born').max = ymd();
    $$('#s-vol [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.vol); b.onclick = function () { S.set.vol = b.getAttribute('data-v'); save(); renderSet(); }; });
    $$('#s-wt [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.wt); b.onclick = function () { S.set.wt = b.getAttribute('data-v'); save(); renderSet(); }; });
  }
  $('#s-name').addEventListener('change', function () { var v = this.value.trim().slice(0, 24); if (!v) { this.value = S.baby ? S.baby.name : ''; return; } S.baby = S.baby || { born: ymd() }; S.baby.name = v; save(); UI.toast('Saved'); });
  $('#s-born').addEventListener('change', function () { if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(this.value)) return; S.baby = S.baby || { name: 'Baby' }; S.baby.born = this.value; save(); UI.toast('Saved'); });
  $('#s-copy').onclick = function () {
    var rows = ['When,What,Details'].concat(sorted().map(function (e) { var d = new Date(e.t); return ymd(d) + ' ' + hm(e.t) + ',' + KIND[e.k].name + ',"' + detail(e).replace(/"/g, "'") + '"'; }));
    try { navigator.clipboard.writeText(rows.join('\\n')); UI.toast('Copied ' + plural(S.ev.length, 'entry').replace('entrys', 'entries')); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S.baby = null; S.ev = []; S.run = {}; save(); UI.pop(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderHome(); } });
  };

  /* ---------- moving around ---------- */
  $$('[data-ins]').forEach(function (b) { b.innerHTML = icon('chart'); b.onclick = function () { if (!S.baby) { UI.need('#f-name', 'Add their name first'); return; } UI.push('ins'); renderIns(); }; });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  setInterval(function () { if (!document.hidden && UI.top() === 'home' && !$('.ui-sheet.is-open')) { renderNext(); renderTiles(); } }, 60000);
  renderHome(); UI.show('home'); startTick();
})();
<\/script>
</body>
</html>
`;export{e as default};