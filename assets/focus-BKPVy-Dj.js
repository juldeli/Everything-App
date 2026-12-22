var e=`<!doctype html>
<!-- NAME: Focus
IDEA: Put your phone down and grow a plant while you focus; leave early and it wilts. Tasks, calm sounds, and a garden of the time you've put in.
SHORT: Grow a garden as you focus
PALETTE: #eef6ee, #2f8f5b, #ffffff, #13201a, #f2a93b
MODEL: Forest, Flora, Study Bunny, Focus Keeper -->
<html lang="en" data-seed="#2f8f5b" data-mood="light" data-corners="round" data-density="airy" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#eef6ee">
<title>Focus</title>
<script type="application/json" id="ui-features">
[
{
"id": "pomo",
"label": "Pomodoro",
"say": "Focus and breaks in rounds, with a minute of breathing to rest",
"icon": "repeat",
"hide": "#mode [data-v=pomo], #pomo, #brk-br, #d-breathe"
},
{
"id": "tags",
"label": "Tags",
"say": "Say what each session was for, in its own colour",
"icon": "tag",
"hide": "#t-tags-sec, #g-tags-sec, #st-tags-sec, #tag-dot, #e-tags-w, #k-tags-w"
},
{
"id": "deep",
"label": "Deep focus",
"say": "Your plant wilts if you leave the app",
"icon": "leaf",
"hide": "#deep-wrap"
},
{
"id": "garden",
"label": "Your garden",
"say": "Every plant you grew, with charts and plants to unlock",
"icon": "chart",
"hide": "[aria-label='Your garden']"
},
{
"id": "tasks",
"label": "Tasks",
"say": "Pick what you're working on and count its sessions",
"icon": "list",
"hide": "#t-tasks-sec, #d-task, #e-task-w"
},
{
"id": "sounds",
"label": "Sounds while you focus",
"say": "Rain, a café, a fire or a forest to block out noise",
"icon": "speaker",
"hide": "#snd-btn, #st-snd"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(19, 32, 26, .04), 0 10px 26px rgba(19, 32, 26, .07); }
.fo-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.fo-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.fo-top .ui-largetitle { margin: 0; }
.fo-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-rb { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.fo-rb:active { transform: scale(.9); transition-duration: 60ms; }
.fo-rb svg.ui-i { width: 22px; height: 22px; }

/* the timer: the plant large in its ring, the time under it */
.fo-stage { display: flex; flex-direction: column; align-items: center; padding: 6px var(--side) 0; }
.fo-tag { display: inline-flex; align-items: center; gap: 8px; height: 36px; padding: 0 14px 0 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); font: 600 15px/1 var(--ui-font); color: var(--ink); margin-top: 12px; }
.fo-tag i { width: 10px; height: 10px; border-radius: 50%; }
.fo-tag svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.fo-dial { position: relative; width: min(270px, 70vw, 33vh); aspect-ratio: 1; margin-top: 12px; }
:root[data-dark] .fo-dial .pl, :root[data-dark] .fo-done .art { background: radial-gradient(circle at 50% 35%, #2c3f33 0%, #18241d 72%); }
@media (max-height: 700px) { .fo-pz { width: 52px; height: 52px; } .fo-dial { width: min(220px, 60vw, 28vh); } .fo-top p { display: none; } .fo-time { font-size: 52px; margin-top: 10px; } .fo-sub { font-size: 15px; margin-top: 4px; } .fo-lens { margin-top: 10px; } .fo-go { margin-top: 12px; } .fo-go .ui-btn { height: 52px; } .fo-modes { padding-top: 10px; } .fo-tag { margin-top: 8px; } }
.fo-dial > svg.ring { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.fo-dial > svg.ring circle { fill: none; stroke-width: 7; }
.fo-dial > svg.ring .t { stroke: color-mix(in srgb, var(--accent) 14%, transparent); }
.fo-dial > svg.ring .b { stroke: var(--accent); stroke-linecap: round; transition: stroke-dashoffset 900ms linear; }
.fo-dial .pl { position: absolute; inset: 9%; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 35%, #fff 0%, #e3f1e4 70%); }
.fo-dial .pl svg { width: 100%; height: 100%; display: block; }
.fo-time { margin-top: 14px; font: 800 60px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.fo-sub { margin-top: 6px; font: 500 16px/22px var(--ui-font); color: var(--ink2); text-align: center; min-height: 22px; }
.fo-lens { display: flex; gap: 6px; justify-content: center; width: min(320px, 100%); margin: 14px auto 0; }
.fo-lens button { height: 36px; min-width: 44px; padding: 0 10px; flex: 1 1 auto; border-radius: 18px; background: var(--fill); font: 600 15px/1 var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; }
.fo-lens button.on { background: var(--ink); color: var(--bg); }
.fo-go { margin: 16px auto 0; width: min(320px, 100%); display: flex; gap: 10px; align-items: center; }
.fo-go .ui-btn { height: 56px; font-size: 18px; flex: 1; width: auto; min-width: 0; }
.fo-pz { width: 56px; height: 56px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.fo-pz:active { transform: scale(.92); transition-duration: 60ms; }
.fo-pz svg.ui-i { width: 24px; height: 24px; }
.fo-brk { margin-top: 6px; }
.fo-rb.on { background: var(--accent); color: var(--accent-ink); }
.fo-tag { max-width: calc(100% - 20px); }
.fo-tag #tag-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.fo-modes { padding: 14px var(--side) 0; }
.fo-deep { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 14px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-pomo { display: flex; gap: 8px; justify-content: center; margin-top: 12px; }
.fo-pomo i { width: 10px; height: 10px; border-radius: 50%; background: var(--fill2); }
.fo-pomo i.on { background: var(--accent); }
.fo-pomo i.now { box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 30%, transparent); background: var(--accent); }
:root:not([data-dark]) .fo-wilt .pl { background: radial-gradient(circle at 50% 35%, #fff 0%, #efe7dc 70%); }

/* the garden */
.fo-seg { padding: 14px var(--side) 0; }
.fo-head { padding: 12px var(--side) 0; display: block; }
.fo-head b { display: block; white-space: nowrap; }
.fo-head span { display: block; margin-top: 6px; }
.fo-pnav { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 16px var(--side) 0; }
.fo-pnav span { font: 600 15px/20px var(--ui-font); color: var(--ink2); text-align: center; }
.fo-pbtn { width: 36px; height: 36px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--surface); box-shadow: var(--lift); color: var(--ink); }
.fo-pbtn:disabled { opacity: .35; box-shadow: none; }
.fo-pbtn svg.ui-i { width: 18px; height: 18px; }
.fo-head b { font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.fo-head span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-garden { margin: 16px var(--side) 0; border-radius: 26px; overflow: hidden; position: relative; background: linear-gradient(#cfe9f6, #eaf6ea 72%); }
.fo-garden svg { display: block; width: 100%; height: auto; }
.fo-garden .none { position: absolute; top: 16px; left: 0; right: 0; margin: 0; padding: 0 28px; text-align: center; font: 600 16px/22px var(--ui-font); color: #2d5a3a; }
.fo-garden .more { position: absolute; left: 0; right: 0; bottom: 10px; margin: 0; text-align: center; font: 600 13px/18px var(--ui-font); color: #2d5a3a; }
:root[data-dark] .fo-garden { background: linear-gradient(#1c2b3c, #22352b 78%); }
:root[data-dark] .fo-garden .none, :root[data-dark] .fo-garden .more { color: #cfe7d6; }
:root[data-dark] .fo-garden .fo-cl { opacity: .14; }
/* when you focused: a row of the day for each day */
.fo-when { display: grid; gap: 8px; }
.fo-wr, .fo-wx { display: grid; grid-template-columns: 40px minmax(0, 1fr); align-items: center; gap: 8px; }
.fo-wr .d { font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.fo-wr .tr { position: relative; height: 16px; border-radius: 8px; overflow: hidden; background-color: var(--fill); background-image: linear-gradient(var(--line), var(--line)), linear-gradient(var(--line), var(--line)), linear-gradient(var(--line), var(--line)); background-size: 1px 100%; background-position: 25% 0, 50% 0, 75% 0; background-repeat: no-repeat; }
.fo-wr .tr i { position: absolute; top: 2px; bottom: 2px; border-radius: 4px; min-width: 3px; }
.fo-wx .ax { display: flex; justify-content: space-between; font: 500 11px/14px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.fo-wx .ax b { font-weight: 500; }
/* sessions, day by day */
.fo-dh { padding: 16px var(--side) 8px; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.fo-dh.first { padding-top: 0; }
.fo-sday { margin: 0 var(--side); border-radius: 18px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.fo-sday .ui-swipe + .ui-swipe .fo-srow { border-top: .5px solid var(--line); }
.fo-srow { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; min-height: 60px; padding: 8px 14px 8px 10px; background: var(--surface); text-align: left; color: var(--ink); }
.fo-srow .pi, .fo-ehead .pi { width: 40px; height: 40px; border-radius: 12px; overflow: hidden; background: color-mix(in srgb, var(--accent) 10%, var(--surface)); flex: none; }
.fo-srow .pi svg, .fo-ehead .pi svg { width: 100%; height: 100%; display: block; }
.fo-srow .m { min-width: 0; }
.fo-srow b { display: block; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.fo-srow small { display: flex; align-items: center; gap: 6px; min-width: 0; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fo-srow small i { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.fo-srow small span, .fo-srow em { display: block; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fo-srow em { font: 400 13px/17px var(--ui-font); font-style: normal; color: var(--ink2); }
.fo-srow .v { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.fo-ehead { display: flex; align-items: center; gap: 14px; padding: 2px var(--side) 4px; }
.fo-ehead .pi { width: 52px; height: 52px; border-radius: 15px; }
.fo-ehead b { display: block; font: 700 17px/22px var(--ui-font); }
.fo-ehead small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.fo-inl { width: auto; height: 36px; padding: 0 10px; font-size: 16px; flex: none; }
/* tasks */
.fo-th { padding: 4px var(--side) 8px; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.fo-th.sm { padding: 16px 2px 0; }
#t-tasks-sec + #t-tags-sec { margin-top: 22px; }
.fo-tkadd { display: flex; gap: 8px; padding: 0 var(--side); }
.fo-tkadd .ui-btn { flex: none; width: auto; height: 46px; padding: 0 18px; }
.fo-tasks { display: grid; gap: 8px; padding: 10px var(--side) 0; }
.fo-task { display: grid; grid-template-columns: 46px minmax(0, 1fr) 44px; align-items: center; min-height: 60px; border-radius: 16px; background: var(--surface); box-shadow: var(--lift); border: 2px solid transparent; }
.fo-task.on { border-color: var(--accent); }
.fo-task .ck, .fo-task .mo { width: 44px; height: 44px; display: grid; place-items: center; color: var(--ink3); }
.fo-task .ck .c, .fo-dtask .c { width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--fill2); display: grid; place-items: center; color: var(--accent-ink); }
.fo-task.done .ck .c, .fo-dtask.on .c { background: var(--accent); border-color: var(--accent); }
.fo-task .ck svg, .fo-dtask .c svg { width: 14px; height: 14px; }
.fo-task .tx { text-align: left; padding: 10px 0; min-width: 0; color: var(--ink); }
.fo-task .tx b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fo-task .tx small { display: flex; align-items: center; gap: 6px; min-width: 0; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fo-task .tx small span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fo-task .tx small i { width: 8px; height: 8px; border-radius: 50%; flex: none; }
.fo-task.done .tx b { color: var(--ink3); text-decoration: line-through; }
.fo-notask { display: block; width: 100%; height: 40px; border-radius: 12px; font: 600 15px/20px var(--ui-font); color: var(--accent); }
.fo-tkempty { margin: 0; padding: 4px 2px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.fo-tchips { padding: 0 var(--side); }
.fo-tchips .ui-chip i { width: 10px; height: 10px; border-radius: 50%; }
.fo-tchips .ui-chip.on i { box-shadow: 0 0 0 2px var(--accent-ink); }
.fo-tchips .ui-chip svg.ui-i { width: 16px; height: 16px; }
/* sounds */
.fo-snds { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 12px var(--side) 0; }
.fo-snd { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 12px 4px 10px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); border: 2px solid transparent; color: var(--ink); }
.fo-snd.on { border-color: var(--accent); }
.fo-snd .ic { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 16%, var(--surface)); color: var(--c); }
.fo-snd .ic svg { width: 24px; height: 24px; }
.fo-snd b { font: 600 13px/16px var(--ui-font); text-align: center; }
.fo-vol { display: flex; align-items: center; gap: 12px; padding: 22px var(--side) 0; color: var(--ink2); }
.fo-vol input { flex: 1; margin: 0; accent-color: var(--accent); }
.fo-vol svg.ui-i { width: 22px; height: 22px; display: block; }
/* a minute of breathing */
.fo-brw { display: flex; flex-direction: column; align-items: center; padding: 18px var(--side) 0; text-align: center; }
.fo-bro { position: relative; width: min(260px, 66vw); aspect-ratio: 1; display: grid; place-items: center; }
.fo-bro i { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 50% 38%, color-mix(in srgb, var(--accent) 24%, #fff), color-mix(in srgb, var(--accent) 62%, #fff)); transform: scale(.55); }
.fo-bro.go i { animation: fo-breathe 10s cubic-bezier(.45, 0, .35, 1) infinite; }
@keyframes fo-breathe { 0% { transform: scale(.55); } 40% { transform: scale(1); } 100% { transform: scale(.55); } }
html.ui-still .fo-bro.go i { animation: none; transform: scale(.8); }
@media (prefers-reduced-motion: reduce) { .fo-bro.go i { animation: none; transform: scale(.8); } }
.fo-bro b { position: relative; font: 700 22px/28px var(--ui-display); color: #13201a; }
.fo-brw p { margin: 18px 0 0; font: 600 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.fo-brw .fo-brn { margin-top: 8px; max-width: 300px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
/* the end of a session: what you got done, and the task */
.fo-dnote { margin: 16px auto 0; max-width: 420px; }
.fo-dtask { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; max-width: 420px; margin: 10px auto 0; padding: 10px 14px; border-radius: 16px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.fo-dtask .c { width: 26px; height: 26px; }
.fo-dtask b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fo-dtask small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fo-dtask .lb { font: 600 15px/20px var(--ui-font); color: var(--accent); }
.fo-sec { margin-top: 34px; }
.fo-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.fo-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.fo-sh span, .fo-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fo-sh button { color: var(--accent); font-weight: 600; }
.fo-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 12px; padding: 0 var(--side); }
.fo-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fo-fig span { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.fo-panel { margin: 0 var(--side); padding: 14px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.fo-tags { display: grid; gap: 12px; padding: 0 var(--side); }
.fo-tags > div { display: grid; grid-template-columns: 12px 1fr auto; align-items: center; gap: 10px; font: 500 16px/21px var(--ui-font); }
.fo-tags > div i { width: 12px; height: 12px; border-radius: 50%; }
.fo-tags > div b { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.fo-tagbar { display: flex; height: 12px; border-radius: 6px; overflow: hidden; margin: 0 var(--side) 16px; background: var(--fill); }
.fo-tagbar i { display: block; height: 100%; }
.fo-note { padding: 0 var(--side); margin: 0; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.fo-plants { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); }
.fo-plant { border-radius: 20px; background: var(--surface); box-shadow: var(--lift); padding: 8px 8px 12px; text-align: center; }
.fo-plant svg { width: 100%; height: auto; display: block; }
.fo-plant b { display: block; font: 700 14px/18px var(--ui-font); margin-top: 2px; }
.fo-plant small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.fo-plant.lock svg { filter: grayscale(1) brightness(1.08); opacity: .45; }
.fo-plant.on { box-shadow: 0 0 0 2.5px var(--accent), var(--lift); }

/* the end of a session */
.fo-rbs { display: flex; gap: 10px; flex: none; }
.fo-done { text-align: center; padding: 4px var(--side) 0; }
.fo-done .art { width: 168px; height: 168px; margin: 0 auto; border-radius: 50%; overflow: hidden; background: radial-gradient(circle at 50% 35%, #fff 0%, #e3f1e4 70%); }
.fo-done h1 { font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; margin: 16px 0 4px; }
.fo-done p { margin: 0; font: 500 16px/22px var(--ui-font); color: var(--ink2); }
.fo-done .acts { display: grid; gap: 10px; margin-top: 18px; }
.fo-tagpick { display: grid; gap: 8px; padding: 0 var(--side); }
.fo-tagpick button { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 16px; background: var(--surface); box-shadow: var(--lift); font: 600 16px/20px var(--ui-font); color: var(--ink); border: 2px solid transparent; text-align: left; }
.fo-tagpick button.on { border-color: var(--accent); }
.fo-tagpick button i { width: 14px; height: 14px; border-radius: 50%; flex: none; }
.fo-colors { display: flex; gap: 12px; padding: 0 var(--side); flex-wrap: wrap; }
.fo-colors button { width: 32px; height: 32px; border-radius: 50%; }
.fo-colors button.on { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Focus -->
  <section class="ui-screen" id="home">
    <div class="ui-scroll">
      <div class="fo-in">
        <div class="fo-top"><div><h1 class="ui-largetitle" id="home-title">Focus</h1><p id="home-sub"></p></div><div class="fo-rbs"><button class="fo-rb" type="button" id="snd-btn" aria-label="Sounds while you focus"></button><button class="fo-rb" type="button" data-garden aria-label="Your garden"></button><button class="fo-rb" type="button" data-settings aria-label="Settings"></button></div></div>
        <div class="fo-modes" id="modes"><div class="ui-seg" id="mode"><button type="button" data-v="timer">Timer</button><button type="button" data-v="pomo">Pomodoro</button><button type="button" data-v="watch">Stopwatch</button></div></div>
        <div class="fo-stage">
          <button class="fo-tag" type="button" id="tagbtn"><i id="tag-dot"></i><span id="tag-name"></span><span data-ti="down"></span></button>
          <div class="fo-dial" id="dial"><svg class="ring" viewBox="0 0 100 100"><circle class="t" cx="50" cy="50" r="46"/><circle class="b" id="ringb" cx="50" cy="50" r="46" stroke-dasharray="289.03" stroke-dashoffset="289.03"/></svg><div class="pl" id="plant"></div></div>
          <div class="fo-time" id="time" data-roll>25:00</div>
          <div class="fo-sub" id="sub"></div>
          <div class="fo-pomo" id="pomo" hidden></div>
          <div class="fo-lens" id="lens"></div>
          <div class="fo-go"><button class="fo-pz" type="button" id="pz" aria-label="Pause" hidden></button><button class="ui-btn block" type="button" id="go">Start</button></div>
          <button class="ui-btn plain fo-brk" type="button" id="brk-br" hidden>Breathe while you rest</button>
          <label class="fo-deep" id="deep-wrap"><span>Wilts if you leave the app</span><button class="ui-switch" type="button" role="switch" id="deep" aria-checked="true"></button></label>
        </div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

  <!-- Garden -->
  <section class="ui-screen" id="gdn" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Garden</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="fo-in">
        <div class="fo-top" style="padding-top:4px"><div><h1 class="ui-largetitle">Garden</h1><p id="g-sub"></p></div></div>
        <div class="fo-seg"><div class="ui-seg" id="g-per"><button type="button" data-v="day">Day</button><button type="button" data-v="week">Week</button><button type="button" data-v="month">Month</button><button type="button" data-v="year">Year</button></div></div>
        <div class="fo-pnav"><button type="button" class="fo-pbtn" id="g-prev" aria-label="Earlier"></button><span id="g-range"></span><button type="button" class="fo-pbtn" id="g-next" aria-label="Later"></button></div>
        <div class="fo-head"><b id="g-total">0m</b><span id="g-cmp"></span></div>
        <div class="fo-garden" id="g-garden"></div>
        <div class="fo-sec"><div class="fo-figs" id="g-figs"></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2 id="g-bars-t">Each day</h2><span id="g-bars-s"></span></div><div class="fo-panel"><div id="g-bars"></div></div></div>
        <div class="fo-sec" id="g-when-sec"><div class="fo-sh"><h2>When you focused</h2><span id="g-when-s"></span></div><div class="fo-panel"><div id="g-when"></div></div></div>
        <div class="fo-sec" id="g-tags-sec"><div class="fo-sh"><h2>What you focused on</h2></div><div class="fo-tagbar" id="g-tagbar"></div><div class="fo-tags" id="g-tags"></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2>Your best hours</h2><span id="g-hours-s"></span></div><div class="fo-panel"><div id="g-hours"></div></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2>Sessions</h2><button type="button" id="g-add">Add</button></div><div id="g-list"></div></div>
        <div class="fo-sec"><div class="fo-sh"><h2>Plants</h2><span id="g-pl-s"></span></div><div class="fo-plants" id="g-plants"></div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your garden grows on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="fo-in">
        <div class="fo-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">Pomodoro</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Focus</span></span><div class="ui-stepper"><button type="button" data-st="pf:-5" aria-label="Shorter">−</button><b id="st-pf"></b><button type="button" data-st="pf:5" aria-label="Longer">+</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Short break</span></span><div class="ui-stepper"><button type="button" data-st="pb:-1" aria-label="Shorter">−</button><b id="st-pb"></b><button type="button" data-st="pb:1" aria-label="Longer">+</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Long break</span></span><div class="ui-stepper"><button type="button" data-st="pl:-5" aria-label="Shorter">−</button><b id="st-pl"></b><button type="button" data-st="pl:5" aria-label="Longer">+</button></div></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Rounds before a long break</span></span><div class="ui-stepper"><button type="button" data-st="pn:-1" aria-label="Fewer">−</button><b id="st-pn"></b><button type="button" data-st="pn:1" aria-label="More">+</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">While you focus</h3></div><div class="ui-list">
          <button class="ui-row" type="button" id="st-snd"><span class="ui-row-main"><span class="ui-row-title">Sound while you focus</span></span><span class="ui-row-value" id="st-snd-v"></span><span data-ti="forward"></span></button>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound at the end</span></span><button class="ui-switch" type="button" role="switch" id="st-sound"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Start breaks by themselves</span></span><button class="ui-switch" type="button" role="switch" id="st-auto"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Daily goal</span></span><div class="ui-stepper"><button type="button" data-st="goal:-30" aria-label="Less">−</button><b id="st-goal"></b><button type="button" data-st="goal:30" aria-label="More">+</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px" id="st-tags-sec"><div class="ui-section-head"><h3 class="ui-headline">Tags</h3></div><div class="ui-list" id="st-tags"></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my sessions</span></span></button>
          <button class="ui-row" type="button" id="st-wipe" data-confirm="Every focus session and the plants they grew. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>
</div>

<!-- pick what this session is for -->
<div class="ui-sheet" id="tags" hidden role="dialog" aria-label="What are you focusing on?">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Focusing on</h2><button class="ui-navbtn strong" type="button" id="t-done">Done</button></div>
  <div class="ui-sheet-body">
    <div id="t-tasks-sec">
      <div class="fo-th">Task</div>
      <div class="fo-tkadd"><input class="ui-input" id="tk-new" type="text" maxlength="60" placeholder="Add a task, like Essay plan" autocomplete="off" enterkeyhint="done"><button class="ui-btn" type="button" id="tk-add">Add</button></div>
      <div class="fo-tasks" id="tk-list"></div>
    </div>
    <div id="t-tags-sec">
      <div class="fo-th">Tag</div>
      <div class="ui-chips fo-tchips" id="t-list"></div>
    </div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a task -->
<div class="ui-sheet" id="task" hidden role="dialog" aria-label="Task">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="k-cancel">Cancel</button><h2>Task</h2><button class="ui-navbtn strong" type="button" id="k-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><input class="ui-input" id="k-name" type="text" maxlength="60" placeholder="Essay plan" autocomplete="off"></div>
    <div class="ui-section" style="margin-top:20px"><div class="ui-list">
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sessions planned</span><span class="ui-row-sub" id="k-est-s"></span></span><div class="ui-stepper"><button type="button" id="k-less" aria-label="Fewer">&minus;</button><b id="k-est"></b><button type="button" id="k-more" aria-label="More">+</button></div></div>
    </div></div>
    <div class="ui-section" style="margin-top:20px" id="k-tags-w"><div class="ui-section-head"><h3 class="ui-headline">Tag</h3></div><div class="ui-pad"><div class="ui-chips" id="k-tags"></div></div></div>
    <div class="ui-pad" style="margin-top:22px"><button class="ui-btn danger block" type="button" id="k-del">Delete task</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a session, to change or to add one they forgot -->
<div class="ui-sheet" id="ses" hidden role="dialog" aria-label="Session">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-title">Session</h2><button class="ui-navbtn strong" type="button" id="e-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="fo-ehead" id="e-head"></div>
    <div class="ui-section" id="e-when" style="margin-top:6px"><div class="ui-list">
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Day</span></span><input class="ui-input fo-inl" id="e-day" type="date"></div>
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Started at</span></span><input class="ui-input fo-inl" id="e-time" type="time"></div>
    </div></div>
    <div class="ui-section" style="margin-top:16px"><div class="ui-list">
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">How long</span></span><div class="ui-stepper"><button type="button" id="e-less" aria-label="Shorter">&minus;</button><b id="e-min"></b><button type="button" id="e-more" aria-label="Longer">+</button></div></div>
    </div></div>
    <div class="ui-section" style="margin-top:20px" id="e-tags-w"><div class="ui-section-head"><h3 class="ui-headline">Tag</h3></div><div class="ui-pad"><div class="ui-chips" id="e-tags"></div></div></div>
    <div class="ui-section" style="margin-top:20px" id="e-task-w"><div class="ui-section-head"><h3 class="ui-headline">Task</h3></div><div class="ui-pad"><div class="ui-chips" id="e-tasks"></div></div></div>
    <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">What you got done</h3></div><div class="ui-pad"><input class="ui-input" id="e-note" type="text" maxlength="120" placeholder="Optional" autocomplete="off"></div></div>
    <div class="ui-pad" style="margin-top:22px" id="e-del-w"><button class="ui-btn danger block" type="button" id="e-del">Delete session</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- sounds while you focus -->
<div class="ui-sheet" id="snd" hidden role="dialog" aria-label="Sounds while you focus">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Sounds</h2><button class="ui-navbtn strong" type="button" id="sn-done">Done</button></div>
  <div class="ui-sheet-body">
    <p class="fo-note" style="margin-top:2px">Plays while you focus and goes quiet for breaks.</p>
    <div class="fo-snds" id="sn-list"></div>
    <div class="fo-vol"><span data-ti="speaker"></span><input type="range" min="0" max="100" step="1" id="sn-vol" aria-label="Volume"></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a minute of breathing -->
<div class="ui-sheet full" id="br" hidden role="dialog" aria-label="Breathe">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2>Breathe</h2><button class="ui-navbtn strong" type="button" id="br-done">Done</button></div>
  <div class="ui-sheet-body">
    <div class="fo-brw"><div class="fo-bro" id="br-o"><i></i><b id="br-say">Breathe in</b></div><p id="br-left"></p><p class="fo-brn">In for 4, out for 6. A slow breath out tells your body to settle.</p></div>
  </div>
</div>

<!-- a tag -->
<div class="ui-sheet" id="tag" hidden role="dialog" aria-label="Tag">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="g2-cancel">Cancel</button><h2 id="g2-title">New tag</h2><button class="ui-navbtn strong" type="button" id="g2-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><input class="ui-input" id="g2-name" type="text" maxlength="20" placeholder="Maths revision" autocomplete="off"></div>
    <div class="ui-section" style="margin-top:20px"><div class="ui-section-head"><h3 class="ui-headline">Colour</h3></div><div class="fo-colors" id="g2-colors"></div></div>
    <div class="ui-pad" style="margin-top:22px" id="g2-del-wrap"><button class="ui-btn danger block" type="button" id="g2-del">Delete tag</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- your own length -->
<div class="ui-sheet" id="len" hidden role="dialog" aria-label="How long?">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="n-cancel">Cancel</button><h2>How long?</h2><button class="ui-navbtn strong" type="button" id="n-save">Set</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" style="margin-top:8px"><input class="ui-input" id="n-min" type="number" inputmode="numeric" min="1" max="240" placeholder="Minutes, 1 to 240"></div><div style="height:20px"></div></div>
</div>

<!-- the end of a session -->
<div class="ui-sheet full" id="done" hidden role="dialog" aria-label="Session over">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2></h2><button class="ui-navbtn strong" type="button" id="d-close">Done</button></div>
  <div class="ui-sheet-body">
    <div class="fo-done">
      <div class="art" id="d-art"></div>
      <h1 id="d-title"></h1>
      <p id="d-text"></p>
      <div class="fo-dnote"><input class="ui-input" id="d-note" type="text" maxlength="120" placeholder="What did you get done?" autocomplete="off"></div>
      <button class="fo-dtask" type="button" id="d-task" hidden></button>
      <div class="acts" id="d-acts"></div>
    </div>
    <div style="height:24px"></div>
  </div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'focus:v1', DAY = 864e5, MIN = 6e4;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var hm = function (m) { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : m + 'm'; };
  var mmss = function (ms) { var s = Math.max(0, Math.round(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); };
  var COLORS = ['#2f8f5b', '#3b7bf0', '#8a63f2', '#e5508a', '#f27a2b', '#d99a00', '#0fa3b5', '#7a6a5a'];
  // Plants, unlocked by total hours of focus: [id, name, hours to unlock, leaf, flower or fruit]
  var PLANTS = [['sprout', 'Sprout', 0, '#4caf6a', ''], ['fern', 'Fern', 2, '#3f9a5c', ''], ['tulip', 'Tulip', 5, '#4caf6a', '#e5508a'], ['cactus', 'Cactus', 10, '#4f9e6a', '#f6c445'],
    ['lavender', 'Lavender', 15, '#7fa87a', '#8a6fd1'], ['sunflower', 'Sunflower', 20, '#4caf6a', '#f2b632'], ['pine', 'Pine', 30, '#3f8a5a', ''], ['bonsai', 'Bonsai', 40, '#3c8c55', ''],
    ['rose', 'Rose bush', 55, '#3f8a4c', '#e0405a'], ['blossom', 'Cherry tree', 70, '#5aa86a', '#f4a6c0'], ['maple', 'Maple', 85, '#e2703a', ''], ['lemon', 'Lemon tree', 100, '#4caf6a', '#f2d33b']];

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.sessions);
  if (fresh) S = { sessions: [], tags: [{ id: 'study', name: 'Study', color: '#2f8f5b' }, { id: 'work', name: 'Work', color: '#3b7bf0' }, { id: 'read', name: 'Reading', color: '#8a63f2' }, { id: 'other', name: 'Other', color: '#7a6a5a' }],
    tag: 'study', plant: 'sprout', mode: 'timer', len: 25, deep: true, pf: 25, pb: 5, pl: 15, pn: 4, sound: true, auto: false, goal: 120, run: null };
  S.tasks = Array.isArray(S.tasks) ? S.tasks : []; S.task = S.task || ''; S.snd = S.snd && typeof S.snd === 'object' ? S.snd : { id: 'off', vol: .6 };
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = new Date(), pick = [25, 50, 25, 45, 90, 25, 30, 60];
    for (var d = 20; d >= 0; d--) {
      var n = d === 0 ? 2 : (d * 7 % 4) + 1;
      for (var i = 0; i < n; i++) {
        var st = new Date(now); st.setDate(now.getDate() - d); st.setHours(d === 0 ? 9 + i * 2 : [9, 11, 14, 16, 19][(d + i) % 5], (i * 17) % 60, 0, 0);
        if (st > now) continue; var m = pick[(d + i * 3) % pick.length], tg = ['study', 'study', 'work', 'read'][(d + i) % 4];
        var sx = { id: uid(), t: st.getTime(), mins: m, tag: tg, plant: PLANTS[(d + i) % 6][0], ok: !(d === 5 && i === 1) };
        if (d <= 1 && tg === 'study') sx.task = 'tk1'; else if (d <= 6 && tg === 'read') sx.task = 'tk2'; else if (d >= 2 && d <= 9 && tg === 'work') sx.task = 'tk4';
        if (d === 0 && i === 0) sx.note = 'Intro and the first two paragraphs'; else if (d === 1 && i === 0) sx.note = 'Found three good sources';
        S.sessions.push(sx);
      }
    }
    S.tasks = [{ id: 'tk1', title: 'Essay plan', tag: 'study', est: 6, done: false, at: now - 3 * DAY }, { id: 'tk2', title: 'Read chapter 5', tag: 'read', est: 6, done: false, at: now - 6 * DAY },
      { id: 'tk3', title: 'French verbs', tag: 'study', est: 0, done: false, at: now - DAY }, { id: 'tk4', title: 'Lab report', tag: 'work', est: 4, done: true, at: now - 9 * DAY, doneAt: now - 2 * DAY }];
    S.task = 'tk1'; S.snd = { id: 'rain', vol: .6 };
  }
  var tagOf = function (id) { return S.tags.filter(function (t) { return t.id === id; })[0] || S.tags[S.tags.length - 1] || { id: 'other', name: 'Other', color: '#7a6a5a' }; };
  var totalH = function () { return S.sessions.filter(function (s) { return s.ok; }).reduce(function (a, s) { return a + s.mins; }, 0) / 60; };
  var unlocked = function (p) { return totalH() >= p[2]; };
  var plantOf = function (id) { return PLANTS.filter(function (p) { return p[0] === id; })[0] || PLANTS[0]; };
  var taskOf = function (id) { return S.tasks.filter(function (t) { return t.id === id; })[0] || null; };
  var curTask = function () { if (!UI.on('tasks')) return null; var t = taskOf(S.task); return t && !t.done ? t : null; };
  var taskStats = function (id) { var n = 0, m = 0; S.sessions.forEach(function (x) { if (x.ok && x.task === id) { n++; m += x.mins; } }); return { n: n, mins: m }; };
  var hhmm = function (d) { return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  var dayName = function (k) { return k === ymd() ? 'Today' : k === add(ymd(), -1) ? 'Yesterday' : parse(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var HOLD = 5 * MIN;
  function streak() { var days = {}; S.sessions.forEach(function (x) { if (x.ok) days[ymd(new Date(x.t))] = 1; }); var k = ymd(), n = 0; if (!days[k]) k = add(k, -1); while (days[k]) { n++; k = add(k, -1); } return n; }
  function taskLine(t, st) { if (!t.est) return st.n ? st.n + (st.n === 1 ? ' session, ' : ' sessions, ') + hm(st.mins) : 'Not started'; return st.n <= t.est ? st.n + ' of ' + t.est + ' sessions' : st.n + ' sessions, ' + (st.n - t.est) + ' more than planned'; }
  var short = function (t, n) { return t.length > n ? t.slice(0, n - 1) + '\\u2026' : t; };

  /* ---------- the plants, drawn for this app ---------- */
  // stage 0..4 (seed to grown), dead: wilted brown. viewBox 200x200, the pot at the bottom.
  function plant(id, stage, dead, alive, bare) {
    var p = plantOf(id), leaf = dead ? '#b39a6b' : p[3], dark = dead ? '#8a7350' : shade(p[3], -.22), fl = dead ? '#9c8461' : p[4];
    var s = Math.max(0, Math.min(4, stage)), g = '';
    var pot = '<path d="M62 150h76l-8 38a6 6 0 0 1-6 5H76a6 6 0 0 1-6-5z" fill="#c9774a"/><path d="M58 142h84a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H58a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z" fill="#dd8a5a"/><path d="M70 158h60l-1 5H71z" fill="#b5653c" opacity=".6"/><ellipse cx="100" cy="144" rx="38" ry="5" fill="#6b4a33"/>';
    var droop = dead ? ' transform="rotate(14 100 142)"' : '';
    if (s === 0) g = '<ellipse cx="100" cy="140" rx="9" ry="6" fill="#8a5a3a"/><path d="M100 136c2-8 9-11 14-9-3 6-8 9-14 9z" fill="' + leaf + '"/>';
    else if (id === 'cactus') {
      var h = [0, 22, 44, 62, 78][s];
      g = '<rect x="88" y="' + (142 - h) + '" width="24" height="' + h + '" rx="12" fill="' + leaf + '"/><path d="M100 ' + (146 - h) + 'v' + (h - 6) + '" stroke="' + dark + '" stroke-width="2" opacity=".5"/>' +
        (s >= 3 ? '<path d="M88 112h-10a8 8 0 0 1-8-8v-14a6 6 0 0 1 12 0v10h6z" fill="' + leaf + '"/>' : '') + (s >= 4 ? '<path d="M112 100h8a6 6 0 0 0 6-6V82a6 6 0 0 0-12 0v8h-2z" fill="' + leaf + '"/><circle cx="100" cy="' + (64 + 4) + '" r="7" fill="' + fl + '"/><circle cx="100" cy="68" r="3" fill="#fff6c9"/>' : '') +
        '<g stroke="#e8f5d8" stroke-width="1.4" stroke-linecap="round" opacity=".8"><path d="M92 126l-4-2M108 118l4-2M92 104l-4-2M108 92l4-2"/></g>';
    } else if (id === 'sunflower' || id === 'tulip') {
      var top = [0, 120, 96, 74, 56][s];
      g = '<path d="M100 142C100 120 101 ' + (top + 20) + ' 100 ' + top + '" stroke="' + leaf + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M100 128c-14-2-24-10-26-20 12 0 22 8 26 20z" fill="' + leaf + '"/>' + (s >= 2 ? '<path d="M100 116c14-2 22-10 24-20-12 0-20 8-24 20z" fill="' + dark + '"/>' : '');
      if (s >= 3 && id === 'tulip') g += '<path d="M86 ' + top + 'c0-14 6-22 14-24 8 2 14 10 14 24-4 6-10 8-14 8s-10-2-14-8z" fill="' + fl + '"/><path d="M100 ' + (top - 24) + 'c-4 8-4 18 0 26 4-8 4-18 0-26z" fill="' + shade(fl, -.15) + '"/>';
      if (s >= 3 && id === 'sunflower') { var cy = top - 6, pet = ''; for (var a = 0; a < 12; a++) pet += '<ellipse cx="100" cy="' + (cy - 15) + '" rx="5" ry="11" fill="' + fl + '" transform="rotate(' + a * 30 + ' 100 ' + cy + ')"/>'; g += pet + '<circle cx="100" cy="' + cy + '" r="10" fill="#7a4a24"/><circle cx="100" cy="' + cy + '" r="10" fill="none" stroke="#5c3518" stroke-dasharray="1.5 2"/>'; }
      if (s === 2) g += '<circle cx="100" cy="' + (top - 4) + '" r="6" fill="' + leaf + '"/>';
    } else if (id === 'sprout') {
      var sh = [0, 22, 34, 46, 56][s], lw = [0, 10, 14, 18, 22][s];
      g = '<path d="M100 142C100 ' + (142 - sh * .5) + ' 99 ' + (142 - sh * .8) + ' 100 ' + (142 - sh) + '" stroke="' + dark + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M100 ' + (142 - sh) + 'c-6-' + lw * .9 + '-' + lw * 1.6 + '-' + lw * 1.2 + '-' + lw * 2.2 + '-' + lw * .6 + ' ' + lw * .5 + ' ' + lw * .9 + ' ' + lw * 1.4 + ' ' + lw * 1.1 + ' ' + lw * 2.2 + ' ' + lw * .6 + 'z" fill="' + leaf + '"/>' +
        '<path d="M100 ' + (142 - sh) + 'c6-' + lw * .9 + ' ' + lw * 1.6 + '-' + lw * 1.2 + ' ' + lw * 2.2 + '-' + lw * .6 + '-' + lw * .5 + ' ' + lw * .9 + '-' + lw * 1.4 + ' ' + lw * 1.1 + '-' + lw * 2.2 + ' ' + lw * .6 + 'z" fill="' + shade(leaf, .12) + '"/>' +
        (s >= 3 ? '<path d="M100 ' + (142 - sh * .45) + 'c-5-6-14-7-18-3 4 5 12 6 18 3z" fill="' + leaf + '"/>' : '') + (s >= 4 ? '<path d="M100 ' + (142 - sh * .62) + 'c5-6 14-7 18-3-4 5-12 6-18 3z" fill="' + shade(leaf, .12) + '"/>' : '');
    } else if (id === 'fern') {
      var n = [0, 2, 3, 5, 7][s], ln = [0, 26, 40, 54, 66][s];
      for (var i = 0; i < n; i++) { var ang = -70 + i * (140 / Math.max(1, n - 1)); g += '<g transform="rotate(' + ang + ' 100 142)"><path d="M100 142c-6-' + (ln * .4) + '-6-' + (ln * .8) + ' 0-' + ln + ' 6 ' + (ln * .2) + ' 6 ' + (ln * .6) + ' 0 ' + ln + 'z" fill="' + (i % 2 ? dark : leaf) + '"/>' + (id === 'fern' ? '<path d="M100 142v-' + (ln - 4) + '" stroke="' + dark + '" stroke-width="1.2" opacity=".6"/>' : '') + '</g>'; }
    } else if (id === 'lavender') {
      var nL = [0, 3, 4, 5, 7][s], lnL = [0, 30, 44, 58, 68][s];
      for (var q = 0; q < nL; q++) {
        var aL = -30 + q * (60 / (nL - 1)), rad = aL * Math.PI / 180, sx2 = Math.sin(rad), cy2 = Math.cos(rad), len2 = lnL * (q % 2 ? .88 : 1);
        g += '<path d="M100 140Q' + (100 + sx2 * len2 * .25).toFixed(1) + ' ' + (140 - cy2 * len2 * .6).toFixed(1) + ' ' + (100 + sx2 * len2).toFixed(1) + ' ' + (140 - cy2 * len2).toFixed(1) + '" stroke="' + dark + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
        if (s >= 2) for (var u = 0; u < 6; u++) { var f2 = .58 + u * .08, bx = 100 + sx2 * len2 * f2, by = 140 - cy2 * len2 * f2; g += '<ellipse cx="' + bx.toFixed(1) + '" cy="' + by.toFixed(1) + '" rx="' + (4.4 - u * .4).toFixed(1) + '" ry="' + (5.4 - u * .4).toFixed(1) + '" fill="' + (u % 2 ? fl : shade(fl, .22)) + '" transform="rotate(' + aL.toFixed(0) + ' ' + bx.toFixed(1) + ' ' + by.toFixed(1) + ')"/>'; }
      }
      g += '<path d="M100 141c-12-3-22-11-25-20 11 2 20 9 25 20zM100 141c12-3 22-11 25-20-11 2-20 9-25 20z" fill="' + leaf + '"/>';
    } else if (id === 'pine') {
      var hP = [0, 40, 60, 80, 96][s], wP = [0, 22, 30, 38, 46][s], nT = Math.max(1, s), stP = hP / (nT + .6);
      g = '<rect x="95.5" y="126" width="9" height="16" rx="2" fill="' + (dead ? '#7d6448' : '#8a5a3a') + '"/>';
      for (var tI = 0; tI < nT; tI++) {
        var yb = 132 - tI * stP, wT = wP * (1 - tI / (nT + 1.2)), hT = stP * 1.75;
        g += '<path d="M' + (100 - wT).toFixed(1) + ' ' + yb.toFixed(1) + 'Q100 ' + (yb + 5).toFixed(1) + ' ' + (100 + wT).toFixed(1) + ' ' + yb.toFixed(1) + 'L100 ' + (yb - hT).toFixed(1) + 'z" fill="' + dark + '"/>' +
          '<path d="M' + (100 - wT).toFixed(1) + ' ' + yb.toFixed(1) + 'Q' + (100 - wT * .45).toFixed(1) + ' ' + (yb + 4).toFixed(1) + ' 100 ' + (yb + 2.5).toFixed(1) + 'L100 ' + (yb - hT).toFixed(1) + 'z" fill="' + leaf + '"/>';
      }
    } else if (id === 'rose') {
      var rb = [0, 18, 26, 33, 40][s], by1 = 138 - rb * .7;
      [[-.85, .4, .5], [.85, .4, .5], [-.4, -.15, .6], [.42, -.12, .58], [0, .28, .66]].forEach(function (b2, j) { g += '<circle cx="' + (100 + b2[0] * rb).toFixed(1) + '" cy="' + (by1 + b2[1] * rb).toFixed(1) + '" r="' + (b2[2] * rb).toFixed(1) + '" fill="' + (j % 2 ? dark : leaf) + '"/>'; });
      if (s >= 3 && fl) (s >= 4 ? [[-.55, -.2], [.45, -.4], [.08, .18], [.82, .22], [-.88, .36]] : [[-.42, -.2], [.46, .02], [0, .32]]).forEach(function (r2) { var rx2 = 100 + r2[0] * rb, ry2 = by1 + r2[1] * rb; g += '<circle cx="' + rx2.toFixed(1) + '" cy="' + ry2.toFixed(1) + '" r="6.6" fill="' + fl + '"/><path d="M' + (rx2 - 2.6).toFixed(1) + ' ' + (ry2 + .4).toFixed(1) + 'a2.8 2.8 0 1 1 2.8 2.6" stroke="' + shade(fl, -.32) + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>'; });
    } else { // trees: bonsai, blossom, maple, lemon
      var th = [0, 20, 34, 46, 54][s], cw = [0, 18, 30, 44, 56][s];
      g = '<path d="M97 142c1-' + th * .5 + ' -4-' + th * .7 + ' 0-' + th + 'h6c' + (id === 'bonsai' ? '8 ' + th * .4 + ' -2 ' + th * .6 + ' -3 ' + th : '-2 ' + th * .5 + ' 1 ' + th * .8 + ' 0 ' + th) + 'z" fill="' + (dead ? '#7d6448' : '#8a5a3a') + '"/>';
      var cyT = 142 - th - cw * .55;
      var cx0 = id === 'bonsai' ? 94 : 100, blobs = id === 'bonsai' ? [[-.55, .1, .5], [.1, -.15, .55], [.6, .18, .42]] : [[-.5, .15, .52], [.45, .15, .52], [0, -.25, .6], [-.2, .35, .45], [.25, .35, .45]];
      blobs.forEach(function (b2, j) { g += '<circle cx="' + (cx0 + b2[0] * cw) + '" cy="' + (cyT + b2[1] * cw) + '" r="' + b2[2] * cw + '" fill="' + (j % 2 ? dark : leaf) + '"/>'; });
      blobs.forEach(function (b2) { g += '<circle cx="' + (cx0 + b2[0] * cw - b2[2] * cw * .25) + '" cy="' + (cyT + b2[1] * cw - b2[2] * cw * .3) + '" r="' + b2[2] * cw * .45 + '" fill="' + shade(leaf, .18) + '" opacity=".7"/>'; });
      if (s >= 3 && fl) { var dots = [[-.5, -.1], [.3, -.35], [.55, .15], [-.15, .3], [-.6, .35], [.1, -.05], [.4, .45]]; dots.forEach(function (d) { g += '<circle cx="' + (100 + d[0] * cw) + '" cy="' + (cyT + d[1] * cw * .7) + '" r="' + (id === 'lemon' ? 4.5 : 3.6) + '" fill="' + fl + '"/>'; }); }
      if (id === 'maple' && s >= 4 && !dead) g += '<path d="M58 128l5-6 5 6-5 4z" fill="' + leaf + '"/><path d="M140 118l5-6 5 6-5 4z" fill="' + dark + '"/>';
    }
    if (bare) return '<ellipse cx="100" cy="144" rx="22" ry="6" fill="#5d4130" opacity=".5"/><g' + droop + '>' + g + '</g>';
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="194" rx="46" ry="5" fill="#000" opacity=".08"/>' + '<g' + droop + '>' + (alive && !dead ? '<g class="ui-sway">' + g + '</g>' : g) + '</g>' + pot + '</svg>';
  }
  function shade(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; var f = function (c) { return Math.round(k < 0 ? c * (1 + k) : c + (255 - c) * k); }; return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1); }

  /* ---------- the timer ---------- */
  var tick = 0, C = 289.03;
  var R = function () { return S.run; }; // {mode, phase: 'focus'|'break'|'long', start, end (timer), paused, round, mins, tag, plant}
  function lensFor() { return S.mode === 'pomo' ? [] : [15, 25, 45, 60, 90]; }
  function renderHome() {
    var r = R(), tg = tagOf(r ? r.tag : S.tag), now = new Date();
    UI.awake(!!r && r.phase === 'focus' && !r.hold); // the phone does not go to sleep (and the plant does not wilt) half way
    $('#home-sub').textContent = todayLine();
    $$('#mode [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.mode); b.disabled = !!r; b.style.opacity = r && b.getAttribute('data-v') !== S.mode ? .4 : ''; });
    var tk = r ? (r.task ? taskOf(r.task) : null) : curTask(), tON = UI.on('tags'), kON = UI.on('tasks');
    $('#tagbtn').hidden = !tON && !kON;
    $('#tag-dot').style.background = tg.color; $('#tag-name').textContent = tk && kON ? tk.title : tON ? tg.name : 'Pick a task'; $('#tagbtn').disabled = !!r && r.phase === 'focus';
    $('#modes').style.visibility = r ? 'hidden' : '';
    $('#lens').hidden = !!r || S.mode !== 'timer';
    $('#lens').innerHTML = lensFor().map(function (m) { return '<button type="button" data-len="' + m + '" class="' + (S.len === m ? 'on' : '') + '">' + m + '</button>'; }).join('') + '<button type="button" data-len="own" class="' + (lensFor().indexOf(S.len) < 0 ? 'on' : '') + '">' + (lensFor().indexOf(S.len) < 0 ? S.len + ' min' : 'Other') + '</button>';
    $$('#lens [data-len]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-len'); if (v === 'own') { $('#n-min').value = ''; UI.sheet('len'); setTimeout(function () { $('#n-min').focus(); }, 360); return; } S.len = +v; save(); renderHome(); }; });
    $('#deep-wrap').hidden = !!r && r.phase !== 'focus'; $('#deep').setAttribute('aria-checked', S.deep ? 'true' : 'false');
    var pomo = $('#pomo'); pomo.hidden = S.mode !== 'pomo';
    if (S.mode === 'pomo') { var round = r ? r.round : 0; pomo.innerHTML = Array.apply(null, Array(S.pn)).map(function (_, i) { return '<i class="' + (i < round ? 'on' : i === round && r ? 'now' : '') + '"></i>'; }).join(''); }
    var go = $('#go');
    if (!r) go.textContent = S.mode === 'watch' ? 'Start' : 'Start ' + (S.mode === 'pomo' ? S.pf : S.len) + ' minutes';
    else if (r.phase === 'focus') go.textContent = S.mode === 'watch' ? 'Finish' : 'Give up';
    else go.textContent = 'Skip break';
    go.className = 'ui-btn block' + (r && r.phase === 'focus' && S.mode !== 'watch' ? ' gray' : '');
    var pz = $('#pz'); pz.hidden = !(r && r.phase === 'focus'); pz.innerHTML = icon(r && r.hold ? 'play' : 'pause'); pz.setAttribute('aria-label', r && r.hold ? 'Carry on' : 'Pause');
    $('#brk-br').hidden = !(r && r.phase !== 'focus') || !UI.on('pomo');
    renderSndBtn(); syncSound();
    paint();
  }
  function todayLine() {
    var k = ymd(), m = S.sessions.filter(function (s) { return s.ok && ymd(new Date(s.t)) === k; }).reduce(function (a, s) { return a + s.mins; }, 0);
    return m ? hm(m) + ' today' + (S.goal ? ' of ' + hm(S.goal) : '') : 'Nothing yet today';
  }
  function paint() {
    var r = R(), now = Date.now(), frac = 0, txt, sub = '', id = r ? r.plant : S.plant, stage = 0, dead = false;
    if (!r) {
      txt = S.mode === 'watch' ? '0:00' : mmss((S.mode === 'pomo' ? S.pf : S.len) * MIN); sub = S.mode === 'watch' ? 'Counts up until you finish' : S.mode === 'pomo' ? S.pn + ' rounds of ' + S.pf + ', with breaks' : 'Tap the plant to choose another';
      var tk0 = curTask(); if (tk0 && tk0.est) { var st0 = taskStats(tk0.id); sub = st0.n >= tk0.est ? 'All ' + tk0.est + ' planned sessions done' : 'Session ' + (st0.n + 1) + ' of ' + tk0.est + ' for this task'; }
    }
    else {
      var el = (r.paused || r.hold || now) - r.start;
      if (r.phase !== 'focus') { var left = r.end - (r.paused || now); txt = mmss(left); frac = 1 - left / (r.end - r.start); sub = r.phase === 'long' ? 'Long break. Stretch, drink some water.' : 'Short break. Look away from the screen.'; stage = 4; }
      else if (S.mode === 'watch') { txt = mmss(el); frac = Math.min(1, el / (60 * MIN)); stage = Math.min(4, Math.floor(el / (10 * MIN)) + 1); sub = 'Growing. Finish whenever you like.'; }
      else { var left2 = r.end - (r.hold || now); txt = mmss(left2); frac = 1 - left2 / (r.end - r.start); stage = Math.min(4, Math.floor(frac * 4) + 1); sub = S.mode === 'pomo' ? 'Round ' + (r.round + 1) + ' of ' + S.pn : 'Stay with it. Your ' + plantOf(id)[1].toLowerCase() + ' is growing.'; }
    }
    if (r && r.hold && r.phase === 'focus') sub = S.deep && S.mode !== 'watch' ? 'Paused. Back within ' + mmss(Math.max(0, HOLD - (now - r.hold))) + ' or it wilts.' : 'Paused. Tap play to carry on.';
    $('#time').textContent = txt; $('#sub').textContent = sub;
    $('#ringb').style.strokeDashoffset = (C * (1 - Math.max(0, Math.min(1, frac)))).toFixed(2);
    var key = id + stage + dead; if ($('#plant')._k !== key) { $('#plant').innerHTML = plant(id, r ? stage : 4, dead, true); $('#plant')._k = key; }
    if (r && r.hold && r.phase === 'focus' && S.deep && S.mode !== 'watch' && now - r.hold > HOLD) { finishSession(r, false, Math.max(1, Math.floor((r.hold - r.start) / MIN)), 'You paused for more than 5 minutes.'); return; }
    if (r && S.mode !== 'watch' && !r.paused && !r.hold && now >= r.end) finishPhase();
  }
  function startTick() { clearInterval(tick); tick = setInterval(function () { if (R()) paint(); }, 1000); }
  $('#go').onclick = function () {
    var r = R();
    if (!r) {
      var mins = S.mode === 'pomo' ? S.pf : S.len, now = Date.now();
      S.run = { phase: 'focus', start: now, t0: now, end: S.mode === 'watch' ? 0 : now + mins * MIN, round: 0, mins: mins, tag: S.tag, plant: S.plant, task: curTask() ? S.task : '' };
      save(); renderHome(); startTick(); unlockAudio(); return;
    }
    if (r.phase === 'focus') {
      if (S.mode === 'watch') { var m = Math.floor(((r.hold || Date.now()) - r.start) / MIN); finishSession(r, m >= 1, Math.max(1, m), m < 1 ? 'Under a minute isn\\'t saved' : ''); return; }
      giveUp(); return;
    }
    nextFocus(r); // skip the break
  };
  function giveUp() {
    var r = R(), m = Math.max(1, Math.floor(((r.hold || Date.now()) - r.start) / MIN));
    finishSession(r, false, m, 'You stopped after ' + hm(m) + '.');
  }
  function finishPhase() {
    var r = R();
    if (r.phase === 'focus') {
      chime();
      var s = record(r, true, r.mins);
      if (S.mode === 'pomo') {
        var long = (r.round + 1) % S.pn === 0, b = long ? S.pl : S.pb;
        S.run = { phase: long ? 'long' : 'break', start: Date.now(), end: Date.now() + b * MIN, round: r.round + 1, mins: r.mins, tag: r.tag, plant: r.plant, last: s.id, task: r.task || '' };
        save(); renderHome(); showDone(s, true); if (!S.auto) { S.run.paused = Date.now(); save(); paint(); }
        return;
      }
      S.run = null; save(); clearInterval(tick); renderHome(); showDone(s, false);
    } else { chime(); nextFocus(r); }
  }
  function nextFocus(r) {
    var round = r.round % S.pn === 0 && r.phase === 'long' ? 0 : r.round;
    var tkn = r.task && taskOf(r.task) && !taskOf(r.task).done ? r.task : '';
    S.run = { phase: 'focus', start: Date.now(), t0: Date.now(), end: Date.now() + S.pf * MIN, round: round, mins: S.pf, tag: r.tag, plant: r.plant, task: tkn };
    save(); UI.close('done'); renderHome(); startTick();
  }
  function record(r, ok, mins) { var s = { id: uid(), t: r.t0 || r.start, mins: mins, plan: r.mins, tag: r.tag, plant: r.plant, ok: ok }; if (r.task) s.task = r.task; S.sessions.push(s); return s; }
  $('#pz').onclick = function () {
    var r = R(); if (!r || r.phase !== 'focus') return;
    if (r.hold) { var gap = Date.now() - r.hold; r.start += gap; if (r.end) r.end += gap; r.hold = 0; } else r.hold = Date.now();
    save(); renderHome(); startTick();
  };
  function finishSession(r, ok, mins, why) {
    var s = record(r, ok, mins); S.run = null; save(); clearInterval(tick); renderHome();
    showDone(s, false, why);
  }
  function showDone(s, pomo, why) {
    var p = plantOf(s.plant), ok = s.ok;
    $('#d-art').innerHTML = plant(s.plant, ok ? 4 : 2, !ok);
    $('#d-title').textContent = ok ? 'You grew a ' + p[1].toLowerCase() + '.' : 'Your ' + p[1].toLowerCase() + ' wilted.';
    var next = PLANTS.filter(function (x) { return !unlocked(x); })[0];
    var what = UI.on('tags') ? tagOf(s.tag).name.toLowerCase() : 'focus', stk = streak();
    $('#d-text').textContent = ok ? hm(s.mins) + ' of ' + what + '. ' + todayLine() + (stk > 1 ? ', ' + stk + ' days in a row' : '') + '.' + (next ? ' ' + hm(Math.ceil((next[2] - totalH()) * 60)) + ' more grows a ' + next[1].toLowerCase() + '.' : '') : (why || '') + ' It happens: the next one counts.';
    $('#d-note').value = s.note || ''; $('#d-note').oninput = function () { var v = this.value.trim(); if (v) s.note = v.slice(0, 120); else delete s.note; save(); };
    var dk = s.task ? taskOf(s.task) : null, dt = $('#d-task'); dt.hidden = !dk || !UI.on('tasks');
    if (dk) {
      var paintDT = function () { var st = taskStats(dk.id); dt.className = 'fo-dtask' + (dk.done ? ' on' : ''); dt.innerHTML = '<span class="c">' + (dk.done ? icon('check') : '') + '</span><span style="min-width:0"><b>' + esc(dk.title) + '</b><small>' + (dk.done ? 'Done' : esc(taskLine(dk, st))) + '</small></span><span class="lb">' + (dk.done ? 'Undo' : 'Mark done') + '</span>'; };
      paintDT(); dt.onclick = function () { dk.done = !dk.done; dk.doneAt = dk.done ? Date.now() : 0; if (dk.done && S.task === dk.id) S.task = ''; save(); paintDT(); renderHome(); };
    }
    var acts = '';
    if (pomo && R()) acts = '<button class="ui-btn block" type="button" id="d-break">' + (R().paused ? 'Start ' + (R().phase === 'long' ? 'long ' : '') + 'break' : 'Break running') + '</button><button class="ui-btn gray block" type="button" id="d-skip">Skip the break</button>';
    else acts = '<button class="ui-btn block" type="button" id="d-again">Again: ' + hm(s.plan || s.mins) + '</button>' + (ok ? '' : '');
    if (UI.on('tags')) acts += '<button class="ui-btn plain block" type="button" id="d-tag">Not ' + tagOf(s.tag).name.toLowerCase() + '? Change tag</button>';
    if (UI.on('pomo')) acts += '<button class="ui-btn plain block" type="button" id="d-breathe">Breathe for a minute</button>';
    $('#d-acts').innerHTML = acts;
    var b = $('#d-break'); if (b) b.onclick = function () { var r = R(); if (r && r.paused) { var gap = Date.now() - r.paused; r.start += gap; r.end += gap; r.paused = 0; save(); } UI.close('done'); renderHome(); startTick(); };
    var k = $('#d-skip'); if (k) k.onclick = function () { nextFocus(R()); };
    var a = $('#d-again'); if (a) a.onclick = function () { UI.close('done'); if (S.mode === 'timer') S.len = s.plan || s.mins; save(); setTimeout(function () { $('#go').click(); }, 360); };
    var dtg = $('#d-tag'); if (dtg) dtg.onclick = function () { tagFor = s; openTags(); };
    var dbr = $('#d-breathe'); if (dbr) dbr.onclick = function () { openBreathe(); };
    UI.sheet('done');
  }
  $('#d-close').onclick = function () { UI.close('done'); renderHome(); };

  // leaving the app while the plant grows: it wilts after 10 seconds away, if they asked for that
  var away = 0;
  document.addEventListener('visibilitychange', function () {
    var r = R(); if (!r) return;
    if (document.hidden) { away = Date.now(); return; }
    var gone = away ? Date.now() - away : 0; away = 0;
    if (r.phase === 'focus' && S.deep && S.mode !== 'watch' && !r.hold && gone > 10000 && Date.now() < r.end) { finishSession(r, false, Math.max(1, Math.floor((Date.now() - r.start) / MIN)), 'You left the app.'); return; }
    paint();
  });
  $('#deep').onclick = function () { S.deep = !S.deep; save(); renderHome(); UI.toast(S.deep ? 'Leaving the app will wilt your plant.' : 'Your plant keeps growing if you leave.'); };
  $$('#mode [data-v]').forEach(function (b) { b.onclick = function () { if (R()) return; S.mode = b.getAttribute('data-v'); save(); renderHome(); }; });
  $('#plant').onclick = function () { if (R()) return; renderPlants(); UI.push('gdn'); renderGarden(); setTimeout(function () { var el = $('#g-plants'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 420); };
  $('#n-cancel').onclick = function () { UI.close('len'); };
  $('#n-save').onclick = function () { var v = parseInt($('#n-min').value, 10); if (!(v >= 1 && v <= 240)) { UI.toast('Pick 1 to 240 minutes.'); return; } S.len = v; save(); UI.close('len'); renderHome(); };

  // a soft two-note chime, made by the phone
  var actx = null;
  function unlockAudio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') { var pr = actx.resume(); if (pr && pr.catch) pr.catch(function () { /* waits for a tap */ }); } } catch (e) { actx = null; } }
  function chime() { if (!S.sound || !actx) return; try { [[784, 0], [1047, .18]].forEach(function (n) { var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + n[1]; o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1.2); }); } catch (e) { /* no sound here */ } }


  /* ---------- sounds while you focus, made by the phone ---------- */
  var SNDS = [['off', 'Off', 'x', '#8e8e93'], ['rain', 'Rain', 'umbrella', '#3b7bf0'], ['forest', 'Forest', 'tree', '#2f8f5b'], ['cafe', 'Café', 'cup', '#a0673a'], ['stream', 'Stream', 'drop', '#0fa3b5'], ['fire', 'Fire', 'flame', '#f27a2b'], ['white', 'White noise', 'cloud', '#7a8aa0'], ['brown', 'Deep hum', 'moon', '#6a5acd']];
  var sndOf = function (id) { return SNDS.filter(function (x) { return x[0] === id; })[0] || SNDS[0]; };
  var SN = { bus: null, cur: null, id: '', preview: false, ev: 0 };
  function noiseBuf(ctx, kind) {
    var n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, i;
    for (i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w * .5;
      else if (kind === 'brown' || kind === 'crackle') { last = (last + .02 * w) / 1.02; d[i] = last * (kind === 'crackle' ? 1.4 : 3.2); }
      else { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .1; b6 = w * .115926; }
    }
    if (kind === 'crackle') for (var c = 0; c < 52; c++) { var at = Math.floor(Math.random() * (n - 2000)), len = Math.floor(ctx.sampleRate * (c % 9 ? .002 + Math.random() * .006 : .018)), amp = c % 9 ? .2 + Math.random() * .6 : .9; for (var j = 0; j < len; j++) d[at + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (len / 4)); }
    return b;
  }
  function makeSound(ctx, id) {
    var nodes = [], src = ctx.createBufferSource();
    src.buffer = noiseBuf(ctx, id === 'white' ? 'white' : id === 'fire' ? 'crackle' : (id === 'brown' || id === 'cafe') ? 'brown' : 'pink'); src.loop = true; nodes.push(src);
    var chain = src, amp = ctx.createGain();
    var f = function (type, freq, q) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = freq; if (q) x.Q.value = q; chain.connect(x); chain = x; return x; };
    var lfo = function (rate, depth, param) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); nodes.push(o); };
    amp.gain.value = 1;
    if (id === 'rain') { f('highpass', 900); f('lowpass', 7000); amp.gain.value = .9; }
    else if (id === 'forest') { f('highpass', 300); var bp = f('bandpass', 900, .5); amp.gain.value = .5; lfo(.08, .22, amp.gain); lfo(.05, 300, bp.frequency); }
    else if (id === 'cafe') { f('lowpass', 900); var bp2 = f('bandpass', 450, .9); amp.gain.value = 1.4; lfo(.6, .22, amp.gain); lfo(.21, 120, bp2.frequency); }
    else if (id === 'stream') { f('highpass', 400); var b3 = f('bandpass', 1900, .6); amp.gain.value = 1.3; lfo(2.3, .18, amp.gain); lfo(.37, 500, b3.frequency); }
    else if (id === 'fire') { f('highpass', 110); f('lowpass', 5200); }
    else if (id === 'white') amp.gain.value = .35;
    else if (id === 'brown') { f('lowpass', 420); amp.gain.value = 1.1; }
    chain.connect(amp); src.start();
    var vol = ctx.createGain(); vol.gain.value = 0; amp.connect(vol);
    return { vol: vol, nodes: nodes };
  }
  // a bird now and then in the forest, a cup set down now and then in the cafe
  function chirp(ctx, out) {
    var t = ctx.currentTime + .02, n = 2 + Math.floor(Math.random() * 3), f0 = 2300 + Math.random() * 1500;
    for (var i = 0; i < n; i++) { var o = ctx.createOscillator(), g = ctx.createGain(), st = t + i * .13; o.type = 'sine'; o.frequency.setValueAtTime(f0, st); o.frequency.exponentialRampToValueAtTime(f0 * 1.45, st + .06); o.frequency.exponentialRampToValueAtTime(f0 * .9, st + .1); g.gain.setValueAtTime(0, st); g.gain.linearRampToValueAtTime(.05, st + .015); g.gain.exponentialRampToValueAtTime(.0008, st + .11); o.connect(g); g.connect(out); o.start(st); o.stop(st + .13); }
  }
  function clink(ctx, out) {
    var t = ctx.currentTime + .02, f0 = 2600 + Math.random() * 1400;
    [1, 2.76].forEach(function (k, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f0 * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i ? .012 : .035, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + .35); o.connect(g); g.connect(out); o.start(t); o.stop(t + .4); });
  }
  function wantSound() { var r = R(); return UI.on('sounds') && S.snd.id !== 'off' && (SN.preview || !!(r && r.phase === 'focus' && !r.hold)); }
  function syncSound() {
    var want = wantSound() ? S.snd.id : '';
    if (want === SN.id) return;
    stopSound(); if (!want) return;
    unlockAudio(); if (!actx) return;
    if (!SN.bus) { SN.bus = actx.createGain(); SN.bus.gain.value = S.snd.vol; SN.bus.connect(actx.destination); }
    try { SN.cur = makeSound(actx, want); } catch (e) { SN.cur = null; return; }
    SN.cur.vol.connect(SN.bus); SN.cur.vol.gain.setTargetAtTime(1, actx.currentTime, .6); SN.id = want;
    if (want === 'forest' || want === 'cafe') SN.ev = setInterval(function () { if (!SN.cur || !actx) return; if (Math.random() < (want === 'forest' ? .22 : .15)) (want === 'forest' ? chirp : clink)(actx, SN.cur.vol); }, 700);
  }
  function stopSound() {
    clearInterval(SN.ev); SN.ev = 0; var c = SN.cur; SN.cur = null; SN.id = ''; if (!c || !actx) return;
    try { c.vol.gain.cancelScheduledValues(actx.currentTime); c.vol.gain.setTargetAtTime(0, actx.currentTime, .4); } catch (e) { /* fine */ }
    setTimeout(function () { c.nodes.forEach(function (x) { try { x.stop(); } catch (e) { /* fine */ } }); try { c.vol.disconnect(); } catch (e) { /* fine */ } }, 2200);
  }
  function renderSndBtn() { var b = $('#snd-btn'); b.innerHTML = icon('speaker'); b.classList.toggle('on', S.snd.id !== 'off'); b.setAttribute('aria-label', S.snd.id === 'off' ? 'Sounds while you focus' : 'Sound while you focus: ' + sndOf(S.snd.id)[1]); }
  function openSounds() { SN.preview = true; paintSounds(); UI.sheet('snd', { onClose: function () { SN.preview = false; syncSound(); } }); syncSound(); }
  function paintSounds() {
    $('#sn-list').innerHTML = SNDS.map(function (x) { var on = S.snd.id === x[0]; return '<button type="button" class="fo-snd' + (on ? ' on' : '') + '" data-snd="' + x[0] + '" aria-pressed="' + on + '"><span class="ic" style="--c:' + x[3] + '">' + icon(x[2]) + '</span><b>' + x[1] + '</b></button>'; }).join('');
    $$('#sn-list [data-snd]').forEach(function (b) { b.onclick = function () { S.snd.id = b.getAttribute('data-snd'); save(); unlockAudio(); paintSounds(); syncSound(); renderSndBtn(); if (UI.top() === 'set') renderSet(); }; });
    $('#sn-vol').value = Math.round(S.snd.vol * 100);
  }
  $('#snd-btn').onclick = openSounds;
  $('#sn-vol').oninput = function () { S.snd.vol = +this.value / 100; save(); if (SN.bus && actx) SN.bus.gain.setTargetAtTime(S.snd.vol, actx.currentTime, .05); };
  $('#sn-done').onclick = function () { UI.close('snd'); SN.preview = false; syncSound(); };

  /* ---------- a minute of breathing: in for 4, out for 6 ---------- */
  var BR = { t0: 0, iv: 0 };
  function openBreathe() { UI.sheet('br', { onClose: stopBreathe }); BR.t0 = Date.now(); $('#br-o').classList.add('go'); clearInterval(BR.iv); BR.iv = setInterval(paintBreathe, 250); paintBreathe(); }
  function paintBreathe() {
    var e = (Date.now() - BR.t0) / 1000, left = 60 - e;
    if (left <= 0) { $('#br-say').textContent = 'Well done'; $('#br-left').textContent = 'Ready when you are.'; $('#br-o').classList.remove('go'); clearInterval(BR.iv); return; }
    $('#br-say').textContent = e % 10 < 4 ? 'Breathe in' : 'Breathe out'; $('#br-left').textContent = Math.ceil(left) + ' seconds left';
  }
  function stopBreathe() { clearInterval(BR.iv); $('#br-o').classList.remove('go'); }
  $('#br-done').onclick = function () { stopBreathe(); UI.close('br'); };
  $('#brk-br').onclick = openBreathe;

  /* ---------- tags ---------- */
  var tagFor = null;
  function openTags() { paintTags(); UI.sheet('tags'); }
  function paintTags() {
    var cur = tagFor ? tagFor.tag : S.tag;
    $('#t-tasks-sec').hidden = !!tagFor;
    $('#t-list').innerHTML = S.tags.map(function (t) { return '<button type="button" class="ui-chip' + (t.id === cur ? ' on' : '') + '" data-tg="' + t.id + '" aria-pressed="' + (t.id === cur) + '"><i style="background:' + t.color + '"></i>' + esc(t.name) + '</button>'; }).join('') + '<button type="button" class="ui-chip" id="t-new">' + icon('add') + 'New tag</button>';
    $$('#t-list [data-tg]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-tg'); if (tagFor) { tagFor.tag = id; } else { S.tag = id; if (R()) R().tag = id; var tk = curTask(); if (tk) tk.tag = id; } save(); paintTags(); renderHome(); }; });
    $('#t-new').onclick = function () { UI.close('tags'); setTimeout(function () { openTag(null); }, 300); };
    if (!tagFor) paintTasks();
  }
  function paintTasks() {
    var open = S.tasks.filter(function (t) { return !t.done; }), done = S.tasks.filter(function (t) { return t.done; }).sort(function (a, b) { return (b.doneAt || 0) - (a.doneAt || 0); }).slice(0, 5), tON = UI.on('tags');
    var row = function (t) { var tg = tagOf(t.tag), on = S.task === t.id && !t.done; return '<div class="fo-task' + (on ? ' on' : '') + (t.done ? ' done' : '') + '"><button type="button" class="ck" data-tkc="' + t.id + '" aria-label="' + (t.done ? 'Not done yet: ' : 'Mark done: ') + esc(t.title) + '"><span class="c">' + (t.done ? icon('check') : '') + '</span></button><button type="button" class="tx" data-tks="' + t.id + '" aria-pressed="' + on + '"><b>' + esc(t.title) + '</b><small>' + (tON ? '<i style="background:' + tg.color + '"></i>' : '') + '<span>' + (tON ? esc(tg.name) + ' \\u00b7 ' : '') + esc(taskLine(t, taskStats(t.id))) + '</span></small></button><button type="button" class="mo" data-tke="' + t.id + '" aria-label="Change ' + esc(t.title) + '">' + icon('more') + '</button></div>'; };
    $('#tk-list').innerHTML = (open.length ? open.map(row).join('') : '<p class="fo-tkempty">Add what you\\'re working on, then pick it before you start.</p>') + (curTask() ? '<button type="button" class="fo-notask" id="tk-none">No task for the next session</button>' : '') + (done.length ? '<div class="fo-th sm">Done</div>' + done.map(row).join('') : '');
    $$('#tk-list [data-tks]').forEach(function (b) { b.onclick = function () { var t = taskOf(b.getAttribute('data-tks')); if (!t) return; if (t.done) { t.done = false; t.doneAt = 0; S.task = t.id; } else S.task = S.task === t.id ? '' : t.id; if (S.task) { S.tag = t.tag; var r = R(); if (r && r.phase !== 'focus') r.task = t.id; } save(); paintTags(); renderHome(); }; });
    $$('#tk-list [data-tkc]').forEach(function (b) { b.onclick = function () { var t = taskOf(b.getAttribute('data-tkc')); if (!t) return; var was = S.task; t.done = !t.done; t.doneAt = t.done ? Date.now() : 0; if (t.done && S.task === t.id) S.task = ''; save(); paintTags(); renderHome(); if (t.done) UI.toast('Done: ' + short(t.title, 30), { undo: function () { t.done = false; t.doneAt = 0; S.task = was; save(); paintTags(); renderHome(); } }); }; });
    $$('#tk-list [data-tke]').forEach(function (b) { b.onclick = function () { openTask(taskOf(b.getAttribute('data-tke'))); }; });
    var nt = $('#tk-none'); if (nt) nt.onclick = function () { S.task = ''; save(); paintTags(); renderHome(); };
  }
  function addTask() {
    var v = $('#tk-new').value.trim().slice(0, 60); if (!v) { UI.need($('#tk-new'), 'Type a task first.'); return; }
    if (S.tasks.filter(function (t) { return !t.done; }).length >= 40) { UI.toast('That\\'s 40 tasks. Tick some off first.'); return; }
    var t = { id: uid(), title: v, tag: S.tag, est: 0, done: false, at: Date.now() }; S.tasks.push(t); S.task = t.id; $('#tk-new').value = ''; save(); paintTags(); renderHome();
  }
  $('#tk-add').onclick = addTask;
  $('#tk-new').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); addTask(); } };
  var K = null;
  function openTask(t) { if (!t) return; K = { t: t, est: t.est || 0, tag: t.tag }; $('#k-name').value = t.title; paintTask(); UI.sheet('task'); }
  function paintTask() {
    var each = S.mode === 'pomo' ? S.pf : S.len;
    $('#k-est').textContent = K.est ? String(K.est) : 'None'; $('#k-est-s').textContent = K.est ? 'About ' + hm(K.est * each) + ' of focus' : 'No plan yet';
    $('#k-tags').innerHTML = S.tags.map(function (g2) { return '<button type="button" class="ui-chip' + (g2.id === K.tag ? ' on' : '') + '" data-kt="' + g2.id + '" aria-pressed="' + (g2.id === K.tag) + '"><i style="width:10px;height:10px;border-radius:50%;background:' + g2.color + '"></i>' + esc(g2.name) + '</button>'; }).join('');
    $$('#k-tags [data-kt]').forEach(function (b) { b.onclick = function () { K.tag = b.getAttribute('data-kt'); paintTask(); }; });
    $('#k-less').disabled = K.est <= 0; $('#k-more').disabled = K.est >= 12;
  }
  $('#k-less').onclick = function () { K.est = Math.max(0, K.est - 1); paintTask(); };
  $('#k-more').onclick = function () { K.est = Math.min(12, K.est + 1); paintTask(); };
  $('#k-cancel').onclick = function () { UI.close('task'); };
  $('#k-save').onclick = function () { var v = $('#k-name').value.trim().slice(0, 60); if (!v) { UI.need($('#k-name'), 'Give the task a name.'); return; } K.t.title = v; K.t.est = K.est; K.t.tag = K.tag; if (S.task === K.t.id) S.tag = K.tag; save(); UI.close('task'); paintTags(); renderHome(); };
  $('#k-del').onclick = function () { var t = K.t, i = S.tasks.indexOf(t), was = S.task; S.tasks.splice(i, 1); if (S.task === t.id) S.task = ''; save(); UI.close('task'); paintTags(); renderHome(); UI.toast('Deleted ' + short(t.title, 30), { undo: function () { S.tasks.splice(i, 0, t); S.task = was; save(); paintTags(); renderHome(); } }); };
  $('#tagbtn').onclick = function () { tagFor = null; openTags(); };
  $('#t-done').onclick = function () { UI.close('tags'); if (tagFor) { showDoneText(); tagFor = null; } };
  function showDoneText() { var s = tagFor; if (!s || !$('#done').classList.contains('is-open')) return; $('#d-tag').textContent = 'Not ' + tagOf(s.tag).name.toLowerCase() + '? Change tag'; }
  var G = null;
  function openTag(t) { G = { t: t || null, color: t ? t.color : COLORS[S.tags.length % COLORS.length] }; $('#g2-title').textContent = t ? 'Tag' : 'New tag'; $('#g2-name').value = t ? t.name : ''; $('#g2-del-wrap').hidden = !t || S.tags.length < 2; paintTagColors(); UI.sheet('tag'); if (!t) setTimeout(function () { $('#g2-name').focus(); }, 360); }
  function paintTagColors() { $('#g2-colors').innerHTML = COLORS.map(function (c) { return '<button type="button" data-c="' + c + '" class="' + (G.color === c ? 'on' : '') + '" style="background:' + c + '" aria-label="Colour"></button>'; }).join(''); $$('#g2-colors [data-c]').forEach(function (b) { b.onclick = function () { G.color = b.getAttribute('data-c'); paintTagColors(); }; }); }
  $('#g2-cancel').onclick = function () { UI.close('tag'); };
  $('#g2-save').onclick = function () {
    var n = $('#g2-name').value.trim().slice(0, 20); if (!n) { UI.toast('Name the tag first.'); return; }
    if (G.t) { G.t.name = n; G.t.color = G.color; } else { var t = { id: uid(), name: n, color: G.color }; S.tags.splice(S.tags.length - 1, 0, t); S.tag = t.id; }
    save(); UI.close('tag'); renderHome(); if (UI.top() === 'set') renderSet();
  };
  $('#g2-del').onclick = function () {
    var t = G.t, i = S.tags.indexOf(t), moved = S.sessions.filter(function (s) { return s.tag === t.id; }); S.tags.splice(i, 1);
    var other = S.tags[S.tags.length - 1]; moved.forEach(function (s) { s.tag = other.id; }); if (S.tag === t.id) S.tag = S.tags[0].id;
    save(); UI.close('tag'); renderHome(); renderSet();
    UI.toast('Deleted ' + t.name, { undo: function () { S.tags.splice(i, 0, t); moved.forEach(function (s) { s.tag = t.id; }); save(); renderHome(); renderSet(); } });
  };

  /* ---------- the garden ---------- */
  var per = 'week', perAt = ymd();
  function range() {
    var d = parse(perAt);
    if (per === 'day') return [perAt, perAt];
    if (per === 'week') { var mon = add(perAt, -((d.getDay() + 6) % 7)); return [mon, add(mon, 6)]; }
    if (per === 'month') return [ymd(new Date(d.getFullYear(), d.getMonth(), 1)), ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
    return [d.getFullYear() + '-01-01', d.getFullYear() + '-12-31'];
  }
  function inRange(s) { var k = ymd(new Date(s.t)), r = range(); return k >= r[0] && k <= r[1]; }
  function shifted(n) { var d = parse(perAt); if (per === 'day') d.setDate(d.getDate() + n); else if (per === 'week') d.setDate(d.getDate() + 7 * n); else if (per === 'month') d.setMonth(d.getMonth() + n, 1); else d.setFullYear(d.getFullYear() + n, 0, 1); return d; }
  function stepPer(n) { var k = ymd(shifted(n)); if (k > ymd()) k = ymd(); perAt = k; renderGarden(); }
  $('#g-prev').onclick = function () { stepPer(-1); };
  $('#g-next').onclick = function () { stepPer(1); };
  function renderGarden() {
    $$('#g-per [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === per); });
    var r = range(), list = S.sessions.filter(inRange), ok = list.filter(function (s) { return s.ok; }), mins = ok.reduce(function (a, s) { return a + s.mins; }, 0), tON = UI.on('tags');
    $('#g-total').textContent = hm(mins);
    $('#g-range').textContent = per === 'day' ? dayName(r[0]) : per === 'year' ? r[0].slice(0, 4) : per === 'month' ? parse(r[0]).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : parse(r[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' to ' + parse(r[1]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    $('#g-prev').innerHTML = icon('back'); $('#g-next').innerHTML = icon('forward'); $('#g-next').disabled = r[1] >= ymd();
    var was = perAt; perAt = ymd(shifted(-1)); var pr = range(); perAt = was;
    var pm = S.sessions.filter(function (s) { var k = ymd(new Date(s.t)); return s.ok && k >= pr[0] && k <= pr[1]; }).reduce(function (a, s) { return a + s.mins; }, 0), diff = mins - pm, word = { day: 'the day before', week: 'the week before', month: 'the month before', year: 'the year before' }[per];
    $('#g-cmp').textContent = !mins && !pm ? '' : diff === 0 ? 'Same as ' + word : hm(Math.abs(diff)) + (diff > 0 ? ' more than ' : ' less than ') + word;
    $('#g-sub').textContent = Math.round(totalH() * 10) / 10 + ' hours grown in all';
    $('#g-garden').innerHTML = island(list.slice().sort(function (a, b) { return a.t - b.t; }));
    var wilted = list.length - ok.length, avg = ok.length ? mins / ok.length : 0, longest = ok.reduce(function (a, s) { return Math.max(a, s.mins); }, 0), byDay = {};
    ok.forEach(function (s) { var k = ymd(new Date(s.t)); byDay[k] = (byDay[k] || 0) + s.mins; });
    var best = Object.keys(byDay).reduce(function (a, k) { return Math.max(a, byDay[k]); }, 0), stk = streak();
    $('#g-figs').innerHTML = fig(ok.length, 'grown') + fig(wilted, 'wilted') + fig(hm(avg), 'average session') + fig(hm(longest), 'longest session') + (per === 'day' ? fig((S.goal ? Math.round(mins / S.goal * 100) : 0) + '%', 'of your daily goal') : fig(hm(best), 'best day')) + fig(stk, stk === 1 ? 'day in a row' : 'days in a row');
    var items = [], k, partsFor = function (ss, div) { if (!tON) return null; var by = {}; ss.forEach(function (s) { by[s.tag] = (by[s.tag] || 0) + s.mins; }); return S.tags.filter(function (t) { return by[t.id]; }).map(function (t) { return { v: by[t.id] / (div || 1), color: t.color }; }); }, sum = function (ss) { return ss.reduce(function (a, s) { return a + s.mins; }, 0); };
    if (per === 'day') { for (var h = 6; h < 24; h += 2) { var hh = h, ss = ok.filter(function (s) { var x = new Date(s.t).getHours(); return x >= hh && x < hh + 2; }); items.push({ label: h + '', v: sum(ss), parts: partsFor(ss) }); } $('#g-bars-t').textContent = 'Through the day'; }
    else if (per === 'year') { for (var m = 0; m < 12; m++) { var mm = m, ss2 = ok.filter(function (s) { return new Date(s.t).getMonth() === mm; }); items.push({ label: 'JFMAMJJASOND'[m], v: sum(ss2) / 60, parts: partsFor(ss2, 60) }); } $('#g-bars-t').textContent = 'Each month'; }
    else { k = r[0]; while (k <= r[1]) { var kk = k, ss3 = ok.filter(function (s) { return ymd(new Date(s.t)) === kk; }); items.push({ label: per === 'week' ? parse(k).toLocaleDateString('en-GB', { weekday: 'narrow' }) : String(parse(k).getDate()), v: sum(ss3), parts: partsFor(ss3), cls: k === ymd() ? 'now' : '' }); k = add(k, 1); } $('#g-bars-t').textContent = 'Each day'; }
    UI.bars($('#g-bars'), { items: items, height: 130, goal: per === 'week' || per === 'month' ? S.goal : 0, goalLabel: 'Goal ' + hm(S.goal), fmt: per === 'year' ? function (v) { return Math.round(v) + 'h'; } : hm });
    var days = per === 'week' || per === 'month' ? items.filter(function (x) { return x.v >= S.goal; }).length : 0;
    $('#g-bars-s').textContent = per === 'week' || per === 'month' ? days + ' ' + (days === 1 ? 'day' : 'days') + ' at your goal' : '';
    renderWhen(r);
    var byTag = {}; ok.forEach(function (s) { byTag[s.tag] = (byTag[s.tag] || 0) + s.mins; });
    var tl = Object.keys(byTag).sort(function (a, b) { return byTag[b] - byTag[a]; });
    $('#g-tagbar').innerHTML = tl.map(function (t) { return '<i style="width:' + (byTag[t] / (mins || 1) * 100) + '%;background:' + tagOf(t).color + '"></i>'; }).join('');
    $('#g-tagbar').hidden = !tl.length;
    $('#g-tags').innerHTML = tl.length ? tl.map(function (t) { return '<div><i style="background:' + tagOf(t).color + '"></i><span>' + esc(tagOf(t).name) + '</span><b>' + hm(byTag[t]) + ' \\u00b7 ' + Math.round(byTag[t] / mins * 100) + '%</b></div>'; }).join('') : '<p class="fo-note" style="padding:0">Your tags show here once you finish a session.</p>';
    var hrs = [0, 0, 0, 0], all = S.sessions.filter(function (s) { return s.ok; });
    all.forEach(function (s) { var x = new Date(s.t).getHours(); hrs[x < 12 ? 0 : x < 17 ? 1 : x < 21 ? 2 : 3] += s.mins; });
    UI.bars($('#g-hours'), { items: [{ label: 'Morning', v: hrs[0] }, { label: 'Afternoon', v: hrs[1] }, { label: 'Evening', v: hrs[2] }, { label: 'Late', v: hrs[3] }], height: 110, fmt: hm });
    var bi = hrs.indexOf(Math.max.apply(null, hrs)); $('#g-hours-s').textContent = all.length ? 'Most in the ' + ['morning', 'afternoon', 'evening', 'late evening'][bi] : '';
    renderList(list);
    renderPlants();
  }
  // the garden as a small island, the way Forest shows a day or a week: one plant for each session, on its own square
  function island(list) {
    var k = list.length, N = Math.max(3, Math.min(7, Math.ceil(Math.sqrt(k)))), cap = N * N, shown = list.slice(-cap), more = k > cap;
    var W = 340, cx = W / 2, IW = Math.min(300, 140 + N * 26), TW = IW / N, TH = TW / 2, D = 22, T = Math.round(TW * 1.4 + (k ? 16 : 70)), H = Math.round(T + IW / 2 + D + (more ? 46 : 22));
    var midY = T + IW / 4, botY = T + IW / 2, L = cx - IW / 2, Rr = cx + IW / 2, f = function (v) { return (+v).toFixed(1); }, i, j;
    var o = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (k ? k + (k === 1 ? ' plant' : ' plants') : 'An empty garden') + '">' + cloud(44, 30, 1) + cloud(288, 20 + (N % 3) * 8, .8);
    o += '<ellipse cx="' + cx + '" cy="' + f(botY + D + 8) + '" rx="' + f(IW * .42) + '" ry="8" fill="#1f3b26" opacity=".12"/>';
    o += '<path d="M' + f(L) + ' ' + f(midY) + 'L' + cx + ' ' + f(botY) + 'V' + f(botY + D) + 'L' + f(L) + ' ' + f(midY + D) + 'z" fill="#a8754a"/>';
    o += '<path d="M' + cx + ' ' + f(botY) + 'L' + f(Rr) + ' ' + f(midY) + 'V' + f(midY + D) + 'L' + cx + ' ' + f(botY + D) + 'z" fill="#8a5d38"/>';
    o += '<path d="M' + f(L) + ' ' + f(midY + 13) + 'L' + cx + ' ' + f(botY + 13) + 'L' + f(Rr) + ' ' + f(midY + 13) + '" stroke="#5d3c22" stroke-width="1.6" fill="none" opacity=".25"/>';
    o += '<path d="M' + f(L) + ' ' + f(midY) + 'L' + cx + ' ' + f(botY) + 'v6L' + f(L) + ' ' + f(midY + 6) + 'z" fill="#6fb153"/><path d="M' + cx + ' ' + f(botY) + 'L' + f(Rr) + ' ' + f(midY) + 'v6L' + cx + ' ' + f(botY + 6) + 'z" fill="#5c9b44"/>';
    for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var x0 = cx + (i - j) * TW / 2, y0 = T + (i + j) * TH / 2; o += '<path d="M' + f(x0) + ' ' + f(y0) + 'l' + f(TW / 2) + ' ' + f(TH / 2) + 'l' + f(-TW / 2) + ' ' + f(TH / 2) + 'l' + f(-TW / 2) + ' ' + f(-TH / 2) + 'z" fill="' + ((i + j) % 2 ? '#8acd6b' : '#96d576') + '"/>'; }
    var spots = [], seed = N * 97 + 13; for (i = 0; i < N; i++) for (j = 0; j < N; j++) spots.push([i, j]);
    for (var q = spots.length - 1; q > 0; q--) { seed = (seed * 9301 + 49297) % 233280; var r2 = seed % (q + 1), tmp = spots[q]; spots[q] = spots[r2]; spots[r2] = tmp; }
    var items = shown.map(function (s, n) { return { s: s, i: spots[n][0], j: spots[n][1] }; });
    spots.slice(shown.length).forEach(function (sp) { var h = (sp[0] * 7 + sp[1] * 13 + N) % 5; if (h < 2) items.push({ i: sp[0], j: sp[1], deco: h }); });
    items.sort(function (a, b) { return (a.i + a.j) - (b.i + b.j) || a.i - b.i; });
    items.forEach(function (it) {
      var x = cx + (it.i - it.j) * TW / 2, y = T + (it.i + it.j + 1) * TH / 2;
      if (it.s) { var sc = TW / 118 * (.86 + .3 * Math.min(1, it.s.mins / 90)); o += '<g transform="translate(' + f(x - 100 * sc) + ' ' + f(y - 143 * sc) + ') scale(' + sc.toFixed(3) + ')">' + plant(it.s.plant, it.s.ok ? 4 : 2, !it.s.ok, false, true) + '</g>'; }
      else if (it.deco === 0) { var u2 = TW / 40; o += '<path d="M' + f(x - 4 * u2) + ' ' + f(y + 1) + 'l' + f(-1.6 * u2) + ' ' + f(-6 * u2) + 'M' + f(x) + ' ' + f(y + 1) + 'v' + f(-8 * u2) + 'M' + f(x + 4 * u2) + ' ' + f(y + 1) + 'l' + f(1.6 * u2) + ' ' + f(-6 * u2) + '" stroke="#5c9b44" stroke-width="' + f(1.6 * u2) + '" stroke-linecap="round"/>'; }
      else o += '<ellipse cx="' + f(x) + '" cy="' + f(y + 1) + '" rx="' + f(TW * .13) + '" ry="' + f(TW * .075) + '" fill="#b4aca0"/><ellipse cx="' + f(x - TW * .03) + '" cy="' + f(y - TW * .015) + '" rx="' + f(TW * .065) + '" ry="' + f(TW * .035) + '" fill="#d3cdc3"/>';
    });
    o += '</svg>';
    return (k ? '' : '<p class="none">Nothing planted ' + (per === 'day' ? 'on this day' : 'this ' + per) + ' yet. Each session you finish grows here.</p>') + o + (more ? '<p class="more">Your latest ' + cap + ' of ' + k + ' plants</p>' : '');
  }
  function cloud(x, y, sc) { return '<g class="fo-cl" fill="#fff" opacity=".85" transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><ellipse cx="0" cy="8" rx="26" ry="9"/><circle cx="-8" cy="2" r="10"/><circle cx="8" cy="0" r="12"/></g>'; }
  // a row of the day for each day: when each session started and how long it ran
  function renderWhen(r) {
    var sec = $('#g-when-sec'); sec.hidden = per !== 'day' && per !== 'week'; if (sec.hidden) return;
    var days = [], k = r[0], first = 1440, last = -1, tON = UI.on('tags'); while (k <= r[1]) { days.push(k); k = add(k, 1); }
    $('#g-when').innerHTML = '<div class="fo-when">' + days.map(function (d) {
      var ss = S.sessions.filter(function (s) { return ymd(new Date(s.t)) === d; });
      return '<div class="fo-wr"><span class="d">' + parse(d).toLocaleDateString('en-GB', { weekday: 'short' }) + '</span><span class="tr">' + ss.map(function (s) { var st = new Date(s.t), m0 = st.getHours() * 60 + st.getMinutes(); first = Math.min(first, m0); last = Math.max(last, Math.min(1439, m0 + s.mins)); return '<i style="left:' + (m0 / 14.4).toFixed(2) + '%;width:' + Math.max(.6, Math.min(1440 - m0, s.mins) / 14.4).toFixed(2) + '%;background:' + (s.ok ? (tON ? tagOf(s.tag).color : 'var(--accent)') : 'var(--fill2)') + '"></i>'; }).join('') + '</span></div>';
    }).join('') + '<div class="fo-wx"><span></span><span class="ax"><b>0</b><b>6</b><b>12</b><b>18</b><b>24</b></span></div></div>';
    var hh = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
    $('#g-when-s').textContent = last >= 0 ? hh(first) + ' to ' + hh(last) : '';
  }
  // every session, newest first, day by day: tap to change it, swipe to delete it
  function renderList(list) {
    var all = list.slice().sort(function (a, b) { return b.t - a.t; }), shown = all.slice(0, 40), tON = UI.on('tags'), kON = UI.on('tasks'), html = '', last = '';
    if (!shown.length) { $('#g-list').innerHTML = '<p class="fo-note">No sessions ' + (per === 'day' ? 'on this day' : 'this ' + per) + '. Forgot to start the timer? Tap Add.</p>'; return; }
    shown.forEach(function (s) {
      var d = ymd(new Date(s.t)); if (d !== last) { html += (last ? '</div>' : '') + '<div class="fo-dh' + (last ? '' : ' first') + '">' + esc(dayName(d)) + '</div><div class="fo-sday">'; last = d; }
      var st = new Date(s.t), en = new Date(s.t + s.mins * MIN), tk = kON && s.task ? taskOf(s.task) : null, tg = tagOf(s.tag), bits = [];
      if (tON) bits.push(esc(tg.name)); if (tk) bits.push(esc(tk.title)); if (!s.ok) bits.push('wilted');
      html += '<div class="ui-swipe" data-id="' + s.id + '"><button class="ui-swipe-act" type="button">Delete</button><button type="button" class="ui-swipe-row fo-srow" data-es="' + s.id + '"><span class="pi">' + plant(s.plant, s.ok ? 4 : 2, !s.ok) + '</span><span class="m"><b>' + hhmm(st) + '\\u2013' + hhmm(en) + '</b>' + (bits.length ? '<small>' + (tON ? '<i style="background:' + tg.color + '"></i>' : '') + '<span>' + bits.join(' \\u00b7 ') + '</span></small>' : '') + (s.note ? '<em>' + esc(s.note) + '</em>' : '') + '</span><span class="v">' + hm(s.mins) + '</span></button></div>';
    });
    html += '</div>' + (all.length > 40 ? '<p class="fo-note" style="margin-top:10px">The latest 40 of ' + all.length + '.</p>' : '');
    $('#g-list').innerHTML = html;
    $$('#g-list .ui-swipe').forEach(function (w) { UI.swipeRow(w, function () { delSession(w.getAttribute('data-id')); }); });
    $$('#g-list [data-es]').forEach(function (b) { b.onclick = function () { openSes(S.sessions.filter(function (x) { return x.id === b.getAttribute('data-es'); })[0]); }; });
  }
  function delSession(id) {
    var i = -1; S.sessions.forEach(function (x, n) { if (x.id === id) i = n; }); if (i < 0) return;
    var s = S.sessions.splice(i, 1)[0]; save(); renderGarden(); renderHome();
    UI.toast('Session deleted', { undo: function () { S.sessions.splice(i, 0, s); save(); renderGarden(); renderHome(); } });
  }
  // change a session, or add one they forgot to time
  var E = null;
  function openSes(s) {
    E = s ? { s: s, add: false, mins: s.mins, tag: s.tag, task: s.task || '' } : { s: null, add: true, mins: S.mode === 'pomo' ? S.pf : S.len, tag: S.tag, task: curTask() ? S.task : '' };
    $('#e-title').textContent = E.add ? 'Add a session' : 'Session';
    $('#e-when').hidden = !E.add; $('#e-head').hidden = E.add; $('#e-del-w').hidden = E.add;
    if (E.add) { var st = new Date(Date.now() - E.mins * MIN); $('#e-day').value = ymd(st); $('#e-day').max = ymd(); $('#e-time').value = hhmm(st); }
    else { var st2 = new Date(s.t); $('#e-head').innerHTML = '<span class="pi">' + plant(s.plant, s.ok ? 4 : 2, !s.ok) + '</span><span><b>' + esc(dayName(ymd(st2))) + ', ' + hhmm(st2) + '</b><small>' + (s.ok ? 'Grew a ' + plantOf(s.plant)[1].toLowerCase() : 'Wilted') + '</small></span>'; }
    $('#e-note').value = s ? s.note || '' : '';
    paintSes(); UI.sheet('ses');
  }
  function paintSes() {
    $('#e-min').textContent = hm(E.mins);
    $('#e-tags').innerHTML = S.tags.map(function (g2) { return '<button type="button" class="ui-chip' + (g2.id === E.tag ? ' on' : '') + '" data-et2="' + g2.id + '" aria-pressed="' + (g2.id === E.tag) + '"><i style="width:10px;height:10px;border-radius:50%;background:' + g2.color + '"></i>' + esc(g2.name) + '</button>'; }).join('');
    var tl = S.tasks.filter(function (t) { return !t.done || t.id === E.task; });
    $('#e-tasks').innerHTML = '<button type="button" class="ui-chip' + (!E.task ? ' on' : '') + '" data-ek="" aria-pressed="' + !E.task + '">None</button>' + tl.map(function (t) { return '<button type="button" class="ui-chip' + (t.id === E.task ? ' on' : '') + '" data-ek="' + t.id + '" aria-pressed="' + (t.id === E.task) + '">' + esc(short(t.title, 26)) + '</button>'; }).join('');
    $$('#e-tags [data-et2]').forEach(function (b) { b.onclick = function () { E.tag = b.getAttribute('data-et2'); paintSes(); }; });
    $$('#e-tasks [data-ek]').forEach(function (b) { b.onclick = function () { E.task = b.getAttribute('data-ek'); var t = taskOf(E.task); if (t) E.tag = t.tag; paintSes(); }; });
    $('#e-less').disabled = E.mins <= 1;
  }
  $('#e-less').onclick = function () { E.mins = Math.max(1, E.mins - 5); paintSes(); };
  $('#e-more').onclick = function () { E.mins = Math.min(480, E.mins + 5); paintSes(); };
  $('#e-cancel').onclick = function () { UI.close('ses'); };
  $('#e-save').onclick = function () {
    var note = $('#e-note').value.trim().slice(0, 120);
    if (E.add) {
      var dv = $('#e-day').value, tv = $('#e-time').value; if (!dv || !tv) { UI.need($(!dv ? '#e-day' : '#e-time'), 'Pick when it started.'); return; }
      var p1 = dv.split('-'), p2 = tv.split(':'), t = new Date(+p1[0], +p1[1] - 1, +p1[2], +p2[0], +p2[1]).getTime();
      if (t > Date.now()) { UI.need($('#e-time'), 'That hasn\\'t happened yet.'); return; }
      var s = { id: uid(), t: t, mins: E.mins, plan: E.mins, tag: E.tag, plant: S.plant, ok: true, added: true }; if (E.task) s.task = E.task; if (note) s.note = note;
      S.sessions.push(s); save(); UI.close('ses'); renderGarden(); renderHome();
      UI.toast('Added ' + hm(E.mins), { undo: function () { S.sessions = S.sessions.filter(function (x) { return x !== s; }); save(); renderGarden(); renderHome(); } });
      return;
    }
    var s2 = E.s; s2.mins = E.mins; s2.tag = E.tag; if (E.task) s2.task = E.task; else delete s2.task; if (note) s2.note = note; else delete s2.note;
    save(); UI.close('ses'); renderGarden(); renderHome();
  };
  $('#e-del').onclick = function () { var s = E.s; UI.close('ses'); delSession(s.id); };
  $('#g-add').onclick = function () { openSes(null); };
  function fig(b, s) { return '<div class="fo-fig"><b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>'; }
  function renderPlants() {
    var h = totalH();
    $('#g-pl-s').textContent = PLANTS.filter(unlocked).length + ' of ' + PLANTS.length;
    $('#g-plants').innerHTML = PLANTS.map(function (p) { var on = unlocked(p); return '<button type="button" class="fo-plant' + (on ? '' : ' lock') + (S.plant === p[0] ? ' on' : '') + '" data-pl="' + p[0] + '">' + plant(p[0], 4) + '<b>' + p[1] + '</b><small>' + (on ? (S.plant === p[0] ? 'Growing next' : 'Tap to grow') : hm(Math.ceil((p[2] - h) * 60)) + ' to go') + '</small></button>'; }).join('');
    $$('#g-plants [data-pl]').forEach(function (b) { b.onclick = function () { var p = plantOf(b.getAttribute('data-pl')); if (!unlocked(p)) { UI.toast('Focus ' + hm(Math.ceil((p[2] - totalH()) * 60)) + ' more to grow a ' + p[1].toLowerCase() + '.'); return; } S.plant = p[0]; save(); renderPlants(); renderHome(); UI.toast('Your next session grows a ' + p[1].toLowerCase() + '.'); }; });
  }
  $$('#g-per [data-v]').forEach(function (b) { b.onclick = function () { per = b.getAttribute('data-v'); perAt = ymd(); renderGarden(); }; });

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-pf').textContent = S.pf + ' min'; $('#st-pb').textContent = S.pb + ' min'; $('#st-pl').textContent = S.pl + ' min'; $('#st-pn').textContent = S.pn; $('#st-goal').textContent = hm(S.goal);
    $('#st-snd-v').textContent = sndOf(S.snd.id)[1]; $('#st-sound').setAttribute('aria-checked', S.sound ? 'true' : 'false'); $('#st-auto').setAttribute('aria-checked', S.auto ? 'true' : 'false');
    $('#st-tags').innerHTML = S.tags.map(function (t) { return '<button class="ui-row" type="button" data-et="' + t.id + '"><span style="width:14px;height:14px;border-radius:50%;background:' + t.color + ';flex:none"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(t.name) + '</span></span>' + icon('forward') + '</button>'; }).join('') + '<button class="ui-row" type="button" id="st-newtag"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">New tag</span></span></button>';
    $$('#st-tags [data-et]').forEach(function (b) { b.onclick = function () { openTag(tagOf(b.getAttribute('data-et'))); }; });
    $('#st-newtag').onclick = function () { openTag(null); };
  }
  var LIM = { pf: [5, 120], pb: [1, 30], pl: [5, 60], pn: [2, 8], goal: [30, 720] };
  $$('[data-st]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-st').split(':'), k = p[0], v = S[k] + Number(p[1]); S[k] = Math.max(LIM[k][0], Math.min(LIM[k][1], v)); save(); renderSet(); renderHome(); }; });
  $('#st-sound').onclick = function () { S.sound = !S.sound; save(); renderSet(); if (S.sound) { unlockAudio(); chime(); } };
  $('#st-auto').onclick = function () { S.auto = !S.auto; save(); renderSet(); };
  $('#st-snd').onclick = openSounds;
  $('#st-copy').onclick = function () {
    var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }, lines = ['Date,Time,Minutes,Tag,Task,Plant,Finished,Note'];
    S.sessions.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (s) { var tk = s.task ? taskOf(s.task) : null; lines.push([ymd(new Date(s.t)), hhmm(new Date(s.t)), s.mins, q(tagOf(s.tag).name), tk ? q(tk.title) : '', plantOf(s.plant)[1], s.ok ? 'yes' : 'no', s.note ? q(s.note) : ''].join(',')); });
    UI.copy(lines.join('\\n'), 'Copied ' + S.sessions.length + ' sessions');
  };
  $('#st-wipe').onclick = function () {
    var old = S.sessions, oldT = S.tasks, oldK = S.task; S.sessions = []; S.tasks = []; S.task = ''; S.run = null; save(); renderSet(); renderHome();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S.sessions = old; S.tasks = oldT; S.task = oldK; save(); renderSet(); renderHome(); } });
  };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-garden]').forEach(function (b) { b.innerHTML = '<svg class="ui-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8M12 13c0-3.5-2.6-6-6.5-6 0 3.6 2.6 6 6.5 6zM12 11c0-3.2 2.3-5.5 5.8-5.5 0 3.3-2.3 5.5-5.8 5.5zM7 21h10"/></svg>'; b.onclick = function () { if (R()) { UI.toast('Your garden opens when this session ends.'); return; } renderGarden(); UI.push('gdn'); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) return; if (to === 'gdn') renderGarden(); else renderHome(); UI.show(to); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  if (S.run) { if (S.run.phase === 'focus' && S.mode !== 'watch' && Date.now() > S.run.end) { /* finished while the app was closed */ } startTick(); }
  renderHome(); UI.show('home');
  if (S.run && S.mode !== 'watch' && Date.now() >= S.run.end && !S.run.paused) finishPhase();
})();
<\/script>
</body>
</html>
`;export{e as default};