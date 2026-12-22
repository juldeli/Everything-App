var e=`<!doctype html>
<!-- NAME: Running
IDEA: Running plans that coach you out loud: from your first run to a half marathon, one guided run at a time, with every run you do and how far you have come.
SHORT: Guided runs, couch to half
PALETTE: #0e1226, #ffc83d, #181d38, #ffffff, #7aa2ff
MODEL: NHS Couch to 5K, Nike Run Club, Runna, Strava, Runkeeper -->
<html lang="en" data-seed="#ffc83d" data-mood="dark" data-pin-dark="bg:#0e1226;surface:#181d38;surface2:#1f2546;fill:#232a4d;fill2:#2c345c;line:rgba(255,255,255,.1);ink:#ffffff;ink2:#a9b0d2;ink3:#727aa3;accent:#ffc83d;accent-soft:rgba(255,200,61,.16);accent-ink:#1a1400" data-corners="round" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0e1226">
<title>Running</title>
<script type="application/json" id="ui-features">
[
{
"id": "path",
"label": "Your plan at a glance",
"say": "Every week of the plan, with milestones",
"icon": "flag",
"hide": ".rn-sec:has(#path)"
},
{
"id": "prog",
"label": "Progress",
"say": "Time each week, your bests and medals",
"icon": "chart",
"hide": "[data-tab=prog]"
},
{
"id": "goal",
"label": "A goal each month",
"say": "Kilometres or runs, with a ring that fills",
"icon": "target",
"hide": "#g-goal-sec"
},
{
"id": "shoes",
"label": "Shoes",
"say": "How far each pair has gone, and when to change them",
"icon": "tag",
"hide": "#g-shoe-sec, #sv-shoe-w"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --run: #ffc83d; --walk: #7aa2ff; --warm: #2fd0c4; --fast: #ff5a4e; --night: #151a35; }
/* A night-time running look (0.42): deep blue page, yellow for running, blue for walking. */
.rn-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle { font-weight: 800; }
.rn-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 14px) var(--side) 0; }
.rn-top h1 { margin: 0; }
.rn-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.rn-rb { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: 0 0 0 .5px var(--line); }
.rn-rb:active { transform: scale(.9); transition-duration: 60ms; }
.rn-rb svg.ui-i { width: 21px; height: 21px; }
.rn-sec { margin-top: 28px; }
.rn-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 14px; }
.rn-sh h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -.01em; }
.rn-sh span { font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* the next run, on the night-blue band with its run drawn as a strip */
.rn-next { margin: 16px var(--side) 0; border-radius: 26px; background: linear-gradient(160deg, #262f63, #141a3a); box-shadow: 0 0 0 .5px rgba(255, 255, 255, .08), 0 20px 40px -24px #000; color: #fff; padding: 20px; position: relative; overflow: hidden; isolation: isolate; }
.rn-next .road { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
.rn-next .wk { display: flex; align-items: center; gap: 8px; font: 700 15px/20px var(--ui-font); color: var(--run); }
.rn-next .wk i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; opacity: .7; }
.rn-next h3 { margin: 6px 0 0; font: 800 28px/33px var(--ui-display); letter-spacing: -.02em; max-width: 92%; }
.rn-next p { margin: 6px 0 0; font: 500 15px/20px var(--ui-font); color: rgba(255, 255, 255, .78); max-width: 92%; }
.rn-strip { display: flex; gap: 2px; height: 10px; margin-top: 16px; border-radius: 5px; overflow: hidden; }
.rn-strip i { display: block; height: 100%; min-width: 2px; }
.rn-legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin-top: 10px; font: 500 13px/16px var(--ui-font); color: rgba(255, 255, 255, .72); }
.rn-legend span { display: inline-flex; align-items: center; gap: 6px; }
.rn-legend span::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
.rn-go { margin-top: 18px; display: flex; gap: 10px; }
.rn-go .ui-btn { flex: 1; background: var(--run); color: #1a1400; }
.rn-go .ui-btn.ghost { flex: none; background: rgba(255, 255, 255, .14); color: #fff; padding: 0 16px; }
.t-white { color: #fff; }

/* this week: the three runs */
.rn-week { margin: 0 var(--side); display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.rn-day { border-radius: 18px; background: var(--surface); padding: 12px; text-align: left; box-shadow: 0 0 0 .5px var(--line); display: flex; flex-direction: column; gap: 8px; min-height: 108px; }
.rn-day b { font: 700 15px/20px var(--ui-font); }
.rn-day small { font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.rn-day .ck { width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink3); margin-top: auto; }
.rn-day.done .ck { background: var(--good); color: #fff; }
.rn-day.now { box-shadow: 0 0 0 2px var(--accent); }
.rn-day.now .ck { background: var(--accent-soft); color: var(--accent); }
.rn-day .ck svg.ui-i { width: 18px; height: 18px; stroke-width: 2.6; }

/* the path of weeks */
.rn-path { margin: 0 var(--side); position: relative; padding: 4px 0 0; }
.rn-path::before { content: ""; position: absolute; left: 21px; top: 22px; bottom: 22px; width: 3px; border-radius: 2px; background: var(--fill); }
.rn-pw { position: relative; display: flex; align-items: center; gap: 14px; padding: 8px 0; }
.rn-pw .dot { width: 45px; height: 45px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink3); font: 800 15px/1 var(--ui-display); box-shadow: 0 0 0 .5px var(--line); z-index: 1; }
.rn-pw.done .dot { background: var(--run); color: #3d2e00; box-shadow: none; }
.rn-pw.now .dot { background: var(--accent); color: var(--accent-ink); box-shadow: 0 0 0 5px var(--accent-soft); }
.rn-pw .dot svg.ui-i { width: 22px; height: 22px; stroke-width: 2.6; }
.rn-pw .tx b { display: block; font: 700 17px/22px var(--ui-font); }
.rn-pw .tx small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.rn-flag { margin: 6px 0 6px 52px; display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 14px; border-radius: 8px; background: var(--run); color: #3d2e00; font: 800 13px/1 var(--ui-font); letter-spacing: .02em; position: relative; }
.rn-flag.off { background: var(--fill); color: var(--ink3); }
.rn-pips { display: flex; gap: 4px; margin-top: 5px; }
.rn-pips i { width: 18px; height: 5px; border-radius: 3px; background: var(--fill); }
.rn-pips i.on { background: var(--good); }

/* choosing a plan */
.rn-plans { display: grid; gap: 10px; margin: 0 var(--side); }
.rn-plan { display: flex; align-items: center; gap: 14px; text-align: left; padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: 0 0 0 .5px var(--line), 0 8px 20px -14px rgba(0, 0, 0, .25); }
.rn-plan:active { transform: scale(.98); transition-duration: 60ms; }
.rn-plan .tx { flex: 1; min-width: 0; }
.rn-plan b { display: block; font: 700 17px/22px var(--ui-font); }
.rn-plan small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.rn-badge { width: 54px; height: 60px; flex: none; }
.rn-plan.on { box-shadow: 0 0 0 2px var(--accent); }
.rn-hero-pick { margin: 16px var(--side) 18px; border-radius: 26px; background: linear-gradient(160deg, #262f63, #141a3a); color: #fff; padding: 22px 20px; position: relative; overflow: hidden; isolation: isolate; min-height: 150px; }
.rn-hero-pick .road { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; }
.rn-hero-pick h3 { margin: 0; font: 800 26px/31px var(--ui-display); letter-spacing: -.02em; max-width: 78%; }
.rn-hero-pick p { margin: 8px 0 0; font: 500 15px/20px var(--ui-font); color: rgba(255, 255, 255, .78); max-width: 72%; }
.rn-free { margin: 14px var(--side) 0; display: flex; gap: 10px; }
.rn-free .ui-btn { flex: 1; }

/* the guided run: a dark screen of its own */
#go { background: var(--night); color: #fff; }
#go .ui-scroll { display: flex; flex-direction: column; padding-bottom: 0; } /* the buttons have a foot of their own */
.rn-gtop { display: flex; align-items: center; justify-content: space-between; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.rn-gtop b { font: 700 17px/22px var(--ui-font); color: var(--run); display: inline-flex; align-items: center; gap: 8px; }
.rn-live { width: 8px; height: 8px; border-radius: 50%; background: #34d27b; box-shadow: 0 0 0 0 rgba(52, 210, 123, .6); animation: rn-live 1.6s ease-out infinite; }
.rn-live.off { background: #8b93b8; animation: none; }
@keyframes rn-live { 70% { box-shadow: 0 0 0 9px rgba(52, 210, 123, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 210, 123, 0); } }
.rn-figs3 { display: grid; grid-template-columns: repeat(3, 1fr); margin: 18px var(--side) 0; border-radius: 20px; background: rgba(255, 255, 255, .06); box-shadow: inset 0 0 0 .5px rgba(255, 255, 255, .08); }
.rn-figs3 div { padding: 12px 6px; text-align: center; }
.rn-figs3 div + div { box-shadow: inset .5px 0 0 rgba(255, 255, 255, .1); }
.rn-figs3 b { display: block; font: 800 24px/28px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.rn-figs3 small { display: block; font: 500 12px/16px var(--ui-font); color: rgba(255, 255, 255, .6); margin-top: 2px; }
.rn-route { display: block; width: 100%; height: 150px; border-radius: 18px; background: #11163a; margin-top: 6px; }
.rn-route.small { height: 40px; width: 40px; border-radius: 12px; margin: 0; }
@media (prefers-reduced-motion: reduce) { .rn-live { animation: none; } }
.rn-gtop button { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .12); color: #fff; }
.rn-dial { position: relative; width: min(330px, 84vw, 36vh); aspect-ratio: 1; margin: 12px auto 0; }
.rn-dial svg { width: 100%; height: 100%; display: block; overflow: visible; }
.rn-dial .mid { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.rn-dial .ph { font: 800 22px/26px var(--ui-display); letter-spacing: -.01em; }
.rn-dial .big { font: 800 64px/1 var(--ui-display); letter-spacing: -.04em; font-variant-numeric: tabular-nums; margin-top: 6px; }
.rn-dial .left { font: 500 15px/20px var(--ui-font); color: rgba(255, 255, 255, .7); margin-top: 8px; font-variant-numeric: tabular-nums; }
.rn-dial .marker { transition: transform 1s linear; transform-origin: 50% 50%; }
.rn-dial .sweep { transition: stroke-dashoffset 250ms linear; }
.rn-nextup { text-align: center; margin-top: 14px; font: 500 16px/21px var(--ui-font); color: rgba(255, 255, 255, .75); min-height: 21px; }
.rn-nextup b { color: #fff; }
.rn-gps { text-align: center; margin: 8px var(--side) 0; font: 500 14px/19px var(--ui-font); color: rgba(255, 255, 255, .7); }
.rn-gps:empty { display: none; }
@media (max-height: 700px) { /* the smallest iPhone: End, Pause and Skip were cut by the bottom of the screen (22 December 2026) */
  .rn-dial { margin-top: 6px; }
  .rn-dial .big { font-size: 46px; }
  .rn-dial .ph { font-size: 19px; line-height: 23px; }
  .rn-dial .left { margin-top: 4px; }
  .rn-figs3 { margin-top: 12px; }
  .rn-figs3 div { padding: 8px 6px; }
  .rn-nextup { margin-top: 8px; }
  .rn-tip { margin-top: 6px; }
  #go .rn-ctl { padding: 12px var(--side) calc(var(--safe-bottom) + 12px); }
}
.rn-ctl { display: flex; align-items: center; justify-content: center; gap: 28px; margin: auto 0 0; padding: 14px var(--side) calc(var(--safe-bottom) + 20px); }
.rn-ctl button { width: 62px; height: 62px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .12); color: #fff; }
.rn-ctl button.main { width: 84px; height: 84px; background: var(--run); color: #1a1400; box-shadow: 0 8px 20px -8px rgba(0, 0, 0, .5); }
.rn-ctl button svg.ui-i { width: 26px; height: 26px; }
.rn-ctl button.main svg.ui-i { width: 34px; height: 34px; }
.rn-ctl button:active { transform: scale(.92); transition-duration: 60ms; }
.rn-ctl small { display: block; text-align: center; font: 500 12px/16px var(--ui-font); color: rgba(255, 255, 255, .6); margin-top: 6px; }
.rn-ctl > div { display: flex; flex-direction: column; align-items: center; }
.rn-tip { text-align: center; margin: 10px var(--side) 0; font: 400 14px/19px var(--ui-font); color: rgba(255, 255, 255, .6); }
@keyframes rn-pulse { 0% { transform: scale(1); } 40% { transform: scale(1.04); } 100% { transform: scale(1); } }
.rn-dial.pulse .mid { animation: rn-pulse 420ms cubic-bezier(.2, .8, .2, 1); }

/* runs */
.rn-month { font: 700 15px/20px var(--ui-font); color: var(--ink2); padding: 18px var(--side) 8px; }
.rn-rows { margin: 0 var(--side); border-radius: var(--r-list); overflow: hidden; background: var(--surface); box-shadow: 0 0 0 .5px var(--line); }
.rn-row { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 12px 14px; background: var(--surface); }
.rn-sw + .rn-sw .rn-row { box-shadow: inset 0 .5px 0 var(--line); }
.rn-row .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.rn-row .ic svg.ui-i { width: 22px; height: 22px; }
.rn-row .m { flex: 1; min-width: 0; }
.rn-row .m b { display: block; font: 600 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rn-row .m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.rn-row .v { text-align: right; font: 700 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.rn-row .v small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.rn-empty { text-align: center; padding: 30px var(--side) 10px; color: var(--ink2); font: 400 16px/22px var(--ui-font); }
.rn-empty svg { width: 150px; height: 110px; display: block; margin: 0 auto 10px; }

/* progress */
.rn-figs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 0 var(--side); }
.rn-fig { border-radius: 18px; background: var(--surface); padding: 14px; box-shadow: 0 0 0 .5px var(--line); }
.rn-fig b { display: block; font: 800 26px/30px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.rn-fig span { display: block; font: 400 14px/18px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.rn-card { margin: 0 var(--side); border-radius: 20px; background: var(--surface); padding: 14px; box-shadow: 0 0 0 .5px var(--line); }
.rn-meds { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 0 var(--side); }
.rn-med { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; font: 600 12px/15px var(--ui-font); color: var(--ink2); }
.rn-med svg { width: 58px; height: 64px; }
.rn-med.off svg { filter: grayscale(1); opacity: .35; }

/* sheets */
.rn-lab { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); margin: 18px 0 8px; }
.rn-feel { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
.rn-feel button { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 2px; border-radius: 14px; background: var(--fill); color: var(--ink2); font: 600 12px/15px var(--ui-font); }
.rn-feel button svg { width: 28px; height: 28px; }
.rn-feel button.on { background: var(--accent-soft); color: var(--accent); box-shadow: 0 0 0 2px var(--accent); }
.rn-done-art { display: block; width: 170px; height: 130px; margin: 4px auto 0; }
.rn-donebig { text-align: center; font: 800 44px/1 var(--ui-display); letter-spacing: -.03em; margin-top: 8px; font-variant-numeric: tabular-nums; }
.rn-donecap { text-align: center; font: 500 16px/21px var(--ui-font); color: var(--ink2); margin: 8px 0 0; }
.rn-two { display: flex; gap: 10px; }
.rn-two > * { flex: 1; min-width: 0; }
.rn-pace { margin-top: 10px; font: 600 15px/20px var(--ui-font); color: var(--accent); min-height: 20px; }
/* the pace sits at the end of the distance label's line, so no empty line waits for it */
.rn-labrow { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.rn-labrow .rn-pace { margin: 18px 0 8px; min-height: 0; font: 600 14px/18px var(--ui-font); white-space: nowrap; }
.rn-segs { display: grid; gap: 6px; }
.rn-seg { display: flex; align-items: center; gap: 10px; font: 500 15px/20px var(--ui-font); }
.rn-seg i { width: 10px; height: 10px; border-radius: 50%; background: var(--c); flex: none; }
.rn-seg span { flex: 1; }
.rn-seg b { font-variant-numeric: tabular-nums; }

/* after the plan: three kinds of run to keep going with */
.rn-keep { display: grid; gap: 10px; margin: 0 var(--side); }
.rn-kr { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 12px 14px; border-radius: 20px; background: var(--surface); box-shadow: 0 0 0 .5px var(--line); text-align: left; color: var(--ink); }
.rn-kr .ic { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; color: #1a1400; background: var(--c); }
.rn-kr .ic svg.ui-i { width: 22px; height: 22px; }
.rn-kr b { display: block; font: 700 16px/21px var(--ui-font); }
.rn-kr small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.rn-kr .go { font: 700 14px/18px var(--ui-font); color: var(--accent); }

/* records */
.rn-recs { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); box-shadow: 0 0 0 .5px var(--line); }
.rn-rec { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 11px 14px; }
.rn-rec + .rn-rec { box-shadow: inset 0 .5px 0 var(--line); }
.rn-rec .ic { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--run) 20%, var(--surface)); color: color-mix(in srgb, var(--run) 62%, var(--ink)); font: 800 12px/1 var(--ui-display); letter-spacing: -.02em; }
.rn-rec .ic svg.ui-i { width: 20px; height: 20px; }
.rn-rec.off .ic { background: var(--fill); color: var(--ink3); }
.rn-rec b { display: block; font: 600 16px/21px var(--ui-font); }
.rn-rec small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.rn-rec .v { text-align: right; font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.rn-rec.off .v { color: var(--ink3); font-weight: 500; font-size: 14px; }

/* the month's goal */
.rn-goal { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 16px; align-items: center; }
.rn-goal .ui-ring { width: 96px; height: 96px; }
.rn-goal b { display: block; font: 800 24px/28px var(--ui-display); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.rn-goal small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.rn-goal .ui-btn { margin-top: 10px; height: 36px; padding: 0 14px; }

/* shoes */
.rn-shoe { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; padding: 12px 14px; background: var(--surface); text-align: left; color: var(--ink); }
.rn-shoe + .rn-shoe { box-shadow: inset 0 .5px 0 var(--line); }
.rn-shoe .sw { width: 44px; height: 44px; border-radius: 14px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 22%, var(--surface)); color: var(--c); }
.rn-shoe .sw svg { width: 30px; height: 30px; }
.rn-shoe b { display: block; font: 600 16px/21px var(--ui-font); }
.rn-shoe small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.rn-shoe .bar { display: block; height: 5px; margin-top: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.rn-shoe .bar i { display: block; height: 100%; border-radius: 3px; background: var(--c); }
.rn-shoe .v { text-align: right; font: 700 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.rn-shoe.off { opacity: .55; }
.rn-cols { display: flex; gap: 10px; flex-wrap: wrap; }
.rn-cols button { width: 36px; height: 36px; border-radius: 50%; background: var(--c); }
.rn-cols button[aria-pressed="true"] { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.rn-shoechips { display: flex; gap: 8px; flex-wrap: wrap; }
.rn-segtop { margin: 0 0 12px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- the plan -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll">
      <div class="rn-in">
        <div class="rn-top"><div><h1 class="ui-largetitle" id="h-title">Running</h1><p id="h-sub"></p></div><button class="rn-rb" type="button" id="h-set" aria-label="Settings"></button></div>
        <div id="pick" hidden>
          <div class="rn-hero-pick"><span id="pick-road"></span><h3>Where do you want to run to?</h3><p>Pick a plan and it will talk you through every run, a step at a time.</p></div>
          <div class="rn-plans" id="plans"></div>
          <div class="rn-free"><button class="ui-btn gray" type="button" id="p-free">Just log my runs</button></div>
        </div>
        <div id="have" hidden>
          <div class="rn-next" id="next"></div>
          <div class="rn-sec"><div class="rn-sh"><h2 id="wk-t">This week</h2><span id="wk-s"></span></div><div class="rn-week" id="week"></div></div>
          <div class="rn-sec" id="keep-sec" hidden><div class="rn-sh"><h2>Keep running</h2><span>Three kinds of run</span></div><div class="rn-keep" id="keep"></div></div>
          <div class="rn-sec"><div class="rn-sh"><h2>Your plan</h2><span id="path-s"></span></div><div class="rn-path" id="path"></div></div>
        </div>
        <div id="nop" hidden>
          <div class="rn-hero-pick"><span id="nop-road"></span><h3>Every run, kept</h3><p>Start a run and it times you, or add one you have done.</p></div>
          <div class="rn-free"><button class="ui-btn" type="button" id="n-run">Start a run</button><button class="ui-btn gray" type="button" id="n-add">Add a run</button></div>
          <div class="rn-sec"><div class="rn-sh"><h2>Guided runs</h2><span>Any time</span></div><div class="rn-keep" id="keep2"></div></div>
          <div class="rn-sec"><div class="rn-sh"><h2>Want a plan?</h2></div><div class="rn-plans" id="plans2"></div></div>
        </div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="walk"></span>Plan</button>
      <button class="ui-tab" type="button" data-tab="runs"><span data-ti="history"></span>Runs</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- runs -->
  <section class="ui-screen has-tabbar" id="runs" hidden>
    <div class="ui-scroll">
      <div class="rn-in">
        <div class="rn-top"><div><h1 class="ui-largetitle">Runs</h1><p id="r-sub"></p></div><button class="rn-rb" type="button" id="r-add" aria-label="Add a run"></button></div>
        <div id="r-list"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="walk"></span>Plan</button>
      <button class="ui-tab on" type="button" data-tab="runs"><span data-ti="history"></span>Runs</button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- progress -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <div class="ui-scroll">
      <div class="rn-in">
        <div class="rn-top"><div><h1 class="ui-largetitle">Progress</h1><p id="g-sub"></p></div></div>
        <div class="rn-sec" style="margin-top:18px" id="g-goal-sec"><div class="rn-sh"><h2 id="g-goal-t">This month</h2><button type="button" class="rn-link" id="g-goal-edit" style="font:600 15px/20px var(--ui-font);color:var(--accent)">Goal</button></div><div class="rn-card"><div id="g-goal"></div></div></div>
        <div class="rn-sec"><div class="rn-figs" id="g-figs"></div></div>
        <div class="rn-sec"><div class="rn-sh"><h2 id="g-wk-t">Each week</h2><span id="g-wk-s"></span></div><div class="rn-card"><div class="ui-seg rn-segtop" id="g-pv"><button type="button" data-v="dist" class="on">Distance</button><button type="button" data-v="time">Time</button></div><div id="g-bars"></div></div></div>
        <div class="rn-sec"><div class="rn-sh"><h2>Distance</h2><span id="g-best-s"></span></div><div class="rn-figs" id="g-best"></div></div>
        <div class="rn-sec"><div class="rn-sh"><h2>Records</h2><span id="g-rec-s"></span></div><div class="rn-recs" id="g-recs"></div></div>
        <div class="rn-sec" id="g-shoe-sec"><div class="rn-sh"><h2>Shoes</h2><button type="button" id="g-shoe-add" style="font:600 15px/20px var(--ui-font);color:var(--accent)">Add a pair</button></div><div id="g-shoes"></div></div>
        <div class="rn-sec"><div class="rn-sh"><h2>Medals</h2><span id="g-med-s"></span></div><div class="rn-meds" id="g-meds"></div></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="walk"></span>Plan</button>
      <button class="ui-tab" type="button" data-tab="runs"><span data-ti="history"></span>Runs</button>
      <button class="ui-tab on" type="button" data-tab="prog"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- settings -->
  <section class="ui-screen" id="set" data-sub="Your runs and routes stay on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="rn-in">
        <div class="rn-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-section-head"><h3 class="ui-headline">While you run</h3></div><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Voice coach</span><span class="ui-row-sub">Says when to run and when to walk</span></span><button class="ui-switch" type="button" role="switch" id="s-voice" aria-label="Voice coach"></button></div>
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Sound at each change</span></span><button class="ui-switch" type="button" role="switch" id="s-sound" aria-label="Sound at each change"></button></div>
          <div class="ui-row" id="s-gps-row"><span class="ui-row-main"><span class="ui-row-title">Track distance with GPS</span><span class="ui-row-sub">Where you are stays on your phone. Keep the app open while you run.</span></span><button class="ui-switch" type="button" role="switch" id="s-gps" aria-label="Track distance with GPS"></button></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Distance in</h3></div><div class="ui-pad"><div class="ui-seg" id="s-unit"><button type="button" data-v="km">Kilometres</button><button type="button" data-v="mi">Miles</button></div></div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-section-head"><h3 class="ui-headline">Your plan</h3></div><div class="ui-list">
          <button class="ui-row" type="button" id="s-plan"><span class="ui-row-main"><span class="ui-row-title">Change plan</span><span class="ui-row-sub" id="s-plan-s"></span></span><svg class="ui-i ui-chev" viewBox="0 0 24 24"><use href="#ui-forward"/></svg></button>
          <button class="ui-row" type="button" id="s-week"><span class="ui-row-main"><span class="ui-row-title">Go back a week</span><span class="ui-row-sub">Repeat a week whenever you need to</span></span></button>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy every run</span><span class="ui-row-sub">As a spreadsheet</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every run and your plan. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <p class="ui-footnote" style="padding:14px var(--side) 0">Start gently and repeat any week you need to. If you have a heart or lung condition, are pregnant, or have not been active for a long time, talk to your GP before you start. Stop if you feel pain, dizziness or chest tightness.</p>
        <div style="height:30px"></div>
      </div>
    </div>
  </section>

  <!-- the guided run -->
  <section class="ui-screen" id="go" hidden>
    <div class="ui-scroll">
      <div class="rn-gtop"><button type="button" id="g-min" aria-label="Back"></button><b><i class="rn-live" id="g-live"></i><span id="g-title"></span></b><button type="button" id="g-voice" aria-label="Voice coach"></button></div>
      <div class="rn-dial" id="dial"></div>
      <div class="rn-figs3" id="g-live-figs"></div>
      <p class="rn-gps" id="g-gps" role="status"></p>
      <div class="rn-nextup" id="nextup"></div>
      <p class="rn-tip" id="g-tip"></p>
      <div class="rn-ctl">
        <div><button type="button" id="g-end" aria-label="End run"></button><small>End</small></div>
        <div><button type="button" class="main" id="g-play" aria-label="Pause"></button><small id="g-play-l">Pause</small></div>
        <div><button type="button" id="g-skip" aria-label="Skip to next"></button><small>Skip</small></div>
      </div>
    </div>
  </section>
</div>

<!-- a plan -->
<div class="ui-sheet full" id="sh-plan" hidden role="dialog" aria-label="Plan">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="pp-cancel">Cancel</button><h2 id="pp-t">Plan</h2><button class="ui-navbtn strong" type="button" id="pp-go">Start</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="pp-body"></div></div>
</div>

<!-- a run before it starts -->
<div class="ui-sheet" id="sh-pre" hidden role="dialog" aria-label="Run">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="pr-cancel">Close</button><h2 id="pr-t">Run</h2><button class="ui-navbtn strong" type="button" id="pr-go">Start</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="pr-body"></div></div>
</div>

<!-- a pair of shoes -->
<div class="ui-sheet" id="sh-shoe" hidden role="dialog" aria-labelledby="sh-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-shoe">Cancel</button><h2 id="sh-t">A pair of shoes</h2><button class="ui-navbtn strong" type="button" id="shoe-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="sh-body"></div></div>
</div>

<!-- the month's goal -->
<div class="ui-sheet" id="sh-goal" hidden role="dialog" aria-labelledby="gl-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-goal">Cancel</button><h2 id="gl-t">Your goal each month</h2><button class="ui-navbtn strong" type="button" id="gl-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="gl-body"></div></div>
</div>

<!-- saving a run -->
<div class="ui-sheet full" id="sh-save" hidden role="dialog" aria-label="Your run">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="sv-cancel">Cancel</button><h2 id="sv-t">Your run</h2><button class="ui-navbtn strong" type="button" id="sv-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span id="sv-art"></span>
    <div id="sv-route"></div>
    <div class="rn-donebig" id="sv-big"></div>
    <p class="rn-donecap" id="sv-cap"></p>
    <div id="sv-when-w"><span class="rn-lab">When</span><input class="ui-input" id="sv-when" type="datetime-local"></div>
    <div class="rn-two" id="sv-time-w"><div><span class="rn-lab">Minutes</span><input enterkeyhint="done" class="ui-input" id="sv-min" type="number" inputmode="numeric" min="0" max="600" placeholder="30"></div><div><span class="rn-lab">Seconds</span><input enterkeyhint="done" class="ui-input" id="sv-sec" type="number" inputmode="numeric" min="0" max="59" placeholder="0"></div></div>
    <div class="rn-labrow"><span class="rn-lab" id="sv-dist-l">How far? (if you know)</span><span class="rn-pace" id="sv-pace"></span></div><input enterkeyhint="done" class="ui-input" id="sv-dist" type="number" inputmode="decimal" min="0" max="200" step="0.01" placeholder="Optional">
    <span class="rn-lab">How did it feel?</span>
    <div class="rn-feel" id="sv-feel"></div>
    <div id="sv-shoe-w" hidden><span class="rn-lab">Shoes</span><div class="rn-shoechips" id="sv-shoe"></div></div>
    <span class="rn-lab">A note</span><input enterkeyhint="done" class="ui-input" id="sv-note" type="text" maxlength="80" placeholder="Optional">
    <div id="sv-del-w" hidden><button class="ui-btn gray block" type="button" id="sv-del" style="margin-top:18px;color:var(--bad)">Delete this run</button></div>
    <div style="height:20px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'running:v1', MIN = 6e4, DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var clock = function (s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60); };
  var mins = function (s) { var m = Math.round(s / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : ''); };
  var len = function (s) { return s < 60 ? s + ' sec' : s % 60 ? (s / 60).toFixed(1).replace('.5', '½').replace('.0', '') + ' min' : s / 60 + ' min'; };
  var local = function (t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var dayName = function (t) { var k = ymd(new Date(t)); return k === ymd() ? 'Today' : k === ymd(new Date(Date.now() - DAY)) ? 'Yesterday' : new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };

  /* ---------- what each part of a run is ---------- */
  var KIND = {
    warm: { name: 'Warm up', say: 'Warm up with a brisk walk', c: 'var(--warm)' },
    walk: { name: 'Walk', say: 'Walk now', c: 'var(--walk)' },
    run: { name: 'Run', say: 'Start running', c: 'var(--run)' },
    easy: { name: 'Easy run', say: 'Run easy, at a pace you could chat at', c: 'var(--run)' },
    fast: { name: 'Run fast', say: 'Pick up the pace, run hard', c: 'var(--fast)' },
    cool: { name: 'Cool down', say: 'Cool down with a walk', c: 'var(--warm)' }
  };
  var KIND_HEX = { warm: '#2fd0c4', walk: '#7aa2ff', run: '#ffc83d', easy: '#ffc83d', fast: '#ff5a4e', cool: '#2fd0c4' };

  /* ---------- the plans: every run is timed, so the voice coach can take you through it ---------- */
  function W(s) { return [['warm', 300]].concat(s, [['cool', 300]]); }
  function rep(n, parts) { var o = []; for (var i = 0; i < n; i++) o = o.concat(parts); return o; }
  var C25K = [
    [W(rep(8, [['run', 60], ['walk', 90]])), 'Run 1 min, walk 1½ min, 8 times'],
    [W(rep(6, [['run', 90], ['walk', 120]])), 'Run 1½ min, walk 2 min, 6 times'],
    [W(rep(2, [['run', 90], ['walk', 90], ['run', 180], ['walk', 180]])), 'Run 1½ and 3 min with walks between, twice'],
    [W([['run', 180], ['walk', 90], ['run', 300], ['walk', 150], ['run', 180], ['walk', 90], ['run', 300]]), 'Run 3 and 5 min, twice each, with walks'],
    [[W(rep(3, [['run', 300], ['walk', 180]])), 'Run 5 min, walk 3 min, 3 times'], [W([['run', 480], ['walk', 300], ['run', 480]]), 'Run 8 min, walk 5 min, run 8 min'], [W([['run', 1200]]), 'Run 20 minutes without stopping']],
    [[W([['run', 300], ['walk', 180], ['run', 480], ['walk', 180], ['run', 300]]), 'Run 5, 8 and 5 min with walks'], [W([['run', 600], ['walk', 180], ['run', 600]]), 'Run 10 min, walk 3 min, run 10 min'], [W([['run', 1500]]), 'Run 25 minutes']],
    [W([['run', 1500]]), 'Run 25 minutes'],
    [W([['run', 1680]]), 'Run 28 minutes'],
    [W([['run', 1800]]), 'Run 30 minutes: that is 5K for most people']
  ];
  function plan5k() { // six weeks, three runs: easy, faster, longer
    var o = [];
    for (var w = 0; w < 6; w++) {
      var ez = 1500 + w * 120, n = 4 + Math.min(w, 4), lg = 1800 + w * 240;
      if (w === 5) { ez = 1200; n = 4; lg = 1800; }
      o.push([
        [[['warm', 300], ['easy', ez], ['cool', 180]], 'Easy run, ' + mins(ez)],
        [[['warm', 300], ['easy', 300]].concat(rep(n, [['fast', 120], ['walk', 90]]), [['cool', 300]]), n + ' fast bursts of 2 min'],
        [[['warm', 300], ['easy', lg], ['cool', 180]], (w === 5 ? 'Race it: your fastest 5K' : 'Longer run, ' + mins(lg))]
      ]);
    }
    return o;
  }
  function plan10k() { // eight weeks, from running 30 minutes to running 10K
    var o = [];
    for (var w = 0; w < 8; w++) {
      var ez = 1800 + w * 120, n = 3 + Math.min(w, 4), lg = 2400 + w * 360;
      if (w === 7) { ez = 1500; n = 3; lg = 3900; }
      o.push([
        [[['warm', 300], ['easy', ez], ['cool', 180]], 'Easy run, ' + mins(ez)],
        [[['warm', 300], ['easy', 300]].concat(rep(n, [['fast', 240], ['walk', 120]]), [['cool', 300]]), n + ' strong runs of 4 min'],
        [[['warm', 300], ['easy', lg], ['cool', 180]], w === 7 ? 'Your 10K' : 'Long run, ' + mins(lg)]
      ]);
    }
    return o;
  }
  function planHalf() { // twelve weeks to 21.1 km, with an easier week every fourth
    var o = [];
    for (var w = 0; w < 12; w++) {
      var back = w === 3 || w === 7, last = w === 11;
      var ez = back ? 1800 : 2100 + Math.min(w, 8) * 120, tp = back ? 600 : 600 + Math.min(w, 9) * 120, lg = last ? 7800 : back ? 3600 : 3600 + w * 420;
      if (w === 10) lg = 5400;
      if (last) { ez = 1500; tp = 600; }
      o.push([
        [[['warm', 300], ['easy', ez], ['cool', 180]], 'Easy run, ' + mins(ez)],
        [[['warm', 600], ['fast', tp], ['cool', 600]], 'Steady hard run, ' + mins(tp)],
        [[['warm', 300], ['easy', lg], ['cool', 180]], last ? 'Your half marathon' : 'Long run, ' + mins(lg)]
      ]);
    }
    return o;
  }
  function c25k() { return C25K.map(function (w) { return Array.isArray(w[0][0]) && typeof w[1] === 'string' && !Array.isArray(w[1]) ? [w, w, w] : w; }); }
  var PLANS = {
    c25k: { name: 'First 5K', short: '9 weeks · from nothing to 30 minutes', badge: '5K', col: '#f5b301', weeks: c25k, flags: { 1: 'FLYING START', 5: 'HALFWAY', 9: 'YOU DID IT' }, goal: 'Run 30 minutes without stopping' },
    k5: { name: 'Faster 5K', short: '6 weeks · for when you can run 30 minutes', badge: '5K', col: '#26b4cf', weeks: plan5k, flags: { 3: 'HALFWAY', 6: 'NEW BEST' }, goal: 'Your fastest 5K' },
    k10: { name: 'Get to 10K', short: '8 weeks · run 30 minutes now, 10K by the end', badge: '10K', col: '#2a54e0', weeks: plan10k, flags: { 4: 'HALFWAY', 8: '10K DONE' }, goal: 'Run 10 kilometres' },
    half: { name: 'Half marathon', short: '12 weeks · for when 10K feels fine', badge: '21K', col: '#ef4b3c', weeks: planHalf, flags: { 4: 'FIRST MONTH', 8: 'TWO THIRDS', 12: 'HALF DONE' }, goal: 'Run 21.1 kilometres' }
  };
  var ORDER = ['c25k', 'k5', 'k10', 'half'];

  /* ---------- the drawings, made for this app ---------- */
  function road() { // a winding road into hills at dusk, for the night-blue bands
    return '<svg class="road" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12162a"/><stop offset=".7" stop-color="#1d2650"/><stop offset="1" stop-color="#2a3a7a"/></linearGradient></defs>' +
      '<rect width="360" height="200" fill="url(#rs)"/><circle class="ui-breathe" cx="300" cy="150" r="46" fill="#f5b301" opacity=".14"/><circle cx="300" cy="150" r="24" fill="#f5b301" opacity=".22"/>' +
      '<path d="M0 170 C60 140 110 150 160 132 C210 114 250 128 300 112 C330 102 350 108 360 104 V200 H0Z" fill="#202c5e"/>' +
      '<path d="M0 186 C80 160 140 172 210 150 C260 136 310 150 360 136 V200 H0Z" fill="#26346d"/>' +
      '<path d="M250 200 C262 176 286 160 300 150" stroke="#f5b301" stroke-width="10" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M250 200 C262 176 286 160 300 150" stroke="#12162a" stroke-width="1.6" stroke-dasharray="5 6" fill="none" opacity=".7"/>' +
      /* kept to the right, clear of the words */ [[188, 10], [226, 17], [258, 8], [276, 32], [284, 60], [270, 82], [318, 22], [340, 52]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.2" fill="#fff" opacity=".5"/>'; }).join('') + '</svg>';
  }
  function badge(p, on) { // a race medal: ribbon and a disc with the distance
    var c = p.col;
    return '<svg class="rn-badge" viewBox="0 0 54 60" aria-hidden="true"><path d="M17 2h8l5 16h-9z" fill="' + c + '" opacity=".85"/><path d="M37 2h-8l-5 16h9z" fill="' + c + '"/>' +
      '<circle cx="27" cy="38" r="19" fill="' + c + '"/><circle cx="27" cy="38" r="15" fill="#fff" opacity=".22"/><circle cx="27" cy="38" r="19" fill="none" stroke="#000" stroke-opacity=".12"/>' +
      '<text x="27" y="43" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="' + (p.badge.length > 2 ? 12 : 14) + '" fill="#fff">' + p.badge + '</text></svg>';
  }
  function runner() { // the empty runs page
    return '<svg viewBox="0 0 150 110" aria-hidden="true"><ellipse cx="75" cy="98" rx="52" ry="6" fill="var(--fill)"/><circle cx="84" cy="22" r="9" fill="var(--accent)"/><path d="M80 34l-10 24 14 12-6 24M70 58l-16 6M82 40l16 10 10-8M74 46l-14-4" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M20 98h18M108 98h22" stroke="var(--walk)" stroke-width="4" stroke-linecap="round"/></svg>';
  }
  function medal(c, label, on) {
    return '<svg viewBox="0 0 58 64" aria-hidden="true"><path d="M19 2h8l5 17h-9z" fill="' + c + '" opacity=".8"/><path d="M39 2h-8l-5 17h9z" fill="' + c + '"/><circle cx="29" cy="41" r="20" fill="' + c + '"/><circle cx="29" cy="41" r="15" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>' +
      '<path d="M29 31l3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.6-6.2 3.6 1.4-7-5.2-4.8 7-.8z" fill="#fff" opacity="' + (on ? .95 : .7) + '"/></svg>';
  }
  function trophy() {
    return '<svg class="rn-done-art" viewBox="0 0 170 130" aria-hidden="true"><circle cx="85" cy="62" r="56" fill="var(--walk)" opacity=".16"/>' +
      '<path d="M66 8h9l6 22H71zM104 8h-9l-6 22h10z" fill="var(--accent)"/><circle cx="85" cy="66" r="34" fill="var(--walk)"/><circle cx="85" cy="66" r="26" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>' +
      '<path d="M85 48l5.3 11.2 12.2 1.4-9.1 8.3 2.5 12.1L85 74.8 74.1 81l2.5-12.1-9.1-8.3 12.2-1.4z" fill="#fff"/>' +
      [[30, 30, '#26b4cf'], [140, 24, '#ef4b3c'], [26, 96, 'var(--accent)'], [146, 92, '#f5b301'], [118, 116, '#26b4cf']].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="7" height="7" rx="2" fill="' + p[2] + '" transform="rotate(30 ' + p[0] + ' ' + p[1] + ')"/>'; }).join('') + '</svg>';
  }
  function faces(k) {
    var mouth = { easy: 'M8 14c1.2 2 6.8 2 8 0', good: 'M8.5 14.5c1.4 1.2 5.6 1.2 7 0', ok: 'M9 15h6', hard: 'M9 15.5c1-.8 5-.8 6 0', tough: 'M8.5 16c1.4-1.6 5.6-1.6 7 0' }[k];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/><path d="' + mouth + '"/></svg>';
  }
  var FEEL = [['easy', 'Easy'], ['good', 'Good'], ['ok', 'OK'], ['hard', 'Hard'], ['tough', 'Tough']];

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.plan = S.plan || null; S.runs = Array.isArray(S.runs) ? S.runs : []; S.unit = S.unit || 'km'; S.gps = S.gps !== false; S.voice = S.voice !== false; S.sound = S.sound !== false; S.noplan = !!S.noplan;
  S.shoes = Array.isArray(S.shoes) ? S.shoes : []; S.goal = S.goal && S.goal.v > 0 ? S.goal : null; S.seen = S.seen && typeof S.seen === 'object' ? S.seen : {};
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    S.plan = { id: 'c25k', start: now - 22 * DAY, done: {} };
    var weeks = PLANS.c25k.weeks(), d = 22;
    for (var w = 0; w < 3; w++) for (var r = 0; r < 3; r++) {
      var t = new Date(now - d * DAY); t.setHours(7, 10 + Math.round(rnd() * 30), 0, 0);
      var secs = weeks[w][r][0].reduce(function (a, s) { return a + s[1]; }, 0), id = uid(), km = +(2.4 + w * .35 + rnd() * .3).toFixed(2);
      S.runs.push({ id: id, t: t.getTime(), s: secs, km: km, feel: FEEL[Math.min(4, 1 + Math.floor(rnd() * 3))][0], plan: 'c25k', w: w, r: r });
      S.plan.done[w + '-' + r] = id; d -= r === 2 ? 3 : 2;
    }
    var sat = new Date(now - 8 * DAY); sat.setHours(9, 30, 0, 0);
    var rt = [], a0 = 51.5226, o0 = -0.1546; for (var q = 0; q <= 60; q++) { var ang = q / 60 * Math.PI * 2; rt.push([+(a0 + .0035 * Math.sin(ang) + .0012 * Math.sin(ang * 2) + .0006 * Math.cos(ang * 5)).toFixed(5), +(o0 + .0062 * Math.cos(ang) + .0018 * Math.cos(ang * 3) - .0062).toFixed(5)]); }
    S.runs.push({ id: uid(), t: sat.getTime(), s: 1260, km: 2.1, feel: 'good', note: 'Park with Sam', route: rt });
    var sh = { id: uid(), name: 'Blue trainers', c: '#2a8fd6', start: 46, at: now - 40 * DAY }; S.shoes.push(sh); S.shoe = sh.id;
    S.runs.forEach(function (r) { r.shoe = sh.id; });
    S.goal = { kind: 'runs', v: 12 };
  }

  /* ---------- plan helpers ---------- */
  var cache = {};
  function weeksOf(id) { return cache[id] || (cache[id] = PLANS[id].weeks()); }
  function total(segs) { return segs.reduce(function (a, s) { return a + s[1]; }, 0); }
  function nextRun() { // the first run in order not yet done
    if (!S.plan) return null; var ws = weeksOf(S.plan.id);
    for (var w = 0; w < ws.length; w++) for (var r = 0; r < 3; r++) if (!S.plan.done[w + '-' + r]) return { w: w, r: r, segs: ws[w][r][0], what: ws[w][r][1] };
    return null;
  }
  function doneIn(w) { var n = 0; for (var r = 0; r < 3; r++) if (S.plan && S.plan.done[w + '-' + r]) n++; return n; }
  function strip(segs) { var T = total(segs); return '<div class="rn-strip">' + segs.map(function (s) { return '<i style="flex:' + s[1] / T + ';background:' + KIND[s[0]].c + '"></i>'; }).join('') + '</div>'; }
  function legend(segs) { var seen = {}, o = ''; segs.forEach(function (s) { var k = s[0] === 'cool' ? 'warm' : s[0]; if (seen[k]) return; seen[k] = 1; o += '<span style="--c:' + KIND[k].c + '">' + (k === 'warm' ? 'Warm up and cool down' : KIND[k].name) + '</span>'; }); return '<div class="rn-legend">' + o + '</div>'; }
  var KM = 1.609344;
  function dist(km) { return S.unit === 'mi' ? (km / KM).toFixed(2).replace(/\\.?0+$/, '') + ' mi' : km.toFixed(2).replace(/\\.?0+$/, '') + ' km'; }
  function pace(secs, km) { if (!km) return ''; var per = secs / (S.unit === 'mi' ? km / KM : km); return clock(per) + ' /' + (S.unit === 'mi' ? 'mi' : 'km'); }

  /* ---------- the plan screen ---------- */
  function planCards(sel) {
    return ORDER.map(function (id) { var p = PLANS[id]; return '<button class="rn-plan" type="button" data-plan="' + id + '">' + badge(p) + '<span class="tx"><b>' + esc(p.name) + '</b><small>' + esc(p.short) + '</small></span>' + icon('forward', 'ui-chev') + '</button>'; }).join('');
  }
  function renderHome() {
    var p = S.plan && PLANS[S.plan.id];
    $('#pick').hidden = !!p || S.noplan; $('#have').hidden = !p; $('#nop').hidden = !!p || !S.noplan;
    var wkRuns = S.runs.filter(function (r) { return r.t > Date.now() - 7 * DAY; }).length;
    $('#h-sub').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (S.runs.length ? ' · ' + wkRuns + (wkRuns === 1 ? ' run' : ' runs') + ' this week' : '');
    if (!p) {
      if (S.noplan) { $('#nop-road').innerHTML = road(); $('#plans2').innerHTML = planCards(); keepRuns('#keep2'); }
      else { $('#pick-road').innerHTML = road(); $('#plans').innerHTML = planCards(); }
      $$('[data-plan]').forEach(function (b) { b.onclick = function () { openPlan(b.getAttribute('data-plan')); }; });
      return;
    }
    $('#h-title').textContent = p.name;
    var n = nextRun(), ws = weeksOf(S.plan.id);
    if (!n) {
      $('#next').innerHTML = road() + '<div class="wk">' + esc(p.name) + '<i></i>Finished</div><h3>You did it. Every run of the plan.</h3><p>' + esc(p.goal) + ': done. Pick what comes next, or keep logging your runs.</p><div class="rn-go"><button class="ui-btn" type="button" id="nx-new">Pick a new plan</button></div>';
      $('#nx-new').onclick = function () { UI.push('set'); renderSet(); };
      $('#wk-t').textContent = 'Last week'; renderWeek(ws.length - 1);
    } else {
      $('#next').innerHTML = road() + '<div class="wk">Week ' + (n.w + 1) + '<i></i>Run ' + (n.r + 1) + '</div><h3>' + esc(n.what) + '</h3><p>' + mins(total(n.segs)) + ' in all, with a 5 minute warm up walk.</p>' + strip(n.segs) + legend(n.segs) +
        '<div class="rn-go"><button class="ui-btn" type="button" id="nx-go">' + icon('play') + 'Start run</button><button class="ui-btn ghost" type="button" id="nx-see" aria-label="See the run">' + icon('list') + '</button></div>';
      $('#nx-go').onclick = function () { startGuided(n); };
      $('#nx-see').onclick = function () { openPre(n); };
      $('#wk-t').textContent = 'Week ' + (n.w + 1); renderWeek(n.w);
    }
    $('#keep-sec').hidden = !!n; if (!n) keepRuns('#keep');
    var doneWeeks = 0; for (var w = 0; w < ws.length; w++) if (doneIn(w) === 3) doneWeeks++;
    $('#path-s').textContent = (doneWeeks ? doneWeeks + ' of ' : '') + ws.length + ' weeks';
    var cur = n ? n.w : ws.length;
    var h = '';
    for (var k = 0; k < ws.length; k++) {
      var dn = doneIn(k), cls = dn === 3 ? 'done' : k === cur ? 'now' : '';
      h += '<div class="rn-pw ' + cls + '"><span class="dot">' + (dn === 3 ? icon('check') : k + 1) + '</span><span class="tx"><b>Week ' + (k + 1) + '</b><small>' + esc(ws[k][2] ? ws[k][2][1] : ws[k][0][1]) + '</small><span class="rn-pips">' + [0, 1, 2].map(function (r) { return '<i class="' + (S.plan.done[k + '-' + r] ? 'on' : '') + '"></i>'; }).join('') + '</span></span></div>';
      if (p.flags[k + 1]) h += '<div class="rn-flag' + (dn === 3 ? '' : ' off') + '">' + icon('star') + p.flags[k + 1] + '</div>';
    }
    $('#path').innerHTML = h;
  }
  function renderWeek(w) {
    var ws = weeksOf(S.plan.id), n = nextRun();
    $('#wk-s').textContent = doneIn(w) ? doneIn(w) + ' of 3 done' : '3 runs';
    $('#week').innerHTML = [0, 1, 2].map(function (r) {
      var id = S.plan.done[w + '-' + r], run = id && S.runs.filter(function (x) { return x.id === id; })[0], now = n && n.w === w && n.r === r;
      return '<button class="rn-day' + (id ? ' done' : '') + (now ? ' now' : '') + '" type="button" data-w="' + w + '" data-r="' + r + '"><b>Run ' + (r + 1) + '</b><small>' + (run ? dayName(run.t) : mins(total(ws[w][r][0]))) + '</small><span class="ck">' + (id ? icon('check') : now ? icon('play') : '') + '</span></button>';
    }).join('');
    $$('#week [data-w]').forEach(function (b) { b.onclick = function () { var ww = +b.getAttribute('data-w'), rr = +b.getAttribute('data-r'); openPre({ w: ww, r: rr, segs: ws[ww][rr][0], what: ws[ww][rr][1] }); }; });
  }

  /* ---------- a plan, before starting it ---------- */
  var picking = null;
  function openPlan(id) {
    picking = id; var p = PLANS[id], ws = weeksOf(id);
    $('#pp-t').textContent = p.name;
    $('#pp-go').textContent = S.plan && S.plan.id === id ? 'Done' : 'Start';
    var all = 0; ws.forEach(function (w) { w.forEach(function (r) { all += total(r[0]); }); });
    $('#pp-body').innerHTML = '<div style="display:flex;align-items:center;gap:14px;margin-top:6px">' + badge(p) + '<div><b style="display:block;font:700 20px/25px var(--ui-display)">' + esc(p.goal) + '</b><small style="color:var(--ink2);font:400 15px/20px var(--ui-font)">' + ws.length + ' weeks, 3 runs a week, about ' + mins(all / ws.length / 3) + ' each</small></div></div>' +
      '<span class="rn-lab">Week by week</span><div class="ui-list" style="margin:0">' + ws.map(function (w, i) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Week ' + (i + 1) + '</span><span class="ui-row-sub">' + esc(w[0][1] === w[2][1] ? w[0][1] : w[0][1] + '; then ' + w[2][1].charAt(0).toLowerCase() + w[2][1].slice(1)) + '</span></span></div>'; }).join('') + '</div>' +
      '<p class="ui-footnote" style="margin-top:14px">Run on any three days with a rest day between. Repeat a week whenever it feels too hard: there is no rush.</p><div style="height:18px"></div>';
    UI.sheet('sh-plan');
  }
  $('#pp-cancel').onclick = function () { UI.close('sh-plan'); };
  function goPlan() {
    if (!(S.plan && S.plan.id === picking)) {
      var was = S.plan ? JSON.parse(JSON.stringify(S.plan)) : null;
      S.plan = { id: picking, start: Date.now(), done: {} }; S.noplan = false; save();
      if (was) UI.toast('New plan started', { ms: 6000, undo: function () { S.plan = was; save(); renderHome(); } });
    }
    UI.close('sh-plan'); if (UI.top() !== 'home') { while (UI.stack().length > 1) UI.pop(); UI.show('home'); } renderHome();
  }
  $('#pp-go').onclick = function () { if (!picking) { UI.close('sh-plan'); return; } goPlan(); };
  $('#p-free').onclick = function () { S.noplan = true; save(); renderHome(); };
  $('#n-run').onclick = function () { startGuided(null); };
  $('#n-add').onclick = function () { openSave(null); };

  /* ---------- a run, before it starts ---------- */
  var pre = null;
  function openPre(n) {
    pre = n; var id = S.plan && S.plan.done[n.w + '-' + n.r];
    $('#pr-t').textContent = 'Week ' + (n.w + 1) + ', run ' + (n.r + 1);
    $('#pr-go').textContent = id ? 'Again' : 'Start';
    var at = 0;
    $('#pr-body').innerHTML = '<b style="display:block;font:700 20px/26px var(--ui-display);margin-top:4px">' + esc(n.what) + '</b><p style="margin:4px 0 0;color:var(--ink2);font:400 15px/20px var(--ui-font)">' + mins(total(n.segs)) + ' in all' + (id ? ' · done' : '') + '</p>' +
      '<div style="margin-top:14px">' + strip(n.segs).replace('rn-strip', 'rn-strip" style="margin-top:0') + '</div><span class="rn-lab">Step by step</span><div class="rn-segs">' + n.segs.map(function (s) { var a = at; at += s[1]; return '<div class="rn-seg" style="--c:' + KIND[s[0]].c + '"><i></i><span>' + KIND[s[0]].name + '</span><b>' + len(s[1]) + '</b></div>'; }).join('') + '</div>' +
      (id ? '<button class="ui-btn gray block" type="button" id="pr-undo" style="margin-top:18px">Mark as not done</button>' : '<button class="ui-btn gray block" type="button" id="pr-mark" style="margin-top:18px">I did this run without the app</button>') + '<div style="height:18px"></div>';
    if ($('#pr-undo')) $('#pr-undo').onclick = function () { delete S.plan.done[n.w + '-' + n.r]; save(); UI.close('sh-pre'); renderHome(); UI.toast('Marked as not done'); };
    if ($('#pr-mark')) $('#pr-mark').onclick = function () { UI.close('sh-pre'); openSave({ plan: n, secs: total(n.segs), manual: true }); };
    UI.sheet('sh-pre');
  }
  $('#pr-cancel').onclick = function () { UI.close('sh-pre'); };
  $('#pr-go').onclick = function () { UI.close('sh-pre'); setTimeout(function () { startGuided(pre); }, 200); };

  /* ---------- the guided run: times kept by the clock, so it is right even if the phone sleeps ---------- */
  var G = null, tickT = 0, audio = null;
  function beep(up) {
    if (!S.sound) return;
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); var t = audio.currentTime;
      [0, .16].forEach(function (d, i) { var o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = (up ? [660, 990] : [880, 660])[i]; g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.22, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .14); o.connect(g); g.connect(audio.destination); o.start(t + d); o.stop(t + d + .16); });
    } catch (e) { /* no sound here */ }
  }
  function speak(t) { if (S.voice && UI.canSay()) UI.say(t, 'en-GB'); }
  function startGuided(n) {
    var segs = n ? n.segs : null;
    UI.awake(true); // the coach talks to the end, whatever the phone's sleep setting
    G = { n: n, segs: segs, start: Date.now(), paused: 0, pauseAt: 0, seg: -1, free: !segs, km: 0, pts: [], last: null, gps: '', play: '', hold: true };
    try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.resume) audio.resume(); } catch (e) { /* fine */ }
    $('#g-title').textContent = n ? (n.title || 'Week ' + (n.w + 1) + ' · Run ' + (n.r + 1)) : 'Free run';
    $('#g-tip').textContent = n ? 'Start your music now if you like. Keep this screen open to hear the coach.' : 'Run as long as you like, then tap End.';
    // The clock begins once the question about where they are has been answered, whatever the answer (22 December 2026), or when they tap Start.
    G.pauseAt = G.start;
    UI.push('go'); clearInterval(tickT); tickT = setInterval(tick, 250);
    trackStart(); if (G.gps !== 'wait') letGo();
    tick();
  }
  function letGo() {
    if (!G || !G.hold) return;
    var n = G.n, segs = G.segs; G.hold = false; G.start = Date.now(); G.pauseAt = 0; tick();
    if (n) { speak((n.title ? n.title + '. ' : 'Week ' + (n.w + 1) + ', run ' + (n.r + 1) + '. ') + KIND[segs[0][0]].say); } else speak('Run started');
  }

  /* ---------- how far: the phone's GPS, handed in by Everything, never sent anywhere ---------- */
  var canGps = !!(window.host && window.host.location);
  function hav(a, b) { var R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r, x = Math.sin(dLa / 2) * Math.sin(dLa / 2) + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) * Math.sin(dLo / 2); return 2 * R * Math.asin(Math.sqrt(x)); }
  function trackStart() {
    if (!canGps || !S.gps) { G.gps = 'off'; return; }
    G.gps = 'wait';
    try { window.host.location.start(onLoc); } catch (e) { G.gps = 'off'; }
  }
  function onLoc(v) {
    if (!G) return;
    if (G.hold) setTimeout(letGo, 0);
    if (!v || v.error) { G.gps = v && v.error === 'denied' ? 'denied' : 'lost'; return; }
    if (v.acc > 40) { if (G.gps !== 'ok') G.gps = 'wait'; return; }
    G.gps = 'ok';
    var p = [+v.lat.toFixed(5), +v.lon.toFixed(5)];
    if (G.pauseAt) { G.last = p; return; }
    if (G.last) { var d = hav(G.last, p), dt = G.lastT ? (v.t - G.lastT) / 1000 : 1; if (d < .004) return; if (dt > 0 && d * 1000 / dt > 10) { G.last = p; G.lastT = v.t; return; } G.km += d; }
    G.last = p; G.lastT = v.t; G.pts.push(p); if (G.pts.length > 4000) G.pts = G.pts.filter(function (x, i) { return i % 2 === 0; });
  }
  function trackStop() { try { if (canGps) window.host.location.stop(); } catch (e) { /* fine */ } }
  function simplify(pts) { if (pts.length <= 300) return pts; var step = pts.length / 300, o = []; for (var i = 0; i < pts.length; i += step) o.push(pts[Math.floor(i)]); o.push(pts[pts.length - 1]); return o; }
  function routeSvg(pts, small) { // the shape of the route, drawn: no map leaves the phone
    if (!pts || pts.length < 2) return '';
    var la = pts.map(function (q) { return q[0]; }), lo = pts.map(function (q) { return q[1]; }), k = Math.cos((Math.min.apply(null, la) + Math.max.apply(null, la)) / 2 * Math.PI / 180);
    var x0 = Math.min.apply(null, lo) * k, x1 = Math.max.apply(null, lo) * k, y0 = Math.min.apply(null, la), y1 = Math.max.apply(null, la), W = 300, H = small ? 300 : 150, pad = small ? 40 : 18;
    var sc = Math.min((W - pad * 2) / Math.max(1e-9, x1 - x0), (H - pad * 2) / Math.max(1e-9, y1 - y0)), ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
    var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + ((q[1] * k - x0) * sc + ox).toFixed(1) + ' ' + ((y1 - q[0]) * sc + oy).toFixed(1); }).join(' ');
    var e = pts[pts.length - 1], s0 = pts[0];
    var grid = small ? '' : '<path d="M0 50H300M0 100H300M75 0V150M150 0V150M225 0V150" stroke="#fff" stroke-opacity=".05"/>';
    return '<svg class="rn-route' + (small ? ' small' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + grid + '<path d="' + d + '" fill="none" stroke="#ffc83d" stroke-width="' + (small ? 22 : 5) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      (small ? '' : '<circle cx="' + ((s0[1] * k - x0) * sc + ox).toFixed(1) + '" cy="' + ((y1 - s0[0]) * sc + oy).toFixed(1) + '" r="6" fill="#34d27b" stroke="#11163a" stroke-width="2"/><circle cx="' + ((e[1] * k - x0) * sc + ox).toFixed(1) + '" cy="' + ((y1 - e[0]) * sc + oy).toFixed(1) + '" r="6" fill="#fff" stroke="#11163a" stroke-width="2"/>') + '</svg>';
  }

  function elapsed() { return ((G.pauseAt || Date.now()) - G.start - G.paused) / 1000; }
  function where(t) { var a = 0; for (var i = 0; i < G.segs.length; i++) { if (t < a + G.segs[i][1]) return { i: i, from: a, left: a + G.segs[i][1] - t }; a += G.segs[i][1]; } return null; }
  function arc(cx, cy, r, a0, a1) { var p = function (a) { return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; }, s = p(a0), e = p(a1); return 'M' + s[0].toFixed(2) + ' ' + s[1].toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + e[0].toFixed(2) + ' ' + e[1].toFixed(2); }
  function ticks(C, R, n) { var h = ''; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, big = i % 5 === 0, r0 = R - (big ? 9 : 5); h += '<line x1="' + (C + r0 * Math.sin(a)).toFixed(1) + '" y1="' + (C - r0 * Math.cos(a)).toFixed(1) + '" x2="' + (C + R * Math.sin(a)).toFixed(1) + '" y2="' + (C - R * Math.cos(a)).toFixed(1) + '" stroke="#fff" stroke-opacity="' + (big ? .35 : .15) + '" stroke-width="' + (big ? 2 : 1.2) + '"/>'; } return h; }
  function dial(t) {
    var C = 150, h = '';
    if (G.free) { // a stopwatch: the ring fills once a minute, the dot sweeps with the seconds, a mark for every minute done
      var sec = t % 60, f = sec / 60 * Math.PI * 2, R = 118, mins0 = Math.floor(t / 60);
      h += ticks(C, 142, 60) + '<circle cx="150" cy="150" r="' + R + '" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="18"/>';
      if (f > .01) h += '<path d="' + arc(C, C, R, 0, f) + '" stroke="#ffc83d" stroke-width="18" fill="none" stroke-linecap="round"/>';
      for (var m = 0; m < Math.min(mins0, 30); m++) { var am = (m + 1) / 30 * Math.PI * 2; h += '<circle cx="' + (C + 98 * Math.sin(am)).toFixed(1) + '" cy="' + (C - 98 * Math.cos(am)).toFixed(1) + '" r="2.6" fill="#ffc83d" opacity=".7"/>'; }
      var mx = C + R * Math.sin(f), my = C - R * Math.cos(f);
      h += '<circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="14" fill="#fff"/><circle cx="' + mx.toFixed(1) + '" cy="' + my.toFixed(1) + '" r="5" fill="#0e1226"/>';
      return '<svg viewBox="0 0 300 300" aria-hidden="true">' + h + '</svg>';
    }
    var T = total(G.segs), R2 = 120, gap = .012, a = 0;
    h += ticks(C, 145, 60);
    G.segs.forEach(function (s) { var a0 = a / T * Math.PI * 2 + gap, a1 = (a + s[1]) / T * Math.PI * 2 - gap; a += s[1]; if (a1 > a0) h += '<path d="' + arc(C, C, R2, a0, a1) + '" stroke="' + KIND_HEX[s[0]] + '" stroke-width="22" fill="none" opacity=".24"/>'; });
    var f2 = Math.min(t, T) / T * Math.PI * 2; a = 0;
    G.segs.forEach(function (s) { var a0 = a / T * Math.PI * 2 + gap, a1 = Math.min((a + s[1]) / T * Math.PI * 2 - gap, f2); a += s[1]; if (a1 > a0) h += '<path d="' + arc(C, C, R2, a0, a1) + '" stroke="' + KIND_HEX[s[0]] + '" stroke-width="22" fill="none"/>'; });
    var x = C + R2 * Math.sin(f2), y = C - R2 * Math.cos(f2);
    h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="15" fill="#fff"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="#0e1226"/>';
    return '<svg viewBox="0 0 300 300" aria-hidden="true">' + h + '</svg>';
  }
  function figs(t) {
    var km = G.km, gps = G.gps;
    var d = gps === 'ok' || km > 0 ? dist(km) : gps === 'wait' ? 'Finding' : '–', p = km > .05 ? pace(t, km).replace(/ \\/(km|mi)$/, '') : '–';
        return '<div><b>' + d + '</b><small>' + (S.unit === 'mi' ? 'miles' : 'distance') + '</small></div><div><b>' + p + '</b><small>pace /' + (S.unit === 'mi' ? 'mi' : 'km') + '</small></div><div><b>' + clock(t) + '</b><small>time</small></div>';
  }
  // On a line of its own: under the time it read as the name of the time (22 December 2026).
  function gpsSay() { return G.hold ? 'It starts when GPS is ready, or tap Start.' : { wait: 'Finding GPS', off: S.gps && canGps ? 'No GPS' : '', denied: 'GPS not allowed, so no distance', lost: 'GPS lost' }[G.gps] || ''; }
  var lastSay = -1;
  function tick() {
    if (!G) { clearInterval(tickT); return; }
    var t = elapsed(), mid = '';
    if (G.free) {
      mid = '<div class="ph">' + (G.hold ? 'Ready' : G.pauseAt ? 'Paused' : 'Running') + '</div><div class="big">' + clock(t) + '</div><div class="left">' + (G.km > .05 ? dist(G.km) : Math.floor(t / 60) + (Math.floor(t / 60) === 1 ? ' minute' : ' minutes')) + '</div>';
      $('#nextup').innerHTML = '';
    } else {
      var w = where(t);
      if (!w) { finishGuided(true); return; }
      if (w.i !== G.seg) {
        var first = G.seg < 0; G.seg = w.i;
        if (!first) { beep(G.segs[w.i][0] !== 'walk' && G.segs[w.i][0] !== 'cool'); speak(KIND[G.segs[w.i][0]].say); var d = $('#dial'); d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse'); }
      }
      var k = KIND[G.segs[w.i][0]], nx = G.segs[w.i + 1];
      if (Math.ceil(w.left) === 10 && lastSay !== w.i && nx) { lastSay = w.i; speak('Ten seconds, then ' + KIND[nx[0]].name.toLowerCase()); }
      mid = '<div class="ph" style="color:' + KIND_HEX[G.segs[w.i][0]] + '">' + k.name + '</div><div class="big">' + clock(w.left) + '</div><div class="left">' + (G.pauseAt && !G.hold ? 'Paused · ' : '') + clock(total(G.segs) - t) + ' to go</div>';
      $('#nextup').innerHTML = nx ? 'Next: <b>' + KIND[nx[0]].name + '</b> for ' + len(nx[1]) : '<b>Last part. Nearly there.</b>';
    }
    $('#dial').innerHTML = dial(t) + '<div class="mid">' + mid + '</div>';
    $('#g-live-figs').innerHTML = figs(t);
    var gs = gpsSay(); if ($('#g-gps').textContent !== gs) $('#g-gps').textContent = gs;
    $('#g-live').className = 'rn-live' + (G.pauseAt ? ' off' : '');
    // the buttons are only touched when what they show changes, so a tap never lands on a button being rebuilt
    var pl = G.hold ? 'h' : G.pauseAt ? 'p' : 'r', on = G.hold ? 'Start' : G.pauseAt ? 'Carry on' : 'Pause';
    if (G.play !== pl) { G.play = pl; $('#g-play').innerHTML = icon(G.pauseAt ? 'play' : 'pause'); $('#g-play').setAttribute('aria-label', on); $('#g-play-l').textContent = on; }
    var vo = S.voice ? '1' : '.45';
    if ($('#g-voice').style.opacity !== vo) { $('#g-voice').innerHTML = icon('speaker'); $('#g-voice').style.opacity = vo; }
  }
  $('#g-play').onclick = function () { if (!G) return; if (G.hold) { letGo(); return; } if (G.pauseAt) { G.paused += Date.now() - G.pauseAt; G.pauseAt = 0; speak('Carry on'); } else { G.pauseAt = Date.now(); speak('Paused'); } tick(); };
  $('#g-skip').onclick = function () { if (!G || G.free) { UI.toast('Nothing to skip on a free run'); return; } if (G.hold) letGo(); var t = elapsed(), w = where(t); if (!w) return; G.start -= w.left * 1000; tick(); };
  $('#g-voice').onclick = function () { S.voice = !S.voice; save(); tick(); UI.toast(S.voice ? 'Voice coach on' : 'Voice coach off'); };
  $('#g-end').onclick = function () { if (!G) return; if (elapsed() < 3) { stopGuided(); UI.pop(); UI.toast('Run stopped before it began'); return; } finishGuided(false); };
  $('#g-min').onclick = $('#g-end').onclick;
  function stopGuided() { UI.awake(false); clearInterval(tickT); trackStop(); G = null; try { speechSynthesis.cancel(); } catch (e) { /* fine */ } }
  function finishGuided(all) {
    var secs = Math.round(elapsed()), n = G.n, km = G.km, route = G.pts.length > 1 ? simplify(G.pts) : null; stopGuided();
    if (all) { beep(true); speak('Well done. That is the run finished.'); }
    var planRun = n && n.w != null;
    UI.pop(); setTimeout(function () { openSave({ plan: planRun && (all || secs >= total(n.segs) * .75) ? n : null, secs: secs, guided: true, partOf: planRun ? n : null, beyond: n && n.title ? n : null, km: km > .02 ? km : 0, route: route }); }, 260);
  }

  /* ---------- saving a run ---------- */
  var SV = null;
  function openSave(o) {
    SV = o || {}; var r = SV.edit, done = SV.plan && !SV.manual;
    $('#sv-t').textContent = r ? 'Run' : 'Your run';
    $('#sv-art').innerHTML = done ? trophy() : '';
    $('#sv-big').textContent = r ? clock(r.s) : SV.secs ? clock(SV.secs) : '';
    $('#sv-big').hidden = !(r || SV.secs); $('#sv-cap').hidden = !(SV.plan || SV.partOf || r || SV.beyond);
    $('#sv-cap').textContent = r ? dayName(r.t) : SV.beyond ? SV.beyond.title + ' run. Nicely done.' : SV.plan ? 'Week ' + (SV.plan.w + 1) + ', run ' + (SV.plan.r + 1) + (done ? ' done. ' + cheer(SV.plan) : '') : SV.partOf ? 'Ended early. It counts as a run, and the plan run waits for next time.' : '';
    $('#sv-when-w').hidden = !!(SV.guided); $('#sv-when').value = local(r ? r.t : Date.now());
    $('#sv-time-w').hidden = !!SV.guided && !r; var s = r ? r.s : SV.secs || 0;
    $('#sv-min').value = s ? Math.floor(s / 60) : ''; $('#sv-sec').value = s ? s % 60 : '';
    $('#sv-dist-l').textContent = 'How far? In ' + (S.unit === 'mi' ? 'miles' : 'km') + ', if you know';
    var kmv = r ? r.km : SV.km; $('#sv-dist').value = kmv ? +(S.unit === 'mi' ? kmv / KM : kmv).toFixed(2) : '';
    $('#sv-dist-l').textContent = SV.km ? 'How far (from GPS; change it if it is off)' : $('#sv-dist-l').textContent;
    $('#sv-route').innerHTML = routeSvg(r ? r.route : SV.route, false);
    $('#sv-note').value = r && r.note || ''; feel = r && r.feel || '';
    $('#sv-feel').innerHTML = FEEL.map(function (f) { return '<button type="button" data-f="' + f[0] + '" class="' + (feel === f[0] ? 'on' : '') + '">' + faces(f[0]) + f[1] + '</button>'; }).join('');
    $$('#sv-feel [data-f]').forEach(function (b) { b.onclick = function () { feel = b.getAttribute('data-f'); $$('#sv-feel [data-f]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#sv-del-w').hidden = !r; showPace(); paintShoePick(r ? r.shoe || '' : (S.shoe && shoeOf(S.shoe) && !shoeOf(S.shoe).off ? S.shoe : ''));
    UI.sheet('sh-save');
  }
  var feel = '';
  function cheer(n) { var last = n.r === 2, wk = n.w + 1, p = S.plan && PLANS[S.plan.id], all = p && weeksOf(S.plan.id).length; return last && wk === all ? 'The whole plan. Brilliant.' : last ? 'That is week ' + wk + ' finished.' : 'Keep it going.'; }
  function secsIn() { return SV && SV.guided && !SV.edit ? SV.secs : (parseInt($('#sv-min').value, 10) || 0) * 60 + Math.min(59, parseInt($('#sv-sec').value, 10) || 0); }
  function kmIn() { var v = parseFloat(String($('#sv-dist').value).replace(',', '.')); return v > 0 ? (S.unit === 'mi' ? v * KM : v) : 0; }
  function showPace() { var s = secsIn(), k = kmIn(); $('#sv-pace').textContent = s && k ? 'Pace ' + pace(s, k) : ''; }
  ['#sv-min', '#sv-sec', '#sv-dist'].forEach(function (q) { $(q).addEventListener('input', showPace); });
  $('#sv-cancel').onclick = function () {
    UI.close('sh-save');
    if (SV && SV.guided && !SV.edit) UI.toast('Run not saved', { ms: 5000, undo: function () { setTimeout(function () { openSave(SV); }, 150); } });
  };
  $('#sv-save').onclick = function () {
    var s = secsIn(); if (!s) { UI.need('#sv-min', 'How long did you run for?'); return; }
    var t = SV.guided && !SV.edit ? Date.now() - s * 1000 : new Date($('#sv-when').value).getTime(); if (!isFinite(t)) t = Date.now();
    var run = SV.edit || { id: uid() };
    run.t = t; run.s = s; run.km = +kmIn().toFixed(3) || 0; if (SV.route && !SV.edit) run.route = SV.route; run.feel = feel; run.note = $('#sv-note').value.trim();
    if (SV.plan && !SV.edit) { run.plan = S.plan && S.plan.id; run.w = SV.plan.w; run.r = SV.plan.r; if (S.plan) S.plan.done[SV.plan.w + '-' + SV.plan.r] = run.id; }
    if (SV.beyond && !SV.edit) { run.kind = SV.beyond.beyond; if (!run.note) run.note = SV.beyond.title; }
    if (UI.on('shoes')) { if (PICK) { run.shoe = PICK; S.shoe = PICK; } else delete run.shoe; }
    var recBefore = recs(), goalBefore = goalNow(), shoeBefore = run.shoe ? shoeKm(shoeOf(run.shoe)) - (SV.edit ? run.km || 0 : 0) : 0;
    if (!SV.edit) S.runs.push(run);
    save(); UI.close('sh-save'); renderAll();
    var msg = SV.edit ? '' : afterRun(run, recBefore, goalBefore, shoeBefore);
    UI.toast(msg || (SV.edit ? 'Saved' : SV.plan && !SV.manual ? 'Run saved. ' + cheer(SV.plan) : 'Run saved'), msg ? { ms: 7000 } : undefined);
  };
  $('#sv-del').onclick = function () { var r = SV.edit; UI.close('sh-save'); remove(r); };
  function remove(r) {
    var i = S.runs.indexOf(r); if (i < 0) return; S.runs.splice(i, 1);
    var key = null; if (S.plan) for (var k in S.plan.done) if (S.plan.done[k] === r.id) { key = k; delete S.plan.done[k]; }
    save(); renderAll();
    UI.toast('Run deleted', { ms: 6000, undo: function () { S.runs.splice(i, 0, r); if (key && S.plan) S.plan.done[key] = r.id; save(); renderAll(); } });
  }

  /* ---------- runs ---------- */
  function renderRuns() {
    var list = S.runs.slice().sort(function (a, b) { return b.t - a.t; });
    var km = list.reduce(function (a, r) { return a + (r.km || 0); }, 0), sec = list.reduce(function (a, r) { return a + r.s; }, 0);
    $('#r-sub').textContent = list.length ? list.length + (list.length === 1 ? ' run · ' : ' runs · ') + mins(sec) + (km ? ' · ' + dist(km) : '') : 'Nothing yet';
    if (!list.length) { $('#r-list').innerHTML = '<div class="rn-empty">' + runner() + 'Your runs will be here. Start one from your plan, or add one you have done.</div>'; return; }
    var h = '', month = '';
    list.forEach(function (r) {
      var m = new Date(r.t).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      if (m !== month) { if (month) h += '</div>'; month = m; h += '<div class="rn-month">' + m + '</div><div class="rn-rows">'; }
      var label = r.plan && PLANS[r.plan] ? 'Week ' + (r.w + 1) + ', run ' + (r.r + 1) : r.note || 'Run';
      h += '<div class="ui-swipe rn-sw" data-id="' + r.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row rn-row" type="button" data-run="' + r.id + '">' + (r.route && r.route.length > 1 ? routeSvg(r.route, true) : '<span class="ic">' + icon(r.plan ? 'repeat' : 'walk') + '</span>') + '<span class="m"><b>' + esc(label) + '</b><small>' + dayName(r.t) + (r.feel ? ' · ' + FEEL.filter(function (f) { return f[0] === r.feel; })[0][1] : '') + '</small></span><span class="v">' + clock(r.s) + '<small>' + (r.km ? dist(r.km) + ' · ' + pace(r.s, r.km) : '&nbsp;') + '</small></span></button></div>';
    });
    $('#r-list').innerHTML = h + '</div>';
    $$('#r-list .ui-swipe').forEach(function (w) { var r = byId(w.getAttribute('data-id')); UI.swipeRow(w, function () { remove(r); }); });
    $$('#r-list [data-run]').forEach(function (b) { b.onclick = function () { openSave({ edit: byId(b.getAttribute('data-run')) }); }; });
  }
  function byId(id) { return S.runs.filter(function (r) { return r.id === id; })[0]; }
  $('#r-add').onclick = function () { openSave(null); };

  /* ---------- progress ---------- */
  function monday(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
  function renderProg() {
    var R = S.runs, now = Date.now(), m0 = new Date(); m0.setDate(1); m0.setHours(0, 0, 0, 0);
    var month = R.filter(function (r) { return r.t >= m0.getTime(); }), sec = R.reduce(function (a, r) { return a + r.s; }, 0), km = R.reduce(function (a, r) { return a + (r.km || 0); }, 0);
    // every week with a run in it, all told (22 December 2026): a rest or a cold never takes the number back to nothing
    var w0 = monday(now), wkSet = {}; R.forEach(function (r) { wkSet[monday(r.t)] = 1; }); var weeks = Object.keys(wkSet).length;
    $('#g-sub').textContent = R.length ? 'Since ' + new Date(Math.min.apply(null, R.map(function (r) { return r.t; }))).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'Your runs, added up';
    $('#g-figs').hidden = !R.length; // no row of zeros before the first run
    $('#g-figs').innerHTML = [[R.length, 'runs in all'], [mins(sec), 'running time'], [month.length, 'runs this month'], [weeks, weeks === 1 ? 'week with a run' : 'weeks with a run']].map(function (f) { return '<div class="rn-fig"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    var byD = PV === 'dist' && R.some(function (r) { return r.km; }), items = []; for (var k = 9; k >= 0; k--) { var s = w0 - k * 7 * DAY, wr = R.filter(function (r) { return r.t >= s && r.t < s + 7 * DAY; }), v = byD ? wr.reduce(function (a, r) { return a + (r.km || 0); }, 0) / (S.unit === 'mi' ? KM : 1) : wr.reduce(function (a, r) { return a + r.s; }, 0) / 60; items.push({ label: new Date(s).getDate() + '', v: v }); }
    $$('#g-pv [data-v]').forEach(function (b) { var on = b.getAttribute('data-v') === (byD ? 'dist' : 'time'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('#g-wk-s').textContent = (byD ? (S.unit === 'mi' ? 'miles' : 'km') : 'minutes') + ', last 10 weeks';
    UI.bars($('#g-bars'), { items: items, goal: !byD && S.plan ? 90 : 0, goalLabel: !byD && S.plan ? '90 min' : '', fmt: function (v) { return byD ? (Math.round(v * 10) / 10) : Math.round(v); }, height: 150, every: 2 });
    renderRecs(); renderGoal(); renderShoes();
    var y0 = new Date(new Date().getFullYear(), 0, 1).getTime(), kmY = R.filter(function (r) { return r.t >= y0; }).reduce(function (a, r) { return a + (r.km || 0); }, 0), kmM = month.reduce(function (a, r) { return a + (r.km || 0); }, 0), withKm = R.filter(function (r) { return r.km; });
    $('#g-best-s').textContent = withKm.length ? (withKm.length === R.length ? 'From every run' : 'From ' + withKm.length + ' of ' + R.length + ' runs') : 'Add how far, or use GPS';
    $('#g-best').innerHTML = [[km ? dist(km) : '–', 'in all'], [kmY ? dist(kmY) : '–', 'this year'], [kmM ? dist(kmM) : '–', 'this month'], [withKm.length ? dist(km / withKm.length) : '–', 'on an average run']].map(function (f) { return '<div class="rn-fig"><b>' + f[0] + '</b><span>' + f[1] + '</span></div>'; }).join('');
    var done = S.plan ? Object.keys(S.plan.done).length : 0, p = S.plan && PLANS[S.plan.id], wks = p ? weeksOf(S.plan.id).length : 0, fullWeeks = 0; if (S.plan) for (var q = 0; q < wks; q++) if (doneIn(q) === 3) fullWeeks++;
    var MED = [['#26b4cf', 'First run', R.length >= 1], ['#f5b301', 'First week', fullWeeks >= 1], ['#2a54e0', '10 runs', R.length >= 10], ['#ef4b3c', 'Halfway', p && fullWeeks >= Math.ceil(wks / 2)], ['#7a5af8', '30 minutes', R.some(function (r) { return r.s >= 1800; })], ['#1fa971', '4 weeks of runs', weeks >= 4], ['#f08a24', '5K', R.some(function (r) { return r.km >= 5; })], ['#c0392b', 'Plan done', p && !nextRun()]];
    $('#g-med-s').textContent = MED.filter(function (m) { return m[2]; }).length + ' of ' + MED.length;
    $('#g-meds').innerHTML = MED.map(function (m) { return '<div class="rn-med' + (m[2] ? '' : ' off') + '">' + medal(m[0], m[1], m[2]) + m[1] + '</div>'; }).join('');
  }


  /* ---------- after the plan: three kinds of run to keep going with ---------- */
  function keepList() {
    var st = Math.min(60, 40 + 5 * S.runs.filter(function (r) { return r.kind === 'stamina'; }).length);
    return [
      { beyond: 'steady', title: 'Steady run', what: 'An easy 30 minutes, to keep your 5K', c: '#ffc83d', ic: 'walk', segs: W([['easy', 1800]]) },
      { beyond: 'speed', title: 'Speed', what: 'Six fast minutes, with easy running between', c: '#ff8a7a', ic: 'bolt', segs: W(rep(6, [['fast', 60], ['easy', 90]]).concat([['easy', 300]])) },
      { beyond: 'stamina', title: 'Stamina', what: st < 60 ? 'Easy and long, 5 minutes more each time' : 'Easy and long, a full hour', c: '#7aa2ff', ic: 'clock', segs: W([['easy', st * 60]]) }
    ];
  }
  function keepRuns(sel) {
    var KEEP = keepList();
    $(sel).innerHTML = KEEP.map(function (k, i) { var n = S.runs.filter(function (r) { return r.kind === k.beyond; }).length; return '<button type="button" class="rn-kr" data-keep="' + i + '"><span class="ic" style="--c:' + k.c + '">' + icon(k.ic) + '</span><span><b>' + k.title + '</b><small>' + k.what + ' · ' + mins(total(k.segs)) + (n ? ' · done ' + n + (n === 1 ? ' time' : ' times') : '') + '</small></span><span class="go">Start</span></button>'; }).join('');
    $$(sel + ' [data-keep]').forEach(function (b) { b.onclick = function () { startGuided(KEEP[+b.getAttribute('data-keep')]); }; });
  }

  /* ---------- records: the best of every run (from each run's average pace) ---------- */
  var RECS = [['1K', 'Fastest 1 km', 1], ['MI', 'Fastest mile', KM], ['5K', 'Fastest 5K', 5], ['10K', 'Fastest 10K', 10], ['21K', 'Fastest half marathon', 21.0975]];
  function recs() {
    var o = {};
    RECS.forEach(function (x) { S.runs.forEach(function (r) { if ((r.km || 0) >= x[2] - 0.005) { var t = r.s / r.km * x[2]; if (!o[x[0]] || t < o[x[0]].t) o[x[0]] = { t: t, r: r }; } }); });
    S.runs.forEach(function (r) { if (!o.LONG || r.s > o.LONG.t) o.LONG = { t: r.s, r: r }; if (r.km && (!o.FAR || r.km > o.FAR.t)) o.FAR = { t: r.km, r: r }; });
    return o;
  }
  function renderRecs() {
    var o = recs(), n = 0, yr = new Date().getFullYear(), day = function (r) { var d = new Date(r.t); return d.toLocaleDateString('en-GB', d.getFullYear() === yr ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }); };
    var h = RECS.map(function (x) { var v = o[x[0]]; if (v) n++; return '<div class="rn-rec' + (v ? '' : ' off') + '"><span class="ic">' + x[0] + '</span><span><b>' + x[1] + '</b><small>' + (v ? day(v.r) + ', from that run’s pace' : 'Run ' + (x[0] === 'MI' ? 'a mile' : x[0] === '21K' ? '21.1 km' : x[2] + ' km') + ' to set it') + '</small></span><span class="v">' + (v ? clock(Math.round(v.t)) : 'Not yet') + '</span></div>'; }).join('');
    var paced = S.runs.filter(function (r) { return r.km >= 1; }), fast = paced.reduce(function (a, r) { return !a || r.s / r.km < a.s / a.km ? r : a; }, null);
    if (fast) h += '<div class="rn-rec"><span class="ic">' + icon('bolt') + '</span><span><b>Fastest pace</b><small>' + day(fast) + ', a ' + dist(fast.km) + ' run</small></span><span class="v">' + pace(fast.s, fast.km) + '</span></div>';
    if (o.LONG) h += '<div class="rn-rec"><span class="ic">' + icon('clock') + '</span><span><b>Longest run</b><small>' + day(o.LONG.r) + '</small></span><span class="v">' + clock(o.LONG.t) + '</span></div>';
    if (o.FAR) h += '<div class="rn-rec"><span class="ic">' + icon('walk') + '</span><span><b>Furthest run</b><small>' + day(o.FAR.r) + '</small></span><span class="v">' + dist(o.FAR.t) + '</span></div>';
    $('#g-recs').innerHTML = h; $('#g-rec-s').textContent = n + ' of ' + RECS.length + ' set';
  }

  /* ---------- the month's goal ---------- */
  function monthStart() { var d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function goalNow() { if (!S.goal) return null; var m = S.runs.filter(function (r) { return r.t >= monthStart(); }), v = S.goal.kind === 'km' ? m.reduce(function (a, r) { return a + (r.km || 0); }, 0) : m.length; return { v: v, of: S.goal.v, done: v >= S.goal.v - 1e-9 }; }
  function renderGoal() {
    var sec = $('#g-goal-sec'); if (!UI.on('goal')) { sec.hidden = true; return; }
    var d = new Date(), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), left = last - d.getDate();
    $('#g-goal-t').textContent = d.toLocaleDateString('en-GB', { month: 'long' });
    $('#g-goal-edit').textContent = S.goal ? 'Change' : 'Set a goal';
    if (!S.goal) { $('#g-goal').innerHTML = '<div class="rn-goal"><div class="ui-ring" id="g-ring"><div><b style="font-size:18px">—</b></div></div><div><b style="font-size:18px;line-height:23px">Set a goal for the month</b><small>Kilometres or runs. It starts again on the 1st.</small><button class="ui-btn gray" type="button" id="g-goal-go">Set a goal</button></div></div>'; UI.ring($('#g-ring'), 0, 96, 9); $('#g-goal-go').onclick = openGoalSheet; return; }
    var g = goalNow(), unit = S.goal.kind === 'km' ? (S.unit === 'mi' ? ' mi' : ' km') : '', show = function (v) { return S.goal.kind === 'km' ? (S.unit === 'mi' ? (v / KM).toFixed(1) : v.toFixed(1)).replace(/\\.0$/, '') : String(v); };
    var rest = Math.max(0, g.of - g.v);
    $('#g-goal').innerHTML = '<div class="rn-goal"><div class="ui-ring" id="g-ring"><div><b style="font-size:20px">' + Math.min(100, Math.round(g.v / g.of * 100)) + '%</b></div></div><div><b>' + show(g.v) + ' of ' + show(g.of) + (unit || (g.of === 1 ? ' run' : ' runs')) + '</b><small>' + (g.done ? 'Done. Brilliant.' : show(rest) + (unit || (rest === 1 ? ' run' : ' runs')) + ' to go, ' + (left === 0 ? 'last day' : left + (left === 1 ? ' day' : ' days') + ' left')) + '</small></div></div>';
    UI.ring($('#g-ring'), Math.min(1, g.v / g.of), 96, 9, g.done ? 'var(--good)' : null);
  }
  var GL = null;
  function openGoalSheet() {
    GL = { kind: S.goal ? S.goal.kind : 'runs', v: S.goal ? S.goal.v : 0 };
    var paint = function () {
      var shown = GL.kind === 'km' && GL.v ? +(S.unit === 'mi' ? GL.v / KM : GL.v).toFixed(1) : GL.v || '', picks = GL.kind === 'km' ? (S.unit === 'mi' ? [10, 20, 30, 50] : [20, 30, 50, 100]) : [4, 8, 12, 16];
      $('#gl-body').innerHTML = '<div class="ui-seg" id="gl-k"><button type="button" data-v="runs"' + (GL.kind === 'runs' ? ' class="on"' : '') + '>Runs</button><button type="button" data-v="km"' + (GL.kind === 'km' ? ' class="on"' : '') + '>' + (S.unit === 'mi' ? 'Miles' : 'Kilometres') + '</button></div>' +
        '<span class="rn-lab">How many each month?</span><div class="rn-shoechips" id="gl-p">' + picks.map(function (v) { var val = GL.kind === 'km' ? (S.unit === 'mi' ? v * KM : v) : v, on = Math.abs(val - GL.v) < 0.01; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-v="' + v + '" aria-pressed="' + on + '">' + v + '</button>'; }).join('') + '</div>' +
        '<input enterkeyhint="done" class="ui-input" id="gl-n" inputmode="decimal" placeholder="Or your own number" value="' + shown + '" style="margin-top:10px">' + (S.goal ? '<button class="ui-btn gray block" type="button" id="gl-del" style="margin-top:16px;color:var(--bad)">No goal</button>' : '') + '<div style="height:16px"></div>';
      $$('#gl-k [data-v]').forEach(function (b) { b.onclick = function () { GL.kind = b.getAttribute('data-v'); GL.v = 0; paint(); }; });
      $$('#gl-p [data-v]').forEach(function (b) { b.onclick = function () { var v = +b.getAttribute('data-v'); GL.v = GL.kind === 'km' ? (S.unit === 'mi' ? v * KM : v) : v; paint(); }; });
      var dl = $('#gl-del'); if (dl) dl.onclick = function () { var was = S.goal; S.goal = null; save(); UI.close('sh-goal'); renderGoal(); UI.toast('Goal removed', { undo: function () { S.goal = was; save(); renderGoal(); } }); };
    };
    paint(); UI.sheet('sh-goal');
  }
  $('#gl-save').onclick = function () {
    var typed = parseFloat(String($('#gl-n').value).replace(',', '.'));
    var v = typed > 0 ? (GL.kind === 'km' ? (S.unit === 'mi' ? typed * KM : typed) : Math.round(typed)) : GL.v;
    if (!(v > 0)) { UI.need('#gl-n', 'Pick a number for the month'); return; }
    S.goal = { kind: GL.kind, v: v }; S.seen['goal-' + monthStart()] = goalNow().done; save(); UI.close('sh-goal'); renderGoal(); UI.toast('Goal saved');
  };
  $('#g-goal-edit').onclick = openGoalSheet;

  /* ---------- shoes: how far each pair has gone ---------- */
  var SHOE_C = ['#2a8fd6', '#ef4b3c', '#1fa971', '#f5a623', '#7a5af8', '#3d4458'];
  var shoeOf = function (id) { return S.shoes.filter(function (x) { return x.id === id; })[0] || null; };
  function shoeKm(x) { return x ? (x.start || 0) + S.runs.filter(function (r) { return r.shoe === x.id; }).reduce(function (a, r) { return a + (r.km || 0); }, 0) : 0; }
  var SHOE_ART = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 21.5c0-2.6 1.6-4 3.8-4.3l6.4-.9 4.6-5.6 2.6 1.4-1.2 2.4c2.6.6 5 1.3 7 2.4 1.6.9 2.8 2.4 2.8 4.2v1.4H3z" fill="currentColor"/><path d="M3 24.3h26.8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function renderShoes() {
    var sec = $('#g-shoe-sec'); if (!UI.on('shoes')) { sec.hidden = true; return; }
    var list = S.shoes.slice().sort(function (a, b) { return (a.off ? 1 : 0) - (b.off ? 1 : 0) || (b.at || 0) - (a.at || 0); });
    $('#g-shoes').innerHTML = list.length ? '<div class="rn-recs">' + list.map(function (x) { var k = shoeKm(x), f = Math.min(1, k / 650); return '<button type="button" class="rn-shoe' + (x.off ? ' off' : '') + '" data-shoe="' + x.id + '" style="--c:' + x.c + '"><span class="sw">' + SHOE_ART + '</span><span><b>' + esc(x.name) + (S.shoe === x.id && !x.off ? ' · usual' : '') + '</b><small>' + (x.off ? 'Retired' : k >= 650 ? 'Time to think about a new pair' : 'About ' + Math.round(650 - k) + ' km left in them') + '</small><span class="bar"><i style="width:' + (f * 100).toFixed(1) + '%"></i></span></span><span class="v">' + dist(k).replace(/\\.\\d+/, '') + '</span></button>'; }).join('') + '</div><p style="margin:8px var(--side) 0;font:400 13px/18px var(--ui-font);color:var(--ink2)">Most running shoes last 500 to 800 km.</p>'
      : '<div class="rn-card" style="text-align:center;padding:18px 16px"><span style="display:block;width:56px;height:56px;margin:0 auto 6px;color:#2a8fd6">' + SHOE_ART + '</span><b style="display:block;font:600 16px/21px var(--ui-font)">Track your trainers</b><small style="display:block;font:400 14px/19px var(--ui-font);color:var(--ink2)">See how far each pair has gone, and when they are worn.</small></div>';
    $$('#g-shoes [data-shoe]').forEach(function (b) { b.onclick = function () { openShoe(shoeOf(b.getAttribute('data-shoe'))); }; });
  }
  var SH = null;
  function openShoe(x) {
    SH = x ? { x: x, name: x.name, c: x.c, start: x.start || 0 } : { x: null, name: '', c: SHOE_C[S.shoes.length % SHOE_C.length], start: 0 };
    var paint = function () {
      $('#sh-t').textContent = SH.x ? SH.x.name : 'A new pair';
      $('#sh-body').innerHTML = '<span class="rn-lab" style="margin-top:4px">Name</span><input enterkeyhint="done" class="ui-input" id="sh-name" type="text" maxlength="30" autocomplete="off" placeholder="Like Blue trainers" value="' + esc(SH.name) + '">' +
        '<span class="rn-lab">Colour</span><div class="rn-cols" id="sh-cols">' + SHOE_C.map(function (c) { return '<button type="button" style="--c:' + c + '" data-c="' + c + '" aria-pressed="' + (SH.c === c) + '" aria-label="Colour"></button>'; }).join('') + '</div>' +
        '<span class="rn-lab">Already run in them, in ' + (S.unit === 'mi' ? 'miles' : 'km') + '</span><input enterkeyhint="done" class="ui-input" id="sh-start" inputmode="decimal" placeholder="0" value="' + (SH.start ? +(S.unit === 'mi' ? SH.start / KM : SH.start).toFixed(1) : '') + '">' +
        (SH.x ? (S.shoe === SH.x.id ? '<p style="margin:18px 0 0;font:500 15px/20px var(--ui-font);color:var(--ink2)">Your usual pair: new runs use them.</p>' : SH.x.off ? '' : '<button class="ui-btn gray block" type="button" id="sh-usual" style="margin-top:16px">Make these my usual pair</button>') + '<button class="ui-btn gray block" type="button" id="sh-off" style="margin-top:10px">' + (SH.x.off ? 'Bring them back' : 'Retire them') + '</button><button class="ui-btn gray block" type="button" id="sh-del" style="margin-top:10px;color:var(--bad)">Delete</button>' : '') + '<div style="height:16px"></div>';
      var keep = function () { SH.name = $('#sh-name').value; var st = parseFloat(String($('#sh-start').value).replace(',', '.')); SH.start = st > 0 ? (S.unit === 'mi' ? st * KM : st) : 0; };
      $$('#sh-cols [data-c]').forEach(function (b) { b.onclick = function () { keep(); SH.c = b.getAttribute('data-c'); paint(); }; });
      var us = $('#sh-usual'); if (us) us.onclick = function () { S.shoe = SH.x.id; save(); keep(); paint(); renderShoes(); UI.toast(SH.x.name + ' are your usual pair'); };
      var of = $('#sh-off'); if (of) of.onclick = function () { SH.x.off = !SH.x.off; if (SH.x.off && S.shoe === SH.x.id) S.shoe = ''; save(); UI.close('sh-shoe'); renderShoes(); UI.toast(SH.x.off ? SH.x.name + ' retired' : SH.x.name + ' back in use'); };
      var dl = $('#sh-del'); if (dl) dl.onclick = function () { var x = SH.x, i = S.shoes.indexOf(x), used = S.runs.filter(function (r) { return r.shoe === x.id; }); S.shoes.splice(i, 1); used.forEach(function (r) { delete r.shoe; }); save(); UI.close('sh-shoe'); renderShoes(); UI.toast(x.name + ' deleted', { undo: function () { S.shoes.splice(i, 0, x); used.forEach(function (r) { r.shoe = x.id; }); save(); renderShoes(); } }); };
    };
    paint(); UI.sheet('sh-shoe');
  }
  $('#shoe-save').onclick = function () {
    var name = $('#sh-name').value.trim(), st = parseFloat(String($('#sh-start').value).replace(',', '.'));
    if (!name) { UI.need('#sh-name', 'Give them a name'); return; }
    var x = SH.x || { id: uid(), at: Date.now() }; x.name = name.slice(0, 30); x.c = SH.c; x.start = st > 0 ? (S.unit === 'mi' ? st * KM : st) : 0;
    if (!SH.x) { S.shoes.push(x); if (!S.shoe) S.shoe = x.id; }
    save(); UI.close('sh-shoe'); renderShoes(); UI.toast(SH.x ? 'Saved' : x.name + ' added');
  };
  $('#g-shoe-add').onclick = function () { openShoe(null); };
  var PICK = '';
  function paintShoePick(sel) {
    var on = UI.on('shoes'), act = S.shoes.filter(function (x) { return !x.off || x.id === sel; });
    $('#sv-shoe-w').hidden = !on || !act.length; PICK = sel || '';
    if ($('#sv-shoe-w').hidden) return;
    $('#sv-shoe').innerHTML = act.map(function (x) { var o = PICK === x.id; return '<button type="button" class="ui-chip' + (o ? ' on' : '') + '" data-sp="' + x.id + '" aria-pressed="' + o + '">' + esc(x.name) + '</button>'; }).join('') + '<button type="button" class="ui-chip' + (PICK ? '' : ' on') + '" data-sp="" aria-pressed="' + !PICK + '">None</button>';
    $$('#sv-shoe [data-sp]').forEach(function (b) { b.onclick = function () { PICK = b.getAttribute('data-sp'); $$('#sv-shoe [data-sp]').forEach(function (z) { var o = z === b; z.classList.toggle('on', o); z.setAttribute('aria-pressed', o); }); }; });
  }

  /* ---------- after a run: a new record, the month's goal, a milestone for the shoes ---------- */
  function afterRun(run, before, goalBefore, shoeBefore) {
    var now = recs(), beat = RECS.filter(function (x) { return now[x[0]] && now[x[0]].r === run && before[x[0]] && now[x[0]].t < before[x[0]].t - 0.5; }),
      first = RECS.filter(function (x) { return x[2] >= 5 && now[x[0]] && now[x[0]].r === run && !before[x[0]]; });
    if (first.length) { var f = first[first.length - 1]; return 'Your first ' + (f[0] === '21K' ? 'half marathon' : f[0]) + '. Brilliant.'; }
    if (beat.length) { var b = beat[beat.length - 1]; return 'New record: ' + b[1].toLowerCase() + ', ' + clock(Math.round(now[b[0]].t)); }
    var g = goalNow(); if (UI.on('goal') && g && g.done && goalBefore && !goalBefore.done) return 'Goal reached for ' + new Date().toLocaleDateString('en-GB', { month: 'long' }) + '. Brilliant.';
    if (UI.on('shoes') && run.shoe) { var x = shoeOf(run.shoe), k = shoeKm(x), mark = [100, 300, 500, 650].filter(function (m) { return shoeBefore < m && k >= m; }).pop(); if (mark) return x.name + ' have done ' + mark + ' km' + (mark === 650 ? '. Most pairs are worn by now' : '. Nice');
    }
    return '';
  }
  var PV = 'dist';
  $$('#g-pv [data-v]').forEach(function (b) { b.onclick = function () { PV = b.getAttribute('data-v'); renderProg(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });

  /* ---------- settings ---------- */
  function renderSet() {
    UI.sw($('#s-voice'), S.voice); UI.sw($('#s-sound'), S.sound); UI.sw($('#s-gps'), S.gps); $('#s-gps-row').hidden = !canGps;
    $$('#s-unit button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.unit); });
    var p = S.plan && PLANS[S.plan.id], n = nextRun();
    $('#s-plan-s').textContent = p ? p.name + (n ? ', week ' + (n.w + 1) : ', finished') : 'No plan';
    $('#s-week').hidden = !p || !n || n.w === 0;
  }
  $('#s-voice').onclick = function () { S.voice = !S.voice; save(); renderSet(); if (S.voice) speak('Voice coach on'); };
  $('#s-gps').onclick = function () { S.gps = !S.gps; save(); renderSet(); };
  $('#s-sound').onclick = function () { S.sound = !S.sound; save(); renderSet(); if (S.sound) beep(true); };
  $$('#s-unit button').forEach(function (b) { b.onclick = function () { S.unit = b.getAttribute('data-v'); save(); renderSet(); }; });
  $('#s-plan').onclick = function () {
    $('#pp-t').textContent = 'Pick a plan'; $('#pp-go').textContent = 'Close';
    $('#pp-body').innerHTML = '<div class="rn-plans" style="margin:6px 0 0">' + planCards() + '</div><button class="ui-btn gray block" type="button" id="pp-none" style="margin-top:14px">No plan, just log my runs</button><div style="height:18px"></div>';
    $$('#pp-body [data-plan]').forEach(function (b) { b.classList.toggle('on', !!S.plan && b.getAttribute('data-plan') === S.plan.id); b.onclick = function () { UI.close('sh-plan'); setTimeout(function () { openPlan(b.getAttribute('data-plan')); }, 220); }; });
    $('#pp-none').onclick = function () { var was = S.plan; S.plan = null; S.noplan = true; save(); UI.close('sh-plan'); renderSet(); renderHome(); if (was) UI.toast('Plan put away', { ms: 6000, undo: function () { S.plan = was; S.noplan = false; save(); renderSet(); renderHome(); } }); };
    picking = null;
    UI.sheet('sh-plan');
  };
  $('#s-week').onclick = function () {
    var n = nextRun(); if (!n || !n.w) return; var was = JSON.parse(JSON.stringify(S.plan.done)), w = n.w - 1;
    for (var r = 0; r < 3; r++) { delete S.plan.done[w + '-' + r]; delete S.plan.done[n.w + '-' + r]; }
    save(); renderSet(); UI.toast('Back to week ' + n.w, { ms: 6000, undo: function () { S.plan.done = was; save(); renderSet(); } });
  };
  $('#s-copy').onclick = function () {
    var rows = [['Date', 'Minutes', 'Distance (km)', 'Pace (min/km)', 'Plan', 'Felt', 'Note']].concat(S.runs.slice().sort(function (a, b) { return a.t - b.t; }).map(function (r) { return [local(r.t).replace('T', ' '), (r.s / 60).toFixed(1), r.km ? r.km.toFixed(2) : '', r.km ? clock(r.s / r.km) : '', r.plan ? PLANS[r.plan].name + ' w' + (r.w + 1) + 'r' + (r.r + 1) : '', r.feel || '', r.note || '']; }));
    var text = rows.map(function (r) { return r.join('\\t'); }).join('\\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { UI.toast('Copied ' + S.runs.length + ' runs'); }, function () { UI.toast('Could not copy here'); });
  };
  $('#s-wipe').onclick = function () {
    var old = JSON.parse(JSON.stringify(S)); S.runs = []; S.plan = null; S.noplan = false; save(); renderAll();
    UI.toast('Everything deleted', { ms: 6000, undo: function () { S = old; save(); renderAll(); } });
  };
  $('#h-set').onclick = function () { renderSet(); UI.push('set'); };

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); renderRuns(); renderProg(); renderSet(); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $('#h-set').innerHTML = icon('settings'); $('#r-add').innerHTML = icon('add');
  $('#g-min').innerHTML = icon('down'); $('#g-end').innerHTML = icon('close'); $('#g-skip').innerHTML = icon('forward');
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderHome(); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'runs') renderRuns(); else if (to === 'prog') renderProg(); else renderHome(); UI.show(to); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && G) tick(); });
  if (window.host && window.host.imported && !S.runs.length) {
    try { window.host.imported.forEach(function (b) { (b.rows || []).forEach(function (r) { var t = new Date(r.date || r.when || '').getTime(), m = parseFloat(r.minutes || r.time || 0), k = parseFloat(r.km || r.distance || 0); if (isFinite(t) && m > 0) S.runs.push({ id: uid(), t: t, s: Math.round(m * 60), km: k > 0 ? k : 0, feel: '', note: String(r.note || '').slice(0, 80) }); }); }); if (S.runs.length) { S.noplan = S.noplan || !S.plan; save(); } } catch (e) { /* nothing brought in */ }
  }
  renderHome(); UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};