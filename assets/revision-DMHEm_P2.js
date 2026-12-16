var e=`<!doctype html>
<!-- NAME: Revision
IDEA: A revision timetable made from your exam dates: what to revise each day, a timer for every session, each topic rated red, amber or green, and a countdown to every paper.
SHORT: Your revision, day by day
PALETTE: #f6f7f9, #0b7a75, #ffffff, #17202b, #ffd43b
MODEL: My Study Life, Exam Countdown, Get Revising -->
<html lang="en" data-seed="#0b7a75" data-mood="light" data-corners="soft" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f7f9">
<title>Revision</title>
<script type="application/json" id="ui-features">
[
{
"id": "topics",
"label": "Topics in red, amber and green",
"say": "Rate each topic, and sessions go to the weakest first",
"icon": "list",
"hide": ""
},
{
"id": "tomorrow",
"label": "Tomorrow",
"say": "What's planned for tomorrow, under today",
"icon": "calendar",
"hide": ""
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --hl: #ffd43b; --red: #e03131; --amber: #f08c00; --green: #2f9e44; --lift: 0 1px 2px rgba(23, 32, 43, .05), 0 10px 24px rgba(23, 32, 43, .07); }
.rv-in { max-width: 720px; margin: 0 auto; }
.rv-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.rv-top h1 { margin: 0; }
.rv-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.rv-sec { margin-top: 26px; }
.rv-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.rv-sh h2 { margin: 0; font: 800 21px/27px var(--ui-display); letter-spacing: -0.015em; }
.rv-sh span, .rv-sh button { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.rv-sh button { color: var(--accent); }

/* the next exam */
.rv-next { --c: #0b7a75; --t: #fff; margin: 16px var(--side) 0; padding: 18px; border-radius: 24px; background: var(--c); color: var(--t); position: relative; overflow: hidden; display: grid; grid-template-columns: 1fr auto; gap: 4px 14px; align-items: end; text-align: left; width: calc(100% - 2 * var(--side)); }
.rv-next::before { content: ''; position: absolute; right: -40px; top: -50px; width: 190px; height: 190px; border-radius: 50%; background: color-mix(in srgb, var(--t) 12%, transparent); }
.rv-next small { font: 700 13px/17px var(--ui-font); opacity: .85; position: relative; }
.rv-next b { display: block; font: 800 24px/1.12 var(--ui-display); letter-spacing: -0.02em; position: relative; overflow-wrap: anywhere; }
.rv-next span { display: block; font: 500 15px/20px var(--ui-font); opacity: .86; position: relative; }
.rv-next .days { text-align: right; position: relative; grid-row: 1 / span 3; grid-column: 2; align-self: center; }
.rv-next .days em { display: block; font: 800 54px/1 var(--ui-display); font-style: normal; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.rv-next .days i { font-style: normal; font: 700 14px/18px var(--ui-font); opacity: .85; }

/* today's progress */
.rv-prog { display: flex; align-items: center; gap: 16px; margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.rv-prog .ui-ring { flex: none; }
.rv-prog b { display: block; font: 800 20px/24px var(--ui-display); letter-spacing: -0.01em; }
.rv-prog span { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.rv-prog .st { margin-left: auto; text-align: right; flex: none; }
.rv-prog .st b { font-size: 26px; line-height: 1; font-variant-numeric: tabular-nums; }

/* a session */
.rv-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.rv-ses { --c: #0b7a75; --t: #fff; display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 12px 12px 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.rv-ses:active { transform: scale(.985); transition-duration: 60ms; }
.rv-ses.done { box-shadow: none; background: color-mix(in srgb, var(--surface) 55%, transparent); }
.rv-ses.done .m b { text-decoration: line-through; text-decoration-thickness: 1.5px; color: var(--ink2); }
.rv-tile { width: 46px; height: 46px; flex: none; border-radius: 14px; display: grid; place-items: center; background: var(--c); color: var(--t); font: 800 19px/1 var(--ui-display); }
.rv-ses .m { flex: 1; min-width: 0; }
.rv-ses .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-ses .m small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rv-ses .m small .rv-dot { display: inline-block; margin-right: 6px; vertical-align: 1px; }
.rv-dot { width: 9px; height: 9px; border-radius: 50%; flex: none; }
.rv-go { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); }
.rv-go svg { width: 20px; height: 20px; }
.rv-go.tick { background: color-mix(in srgb, var(--good) 16%, transparent); color: var(--good); }
.rv-quiet { padding: 0 var(--side); font: 500 15px/21px var(--ui-font); color: var(--ink2); }

/* first open */
.rv-start { margin: 18px var(--side) 0; padding: 20px; border-radius: 24px; background: var(--surface); box-shadow: var(--lift); }
.rv-start svg.art { display: block; width: 100%; height: 120px; margin-bottom: 10px; }
.rv-start b { display: block; font: 800 24px/30px var(--ui-display); letter-spacing: -0.02em; }
.rv-start p { margin: 6px 0 14px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.rv-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.rv-chips button { padding: 9px 13px; border-radius: 18px; background: var(--fill); font: 600 15px/18px var(--ui-font); color: var(--ink); display: inline-flex; align-items: center; gap: 6px; }
.rv-chips button.on { background: var(--accent); color: var(--accent-ink); }
.rv-chips button em { width: 9px; height: 9px; border-radius: 50%; }

/* the timetable */
.rv-week { display: flex; align-items: center; justify-content: space-between; padding: 0 var(--side); margin-top: 14px; }
.rv-week b { font: 700 17px/22px var(--ui-font); }
.rv-days { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; padding: 0 var(--side); margin-top: 10px; }
.rv-day { display: grid; grid-template-columns: 52px 1fr; gap: 10px; align-items: start; width: 100%; padding: 10px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.rv-day.now { box-shadow: 0 0 0 2px var(--accent), var(--lift); }
.rv-day.past { opacity: .62; }
.rv-day .d { text-align: center; }
.rv-day .d small { display: block; font: 700 12px/16px var(--ui-font); color: var(--ink2); text-transform: none; }
.rv-day .d b { display: block; font: 800 22px/26px var(--ui-display); font-variant-numeric: tabular-nums; }
.rv-pills { display: flex; flex-wrap: wrap; gap: 6px; align-self: center; min-height: 30px; align-items: center; }
.rv-pill { --c: #0b7a75; --t: #fff; display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 14px; background: var(--c); color: var(--t); font: 700 13px/18px var(--ui-font); max-width: 100%; }
.rv-pill span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-pill.done { opacity: .45; }
.rv-pill svg { width: 14px; height: 14px; flex: none; }
.rv-pill.exam { background: var(--ink); color: var(--bg); }
.rv-pill.off { background: var(--fill); color: var(--ink2); }
.rv-bars { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 0 var(--side); }
.rv-bar { display: grid; grid-template-columns: 1fr auto; gap: 4px 10px; align-items: baseline; }
.rv-bar span { font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-bar b { font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.rv-bar i { grid-column: 1 / -1; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; display: flex; }
.rv-bar i em { display: block; height: 100%; }

/* exams and subjects */
.rv-exam { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.rv-exam .m { flex: 1; min-width: 0; }
.rv-exam .m b { display: block; font: 700 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-exam .m small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.rv-exam .n { text-align: right; flex: none; }
.rv-exam .n b { display: block; font: 800 24px/1 var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
.rv-exam .n small { font: 600 12px/16px var(--ui-font); color: var(--ink2); }
.rv-subj { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 0 var(--side); }
.rv-sc { --c: #0b7a75; display: flex; flex-direction: column; gap: 8px; padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); min-width: 0; }
.rv-sc .h { display: flex; align-items: center; gap: 8px; min-width: 0; }
.rv-sc .h b { font: 700 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-sc small { font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.rv-rag { display: flex; height: 8px; border-radius: 4px; overflow: hidden; background: var(--fill); }
.rv-rag em { display: block; height: 100%; }

/* a subject */
.rv-band { --c: #0b7a75; --t: #fff; margin: 0 var(--side); padding: 18px; border-radius: 24px; background: var(--c); color: var(--t); position: relative; overflow: hidden; }
.rv-band::before { content: ''; position: absolute; right: -40px; top: -50px; width: 170px; height: 170px; border-radius: 50%; background: color-mix(in srgb, var(--t) 12%, transparent); }
.rv-band h2 { margin: 0; font: 800 28px/1.1 var(--ui-display); letter-spacing: -0.02em; position: relative; overflow-wrap: anywhere; }
.rv-band p { margin: 6px 0 0; font: 600 15px/20px var(--ui-font); opacity: .88; position: relative; }
.rv-band .figs { display: flex; gap: 22px; margin-top: 14px; position: relative; }
.rv-band .figs b { display: block; font: 800 26px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.rv-band .figs small { font: 600 13px/17px var(--ui-font); opacity: .85; }
.rv-topic { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: var(--surface); }
.rv-topic .t { flex: 1; min-width: 0; font: 500 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.rv-ragbtns { display: flex; gap: 6px; flex: none; }
.rv-ragbtns button { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; font: 800 12px/1 var(--ui-font); background: var(--fill); color: var(--ink2); }
.rv-ragbtns button.on[data-r="1"] { background: var(--red); color: #fff; }
.rv-ragbtns button.on[data-r="2"] { background: var(--amber); color: #fff; }
.rv-ragbtns button.on[data-r="3"] { background: var(--green); color: #fff; }

/* the timer */
.rv-timer { position: fixed; inset: 0; z-index: 30; display: flex; flex-direction: column; background: var(--c, #0b7a75); color: var(--t, #fff); }
.rv-timer[hidden] { display: none !important; }
.rv-timer-top { display: flex; align-items: center; justify-content: space-between; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.rv-timer-top button { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--t) 16%, transparent); color: inherit; }
.rv-timer-top button svg { width: 22px; height: 22px; }
.rv-timer-mid { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding: 0 var(--side); text-align: center; }
.rv-dial { width: min(76vw, 42vh, 320px); aspect-ratio: 1; position: relative; display: grid; place-items: center; }
.rv-dial svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.rv-dial circle { fill: none; stroke-width: 10; }
.rv-dial .tr { stroke: color-mix(in srgb, var(--t) 20%, transparent); }
.rv-dial .bar { stroke: var(--t); stroke-linecap: round; transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dashoffset 1s linear; }
.rv-dial b { font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; position: relative; }
.rv-timer h2 { margin: 0; font: 800 28px/1.15 var(--ui-display); letter-spacing: -0.02em; }
.rv-timer p { margin: 0; font: 500 17px/23px var(--ui-font); opacity: .88; max-width: 320px; }
.rv-timer-bot { display: flex; justify-content: center; gap: 12px; padding: 0 var(--side) calc(var(--safe-bottom) + 28px); flex-wrap: wrap; }
.rv-timer-bot button { height: 54px; padding: 0 22px; border-radius: 27px; font: 700 17px/1 var(--ui-font); background: color-mix(in srgb, var(--t) 18%, transparent); color: inherit; display: inline-flex; align-items: center; gap: 8px; }
.rv-timer-bot button.main { background: var(--t); color: var(--c); min-width: 140px; justify-content: center; }
.rv-timer-bot button svg { width: 20px; height: 20px; }
.rv-how { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; width: 100%; max-width: 360px; }
.rv-how button { padding: 14px 6px; border-radius: 18px; background: color-mix(in srgb, var(--t) 16%, transparent); color: inherit; font: 700 15px/19px var(--ui-font); display: flex; flex-direction: column; align-items: center; gap: 8px; }
.rv-how button em { width: 22px; height: 22px; border-radius: 50%; border: 3px solid var(--t); }
.rv-how button.on { background: var(--t); color: var(--c); }
.rv-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.rv-cols { display: flex; flex-wrap: wrap; gap: 10px; }
.rv-cols button { width: 34px; height: 34px; border-radius: 50%; }
.rv-cols button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.rv-wd { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.rv-wd button { height: 40px; border-radius: 12px; background: var(--fill); font: 700 14px/1 var(--ui-font); color: var(--ink); }
.rv-wd button.on { background: var(--ink); color: var(--bg); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="rv-in">
      <div class="rv-top"><div><h1 class="ui-largetitle">Today</h1><p id="t-date"></p></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div id="t-body"></div>
      <div style="height:30px"></div>
    </div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="plan"><span data-ti="calendar"></span>Timetable</button>
      <button class="ui-tab" type="button" data-tab="exams"><span data-ti="pen"></span>Exams</button>
    </nav>
  </section>

  <!-- Timetable -->
  <section class="ui-screen has-tabbar" id="plan" hidden>
    <div class="ui-scroll"><div class="rv-in">
      <div class="rv-top"><div><h1 class="ui-largetitle">Timetable</h1><p id="p-sub"></p></div><button class="ui-roundbtn" type="button" id="p-rebuild" aria-label="Rebuild the timetable from today"></button></div>
      <div id="p-body"></div>
      <div style="height:30px"></div>
    </div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="plan"><span data-ti="calendar"></span>Timetable</button>
      <button class="ui-tab" type="button" data-tab="exams"><span data-ti="pen"></span>Exams</button>
    </nav>
  </section>

  <!-- Exams -->
  <section class="ui-screen has-tabbar" id="exams" hidden>
    <div class="ui-scroll"><div class="rv-in">
      <div class="rv-top"><div><h1 class="ui-largetitle">Exams</h1><p id="e-sub"></p></div><button class="ui-roundbtn" type="button" id="e-add" aria-label="Add an exam"></button></div>
      <div id="e-body"></div>
      <div style="height:30px"></div>
    </div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="plan"><span data-ti="calendar"></span>Timetable</button>
      <button class="ui-tab on" type="button" data-tab="exams"><span data-ti="pen"></span>Exams</button>
    </nav>
  </section>

  <!-- a subject -->
  <section class="ui-screen" id="subj" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="j-nt"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="j-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="rv-in" id="j-body" style="padding-top:8px"></div></div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your revision, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="rv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Sessions on school days</h3></div><div class="ui-pad"><div class="ui-seg" id="st-wk"><button type="button" data-v="0">None</button><button type="button" data-v="1">1</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button></div></div></div>
      <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">Sessions at weekends</h3></div><div class="ui-pad"><div class="ui-seg" id="st-we"><button type="button" data-v="0">None</button><button type="button" data-v="2">2</button><button type="button" data-v="3">3</button><button type="button" data-v="4">4</button><button type="button" data-v="6">6</button></div></div></div>
      <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">Each session lasts</h3></div><div class="ui-pad"><div class="ui-seg" id="st-min"><button type="button" data-v="25">25 min</button><button type="button" data-v="30">30</button><button type="button" data-v="45">45</button><button type="button" data-v="60">60</button></div></div></div>
      <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">Days off</h3></div><div class="ui-pad"><div class="rv-wd" id="st-off"></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-rebuild"><span class="ui-row-main"><span class="ui-row-title">Rebuild my timetable</span><span class="ui-row-sub">From today, keeping what you’ve done</span></span></button>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound at the end of a session</span></span><button class="ui-switch" type="button" role="switch" id="st-sound" aria-label="Sound at the end of a session"></button></div>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy the timetable</span><span class="ui-row-sub">The next two weeks, as text</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every subject, exam, topic and session. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">Your exam dates come from you, so check them against the timetable from school. Short breaks between sessions help it stick.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- the timer -->
<div class="rv-timer" id="tm" hidden>
  <div class="rv-timer-top"><button type="button" id="tm-x" aria-label="Close"></button><span id="tm-t" style="font:700 16px/20px var(--ui-font)"></span><span style="width:44px"></span></div>
  <div class="rv-timer-mid" id="tm-mid"></div>
  <div class="rv-timer-bot" id="tm-bot"></div>
</div>

<!-- an exam -->
<div class="ui-sheet" id="sh-exam" hidden role="dialog" aria-label="An exam">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="x-cancel">Cancel</button><h2 id="x-t">Add an exam</h2><button class="ui-navbtn strong" type="button" id="x-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span class="rv-lab" style="margin-top:4px">Subject</span>
    <input class="ui-input" id="x-subj" type="text" maxlength="40" placeholder="Maths, Biology, French…" autocomplete="off">
    <div class="rv-chips" id="x-pick" style="margin-top:10px"></div>
    <span class="rv-lab">Which paper</span>
    <input class="ui-input" id="x-paper" type="text" maxlength="40" placeholder="Paper 1">
    <span class="rv-lab">Date</span>
    <input class="ui-input" id="x-date" type="date">
    <span class="rv-lab">Time</span>
    <div class="ui-seg" id="x-when"><button type="button" data-v="09:00">Morning</button><button type="button" data-v="13:30">Afternoon</button><button type="button" data-v="">Not sure</button></div>
    <div id="x-delw" hidden><button class="ui-btn gray block" type="button" id="x-del" style="margin-top:18px;color:var(--bad)">Delete this paper</button></div>
    <div style="height:20px"></div>
  </div></div>
</div>

<!-- a subject's name and colour -->
<div class="ui-sheet" id="sh-subj" hidden role="dialog" aria-label="A subject">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="j-cancel">Cancel</button><h2>Subject</h2><button class="ui-navbtn strong" type="button" id="j-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span class="rv-lab" style="margin-top:4px">Name</span>
    <input class="ui-input" id="j-name" type="text" maxlength="40">
    <span class="rv-lab">How sure are you overall?</span>
    <div class="ui-seg" id="j-conf"><button type="button" data-v="1">Not yet</button><button type="button" data-v="2">Getting there</button><button type="button" data-v="3">Confident</button></div>
    <span class="rv-lab">Colour</span>
    <div class="rv-cols" id="j-cols"></div>
    <button class="ui-btn gray block" type="button" id="j-del" style="margin-top:22px;color:var(--bad)">Delete this subject</button>
    <div style="height:20px"></div>
  </div></div>
</div>

<!-- a session -->
<div class="ui-sheet" id="sh-ses" hidden role="dialog" aria-label="A session">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="s-t">Session</h2><button class="ui-navbtn strong" type="button" id="s-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="s-body"></div></div>
</div>

<!-- a day -->
<div class="ui-sheet" id="sh-day" hidden role="dialog" aria-label="A day">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="d-t"></h2><button class="ui-navbtn strong" type="button" id="d-done">Done</button></div>
  <div class="ui-sheet-body"><div id="d-body" style="padding:2px 0 24px"></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'revision:v1', DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var gap = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var COLS = ['#4263eb', '#7048e8', '#2f9e44', '#e8590c', '#d6336c', '#1098ad', '#f08c00', '#c2255c', '#5c940d', '#0b7285', '#862e9c', '#495057'];
  var PICK = ['Maths', 'English Language', 'English Literature', 'Biology', 'Chemistry', 'Physics', 'Combined Science', 'History', 'Geography', 'French', 'Spanish', 'German', 'Computer Science', 'Religious Studies', 'Business', 'Economics', 'Psychology', 'Sociology', 'Art', 'Music', 'PE', 'Drama', 'Further Maths', 'Politics'];
  function inkOn(hex) { var h = hex.replace('#', ''), r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255; var L = function (c) { return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; var l = .2126 * L(r) + .7152 * L(g) + .0722 * L(b); return 1.05 / (l + .05) >= 3 ? '#ffffff' : '#17202b'; }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.subs = Array.isArray(S.subs) ? S.subs : []; S.slots = S.slots && typeof S.slots === 'object' ? S.slots : {}; S.log = Array.isArray(S.log) ? S.log : [];
  S.set = Object.assign({ wk: 2, we: 4, mins: 45, off: [], sound: true }, S.set || {});
  var save = function () { UI.store.set(KEY, S); };
  var subOf = function (id) { return S.subs.filter(function (s) { return s.id === id; })[0]; };
  var col = function (s) { return COLS[(s && s.col) || 0]; };
  var allPapers = function () { var out = []; S.subs.forEach(function (s) { (s.papers || []).forEach(function (p) { out.push({ s: s, p: p }); }); }); return out.sort(function (a, b) { return (a.p.date + (a.p.time || '')) < (b.p.date + (b.p.time || '')) ? -1 : 1; }); };
  var nextPaper = function (s, from) { return (s.papers || []).filter(function (p) { return p.date >= from; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0] || null; };
  var lastExam = function () { var ps = allPapers(); return ps.length ? ps[ps.length - 1].p.date : null; };
  var ragOf = function (s) { var r = [0, 0, 0, 0]; (s.topics || []).forEach(function (t) { r[t.r || 0]++; }); return r; };

  /* ---------- the timetable: who gets each session ---------- */
  function weight(s) { var r = ragOf(s), n = (s.topics || []).length; if (!n) return { 1: 3, 2: 2, 3: 1.2 }[s.conf || 2] || 2; return 1 + (r[1] * 1 + r[0] * .8 + r[2] * .5 + r[3] * .15) / Math.max(1, n) * 3; }
  function pickTopic(s, k, used) {
    var tops = (s.topics || []).filter(function (t) { return !used[t.id]; });
    if (!tops.length) return null;
    var last = {}; S.log.forEach(function (l) { if (l.topic) last[l.topic] = Math.max(last[l.topic] || 0, l.at); });
    Object.keys(S.slots).forEach(function (d) { if (d < k) (S.slots[d] || []).forEach(function (x) { if (x.topic) last[x.topic] = Math.max(last[x.topic] || 0, parse(d).getTime()); }); });
    tops.sort(function (a, b) { var ra = a.r || 0.5, rb = b.r || 0.5; if (ra !== rb) return ra - rb; return (last[a.id] || 0) - (last[b.id] || 0); });
    return tops[0].id;
  }
  function build(from) {
    from = from || today(); var end = lastExam(); if (!end) { S.slots = keepPast(from); return; }
    var kept = keepPast(from);
    S.slots = kept;
    for (var k = from; k <= end; k = add(k, 1)) {
      var wd = parse(k).getDay(), keep = (S.slots[k] || []).filter(function (x) { return x.done; });
      if (S.set.off.indexOf(wd) >= 0) { S.slots[k] = keep; continue; }
      var n = (wd === 0 || wd === 6) ? S.set.we : S.set.wk, examsToday = allPapers().filter(function (x) { return x.p.date === k; });
      if (examsToday.length) n = Math.max(0, n - examsToday.length);
      var day = keep.slice(), used = {};
      day.forEach(function (x) { if (x.topic) used[x.topic] = 1; });
      var cands = S.subs.filter(function (s) { var np = nextPaper(s, k); return np && np.date !== k; });
      // the day before a paper, that subject comes first
      cands.forEach(function (s) { var np = nextPaper(s, k); if (np && gap(k, np.date) === 1 && day.length < n && !day.some(function (x) { return x.sub === s.id; })) day.push({ id: uid(), sub: s.id, topic: pickTopic(s, k, used), mins: S.set.mins }); });
      while (day.length < n && cands.length) {
        var best = null, bs = -1;
        cands.forEach(function (s) {
          var np = nextPaper(s, k), until = gap(k, np.date), urg = 1 + 6 / Math.max(1, until), rec = 0;
          for (var b = 1; b <= 6; b++) rec += ((S.slots[add(k, -b)] || []).filter(function (x) { return x.sub === s.id; }).length) * (1 - b / 8);
          var same = day.filter(function (x) { return x.sub === s.id; }).length, sc = weight(s) * urg / (1 + rec) * (same ? .2 / same : 1);
          if (sc > bs) { bs = sc; best = s; }
        });
        if (!best) break;
        var tp = pickTopic(best, k, used); if (tp) used[tp] = 1;
        day.push({ id: uid(), sub: best.id, topic: tp, mins: S.set.mins });
      }
      S.slots[k] = day;
    }
  }
  function keepPast(from) { var out = {}; Object.keys(S.slots).forEach(function (k) { if (k < from) out[k] = S.slots[k]; else { var d = (S.slots[k] || []).filter(function (x) { return x.done; }); if (d.length) out[k] = d; } }); return out; }
  function streak() { var n = 0, k = today(); var did = function (d) { return (S.slots[d] || []).some(function (x) { return x.done; }); }; if (!did(k)) k = add(k, -1); while (did(k)) { n++; k = add(k, -1); } return n; }

  /* ---------- today ---------- */
  var ART = '<svg class="art" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="40" y="18" width="150" height="92" rx="10" fill="#e7f5f3" stroke="#0b7a75" stroke-width="2"/><g stroke="#0b7a75" stroke-width="2" opacity=".35"><line x1="40" y1="42" x2="190" y2="42"/><line x1="40" y1="64" x2="190" y2="64"/><line x1="40" y1="86" x2="190" y2="86"/><line x1="80" y1="18" x2="80" y2="110"/><line x1="115" y1="18" x2="115" y2="110"/><line x1="150" y1="18" x2="150" y2="110"/></g><rect x="84" y="46" width="27" height="14" rx="4" fill="#4263eb"/><rect x="119" y="68" width="27" height="14" rx="4" fill="#2f9e44"/><rect x="44" y="68" width="32" height="14" rx="4" fill="#e8590c"/><rect x="154" y="46" width="32" height="14" rx="4" fill="#d6336c"/><rect x="84" y="90" width="27" height="14" rx="4" fill="#7048e8"/><g transform="rotate(-24 250 70)"><rect x="226" y="36" width="42" height="74" rx="6" fill="#ffd43b"/><rect x="226" y="36" width="42" height="18" rx="6" fill="#f08c00"/><path d="M232 110h30l-15 18z" fill="#17202b"/></g></svg>';
  function sesCard(x, k) {
    var s = subOf(x.sub); if (!s) return '';
    var c = col(s), tp = (s.topics || []).filter(function (t) { return t.id === x.topic; })[0];
    return '<div class="rv-ses' + (x.done ? ' done' : '') + '" style="--c:' + c + ';--t:' + inkOn(c) + '"><span class="rv-tile">' + esc(s.name.charAt(0).toUpperCase()) + '</span><button type="button" class="m" data-ses="' + k + '|' + x.id + '" style="text-align:left;color:inherit"><b>' + esc(s.name) + '</b><small>' + (tp ? '<em class="rv-dot" style="background:' + ['var(--ink3)', 'var(--red)', 'var(--amber)', 'var(--green)'][tp.r || 0] + '"></em><span>' + esc(tp.t) + '</span> · ' : '<span>Any topic</span> · ') + x.mins + ' min</small></button>' +
      (x.done ? '<button class="rv-go tick" type="button" data-undo="' + k + '|' + x.id + '" aria-label="Done. Tap to undo">' + icon('check') + '</button>' : '<button class="rv-go" type="button" data-start="' + k + '|' + x.id + '" aria-label="Start ' + esc(s.name) + '">' + icon('play') + '</button>') + '</div>';
  }
  function renderHome() {
    var td = today();
    $('#t-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var h = '';
    var ps = allPapers().filter(function (x) { return x.p.date >= td; });
    if (!S.subs.length || !ps.length) {
      h += '<div class="rv-start">' + ART + '<b>' + (S.subs.length ? 'Add your next exam' : 'When are your exams?') + '</b><p>Add each subject with its exam dates. Your timetable is made from them, with the subjects you’re least sure of coming up most.</p><div class="rv-chips" id="t-pick">' + PICK.slice(0, 9).map(function (n) { return '<button type="button" data-n="' + esc(n) + '">' + icon('add') + esc(n) + '</button>'; }).join('') + '</div><button class="ui-btn block" type="button" id="t-add" style="margin-top:16px">' + icon('add') + ' Add an exam</button></div>';
      $('#t-body').innerHTML = h;
      $$('#t-pick [data-n]').forEach(function (b) { b.onclick = function () { openExam(null, null, b.getAttribute('data-n')); }; });
      $('#t-add').onclick = function () { openExam(null, null); };
      return;
    }
    var nx = ps[0], c = col(nx.s), dn = gap(td, nx.p.date), then = ps.filter(function (x) { return x !== nx; })[0];
    h += '<button class="rv-next" type="button" data-subj="' + nx.s.id + '" style="--c:' + c + ';--t:' + inkOn(c) + '"><small>Next exam</small><b>' + esc(nx.s.name) + '</b><span>' + esc(nx.p.label || 'Paper') + ' · ' + parse(nx.p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (nx.p.time ? ', ' + (nx.p.time < '12' ? 'morning' : 'afternoon') : '') + '</span>' + (then ? '<span style="margin-top:6px;font-size:14px">Then ' + esc(then.s.name) + ' in ' + plural(gap(td, then.p.date), 'day') + '</span>' : '') + '<span class="days"><em>' + (dn === 0 ? 'Today' : dn) + '</em>' + (dn === 0 ? '' : '<i>' + (dn === 1 ? 'day to go' : 'days to go') + '</i>') + '</span></button>';
    var day = S.slots[td] || [], done = day.filter(function (x) { return x.done; }).length, st = streak();
    if (day.length) h += '<div class="rv-prog"><div class="ui-ring" id="t-ring"></div><div><b>' + done + ' of ' + day.length + ' done</b><span>' + (done === day.length ? 'All done for today' : plural(day.length - done, 'session') + ' to go · about ' + ((day.length - done) * S.set.mins) + ' min') + '</span></div>' + (st ? '<div class="st"><b>' + st + '</b><span>' + (st === 1 ? 'day' : 'days') + ' in a row</span></div>' : '') + '</div>';
    h += '<div class="rv-sec"><div class="rv-sh"><h2>Today’s sessions</h2><button type="button" id="t-extra">Add one</button></div>' + (day.length ? '<div class="rv-list">' + day.map(function (x) { return sesCard(x, td); }).join('') + '</div>' : '<p class="rv-quiet">' + (S.set.off.indexOf(new Date().getDay()) >= 0 ? 'A day off. Rest counts too.' : 'Nothing planned today.') + ' Tap Add one to fit in a session.</p>') + '</div>';
    var tm = add(td, 1), tmr = S.slots[tm] || [];
    if (tmr.length) h += '<div class="rv-sec" data-f="tomorrow"><div class="rv-sh"><h2>Tomorrow</h2><span>' + plural(tmr.length, 'session') + '</span></div><div class="rv-pills" style="padding:0 var(--side)">' + tmr.map(function (x) { var s = subOf(x.sub); if (!s) return ''; var cc = col(s); return '<span class="rv-pill" style="--c:' + cc + ';--t:' + inkOn(cc) + '"><span>' + esc(s.name) + '</span></span>'; }).join('') + '</div></div>';
    $('#t-body').innerHTML = h;
    if ($('#t-ring')) UI.ring($('#t-ring'), day.length ? done / day.length : 0, 58, 7);
    $('#t-extra').onclick = function () { addExtra(td); };
    bindSes('#t-body');
  }
  function bindSes(scope) {
    $$(scope + ' [data-subj]').forEach(function (b) { b.onclick = function () { openSubj(b.getAttribute('data-subj')); }; });
    $$(scope + ' [data-start]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-start').split('|'); startTimer(p[0], p[1]); }; });
    $$(scope + ' [data-undo]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-undo').split('|'), x = slot(p[0], p[1]); if (!x) return; x.done = false; S.log = S.log.filter(function (l) { return l.slot !== x.id; }); save(); renderAll(); UI.toast('Marked as not done'); }; });
    $$(scope + ' [data-ses]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-ses').split('|'); openSes(p[0], p[1]); }; });
  }
  var slot = function (k, id) { return (S.slots[k] || []).filter(function (x) { return x.id === id; })[0]; };
  function addExtra(k) {
    var cands = S.subs.filter(function (s) { return nextPaper(s, k); });
    if (!cands.length) { UI.toast('Add an exam first'); return; }
    $('#d-t').textContent = 'Add a session';
    $('#d-body').innerHTML = '<div class="ui-list" style="margin:0 var(--side)">' + cands.map(function (s) { var c = col(s); return '<button class="ui-row" type="button" data-x="' + s.id + '"><span class="rv-dot" style="background:' + c + ';width:12px;height:12px;margin-right:4px"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(s.name) + '</span></span></button>'; }).join('') + '</div>';
    $$('#d-body [data-x]').forEach(function (b) { b.onclick = function () { var s = subOf(b.getAttribute('data-x')), used = {}; (S.slots[k] || []).forEach(function (x) { if (x.topic) used[x.topic] = 1; }); (S.slots[k] = S.slots[k] || []).push({ id: uid(), sub: s.id, topic: pickTopic(s, k, used), mins: S.set.mins }); save(); UI.close('sh-day'); renderAll(); UI.toast(s.name + ' added'); }; });
    UI.sheet('sh-day');
  }

  /* ---------- a session ---------- */
  var SES = null;
  function openSes(k, id) {
    var x = slot(k, id); if (!x) return; var s = subOf(x.sub); if (!s) return; SES = { k: k, x: x };
    $('#s-t').textContent = s.name;
    var tops = s.topics || [], h = '<p style="margin:0 0 12px;font:500 15px/20px var(--ui-font);color:var(--ink2)">' + parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + x.mins + ' minutes</p>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' + (x.done ? '<button class="ui-btn gray block" type="button" id="ss-undo">Not done</button>' : '<button class="ui-btn block" type="button" id="ss-go">' + icon('play') + ' Start</button><button class="ui-btn gray block" type="button" id="ss-tick">' + icon('check') + ' Done</button>') + '</div>';
    h += '<span class="rv-lab">Topic</span><div class="rv-chips" id="ss-top"><button type="button" data-t=""' + (!x.topic ? ' class="on"' : '') + '>Any topic</button>' + tops.map(function (t) { return '<button type="button" data-t="' + t.id + '"' + (x.topic === t.id ? ' class="on"' : '') + '><em style="background:' + ['var(--ink3)', 'var(--red)', 'var(--amber)', 'var(--green)'][t.r || 0] + '"></em>' + esc(t.t) + '</button>'; }).join('') + '</div>';
    h += '<span class="rv-lab">Swap for another subject</span><div class="rv-chips" id="ss-sub">' + S.subs.filter(function (o) { return o.id !== s.id && nextPaper(o, k); }).map(function (o) { return '<button type="button" data-s="' + o.id + '"><em style="background:' + col(o) + '"></em>' + esc(o.name) + '</button>'; }).join('') + '</div>';
    h += '<div class="ui-list" style="margin-top:18px">' + (k >= today() ? '<button class="ui-row" type="button" id="ss-move"><span class="ui-row-main"><span class="ui-row-title">Move to tomorrow</span></span></button>' : '') + '<button class="ui-row" type="button" id="ss-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Remove this session</span></span></button></div><div style="height:16px"></div>';
    $('#s-body').innerHTML = h;
    if ($('#ss-go')) $('#ss-go').onclick = function () { UI.close('sh-ses'); startTimer(k, id); };
    if ($('#ss-tick')) $('#ss-tick').onclick = function () { finishSes(k, x, x.mins, 0); UI.close('sh-ses'); };
    if ($('#ss-undo')) $('#ss-undo').onclick = function () { x.done = false; S.log = S.log.filter(function (l) { return l.slot !== x.id; }); save(); UI.close('sh-ses'); renderAll(); };
    $$('#ss-top [data-t]').forEach(function (b) { b.onclick = function () { x.topic = b.getAttribute('data-t') || null; save(); openSes(k, id); renderAll(); }; });
    $$('#ss-sub [data-s]').forEach(function (b) { b.onclick = function () { var o = subOf(b.getAttribute('data-s')), used = {}; (S.slots[k] || []).forEach(function (y) { if (y.topic && y !== x) used[y.topic] = 1; }); x.sub = o.id; x.topic = pickTopic(o, k, used); save(); UI.close('sh-ses'); renderAll(); UI.toast('Swapped for ' + o.name); }; });
    if ($('#ss-move')) $('#ss-move').onclick = function () { var to = add(k, 1), day = S.slots[k] || [], i = day.indexOf(x); if (i < 0) return; day.splice(i, 1); (S.slots[to] = S.slots[to] || []).push(x); save(); UI.close('sh-ses'); renderAll(); UI.toast('Moved to tomorrow', { undo: function () { S.slots[to].splice(S.slots[to].indexOf(x), 1); day.splice(i, 0, x); save(); renderAll(); } }); };
    $('#ss-del').onclick = function () { var day = S.slots[k] || [], i = day.indexOf(x); if (i < 0) return; day.splice(i, 1); save(); UI.close('sh-ses'); renderAll(); UI.toast('Session removed', { undo: function () { day.splice(i, 0, x); save(); renderAll(); } }); };
    UI.sheet('sh-ses');
  }
  $('#s-done').onclick = function () { UI.close('sh-ses'); };
  function finishSes(k, x, mins, how) {
    x.done = true; S.log.push({ id: uid(), at: Date.now(), slot: x.id, sub: x.sub, topic: x.topic, mins: Math.max(1, Math.round(mins)), how: how || 0 });
    if (how && x.topic) { var s = subOf(x.sub), t = s && (s.topics || []).filter(function (y) { return y.id === x.topic; })[0]; if (t) t.r = how; }
    save(); renderAll(); var st = streak(); UI.toast(st > 1 ? 'Done · ' + st + ' days in a row' : 'Session done');
  }

  /* ---------- the timer ---------- */
  var TM = null, tick = null;
  function chime() { if (!S.set.sound) return; try { var A = new (window.AudioContext || window.webkitAudioContext)(), t = A.currentTime;[[660, 0], [880, .22]].forEach(function (p) { var o = A.createOscillator(), g = A.createGain(); o.type = 'sine'; o.frequency.value = p[0]; g.gain.setValueAtTime(0, t + p[1]); g.gain.linearRampToValueAtTime(.2, t + p[1] + .02); g.gain.exponentialRampToValueAtTime(.001, t + p[1] + 1.2); o.connect(g); g.connect(A.destination); o.start(t + p[1]); o.stop(t + p[1] + 1.3); }); } catch (e) { } }
  function startTimer(k, id) {
    var x = slot(k, id); if (!x) return; var s = subOf(x.sub); if (!s) return;
    TM = { k: k, x: x, end: Date.now() + x.mins * 6e4, total: x.mins * 60, paused: 0 }; S.run = { k: k, id: id, end: TM.end }; save();
    showTimer();
  }
  function showTimer() {
    var x = TM.x, s = subOf(x.sub), c = col(s), tp = (s.topics || []).filter(function (t) { return t.id === x.topic; })[0];
    var el = $('#tm'); el.style.setProperty('--c', c); el.style.setProperty('--t', inkOn(c)); el.hidden = false;
    $('#tm-x').innerHTML = icon('close'); $('#tm-t').textContent = x.mins + ' minutes';
    $('#tm-mid').innerHTML = '<h2>' + esc(s.name) + '</h2><p>' + (tp ? esc(tp.t) : 'Any topic you need') + '</p><div class="rv-dial"><svg viewBox="0 0 220 220"><circle class="tr" cx="110" cy="110" r="100"/><circle class="bar" id="tm-bar" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="0"/></svg><b id="tm-left"></b></div><p style="font-size:15px">Phone face down, one thing at a time.</p>';
    paintCtl(); clearInterval(tick); tick = setInterval(paint, 1000); paint();
  }
  function paint() {
    if (!TM) return; var l = TM.paused ? Math.round((TM.end - TM.paused) / 1000) : Math.round((TM.end - Date.now()) / 1000); l = Math.max(0, l);
    var m = Math.floor(l / 60), sec = l % 60; $('#tm-left').textContent = m + ':' + ('0' + sec).slice(-2);
    $('#tm-bar').style.strokeDashoffset = (628.3 * (1 - l / TM.total)).toFixed(1);
    if (l <= 0 && !TM.over) { TM.over = true; clearInterval(tick); chime(); askHow(); }
  }
  function paintCtl() {
    $('#tm-bot').innerHTML = '<button type="button" class="main" id="tm-p">' + icon(TM.paused ? 'play' : 'pause') + (TM.paused ? 'Resume' : 'Pause') + '</button><button type="button" id="tm-end">Finish early</button>';
    $('#tm-p').onclick = function () { if (TM.paused) { TM.end += Date.now() - TM.paused; TM.paused = 0; } else TM.paused = Date.now(); S.run = TM.paused ? null : { k: TM.k, id: TM.x.id, end: TM.end }; save(); paintCtl(); paint(); };
    $('#tm-end').onclick = function () { clearInterval(tick); TM.over = true; askHow(); };
  }
  function askHow() {
    var remain = Math.max(0, (TM.end - (TM.paused || Date.now())) / 1000), spent = Math.max(1, Math.round((TM.total - remain) / 60));
    TM.spent = spent; S.run = null; save();
    var x = TM.x, s = subOf(x.sub), tp = (s.topics || []).filter(function (t) { return t.id === x.topic; })[0], how = 0;
    $('#tm-mid').innerHTML = '<div class="rv-dial" style="width:min(56vw, 30vh, 230px)"><svg viewBox="0 0 220 220"><circle class="tr" cx="110" cy="110" r="100"/><circle class="bar" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="' + (628.3 * (1 - Math.min(1, spent / x.mins))).toFixed(1) + '"/></svg><span style="position:relative;width:38%;height:38%;display:grid;place-items:center">' + icon('check').replace('<svg', '<svg style="width:100%;height:100%;stroke-width:2.4"') + '</span></div><h2>' + (spent >= x.mins ? 'Session done' : plural(spent, 'minute') + ' done') + '</h2><p>' + (tp ? 'How sure are you on ' + esc(tp.t) + ' now?' : 'How did it go?') + '</p><div class="rv-how" id="tm-how"><button type="button" data-h="1"><em style="background:var(--red)"></em>Not yet</button><button type="button" data-h="2"><em style="background:var(--amber)"></em>Getting there</button><button type="button" data-h="3"><em style="background:var(--green)"></em>Got it</button></div>';
    $('#tm-bot').innerHTML = '<button type="button" class="main" id="tm-save">Save</button>';
    $$('#tm-how [data-h]').forEach(function (b) { b.onclick = function () { how = +b.getAttribute('data-h'); $$('#tm-how [data-h]').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
    $('#tm-save').onclick = function () { var k = TM.k; closeTimer(); finishSes(k, x, spent, how); };
  }
  function closeTimer() { clearInterval(tick); TM = null; $('#tm').hidden = true; }
  $('#tm-x').onclick = function () { if (TM && !TM.over) { var w = TM; closeTimer(); S.run = null; save(); UI.toast('Session stopped', { undo: function () { TM = w; S.run = { k: w.k, id: w.x.id, end: w.end }; save(); showTimer(); } }); } else { closeTimer(); renderAll(); } };

  /* ---------- the timetable ---------- */
  var WK = null;
  function weekStart(k) { var d = parse(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); }
  function renderPlan() {
    var td = today(); if (!WK) WK = weekStart(td);
    var end = lastExam();
    $('#p-sub').textContent = end ? 'Until ' + parse(end).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ' · ' + plural(Math.max(0, gap(td, end)), 'day') + ' to go' : 'Add your exams to make it';
    $('#p-rebuild').innerHTML = icon('repeat');
    if (!S.subs.length) { $('#p-body').innerHTML = '<p class="rv-quiet" style="margin-top:20px">Your timetable shows here once you’ve added your exams.</p><div style="padding:14px var(--side) 0"><button class="ui-btn block" type="button" id="p-add">' + icon('add') + ' Add an exam</button></div>'; $('#p-add').onclick = function () { openExam(null, null); }; return; }
    var h = '<div class="rv-week"><button class="ui-iconbtn bare" type="button" data-w="-7" aria-label="Week before">' + icon('back') + '</button><b>' + (WK === weekStart(td) ? 'This week' : 'Week of ' + parse(WK).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + '</b><button class="ui-iconbtn bare" type="button" data-w="7" aria-label="Week after">' + icon('forward') + '</button></div><div class="rv-days">';
    for (var i = 0; i < 7; i++) {
      var k = add(WK, i), d = parse(k), day = S.slots[k] || [], ex = allPapers().filter(function (x) { return x.p.date === k; }), off = S.set.off.indexOf(d.getDay()) >= 0;
      var pills = ex.map(function (x) { return '<span class="rv-pill exam">' + icon('pen') + '<span>' + esc(x.s.name) + ' ' + esc(x.p.label || '') + '</span></span>'; }).join('') + day.map(function (x) { var s = subOf(x.sub); if (!s) return ''; var c = col(s); return '<span class="rv-pill' + (x.done ? ' done' : '') + '" style="--c:' + c + ';--t:' + inkOn(c) + '">' + (x.done ? icon('check') : '') + '<span>' + esc(s.name) + '</span></span>'; }).join('');
      if (!pills) pills = '<span class="rv-pill off"><span>' + (off ? 'Day off' : k > (end || '') ? 'Exams over' : 'Nothing planned') + '</span></span>';
      h += '<button class="rv-day' + (k === td ? ' now' : k < td ? ' past' : '') + '" type="button" data-day="' + k + '"><span class="d"><small>' + d.toLocaleDateString('en-GB', { weekday: 'short' }) + '</small><b>' + d.getDate() + '</b></span><span class="rv-pills">' + pills + '</span></button>';
    }
    h += '</div>';
    // sessions each subject gets until its exams
    var counts = {}, dn = {}; Object.keys(S.slots).forEach(function (k) { (S.slots[k] || []).forEach(function (x) { counts[x.sub] = (counts[x.sub] || 0) + 1; if (x.done) dn[x.sub] = (dn[x.sub] || 0) + 1; }); });
    var mx = Math.max.apply(null, S.subs.map(function (s) { return counts[s.id] || 0; }).concat([1]));
    h += '<div class="rv-sec"><div class="rv-sh"><h2>By subject</h2><span>done of planned</span></div><div class="rv-bars">' + S.subs.slice().sort(function (a, b) { return (counts[b.id] || 0) - (counts[a.id] || 0); }).map(function (s) { var c = col(s), n = counts[s.id] || 0, d0 = dn[s.id] || 0; return '<div class="rv-bar"><span>' + esc(s.name) + '</span><b>' + d0 + ' of ' + n + '</b><i><em style="width:' + (d0 / mx * 100).toFixed(1) + '%;background:' + c + '"></em><em style="width:' + ((n - d0) / mx * 100).toFixed(1) + '%;background:' + c + ';opacity:.32"></em></i></div>'; }).join('') + '</div></div>';
    $('#p-body').innerHTML = h;
    $$('#p-body [data-w]').forEach(function (b) { b.onclick = function () { WK = add(WK, +b.getAttribute('data-w')); renderPlan(); }; });
    $$('#p-body [data-day]').forEach(function (b) { b.onclick = function () { openDay(b.getAttribute('data-day')); }; });
  }
  function openDay(k) {
    var day = S.slots[k] || [], ex = allPapers().filter(function (x) { return x.p.date === k; });
    $('#d-t').textContent = k === today() ? 'Today' : parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
    var h = (ex.length ? '<div class="rv-list" style="margin-bottom:12px">' + ex.map(function (x) { return '<div class="rv-exam"><span class="rv-tile" style="--c:var(--ink);--t:var(--bg);background:var(--ink);color:var(--bg)">' + icon('pen') + '</span><span class="m"><b>' + esc(x.s.name) + ' exam</b><small>' + esc(x.p.label || 'Paper') + (x.p.time ? ' · ' + x.p.time : '') + '</small></span></div>'; }).join('') + '</div>' : '') + (day.length ? '<div class="rv-list">' + day.map(function (x) { return sesCard(x, k); }).join('') + '</div>' : '<p class="rv-quiet">Nothing planned.</p>') + '<div style="padding:14px var(--side) 0"><button class="ui-btn gray block" type="button" id="dd-add">' + icon('add') + ' Add a session</button></div>';
    $('#d-body').innerHTML = h;
    bindSes('#d-body');
    $$('#d-body [data-ses]').forEach(function (b) { var f = b.onclick; b.onclick = function () { UI.close('sh-day'); f(); }; });
    $$('#d-body [data-start], #d-body [data-undo]').forEach(function (b) { var f = b.onclick; b.onclick = function () { UI.close('sh-day'); f(); }; });
    $('#dd-add').onclick = function () { UI.close('sh-day'); setTimeout(function () { addExtra(k); }, 320); };
    UI.sheet('sh-day');
  }
  $('#d-done').onclick = function () { UI.close('sh-day'); };
  function rebuild() { build(today()); save(); renderAll(); UI.toast('Timetable rebuilt from today'); }
  $('#p-rebuild').onclick = rebuild;

  /* ---------- exams and subjects ---------- */
  function renderExams() {
    var td = today(), ps = allPapers(), up = ps.filter(function (x) { return x.p.date >= td; }), past = ps.filter(function (x) { return x.p.date < td; });
    $('#e-sub').textContent = up.length ? plural(up.length, 'paper') + ' to go' : S.subs.length ? 'No exams coming up' : 'Add your subjects and dates';
    $('#e-add').innerHTML = icon('add');
    var h = '';
    if (up.length) h += '<div class="rv-sec" style="margin-top:16px"><div class="rv-list">' + up.map(function (x) { var c = col(x.s), n = gap(td, x.p.date); return '<button class="rv-exam" type="button" data-pap="' + x.s.id + '|' + x.p.id + '"><span class="rv-tile" style="--c:' + c + ';--t:' + inkOn(c) + '">' + esc(x.s.name.charAt(0).toUpperCase()) + '</span><span class="m"><b>' + esc(x.s.name) + ' · ' + esc(x.p.label || 'Paper') + '</b><small>' + parse(x.p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) + (x.p.time ? ' · ' + (x.p.time < '12' ? 'morning' : 'afternoon') : '') + '</small></span><span class="n"><b>' + (n === 0 ? 'Today' : n) + '</b><small>' + (n === 0 ? '' : n === 1 ? 'day' : 'days') + '</small></span></button>'; }).join('') + '</div></div>';
    if (S.subs.length) h += '<div class="rv-sec"><div class="rv-sh"><h2>Subjects</h2><span>red, amber, green</span></div><div class="rv-subj">' + S.subs.map(function (s) { var r = ragOf(s), n = (s.topics || []).length || 1, c = col(s), mins = S.log.filter(function (l) { return l.sub === s.id; }).reduce(function (a, l) { return a + l.mins; }, 0); return '<button class="rv-sc" type="button" data-subj="' + s.id + '"><span class="h"><span class="rv-dot" style="background:' + c + ';width:12px;height:12px"></span><b>' + esc(s.name) + '</b></span><span class="rv-rag">' + ((s.topics || []).length ? '<em style="width:' + (r[1] / n * 100) + '%;background:var(--red)"></em><em style="width:' + (r[2] / n * 100) + '%;background:var(--amber)"></em><em style="width:' + (r[3] / n * 100) + '%;background:var(--green)"></em>' : '') + '</span><small>' + ((s.topics || []).length ? plural((s.topics || []).length, 'topic') : 'No topics yet') + ' · ' + (mins >= 60 ? (Math.round(mins / 6) / 10) + ' h' : mins + ' min') + '</small></button>'; }).join('') + '</div></div>';
    if (past.length) h += '<div class="rv-sec"><div class="rv-sh"><h2>Done</h2></div><div class="ui-list" style="margin:0 var(--side)">' + past.slice(-6).reverse().map(function (x) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(x.s.name) + ' · ' + esc(x.p.label || 'Paper') + '</span><span class="ui-row-sub">' + parse(x.p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + '</span></span>' + icon('check') + '</div>'; }).join('') + '</div></div>';
    if (!S.subs.length) h += '<div class="rv-start">' + ART + '<b>Add your first exam</b><p>Each subject with its papers and dates. Topics can come later.</p><button class="ui-btn block" type="button" id="e-first">' + icon('add') + ' Add an exam</button></div>';
    $('#e-body').innerHTML = h;
    if ($('#e-first')) $('#e-first').onclick = function () { openExam(null, null); };
    $$('#e-body [data-pap]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-pap').split('|'); openExam(p[0], p[1]); }; });
    $$('#e-body [data-subj]').forEach(function (b) { b.onclick = function () { openSubj(b.getAttribute('data-subj')); }; });
  }
  $('#e-add').onclick = function () { openExam(null, null); };

  var XS = null;
  function openExam(sid, pid, name) {
    var s = sid ? subOf(sid) : null, p = s && pid ? (s.papers || []).filter(function (q) { return q.id === pid; })[0] : null;
    XS = { s: s, p: p, when: p ? (p.time || '') : '09:00' };
    $('#x-t').textContent = p ? 'Edit exam' : 'Add an exam'; $('#x-save').textContent = p ? 'Save' : 'Add';
    $('#x-subj').value = s ? s.name : (name || ''); $('#x-subj').disabled = !!p;
    $('#x-paper').value = p ? (p.label || '') : (s ? 'Paper ' + (((s.papers || []).length) + 1) : 'Paper 1');
    $('#x-date').value = p ? p.date : ''; $('#x-delw').hidden = !p;
    var have = S.subs.map(function (o) { return o.name.toLowerCase(); });
    $('#x-pick').hidden = !!p;
    $('#x-pick').innerHTML = S.subs.map(function (o) { return '<button type="button" data-n="' + esc(o.name) + '"><em style="background:' + col(o) + '"></em>' + esc(o.name) + '</button>'; }).join('') + PICK.filter(function (n) { return have.indexOf(n.toLowerCase()) < 0; }).slice(0, 12).map(function (n) { return '<button type="button" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('');
    paintPick(); paintWhen();
    UI.sheet('sh-exam');
  }
  function paintPick() { var v = $('#x-subj').value.trim().toLowerCase(); $$('#x-pick [data-n]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-n').toLowerCase() === v); b.onclick = function () { $('#x-subj').value = b.getAttribute('data-n'); var o = S.subs.filter(function (q) { return q.name.toLowerCase() === b.getAttribute('data-n').toLowerCase(); })[0]; $('#x-paper').value = o ? 'Paper ' + ((o.papers || []).length + 1) : 'Paper 1'; paintPick(); }; }); }
  function paintWhen() { $$('#x-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === XS.when); b.onclick = function () { XS.when = b.getAttribute('data-v'); paintWhen(); }; }); }
  $('#x-subj').oninput = paintPick;
  $('#x-cancel').onclick = function () { UI.close('sh-exam'); };
  $('#x-save').onclick = function () {
    var name = $('#x-subj').value.trim().replace(/\\s+/g, ' '), date = $('#x-date').value, label = $('#x-paper').value.trim() || 'Paper';
    if (!name) { UI.need('#x-subj', 'Which subject?'); return; }
    if (!date) { UI.need('#x-date', 'When is it?'); return; }
    var s = XS.s || S.subs.filter(function (o) { return o.name.toLowerCase() === name.toLowerCase(); })[0], isNew = !s;
    if (!s) { var usedC = S.subs.map(function (o) { return o.col; }), ci = 0; for (var i = 0; i < COLS.length; i++) if (usedC.indexOf(i) < 0) { ci = i; break; } s = { id: uid(), name: name.slice(0, 40), col: ci, conf: 2, papers: [], topics: [] }; S.subs.push(s); }
    if (XS.p) { XS.p.date = date; XS.p.time = XS.when; XS.p.label = label.slice(0, 40); }
    else s.papers.push({ id: uid(), label: label.slice(0, 40), date: date, time: XS.when });
    build(today()); save(); UI.close('sh-exam'); renderAll();
    UI.toast(XS.p ? 'Saved' : (isNew ? s.name + ' added · timetable made' : s.name + ' ' + label + ' added'));
  };
  $('#x-del').onclick = function () { var s = XS.s, p = XS.p; if (!s || !p) return; var i = s.papers.indexOf(p); s.papers.splice(i, 1); build(today()); save(); UI.close('sh-exam'); renderAll(); UI.toast('Paper deleted', { undo: function () { s.papers.splice(i, 0, p); build(today()); save(); renderAll(); } }); };

  var CS = null;
  function openSubj(id) { CS = subOf(id); if (!CS) return; renderSubj(); if (UI.top() !== 'subj') UI.push('subj'); }
  function renderSubj() {
    var s = CS; if (!s) return; var c = col(s), td = today(), np = nextPaper(s, td), r = ragOf(s), mins = S.log.filter(function (l) { return l.sub === s.id; }).reduce(function (a, l) { return a + l.mins; }, 0), sess = S.log.filter(function (l) { return l.sub === s.id; }).length, n = (s.topics || []).length;
    $('#j-nt').textContent = s.name;
    var h = '<div class="rv-band" style="--c:' + c + ';--t:' + inkOn(c) + '"><h2>' + esc(s.name) + '</h2><p>' + (np ? (np.label || 'Paper') + ' in ' + plural(gap(td, np.date), 'day') + ', ' + parse(np.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'No exams coming up') + '</p><div class="figs"><div><b>' + sess + '</b><small>sessions</small></div><div><b>' + (mins >= 60 ? (Math.round(mins / 6) / 10) + ' h' : mins + 'm') + '</b><small>revised</small></div><div><b>' + (n ? Math.round(r[3] / n * 100) + '%' : '–') + '</b><small>topics green</small></div></div></div>';
    h += '<div class="rv-sec" style="margin-top:20px"><div class="rv-sh"><h2>Papers</h2><button type="button" id="j-addp">Add</button></div><div class="ui-list" style="margin:0 var(--side)">' + ((s.papers || []).length ? s.papers.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (p) { var g = gap(td, p.date); return '<button class="ui-row" type="button" data-p="' + p.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(p.label || 'Paper') + '</span><span class="ui-row-sub">' + parse(p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) + '</span></span><span class="ui-row-value">' + (g < 0 ? 'Done' : g === 0 ? 'Today' : plural(g, 'day')) + '</span></button>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-sub">No papers yet</span></span></div>') + '</div></div>';
    h += '<div class="rv-sec" data-f="topics"><div class="rv-sh"><h2>Topics</h2><span>' + (n ? r[1] + ' red · ' + r[2] + ' amber · ' + r[3] + ' green' : 'Rate each one') + '</span></div><div style="display:flex;gap:8px;padding:0 var(--side);margin-bottom:10px"><input class="ui-input" id="j-new" type="text" maxlength="60" placeholder="Add a topic, like Cell biology" style="flex:1"><button class="ui-btn" type="button" id="j-addt" aria-label="Add the topic">' + icon('add') + '</button></div>';
    if (n) h += '<div class="ui-list" style="margin:0 var(--side)">' + s.topics.map(function (t) { return '<div class="ui-swipe" data-tid="' + t.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row rv-topic"><span class="t">' + esc(t.t) + '</span><span class="rv-ragbtns"><button type="button" data-r="1"' + (t.r === 1 ? ' class="on"' : '') + ' aria-label="Red: not yet">R</button><button type="button" data-r="2"' + (t.r === 2 ? ' class="on"' : '') + ' aria-label="Amber: getting there">A</button><button type="button" data-r="3"' + (t.r === 3 ? ' class="on"' : '') + ' aria-label="Green: got it">G</button></span></div></div>'; }).join('') + '</div><p class="rv-quiet" style="margin-top:10px;font-size:14px">Red topics come up most in your timetable. Swipe a topic to delete it.</p>';
    else h += '<p class="rv-quiet">Add the topics on your exam board’s list, then rate each one. You can paste a list, one topic on each line.</p>';
    h += '<div style="height:40px"></div>';
    $('#j-body').innerHTML = h;
    $('#j-addp').onclick = function () { openExam(s.id, null); };
    $$('#j-body [data-p]').forEach(function (b) { b.onclick = function () { openExam(s.id, b.getAttribute('data-p')); }; });
    var addT = function () { var v = $('#j-new').value; var lines = v.split(/\\n|;/).map(function (x) { return x.trim(); }).filter(Boolean); if (!lines.length) { UI.need('#j-new', 'Type a topic'); return; } lines.slice(0, 60).forEach(function (l) { s.topics.push({ id: uid(), t: l.slice(0, 60), r: 0 }); }); save(); renderSubj(); UI.toast(lines.length === 1 ? 'Topic added' : plural(lines.length, 'topic') + ' added'); setTimeout(function () { var i = $('#j-new'); if (i) i.focus(); }, 50); };
    $('#j-addt').onclick = addT; $('#j-new').onkeydown = function (e) { if (e.key === 'Enter') addT(); };
    $('#j-new').onpaste = function (e) { var t = (e.clipboardData || window.clipboardData).getData('text'); if (t && t.indexOf('\\n') >= 0) { e.preventDefault(); this.value = t; addT(); } };
    $$('#j-body [data-tid]').forEach(function (w) {
      var t = s.topics.filter(function (x) { return x.id === w.getAttribute('data-tid'); })[0];
      w.querySelectorAll('[data-r]').forEach(function (b) { b.onclick = function () { var v = +b.getAttribute('data-r'); t.r = t.r === v ? 0 : v; save(); w.querySelectorAll('[data-r]').forEach(function (y) { y.classList.toggle('on', +y.getAttribute('data-r') === t.r); }); }; });
      UI.swipeRow(w, function () { var i = s.topics.indexOf(t); s.topics.splice(i, 1); save(); renderSubj(); UI.toast('Topic deleted', { undo: function () { s.topics.splice(i, 0, t); save(); renderSubj(); } }); });
    });
  }
  $('#j-edit').onclick = function () { var s = CS; if (!s) return; $('#j-name').value = s.name; JF = { col: s.col || 0, conf: s.conf || 2 }; paintJ(); UI.sheet('sh-subj'); };
  var JF = null;
  function paintJ() { $('#j-cols').innerHTML = COLS.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Colour ' + (i + 1) + '" style="background:' + c + '"' + (JF.col === i ? ' class="on"' : '') + '></button>'; }).join(''); $$('#j-cols [data-i]').forEach(function (b) { b.onclick = function () { JF.col = +b.getAttribute('data-i'); paintJ(); }; }); $$('#j-conf [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === JF.conf); b.onclick = function () { JF.conf = +b.getAttribute('data-v'); paintJ(); }; }); }
  $('#j-cancel').onclick = function () { UI.close('sh-subj'); };
  $('#j-save').onclick = function () { var v = $('#j-name').value.trim(); if (!v) { UI.need('#j-name', 'Type a name'); return; } var s = CS, rebuildToo = s.conf !== JF.conf; s.name = v.slice(0, 40); s.col = JF.col; s.conf = JF.conf; if (rebuildToo) build(today()); save(); UI.close('sh-subj'); renderSubj(); renderAll(); UI.toast('Saved'); };
  $('#j-del').onclick = function () { var s = CS, i = S.subs.indexOf(s), was = JSON.stringify(S.slots); S.subs.splice(i, 1); build(today()); save(); UI.close('sh-subj'); UI.pop(); renderAll(); UI.toast(s.name + ' deleted', { undo: function () { S.subs.splice(i, 0, s); S.slots = JSON.parse(was); save(); renderAll(); } }); };

  /* ---------- settings ---------- */
  function renderSet() {
    var seg = function (sel, key) { $$(sel + ' [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === S.set[key]); b.onclick = function () { S.set[key] = +b.getAttribute('data-v'); build(today()); save(); renderSet(); renderAll(); }; }); };
    seg('#st-wk', 'wk'); seg('#st-we', 'we'); seg('#st-min', 'mins');
    var W = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], WD = [1, 2, 3, 4, 5, 6, 0];
    $('#st-off').innerHTML = WD.map(function (d, i) { return '<button type="button" data-d="' + d + '" aria-label="' + ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'][d] + ' off"' + (S.set.off.indexOf(d) >= 0 ? ' class="on"' : '') + '>' + W[i] + '</button>'; }).join('');
    $$('#st-off [data-d]').forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), i = S.set.off.indexOf(d); if (i >= 0) S.set.off.splice(i, 1); else if (S.set.off.length < 6) S.set.off.push(d); build(today()); save(); renderSet(); renderAll(); }; });
    UI.sw($('#st-sound'), S.set.sound);
  }
  $('#st-sound').onclick = function () { S.set.sound = !S.set.sound; save(); renderSet(); if (S.set.sound) chime(); };
  $('#st-rebuild').onclick = function () { if (!lastExam()) { UI.toast('Add an exam first'); return; } rebuild(); };
  $('#st-copy').onclick = function () {
    var td = today(), lines = [];
    for (var i = 0; i < 14; i++) { var k = add(td, i), day = S.slots[k] || [], ex = allPapers().filter(function (x) { return x.p.date === k; }); if (!day.length && !ex.length) continue; lines.push(parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })); ex.forEach(function (x) { lines.push('  Exam: ' + x.s.name + ' ' + (x.p.label || '')); }); day.forEach(function (x) { var s = subOf(x.sub), t = s && (s.topics || []).filter(function (y) { return y.id === x.topic; })[0]; if (s) lines.push('  ' + s.name + (t ? ': ' + t.t : '') + ' (' + x.mins + ' min)' + (x.done ? ' done' : '')); }); }
    try { navigator.clipboard.writeText(lines.join('\\n') || 'Nothing planned yet').then(function () { UI.toast('Copied the next two weeks'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S); S.subs = []; S.slots = {}; S.log = []; S.run = null; save(); renderAll(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); Object.keys(o).forEach(function (k) { S[k] = o[k]; }); save(); renderAll(); } }); };

  /* ---------- example revision, only for a preview ---------- */
  function demo() {
    var td = today(), A = function (name, ci, conf, papers, topics) { var s = { id: uid(), name: name, col: ci, conf: conf, papers: papers.map(function (p) { return { id: uid(), label: p[0], date: add(td, p[1]), time: p[2] }; }), topics: topics.map(function (t) { return { id: uid(), t: t[0], r: t[1] }; }) }; S.subs.push(s); return s; };
    var ma = A('Maths', 0, 2, [['Paper 1', 26, '09:00'], ['Paper 2', 33, '09:00']], [['Algebra', 3], ['Quadratics', 2], ['Trigonometry', 1], ['Probability', 2], ['Vectors', 1], ['Circle theorems', 1]]);
    var bi = A('Biology', 2, 2, [['Paper 1', 28, '13:30']], [['Cell biology', 3], ['Organisation', 2], ['Infection and response', 1], ['Bioenergetics', 2]]);
    var ch = A('Chemistry', 3, 1, [['Paper 1', 30, '09:00']], [['Atomic structure', 2], ['Bonding', 1], ['Quantitative chemistry', 1], ['Energy changes', 2]]);
    var en = A('English Literature', 1, 2, [['Paper 1', 27, '09:00']], [['Macbeth', 2], ['A Christmas Carol', 3], ['Poetry anthology', 1]]);
    A('History', 4, 3, [['Paper 1', 35, '13:30']], [['Medicine through time', 3], ['Weimar and Nazi Germany', 2]]);
    A('French', 5, 2, [['Listening', 31, '09:00'], ['Writing', 34, '09:00']], [['Past tense', 2], ['Opinions', 3], ['Future plans', 1]]);
    // the last few days, done
    var back = [[ma, 1], [bi, 1], [ch, 2], [en, 2], [ma, 3], [ch, 3], [bi, 4], [ma, 5]];
    back.forEach(function (b) { var k = add(td, -b[1]), x = { id: uid(), sub: b[0].id, topic: b[0].topics[0].id, mins: 45, done: true }; (S.slots[k] = S.slots[k] || []).push(x); S.log.push({ id: uid(), at: parse(k).getTime() + 17 * 36e5, slot: x.id, sub: b[0].id, topic: x.topic, mins: 45, how: 2 }); });
    build(td);
    var t0 = S.slots[td] || []; if (t0[0]) { t0[0].done = true; S.log.push({ id: uid(), at: Date.now() - 36e5, slot: t0[0].id, sub: t0[0].sub, topic: t0[0].topic, mins: 45, how: 2 }); }
  }

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); var t = UI.top(); if (t === 'plan') renderPlan(); if (t === 'exams') renderExams(); if (t === 'subj') renderSubj(); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'plan') { WK = null; renderPlan(); } else if (to === 'exams') renderExams(); else renderHome(); UI.show(to); }; });
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  // a timetable that has run out of days is topped up; a session left running is picked up again
  if (lastExam() && lastExam() >= today() && !Object.keys(S.slots).some(function (k) { return k >= today(); })) { build(today()); save(); }
  if (S.run && S.run.end) { var rx = slot(S.run.k, S.run.id); if (rx && !rx.done) { TM = { k: S.run.k, x: rx, end: S.run.end, total: rx.mins * 60, paused: 0 }; showTimer(); } else { S.run = null; save(); } }
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};