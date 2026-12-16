var e=`<!doctype html>
<!-- NAME: Quit
IDEA: Count every second since you stopped, ride out urges with one tap, and see what you have won back.
SHORT: Count the days since you quit
PALETTE: #f3f2fa, #5b4bdb, #ffffff, #15132b, #ff9b54
MODEL: I Am Sober, QUITTR, Days Since, Nomo -->
<html lang="en" data-seed="#5b4bdb" data-mood="light" data-corners="round" data-density="airy" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f3f2fa">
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
"say": "What you've saved by not doing it",
"icon": "coin",
"hide": ".qt-sec:has(#figs)"
},
{
"id": "why",
"label": "Your reasons",
"say": "Why you're quitting, there when you need it",
"icon": "note",
"hide": ".qt-sec:has(#why)"
},
{
"id": "prog",
"label": "Progress",
"say": "Every free day, your slips and what sets them off",
"icon": "chart",
"hide": "[aria-label=Progress]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(21, 19, 43, .04), 0 10px 26px rgba(21, 19, 43, .07); --dawn: #ff9b54; --dawn2: #ffcf70; }
.qt-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.qt-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.qt-top .ui-largetitle { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.qt-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.qt-rb { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.qt-rb:active { transform: scale(.9); transition-duration: 60ms; }
.qt-rb svg.ui-i { width: 22px; height: 22px; }

/* which thing they are quitting, when there is more than one */
.qt-pick { display: flex; gap: 8px; overflow-x: auto; padding: 14px var(--side) 0; scrollbar-width: none; }
.qt-pick::-webkit-scrollbar { display: none; }
.qt-pick button { flex: none; display: flex; align-items: center; gap: 6px; height: 34px; padding: 0 14px 0 10px; border-radius: 17px; background: var(--fill); color: var(--ink); font: 600 15px/1 var(--ui-font); }
.qt-pick button svg.ui-i { width: 18px; height: 18px; }
.qt-pick button.on { background: var(--ink); color: var(--bg); }

/* the counter: a band that runs edge to edge, with a dawn that rises towards their goal */
.qt-band { position: relative; margin: 16px var(--side) 0; border-radius: 28px; overflow: hidden; color: #fff; background: #211a52; min-height: 236px; isolation: isolate; }
.qt-band svg.sky { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
.qt-band .tx { padding: 20px 22px 0; max-width: 62%; }
.qt-band .lab { font: 600 15px/20px var(--ui-font); color: rgba(255, 255, 255, .78); margin: 0; }
.qt-band .big { display: flex; align-items: baseline; gap: 8px; margin-top: 6px; }
.qt-band .big b { font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.qt-band .big span { font: 700 22px/1 var(--ui-display); letter-spacing: -0.01em; }
.qt-band .clock { margin-top: 10px; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: rgba(255, 255, 255, .86); }
.qt-band .goal { position: absolute; left: 22px; right: 22px; bottom: 18px; }
.qt-band .goal p { margin: 0 0 8px; display: flex; justify-content: space-between; font: 600 13px/18px var(--ui-font); color: rgba(255, 255, 255, .86); }
.qt-band .goal .bar { height: 6px; border-radius: 3px; background: rgba(255, 255, 255, .2); overflow: hidden; }
.qt-band .goal .bar i { display: block; height: 100%; width: 0; border-radius: 3px; background: linear-gradient(90deg, var(--dawn2), var(--dawn)); transition: width 700ms var(--ease); }

/* 0.39: the sky runs edge to edge, from the top of the screen, with the title and buttons on it; the page under it
   carries its colour down. Fewer empty stretches, more depth (Julian, 15 December). */
.qt-in { position: relative; }
#home .qt-in:has(#home-body:not([hidden])) .qt-top { position: absolute; z-index: 2; left: 0; right: 0; top: 0; color: #fff; padding-top: calc(var(--safe-top) + 14px); }
#home .qt-in:has(#home-body:not([hidden])) .qt-top p { color: rgba(255, 255, 255, .78); }
#home .qt-in:has(#home-body:not([hidden])) .qt-rb { background: rgba(255, 255, 255, .16); color: #fff; box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .28); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.qt-rbs { display: flex; gap: 10px; flex: none; }
#home .qt-band { margin: 0; border-radius: 0; min-height: calc(var(--safe-top) + 388px); box-shadow: 0 18px 40px -22px #2a2160; }
#home .qt-band .tx { padding-top: calc(var(--safe-top) + 112px); max-width: 64%; }
#home .qt-band .big b { font-size: 76px; }
#home .qt-band .goal { bottom: 22px; }
#home .qt-in:has(#pick:not([hidden])) .qt-band .tx { padding-top: calc(var(--safe-top) + 150px); }
#home .qt-pick { position: absolute; z-index: 2; left: 0; right: 0; top: calc(var(--safe-top) + 86px); padding-top: 0; }
#home .qt-pick button { background: rgba(255, 255, 255, .16); color: #fff; }
#home .qt-pick button.on { background: #fff; color: #2a2160; }
.qt-fig.has-ic { position: relative; padding-left: 50px; min-height: 40px; }
.qt-fig .fi { position: absolute; left: 0; top: 2px; width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; color: var(--fc); background: color-mix(in srgb, var(--fc) 15%, transparent); }
.qt-fig .fi svg.ui-i { width: 21px; height: 21px; }
.qt-sec { margin-top: 30px; }
/* the main things to do today */
.qt-acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px var(--side) 0; }
.qt-act { display: flex; align-items: center; gap: 12px; padding: 14px 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); min-width: 0; }
.qt-act:active { transform: scale(.97); transition-duration: 60ms; }
.qt-act .ic { width: 38px; height: 38px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.qt-act .ic svg.ui-i { width: 22px; height: 22px; }
.qt-act b { display: block; font: 700 16px/20px var(--ui-font); }
.qt-act small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.qt-act.done .ic { background: var(--good-soft); color: var(--good); }
.qt-act > span:last-child { min-width: 0; }

.qt-sos { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 12px var(--side) 0; height: 56px; width: calc(100% - var(--side) * 2); border-radius: 28px; background: var(--ink); color: var(--bg); font: 700 17px/1 var(--ui-font); }
.qt-sos:active { transform: scale(.97); transition-duration: 60ms; }
.qt-sos svg.ui-i { width: 22px; height: 22px; }

/* sections straight on the page */
.qt-sec { margin-top: 34px; }
.qt-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.qt-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.qt-sh span, .qt-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.qt-sh button { color: var(--accent); font-weight: 600; }

.qt-figs { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 16px; padding: 0 var(--side); }
.qt-fig b { display: block; font: 800 25px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.qt-fig span { display: block; margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.qt-fig.add b { color: var(--accent); font-size: 17px; font-weight: 700; letter-spacing: 0; }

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

/* milestones */
.qt-ms { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px 6px; padding: 0 calc(var(--side) - 4px); }
.qt-m { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.qt-m svg { width: 52px; height: 58px; }
.qt-m b { font: 700 13px/16px var(--ui-font); color: var(--ink); }
.qt-m small { font: 500 12px/15px var(--ui-font); color: var(--ink3); }
.qt-m.off svg { filter: grayscale(1); opacity: .35; }
.qt-m.next small { color: var(--accent); font-weight: 700; }

.qt-panel { margin: 0 var(--side); padding: 14px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.qt-trig { display: grid; gap: 12px; padding: 0 var(--side); }
.qt-trig > div { display: grid; grid-template-columns: 110px 1fr 28px; align-items: center; gap: 10px; font: 500 15px/20px var(--ui-font); }
.qt-trig i { display: block; height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.qt-trig i em { display: block; height: 100%; border-radius: 5px; background: var(--accent); }
.qt-trig b { text-align: right; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink2); }
.qt-note { padding: 0 var(--side); font: 500 15px/21px var(--ui-font); color: var(--ink2); margin: 0; }

.ui-cal-d.slip span { background: color-mix(in srgb, var(--bad) 16%, transparent); color: var(--bad); font-weight: 700; border-radius: 50%; }
.ui-cal-d.free span { background: var(--accent-soft); color: var(--accent); font-weight: 700; border-radius: 50%; }

/* first open */
.qt-first { padding: 18px var(--side) 0; }
.qt-first h2 { font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; margin: 8px 0 6px; }
.qt-first p { margin: 0; font: 500 17px/24px var(--ui-font); color: var(--ink2); }
.qt-art { display: block; width: 100%; height: 190px; border-radius: 28px; overflow: hidden; }
.qt-presets { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
.qt-preset { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); font: 600 16px/20px var(--ui-font); color: var(--ink); text-align: left; }
.qt-preset:active { transform: scale(.97); transition-duration: 60ms; }
.qt-preset .ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; flex: none; color: #fff; }
.qt-preset .ic svg.ui-i { width: 20px; height: 20px; }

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
.qt-help { padding: 18px var(--side) 28px; font: 500 14px/20px var(--ui-font); color: var(--ink2); text-align: center; }
.qt-help a { color: var(--accent); font-weight: 600; }

.qt-how { display: grid; gap: 10px; padding: 0 var(--side); }
.qt-how button { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); font: 600 16px/21px var(--ui-font); border: 2px solid transparent; }
.qt-how button.on { border-color: var(--accent); }
.qt-how button i { width: 12px; height: 12px; border-radius: 50%; flex: none; }
.qt-moods { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; padding: 0 var(--side); }
.qt-moods button { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 10px 0; border-radius: 16px; background: var(--fill); font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.qt-moods button.on { background: var(--accent); color: var(--accent-ink); }
.qt-moods svg { width: 30px; height: 30px; }
.qt-colors { display: flex; gap: 12px; padding: 0 var(--side); }
.qt-colors button { width: 34px; height: 34px; border-radius: 50%; box-shadow: inset 0 0 0 2px rgba(0, 0, 0, .06); }
.qt-colors button.on { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
.qt-money { display: flex; align-items: center; gap: 10px; padding: 0 var(--side); }
.qt-money span { font: 600 17px/1 var(--ui-font); color: var(--ink2); width: 54px; }
.qt-cost { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 0 var(--side); }
.qt-cost label span { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 0 0 6px 4px; }
.qt-photo { margin: 12px var(--side) 0; height: 150px; border-radius: 18px; background: var(--fill) center / cover no-repeat; display: grid; place-items: center; color: var(--ink2); font: 600 15px/20px var(--ui-font); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen" id="home">
    <header class="ui-nav float">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title" id="home-navt">Today</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-prog aria-label="Progress"></button><button class="ui-navbtn" type="button" data-settings aria-label="Settings"></button></div>
    </header>
    <div class="ui-scroll">
      <div class="qt-in">
        <div class="qt-top"><div style="min-width:0"><h1 class="ui-largetitle" id="home-title">Today</h1><p id="home-date"></p></div><div class="qt-rbs"><button class="qt-rb" type="button" data-prog aria-label="Progress"></button><button class="qt-rb" type="button" data-settings aria-label="Settings"></button></div></div>
        <div id="home-body">
          <div class="qt-pick" id="pick" hidden></div>
          <div class="qt-band" id="band"></div>
          <div class="ui-week" id="week" style="padding:16px calc(var(--side) - 6px) 0"></div>
          <div class="qt-acts">
            <button class="qt-act" type="button" id="pledge"><span class="ic" data-ti="done"></span><span><b>Pledge</b><small id="pledge-s">For today</small></span></button>
            <button class="qt-act" type="button" id="check"><span class="ic" data-ti="moon"></span><span><b>Check in</b><small id="check-s">End of day</small></span></button>
          </div>
          <button class="qt-sos" type="button" id="sos"><span data-ti="heart"></span>I'm having an urge</button>
          <div class="qt-sec"><div class="qt-sh"><h2>Won back</h2><span id="won-s"></span></div><div class="qt-figs" id="figs"></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Why I'm quitting</h2><button type="button" id="why-add">Add</button></div><div class="qt-why" id="why"></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Next milestone</h2><span id="ms-s"></span></div><div class="qt-ms" id="ms-near"></div></div>
          <div style="height:28px"></div>
        </div>
        <div id="first" hidden>
          <div class="qt-first">
            <span class="qt-art" id="first-art"></span>
            <h2>What do you want to quit?</h2>
            <p>Pick one to start counting. Add more later.</p>
            <div class="qt-presets" id="presets"></div>
            <button class="ui-btn gray block" type="button" id="first-own" style="margin-top:12px">Something else</button>
          </div>
          <div style="height:28px"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- Progress -->
  <section class="ui-screen" id="prog" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Progress</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll">
      <div class="qt-in">
        <div class="qt-top" style="padding-top:4px"><div style="min-width:0"><h1 class="ui-largetitle">Progress</h1><p id="pg-sub"></p></div></div>
        <div class="qt-pick" id="pick2" hidden></div>
        <div id="pg-body">
          <div class="qt-sec" style="margin-top:22px"><div class="qt-figs" id="pg-figs"></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Milestones</h2><span id="pg-ms-s"></span></div><div class="qt-ms" id="pg-ms"></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Days free</h2><span>Tap a day to add a slip</span></div><div class="qt-panel"><div id="pg-cal"></div></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>When urges come</h2><span id="pg-urge-s"></span></div><div class="qt-panel"><div id="pg-urges"></div></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>What sets it off</h2></div><div class="qt-trig" id="pg-trig"></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>How you've felt</h2><span>Last 14 days</span></div><div class="qt-panel"><div id="pg-mood"></div></div></div>
          <div class="qt-sec"><div class="qt-sh"><h2>Slips</h2><span id="pg-slip-s"></span></div><div class="ui-list" id="pg-slips" style="margin:0 var(--side);box-shadow:var(--lift);border-radius:22px"></div></div>
        </div>
        <div style="height:28px"></div>
      </div>
    </div>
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
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="set-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my history</span></span></button>
          <button class="ui-row" type="button" id="set-wipe" data-confirm="Your counters, slips, urges, pledges and reasons. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="qt-note" style="margin-top:22px">Struggling? Talk to Samaritans for free, day or night, on <a href="tel:116123" style="color:var(--accent);font-weight:600">116 123</a>. Under 19? Childline is on <a href="tel:08001111" style="color:var(--accent);font-weight:600">0800 1111</a>.</p>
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
    <div class="ui-section" style="margin-top:8px"><div class="ui-list"><label class="ui-row"><span class="qt-preset" style="padding:0;box-shadow:none;background:none"><span class="ic" id="e-ic"></span></span><span class="ui-row-main"><input id="e-name" class="ui-plain" type="text" maxlength="32" autocomplete="off" placeholder="What are you quitting?" style="font:600 17px/22px var(--ui-font);width:100%;border:0;background:none;color:var(--ink);outline:none"></span></label></div></div>
    <div class="ui-section" style="margin-top:24px" id="e-when-sec"><div class="ui-section-head"><h3 class="ui-headline">When was the last time?</h3></div>
      <div class="ui-pad"><div class="ui-chips" id="e-when"><button class="ui-chip" type="button" data-v="now">Just now</button><button class="ui-chip" type="button" data-v="y">Yesterday</button><button class="ui-chip" type="button" data-v="pick">Pick a day</button></div></div>
      <div class="ui-pad" style="margin-top:10px" id="e-date-wrap" hidden><input class="ui-input" id="e-date" type="datetime-local"></div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">What it took from you each day</h3><span class="ui-footnote">Optional</span></div>
      <div class="qt-cost">
        <label><span>Money (£)</span><input class="ui-input" id="e-cost" type="number" inputmode="decimal" min="0" step="0.01" placeholder="e.g. 6.50"></label>
        <label><span>Time (minutes)</span><input class="ui-input" id="e-mins" type="number" inputmode="numeric" min="0" step="5" placeholder="e.g. 45"></label>
      </div>
    </div>
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Colour</h3></div><div class="qt-colors" id="e-colors"></div></div>
    <div class="ui-section" style="margin-top:36px" id="e-del-sec"><div class="ui-list"><button class="ui-row center" type="button" id="e-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Stop counting this</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- an urge -->
<div class="ui-sheet full" id="sosb" hidden role="dialog" aria-label="Ride out the urge">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="s-close">Close</button><h2></h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body">
    <div class="qt-sosb">
      <h1>This will pass.</h1>
      <p>Urges rise, peak and fade, usually within 10 to 20 minutes. Breathe with the circle.</p>
      <div class="qt-breath"><i id="s-circle"></i><b id="s-word">Breathe in</b></div>
      <div class="qt-left" id="s-left">10:00</div>
      <div class="qt-leftl">until the worst has passed</div>
    </div>
    <div class="qt-whyline" id="s-why" hidden><small>Why you're doing this</small><p id="s-why-t"></p></div>
    <div class="qt-idea"><small>Try this now</small><p id="s-idea"></p><button class="ui-btn sm tinted" type="button" id="s-next">Another idea</button></div>
    <div class="qt-sosacts">
      <button class="ui-btn block" type="button" id="s-ok">I made it through</button>
      <button class="ui-btn gray block" type="button" id="s-slip">I slipped</button>
    </div>
    <p class="qt-help">Feeling unsafe or overwhelmed? Samaritans are free, day or night: <a href="tel:116123">116 123</a>.</p>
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
    <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Anything on your mind?</h3><span class="ui-footnote">Optional</span></div><div class="ui-pad"><textarea class="ui-input" id="c-note" rows="3" maxlength="600" placeholder="Only you will see this" style="height:auto;padding-top:12px"></textarea></div></div>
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

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'quit:v1', DAY = 864e5, HR = 36e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var plural = function (n, w) { return n.toLocaleString('en-GB') + ' ' + w + (n === 1 ? '' : 's'); };
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var money = function (n) { return '£' + (n >= 1000 ? Math.round(n).toLocaleString('en-GB') : n.toFixed(2)); };
  var localInput = function (t) { var d = new Date(t - new Date(t).getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
  var COLORS = ['#5b4bdb', '#1f9d6b', '#e5508a', '#f27a2b', '#0fa3b5', '#d99a00'];
  var PRESETS = [
    ['Vaping', 'nosmoke', '#0fa3b5'], ['Smoking', 'nosmoke', '#8a6a52'], ['Drinking', 'glass', '#d99a00'], ['Porn', 'phone', '#5b4bdb'],
    ['Social media', 'phone', '#e5508a'], ['Gambling', 'game', '#1f9d6b'], ['Weed', 'leaf', '#4c8f3a'], ['Sugar', 'cup', '#f27a2b']
  ];
  var TRIGGERS = ['Stress', 'Boredom', 'Alone', 'Late at night', 'Tired', 'Friends', 'After drinking', 'Arguing', 'Phone in bed', 'Feeling low', 'Celebrating', 'Habit'];
  var IDEAS = [
    'Put your phone in another room for 20 minutes.', 'Drink a big glass of cold water, slowly.', 'Go for a walk round the block, even a short one.',
    'Text someone you trust. You don\\'t have to say why.', 'Do 20 press-ups or squats, right now.', 'Take a cold shower or splash your face.',
    'Write down what you\\'re feeling, exactly as it is.', 'Leave the room you\\'re in. Change where you are.', 'Eat something: an apple, a handful of nuts.',
    'Put on a song you love and listen to the whole thing.', 'Tidy one small thing: a drawer, your desk.', 'Name five things you can see and four you can hear.'
  ];
  var MS = [[1, '1 day'], [3, '3 days'], [7, '1 week'], [14, '2 weeks'], [30, '1 month'], [60, '2 months'], [90, '90 days'], [180, '6 months'], [365, '1 year'], [730, '2 years']];
  var MOODS = [['Rough', 1], ['Low', 2], ['Okay', 3], ['Good', 4], ['Great', 5]];

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.items);
  if (fresh) S = { items: [], cur: '', slips: {}, urges: {}, pledges: {}, checks: {}, reasons: [], goal: 90 };
  ['slips', 'urges', 'pledges', 'checks'].forEach(function (k) { S[k] = S[k] || {}; });
  S.reasons = S.reasons || []; S.goal = S.goal || 90;
  var save = function () { UI.store.set(KEY, S); };
  // What they typed in while the app was being made (window.host.imported): each row a thing they are quitting, counted from now.
  if (fresh && host && Array.isArray(host.imported)) {
    host.imported.forEach(function (list) { (list && list.rows || []).forEach(function (r) {
      var n = String(r.name || r.title || r.what || Object.values(r)[0] || '').trim().slice(0, 32); if (!n) return;
      var p = PRESETS.filter(function (x) { return x[0].toLowerCase() === n.toLowerCase(); })[0];
      S.items.push({ id: uid(), name: n, icon: p ? p[1] : 'target', color: p ? p[2] : COLORS[S.items.length % COLORS.length], since: Date.now(), start: Date.now(), cost: 0, mins: 0 });
    }); });
    if (S.items.length) { S.cur = S.items[0].id; save(); }
  }
  if (fresh && !S.items.length && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), a = { id: uid(), name: 'Vaping', icon: 'nosmoke', color: '#0fa3b5', start: now - 61 * DAY, since: now - 23 * DAY - 8 * HR - 29 * 6e4, cost: 4.5, mins: 40 };
    S.items.push(a); S.cur = a.id;
    S.slips[a.id] = [{ t: now - 41 * DAY - 3 * HR, trig: ['Stress', 'Late at night'], note: 'Exam week. Keep the charger out of my room.' }, { t: a.since, trig: ['Friends', 'After drinking'], note: '' }];
    S.urges[a.id] = []; [1, 2, 2, 4, 5, 7, 9, 12, 15, 19, 22].forEach(function (d, i) { S.urges[a.id].push(now - d * DAY - (i % 3 === 0 ? 2 : i % 3 === 1 ? 9 : 14) * HR); });
    for (var i = 0; i < 20; i++) { var k = ymd(new Date(now - i * DAY)); if (i !== 6) S.pledges[k] = now - i * DAY; if (i > 0 && i < 15) S.checks[k] = { how: i % 5 === 0 ? 'urge' : 'free', mood: [4, 3, 4, 5, 3, 4, 2, 4, 5, 4, 3, 4, 5, 4][i - 1] }; }
    S.reasons = [{ id: uid(), text: 'Breathe properly on the five-a-side pitch again' }, { id: uid(), text: 'Save for the Lisbon trip in June' }, { id: uid(), text: 'Not owing anything to a little plastic stick' }];
  }

  var item = function (id) { return S.items.filter(function (x) { return x.id === (id || S.cur); })[0] || S.items[0] || null; };
  var slips = function (it) { return (S.slips[it.id] = S.slips[it.id] || []); };
  var urges = function (it) { return (S.urges[it.id] = S.urges[it.id] || []); };
  var runs = function (it) { // every stretch free, from the start, broken by slips
    var ts = slips(it).map(function (s) { return s.t; }).filter(function (t) { return t > it.start; }).sort(function (a, b) { return a - b; });
    var out = [], from = it.start; ts.forEach(function (t) { out.push(t - from); from = t; }); out.push(Date.now() - from); return out;
  };
  var best = function (it) { return Math.max.apply(null, runs(it)); };
  var slipDays = function (it) { var o = {}; slips(it).forEach(function (s) { o[ymd(new Date(s.t))] = 1; }); return o; };
  var totalFree = function (it) { var days = Math.floor((Date.now() - it.start) / DAY) + 1, sd = Object.keys(slipDays(it)).filter(function (k) { return parse(k).getTime() >= new Date(it.start).setHours(0, 0, 0, 0); }).length; return Math.max(0, days - sd); };
  var split = function (ms) { ms = Math.max(0, ms); return { d: Math.floor(ms / DAY), h: Math.floor(ms % DAY / HR), m: Math.floor(ms % HR / 6e4), s: Math.floor(ms % 6e4 / 1e3) }; };
  var nextMs = function (days) { for (var i = 0; i < MS.length; i++) if (MS[i][0] > days) return MS[i]; return null; };

  /* ---------- the drawings, made for this app ---------- */
  function sky(frac) { // a dawn that rises as they near their goal; the words sit in the open sky at the top left
    var f = Math.max(0, Math.min(1, frac)), sy = 150 - f * 95, glow = .35 + f * .5;
    return '<svg class="sky" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<linearGradient id="qs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#211a52"/><stop offset=".55" stop-color="#4a2f86"/><stop offset="1" stop-color="#c2577a"/></linearGradient>' +
      '<radialGradient id="qg" cx="252" cy="' + sy + '" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf70" stop-opacity="' + glow + '"/><stop offset="1" stop-color="#ffcf70" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="360" height="240" fill="url(#qs)"/><rect width="360" height="240" fill="url(#qg)"/>' +
      [[28, 30, 1.1], [70, 62, .8], [118, 22, 1], [210, 40, .9], [250, 16, .7], [330, 54, 1], [176, 70, .6], [300, 92, .7]].map(function (s, i) { return '<circle' + (i % 2 ? '' : ' class="ui-twinkle" style="animation-delay:-' + (i * .9).toFixed(1) + 's"') + ' cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '" fill="#fff" opacity="' + (.75 - f * .5) + '"/>'; }).join('') +
      '<circle cx="252" cy="' + sy + '" r="30" fill="#ffcf70"/><circle cx="252" cy="' + sy + '" r="22" fill="#ffe3a3"/>' +
      '<path d="M0 196 C60 176 110 186 160 194 S260 180 360 168 V240 H0Z" fill="#2c1f5c" opacity=".92"/>' +
      '<path d="M0 214 C80 198 140 210 210 214 S300 204 360 198 V240 H0Z" fill="#1c1442"/>' +
      '<path d="M228 192l10-16 10 16zM246 194l8-12 8 12zM44 202l9-14 9 14z" fill="#160f38"/></svg>';
  }
  function firstArt() {
    return '<svg viewBox="0 0 360 190" width="100%" height="190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="fa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2160"/><stop offset=".7" stop-color="#6b3c8f"/><stop offset="1" stop-color="#e07a6f"/></linearGradient></defs>' +
      '<rect width="360" height="190" fill="url(#fa)"/><circle class="ui-breathe" cx="180" cy="176" r="64" fill="#ffcf70" opacity=".25"/><circle cx="180" cy="176" r="38" fill="#ffcf70"/><circle cx="180" cy="176" r="28" fill="#ffe3a3"/>' +
      '<path d="M0 162 C70 146 120 156 180 162 S290 148 360 140 V190 H0Z" fill="#2c1f5c"/><path d="M0 176 C90 166 160 178 220 180 S310 172 360 168 V190 H0Z" fill="#1c1442"/>' +
      '<g fill="#fff" opacity=".8"><circle class="ui-twinkle" cx="40" cy="30" r="1.2"/><circle cx="92" cy="58" r=".9"/><circle class="ui-twinkle" style="animation-delay:-1.6s" cx="140" cy="20" r="1"/><circle cx="250" cy="36" r="1.1"/><circle class="ui-twinkle" style="animation-delay:-2.7s" cx="312" cy="64" r=".9"/><circle cx="214" cy="74" r=".7"/></g></svg>';
  }
  function medal(days, on) {
    var c = days >= 365 ? ['#f0c24b', '#b8860b'] : days >= 90 ? ['#c9d3e0', '#7d8ba0'] : days >= 30 ? ['#e8a36b', '#a85d2a'] : ['#b6a8ff', '#5b4bdb'];
    var label = days >= 365 ? days / 365 + 'y' : days >= 30 && days % 30 === 0 ? days / 30 + 'm' : days % 7 === 0 && days >= 7 ? days / 7 + 'w' : days + 'd';
    return '<svg viewBox="0 0 52 58" aria-hidden="true"><path d="M17 2h8l-4 18h-9zM27 2h8l5 18h-9z" fill="' + (on ? '#e5508a' : '#bbb') + '"/><path d="M27 2h8l5 18h-9z" fill="' + (on ? '#5b4bdb' : '#999') + '"/>' +
      '<circle cx="26" cy="36" r="19" fill="' + c[1] + '"/><circle cx="26" cy="36" r="15.5" fill="' + c[0] + '"/><circle cx="26" cy="36" r="15.5" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="2 2.4"/>' +
      '<text x="26" y="41" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="13" fill="' + c[1] + '">' + label + '</text></svg>';
  }
  function face(n) {
    var m = { 1: 'M10 22q6-5 12 0', 2: 'M10 21q6-2.5 12 0', 3: 'M10 20h12', 4: 'M10 19q6 3.5 12 0', 5: 'M9 18q7 7 14 0' }[n];
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="11.5" cy="13" r="1.8" fill="currentColor"/><circle cx="20.5" cy="13" r="1.8" fill="currentColor"/><path d="' + m + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  }

  /* ---------- Today ---------- */
  var tick = 0;
  function pickers() {
    ['#pick', '#pick2'].forEach(function (sel) {
      var el = $(sel); el.hidden = S.items.length < 2;
      el.innerHTML = S.items.map(function (it) { return '<button type="button" data-pk="' + it.id + '" class="' + (item().id === it.id ? 'on' : '') + '">' + icon(it.icon) + esc(it.name) + '</button>'; }).join('');
      $$(sel + ' [data-pk]').forEach(function (b) { b.onclick = function () { S.cur = b.getAttribute('data-pk'); save(); renderHome(); if (UI.top() === 'prog') renderProg(); }; });
    });
  }
  function renderHome() {
    var it = item(), now = new Date();
    $('#home-date').textContent = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('#home-body').hidden = !it; $('#first').hidden = !!it;
    if (!it) { $('#first-art').innerHTML = firstArt(); renderPresets(); return; }
    pickers();
    var ms = Date.now() - it.since, t = split(ms), nx = nextMs(t.d), g = S.goal, gf = Math.min(1, ms / (g * DAY));
    $('#band').innerHTML = sky(gf) + '<div class="tx"><p class="lab">Free of ' + esc(it.name.toLowerCase()) + ' for</p><div class="big"><b id="b-d">' + t.d.toLocaleString('en-GB') + '</b><span>' + (t.d === 1 ? 'day' : 'days') + '</span></div><div class="clock" id="b-c"></div></div>' +
      '<div class="goal"><p><span>' + (ms >= g * DAY ? 'Goal reached: ' + g + ' days' : 'Day ' + (t.d + 1) + ' of ' + g) + '</span><span>' + Math.floor(gf * 100) + '%</span></p><div class="bar"><i id="b-bar"></i></div></div>';
    requestAnimationFrame(function () { var b = $('#b-bar'); if (b) b.style.width = (gf * 100).toFixed(1) + '%'; });
    paintClock();
    var sd = slipDays(it), ck = function (k) { return S.checks[k]; };
    UI.week($('#week'), { end: ymd(), frac: function (k) { if (parse(k).getTime() < new Date(it.start).setHours(0, 0, 0, 0)) return null; if (sd[k]) return 1; var c = ck(k); return c ? 1 : S.pledges[k] ? .5 : 0; },
      color: function (k) { return sd[k] ? 'var(--bad)' : 'var(--accent)'; }, onTap: function (k) { if (k === ymd()) openCheck(); else openCheck(k); } });
    var td = ymd(), p = S.pledges[td], c = S.checks[td];
    $('#pledge').classList.toggle('done', !!p); $('#pledge-s').textContent = p ? 'Made at ' + clock(p) : 'For today';
    $('#check').classList.toggle('done', !!c); $('#check-s').textContent = c ? ({ free: 'A free day', urge: 'Urges, but free', slip: 'A slip, logged' })[c.how] : 'End of day';
    renderFigs(it); renderWhy(); renderNear(it);
  }
  function paintClock() {
    var it = item(); if (!it) return; var t = split(Date.now() - it.since), c = $('#b-c'), d = $('#b-d');
    if (c) c.textContent = t.h + 'h ' + ('0' + t.m).slice(-2) + 'm ' + ('0' + t.s).slice(-2) + 's';
    if (d && +d.textContent.replace(/,/g, '') !== t.d) renderHome();
  }
  clearInterval(tick); tick = setInterval(function () { if (UI.top() === 'home' && !document.hidden) paintClock(); }, 1000);
  function renderFigs(it) {
    var days = (Date.now() - it.since) / DAY, html = '';
    if (it.cost) html += fig(money(it.cost * days), 'saved since your last time', 'wallet', '#1f9d6b');
    if (it.mins) { var h = it.mins * days / 60; html += fig(h >= 48 ? Math.floor(h / 24) + ' days' : Math.floor(h) + ' hours', 'of your time back', 'clock', '#2f7de1'); }
    html += fig(plural(urges(it).filter(function (u) { return u > it.since; }).length, 'urge'), 'ridden out this run', 'heart', '#d6457a');
    html += fig(plural(Math.floor(best(it) / DAY), 'day'), 'your best run', 'trophy', '#d99a1c');
    if (!it.cost && !it.mins) html += '<button class="qt-fig add" type="button" id="fig-add"><b>Add what it cost you</b><span>To see money and time saved</span></button>';
    $('#figs').innerHTML = html; $('#won-s').textContent = 'Since ' + nice(it.since, { day: 'numeric', month: 'short' });
    var fa = $('#fig-add'); if (fa) fa.onclick = function () { openEdit(it); };
  }
  function fig(b, s, ic, c) { return '<div class="qt-fig' + (ic ? ' has-ic' : '') + '"' + (c ? ' style="--fc:' + c + '"' : '') + '>' + (ic ? '<i class="fi">' + icon(ic) + '</i>' : '') + '<b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>'; }
  function renderWhy() {
    $('#why').innerHTML = S.reasons.map(function (r, i) {
      return '<button type="button" class="qt-rs ' + (r.photo ? 'ph' : 'c' + (i % 4)) + '" data-why="' + r.id + '"' + (r.photo ? ' style="background-image:url(' + r.photo + ')"' : '') + '><p>' + esc(r.text || '') + '</p></button>';
    }).join('') + '<button type="button" class="qt-rs new" id="why-new">' + icon('add') + '<span>' + (S.reasons.length ? 'Another reason' : 'Add your first reason') + '</span></button>';
    $$('#why [data-why]').forEach(function (b) { b.onclick = function () { openWhy(b.getAttribute('data-why')); }; });
    $('#why-new').onclick = function () { openWhy(); };
  }
  function renderNear(it) {
    var d = Math.floor((Date.now() - it.since) / DAY), i = 0; while (i < MS.length && MS[i][0] <= d) i++;
    var from = Math.max(0, Math.min(i - 2, MS.length - 5)), list = MS.slice(from, from + 5);
    $('#ms-near').innerHTML = list.map(function (m) { var on = d >= m[0], nxt = MS[i] && MS[i][0] === m[0]; return '<div class="qt-m' + (on ? '' : ' off') + (nxt ? ' next' : '') + '">' + medal(m[0], on) + '<b>' + m[1] + '</b><small>' + (on ? 'Done' : nxt ? 'In ' + plural(m[0] - d, 'day') : '') + '</small></div>'; }).join('');
    var nx = MS[i]; $('#ms-s').textContent = nx ? nx[1] + ' in ' + plural(nx[0] - d, 'day') : 'Every milestone reached';
  }
  function renderPresets() {
    $('#presets').innerHTML = PRESETS.map(function (p, i) { return '<button class="qt-preset" type="button" data-pr="' + i + '"><span class="ic" style="background:' + p[2] + '">' + icon(p[1]) + '</span>' + esc(p[0]) + '</button>'; }).join('');
    $$('#presets [data-pr]').forEach(function (b) { b.onclick = function () { var p = PRESETS[+b.getAttribute('data-pr')]; openEdit(null, { name: p[0], icon: p[1], color: p[2] }); }; });
  }

  /* ---------- pledge and check-in ---------- */
  $('#pledge').onclick = function () {
    var k = ymd(), was = S.pledges[k];
    if (was) { UI.toast('You pledged at ' + clock(was) + '. One day at a time.'); return; }
    S.pledges[k] = Date.now(); save(); renderHome();
    UI.toast('Pledged. Just today, that\\'s all.', { undo: function () { delete S.pledges[k]; save(); renderHome(); } });
  };
  var C = null;
  $('#check').onclick = function () { openCheck(); };
  function openCheck(k) {
    k = k || ymd(); var old = S.checks[k] || {};
    C = { k: k, how: old.how || '', mood: old.mood || 0 };
    $('#c-q').textContent = k === ymd() ? 'How did today go?' : 'How did ' + nice(parse(k), { weekday: 'long', day: 'numeric', month: 'short' }) + ' go?';
    $('#c-note').value = old.note || ''; paintCheck(); UI.sheet('chk');
  }
  function paintCheck() {
    var it = item(), n = esc((it ? it.name : '').toLowerCase());
    $('#c-how').innerHTML = [['free', 'A free day', 'var(--good)'], ['urge', 'I had urges, but stayed free', 'var(--warn)'], ['slip', 'I slipped', 'var(--bad)']].map(function (o) { return '<button type="button" data-how="' + o[0] + '" class="' + (C.how === o[0] ? 'on' : '') + '"><i style="background:' + o[2] + '"></i>' + o[1] + '</button>'; }).join('');
    $('#c-mood').innerHTML = MOODS.map(function (m) { return '<button type="button" data-md="' + m[1] + '" class="' + (C.mood === m[1] ? 'on' : '') + '">' + face(m[1]) + m[0] + '</button>'; }).join('');
    $$('#c-how [data-how]').forEach(function (b) { b.onclick = function () { C.how = b.getAttribute('data-how'); paintCheck(); }; });
    $$('#c-mood [data-md]').forEach(function (b) { b.onclick = function () { C.mood = +b.getAttribute('data-md'); paintCheck(); }; });
  }
  $('#c-cancel').onclick = function () { UI.close('chk'); };
  $('#c-save').onclick = function () {
    if (!C.how) { UI.toast('Pick how the day went first.'); return; }
    var k = C.k, prev = S.checks[k], it = item();
    S.checks[k] = { how: C.how, mood: C.mood || 0, note: $('#c-note').value.trim().slice(0, 600) }; save(); UI.close('chk'); renderHome();
    if (C.how === 'slip' && it && !Object.prototype.hasOwnProperty.call(slipDays(it), k)) { setTimeout(function () { openSlip(k === ymd() ? null : k); }, 380); return; }
    UI.toast(C.how === 'free' ? 'Another free day. Well done.' : C.how === 'urge' ? 'You felt it and didn\\'t act. That\\'s the work.' : 'Saved.', { undo: function () { if (prev) S.checks[k] = prev; else delete S.checks[k]; save(); renderHome(); } });
  };

  /* ---------- an urge ---------- */
  var sosT = 0, sosEnd = 0, breathT = 0, ideaI = 0;
  $('#sos').onclick = function () {
    var it = item(); if (!it) return;
    sosEnd = Date.now() + 10 * 6e4; ideaI = Math.floor(Math.random() * IDEAS.length);
    $('#s-idea').textContent = IDEAS[ideaI];
    var r = S.reasons.filter(function (x) { return x.text; }); $('#s-why').hidden = !r.length;
    if (r.length) $('#s-why-t').textContent = r[Math.floor(Math.random() * r.length)].text;
    UI.sheet('sosb'); $('#sosb')._onclose = stopSos; startSos();
  };
  function startSos() {
    var c = $('#s-circle'), w = $('#s-word'), phase = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var step = function () { phase = (phase + 1) % 4; var words = ['Breathe in', 'Hold', 'Breathe out', 'Hold']; w.textContent = words[phase]; if (!still) c.classList.toggle('in', phase === 0 || phase === 1); };
    c.classList.remove('in'); w.textContent = 'Breathe in'; void c.offsetWidth; if (!still) c.classList.add('in');
    clearInterval(breathT); breathT = setInterval(step, 4000);
    clearInterval(sosT); sosT = setInterval(paintLeft, 500); paintLeft();
  }
  function paintLeft() { var l = Math.max(0, sosEnd - Date.now()), m = Math.floor(l / 6e4), s = Math.floor(l % 6e4 / 1e3); $('#s-left').textContent = m + ':' + ('0' + s).slice(-2); if (!l) { $('#s-left').textContent = 'You did it'; clearInterval(sosT); } }
  function stopSos() { clearInterval(sosT); clearInterval(breathT); }
  $('#s-next').onclick = function () { ideaI = (ideaI + 1) % IDEAS.length; $('#s-idea').textContent = IDEAS[ideaI]; };
  $('#s-close').onclick = function () { UI.close('sosb'); };
  $('#s-ok').onclick = function () {
    var it = item(), u = urges(it), t = Date.now(); u.push(t); save(); UI.close('sosb'); renderHome();
    var n = u.filter(function (x) { return x > it.since; }).length;
    UI.toast('Urge ridden out. That\\'s ' + plural(n, 'urge') + ' this run.', { undo: function () { var i = u.indexOf(t); if (i > -1) u.splice(i, 1); save(); renderHome(); } });
  };
  $('#s-slip').onclick = function () { UI.close('sosb'); setTimeout(function () { openSlip(); }, 380); };

  /* ---------- a slip ---------- */
  var L = null;
  function openSlip(k) {
    var it = item(); if (!it) return;
    L = { when: k ? 'pick' : 'now', trig: [] };
    var d = Math.floor((Date.now() - it.since) / DAY);
    $('#l-kind').textContent = d >= 1 ? 'It happens. Your ' + plural(d, 'day') + ' still happened, and they count towards your total. Let\\'s note what set it off.' : 'It happens. Let\\'s note what set it off, so next time is easier.';
    $('#l-date').value = localInput(k ? parse(k).getTime() + 20 * HR : Date.now()); $('#l-note').value = ''; paintSlip(); UI.sheet('slip');
  }
  function paintSlip() {
    $$('#l-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === L.when); });
    $('#l-date-wrap').hidden = L.when !== 'pick';
    $('#l-trig').innerHTML = TRIGGERS.map(function (t) { return '<button class="ui-chip' + (L.trig.indexOf(t) > -1 ? ' on' : '') + '" type="button" data-tg="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
    $$('#l-trig [data-tg]').forEach(function (b) { b.onclick = function () { var t = b.getAttribute('data-tg'), i = L.trig.indexOf(t); if (i > -1) L.trig.splice(i, 1); else L.trig.push(t); paintSlip(); }; });
  }
  $$('#l-when [data-v]').forEach(function (b) { b.onclick = function () { L.when = b.getAttribute('data-v'); paintSlip(); }; });
  $('#l-cancel').onclick = function () { UI.close('slip'); };
  $('#l-save').onclick = function () {
    var it = item(), t = Date.now();
    if (L.when === 'earlier') t = Date.now() - 3 * HR;
    if (L.when === 'pick') { var v = $('#l-date').value; if (!v) { UI.toast('Pick when it happened.'); return; } t = new Date(v).getTime(); }
    if (t > Date.now()) t = Date.now();
    if (t < it.start) { it.start = t; }
    var s = { t: t, trig: L.trig.slice(), note: $('#l-note').value.trim().slice(0, 400) }, old = it.since, before = Math.floor((Math.min(Date.now(), t) - old) / DAY);
    slips(it).push(s); slips(it).sort(function (a, b) { return a.t - b.t; });
    if (t > it.since) it.since = t;
    var k = ymd(new Date(t)); if (!S.checks[k] || S.checks[k].how !== 'slip') S.checks[k] = Object.assign({}, S.checks[k] || {}, { how: 'slip' });
    save(); UI.close('slip'); renderHome(); if (UI.top() === 'prog') renderProg();
    UI.toast(t > old && before >= 1 ? plural(before, 'day') + ' still count. Day 1 starts now.' : 'Logged. You\\'re still going.', { ms: 5200, undo: function () { var a = slips(it), i = a.indexOf(s); if (i > -1) a.splice(i, 1); it.since = old; save(); renderHome(); if (UI.top() === 'prog') renderProg(); } });
  };

  /* ---------- reasons ---------- */
  var W = null;
  function openWhy(id) {
    var r = S.reasons.filter(function (x) { return x.id === id; })[0];
    W = { r: r || null, photo: r ? r.photo || '' : '' };
    $('#w-title').textContent = r ? 'Your reason' : 'Why I\\'m quitting'; $('#w-text').value = r ? r.text || '' : ''; $('#w-del-wrap').hidden = !r; paintPhoto(); UI.sheet('why-s');
    if (!r) setTimeout(function () { $('#w-text').focus(); }, 380);
  }
  function paintPhoto() { var b = $('#w-photo'); b.hidden = !(host && host.photo); b.style.backgroundImage = W.photo ? 'url(' + W.photo + ')' : ''; b.textContent = W.photo ? '' : 'Add a photo'; }
  $('#w-photo').onclick = async function () { if (!host || !host.photo) return; var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (p && p.thumb) { W.photo = p.thumb; paintPhoto(); } };
  $('#w-cancel').onclick = function () { UI.close('why-s'); };
  $('#w-save').onclick = function () {
    var text = $('#w-text').value.trim().slice(0, 140); if (!text && !W.photo) { UI.toast('Write your reason, or add a photo.'); return; }
    if (W.r) { W.r.text = text; W.r.photo = W.photo; } else S.reasons.push({ id: uid(), text: text, photo: W.photo });
    save(); UI.close('why-s'); renderWhy();
  };
  $('#w-del').onclick = function () { var r = W.r, i = S.reasons.indexOf(r); S.reasons.splice(i, 1); save(); UI.close('why-s'); renderWhy(); UI.toast('Reason deleted', { undo: function () { S.reasons.splice(i, 0, r); save(); renderWhy(); } }); };
  $('#why-add').onclick = function () { openWhy(); };

  /* ---------- Progress ---------- */
  var calMonth = new Date();
  function renderProg() {
    var it = item(); $('#pg-body').hidden = !it; if (!it) { $('#pg-sub').textContent = 'Start counting on the Today tab.'; return; }
    pickers();
    var cur = Math.floor((Date.now() - it.since) / DAY), b = Math.floor(best(it) / DAY), tf = totalFree(it), us = urges(it), sl = slips(it).filter(function (s) { return s.t >= it.start; });
    $('#pg-sub').textContent = it.name + ', since ' + nice(it.start, { day: 'numeric', month: 'long', year: 'numeric' });
    $('#pg-figs').innerHTML = fig(plural(cur, 'day'), 'this run') + fig(plural(b, 'day'), 'best run') + fig(plural(tf, 'day'), 'free in total') + fig(plural(us.length, 'urge'), 'ridden out') +
      (it.cost ? fig(money(it.cost * tf), 'saved in total') : '') + (it.mins ? fig(Math.round(it.mins * tf / 60) + ' hours', 'of time back in total') : '');
    var d = cur, reached = MS.filter(function (m) { return b >= m[0] || d >= m[0]; }).length;
    $('#pg-ms-s').textContent = reached + ' of ' + MS.length;
    $('#pg-ms').innerHTML = MS.map(function (m) { var on = d >= m[0], ever = b >= m[0]; return '<div class="qt-m' + (on ? '' : ' off') + '">' + medal(m[0], on) + '<b>' + m[1] + '</b><small>' + (on ? 'This run' : ever ? 'Reached before' : 'In ' + plural(m[0] - d, 'day')) + '</small></div>'; }).join('');
    var sd = slipDays(it), st = new Date(it.start).setHours(0, 0, 0, 0);
    UI.calendar($('#pg-cal'), { month: calMonth, mark: function (k) { var t = parse(k).getTime(); return sd[k] ? 'slip' : t >= st && k <= ymd() ? 'free' : ''; },
      onTap: function (k) { if (sd[k]) { UI.toast('A slip on ' + nice(parse(k)) + '. You kept going.'); return; } openSlip(k); } });
    var bk = [0, 0, 0, 0]; us.forEach(function (t) { var h = new Date(t).getHours(); bk[h < 6 ? 3 : h < 12 ? 0 : h < 18 ? 1 : 2]++; });
    UI.bars($('#pg-urges'), { items: [{ label: 'Morning', v: bk[0] }, { label: 'Afternoon', v: bk[1] }, { label: 'Evening', v: bk[2] }, { label: 'Night', v: bk[3] }], height: 120 });
    var top = bk.indexOf(Math.max.apply(null, bk)); $('#pg-urge-s').textContent = us.length ? 'Most in the ' + ['morning', 'afternoon', 'evening', 'night'][top] : 'None yet';
    var tc = {}; sl.forEach(function (s) { (s.trig || []).forEach(function (t) { tc[t] = (tc[t] || 0) + 1; }); });
    var tl = Object.keys(tc).sort(function (a, b2) { return tc[b2] - tc[a]; }).slice(0, 5), mx = tl.length ? tc[tl[0]] : 1;
    $('#pg-trig').innerHTML = tl.length ? tl.map(function (t) { return '<div><span>' + esc(t) + '</span><i><em style="width:' + (tc[t] / mx * 100) + '%"></em></i><b>' + tc[t] + '</b></div>'; }).join('') : '<p class="qt-note" style="padding:0">When you log a slip, what set it off shows here, so you can see it coming.</p>';
    var mood = []; for (var i = 13; i >= 0; i--) { var k = ymd(new Date(Date.now() - i * DAY)), c = S.checks[k]; mood.push({ label: nice(parse(k), { weekday: 'narrow' }), v: c && c.mood || 0, parts: c && c.mood ? [{ v: 1, color: c.how === 'slip' ? 'var(--bad)' : c.how === 'urge' ? 'var(--warn)' : 'var(--accent)' }] : null }); }
    UI.bars($('#pg-mood'), { items: mood, height: 110, fmt: function (v) { return v ? MOODS[v - 1][0] : 'No check-in'; } });
    $('#pg-slip-s').textContent = sl.length ? plural(sl.length, 'slip') : '';
    var rows = sl.slice().reverse();
    $('#pg-slips').innerHTML = rows.length ? rows.map(function (s, i) { return '<div class="ui-swipe" data-sl="' + i + '"><div class="ui-swipe-act">Delete</div><div class="ui-swipe-row ui-row"><span class="ui-row-main"><span class="ui-row-title">' + nice(s.t, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ' at ' + clock(s.t) + '</span><span class="ui-row-sub">' + esc((s.trig || []).join(', ') || 'No trigger noted') + (s.note ? ' · ' + esc(s.note) : '') + '</span></span></div></div>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">No slips</span><span class="ui-row-sub">Keep going.</span></span></div>';
    $$('#pg-slips [data-sl]').forEach(function (w) { var s = rows[+w.getAttribute('data-sl')]; UI.swipeRow(w, function () { delSlip(it, s); }); });
  }
  function delSlip(it, s) {
    var a = slips(it), i = a.indexOf(s), old = it.since; a.splice(i, 1);
    var later = a.filter(function (x) { return x.t > it.start; }).map(function (x) { return x.t; }); if (s.t === it.since) it.since = later.length ? Math.max.apply(null, later) : it.start;
    save(); renderProg(); renderHome();
    UI.toast('Slip deleted', { undo: function () { a.splice(i, 0, s); it.since = old; save(); renderProg(); renderHome(); } });
  }

  /* ---------- start or change a counter ---------- */
  var E = null;
  function openEdit(it, pre) {
    E = { it: it || null, name: it ? it.name : pre ? pre.name : '', icon: it ? it.icon : pre ? pre.icon : 'target', color: it ? it.color : pre ? pre.color : COLORS[S.items.length % COLORS.length], when: it ? '' : '' };
    $('#e-title').textContent = it ? it.name : 'Start counting'; $('#e-save').textContent = it ? 'Save' : 'Start';
    $('#e-name').value = E.name; $('#e-cost').value = it && it.cost ? it.cost : ''; $('#e-mins').value = it && it.mins ? it.mins : '';
    $('#e-when-sec').hidden = !!it; $('#e-del-sec').hidden = !it; $('#e-date').value = localInput(Date.now() - DAY); paintEdit(); UI.sheet('edit');
    if (!E.name) setTimeout(function () { $('#e-name').focus(); }, 380);
  }
  function paintEdit() {
    $('#e-ic').style.background = E.color; $('#e-ic').innerHTML = icon(E.icon);
    $$('#e-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === E.when); });
    $('#e-date-wrap').hidden = E.when !== 'pick';
    $('#e-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (E.color === c ? 'on' : '') + '" style="background:' + c + '" aria-label="Colour"></button>'; }).join('');
    $$('#e-colors [data-c]').forEach(function (b) { b.onclick = function () { E.color = b.getAttribute('data-c'); paintEdit(); }; });
  }
  $$('#e-when [data-v]').forEach(function (b) { b.onclick = function () { E.when = b.getAttribute('data-v'); paintEdit(); }; });
  $('#e-cancel').onclick = function () { UI.close('edit'); };
  $('#e-save').onclick = function () {
    var name = $('#e-name').value.trim().slice(0, 32); if (!name) { $('#e-name').focus(); UI.toast('Say what you\\'re quitting first.'); return; }
    var cost = Math.max(0, parseFloat($('#e-cost').value) || 0), mins = Math.max(0, parseInt($('#e-mins').value, 10) || 0);
    if (E.it) { E.it.name = name; E.it.color = E.color; E.it.cost = cost; E.it.mins = mins; }
    else {
      if (!E.when) { UI.toast('Say when the last time was, so the count is right.'); return; }
      var t = Date.now(); if (E.when === 'y') t = Date.now() - DAY; if (E.when === 'pick') { var v = $('#e-date').value; if (!v) { UI.toast('Pick the day it last happened.'); return; } t = Math.min(Date.now(), new Date(v).getTime()); }
      var p = PRESETS.filter(function (x) { return x[0].toLowerCase() === name.toLowerCase(); })[0];
      var it = { id: uid(), name: name, icon: p ? p[1] : E.icon, color: E.color, since: t, start: t, cost: cost, mins: mins };
      S.items.push(it); S.cur = it.id;
    }
    save(); UI.close('edit'); renderHome(); if (UI.top() === 'set') renderSet(); if (UI.top() === 'prog') renderProg();
  };
  $('#e-del').onclick = function () {
    var it = E.it, i = S.items.indexOf(it); S.items.splice(i, 1); if (S.cur === it.id) S.cur = S.items[0] ? S.items[0].id : '';
    save(); UI.close('edit'); renderHome(); if (UI.top() === 'set') renderSet();
    UI.toast('Stopped counting ' + it.name, { undo: function () { S.items.splice(i, 0, it); S.cur = it.id; save(); renderHome(); if (UI.top() === 'set') renderSet(); } });
  };
  $('#first-own').onclick = function () { openEdit(null, null); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#set-items').innerHTML = S.items.map(function (it) { return '<button class="ui-row" type="button" data-ed="' + it.id + '"><span class="qt-preset" style="padding:0;box-shadow:none;background:none"><span class="ic" style="background:' + it.color + '">' + icon(it.icon) + '</span></span><span class="ui-row-main"><span class="ui-row-title">' + esc(it.name) + '</span><span class="ui-row-sub">' + plural(Math.floor((Date.now() - it.since) / DAY), 'day') + ' free</span></span>' + icon('forward') + '</button>'; }).join('') +
      '<button class="ui-row" type="button" id="set-add"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Quit something else</span></span></button>';
    $$('#set-items [data-ed]').forEach(function (b) { b.onclick = function () { openEdit(item(b.getAttribute('data-ed'))); }; });
    $('#set-add').onclick = function () { openEdit(null, null); };
    $$('#set-goal [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.goal); b.onclick = function () { S.goal = +b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  }
  $('#set-copy').onclick = function () {
    var lines = ['What,Started,Free since,Slips,Urges ridden out'];
    S.items.forEach(function (it) { lines.push([it.name, nice(it.start, { day: 'numeric', month: 'short', year: 'numeric' }), nice(it.since, { day: 'numeric', month: 'short', year: 'numeric' }), slips(it).length, urges(it).length].join(',')); });
    try { navigator.clipboard.writeText(lines.join('\\n')); UI.toast('Copied'); } catch (e) { UI.toast('Couldn\\'t copy here'); }
  };
  $('#set-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S = { items: [], cur: '', slips: {}, urges: {}, pledges: {}, checks: {}, reasons: [], goal: old.goal };
    save(); renderSet(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderSet(); renderHome(); } });
  };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-prog]').forEach(function (b) { b.innerHTML = icon('chart'); b.onclick = function () { renderProg(); UI.push('prog'); }; });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'prog') renderProg(); else renderHome(); UI.show(to); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};