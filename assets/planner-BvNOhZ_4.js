var e=`<!doctype html>
<!-- NAME: Planner
IDEA: Your day as a timeline: tap a task to start, tick it off, see the free time between.
SHORT: Your day as a timeline
PALETTE: #ffffff, #ef6f6c, #f6f4f4, #1f1a1c, #4f7cac
MODEL: Structured, TimeBloc, Tiimo, Calendars, Things -->
<html lang="en" data-seed="#ef6f6c" data-mood="light" data-corners="round" data-density="regular" data-setlook="mono" data-kit="1"
  data-pin="bg:#ffffff;surface:#f7f5f5;surface2:#ffffff;ink:#1f1a1c;ink2:#6e6669;ink3:#a8a0a3;line:#ece7e8;fill:#f2eeef;fill2:#e6e0e1;accent:#e8615e;accent-soft:#fde9e8;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>Planner</title>
<script type="application/json" id="ui-features">
[
{
"id": "inbox",
"label": "Inbox",
"say": "Things to do with no day yet, placed when you're ready",
"icon": "folder",
"hide": "[data-tab=ib]"
},
{
"id": "ai",
"label": "Plan with AI",
"say": "Say what your day holds and it fits it round your plans",
"icon": "sparkle",
"hide": "[data-tab=ai], [data-aitab]"
},
{
"id": "steps",
"label": "Steps in a task",
"say": "Small steps inside a task, ticked off as you go",
"icon": "list",
"hide": "#tk-sub, #tk-subs"
},
{
"id": "repeat",
"label": "Repeating tasks",
"say": "Every day, some days or once a month",
"icon": "repeat",
"hide": "#tk-rep"
},
{
"id": "routines",
"label": "Routines",
"say": "A morning or evening routine, added to a day in one tap",
"icon": "sun",
"hide": "#v-rt"
},
{
"id": "week",
"label": "Week view",
"say": "The whole week at a glance, task by task",
"icon": "grid",
"hide": "#v-wk"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --c0: #ef6f6c; --c1: #4f7cac; --c2: #2f4a6b; --c3: #79b85a; --c4: #9c3d6b; --c5: #eaa92b; --c6: #1a9e8f; --c7: #8b6cd6; --lift: 0 1px 2px rgba(31, 26, 28, .05), 0 8px 22px rgba(31, 26, 28, .07); }
:root[data-dark] { --lift: none; }
.pl-in { max-width: 720px; margin: 0 auto; }
.num { font-variant-numeric: tabular-nums; }

/* the day's head: the date, the month in the accent, a week to tap through */
.pl-head { padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.pl-date { display: flex; align-items: baseline; gap: 8px; }
.pl-date h1 { margin: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; }
.pl-date button { display: inline-flex; align-items: center; gap: 2px; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; color: var(--accent); }
.pl-date button svg.ui-i { width: 20px; height: 20px; }
.pl-date .sp { flex: 1; }
html.in-host #d-mon { font-size: 0 !important; gap: 0; padding: 0; margin-left: -4px; }
html.in-host #d-day { font-size: 26px; }
html.in-host #d-mon svg { width: 22px; height: 22px; }
.pl-sugg { padding: 26px var(--side) 0; }
.pl-sugg .ui-title3 { margin: 0 0 10px; }
.pl-sgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.pl-stile { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 0 12px; border-radius: 16px; background: var(--surface); box-shadow: 0 0 0 .5px var(--line); color: var(--ink); font: 600 15px/19px var(--ui-font); text-align: left; transition: transform var(--t-tick) var(--ease); }
.pl-stile .l { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pl-stile:active { transform: scale(.97); }
.pl-stile .c { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; color: #fff; flex: none; }
.pl-stile .c svg.ui-i { width: 18px; height: 18px; }
.pl-date .ui-roundbtn { width: 36px; height: 36px; align-self: center; justify-content: center; }
.pl-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; margin-top: 10px; touch-action: pan-y; }
.pl-wd { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 2px 0 6px; border-radius: 14px; }
.pl-wd small { font: 500 12px/15px var(--ui-font); color: var(--ink3); }
.pl-wd b { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; font: 600 17px/1 var(--ui-font); font-variant-numeric: tabular-nums; transition: background var(--t-tick) linear, color var(--t-tick) linear; }
.pl-wd.today b { color: var(--accent); }
.pl-wd.on b { background: var(--accent); color: var(--accent-ink); }
.pl-wd .dots { display: flex; gap: 2px; height: 6px; }
.pl-wd .dots i { width: 6px; height: 6px; border-radius: 50%; }
.pl-wd .dots i.done { opacity: .35; }

/* all-day tasks as circles across the top */
.pl-allday { display: flex; gap: 14px; overflow-x: auto; padding: 14px var(--side) 2px; scrollbar-width: none; }
.pl-allday::-webkit-scrollbar { display: none; }
.pl-ad { flex: none; width: 64px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.pl-ad span.c { position: relative; width: 50px; height: 50px; border-radius: 50%; display: grid; place-items: center; color: #fff; }
.pl-ad span.c svg.ui-i { width: 24px; height: 24px; }
.pl-ad.done span.c { opacity: .4; }
.pl-ad.done span.c::after { content: ""; position: absolute; right: -2px; bottom: -2px; width: 18px; height: 18px; border-radius: 50%; background: var(--ink) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M6 12.5l4 4 8-9' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/12px no-repeat; box-shadow: 0 0 0 2px var(--bg); }
.pl-ad small { font: 500 12px/15px var(--ui-font); color: var(--ink2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

/* the timeline */
.pl-line { position: relative; padding: 12px var(--side) 0 0; }
.pl-row { position: relative; display: grid; grid-template-columns: 58px 56px minmax(0, 1fr) 40px; align-items: start; }
.pl-row .tm { padding-top: 6px; text-align: right; padding-right: 8px; font: 500 12px/15px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.pl-row .cap { position: relative; justify-self: center; width: 48px; border-radius: 24px; display: flex; justify-content: center; padding-top: 12px; color: #fff; transition: opacity var(--t-row) linear; }
.pl-row .cap svg.ui-i { width: 24px; height: 24px; }
.pl-row.done .cap { opacity: .7; filter: saturate(.45); }
.pl-row .bd { min-width: 0; padding: 4px 6px 0 8px; text-align: left; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start; }
.pl-row .bd small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.pl-row .bd b { display: block; margin-top: 1px; font: 600 17px/22px var(--ui-font); overflow-wrap: anywhere; }
.pl-row.done .bd b { color: var(--ink3); text-decoration: line-through; text-decoration-thickness: 1.5px; }
.pl-row .bd em { display: inline-block; margin-top: 4px; font-style: normal; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
/* the tick is a 44-point target with the 30-point ring drawn inside it */
.pl-row .ck { position: relative; justify-self: center; margin: -1px -7px -7px; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; transition: transform var(--t-tick) var(--ease); }
.pl-row .ck::before { content: ""; position: absolute; inset: 7px; border-radius: 50%; box-shadow: inset 0 0 0 2.2px currentColor; transition: background var(--t-tick) linear; }
.pl-row .ck svg { position: relative; width: 16px; height: 16px; opacity: 0; transform: scale(.5); transition: opacity var(--t-tick) linear, transform var(--t-row) var(--ease); }
.pl-row.done .ck::before { background: currentColor; }
.pl-row.done .ck svg { opacity: 1; transform: none; color: #fff; }
.pl-row .ck:active { transform: scale(.88); transition-duration: 60ms; }
.pl-gap { position: relative; display: grid; grid-template-columns: 58px 56px minmax(0, 1fr); align-items: center; min-height: 40px; }
.pl-gap .ln { justify-self: center; width: 0; height: 100%; min-height: 40px; border-left: 2px dotted var(--fill2); }
.pl-gap span { padding-left: 8px; font: 500 13px/17px var(--ui-font); color: var(--ink3); }
.pl-gap.now span { color: var(--accent); font-weight: 600; }
.pl-gap.now .tm { color: var(--accent); font-weight: 700; }
.pl-gap .tm { text-align: right; padding-right: 8px; font: 500 12px/15px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink3); }
.pl-link { justify-self: center; width: 0; height: 12px; border-left: 2px dotted var(--fill2); }
.pl-sum { display: flex; align-items: center; gap: 10px; margin: 14px var(--side) 0; padding: 10px 14px; border-radius: 16px; background: var(--surface); }
.pl-sum .ui-progress { flex: 1; }
.pl-sum span { font: 600 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }

/* inbox */
.pl-quick { display: flex; gap: 8px; margin: 10px var(--side) 0; }
.pl-quick input { flex: 1; min-width: 0; }
.pl-list { margin: 12px var(--side) 0; border-radius: var(--r-card); background: var(--surface); overflow: hidden; }
.pl-it { position: relative; display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; min-height: 58px; padding: 8px 14px; background: var(--surface); width: 100%; text-align: left; }
.pl-sw + .pl-sw .pl-it::before { content: ""; position: absolute; top: 0; right: 0; left: 66px; height: .5px; background: var(--line); }
.pl-it .c { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: #fff; }
.pl-it .c svg.ui-i { width: 20px; height: 20px; }
.pl-it b { display: block; font: 600 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.pl-it small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.pl-it .go { font: 600 14px/18px var(--ui-font); color: var(--accent); white-space: nowrap; }

/* the task sheet */
.pl-tt { display: flex; align-items: center; gap: 12px; padding: 4px var(--side) 0; }
.pl-tt button.c { width: 56px; height: 56px; flex: none; border-radius: 50%; display: grid; place-items: center; color: #fff; transition: transform var(--t-tick) var(--ease); }
.pl-tt button.c:active { transform: scale(.92); }
.pl-tt button.c svg.ui-i { width: 26px; height: 26px; }
.pl-tt input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; padding: 0; color: var(--ink); font: 700 22px/28px var(--ui-display); letter-spacing: -0.01em; }
.pl-tt input::placeholder { color: var(--ink3); }
.pl-sb { padding: 0 var(--side); }
.pl-sb .lb { display: block; margin-top: 18px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.pl-cols { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
.pl-cols button { width: 32px; height: 32px; border-radius: 50%; box-shadow: inset 0 0 0 3px var(--surface2); outline: 2px solid transparent; outline-offset: -1px; transition: outline-color var(--t-tick) linear; }
.pl-cols button.on { outline-color: var(--ink); }
.pl-icons { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin-top: 12px; }
.pl-icons button { aspect-ratio: 1; border-radius: 12px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.pl-icons button.on { background: var(--ink); color: var(--bg); }
.pl-when { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 6px; }
.pl-ov { margin-top: 8px; font: 500 13px/18px var(--ui-font); color: var(--accent); }
.pl-subs .ui-row { min-height: 46px; }
.pl-sub { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 2px; }
.pl-sub + .pl-sub { box-shadow: inset 0 .5px 0 var(--line); }
.pl-sub button.k { width: 24px; height: 24px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--fill2); display: grid; place-items: center; }
.pl-sub button.k.on { background: var(--accent); box-shadow: none; color: #fff; }
.pl-sub button.k svg.ui-i { width: 14px; height: 14px; }
.pl-sub span { flex: 1; min-width: 0; font: 400 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.pl-sub span.on { color: var(--ink3); text-decoration: line-through; }
.pl-sub button.x { color: var(--ink3); }

/* AI */
.pl-ai { padding: 0 var(--side); }
.pl-ai h3 { margin: 6px 0 0; font: 800 26px/32px var(--ui-display); letter-spacing: -0.02em; }
.pl-ai h3 em { font-style: normal; color: var(--accent); }
.pl-ai textarea { margin-top: 14px; min-height: 110px; resize: none; }
.pl-ai .ui-chips { margin-top: 10px; }
.pl-prev { margin-top: 16px; }
.pl-empty { text-align: center; padding: 26px 30px 0; }
.pl-empty svg.art { width: 150px; height: auto; display: block; margin: 0 auto 12px; }
.pl-empty h3 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.02em; }
.pl-empty p { margin: 6px auto 0; max-width: 300px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.pl-empty .ui-btn { margin-top: 16px; height: 48px; padding: 0 24px; }
.pl-routine { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; text-align: left; }
.pl-routine label span { display: block; margin-bottom: 6px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
#mo-cal .ui-cal-d.has > span { position: relative; }
#mo-cal .ui-cal-d.has > span::after { content: ""; position: absolute; left: 50%; bottom: -7px; width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: var(--accent); }
@media (min-width: 640px) { .pl-row { grid-template-columns: 60px 60px minmax(0, 1fr) 44px; } }

/* the task going on now */
.pl-nb { display: block; width: 100%; max-width: 220px; height: 5px; margin-top: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.pl-nb i { display: block; height: 100%; border-radius: 3px; background: currentColor; transition: width 600ms var(--ease); }
.pl-row .bd em.left { color: var(--accent); font-weight: 600; }

/* the week at a glance */
.pl-wv { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; padding: 14px calc(var(--side) - 6px) 0; }
.pl-wc { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 8px 0 10px; border-radius: 18px; background: var(--surface); min-height: 260px; text-align: center; color: var(--ink); }
.pl-wc.today { box-shadow: inset 0 0 0 2px var(--accent); }
.pl-wc.on { background: var(--accent-soft); }
.pl-wc small { font: 600 11px/14px var(--ui-font); color: var(--ink3); text-transform: none; }
.pl-wc > b { font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.pl-wc.today > b { color: var(--accent); }
.pl-wi { position: relative; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: #fff; flex: none; }
.pl-wi svg.ui-i { width: 17px; height: 17px; }
.pl-wi.done { opacity: .35; }
.pl-wi.long { height: 46px; border-radius: 16px; }
.pl-wc .more { font: 600 11px/14px var(--ui-font); color: var(--ink3); }
.pl-wc .bar { width: 70%; height: 4px; border-radius: 2px; background: var(--fill2); overflow: hidden; margin-top: auto; }
.pl-wc .bar i { display: block; height: 100%; background: var(--accent); }
.pl-wnote { margin: 12px var(--side) 0; font: 400 13px/18px var(--ui-font); color: var(--ink2); }

/* routines */
.pl-rts { display: grid; gap: 12px; padding: 0 var(--side); }
.pl-rt { border-radius: 22px; background: var(--surface); padding: 14px 14px 12px; }
.pl-rt .top { display: flex; align-items: flex-start; gap: 10px; }
.pl-rt .top .tx { flex: 1; min-width: 0; }
.pl-rt h3 { margin: 0; font: 700 18px/23px var(--ui-font); }
.pl-rt p { margin: 2px 0 0; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.pl-rt .ed { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); flex: none; }
.pl-rt .ed svg.ui-i { width: 17px; height: 17px; }
.pl-rt .ics { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.pl-rt .ics span { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; color: #fff; }
.pl-rt .ics span svg.ui-i { width: 17px; height: 17px; }
.pl-rt .go { display: flex; gap: 8px; margin-top: 12px; }
.pl-rt .go .ui-btn { flex: 1; height: 40px; }
.pl-rt.tpl { background: none; box-shadow: inset 0 0 0 1.5px var(--line); }
.pl-ri { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto 30px; gap: 8px; align-items: center; padding: 8px 0; }
.pl-ri + .pl-ri { box-shadow: inset 0 .5px 0 var(--line); }
.pl-ri .c { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; color: #fff; }
.pl-ri .c svg.ui-i { width: 17px; height: 17px; }
.pl-ri input { min-width: 0; border: 0; background: none; font: 500 16px/21px var(--ui-font); color: var(--ink); padding: 6px 0; }
.pl-ri .st { display: flex; align-items: center; gap: 4px; }
.pl-ri .st button { width: 28px; height: 28px; border-radius: 50%; background: var(--fill); font: 600 16px/1 var(--ui-font); color: var(--ink); }
.pl-ri .st b { min-width: 46px; text-align: center; font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.pl-ri .x { width: 30px; height: 30px; display: grid; place-items: center; color: var(--ink3); }
.pl-ri .x svg.ui-i { width: 16px; height: 16px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Timeline -->
  <section class="ui-screen has-tabbar" id="tl">
    <div class="ui-scroll">
      <div class="pl-in">
        <div class="pl-head">
          <div class="pl-date"><h1 id="d-day"></h1><button type="button" id="d-mon" aria-label="Pick a day"></button><span class="sp"></span><button class="ui-roundbtn" type="button" id="go-today" aria-label="Today" hidden></button><button class="ui-roundbtn" type="button" id="v-rt" aria-label="Routines"></button><button class="ui-roundbtn" type="button" id="v-wk" aria-label="Week view"></button></div>
          <div class="pl-week" id="week"></div>
        </div>
        <div id="tl-body"></div>
        
      </div>
    </div>
    
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab on" type="button" data-tab="tl"><span data-ti="list"></span>Timeline</button>
      <button class="ui-tab" type="button" data-tab="ai" data-aitab><span data-ti="chat"></span>Plan with AI</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Inbox -->
  <section class="ui-screen has-tabbar" id="ib" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Inbox</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="pl-in">
        <div style="padding:calc(var(--safe-top) + 10px) var(--side) 0"><h1 class="ui-largetitle" style="margin:0;font:800 30px/36px var(--ui-display);letter-spacing:-0.03em">Inbox</h1><p style="margin:2px 0 0;font:400 15px/20px var(--ui-font);color:var(--ink2)">Things to do some time. Give them a day when you're ready.</p></div>
        <div class="pl-quick"><input class="ui-input" id="ib-q" maxlength="60" placeholder="Add something to do" enterkeyhint="done" autocomplete="off"><button class="ui-btn" type="button" id="ib-add" style="flex:none">Add</button></div>
        <div id="ib-body"></div>
        
      </div>
    </div>
    
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab on" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab" type="button" data-tab="tl"><span data-ti="list"></span>Timeline</button>
      <button class="ui-tab" type="button" data-tab="ai" data-aitab><span data-ti="chat"></span>Plan with AI</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- AI -->
  <section class="ui-screen has-tabbar" id="ai" hidden>
    <div class="ui-scroll">
      <div class="pl-in">
        <div class="pl-ai" style="padding-top:calc(var(--safe-top) + 22px)">
          <h3><em>Hi there.</em><br>What do you need to fit in?</h3>
          <textarea class="ui-input" id="ai-q" maxlength="600" placeholder="Like: gym before work, call Mum, finish the essay, food shop after 6"></textarea>
          <div class="ui-chips" id="ai-day"></div>
          <button class="ui-btn block" type="button" id="ai-go" style="height:50px;margin-top:14px">Make my plan</button>
          <p class="pl-note" id="ai-note" style="margin:10px 0 0;font:400 13px/18px var(--ui-font);color:var(--ink2)">What you write goes to Claude, an AI, with when your day starts and ends and the times you’re busy that day, but not what you’re doing then.</p>
          <div class="pl-prev" id="ai-prev"></div>
        </div>
        <div style="height:40px"></div>
      </div>
    </div>
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab" type="button" data-tab="tl"><span data-ti="list"></span>Timeline</button>
      <button class="ui-tab on" type="button" data-tab="ai" data-aitab><span data-ti="chat"></span>Plan with AI</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Routines -->
  <section class="ui-screen" id="rt" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Routines</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="rt-new" aria-label="New routine"></button></div></header>
    <div class="ui-scroll"><div class="pl-in"><div style="padding:4px var(--side) 0"><h1 style="margin:0;font:800 30px/36px var(--ui-display);letter-spacing:-0.03em">Routines</h1><p style="margin:2px 0 14px;font:400 15px/20px var(--ui-font);color:var(--ink2)" id="rt-sub"></p></div><div id="rt-body"></div><div style="height:32px"></div></div></div>
  </section>

  <!-- Settings -->
  <section class="ui-screen has-tabbar" id="set" data-sub="Your days, on this phone" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="pl-in">
        <div style="padding:calc(var(--safe-top) + 10px) var(--side) 0"><h1 class="ui-largetitle" style="margin:0;font:800 30px/36px var(--ui-display);letter-spacing:-0.03em">Settings</h1></div>
        <div id="set-body"></div>
        <div style="height:40px"></div>
      </div>
    </div>
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab" type="button" data-tab="tl"><span data-ti="list"></span>Timeline</button>
      <button class="ui-tab" type="button" data-tab="ai" data-aitab><span data-ti="chat"></span>Plan with AI</button>
      <button class="ui-tab on" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

</div>

<div class="ui-sheet full" id="sh-task" hidden role="dialog" aria-labelledby="tk-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-task">Cancel</button><h2 id="tk-t">New task</h2><button class="ui-navbtn" type="button" id="tk-save" style="font-weight:600">Add</button></div>
  <div class="ui-sheet-body" id="tk-body"></div>
</div>

<div class="ui-sheet" id="sh-month" hidden role="dialog" aria-labelledby="mo-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mo-t">Pick a day</h2><button class="ui-navbtn" type="button" id="mo-today">Today</button></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side) 18px" id="mo-cal"></div></div>
</div>

<div class="ui-sheet" id="sh-menu" hidden role="dialog" aria-labelledby="mn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mn-t"></h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-list" id="mn-list"></div></div>
</div>

<div class="ui-sheet full" id="sh-rt" hidden role="dialog" aria-labelledby="re-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-rt">Cancel</button><h2 id="re-t">New routine</h2><button class="ui-navbtn strong" type="button" id="re-save">Save</button></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)" id="re-body"></div><div style="height:24px"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy your tasks">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2>Your tasks</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'planner:v1', DAY = 864e5;
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (d, n) { var x = parse(d); x.setDate(x.getDate() + n); return ymd(x); };
  var daysBetween = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };
  var isoDay = function (d) { return (parse(d).getDay() + 6) % 7 + 1; };
  var mondayOf = function (d) { return addDays(d, 1 - isoDay(d)); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var mins = function (hm) { var p = String(hm || '').split(':'); return +p[0] * 60 + +(p[1] || 0); };
  var hm = function (m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return (m / 60 < 10 ? '0' : '') + Math.floor(m / 60) + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); };
  var nowMins = function () { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  var dur = function (m) { m = Math.round(m); if (m < 60) return m + ' min'; var h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };
  var clock = function (m) { return hm(m); };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.tasks);
  if (fresh) S = {};
  S.tasks = Array.isArray(S.tasks) ? S.tasks.filter(function (t) { return t && t.id && t.title; }) : [];
  S.set = Object.assign({ wake: '07:00', sleep: '22:30', week: 1, free: true, routine: false }, S.set || {});
  S.routines = Array.isArray(S.routines) ? S.routines.filter(function (r) { return r && r.id && Array.isArray(r.items); }) : [];
  var save = function () { UI.store.set(KEY, S); };
  var taskOf = function (id) { return S.tasks.filter(function (t) { return t.id === id; })[0] || null; };

  /* ---------- icons and colours: one look per task, guessed from its words ---------- */
  var ICONS = ['sun', 'moon', 'bed', 'dumbbell', 'walk', 'person', 'heart', 'drop', 'book', 'pen', 'briefcase', 'phone', 'chat', 'people', 'cup', 'fork', 'cart', 'car', 'home', 'leaf', 'pill', 'music', 'game', 'tv', 'luggage', 'gift', 'camera', 'star', 'target', 'bell', 'timer', 'check', 'calendar', 'list', 'glass', 'tree'];
  var GUESS = [[/wake|rise|morning|alarm/i, 'sun'], [/sleep|bed\\b|wind down|night/i, 'moon'], [/nap/i, 'bed'], [/gym|lift|workout|weights|train/i, 'dumbbell'], [/run|walk|jog|steps|hike|cycle|bike/i, 'walk'], [/yoga|stretch|meditat|pilates/i, 'person'], [/shower|bath|water|swim|hydrat/i, 'drop'], [/read|study|revise|revision|homework|learn|course|class|lecture/i, 'book'], [/write|journal|essay|notes|draft/i, 'pen'], [/work|focus|project|deep|office|email/i, 'briefcase'], [/call|ring|phone/i, 'phone'], [/meet|meeting|chat|catch up|interview/i, 'chat'], [/friend|family|mum|dad|kids|party|date/i, 'people'], [/coffee|tea|break/i, 'cup'], [/breakfast|lunch|dinner|eat|cook|meal|brunch/i, 'fork'], [/shop|groceries|buy|order/i, 'cart'], [/drive|commute|car|train|bus|travel to/i, 'car'], [/clean|tidy|laundry|wash|hoover|chores|home/i, 'home'], [/plant|garden|water the/i, 'leaf'], [/doctor|dentist|meds|pill|medicine|pharmacy|gp/i, 'pill'], [/music|practi[cs]e|guitar|piano|sing/i, 'music'], [/game|play/i, 'game'], [/tv|film|movie|watch|series/i, 'tv'], [/holiday|trip|flight|pack|travel/i, 'luggage'], [/birthday|gift|present|anniversary/i, 'gift'], [/photo|film/i, 'camera'], [/pay|bill|bank|budget|tax/i, 'list']];
  var guessIcon = function (title) { for (var i = 0; i < GUESS.length; i++) if (GUESS[i][0].test(title)) return GUESS[i][1]; return 'check'; };
  var col = function (i) { return 'var(--c' + (((+i || 0) % 8) + 8) % 8 + ')'; };

  /* ---------- which tasks fall on a day: once, every so many days, weeks (on chosen days) or months ---------- */
  function occurs(t, day) {
    if (!t.date || day < t.date) return false;
    if (t.skip && t.skip[day]) return false;
    var r = t.rep || { kind: 'once' }, every = Math.max(1, r.every || 1), n = daysBetween(t.date, day);
    if (r.end && day > r.end) return false;
    if (!r.kind || r.kind === 'once') return day === t.date;
    if (r.kind === 'daily') return n % every === 0;
    if (r.kind === 'weekly') { var ds = r.days && r.days.length ? r.days : [isoDay(t.date)]; if (ds.indexOf(isoDay(day)) < 0) return false; return Math.floor(daysBetween(mondayOf(t.date), mondayOf(day)) / 7) % every === 0; }
    if (r.kind === 'monthly') { var a = parse(t.date), b = parse(day), mm = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (mm % every) return false; return b.getDate() === Math.min(a.getDate(), new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate()); }
    return false;
  }
  var dayTasks = function (day) { return S.tasks.filter(function (t) { return occurs(t, day); }); };
  var isDone = function (t, day) { return !!(t.done && t.done[day]); };
  var timed = function (list) { return list.filter(function (t) { return !t.allDay && t.start; }).sort(function (a, b) { return mins(a.start) - mins(b.start) || (a.mins || 0) - (b.mins || 0); }); };
  var repTxt = function (r) {
    if (!r || !r.kind || r.kind === 'once') return '';
    var e = Math.max(1, r.every || 1);
    if (r.kind === 'daily') return e === 1 ? 'Every day' : 'Every ' + e + ' days';
    if (r.kind === 'monthly') return e === 1 ? 'Every month' : 'Every ' + e + ' months';
    var names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ds = (r.days || []).slice().sort();
    var which = ds.length === 7 ? 'every day' : ds.join() === '1,2,3,4,5' ? 'weekdays' : ds.join() === '6,7' ? 'weekends' : ds.map(function (d) { return names[d - 1]; }).join(', ');
    return (e === 1 ? 'Weekly' : 'Every ' + e + ' weeks') + (ds.length ? ', ' + which : '');
  };

  /* ---------- small helpers ---------- */
  function menu(title, items) {
    $('#mn-t').textContent = title || '';
    $('#mn-list').innerHTML = items.map(function (it, i) { return '<button type="button" class="ui-row" data-mi="' + i + '"><span class="ui-row-icon"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(it.i) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + esc(it.t) + '</span>' + (it.sub ? '<span class="ui-row-sub">' + esc(it.sub) + '</span>' : '') + '</span></button>'; }).join('');
    $$('#mn-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, 260); }; });
    UI.sheet('sh-menu');
  }
  var shake = function (el) { if (!el) return; el.classList.remove('ui-shake'); void el.offsetWidth; el.classList.add('ui-shake'); };
  var ART = '<svg class="art" viewBox="0 0 150 120" aria-hidden="true"><path d="M40 16v92" stroke-dasharray="2 6" style="stroke:var(--fill2)" stroke-width="3" stroke-linecap="round"/><rect x="26" y="10" width="28" height="28" rx="14" style="fill:var(--c5)"/><rect x="26" y="46" width="28" height="44" rx="14" style="fill:var(--c1)"/><rect x="26" y="98" width="28" height="18" rx="9" style="fill:var(--c3)"/><rect x="64" y="16" width="56" height="8" rx="4" style="fill:var(--fill2)"/><rect x="64" y="56" width="70" height="8" rx="4" style="fill:var(--fill2)"/><rect x="64" y="68" width="40" height="6" rx="3" style="fill:var(--fill)"/><rect x="64" y="102" width="48" height="8" rx="4" style="fill:var(--fill2)"/><circle cx="134" cy="20" r="7" fill="none" style="stroke:var(--c5)" stroke-width="2.5"/><circle cx="134" cy="60" r="7" fill="none" style="stroke:var(--c1)" stroke-width="2.5"/></svg>';

  /* ---------- the Timeline ---------- */
  var V = { day: today() };
  function renderHead() {
    var d = parse(V.day);
    $('#d-day').textContent = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    $('#d-mon').innerHTML = (d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() : '') + icon('forward');
    var gt = $('#go-today'); gt.hidden = V.day === today();
    var start = S.set.week === 7 ? addDays(V.day, -(parse(V.day).getDay())) : mondayOf(V.day), html = '';
    for (var i = 0; i < 7; i++) {
      var k = addDays(start, i), list = dayTasks(k).slice(0, 5);
      html += '<button type="button" class="pl-wd' + (k === V.day ? ' on' : '') + (k === today() ? ' today' : '') + '" data-d="' + k + '"><small>' + esc(parse(k).toLocaleDateString('en-GB', { weekday: 'short' })) + '</small><b>' + parse(k).getDate() + '</b><span class="dots">' + list.map(function (t) { return '<i class="' + (isDone(t, k) ? 'done' : '') + '" style="background:' + col(t.col) + '"></i>'; }).join('') + '</span></button>';
    }
    $('#week').innerHTML = html;
    $$('#week [data-d]').forEach(function (b) { b.onclick = function () { V.day = b.getAttribute('data-d'); renderTimeline(); }; });
  }
  function renderTimeline() {
    renderHead();
    $('#v-wk').innerHTML = icon(WV ? 'list' : 'calendar'); $('#v-wk').setAttribute('aria-label', WV ? 'Day view' : 'Week view'); $('#v-wk').classList.toggle('on', WV);
    if (WV && UI.on('week')) { $('#tl-body').innerHTML = weekHtml(); $$('#tl-body [data-wk]').forEach(function (b) { b.onclick = function () { V.day = b.getAttribute('data-wk'); WV = false; renderTimeline(); }; }); return; }
    var all = dayTasks(V.day), allDay = all.filter(function (t) { return t.allDay || !t.start; }), list = timed(all), html = '';
    if (!S.set.routine && !S.tasks.length) {
      html += '<div class="pl-empty">' + ART + '<h3>Plan your day</h3><p>Start with when you get up and when you go to bed. Everything else fits in between.</p>' +
        '<div class="pl-routine"><label><span>I get up at</span><input class="ui-input" type="time" id="rt-w" value="' + esc(S.set.wake) + '"></label><label><span>I go to bed at</span><input class="ui-input" type="time" id="rt-s" value="' + esc(S.set.sleep) + '"></label></div>' +
        '<button class="ui-btn" type="button" id="rt-go">Add them to every day</button><div><button class="ui-btn plain" type="button" id="rt-skip" style="margin-top:4px;height:44px">Skip</button></div></div>';
      $('#tl-body').innerHTML = html;
      $('#rt-go').onclick = function () {
        var w = $('#rt-w').value || '07:00', s = $('#rt-s').value || '22:30';
        S.set.wake = w; S.set.sleep = s; S.set.routine = true;
        S.tasks.push({ id: uid(), title: 'Wake up', ic: 'sun', col: 5, date: today(), start: w, mins: 15, rep: { kind: 'daily', every: 1 }, done: {}, subs: [], notes: '' });
        S.tasks.push({ id: uid(), title: 'Go to bed', ic: 'moon', col: 2, date: today(), start: s, mins: 15, rep: { kind: 'daily', every: 1 }, done: {}, subs: [], notes: '' });
        save(); renderAll(); UI.toast('Now add what you want to do today');
      };
      $('#rt-skip').onclick = function () { S.set.routine = true; save(); renderAll(); };
      return;
    }
    if (allDay.length) html += '<div class="pl-allday">' + allDay.map(function (t) { return '<button type="button" class="pl-ad' + (isDone(t, V.day) ? ' done' : '') + '" data-open="' + t.id + '"><span class="c" style="background:' + col(t.col) + '">' + icon(t.ic || 'check') + '</span><small>' + esc(t.title) + '</small></button>'; }).join('') + '</div>';
    var doneN = all.filter(function (t) { return isDone(t, V.day); }).length;
    if (all.length) html += '<div class="pl-sum"><div class="ui-progress"><i style="width:' + Math.round(doneN / all.length * 100) + '%"></i></div><span>' + (doneN ? doneN + ' of ' + all.length + ' done' : all.length + ' to do') + '</span></div>';
    html += '<div class="pl-line">';
    var isToday = V.day === today(), nm = nowMins(), prevEnd = null, nowShown = !isToday;
    var gapRow = function (from, to, next) {
      var cls = '', tm = '', txt = '';
      if (!nowShown && nm >= from && nm < to) { nowShown = true; cls = ' now'; tm = clock(nm); txt = next ? dur(mins(next.start) - nm) + ' until ' + next.title : 'Free for the rest of the day'; }
      else if (S.set.free && to - from >= 10) txt = dur(to - from) + ' free';
      return '<div class="pl-gap' + cls + '"><span class="tm">' + tm + '</span><span class="ln"></span><span>' + esc(txt) + '</span></div>';
    };
    if (!list.length) html += '<div class="pl-empty" style="padding-top:18px"><p>Nothing planned' + (V.day === today() ? ' today' : '') + '. Tap + to add a task' + (canAI() && UI.on('ai') ? ', or plan it with AI' : '') + '.</p></div>';
    list.forEach(function (t, i) {
      var s = mins(t.start), m = Math.max(1, t.mins || 15), e = s + m, done = isDone(t, V.day);
      if (prevEnd != null) { if (s > prevEnd) html += gapRow(prevEnd, s, t); else html += '<div class="pl-row" style="min-height:12px"><span></span><span class="pl-link"></span></div>'; }
      else if (isToday && nm < s) { nowShown = true; html += '<div class="pl-gap now"><span class="tm">' + clock(nm) + '</span><span class="ln"></span><span>' + esc(dur(s - nm) + ' until ' + t.title) + '</span></div>'; }
      var h = m <= 15 ? 48 : Math.min(170, 48 + (m - 15) * 1.1), inNow = isToday && !done && nm >= s && nm < e;
      if (inNow) nowShown = true;
      var subs = (t.subs || []).length ? (t.subs.filter(function (x) { return x.done && x.done[V.day]; }).length) + ' of ' + t.subs.length + ' steps' : '';
      html += '<div class="pl-row' + (done ? ' done' : '') + '" style="color:' + col(t.col) + '">' +
        '<span class="tm" style="' + (inNow ? 'color:var(--accent);font-weight:700' : '') + '">' + (inNow ? clock(nm) : clock(s)) + '</span>' +
        '<button type="button" class="cap" data-open="' + t.id + '" style="height:' + Math.round(h) + 'px;padding-top:' + (h <= 76 ? Math.max(0, Math.round((h - 24) / 2)) : 12) + 'px;background:' + col(t.col) + '" aria-label="Open ' + esc(t.title) + '">' + icon(t.ic || 'check') + '</button>' +
        '<button type="button" class="bd" data-open="' + t.id + '" style="min-height:' + Math.round(h) + 'px;color:var(--ink)"><small>' + clock(s) + (m > 1 ? '–' + clock(e) + ' (' + dur(m) + ')' : '') + (inNow ? ', now' : '') + '</small><b>' + esc(t.title) + '</b>' + (inNow ? '<span class="pl-nb" style="color:' + col(t.col) + '"><i style="width:' + Math.round((nm - s) / m * 100) + '%"></i></span><em class="left">' + esc(dur(e - nm)) + ' left</em>' : '') + (subs || t.rep && t.rep.kind !== 'once' ? '<em>' + esc([subs, repTxt(t.rep)].filter(Boolean).join(', ')) + '</em>' : '') + '</button>' +
        '<button type="button" class="ck" data-done="' + t.id + '" aria-label="' + (done ? 'Mark not done' : 'Mark done') + '">' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
      prevEnd = Math.max(prevEnd || 0, e);
    });
    if (list.length && isToday && !nowShown && nm >= prevEnd) html += gapRow(prevEnd, 1440, null);
    html += '</div>';
    $('#tl-body').innerHTML = html;
    $$('#tl-body [data-open]').forEach(function (b) { b.onclick = function () { var t = taskOf(b.getAttribute('data-open')); if (t) openTask(t); }; });
    $$('#tl-body [data-done]').forEach(function (b) { b.onclick = function () { toggleDone(b.getAttribute('data-done'), V.day); }; });
    // all-day circles: a long press opens, a tap ticks
    $$('#tl-body .pl-ad').forEach(function (b) { var tmr = null, long = false; b.onpointerdown = function () { long = false; tmr = setTimeout(function () { long = true; var t = taskOf(b.getAttribute('data-open')); if (t) openTask(t); }, 450); }; b.onpointerup = b.onpointerleave = b.onpointercancel = function () { clearTimeout(tmr); }; b.onclick = function (e) { e.stopImmediatePropagation(); if (!long) toggleDone(b.getAttribute('data-open'), V.day); }; });
  }

  /* ---------- routines: a set of steps added to a day in one tap ---------- */
  var RT_READY = [
    { name: 'Morning routine', ic: 'sun', col: 5, start: '07:00', items: [['Wake up', 'sun', 10], ['Make the bed', 'bed', 5], ['Shower', 'drop', 15], ['Breakfast', 'cup', 20], ['Get dressed', 'person', 10]] },
    { name: 'Wind down', ic: 'moon', col: 2, start: '21:30', items: [['Screens off', 'phone', 5], ['Read', 'book', 20], ['Skincare', 'drop', 10], ['Go to bed', 'moon', 15]] },
    { name: 'Start work', ic: 'briefcase', col: 1, start: '09:00', items: [['Check messages', 'chat', 15], ['Plan the day', 'pen', 10], ['Deep work', 'briefcase', 90]] },
    { name: 'Workout', ic: 'dumbbell', col: 4, start: '17:30', items: [['Warm up', 'walk', 10], ['Workout', 'dumbbell', 45], ['Stretch', 'person', 10], ['Shower', 'drop', 15]] },
    { name: 'Sunday reset', ic: 'home', col: 3, start: '10:00', items: [['Tidy up', 'home', 30], ['Laundry', 'shirt', 45], ['Food shop', 'cart', 60], ['Plan the week', 'calendar', 20]] }
  ];
  var rtMins = function (r) { return r.items.reduce(function (a, x) { return a + (x.mins || 0); }, 0); };
  function openRoutines() { renderRoutines(); UI.push('rt'); }
  function renderRoutines() {
    var day = V.day, dayTxt = day === today() ? 'today' : day === addDays(today(), 1) ? 'tomorrow' : parse(day).toLocaleDateString('en-GB', { weekday: 'long' });
    $('#rt-sub').textContent = 'A routine adds its steps to ' + dayTxt + ' in one tap, one after the other.';
    var card = function (r, i, tpl) {
      return '<div class="pl-rt' + (tpl ? ' tpl' : '') + '"><div class="top"><span class="tx"><h3>' + esc(r.name) + '</h3><p>' + clock(mins(r.start)) + ' · ' + dur(rtMins(r)) + ' · ' + plural(r.items.length, 'step') + '</p></span>' + (tpl ? '' : '<button type="button" class="ed" data-re="' + i + '" aria-label="Edit ' + esc(r.name) + '">' + icon('edit') + '</button>') + '</div>' +
        '<div class="ics">' + r.items.slice(0, 9).map(function (x) { return '<span style="background:' + col(x.col != null ? x.col : r.col) + '" title="' + esc(x.title) + '">' + icon(x.ic || 'check') + '</span>'; }).join('') + '</div>' +
        '<div class="go">' + (tpl ? '<button class="ui-btn tinted" type="button" data-rtu="' + i + '">Use this routine</button>' : '<button class="ui-btn" type="button" data-rta="' + i + '">Add to ' + esc(dayTxt) + '</button>') + '</div></div>';
    };
    var mine = S.routines, have = {}; mine.forEach(function (r) { have[r.name] = 1; });
    var ready = RT_READY.filter(function (r) { return !have[r.name]; });
    $('#rt-body').innerHTML = (mine.length ? '<div class="pl-rts">' + mine.map(function (r, i) { return card(r, i, false); }).join('') + '</div>' : '') +
      (ready.length ? '<div style="padding:' + (mine.length ? 26 : 0) + 'px var(--side) 10px"><h2 class="ui-title3" style="margin:0">' + (mine.length ? 'More to start from' : 'Start from one of these') + '</h2></div><div class="pl-rts">' + ready.map(function (r) { return card(fromReady(r), RT_READY.indexOf(r), true); }).join('') + '</div>' : '');
    $$('#rt-body [data-rta]').forEach(function (b) { b.onclick = function () { addRoutine(S.routines[+b.getAttribute('data-rta')], V.day); }; });
    $$('#rt-body [data-re]').forEach(function (b) { b.onclick = function () { openRtEd(S.routines[+b.getAttribute('data-re')]); }; });
    $$('#rt-body [data-rtu]').forEach(function (b) { b.onclick = function () { var r = fromReady(RT_READY[+b.getAttribute('data-rtu')]); r.id = uid(); S.routines.push(r); save(); renderRoutines(); UI.toast(r.name + ' is yours. Change it any time.'); }; });
  }
  function fromReady(r) { return { id: '', name: r.name, ic: r.ic, col: r.col, start: r.start, items: r.items.map(function (x, i) { return { title: x[0], ic: x[1], col: (r.col + i) % 8, mins: x[2] }; }) }; }
  function addRoutine(r, day) {
    var at = mins(r.start), made = [], have = {}, skipped = [];
    dayTasks(day).forEach(function (t) { have[t.title.trim().toLowerCase()] = 1; });
    r.items.forEach(function (x) { if (have[x.title.trim().toLowerCase()]) { skipped.push(x.title); at += Math.max(5, x.mins || 15); return; } var t = { id: uid(), title: x.title, ic: x.ic || guessIcon(x.title), col: x.col != null ? x.col : r.col, date: day, start: hm(at), mins: Math.max(5, x.mins || 15), rep: { kind: 'once', every: 1 }, done: {}, subs: [], notes: '', rt: r.id }; S.tasks.push(t); made.push(t); at += t.mins; });
    S.set.routine = true; save(); renderAll(); if (UI.top() === 'rt') UI.pop();
    UI.toast(made.length ? r.name + ' added, ' + clock(mins(r.start)) + ' to ' + clock(at) + (skipped.length ? '. ' + skipped[0] + (skipped.length > 1 ? ' and ' + (skipped.length - 1) + ' more were' : ' was') + ' already there' : '') : 'Every step is already on that day', { ms: 6000, undo: function () { S.tasks = S.tasks.filter(function (t) { return made.indexOf(t) < 0; }); save(); renderAll(); } });
  }
  var RE = null;
  function openRtEd(r) {
    RE = r ? { r: r, name: r.name, start: r.start, col: r.col, ic: r.ic, items: r.items.map(function (x) { return { title: x.title, ic: x.ic, col: x.col, mins: x.mins }; }) } : { r: null, name: '', start: S.set.wake || '07:00', col: S.routines.length % 8, ic: 'sun', items: [] };
    $('#re-t').textContent = r ? 'Edit routine' : 'New routine'; paintRtEd(); UI.sheet('sh-rt');
  }
  function paintRtEd() {
    var total = RE.items.reduce(function (a, x) { return a + x.mins; }, 0);
    $('#re-body').innerHTML = '<input enterkeyhint="done" class="ui-input" id="re-n" maxlength="30" placeholder="Like Morning routine" value="' + esc(RE.name) + '" style="height:50px;font:600 18px/24px var(--ui-font)" aria-label="Routine name">' +
      '<label class="ui-row" style="cursor:default;margin-top:12px;border-radius:14px;background:var(--surface)"><span class="ui-row-icon">' + icon('clock') + '</span><span class="ui-row-main"><span class="ui-row-title">Starts at</span><span class="ui-row-sub">' + (RE.items.length ? 'Ends at ' + clock(mins(RE.start) + total) + ', ' + dur(total) + ' in all' : 'Add its steps below') + '</span></span><input type="time" id="re-s" value="' + esc(RE.start) + '" style="border:0;background:var(--fill);border-radius:8px;padding:6px 8px;font:500 16px var(--ui-font);color:var(--ink)"></label>' +
      '<p class="ui-footnote" style="margin:18px 0 4px">Steps, in order</p><div id="re-items">' + RE.items.map(function (x, i) { return '<div class="pl-ri"><span class="c" style="background:' + col(x.col) + '">' + icon(x.ic || 'check') + '</span><input enterkeyhint="done" data-rn="' + i + '" maxlength="40" value="' + esc(x.title) + '" aria-label="Step ' + (i + 1) + '"><span class="st"><button type="button" data-rm="' + i + '" aria-label="5 minutes less">−</button><b>' + dur(x.mins) + '</b><button type="button" data-rp="' + i + '" aria-label="5 minutes more">+</button></span><button type="button" class="x" data-rx="' + i + '" aria-label="Remove step">' + icon('x') + '</button></div>'; }).join('') + '</div>' +
      '<div class="pl-quick" style="margin:8px 0 0"><input class="ui-input" id="re-add" maxlength="40" placeholder="Add a step, like Stretch" enterkeyhint="done" autocomplete="off"><button class="ui-btn" type="button" id="re-addb" style="flex:none">Add</button></div>' +
      (RE.r ? '<button class="ui-btn gray block" type="button" id="re-del" style="margin-top:22px;color:var(--bad)">Delete this routine</button><p class="ui-footnote" style="margin:8px 0 0">Steps already on your days stay there.</p>' : '');
    var keepName = function () { RE.name = $('#re-n').value; RE.start = $('#re-s').value || RE.start; };
    $('#re-s').onchange = function () { keepName(); paintRtEd(); };
    $$('#re-items [data-rn]').forEach(function (inp) { inp.oninput = function () { var x = RE.items[+inp.getAttribute('data-rn')]; x.title = inp.value; x.ic = guessIcon(inp.value) !== 'check' ? guessIcon(inp.value) : x.ic; }; });
    $$('#re-items [data-rm]').forEach(function (b) { b.onclick = function () { var x = RE.items[+b.getAttribute('data-rm')]; if (x.mins <= 5) { shake(b); return; } x.mins -= 5; keepName(); paintRtEd(); }; });
    $$('#re-items [data-rp]').forEach(function (b) { b.onclick = function () { var x = RE.items[+b.getAttribute('data-rp')]; if (x.mins >= 240) { shake(b); return; } x.mins += 5; keepName(); paintRtEd(); }; });
    $$('#re-items [data-rx]').forEach(function (b) { b.onclick = function () { keepName(); RE.items.splice(+b.getAttribute('data-rx'), 1); paintRtEd(); }; });
    var add = function () { var v = $('#re-add').value.trim(); if (!v) { UI.need('#re-add', 'Type the step first'); return; } keepName(); RE.items.push({ title: v.slice(0, 40), ic: guessIcon(v), col: (RE.col + RE.items.length) % 8, mins: 15 }); paintRtEd(); setTimeout(function () { var a = $('#re-add'); if (a) a.focus(); }, 30); };
    $('#re-addb').onclick = add; $('#re-add').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } };
    var d = $('#re-del'); if (d) d.onclick = function () { var r = RE.r, i = S.routines.indexOf(r); S.routines.splice(i, 1); save(); UI.close('sh-rt'); renderRoutines(); UI.toast(r.name + ' deleted', { undo: function () { S.routines.splice(i, 0, r); save(); renderRoutines(); } }); };
  }
  $('#re-save').onclick = function () {
    var name = $('#re-n').value.trim().slice(0, 30); if (!name) { UI.need('#re-n', 'Give the routine a name'); return; }
    RE.items = RE.items.filter(function (x) { return x.title.trim(); }); if (!RE.items.length) { UI.need('#re-add', 'Add at least one step'); return; }
    var start = $('#re-s').value || RE.start;
    var r = RE.r || { id: uid() }; r.name = name; r.start = start; r.col = RE.col; r.ic = RE.items[0].ic || 'sun'; r.items = RE.items.map(function (x) { return { title: x.title.trim().slice(0, 40), ic: x.ic || guessIcon(x.title), col: x.col, mins: x.mins }; });
    if (!RE.r) S.routines.push(r); save(); UI.close('sh-rt'); renderRoutines(); UI.toast(RE.r ? 'Saved' : name + ' made');
  };

  /* ---------- the week at a glance ---------- */
  var WV = false;
  function weekHtml() {
    var start = S.set.week === 7 ? addDays(V.day, -(parse(V.day).getDay())) : mondayOf(V.day), h = '';
    for (var i = 0; i < 7; i++) {
      var k = addDays(start, i), all = dayTasks(k), list = timed(all).concat(all.filter(function (t) { return t.allDay || !t.start; })), dn = all.filter(function (t) { return isDone(t, k); }).length;
      h += '<button type="button" class="pl-wc' + (k === today() ? ' today' : '') + (k === V.day ? ' on' : '') + '" data-wk="' + k + '" aria-label="' + esc(parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + plural(all.length, 'task')) + '"><small>' + esc(parse(k).toLocaleDateString('en-GB', { weekday: 'short' })) + '</small><b>' + parse(k).getDate() + '</b>' +
        list.slice(0, 6).map(function (t) { return '<span class="pl-wi' + (isDone(t, k) ? ' done' : '') + ((t.mins || 0) >= 90 ? ' long' : '') + '" style="background:' + col(t.col) + '">' + icon(t.ic || 'check') + '</span>'; }).join('') + (list.length > 6 ? '<span class="more">+' + (list.length - 6) + '</span>' : '') +
        (all.length ? '<span class="bar"><i style="width:' + Math.round(dn / all.length * 100) + '%"></i></span>' : '') + '</button>';
    }
    return '<div class="pl-wv">' + h + '</div><p class="pl-wnote">Tap a day to see it as a timeline.</p>';
  }
  function toggleDone(id, day) {
    var t = taskOf(id); if (!t) return;
    t.done = t.done || {}; if (t.done[day]) delete t.done[day]; else t.done[day] = 1;
    save(); renderTimeline();
    var all = dayTasks(day);
    if (t.done[day] && all.length > 1 && all.every(function (x) { return isDone(x, day); })) UI.toast(day === today() ? 'Everything done for today' : 'Everything done for that day');
  }

  /* ---------- a task: what, when, how long, how often, its steps ---------- */
  var TK = null;
  var DURS = [15, 30, 45, 60, 90, 120];
  function openTask(t, o) {
    o = o || {};
    TK = t ? { id: t.id, title: t.title, ic: t.ic || guessIcon(t.title), col: t.col || 0, date: t.date, inbox: !t.date, allDay: !!t.allDay, start: t.start || nextSlot(t.date || V.day), mins: t.mins || 30, rep: clone(t.rep || { kind: 'once', every: 1 }), notes: t.notes || '', subs: clone(t.subs || []), day: V.day, icons: false, picked: true }
      : { id: null, title: '', ic: 'check', col: (S.tasks.length * 3) % 8, date: o.inbox ? null : o.date || V.day, inbox: !!o.inbox, allDay: false, start: o.start || nextSlot(o.date || V.day), mins: o.mins || 30, rep: { kind: 'once', every: 1 }, notes: '', subs: [], day: V.day, icons: false, picked: false };
    if (!TK.date && !TK.inbox) TK.date = V.day;
    $('#tk-t').textContent = t ? 'Edit task' : 'New task'; $('#tk-save').textContent = t ? 'Save' : 'Add';
    renderTask(); UI.sheet('sh-task');
    if (!t) setTimeout(function () { var i = $('#tk-n'); if (i) i.focus(); }, 380);
  }
  // the first free slot after now (today) or after the last task, on the half hour
  function nextSlot(day) {
    var list = timed(dayTasks(day || V.day)), at = day === today() ? Math.ceil((nowMins() + 1) / 30) * 30 : mins(S.set.wake) + 60;
    list.forEach(function (t) { var s = mins(t.start), e = s + (t.mins || 15); if (at >= s && at < e) at = Math.ceil(e / 15) * 15; });
    return hm(Math.min(at, 23 * 60 + 30));
  }
  function overlapWith() {
    if (TK.inbox || TK.allDay || !TK.date) return null;
    var s = mins(TK.start), e = s + TK.mins;
    return timed(dayTasks(TK.date)).filter(function (t) { if (t.id === TK.id) return false; var a = mins(t.start), b = a + (t.mins || 15); return s < b && a < e; })[0] || null;
  }
  function renderTask() {
    var r = TK.rep, names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ov = overlapWith();
    $('#tk-body').innerHTML =
      '<div class="pl-tt"><button type="button" class="c" id="tk-ic" style="background:' + col(TK.col) + '" aria-label="Change icon">' + icon(TK.ic) + '</button><input id="tk-n" maxlength="60" placeholder="What do you want to do?" value="' + esc(TK.title) + '" autocomplete="off" enterkeyhint="done" aria-label="Task"></div>' +
      '<div class="pl-sb">' +
      (TK.icons ? '<div class="pl-cols" id="tk-cols">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<button type="button" data-c="' + i + '" class="' + (TK.col === i ? 'on' : '') + '" style="background:' + col(i) + '" aria-label="Colour ' + (i + 1) + '"></button>'; }).join('') + '</div>' +
        '<div class="pl-icons" id="tk-icons">' + ICONS.map(function (k) { return '<button type="button" data-i="' + k + '" class="' + (TK.ic === k ? 'on' : '') + '" aria-label="' + k + '">' + icon(k) + '</button>'; }).join('') + '</div>' : '') +
      '<span class="lb">When</span><div class="ui-chips" id="tk-when" style="margin-top:8px">' +
      [['t', 'Today'], ['m', 'Tomorrow'], ['d', 'Another day'], ['i', 'Inbox']].map(function (w) { var on = w[0] === 'i' ? TK.inbox : !TK.inbox && (w[0] === 't' ? TK.date === today() : w[0] === 'm' ? TK.date === addDays(today(), 1) : TK.date !== today() && TK.date !== addDays(today(), 1)); return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-w="' + w[0] + '">' + w[1] + '</button>'; }).join('') + '</div>' +
      (TK.inbox ? '<p style="margin:8px 0 0;font:400 13px/18px var(--ui-font);color:var(--ink2)">It waits in your inbox until you give it a day.</p>' :
        '<div class="pl-when" style="margin-top:10px"><input class="ui-input" id="tk-d" type="date" value="' + esc(TK.date) + '" aria-label="Day"><input class="ui-input" id="tk-s" type="time" value="' + esc(TK.start) + '"' + (TK.allDay ? ' disabled style="opacity:.4"' : '') + ' aria-label="Start time"></div>' +
        '<div class="ui-row" style="padding:0;min-height:48px;margin-top:6px;cursor:default"><span class="ui-row-main"><span class="ui-row-title">All day</span></span><button class="ui-switch" type="button" role="switch" id="tk-all" aria-checked="' + TK.allDay + '" aria-label="All day"></button></div>' +
        (TK.allDay ? '' : '<span class="lb">How long</span><div class="ui-chips" id="tk-dur" style="margin-top:8px">' + DURS.map(function (m) { return '<button type="button" class="ui-chip' + (TK.mins === m ? ' on' : '') + '" data-m="' + m + '">' + dur(m) + '</button>'; }).join('') + '</div>' +
          '<div class="ui-row" style="padding:0;min-height:48px;margin-top:4px;cursor:default"><span class="ui-row-main"><span class="ui-row-title num">' + dur(TK.mins) + '</span><span class="ui-row-sub">' + clock(mins(TK.start)) + '–' + clock(mins(TK.start) + TK.mins) + '</span></span><span class="ui-stepper"><button type="button" id="tk-mminus" aria-label="5 minutes less">' + icon('minus', 'sm') + '</button><button type="button" id="tk-mplus" aria-label="5 minutes more">' + icon('add', 'sm') + '</button></span></div>' +
          (ov ? '<p class="pl-ov">Overlaps with ' + esc(ov.title) + ' (' + clock(mins(ov.start)) + '–' + clock(mins(ov.start) + (ov.mins || 15)) + ')</p>' : '')) +
        '<span class="lb">How often</span><div class="ui-seg" id="tk-rep" style="margin-top:8px">' + [['once', 'Once'], ['daily', 'Daily'], ['weekly', 'Weekly'], ['monthly', 'Monthly']].map(function (k) { return '<button type="button" data-v="' + k[0] + '"' + ((r.kind || 'once') === k[0] ? ' class="on"' : '') + '>' + k[1] + '</button>'; }).join('') + '</div>' +
        (r.kind && r.kind !== 'once' ? '<div class="ui-row" style="padding:0;min-height:48px;margin-top:6px;cursor:default"><span class="ui-row-main"><span class="ui-row-title">' + esc(r.kind === 'daily' ? (r.every > 1 ? 'Every ' + r.every + ' days' : 'Every day') : r.kind === 'weekly' ? (r.every > 1 ? 'Every ' + r.every + ' weeks' : 'Every week') : (r.every > 1 ? 'Every ' + r.every + ' months' : 'Every month')) + '</span></span><span class="ui-stepper"><button type="button" id="tk-eminus" aria-label="Less often">' + icon('minus', 'sm') + '</button><button type="button" id="tk-eplus" aria-label="More apart">' + icon('add', 'sm') + '</button></span></div>' : '') +
        (r.kind === 'weekly' ? '<div class="ui-chips" id="tk-days" style="margin-top:6px">' + names.map(function (n, i) { var on = (r.days || []).indexOf(i + 1) >= 0; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-day="' + (i + 1) + '" style="min-width:48px;justify-content:center">' + n + '</button>'; }).join('') + '</div>' : '')) +
      '<span class="lb">Steps</span><div class="pl-subs" id="tk-subs" style="margin-top:4px">' + TK.subs.map(function (x, i) { var on = !!(x.done && x.done[TK.day]); return '<div class="pl-sub"><button type="button" class="k' + (on ? ' on' : '') + '" data-sk="' + i + '" aria-label="Done">' + (on ? icon('check') : '') + '</button><span class="' + (on ? 'on' : '') + '">' + esc(x.t) + '</span><button type="button" class="x" data-sx="' + i + '" aria-label="Remove step">' + icon('x', 'sm') + '</button></div>'; }).join('') +
      '<div class="pl-sub"><span style="color:var(--accent);display:grid;place-items:center;width:24px;flex:none">' + icon('add', 'sm') + '</span><input id="tk-sub" maxlength="60" placeholder="Add a step" enterkeyhint="done" style="flex:1;min-width:0;border:0;outline:0;background:none;padding:0;text-align:left;font:400 16px/21px var(--ui-font);color:var(--ink)" aria-label="Add a step"></div></div>' +
      '<span class="lb">Notes</span><textarea class="ui-input" id="tk-notes" maxlength="400" rows="3" style="margin-top:6px;resize:none" placeholder="Anything to remember">' + esc(TK.notes) + '</textarea>' +
      (TK.id ? '<button class="ui-btn plain block" type="button" id="tk-del" style="margin-top:14px;color:var(--bad)">Delete task</button>' : '') +
      '<button class="ui-btn block" type="button" id="tk-go" style="margin-top:12px;height:50px">' + (TK.id ? 'Save' : 'Add task') + '</button><div style="height:24px"></div></div>';
    var keep = function () { var n = $('#tk-n'); if (n) TK.title = n.value; var nt = $('#tk-notes'); if (nt) TK.notes = nt.value; var d = $('#tk-d'); if (d && d.value) TK.date = d.value; var s = $('#tk-s'); if (s && s.value) TK.start = s.value; };
    $('#tk-n').addEventListener('input', function () { TK.title = $('#tk-n').value; if (!TK.picked) { var g = guessIcon(TK.title); if (g !== TK.ic) { TK.ic = g; $('#tk-ic').innerHTML = icon(g); } } });
    $('#tk-n').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#tk-n').blur(); });
    $('#tk-ic').onclick = function () { keep(); TK.icons = !TK.icons; renderTask(); };
    $$('#tk-cols [data-c]').forEach(function (b) { b.onclick = function () { keep(); TK.col = +b.getAttribute('data-c'); TK.picked = true; renderTask(); }; });
    $$('#tk-icons [data-i]').forEach(function (b) { b.onclick = function () { keep(); TK.ic = b.getAttribute('data-i'); TK.picked = true; renderTask(); }; });
    $$('#tk-when [data-w]').forEach(function (b) { b.onclick = function () { keep(); var w = b.getAttribute('data-w'); TK.inbox = w === 'i'; if (w === 't') TK.date = today(); else if (w === 'm') TK.date = addDays(today(), 1); else if (w === 'd') TK.date = TK.date && TK.date !== today() && TK.date !== addDays(today(), 1) ? TK.date : addDays(today(), 2); else TK.date = TK.date || V.day; renderTask(); if (w === 'd') setTimeout(function () { var d = $('#tk-d'); if (d) { d.focus(); try { d.showPicker(); } catch (x) { /* fine */ } } }, 80); }; });
    var d = $('#tk-d'); if (d) d.addEventListener('change', function () { keep(); renderTask(); });
    var s = $('#tk-s'); if (s) s.addEventListener('change', function () { keep(); renderTask(); });
    var all = $('#tk-all'); if (all) all.onclick = function () { keep(); TK.allDay = !TK.allDay; renderTask(); };
    $$('#tk-dur [data-m]').forEach(function (b) { b.onclick = function () { keep(); TK.mins = +b.getAttribute('data-m'); renderTask(); }; });
    var mm = $('#tk-mminus'), mp = $('#tk-mplus'); if (mm) mm.onclick = function () { keep(); TK.mins = Math.max(5, TK.mins - 5); renderTask(); }; if (mp) mp.onclick = function () { keep(); TK.mins = Math.min(12 * 60, TK.mins + 5); renderTask(); };
    $$('#tk-rep [data-v]').forEach(function (b) { b.onclick = function () { keep(); TK.rep.kind = b.getAttribute('data-v'); TK.rep.every = TK.rep.every || 1; if (TK.rep.kind === 'weekly' && !(TK.rep.days && TK.rep.days.length)) TK.rep.days = [isoDay(TK.date || V.day)]; renderTask(); }; });
    var em = $('#tk-eminus'), ep = $('#tk-eplus'); if (em) em.onclick = function () { keep(); TK.rep.every = Math.max(1, (TK.rep.every || 1) - 1); renderTask(); }; if (ep) ep.onclick = function () { keep(); TK.rep.every = Math.min(12, (TK.rep.every || 1) + 1); renderTask(); };
    $$('#tk-days [data-day]').forEach(function (b) { b.onclick = function () { keep(); var n = +b.getAttribute('data-day'), ds = TK.rep.days || []; var i = ds.indexOf(n); if (i >= 0) { if (ds.length > 1) ds.splice(i, 1); } else ds.push(n); TK.rep.days = ds.sort(); renderTask(); }; });
    $$('#tk-subs [data-sk]').forEach(function (b) { b.onclick = function () { keep(); var x = TK.subs[+b.getAttribute('data-sk')]; x.done = x.done || {}; if (x.done[TK.day]) delete x.done[TK.day]; else x.done[TK.day] = 1; renderTask(); }; });
    $$('#tk-subs [data-sx]').forEach(function (b) { b.onclick = function () { keep(); TK.subs.splice(+b.getAttribute('data-sx'), 1); renderTask(); }; });
    var sub = $('#tk-sub'); sub.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var v = sub.value.trim(); if (!v) return; keep(); TK.subs.push({ t: v.slice(0, 60), done: {} }); renderTask(); setTimeout(function () { var x = $('#tk-sub'); if (x) x.focus(); }, 30); } });
    $('#tk-go').onclick = saveTask;
    var del = $('#tk-del'); if (del) del.onclick = function () { var t = taskOf(TK.id), day = TK.day; if (!t) return; if (t.rep && t.rep.kind && t.rep.kind !== 'once') menu('Delete ' + t.title, [{ i: 'calendar', t: 'Just on ' + parse(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), on: function () { skipDay(t.id, day); } }, { i: 'delete', t: 'Every time', danger: true, on: function () { delTask(t.id); } }]); else { UI.close('sh-task'); setTimeout(function () { delTask(t.id); }, 200); } };
    TK.keep = keep;
  }
  function saveTask() {
    TK.keep();
    var title = (TK.title || '').trim().slice(0, 60);
    if (!title) { shake($('.pl-tt')); UI.need('#tk-n'); return; }
    var t = TK.id ? taskOf(TK.id) : null, isNew = !t;
    if (!t) { t = { id: uid(), done: {} }; S.tasks.push(t); }
    t.title = title; t.ic = TK.ic === 'check' && !TK.picked ? guessIcon(title) : TK.ic; t.col = TK.col;
    t.date = TK.inbox ? null : (/^\\d{4}-\\d{2}-\\d{2}$/.test(TK.date) ? TK.date : V.day); t.allDay = !TK.inbox && TK.allDay; t.start = TK.inbox || TK.allDay ? null : TK.start; t.mins = TK.mins;
    t.rep = TK.inbox ? { kind: 'once', every: 1 } : TK.rep; t.notes = (TK.notes || '').trim().slice(0, 400); t.subs = TK.subs; t.done = t.done || {};
    save(); UI.close('sh-task');
    if (t.date && t.date !== V.day && isNew && UI.top() === 'tl') V.day = t.date;
    renderAll();
    UI.toast(t.date ? (isNew ? 'Added' : 'Saved') + (t.start ? ' for ' + clock(mins(t.start)) : '') + (t.date !== today() ? ' on ' + parse(t.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '') : 'In your inbox');
  }
  function delTask(id) {
    var i = -1; S.tasks.forEach(function (t, k) { if (t.id === id) i = k; }); if (i < 0) return;
    var gone = S.tasks.splice(i, 1)[0]; UI.close('sh-task'); save(); renderAll();
    UI.toast(gone.title + ' deleted', { undo: function () { S.tasks.splice(i, 0, gone); save(); renderAll(); } });
  }
  function skipDay(id, day) {
    var t = taskOf(id); if (!t) return; t.skip = t.skip || {}; t.skip[day] = 1; UI.close('sh-task'); save(); renderAll();
    UI.toast('Removed from this day', { undo: function () { delete t.skip[day]; save(); renderAll(); } });
  }

  /* ---------- the inbox: things to do some time ---------- */
  var SUGG = [['Do the laundry', 'shirt', 2, 45], ['Food shop', 'cart', 4, 60], ['Call someone', 'chat', 6, 15], ['Tidy up', 'home', 1, 30], ['Pay a bill', 'wallet', 5, 15], ['Go for a walk', 'person', 3, 30]];
  function renderInbox() {
    var list = S.tasks.filter(function (t) { return !t.date; });
    $('#ib-body').innerHTML = list.length ? '<div class="pl-list">' + list.map(function (t) {
      return '<div class="ui-swipe pl-sw" data-ib="' + t.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row pl-it" role="button" tabindex="0"><span class="c" style="background:' + col(t.col) + '">' + icon(t.ic || 'check') + '</span><span style="min-width:0"><b>' + esc(t.title) + '</b><small>' + esc(dur(t.mins || 30) + ((t.subs || []).length ? ', ' + plural(t.subs.length, 'step') : '')) + '</small></span><span class="go">Plan it</span></div></div>';
    }).join('') + '</div>' : '<div class="pl-empty"><p>Your inbox is empty. Put anything here that needs doing but has no day yet.</p></div>';
    // A short inbox never leaves half the screen empty (15 December): everyday things, one tap each.
    if (list.length < 4) $('#ib-body').innerHTML += '<div class="pl-sugg"><h2 class="ui-title3">Things people often need to do</h2><div class="pl-sgrid">' + SUGG.map(function (x, i) { return '<button class="pl-stile" type="button" data-sg="' + i + '"><span class="c" style="background:' + col(x[2]) + '">' + icon(x[1]) + '</span><span class="l">' + x[0] + '</span></button>'; }).join('') + '</div></div>';
    $$('#ib-body [data-sg]').forEach(function (b) { b.onclick = function () { var x = SUGG[+b.getAttribute('data-sg')]; S.tasks.push({ id: uid(), title: x[0], ic: x[1], col: x[2], date: null, start: null, mins: x[3], rep: { kind: 'once', every: 1 }, done: {}, subs: [], notes: '' }); save(); renderInbox(); UI.toast('In your inbox'); }; });
    $$('#ib-body [data-ib]').forEach(function (w) {
      var id = w.getAttribute('data-ib');
      UI.swipeRow(w, function () { delTask(id); });
      w.querySelector('.pl-it').onclick = function () { var t = taskOf(id); if (!t) return; openTask(t); TK.inbox = false; TK.date = V.day; TK.start = nextSlot(V.day); renderTask(); };
    });
  }
  var quickAdd = function () { var i = $('#ib-q'), v = (i.value || '').trim(); if (!v) { UI.need(i); return; } S.tasks.push({ id: uid(), title: v.slice(0, 60), ic: guessIcon(v), col: (S.tasks.length * 3) % 8, date: null, start: null, mins: 30, rep: { kind: 'once', every: 1 }, done: {}, subs: [], notes: '' }); i.value = ''; save(); renderInbox(); UI.toast('In your inbox'); };
  $('#ib-add').onclick = quickAdd;
  $('#ib-q').addEventListener('keydown', function (e) { if (e.key === 'Enter') quickAdd(); });

  /* ---------- planning with AI: a sentence in, tasks out, checked before they go in ---------- */
  var canAI = function () { return !!(host && typeof host.ai === 'function'); };
  var AI = { day: 'today', busy: false, got: [], no: '' };
  function renderAI() {
    $('#ai-day').innerHTML = [['today', 'For today'], ['tomorrow', 'For tomorrow']].map(function (d) { return '<button type="button" class="ui-chip' + (AI.day === d[0] ? ' on' : '') + '" data-ad="' + d[0] + '">' + d[1] + '</button>'; }).join('');
    $$('#ai-day [data-ad]').forEach(function (b) { b.onclick = function () { AI.day = b.getAttribute('data-ad'); renderAI(); }; });
    var go = $('#ai-go'); go.disabled = AI.busy; go.textContent = AI.busy ? 'Making your plan…' : 'Make my plan';
    var day = AI.day === 'today' ? today() : addDays(today(), 1);
    $('#ai-prev').innerHTML = AI.no ? '<p style="margin:14px 0 0;font:500 16px/22px var(--ui-font)">' + esc(AI.no) + '</p>' : AI.got.length ? '<p style="margin:0 0 8px;font:400 13px/18px var(--ui-font);color:var(--ink2)">Written by AI, so it can be wrong. Tap any to leave it out.</p><div class="pl-list" style="margin:0">' + AI.got.map(function (t, i) {
      return '<button type="button" class="pl-it" data-ag="' + i + '" style="opacity:' + (t.off ? '.4' : '1') + '"><span class="c" style="background:' + col(t.col) + '">' + icon(t.ic) + '</span><span style="min-width:0"><b>' + esc(t.title) + '</b><small>' + (t.start ? clock(mins(t.start)) + '–' + clock(mins(t.start) + t.mins) + ' (' + dur(t.mins) + ')' : dur(t.mins)) + '</small></span><span class="go">' + (t.off ? 'Left out' : icon('check')) + '</span></button>';
    }).join('') + '</div><button class="ui-btn block" type="button" id="ai-add" style="height:50px;margin-top:14px">Add ' + plural(AI.got.filter(function (t) { return !t.off; }).length, 'task') + ' to ' + (day === today() ? 'today' : 'tomorrow') + '</button>' : '';
    $$('#ai-prev [data-ag]').forEach(function (b) { b.onclick = function () { var t = AI.got[+b.getAttribute('data-ag')]; t.off = !t.off; renderAI(); }; });
    var add = $('#ai-add'); if (add) add.onclick = function () {
      var picked = AI.got.filter(function (t) { return !t.off; }); if (!picked.length) return;
      picked.forEach(function (t) { S.tasks.push({ id: uid(), title: t.title, ic: t.ic, col: t.col, date: day, start: t.start, mins: t.mins, allDay: !t.start, rep: { kind: 'once', every: 1 }, done: {}, subs: [], notes: '' }); });
      S.set.routine = true; AI.got = []; $('#ai-q').value = ''; save(); V.day = day; renderAI(); UI.show('tl'); renderTimeline(); UI.toast(plural(picked.length, 'task') + ' added');
    };
  }
  $('#ai-go').onclick = async function () {
    var q = ($('#ai-q').value || '').trim(); if (!q) { UI.need('#ai-q'); return; }
    if (!canAI() || AI.busy) return;
    var day = AI.day === 'today' ? today() : addDays(today(), 1), taken = timed(dayTasks(day)).map(function (t) { return hm(mins(t.start)) + '-' + hm(Math.min(1439, mins(t.start) + (t.mins || 15))); });
    var from = day === today() ? hm(Math.max(mins(S.set.wake), Math.ceil((nowMins() + 5) / 15) * 15)) : S.set.wake;
    AI.busy = true; AI.got = []; AI.no = ''; renderAI();
    // One of the phone's own jobs (22 December 2026): what they wrote and when they are busy, never what they are busy with.
    var r = null; try { r = await host.ai(q, { job: 'plan', from: from, until: S.set.sleep, taken: taken }); } catch (e) { r = null; }
    AI.busy = false; AI.no = r && r.no ? String(r.no) : '';
    var list = r && Array.isArray(r.tasks) ? r.tasks : Array.isArray(r) ? r : [];
    AI.got = list.slice(0, 12).map(function (t, i) {
      var title = String(t && t.title || '').trim().slice(0, 60); if (!title) return null;
      var st = /^\\d{1,2}:\\d{2}$/.test(String(t.start || '')) ? hm(mins(t.start)) : null, m = Math.max(5, Math.min(720, Math.round(+t.mins || 30)));
      var ic = ICONS.indexOf(t.icon) >= 0 ? t.icon : guessIcon(title);
      return { title: title, start: st, mins: m, ic: ic, col: (S.tasks.length + i * 3) % 8 };
    }).filter(Boolean);
    renderAI();
    if (!AI.got.length && !AI.no) UI.toast(r == null && await saidNo() ? 'Nothing was planned. Tap to try again.' : r == null ? 'Nothing was planned. Try again in a moment' : 'Nothing came back. Try saying it another way');
  };

  /* ---------- a month to jump to any day ---------- */
  var MV = { m: null };
  function openMonth() { MV.m = parse(V.day.slice(0, 7) + '-01'); renderMonth(); UI.sheet('sh-month'); }
  function renderMonth() {
    UI.calendar($('#mo-cal'), { month: MV.m, future: true, tapFuture: true, sel: V.day, mark: function (k) { return dayTasks(k).length ? 'has' : ''; }, onTap: function (k) { V.day = k; UI.close('sh-month'); renderTimeline(); } });
  }
  $('#mo-today').onclick = function () { V.day = today(); UI.close('sh-month'); renderTimeline(); };

  /* ---------- Settings ---------- */
  function renderSet() {
    var rows = function (h) { return '<div class="ui-list">' + h + '</div>'; };
    $('#set-body').innerHTML = '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your day</h3></div>' + rows(
      '<label class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('sun') + '</span><span class="ui-row-main"><span class="ui-row-title">I get up at</span></span><input type="time" id="s-w" value="' + esc(S.set.wake) + '" style="border:0;background:var(--fill);border-radius:8px;padding:6px 8px;font:500 16px var(--ui-font);color:var(--ink)"></label>' +
      '<label class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('moon') + '</span><span class="ui-row-main"><span class="ui-row-title">I go to bed at</span></span><input type="time" id="s-s" value="' + esc(S.set.sleep) + '" style="border:0;background:var(--fill);border-radius:8px;padding:6px 8px;font:500 16px var(--ui-font);color:var(--ink)"></label>') +
      '<p class="ui-section-foot ui-footnote">Used ' + (canAI() ? 'when you plan with AI, and ' : '') + 'to find a free slot for new tasks.</p></div>' +
      '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Timeline</h3></div>' + rows(
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('calendar') + '</span><span class="ui-row-main"><span class="ui-row-title">Week starts on</span></span><span class="ui-seg" id="s-wk" style="width:150px"><button type="button" data-v="1"' + (S.set.week !== 7 ? ' class="on"' : '') + '>Monday</button><button type="button" data-v="7"' + (S.set.week === 7 ? ' class="on"' : '') + '>Sunday</button></span></div>' +
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('clock') + '</span><span class="ui-row-main"><span class="ui-row-title">Show free time</span><span class="ui-row-sub">Between tasks on the timeline</span></span><button class="ui-switch" type="button" role="switch" id="s-free" aria-checked="' + !!S.set.free + '" aria-label="Show free time"></button></div>') + '</div>' +
      '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your tasks</h3></div>' + rows(
      '<button type="button" class="ui-row" id="s-copy"><span class="ui-row-icon">' + icon('copy') + '</span><span class="ui-row-main"><span class="ui-row-title">Copy your tasks</span><span class="ui-row-sub">As text, to paste anywhere</span></span>' + icon('forward', 'ui-chev') + '</button>' +
      '<button type="button" class="ui-row" id="s-wipe"><span class="ui-row-icon" style="color:var(--bad)">' + icon('delete') + '</span><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>') +
      '<p class="ui-section-foot ui-footnote">What you save stays on this phone' + (canAI() && UI.on('ai') ? ', unless you ask Claude about it here' : '') + '.</p></div>';
    $('#s-w').onchange = function () { if (this.value) { S.set.wake = this.value; save(); } };
    $('#s-s').onchange = function () { if (this.value) { S.set.sleep = this.value; save(); } };
    $$('#s-wk button').forEach(function (b) { b.onclick = function () { S.set.week = +b.getAttribute('data-v'); save(); renderSet(); renderHead(); }; });
    $('#s-free').onclick = function () { S.set.free = !S.set.free; UI.sw(this, S.set.free); save(); };
    $('#s-copy').onclick = function () {
      var lines = [], days = {}; S.tasks.forEach(function (t) { var k = t.date || 'Inbox'; (days[k] = days[k] || []).push(t); });
      Object.keys(days).sort().forEach(function (k) { lines.push(k === 'Inbox' ? 'Inbox' : parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })); days[k].sort(function (a, b) { return mins(a.start) - mins(b.start); }).forEach(function (t) { lines.push('  ' + (t.start ? clock(mins(t.start)) + ' ' : '') + t.title + (t.rep && t.rep.kind !== 'once' ? ' (' + repTxt(t.rep).toLowerCase() + ')' : '')); }); lines.push(''); });
      $('#tx-text').value = lines.join('\\n'); UI.sheet('sh-text');
    };
    $('#s-wipe').onclick = function () {
      menu('Delete every task?', [{ i: 'delete', t: 'Delete everything', danger: true, sub: 'You can undo it straight after', on: function () {
        var keep = clone(S); S.tasks = []; S.set.routine = false; save(); renderAll();
        UI.toast('Deleted', { undo: function () { S = keep; save(); renderAll(); }, ms: 6000 });
      } }]);
    };
  }
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { if (!ok) UI.toast('Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };

  /* ---------- things brought in while the app was being made ---------- */
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0;
    lists.forEach(function (l) {
      ((l && l.rows) || []).slice(0, 500).forEach(function (r) {
        if (!r || typeof r !== 'object') return;
        var keys = Object.keys(r), pick = function (re) { var k = keys.filter(function (x) { return re.test(x); })[0]; return k == null ? null : r[k]; };
        var title = String(pick(/title|task|name|what|item/i) || '').trim().slice(0, 60); if (!title) return;
        var dv = String(pick(/date|day|when|due/i) || ''), d = /^\\d{4}-\\d{2}-\\d{2}/.test(dv) ? dv.slice(0, 10) : null;
        var tv = String(pick(/time|start|at/i) || (dv.length > 10 ? dv.slice(11, 16) : '')), st = /^\\d{1,2}:\\d{2}/.test(tv) ? hm(mins(tv.slice(0, 5))) : null;
        var m = Math.round(+pick(/min|length|duration|long/i)) || 30;
        S.tasks.push({ id: uid(), title: title, ic: guessIcon(title), col: (S.tasks.length * 3) % 8, date: d, start: d ? st : null, allDay: !!d && !st, mins: Math.max(5, Math.min(720, m)), rep: { kind: 'once', every: 1 }, done: {}, subs: [], notes: '' });
        n++;
      });
    });
    if (n) { S.set.routine = true; setTimeout(function () { UI.toast(plural(n, 'task') + ' brought in'); }, 600); }
  }

  /* ---------- an example day, only for a preview ---------- */
  function demo() {
    var t0 = today(), mk = function (title, ic, c, start, m, rep, extra) { var t = { id: uid(), title: title, ic: ic, col: c, date: t0, start: start, mins: m, rep: rep || { kind: 'once', every: 1 }, done: {}, subs: [], notes: '' }; Object.assign(t, extra || {}); S.tasks.push(t); return t; };
    var daily = { kind: 'daily', every: 1 }, wk = { kind: 'weekly', every: 1, days: [1, 3, 5] };
    S.set.routine = true; S.set.wake = '07:00'; S.set.sleep = '22:30';
    [RT_READY[0], RT_READY[3]].forEach(function (r) { var x = fromReady(r); x.id = uid(); S.routines.push(x); });
    mk('Wake up', 'sun', 5, '07:00', 15, daily, { date: addDays(t0, -20) });
    mk('Yoga', 'person', 1, '07:15', 30, wk, { date: addDays(t0, -20) });
    mk('Shower', 'drop', 2, '07:45', 15, daily, { date: addDays(t0, -20) });
    mk('Cycle to work', 'walk', 3, '08:15', 30, { kind: 'weekly', every: 1, days: [1, 2, 3, 4, 5] }, { date: addDays(t0, -20) });
    mk('Deep work', 'briefcase', 1, '09:00', 120, null, { subs: [{ t: 'Draft the plan', done: {} }, { t: 'Send it to Ana', done: {} }] });
    mk('Lunch with Priya', 'fork', 0, '12:30', 60);
    mk('Team call', 'phone', 7, '14:00', 30);
    mk('Gym', 'dumbbell', 4, '17:30', 60, { kind: 'weekly', every: 1, days: [1, 3, 5] }, { date: addDays(t0, -20) });
    mk('Cook dinner', 'fork', 0, '19:00', 45);
    mk('Read', 'book', 6, '21:30', 30, daily, { date: addDays(t0, -20) });
    mk('Go to bed', 'moon', 2, '22:30', 15, daily, { date: addDays(t0, -20) });
    mk('Drink water', 'drop', 6, null, 15, daily, { allDay: true, date: addDays(t0, -20) });
    mk('Mum’s birthday card', 'gift', 0, null, 15, null, { allDay: true });
    mk('Food shop', 'cart', 3, '18:00', 45, null, { date: addDays(t0, 1) });
    mk('Dentist', 'pill', 7, '10:30', 30, null, { date: addDays(t0, 2) });
    [['Book the dentist', 'pill'], ['Renew passport', 'luggage'], ['Fix the bike light', 'walk']].forEach(function (x, i) { S.tasks.push({ id: uid(), title: x[0], ic: x[1], col: (i * 3 + 1) % 8, date: null, start: null, mins: 30, rep: { kind: 'once', every: 1 }, done: {}, subs: [], notes: '' }); });
    // what is already behind them today is ticked
    var nm = nowMins(); S.tasks.forEach(function (t) { if (occurs(t, t0) && t.start && mins(t.start) + (t.mins || 15) <= nm) t.done[t0] = 1; });
    for (var i = 1; i <= 6; i++) { var d = addDays(t0, -i); S.tasks.forEach(function (t) { if (occurs(t, d) && Math.sin(i * 7 + t.title.length) > -0.6) t.done[d] = 1; }); }
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.tasks.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  function renderAll() {
    renderTimeline();
    var t = UI.top(); if (t === 'ib') renderInbox(); else if (t === 'set') renderSet(); else if (t === 'ai') renderAI();
  }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openTask(null, UI.top() === 'ib' ? { inbox: true } : { date: V.day }); }; });
  $$('[data-aitab]').forEach(function (b) { b.hidden = !canAI(); });
  $('#tk-save').onclick = saveTask;
  $('#d-mon').onclick = openMonth;
  $('#go-today').innerHTML = icon('calendar'); $('#go-today').onclick = function () { V.day = today(); renderTimeline(); };
  $('#go-today').innerHTML = '<b style="font:800 13px/1 var(--ui-font)">' + new Date().getDate() + '</b>';
  $('#v-rt').innerHTML = icon('sun'); $('#v-rt').onclick = openRoutines;
  $('#v-wk').onclick = function () { WV = !WV; renderTimeline(); };
  $('#rt-new').innerHTML = icon('add'); $('#rt-new').onclick = function () { openRtEd(null); };
  $$('#rt [data-back]').forEach(function (b) { b.innerHTML = icon('back'); b.setAttribute('aria-label', 'Back'); b.onclick = function () { UI.pop(); renderAll(); }; });
  // swipe the week strip for the week before or after
  (function () { var w = $('#week'), x0 = null; w.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); w.addEventListener('pointerup', function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) { V.day = addDays(V.day, dx < 0 ? 7 : -7); renderTimeline(); } }); })();
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'ib') renderInbox(); else if (to === 'set') renderSet(); else if (to === 'ai') renderAI(); else renderTimeline();
      UI.show(to);
    };
  });
  var lastDay = today();
  setInterval(function () { if (UI.top() === 'tl' && V.day === today() && !document.hidden) renderTimeline(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { if (V.day === lastDay) V.day = today(); lastDay = today(); } renderAll(); });
  renderTimeline(); UI.show('tl');
})();
<\/script>
<!--IDEAS: Show how many hours are planned against free | Carry anything not done over to tomorrow | Add a colour key so each colour means one thing-->
</body>
</html>
`;export{e as default};