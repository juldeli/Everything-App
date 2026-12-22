var e=`<!doctype html>
<!-- NAME: Revision
IDEA: A revision timetable made from your exam dates: what to revise each day, a timer for every session, topics rated red, amber or green, past papers with your marks, homework, and a countdown to every paper.
SHORT: Your revision, day by day
PALETTE: #f6f7f9, #0b7a75, #ffffff, #17202b, #ffd43b
MODEL: Exam Countdown, Adapt, Smart Timetable, YPT, Medly, My Past Papers -->
<html lang="en" data-seed="#0b7a75" data-mood="light" data-corners="soft" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f7f9">
<title>Revision</title>
<script type="application/json" id="ui-features">
[
{"id": "topics", "label": "Topics in red, amber and green", "say": "Rate each topic, and sessions go to the weakest first", "icon": "list", "hide": ""},
{"id": "tomorrow", "label": "Tomorrow", "say": "What's planned for tomorrow, under today", "icon": "calendar", "hide": ""},
{"id": "progress", "label": "Progress", "say": "Time revised each day and by subject, with badges", "icon": "chart", "hide": ""},
{"id": "papers", "label": "Past papers", "say": "Log past papers with your marks, and watch them climb", "icon": "pencil", "hide": ""},
{"id": "grades", "label": "Target grades", "say": "A target and a working-at grade for each subject", "icon": "target", "hide": ""},
{"id": "homework", "label": "Homework", "say": "Homework with due dates, on your Today screen", "icon": "book", "hide": ""}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --hl: #ffd43b; --red: #e03131; --amber: #f08c00; --green: #2f9e44; --lift: 0 1px 2px rgba(23, 32, 43, .05), 0 10px 24px rgba(23, 32, 43, .07); }
.rv-in { max-width: 720px; margin: 0 auto; }
.rv-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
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
.rv-next span { display: block; font: 500 15px/20px var(--ui-font); position: relative; }
.rv-next .days { text-align: right; position: relative; grid-row: 1 / span 3; grid-column: 2; align-self: center; opacity: 1; }
.rv-next .days em { display: block; font: 800 54px/1 var(--ui-display); font-style: normal; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.rv-next .days i { font-style: normal; font: 700 14px/18px var(--ui-font); opacity: .85; }

/* today's progress */
.rv-prog { display: flex; align-items: center; gap: 16px; margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.rv-prog .ui-ring { flex: none; }
.rv-prog b { display: block; font: 800 20px/24px var(--ui-display); letter-spacing: -0.01em; }
.rv-prog span { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }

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
/* days gone by are quieter, never faded below reading: no lift, a softer card, the date in grey */
.rv-day.past { box-shadow: none; background: color-mix(in srgb, var(--surface) 55%, transparent); }
.rv-day.past .d b, .rv-day.past .d small { color: var(--ink3); }
.rv-day .d { text-align: center; }
.rv-day .d small { display: block; font: 700 12px/16px var(--ui-font); color: var(--ink2); text-transform: none; }
.rv-day .d b { display: block; font: 800 22px/26px var(--ui-display); font-variant-numeric: tabular-nums; }
.rv-pills { display: flex; flex-wrap: wrap; gap: 6px; align-self: center; min-height: 30px; align-items: center; }
.rv-pill { --c: #0b7a75; --t: #fff; display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 14px; background: var(--c); color: var(--t); font: 700 13px/18px var(--ui-font); max-width: 100%; }
.rv-pill span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-pill.done { background: color-mix(in srgb, var(--c) 16%, var(--surface)); color: color-mix(in oklab, var(--c) 72%, var(--ink)); } /* done: soft, still readable */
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

/* homework, and the list for exam day */
.rv-hw .ui-row-main { color: inherit; text-align: left; min-width: 0; }
.rv-hw.done .ui-row-title { text-decoration: line-through; color: var(--ink2); }
.rv-tick { width: 28px; height: 28px; border-radius: 50%; flex: none; display: grid; place-items: center; box-shadow: inset 0 0 0 2px var(--ink3); color: transparent; transition: background 160ms, box-shadow 160ms, color 160ms, transform 160ms; }
.rv-tick svg { width: 16px; height: 16px; stroke-width: 2.6; }
.rv-tick.on { background: var(--good); box-shadow: none; color: #fff; }
button:active > .rv-tick, .rv-tick:active { transform: scale(.88); transition-duration: 60ms; }
.rv-chk { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.rv-chk button { display: flex; align-items: center; gap: 12px; padding: 12px 14px; text-align: left; font: 500 16px/21px var(--ui-font); color: var(--ink); }
.rv-chk button + button { border-top: .5px solid var(--line); }
.rv-chk button.on { color: var(--ink2); }

/* exams, in their colours */
.rv-xc { --c: #0b7a75; --t: #fff; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; padding: 14px 16px; border-radius: 20px; background: var(--c); color: var(--t); text-align: left; position: relative; overflow: hidden; }
.rv-xc:active { transform: scale(.985); transition-duration: 60ms; }
.rv-xc .m { min-width: 0; }
.rv-xc .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-xc .m small { display: block; font: 500 14px/19px var(--ui-font); opacity: .88; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rv-xc .n { text-align: right; }
.rv-xc .n b { display: block; font: 800 30px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.rv-xc .n small { font: 700 12px/16px var(--ui-font); opacity: .86; }
.rv-calbox { margin: 14px var(--side) 0; padding: 8px 10px 10px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
#e-cal .ui-cal-d { position: relative; }
.rv-cdot { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: center; gap: 2px; pointer-events: none; }
.rv-cdot em { width: 5px; height: 5px; border-radius: 50%; }
.rv-went { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.rv-went button { padding: 6px 12px; border-radius: 14px; background: var(--fill); font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.rv-went button.on { background: var(--ink); color: var(--bg); }
.rv-exam .m .rv-went { display: flex; }

/* progress */
.rv-figs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; padding: 0 var(--side); margin-top: 18px; }
.rv-figs div { min-width: 0; }
.rv-figs b { display: block; font: 800 22px/1.1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.rv-figs small { display: block; margin-top: 2px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.rv-don { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 18px; align-items: center; padding: 0 var(--side); }
.rv-don svg { width: 132px; height: 132px; }
.rv-don .lg { display: grid; gap: 9px; min-width: 0; }
.rv-don .lg div { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 8px; align-items: center; font: 500 15px/19px var(--ui-font); }
.rv-don .lg span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rv-don .lg i { width: 10px; height: 10px; border-radius: 50%; }
.rv-don .lg b { font-weight: 700; font-variant-numeric: tabular-nums; }
.rv-runs { display: flex; gap: 28px; padding: 0 var(--side); margin-bottom: 12px; }
.rv-runs b { display: block; font: 800 26px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.rv-runs small { font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.rv-meds { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px 8px; padding: 0 var(--side); }
.rv-med { text-align: center; font: 600 12px/15px var(--ui-font); color: var(--ink3); }
.rv-med svg { width: 54px; height: 62px; display: block; margin: 0 auto 6px; }
.rv-med.on { color: var(--ink); }

/* the timer: how you revised, and a break */
.rv-meth { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; max-width: 360px; }
.rv-meth button { padding: 8px 12px; border-radius: 16px; background: color-mix(in srgb, var(--t) 14%, transparent); color: inherit; font: 600 14px/18px var(--ui-font); }
.rv-meth button.on { background: var(--t); color: var(--c); }

/* past papers and grades */
.rv-mark { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) 62px; gap: 10px; align-items: center; }
.rv-mark input { text-align: center; font-weight: 700; }
.rv-mark span { font: 600 15px/1 var(--ui-font); color: var(--ink2); }
.rv-mark b { text-align: right; font: 800 22px/1 var(--ui-display); font-variant-numeric: tabular-nums; color: var(--accent); }
.rv-gbadge { display: inline-grid; place-items: center; min-width: 30px; height: 26px; padding: 0 7px; border-radius: 9px; background: var(--fill); font: 800 14px/1 var(--ui-font); color: var(--ink); margin-left: 8px; }
.rv-gl { position: relative; display: inline-flex; align-items: center; gap: 6px; margin-top: 12px; padding: 7px 12px; border-radius: 16px; background: color-mix(in srgb, var(--t) 18%, transparent); color: inherit; font: 700 14px/18px var(--ui-font); }
.rv-gl svg { width: 15px; height: 15px; }
.rv-gseg { display: grid; grid-template-columns: repeat(var(--n, 9), minmax(0, 1fr)); gap: 6px; }
.rv-gseg button { height: 40px; border-radius: 12px; background: var(--fill); font: 700 16px/1 var(--ui-font); color: var(--ink); transition: background 160ms, color 160ms, transform 120ms; }
.rv-gseg button:active { transform: scale(.94); }
.rv-gseg button.on { background: var(--accent); color: var(--accent-ink); }
.rv-saved { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 14px; background: color-mix(in srgb, var(--t) 14%, transparent); font: 600 14px/18px var(--ui-font); }
.rv-saved svg { width: 15px; height: 15px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="rv-in">
      <div class="rv-top"><div><h1 class="ui-largetitle">Today</h1><p id="t-date"></p></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div id="t-week" style="margin-top:14px"></div>
      <div id="t-body"></div>
      <div style="height:30px"></div>
    </div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="plan"><span data-ti="calendar"></span>Timetable</button>
      <button class="ui-tab" type="button" data-tab="exams"><span data-ti="pen"></span>Exams</button>
      <button class="ui-tab" type="button" data-tab="prog" data-f="progress"><span data-ti="chart"></span>Progress</button>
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
      <button class="ui-tab" type="button" data-tab="prog" data-f="progress"><span data-ti="chart"></span>Progress</button>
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
      <button class="ui-tab" type="button" data-tab="prog" data-f="progress"><span data-ti="chart"></span>Progress</button>
    </nav>
  </section>

  <!-- Progress -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <div class="ui-scroll"><div class="rv-in">
      <div class="rv-top"><div><h1 class="ui-largetitle">Progress</h1><p id="g-sub"></p></div></div>
      <div id="g-body"></div>
      <div style="height:30px"></div>
    </div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="plan"><span data-ti="calendar"></span>Timetable</button>
      <button class="ui-tab" type="button" data-tab="exams"><span data-ti="pen"></span>Exams</button>
      <button class="ui-tab on" type="button" data-tab="prog" data-f="progress"><span data-ti="chart"></span>Progress</button>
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
    <input enterkeyhint="done" class="ui-input" id="x-subj" type="text" maxlength="40" placeholder="Maths, Biology, French…" autocomplete="off">
    <div class="rv-chips" id="x-pick" style="margin-top:10px"></div>
    <span class="rv-lab">Which paper</span>
    <input enterkeyhint="done" class="ui-input" id="x-paper" type="text" maxlength="40" placeholder="Paper 1">
    <span class="rv-lab">Date</span>
    <input class="ui-input" id="x-date" type="date">
    <span class="rv-lab">Time</span>
    <div class="ui-seg" id="x-when"><button type="button" data-v="09:00">Morning</button><button type="button" data-v="13:30">Afternoon</button><button type="button" data-v="">Not sure</button></div>
    <span class="rv-lab">How long</span>
    <div class="ui-seg" id="x-len"><button type="button" data-v="60">1 h</button><button type="button" data-v="90">1 h 30</button><button type="button" data-v="105">1 h 45</button><button type="button" data-v="120">2 h</button><button type="button" data-v="0">Not sure</button></div>
    <span class="rv-lab">Where</span>
    <input enterkeyhint="done" class="ui-input" id="x-room" type="text" maxlength="40" placeholder="Like Sports hall, seat 42" autocomplete="off">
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
    <input enterkeyhint="done" class="ui-input" id="j-name" type="text" maxlength="40">
    <span class="rv-lab">How sure are you overall?</span>
    <div class="ui-seg" id="j-conf"><button type="button" data-v="1">Not yet</button><button type="button" data-v="2">Getting there</button><button type="button" data-v="3">Confident</button></div>
    <div data-f="grades">
      <span class="rv-lab">Qualification</span>
      <div class="ui-seg" id="j-q"><button type="button" data-v="gcse">GCSE</button><button type="button" data-v="alevel">A level</button><button type="button" data-v="btec">BTEC</button></div>
      <span class="rv-lab">Target grade</span>
      <div class="rv-gseg" id="j-tg"></div>
      <span class="rv-lab">Working at now</span>
      <div class="rv-gseg" id="j-now"></div>
    </div>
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


<!-- a new session -->
<div class="ui-sheet" id="sh-new" hidden role="dialog" aria-label="A new session">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="n-cancel">Cancel</button><h2 id="n-t">A session</h2><span style="width:64px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="n-body"></div></div>
</div>

<!-- a past paper -->
<div class="ui-sheet" id="sh-pp" hidden role="dialog" aria-label="A past paper">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="pp-cancel">Cancel</button><h2 id="pp-t">Log a past paper</h2><button class="ui-navbtn strong" type="button" id="pp-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div id="pp-sw"><span class="rv-lab" style="margin-top:4px">Subject</span><div class="rv-chips" id="pp-s"></div></div>
    <span class="rv-lab">Which paper</span>
    <input enterkeyhint="done" class="ui-input" id="pp-n" type="text" maxlength="50" placeholder="Like June 2024 Paper 1" autocomplete="off">
    <div class="rv-chips" id="pp-q" style="margin-top:10px"></div>
    <span class="rv-lab">Your mark</span>
    <div class="rv-mark"><input enterkeyhint="done" class="ui-input" id="pp-got" type="number" inputmode="numeric" min="0" max="999" placeholder="52" aria-label="Marks you got"><span>out of</span><input enterkeyhint="done" class="ui-input" id="pp-of" type="number" inputmode="numeric" min="1" max="999" placeholder="80" aria-label="Marks it was out of"><b id="pp-pct"></b></div>
    <div data-f="grades"><span class="rv-lab">Grade it got</span><div class="rv-gseg" id="pp-g"></div><p class="ui-footnote" style="margin:8px 0 0">Use the grade boundaries for that paper, which your exam board publishes. Leave it blank if you’re not sure.</p></div>
    <div id="pp-ww"><span class="rv-lab">Topics that cost you marks</span><div class="rv-chips" id="pp-w"></div><p class="ui-footnote" style="margin:8px 0 0">These turn red, so your timetable comes back to them first.</p></div>
    <span class="rv-lab">When</span>
    <input class="ui-input" id="pp-d" type="date">
    <div id="pp-delw" hidden><button class="ui-btn gray block" type="button" id="pp-del" style="margin-top:20px;color:var(--bad)">Delete this paper</button></div>
    <div style="height:20px"></div>
  </div></div>
</div>

<!-- homework -->
<div class="ui-sheet" id="sh-hw" hidden role="dialog" aria-label="Homework">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="hw-cancel">Cancel</button><h2 id="hw-h">Add homework</h2><button class="ui-navbtn strong" type="button" id="hw-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span class="rv-lab" style="margin-top:4px">What is it?</span>
    <input enterkeyhint="done" class="ui-input" id="hw-t" type="text" maxlength="80" placeholder="Like Finish the essay plan" autocomplete="off">
    <span class="rv-lab">Subject</span>
    <div class="rv-chips" id="hw-s"></div>
    <span class="rv-lab">Due</span>
    <div class="rv-chips" id="hw-d"></div>
    <input class="ui-input" id="hw-date" type="date" style="margin-top:10px" aria-label="Due date">
    <div id="hw-delw" hidden><button class="ui-btn gray block" type="button" id="hw-del" style="margin-top:20px;color:var(--bad)">Delete this homework</button></div>
    <div style="height:20px"></div>
  </div></div>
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
  S.pp = Array.isArray(S.pp) ? S.pp : []; S.hw = Array.isArray(S.hw) ? S.hw : []; S.won = S.won && typeof S.won === 'object' ? S.won : {}; S.ready = S.ready && typeof S.ready === 'object' ? S.ready : {};
  var on = UI.on;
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
    var wk = $('#t-week');
    if (!S.subs.length || !ps.length) {
      wk.hidden = true;
      h += '<div class="rv-start">' + ART + '<b>' + (S.subs.length ? 'Add your next exam' : 'When are your exams?') + '</b><p>Add each subject with its exam dates. Your timetable is made from them, with the subjects you’re least sure of coming up most.</p><div class="rv-chips" id="t-pick">' + PICK.slice(0, 9).map(function (n) { return '<button type="button" data-n="' + esc(n) + '">' + icon('add') + esc(n) + '</button>'; }).join('') + '</div><button class="ui-btn block" type="button" id="t-add" style="margin-top:16px">' + icon('add') + ' Add an exam</button></div>';
      if (on('homework') && S.hw.some(function (w) { return !w.done; })) h += hwHtml(S.hw.filter(function (w) { return !w.done; }).sort(byDue), 't-hw', '');
      $('#t-body').innerHTML = h; bindHw('#t-hw');
      $$('#t-pick [data-n]').forEach(function (b) { b.onclick = function () { openExam(null, null, b.getAttribute('data-n')); }; });
      $('#t-add').onclick = function () { openExam(null, null); };
      return;
    }
    var nx = ps[0], c = col(nx.s), dn = gap(td, nx.p.date), then = ps.filter(function (x) { return x !== nx; })[0];
    h += '<button class="rv-next" type="button" data-subj="' + nx.s.id + '" style="--c:' + c + ';--t:' + inkOn(c) + '"><small>Next exam</small><b>' + esc(nx.s.name) + '</b><span>' + esc(nx.p.label || 'Paper') + ' · ' + parse(nx.p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (nx.p.time ? ', ' + (nx.p.time < '12' ? 'morning' : 'afternoon') : '') + '</span>' + (then ? '<span style="margin-top:6px;font-size:14px">Then ' + esc(then.s.name) + ' in ' + plural(gap(td, then.p.date), 'day') + '</span>' : '') + '<span class="days"><em>' + (dn === 0 ? 'Today' : dn) + '</em>' + (dn === 0 ? '' : '<i>' + (dn === 1 ? 'day to go' : 'days to go') + '</i>') + '</span></button>';
    h += readyHtml(td, ps);
    var day = S.slots[td] || [], done = day.filter(function (x) { return x.done; }).length;
    if (day.length) h += '<div class="rv-prog"><div class="ui-ring" id="t-ring"></div><div><b>' + (done ? done + ' of ' + day.length + ' done' : plural(day.length, 'session') + ' today') + '</b><span>' + (done === day.length ? 'All done for today' : (done ? plural(day.length - done, 'session') + ' to go · about ' : 'About ') + ((day.length - done) * S.set.mins) + ' min') + '</span></div></div>';
    h += '<div class="rv-sec"><div class="rv-sh"><h2>Today’s sessions</h2><button type="button" id="t-extra">Add one</button></div>' + (day.length ? '<div class="rv-list">' + day.map(function (x) { return sesCard(x, td); }).join('') + '</div>' : '<p class="rv-quiet">' + (S.set.off.indexOf(new Date().getDay()) >= 0 ? 'A day off. Rest counts too.' : 'Nothing planned today.') + ' Tap Add one to fit in a session.</p>') + '</div>';
    if (on('homework')) { var hw = S.hw.filter(function (w) { return !w.done && w.due <= add(td, 7); }).sort(byDue), later = S.hw.filter(function (w) { return !w.done && w.due > add(td, 7); }).length; h += hwHtml(hw, 't-hw', 'Nothing due this week.' + (later ? ' ' + plural(later, 'piece') + ' due after that.' : ' Tap Add when you’re set some.')); }
    var tm = add(td, 1), tmr = S.slots[tm] || [];
    if (tmr.length) h += '<div class="rv-sec" data-f="tomorrow"><div class="rv-sh"><h2>Tomorrow</h2><span>' + plural(tmr.length, 'session') + '</span></div><div class="rv-pills" style="padding:0 var(--side)">' + tmr.map(function (x) { var s = subOf(x.sub); if (!s) return ''; var cc = col(s); return '<span class="rv-pill" style="--c:' + cc + ';--t:' + inkOn(cc) + '"><span>' + esc(s.name) + '</span></span>'; }).join('') + '</div></div>';
    $('#t-body').innerHTML = h;
    if ($('#t-ring')) UI.ring($('#t-ring'), day.length ? done / day.length : 0, 58, 7);
    $('#t-extra').onclick = function () { addExtra(td); };
    bindSes('#t-body'); bindHw('#t-hw'); bindReady();
    wk.hidden = false;
    UI.week(wk, { sel: td, frac: function (k) { var d = S.slots[k] || []; return d.length ? d.filter(function (x) { return x.done; }).length / d.length : null; }, onTap: function (k) { openDay(k); } });
  }
  function bindSes(scope) {
    $$(scope + ' [data-subj]').forEach(function (b) { b.onclick = function () { openSubj(b.getAttribute('data-subj')); }; });
    $$(scope + ' [data-start]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-start').split('|'); startTimer(p[0], p[1]); }; });
    $$(scope + ' [data-undo]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-undo').split('|'), x = slot(p[0], p[1]); if (!x) return; x.done = false; S.log = S.log.filter(function (l) { return l.slot !== x.id; }); save(); renderAll(); UI.toast('Marked as not done'); }; });
    $$(scope + ' [data-ses]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-ses').split('|'); openSes(p[0], p[1]); }; });
  }
  var slot = function (k, id) { return (S.slots[k] || []).filter(function (x) { return x.id === id; })[0]; };
  var NS = null;
  function addExtra(k) {
    var cands = S.subs.filter(function (s) { return nextPaper(s, k); });
    if (!cands.length) { UI.toast('Add an exam first'); return; }
    NS = { k: k, sub: cands[0].id, topic: '', mins: [15, 25, 30, 45, 60].indexOf(S.set.mins) >= 0 ? S.set.mins : 45, cands: cands };
    $('#n-t').textContent = k === today() ? 'A session today' : parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
    paintNew(); UI.sheet('sh-new');
  }
  function paintNew() {
    var sb = subOf(NS.sub), tops = (sb && sb.topics) || [], now = NS.k === today();
    var h = '<span class="rv-lab" style="margin-top:4px">Subject</span><div class="rv-chips" id="n-sub">' + NS.cands.map(function (o) { return '<button type="button" data-s="' + o.id + '"' + (o.id === NS.sub ? ' class="on"' : '') + '><em style="background:' + col(o) + '"></em>' + esc(o.name) + '</button>'; }).join('') + '</div>';
    if (tops.length && on('topics')) h += '<span class="rv-lab">Topic</span><div class="rv-chips" id="n-top"><button type="button" data-t=""' + (!NS.topic ? ' class="on"' : '') + '>Pick for me</button>' + tops.map(function (t) { return '<button type="button" data-t="' + t.id + '"' + (NS.topic === t.id ? ' class="on"' : '') + '><em style="background:' + ['var(--ink3)', 'var(--red)', 'var(--amber)', 'var(--green)'][t.r || 0] + '"></em>' + esc(t.t) + '</button>'; }).join('') + '</div>';
    h += '<span class="rv-lab">How long</span><div class="ui-seg" id="n-min">' + [15, 25, 30, 45, 60].map(function (m) { return '<button type="button" data-v="' + m + '"' + (m === NS.mins ? ' class="on"' : '') + '>' + m + (m === 15 ? ' min' : '') + '</button>'; }).join('') + '</div>';
    h += '<div style="display:grid;grid-template-columns:' + (now ? '1fr 1fr' : '1fr') + ';gap:10px;margin-top:22px"><button class="ui-btn gray block" type="button" id="n-add">' + icon('add') + (now ? ' Add to today' : ' Add it') + '</button>' + (now ? '<button class="ui-btn block" type="button" id="n-go">' + icon('play') + ' Start now</button>' : '') + '</div><div style="height:16px"></div>';
    $('#n-body').innerHTML = h;
    $$('#n-sub [data-s]').forEach(function (b) { b.onclick = function () { NS.sub = b.getAttribute('data-s'); NS.topic = ''; paintNew(); }; });
    $$('#n-top [data-t]').forEach(function (b) { b.onclick = function () { NS.topic = b.getAttribute('data-t'); paintNew(); }; });
    $$('#n-min [data-v]').forEach(function (b) { b.onclick = function () { NS.mins = +b.getAttribute('data-v'); paintNew(); }; });
    var put = function () { var sb2 = subOf(NS.sub), used = {}, k = NS.k; (S.slots[k] || []).forEach(function (x) { if (x.topic) used[x.topic] = 1; }); var x = { id: uid(), sub: sb2.id, topic: NS.topic || pickTopic(sb2, k, used), mins: NS.mins }; (S.slots[k] = S.slots[k] || []).push(x); save(); return x; };
    $('#n-add').onclick = function () { var x = put(), sb2 = subOf(x.sub); UI.close('sh-new'); renderAll(); UI.toast(sb2.name + ' added'); };
    if ($('#n-go')) $('#n-go').onclick = function () { var x = put(); UI.close('sh-new'); renderAll(); startTimer(NS.k, x.id); };
  }
  $('#n-cancel').onclick = function () { UI.close('sh-new'); };

  /* ---------- ready for the exam, and homework ---------- */
  function readyList(sb) {
    var n = sb.name.toLowerCase(), L = ['Black pens, and a spare', 'Pencil, rubber and ruler', 'A clear pencil case'];
    if (/math|statistic/.test(n)) L.push('Calculator, protractor and compass');
    else if (/physic|chem|biolog|science|econom|business|geograph|computer|account|psycholog/.test(n)) L.push('A calculator that works');
    L.push('Water in a clear bottle', 'Your candidate number', 'Phone and smartwatch put away');
    return L;
  }
  function readyHtml(td, ps) {
    var soon = ps.filter(function (x) { return gap(td, x.p.date) <= 1; })[0]; if (!soon) return '';
    var L = readyList(soon.s), got = S.ready[soon.p.id] || [], g = gap(td, soon.p.date);
    return '<div class="rv-sec" id="t-ready"><div class="rv-sh"><h2>' + (g === 0 ? 'Ready for today?' : 'Ready for tomorrow?') + '</h2><span>' + got.length + ' of ' + L.length + '</span></div><div class="rv-chk" data-rp="' + soon.p.id + '">' + L.map(function (t, i) { var o = got.indexOf(i) >= 0; return '<button type="button" data-rd="' + i + '"' + (o ? ' class="on"' : '') + ' aria-pressed="' + o + '"><span class="rv-tick' + (o ? ' on' : '') + '">' + icon('check') + '</span><span>' + esc(t) + '</span></button>'; }).join('') + '</div><p class="rv-quiet" style="font-size:14px;margin-top:10px">' + esc(soon.s.name) + ' ' + esc(soon.p.label || 'paper') + (soon.p.time ? ', ' + (soon.p.time < '12' ? 'in the morning' : 'in the afternoon') : '') + (soon.p.room ? ', ' + esc(soon.p.room) : '') + '. Get there early, and eat something first.</p></div>';
  }
  function bindReady() {
    $$('#t-ready [data-rd]').forEach(function (b) { b.onclick = function () { var box = b.parentNode, pid = box.getAttribute('data-rp'), i = +b.getAttribute('data-rd'), a = S.ready[pid] = S.ready[pid] || [], j = a.indexOf(i), o = j < 0; if (o) a.push(i); else a.splice(j, 1); save(); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); b.querySelector('.rv-tick').classList.toggle('on', o); var sp = $('#t-ready .rv-sh span'); if (sp) sp.textContent = a.length + ' of ' + box.children.length; if (o && a.length === box.children.length) UI.toast('All set. Good luck'); }; });
  }
  var byDue = function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; };
  var hwOf = function (id) { return S.hw.filter(function (w) { return w.id === id; })[0]; };
  function dueTxt(w) { var g = gap(today(), w.due); if (w.done) return 'Done'; if (g < 0) return 'Overdue by ' + plural(-g, 'day'); if (g === 0) return 'Due today'; if (g === 1) return 'Due tomorrow'; if (g < 7) return 'Due ' + parse(w.due).toLocaleDateString('en-GB', { weekday: 'long' }); return 'Due ' + parse(w.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
  function hwRow(w) { var sb = subOf(w.sub), late = !w.done && w.due < today(); return '<div class="ui-row rv-hw' + (w.done ? ' done' : '') + '"><button type="button" class="rv-tick' + (w.done ? ' on' : '') + '" data-hwt="' + w.id + '" aria-label="' + (w.done ? 'Done. Tap to undo' : 'Mark ' + esc(w.t) + ' as done') + '">' + icon('check') + '</button><button type="button" class="ui-row-main" data-hw="' + w.id + '"><span class="ui-row-title">' + esc(w.t) + '</span><span class="ui-row-sub">' + (sb ? esc(sb.name) + ' · ' : '') + '<span' + (late ? ' style="color:var(--bad);font-weight:600"' : '') + '>' + dueTxt(w) + '</span></span></button></div>'; }
  function hwHtml(list, id, emptyTxt) { return '<div class="rv-sec" id="' + id + '" data-f="homework"><div class="rv-sh"><h2>Homework</h2><button type="button" data-hwadd>Add</button></div>' + (list.length ? '<div class="ui-list" style="margin:0 var(--side)">' + list.map(hwRow).join('') + '</div>' : '<p class="rv-quiet">' + emptyTxt + '</p>') + '</div>'; }
  function bindHw(scope, sid) {
    $$(scope + ' [data-hwadd]').forEach(function (b) { b.onclick = function () { openHw(null, sid || ''); }; });
    $$(scope + ' [data-hw]').forEach(function (b) { b.onclick = function () { openHw(b.getAttribute('data-hw')); }; });
    $$(scope + ' [data-hwt]').forEach(function (b) { b.onclick = function () { var w = hwOf(b.getAttribute('data-hwt')); if (!w) return; w.done = !w.done; w.at = w.done ? Date.now() : 0; save(); b.classList.toggle('on', w.done); var row = b.parentNode; row.classList.toggle('done', w.done); setTimeout(renderAll, w.done ? 420 : 0); if (w.done) UI.toast('Homework done', { undo: function () { w.done = false; w.at = 0; save(); renderAll(); } }); }; });
  }
  var HW = null;
  function openHw(id, sid) {
    var w = id ? hwOf(id) : null;
    HW = { w: w, sub: w ? (w.sub || '') : (sid || ''), due: w ? w.due : add(today(), 1) };
    $('#hw-h').textContent = w ? 'Homework' : 'Add homework'; $('#hw-t').value = w ? w.t : ''; $('#hw-delw').hidden = !w;
    paintHw(); UI.sheet('sh-hw');
  }
  function paintHw() {
    $('#hw-s').innerHTML = '<button type="button" data-s=""' + (!HW.sub ? ' class="on"' : '') + '>None</button>' + S.subs.map(function (o) { return '<button type="button" data-s="' + o.id + '"' + (HW.sub === o.id ? ' class="on"' : '') + '><em style="background:' + col(o) + '"></em>' + esc(o.name) + '</button>'; }).join('');
    var td = today(), d0 = parse(td), fri = add(td, ((5 - d0.getDay() + 7) % 7) || 7), Q = [[add(td, 1), 'Tomorrow'], [add(td, 2), 'In 2 days']];
    if (fri !== Q[0][0] && fri !== Q[1][0]) Q.push([fri, 'Friday']);
    Q.push([add(td, 7), 'In a week']);
    $('#hw-d').innerHTML = Q.map(function (q) { return '<button type="button" data-d="' + q[0] + '"' + (HW.due === q[0] ? ' class="on"' : '') + '>' + q[1] + '</button>'; }).join('');
    $('#hw-date').value = HW.due || '';
    $$('#hw-s [data-s]').forEach(function (b) { b.onclick = function () { HW.sub = b.getAttribute('data-s'); paintHw(); }; });
    $$('#hw-d [data-d]').forEach(function (b) { b.onclick = function () { HW.due = b.getAttribute('data-d'); paintHw(); }; });
  }
  $('#hw-date').onchange = function () { if (this.value) { HW.due = this.value; paintHw(); } };
  $('#hw-cancel').onclick = function () { UI.close('sh-hw'); };
  $('#hw-save').onclick = function () {
    var t = $('#hw-t').value.trim().replace(/\\s+/g, ' ');
    if (!t) { UI.need('#hw-t', 'What is it?'); return; }
    if (!HW.due) { UI.need('#hw-date', 'When is it due?'); return; }
    if (HW.w) { HW.w.t = t.slice(0, 80); HW.w.sub = HW.sub; HW.w.due = HW.due; } else S.hw.push({ id: uid(), t: t.slice(0, 80), sub: HW.sub, due: HW.due, done: false, at: 0 });
    save(); UI.close('sh-hw'); renderAll(); UI.toast(HW.w ? 'Saved' : 'Homework added');
  };
  $('#hw-del').onclick = function () { var w = HW.w, i = S.hw.indexOf(w); if (i < 0) return; S.hw.splice(i, 1); save(); UI.close('sh-hw'); renderAll(); UI.toast('Homework deleted', { undo: function () { S.hw.splice(i, 0, w); save(); renderAll(); } }); };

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
  function finishSes(k, x, mins, how, m, quiet) {
    x.done = true; S.log.push({ id: uid(), at: Date.now(), slot: x.id, sub: x.sub, topic: x.topic, mins: Math.max(1, Math.round(mins)), how: how || 0, m: m || '' });
    if (how && x.topic) { var s = subOf(x.sub), t = s && (s.topics || []).filter(function (y) { return y.id === x.topic; })[0]; if (t) t.r = how; }
    save(); renderAll(); var nb = newBadges(), msg = nb.length ? 'New badge: ' + nb[0] : 'Session saved';
    if (!quiet) UI.toast(msg);
    return msg;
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
    if (l <= 0 && !TM.over) { TM.over = true; clearInterval(tick); chime(); if (TM.brk) breakOver(); else askHow(); }
  }
  function paintCtl() {
    $('#tm-bot').innerHTML = '<button type="button" class="main" id="tm-p">' + icon(TM.paused ? 'play' : 'pause') + (TM.paused ? 'Resume' : 'Pause') + '</button><button type="button" id="tm-end">Finish early</button>';
    $('#tm-p').onclick = function () { if (TM.paused) { TM.end += Date.now() - TM.paused; TM.paused = 0; } else TM.paused = Date.now(); S.run = TM.paused ? null : { k: TM.k, id: TM.x.id, end: TM.end }; save(); paintCtl(); paint(); };
    $('#tm-end').onclick = function () { clearInterval(tick); TM.over = true; askHow(); };
  }
  function askHow() {
    var remain = Math.max(0, (TM.end - (TM.paused || Date.now())) / 1000), spent = Math.max(1, Math.round((TM.total - remain) / 60));
    TM.spent = spent; S.run = null; save();
    var x = TM.x, s = subOf(x.sub), tp = (s.topics || []).filter(function (t) { return t.id === x.topic; })[0], how = 0, m = '';
    $('#tm-mid').innerHTML = '<div class="rv-dial" style="width:min(42vw, 19vh, 170px)"><svg viewBox="0 0 220 220"><circle class="tr" cx="110" cy="110" r="100"/><circle class="bar" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="' + (628.3 * (1 - Math.min(1, spent / x.mins))).toFixed(1) + '"/></svg><span style="position:relative;width:38%;height:38%;display:grid;place-items:center">' + icon('check').replace('<svg', '<svg style="width:100%;height:100%;stroke-width:2.4"') + '</span></div><h2>' + (spent >= x.mins ? 'Session done' : plural(spent, 'minute') + ' done') + '</h2><p>' + (tp ? 'How sure are you on ' + esc(tp.t) + ' now?' : 'How did it go?') + '</p><div class="rv-how" id="tm-how"><button type="button" data-h="1"><em style="background:var(--red)"></em>Not yet</button><button type="button" data-h="2"><em style="background:var(--amber)"></em>Getting there</button><button type="button" data-h="3"><em style="background:var(--green)"></em>Got it</button></div><p style="font-size:15px;margin-top:2px">How did you revise?</p><div class="rv-meth" id="tm-m">' + METHODS.map(function (q) { return '<button type="button" data-m="' + q[0] + '">' + q[1] + '</button>'; }).join('') + '</div>';
    $('#tm-bot').innerHTML = '<button type="button" class="main" id="tm-save">Save</button><button type="button" id="tm-brk">' + icon('cup') + 'Save, then a break</button>';
    $$('#tm-m [data-m]').forEach(function (b) { b.onclick = function () { m = m === b.getAttribute('data-m') ? '' : b.getAttribute('data-m'); $$('#tm-m [data-m]').forEach(function (y) { y.classList.toggle('on', y.getAttribute('data-m') === m); }); }; });
    $('#tm-brk').onclick = function () { var k = TM.k; closeTimer(); startBreak(5, finishSes(k, x, spent, how, m, true)); };
    $$('#tm-how [data-h]').forEach(function (b) { b.onclick = function () { how = +b.getAttribute('data-h'); $$('#tm-how [data-h]').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
    $('#tm-save').onclick = function () { var k = TM.k; closeTimer(); finishSes(k, x, spent, how, m); };
  }
  function closeTimer() { clearInterval(tick); TM = null; $('#tm').hidden = true; }
  var DIAL = '<div class="rv-dial"><svg viewBox="0 0 220 220"><circle class="tr" cx="110" cy="110" r="100"/><circle class="bar" id="tm-bar" cx="110" cy="110" r="100" stroke-dasharray="628.3" stroke-dashoffset="0"/></svg><b id="tm-left"></b></div>';
  function startBreak(min, msg) {
    TM = { brk: true, end: Date.now() + min * 6e4, total: min * 60, paused: 0 };
    var el = $('#tm'); el.style.setProperty('--c', '#1f2a37'); el.style.setProperty('--t', '#ffffff'); el.hidden = false;
    $('#tm-x').innerHTML = icon('close'); $('#tm-t').textContent = min + ' minute break';
    $('#tm-mid').innerHTML = (msg ? '<span class="rv-saved">' + icon('check') + esc(msg) + '</span>' : '') + '<h2>Have a break</h2><p>Stand up, get some water, look at something far away. Your phone can wait.</p>' + DIAL;
    $('#tm-bot').innerHTML = '<button type="button" class="main" id="tm-back">Back to it</button>';
    $('#tm-back').onclick = function () { closeTimer(); renderAll(); };
    clearInterval(tick); tick = setInterval(paint, 1000); paint();
  }
  function breakOver() {
    $('#tm-mid').innerHTML = '<h2>Break’s over</h2><p>Ready for the next one?</p>' + DIAL.replace('stroke-dashoffset="0"', 'stroke-dashoffset="628.3"');
    $('#tm-left') && ($('#tm-left').textContent = '0:00');
    $('#tm-bot').innerHTML = '<button type="button" class="main" id="tm-back">Done</button>';
    $('#tm-back').onclick = function () { closeTimer(); renderAll(); };
  }
  $('#tm-x').onclick = function () { if (TM && TM.brk) { closeTimer(); renderAll(); return; } if (TM && !TM.over) { var w = TM; closeTimer(); S.run = null; save(); UI.toast('Session stopped', { undo: function () { TM = w; S.run = { k: w.k, id: w.x.id, end: w.end }; save(); showTimer(); } }); } else { closeTimer(); renderAll(); } };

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
  var EV = 'up', CM = null, CSEL = null;
  var lenTxt = function (n) { return n ? (n >= 60 ? Math.floor(n / 60) + ' h' + (n % 60 ? ' ' + (n % 60) : '') : n + ' min') : ''; };
  function xCard(x) {
    var c = col(x.s), n = gap(today(), x.p.date), sub2 = [x.p.room ? esc(x.p.room) : '', lenTxt(x.p.len)].filter(Boolean).join(' · ');
    return '<button class="rv-xc" type="button" data-pap="' + x.s.id + '|' + x.p.id + '" style="--c:' + c + ';--t:' + inkOn(c) + '"><span class="m"><b>' + esc(x.s.name) + '</b><small>' + esc(x.p.label || 'Paper') + ' · ' + parse(x.p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + (x.p.time ? ', ' + (x.p.time < '12' ? 'morning' : 'afternoon') : '') + '</small>' + (sub2 ? '<small>' + sub2 + '</small>' : '') + '</span><span class="n">' + (n < 0 ? '<b style="font-size:17px">Done</b>' : '<b>' + (n === 0 ? 'Today' : n) + '</b>' + (n === 0 ? '' : '<small>' + (n === 1 ? 'day' : 'days') + '</small>')) + '</span></button>';
  }
  function doneCard(x) {
    var c = col(x.s), W = ['Rough', 'OK', 'Went well'];
    return '<div class="rv-exam"><span class="rv-tile" style="--c:' + c + ';--t:' + inkOn(c) + '">' + esc(x.s.name.charAt(0).toUpperCase()) + '</span><span class="m"><b>' + esc(x.s.name) + ' · ' + esc(x.p.label || 'Paper') + '</b><small>' + parse(x.p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) + '</small><span class="rv-went">' + W.map(function (w, i) { return '<button type="button" data-went="' + x.s.id + '|' + x.p.id + '|' + (i + 1) + '"' + (x.p.went === i + 1 ? ' class="on"' : '') + ' aria-pressed="' + (x.p.went === i + 1) + '">' + w + '</button>'; }).join('') + '</span></span></div>';
  }
  function subjGrid() {
    return '<div class="rv-sec"><div class="rv-sh"><h2>Subjects</h2><span data-f="topics">red, amber, green</span></div><div class="rv-subj">' + S.subs.map(function (sb) { var r = ragOf(sb), n = (sb.topics || []).length || 1, c = col(sb), mins = S.log.filter(function (l) { return l.sub === sb.id; }).reduce(function (a, l) { return a + l.mins; }, 0); return '<button class="rv-sc" type="button" data-subj="' + sb.id + '"><span class="h"><span class="rv-dot" style="background:' + c + ';width:12px;height:12px"></span><b>' + esc(sb.name) + '</b></span><span class="rv-rag" data-f="topics">' + ((sb.topics || []).length ? '<em style="width:' + (r[1] / n * 100) + '%;background:var(--red)"></em><em style="width:' + (r[2] / n * 100) + '%;background:var(--amber)"></em><em style="width:' + (r[3] / n * 100) + '%;background:var(--green)"></em>' : '') + '</span><small>' + (on('topics') ? ((sb.topics || []).length ? plural((sb.topics || []).length, 'topic') : 'No topics yet') + ' · ' : '') + (mins >= 60 ? (Math.round(mins / 6) / 10) + ' h' : mins + ' min') + ' revised</small></button>'; }).join('') + '</div></div>';
  }
  function renderExams() {
    var td = today(), ps = allPapers(), up = ps.filter(function (x) { return x.p.date >= td; }), past = ps.filter(function (x) { return x.p.date < td; });
    $('#e-sub').textContent = up.length ? plural(up.length, 'paper') + ' to go' : S.subs.length ? 'No exams coming up' : 'Add your subjects and dates';
    $('#e-add').innerHTML = icon('add');
    if (!S.subs.length) {
      $('#e-body').innerHTML = '<div class="rv-start">' + ART + '<b>Add your first exam</b><p>Each subject with its papers and dates. Topics can come later.</p><button class="ui-btn block" type="button" id="e-first">' + icon('add') + ' Add an exam</button></div>';
      $('#e-first').onclick = function () { openExam(null, null); };
      return;
    }
    var h = '<div class="ui-seg" id="e-seg" style="margin:14px var(--side) 0"><button type="button" data-v="up">Coming up</button><button type="button" data-v="cal">Calendar</button><button type="button" data-v="done">Done</button></div>';
    if (EV === 'up') h += '<div class="rv-sec" style="margin-top:16px">' + (up.length ? '<div class="rv-list">' + up.map(xCard).join('') + '</div>' : '<p class="rv-quiet">No exams coming up. Tap + to add one.</p>') + '</div>' + subjGrid();
    else if (EV === 'cal') h += '<div id="e-cal" class="rv-calbox"></div><div id="e-calday"></div>';
    else h += '<div class="rv-sec" style="margin-top:16px">' + (past.length ? '<div class="rv-list">' + past.slice().reverse().map(doneCard).join('') + '</div><p class="rv-quiet" style="margin-top:12px;font-size:14px">How each one went is just for you, to look back on before the next.</p>' : '<p class="rv-quiet">Exams you’ve sat show here, with how each one went.</p>') + '</div>';
    $('#e-body').innerHTML = h;
    $$('#e-seg [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === EV); b.onclick = function () { if (EV === b.getAttribute('data-v')) return; EV = b.getAttribute('data-v'); renderExams(); }; });
    if (EV === 'cal') drawCal();
    $$('#e-body [data-pap]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-pap').split('|'); openExam(p[0], p[1]); }; });
    $$('#e-body [data-subj]').forEach(function (b) { b.onclick = function () { openSubj(b.getAttribute('data-subj')); }; });
    $$('#e-body [data-went]').forEach(function (b) { b.onclick = function () { var q = b.getAttribute('data-went').split('|'), sb = subOf(q[0]), pa = sb && (sb.papers || []).filter(function (y) { return y.id === q[1]; })[0]; if (!pa) return; var v = +q[2]; pa.went = pa.went === v ? 0 : v; save(); renderExams(); }; });
  }
  function drawCal() {
    var el = $('#e-cal'); if (!el) return; var by = {};
    allPapers().forEach(function (x) { (by[x.p.date] = by[x.p.date] || []).push(x); });
    if (!CM) { var nx = allPapers().filter(function (x) { return x.p.date >= today(); })[0]; CM = nx ? parse(nx.p.date) : new Date(); }
    var o = { month: CM, future: true, tapFuture: true, sel: CSEL, onTap: function (k) { CSEL = CSEL === k ? null : k; drawCal(); } };
    var dots = function () {
      CM = o.month;
      el.querySelectorAll('[data-d]').forEach(function (b) { var ex = by[b.getAttribute('data-d')]; if (!ex) return; b.insertAdjacentHTML('beforeend', '<i class="rv-cdot">' + ex.slice(0, 3).map(function (x) { return '<em style="background:' + col(x.s) + '"></em>'; }).join('') + '</i>'); b.setAttribute('aria-label', b.textContent + ', ' + ex.map(function (x) { return x.s.name; }).join(', ')); });
      el.querySelectorAll('[data-cal]').forEach(function (b) { b.addEventListener('click', function () { CSEL = null; dots(); calList(by); }); });
    };
    UI.calendar(el, o); dots(); calList(by);
  }
  function calList(by) {
    var m = CM, ym = m.getFullYear() + '-' + ('0' + (m.getMonth() + 1)).slice(-2), list = CSEL ? (by[CSEL] || []) : allPapers().filter(function (x) { return x.p.date.slice(0, 7) === ym; });
    var t = CSEL ? (CSEL === today() ? 'Today' : parse(CSEL).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) : 'In ' + m.toLocaleDateString('en-GB', { month: 'long' });
    $('#e-calday').innerHTML = '<div class="rv-sec" style="margin-top:18px"><div class="rv-sh"><h2>' + t + '</h2><span>' + (list.length ? plural(list.length, 'paper') : '') + '</span></div>' + (list.length ? '<div class="rv-list">' + list.map(xCard).join('') + '</div>' : '<p class="rv-quiet">' + (CSEL ? 'No exams on this day.' : 'No exams this month.') + '</p>') + '</div>';
    $$('#e-calday [data-pap]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-pap').split('|'); openExam(p[0], p[1]); }; });
  }
  $('#e-add').onclick = function () { openExam(null, null); };

  var XS = null;
  function openExam(sid, pid, name) {
    var s = sid ? subOf(sid) : null, p = s && pid ? (s.papers || []).filter(function (q) { return q.id === pid; })[0] : null;
    XS = { s: s, p: p, when: p ? (p.time || '') : '09:00', len: p ? (p.len || 0) : 0 };
    $('#x-room').value = p ? (p.room || '') : '';
    $('#x-t').textContent = p ? 'Edit exam' : 'Add an exam'; $('#x-save').textContent = p ? 'Save' : 'Add';
    $('#x-subj').value = s ? s.name : (name || ''); $('#x-subj').disabled = !!p;
    $('#x-paper').value = p ? (p.label || '') : (s ? 'Paper ' + (((s.papers || []).length) + 1) : 'Paper 1');
    $('#x-date').value = p ? p.date : ''; $('#x-delw').hidden = !p;
    var have = S.subs.map(function (o) { return o.name.toLowerCase(); });
    $('#x-pick').hidden = !!p;
    $('#x-pick').innerHTML = S.subs.map(function (o) { return '<button type="button" data-n="' + esc(o.name) + '"><em style="background:' + col(o) + '"></em>' + esc(o.name) + '</button>'; }).join('') + PICK.filter(function (n) { return have.indexOf(n.toLowerCase()) < 0; }).slice(0, 12).map(function (n) { return '<button type="button" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('');
    paintPick(); paintWhen(); paintLen();
    UI.sheet('sh-exam');
  }
  function paintPick() { var v = $('#x-subj').value.trim().toLowerCase(); $$('#x-pick [data-n]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-n').toLowerCase() === v); b.onclick = function () { $('#x-subj').value = b.getAttribute('data-n'); var o = S.subs.filter(function (q) { return q.name.toLowerCase() === b.getAttribute('data-n').toLowerCase(); })[0]; $('#x-paper').value = o ? 'Paper ' + ((o.papers || []).length + 1) : 'Paper 1'; paintPick(); }; }); }
  function paintWhen() { $$('#x-when [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === XS.when); b.onclick = function () { XS.when = b.getAttribute('data-v'); paintWhen(); }; }); }
  function paintLen() { $$('#x-len [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === XS.len); b.onclick = function () { XS.len = +b.getAttribute('data-v'); paintLen(); }; }); }
  $('#x-subj').oninput = paintPick;
  $('#x-cancel').onclick = function () { UI.close('sh-exam'); };
  $('#x-save').onclick = function () {
    var name = $('#x-subj').value.trim().replace(/\\s+/g, ' '), date = $('#x-date').value, label = $('#x-paper').value.trim() || 'Paper';
    if (!name) { UI.need('#x-subj', 'Which subject?'); return; }
    if (!date) { UI.need('#x-date', 'When is it?'); return; }
    var s = XS.s || S.subs.filter(function (o) { return o.name.toLowerCase() === name.toLowerCase(); })[0], isNew = !s;
    if (!s) { var usedC = S.subs.map(function (o) { return o.col; }), ci = 0; for (var i = 0; i < COLS.length; i++) if (usedC.indexOf(i) < 0) { ci = i; break; } s = { id: uid(), name: name.slice(0, 40), col: ci, conf: 2, papers: [], topics: [] }; S.subs.push(s); }
    var room = $('#x-room').value.trim().slice(0, 40);
    if (XS.p) { XS.p.date = date; XS.p.time = XS.when; XS.p.label = label.slice(0, 40); XS.p.len = XS.len; XS.p.room = room; }
    else s.papers.push({ id: uid(), label: label.slice(0, 40), date: date, time: XS.when, len: XS.len, room: room });
    build(today()); save(); UI.close('sh-exam'); renderAll();
    UI.toast(XS.p ? 'Saved' : (isNew ? s.name + ' added · timetable made' : s.name + ' ' + label + ' added'));
  };
  $('#x-del').onclick = function () { var s = XS.s, p = XS.p; if (!s || !p) return; var i = s.papers.indexOf(p); s.papers.splice(i, 1); build(today()); save(); UI.close('sh-exam'); renderAll(); UI.toast('Paper deleted', { undo: function () { s.papers.splice(i, 0, p); build(today()); save(); renderAll(); } }); };

  var CS = null;
  function openSubj(id) { CS = subOf(id); if (!CS) return; renderSubj(); if (UI.top() !== 'subj') UI.push('subj'); }
  function renderSubj() {
    var s = CS; if (!s) return; var c = col(s), td = today(), np = nextPaper(s, td), r = ragOf(s), mins = S.log.filter(function (l) { return l.sub === s.id; }).reduce(function (a, l) { return a + l.mins; }, 0), sess = S.log.filter(function (l) { return l.sub === s.id; }).length, n = (s.topics || []).length;
    $('#j-nt').textContent = s.name;
    var wa = workingAt(s), gtx = s.tg || wa ? (s.tg ? 'Target ' + esc(s.tg) : 'No target yet') + (wa ? ' · working at ' + esc(wa.g) : '') : 'Set a target grade';
    var h = '<div class="rv-band" style="--c:' + c + ';--t:' + inkOn(c) + '"><h2>' + esc(s.name) + '</h2><p>' + (np ? (np.label || 'Paper') + ' in ' + plural(gap(td, np.date), 'day') + ', ' + parse(np.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'No exams coming up') + '</p><button class="rv-gl" type="button" id="j-gr" data-f="grades">' + icon('target') + gtx + '</button><div class="figs"><div><b>' + sess + '</b><small>sessions</small></div><div><b>' + (mins >= 60 ? (Math.round(mins / 6) / 10) + ' h' : mins + 'm') + '</b><small>revised</small></div><div><b>' + (n ? Math.round(r[3] / n * 100) + '%' : '–') + '</b><small>topics green</small></div></div></div>';
    h += '<div class="rv-sec" style="margin-top:20px"><div class="rv-sh"><h2>Papers</h2><button type="button" id="j-addp">Add</button></div><div class="ui-list" style="margin:0 var(--side)">' + ((s.papers || []).length ? s.papers.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (p) { var g = gap(td, p.date); return '<button class="ui-row" type="button" data-p="' + p.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(p.label || 'Paper') + '</span><span class="ui-row-sub">' + parse(p.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }) + '</span></span><span class="ui-row-value">' + (g < 0 ? 'Done' : g === 0 ? 'Today' : plural(g, 'day')) + '</span></button>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-sub">No papers yet</span></span></div>') + '</div></div>';
    if (on('papers')) {
      var pps = ppsOf(s.id);
      h += '<div class="rv-sec" id="j-pp" data-f="papers"><div class="rv-sh"><h2>Past papers</h2><button type="button" id="j-addpp">Log one</button></div>' + (pps.length >= 2 ? '<div id="j-ppl" style="padding:0 var(--side);margin-bottom:12px"></div>' : '') + (pps.length ? '<div class="ui-list" style="margin:0 var(--side)">' + pps.slice().reverse().map(function (p) { return '<button class="ui-row" type="button" data-pp="' + p.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(p.name) + '</span><span class="ui-row-sub">' + p.got + ' out of ' + p.of + ' · ' + parse(p.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span></span><span class="ui-row-value"><b style="color:var(--ink)">' + pct(p) + '%</b>' + (p.grade && on('grades') ? '<span class="rv-gbadge">' + esc(p.grade) + '</span>' : '') + '</span></button>'; }).join('') + '</div>' : '<p class="rv-quiet">Past papers are the closest thing to the real exam. Log each one with your mark to see how you’re doing.</p>') + '</div>';
    }
    if (on('homework')) h += hwHtml(S.hw.filter(function (w) { return w.sub === s.id && !w.done; }).sort(byDue), 'j-hw', 'No homework for ' + esc(s.name) + '.');
    var LS = listFor(s), miss = LS ? LS[2].filter(function (t) { return !(s.topics || []).some(function (x) { return x.t.toLowerCase() === t.toLowerCase(); }); }) : [];
    h += '<div class="rv-sec" data-f="topics"><div class="rv-sh"><h2>Topics</h2><span>' + (n ? r[1] + ' red · ' + r[2] + ' amber · ' + r[3] + ' green' : 'Rate each one') + '</span></div><div style="display:flex;gap:8px;padding:0 var(--side);margin-bottom:10px"><input enterkeyhint="done" class="ui-input" id="j-new" type="text" maxlength="60" placeholder="Add a topic, like Cell biology" style="flex:1"><button class="ui-btn" type="button" id="j-addt" aria-label="Add the topic">' + icon('add') + '</button></div>';
    if (miss.length) h += '<div style="padding:0 var(--side) 12px"><button class="ui-btn tinted block" type="button" id="j-list">' + icon('add') + ' ' + (miss.length === LS[2].length ? 'Add ' + LS[1] : 'Add the ' + plural(miss.length, 'missing topic')) + '</button><p class="ui-footnote" style="margin:6px 0 0">' + LS[3] + '</p></div>';
    if (n) h += '<div class="ui-list" style="margin:0 var(--side)">' + s.topics.map(function (t) { return '<div class="ui-swipe" data-tid="' + t.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row rv-topic"><span class="t">' + esc(t.t) + '</span><span class="rv-ragbtns"><button type="button" data-r="1"' + (t.r === 1 ? ' class="on"' : '') + ' aria-label="Red: not yet">R</button><button type="button" data-r="2"' + (t.r === 2 ? ' class="on"' : '') + ' aria-label="Amber: getting there">A</button><button type="button" data-r="3"' + (t.r === 3 ? ' class="on"' : '') + ' aria-label="Green: got it">G</button></span></div></div>'; }).join('') + '</div><p class="rv-quiet" style="margin-top:10px;font-size:14px">Red topics come up most in your timetable. Swipe a topic to delete it.</p>';
    else h += '<p class="rv-quiet">Add the topics on your exam board’s list, then rate each one. You can paste a list, one topic on each line.</p>';
    h += '<div style="height:40px"></div>';
    $('#j-body').innerHTML = h;
    $('#j-addp').onclick = function () { openExam(s.id, null); };
    if ($('#j-gr')) $('#j-gr').onclick = function () { $('#j-edit').click(); };
    if ($('#j-addpp')) $('#j-addpp').onclick = function () { openPP(s.id, null); };
    $$('#j-body [data-pp]').forEach(function (b) { b.onclick = function () { openPP(null, b.getAttribute('data-pp')); }; });
    if ($('#j-ppl')) UI.line($('#j-ppl'), { points: ppsOf(s.id).map(function (p) { return { t: parse(p.d).getTime(), v: pct(p) }; }), fmt: function (v) { return Math.round(v) + '%'; }, height: 130 });
    bindHw('#j-hw', s.id);
    if ($('#j-list')) $('#j-list').onclick = function () { var added = miss.map(function (t) { return { id: uid(), t: t, r: 0 }; }); s.topics = (s.topics || []).concat(added); save(); renderSubj(); UI.toast(plural(added.length, 'topic') + ' added', { undo: function () { s.topics = s.topics.filter(function (x) { return added.indexOf(x) < 0; }); save(); renderSubj(); } }); };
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
  $('#j-edit').onclick = function () { var s = CS; if (!s) return; $('#j-name').value = s.name; JF = { col: s.col || 0, conf: s.conf || 2, q: s.q || guessQ(s), tg: s.tg || '', now: s.now || '' }; paintJ(); UI.sheet('sh-subj'); };
  var JF = null;
  function paintJ() { $('#j-cols').innerHTML = COLS.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="Colour ' + (i + 1) + '" style="background:' + c + '"' + (JF.col === i ? ' class="on"' : '') + '></button>'; }).join(''); $$('#j-cols [data-i]').forEach(function (b) { b.onclick = function () { JF.col = +b.getAttribute('data-i'); paintJ(); }; }); $$('#j-conf [data-v]').forEach(function (b) { b.classList.toggle('on', +b.getAttribute('data-v') === JF.conf); b.onclick = function () { JF.conf = +b.getAttribute('data-v'); paintJ(); }; });
    var sc = GR[JF.q] || GR.gcse; if (sc.indexOf(JF.tg) < 0) JF.tg = ''; if (sc.indexOf(JF.now) < 0) JF.now = '';
    $$('#j-q [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === JF.q); b.onclick = function () { JF.q = b.getAttribute('data-v'); paintJ(); }; });
    $('#j-tg').style.setProperty('--n', sc.length); $('#j-now').style.setProperty('--n', sc.length);
    $('#j-tg').innerHTML = sc.map(function (g) { return '<button type="button" data-g="' + g + '"' + (JF.tg === g ? ' class="on"' : '') + '>' + g + '</button>'; }).join('');
    $('#j-now').innerHTML = sc.map(function (g) { return '<button type="button" data-g="' + g + '"' + (JF.now === g ? ' class="on"' : '') + '>' + g + '</button>'; }).join('');
    $$('#j-tg [data-g]').forEach(function (b) { b.onclick = function () { JF.tg = JF.tg === b.getAttribute('data-g') ? '' : b.getAttribute('data-g'); paintJ(); }; });
    $$('#j-now [data-g]').forEach(function (b) { b.onclick = function () { JF.now = JF.now === b.getAttribute('data-g') ? '' : b.getAttribute('data-g'); paintJ(); }; }); }
  $('#j-cancel').onclick = function () { UI.close('sh-subj'); };
  $('#j-save').onclick = function () { var v = $('#j-name').value.trim(); if (!v) { UI.need('#j-name', 'Type a name'); return; } var s = CS, rebuildToo = s.conf !== JF.conf; s.name = v.slice(0, 40); s.col = JF.col; s.conf = JF.conf; s.q = JF.q; s.tg = JF.tg; s.now = JF.now; if (rebuildToo) build(today()); save(); UI.close('sh-subj'); renderSubj(); renderAll(); UI.toast('Saved'); };
  $('#j-del').onclick = function () { var s = CS, i = S.subs.indexOf(s), was = JSON.stringify(S.slots); S.subs.splice(i, 1); build(today()); save(); UI.close('sh-subj'); UI.pop(); renderAll(); UI.toast(s.name + ' deleted', { undo: function () { S.subs.splice(i, 0, s); S.slots = JSON.parse(was); save(); renderAll(); } }); };


  /* ---------- grades and past papers ---------- */
  var GR = { gcse: ['9', '8', '7', '6', '5', '4', '3', '2', '1'], alevel: ['A*', 'A', 'B', 'C', 'D', 'E'], btec: ['D*', 'D', 'M', 'P'] };
  var guessQ = function (sb) { return (sb.papers || []).length && /a.?level/i.test(sb.name) ? 'alevel' : 'gcse'; };
  var scale = function (sb) { return GR[(sb && sb.q) || 'gcse'] || GR.gcse; };
  var ppOf = function (id) { return S.pp.filter(function (p) { return p.id === id; })[0]; };
  var pct = function (p) { return p.of ? Math.round(p.got / p.of * 100) : 0; };
  var ppsOf = function (sid) { return S.pp.filter(function (p) { return p.sub === sid; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }); };
  function workingAt(sb) { if (!on('grades')) return null; var g = on('papers') ? ppsOf(sb.id).filter(function (p) { return p.grade && scale(sb).indexOf(p.grade) >= 0; }) : []; return g.length ? { g: g[g.length - 1].grade, from: 'paper' } : sb.now ? { g: sb.now, from: 'you' } : null; }
  // topic lists everyone shares: the GCSE maths areas, and AQA's GCSE science and geography topics
  var LISTS = [
    [/^(gcse )?math(s|ematics)?$/i, 'the 6 GCSE maths areas', ['Number', 'Algebra', 'Ratio, proportion and rates of change', 'Geometry and measures', 'Probability', 'Statistics'], 'The six areas every GCSE maths board covers.'],
    [/^(gcse )?biology$/i, 'AQA’s 7 Biology topics', ['Cell biology', 'Organisation', 'Infection and response', 'Bioenergetics', 'Homeostasis and response', 'Inheritance, variation and evolution', 'Ecology'], 'From AQA’s GCSE Biology spec. Other boards are close, so check yours.'],
    [/^(gcse )?chemistry$/i, 'AQA’s 10 Chemistry topics', ['Atomic structure and the periodic table', 'Bonding, structure and properties of matter', 'Quantitative chemistry', 'Chemical changes', 'Energy changes', 'The rate and extent of chemical change', 'Organic chemistry', 'Chemical analysis', 'Chemistry of the atmosphere', 'Using resources'], 'From AQA’s GCSE Chemistry spec. Other boards are close, so check yours.'],
    [/^(gcse )?physics$/i, 'AQA’s 8 Physics topics', ['Energy', 'Electricity', 'Particle model of matter', 'Atomic structure', 'Forces', 'Waves', 'Magnetism and electromagnetism', 'Space physics'], 'From AQA’s GCSE Physics spec. Other boards are close, so check yours.'],
    [/^(gcse )?geography$/i, 'AQA’s 8 Geography topics', ['The challenge of natural hazards', 'The living world', 'Physical landscapes in the UK', 'Urban issues and challenges', 'The changing economic world', 'The challenge of resource management', 'Issue evaluation', 'Fieldwork'], 'From AQA’s GCSE Geography spec. Check it against your board’s list.']
  ];
  var listFor = function (sb) { return LISTS.filter(function (l) { return l[0].test(sb.name.trim()); })[0] || null; };
  var PP = null;
  function ppYears() { var d = new Date(), y = d.getFullYear() - (d.getMonth() >= 7 ? 0 : 1), out = []; for (var i = 0; i < 4; i++) out.push('June ' + (y - i)); out.push('Specimen', 'Mock'); return out; }
  function openPP(sid, id) {
    var p = id ? ppOf(id) : null, sb = subOf(p ? p.sub : sid) || S.subs[0];
    if (!sb) { UI.toast('Add a subject first'); return; }
    var last = ppsOf(sb.id).slice(-1)[0];
    PP = { p: p, fixed: !!(sid || p), sub: sb.id, grade: p ? (p.grade || '') : '', weak: p ? (p.weak || []).slice() : [], y: '', pn: '' };
    $('#pp-t').textContent = p ? 'Past paper' : 'Log a past paper'; $('#pp-delw').hidden = !p;
    $('#pp-n').value = p ? p.name : ''; $('#pp-got').value = p ? p.got : ''; $('#pp-of').value = p ? p.of : (last ? last.of : ''); $('#pp-d').value = p ? p.d : today();
    paintPP(); UI.sheet('sh-pp');
  }
  function paintPP() {
    var sb = subOf(PP.sub);
    $('#pp-sw').hidden = PP.fixed;
    $('#pp-s').innerHTML = S.subs.map(function (o) { return '<button type="button" data-s="' + o.id + '"' + (o.id === PP.sub ? ' class="on"' : '') + '><em style="background:' + col(o) + '"></em>' + esc(o.name) + '</button>'; }).join('');
    $('#pp-q').innerHTML = ppYears().map(function (y) { return '<button type="button" data-y="' + y + '"' + (PP.y === y ? ' class="on"' : '') + '>' + y + '</button>'; }).join('') + ['Paper 1', 'Paper 2', 'Paper 3'].map(function (q) { return '<button type="button" data-pn="' + q + '"' + (PP.pn === q ? ' class="on"' : '') + '>' + q + '</button>'; }).join('');
    $('#pp-g').style.setProperty('--n', scale(sb).length);
    $('#pp-g').innerHTML = scale(sb).map(function (g) { return '<button type="button" data-g="' + g + '"' + (PP.grade === g ? ' class="on"' : '') + ' aria-pressed="' + (PP.grade === g) + '">' + g + '</button>'; }).join('');
    var tops = sb.topics || [];
    $('#pp-ww').hidden = !tops.length || !on('topics');
    $('#pp-w').innerHTML = tops.map(function (t) { return '<button type="button" data-w="' + t.id + '"' + (PP.weak.indexOf(t.id) >= 0 ? ' class="on"' : '') + '>' + esc(t.t) + '</button>'; }).join('');
    $$('#pp-s [data-s]').forEach(function (b) { b.onclick = function () { PP.sub = b.getAttribute('data-s'); PP.weak = []; PP.grade = ''; var l = ppsOf(PP.sub).slice(-1)[0]; if (l && !$('#pp-of').value) $('#pp-of').value = l.of; paintPP(); }; });
    var name = function () { $('#pp-n').value = [PP.y, PP.pn].filter(Boolean).join(' '); };
    $$('#pp-q [data-y]').forEach(function (b) { b.onclick = function () { PP.y = PP.y === b.getAttribute('data-y') ? '' : b.getAttribute('data-y'); name(); paintPP(); }; });
    $$('#pp-q [data-pn]').forEach(function (b) { b.onclick = function () { PP.pn = PP.pn === b.getAttribute('data-pn') ? '' : b.getAttribute('data-pn'); name(); paintPP(); }; });
    $$('#pp-g [data-g]').forEach(function (b) { b.onclick = function () { PP.grade = PP.grade === b.getAttribute('data-g') ? '' : b.getAttribute('data-g'); paintPP(); }; });
    $$('#pp-w [data-w]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-w'), i = PP.weak.indexOf(id); if (i >= 0) PP.weak.splice(i, 1); else PP.weak.push(id); paintPP(); }; });
    showPct();
  }
  function showPct() { var g = parseFloat($('#pp-got').value), o = parseFloat($('#pp-of').value); $('#pp-pct').textContent = o > 0 && g >= 0 && g <= o ? Math.round(g / o * 100) + '%' : ''; }
  $('#pp-got').oninput = showPct; $('#pp-of').oninput = showPct;
  $('#pp-cancel').onclick = function () { UI.close('sh-pp'); };
  $('#pp-save').onclick = function () {
    var got = parseFloat($('#pp-got').value), of = parseFloat($('#pp-of').value), name = $('#pp-n').value.trim().replace(/\\s+/g, ' ');
    if (!name) { UI.need('#pp-n', 'Which paper was it?'); return; }
    if (!(got >= 0)) { UI.need('#pp-got', 'How many marks did you get?'); return; }
    if (!(of > 0)) { UI.need('#pp-of', 'How many marks was it out of?'); return; }
    if (got > of) { UI.need('#pp-got', 'That’s more than it was out of'); return; }
    var sb = subOf(PP.sub), red = 0, rec = PP.p || { id: uid() };
    rec.sub = PP.sub; rec.name = name.slice(0, 50); rec.got = got; rec.of = of; rec.d = $('#pp-d').value || today(); rec.weak = PP.weak.slice(); if (on('grades')) rec.grade = PP.grade;
    if (!PP.p) S.pp.push(rec);
    (sb.topics || []).forEach(function (t) { if (PP.weak.indexOf(t.id) >= 0 && t.r !== 1) { t.r = 1; red++; } });
    if (red) build(today());
    save(); UI.close('sh-pp'); renderAll();
    var nb = newBadges();
    UI.toast(nb.length ? 'New badge: ' + nb[0] : red ? plural(red, 'topic') + ' marked red. They come up first now' : PP.p ? 'Saved' : pct(rec) + '% logged');
  };
  $('#pp-del').onclick = function () { var p = PP.p, i = S.pp.indexOf(p); if (i < 0) return; S.pp.splice(i, 1); save(); UI.close('sh-pp'); renderAll(); UI.toast('Paper deleted', { undo: function () { S.pp.splice(i, 0, p); save(); renderAll(); } }); };

  /* ---------- progress ---------- */
  var METHODS = [['cards', 'Flashcards'], ['pp', 'Past papers'], ['blurt', 'Blurting'], ['notes', 'Notes'], ['map', 'Mind maps'], ['teach', 'Teaching it'], ['video', 'Videos']];
  var GV = 'week';
  var fmtM = function (m) { m = Math.round(m); return m >= 60 ? (Math.round(m / 6) / 10) + ' h' : m + ' min'; };
  var dayOf = function (l) { return ymd(new Date(l.at)); };
  function revDays() { var d = {}; S.log.forEach(function (l) { d[dayOf(l)] = 1; }); Object.keys(S.slots).forEach(function (k) { if ((S.slots[k] || []).some(function (x) { return x.done; })) d[k] = 1; }); return d; }
  var BADGES = [['first', '1', 'First session', '#0b7a75', function (x) { return x.n >= 1; }], ['row3', '3', '3 days revised', '#e8590c', function (x) { return x.days >= 3; }], ['row7', '7', '7 days revised', '#d6336c', function (x) { return x.days >= 7; }], ['s25', '25', '25 sessions', '#4263eb', function (x) { return x.n >= 25; }], ['h10', '10h', '10 hours', '#7048e8', function (x) { return x.mins >= 600; }], ['h50', '50h', '50 hours', '#1098ad', function (x) { return x.mins >= 3000; }], ['rated', 'RAG', 'Every topic rated', '#2f9e44', function (x) { return x.rated; }, 'topics'], ['paper', 'P1', 'First past paper', '#c2255c', function (x) { return x.pp >= 1; }, 'papers']];
  function badgeFacts() { var tops = []; S.subs.forEach(function (sb) { tops = tops.concat(sb.topics || []); }); return { n: S.log.length, days: Object.keys(revDays()).length, mins: S.log.reduce(function (a, l) { return a + l.mins; }, 0), rated: tops.length >= 3 && tops.every(function (t) { return t.r; }), pp: S.pp.length }; }
  var shownBadges = function () { return BADGES.filter(function (b) { return !b[5] || on(b[5]); }); };
  // two badges were for days in a row; they are for as many days in all, so one earned is still earned, and one that the new
  // way of counting hands over is simply there, not announced after the next session as if just won (22 December 2026)
  (function () { var x = badgeFacts(); BADGES.forEach(function (b) { if (/^row/.test(b[0]) && b[4](x) && !S.won[b[0]]) S.won[b[0]] = ymd(new Date()); }); })();
  function newBadges() { if (!on('progress')) return []; var x = badgeFacts(), out = []; shownBadges().forEach(function (b) { if (b[4](x) && !S.won[b[0]]) { S.won[b[0]] = ymd(new Date()); out.push(b[2]); } }); if (out.length) save(); return out; }
  function medal(txt, c, got) { c = got ? c : 'var(--fill2)'; return '<svg viewBox="0 0 58 66" aria-hidden="true"><path d="M16 1h11l5 20H21z" fill="' + c + '" opacity=".75"/><path d="M42 1H31l-5 20h11z" fill="' + c + '"/><circle cx="29" cy="40" r="23" fill="' + c + '"/><circle cx="29" cy="40" r="18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="2 2.5"/><text x="29" y="46" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="' + (txt.length > 2 ? 13 : 16) + '" fill="' + (got ? '#fff' : 'var(--ink3)') + '">' + txt + '</text></svg>'; }
  function don(segs, big, small, fmt) {
    var tot = segs.reduce(function (a, g) { return a + g.v; }, 0) || 1, R = 54, C = 2 * Math.PI * R, off = 0, live = segs.filter(function (g) { return g.v > 0; }).length;
    var arcs = segs.map(function (g) { if (!g.v) return ''; var len = g.v / tot * C, a = '<circle cx="66" cy="66" r="' + R + '" fill="none" stroke="' + g.c + '" stroke-width="16" stroke-dasharray="' + Math.max(0, len - (live > 1 ? 2 : 0)).toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 66 66)"/>'; off += len; return a; }).join('');
    return '<div class="rv-don"><svg viewBox="0 0 132 132" role="img" aria-label="' + esc(big + ' ' + small) + '"><circle cx="66" cy="66" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="16"/>' + arcs + '<text x="66" y="67" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="' + (big.length > 6 ? 17 : 21) + '" fill="var(--ink)">' + esc(big) + '</text><text x="66" y="84" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="11" fill="var(--ink2)">' + esc(small) + '</text></svg><div class="lg">' + segs.slice(0, 6).map(function (g) { return '<div><i style="background:' + g.c + '"></i><span>' + esc(g.label) + '</span><b>' + fmt(g.v, tot) + '</b></div>'; }).join('') + (segs.length > 6 ? '<div><i style="background:var(--fill2)"></i><span>' + (segs.length - 6) + ' more</span><b></b></div>' : '') + '</div></div>';
  }
  function barItem(ls, label) { var by = {}; ls.forEach(function (l) { by[l.sub] = (by[l.sub] || 0) + l.mins; }); return { label: label, v: ls.reduce(function (a, l) { return a + l.mins; }, 0), parts: Object.keys(by).map(function (sid) { return { v: by[sid], color: col(subOf(sid)) }; }) }; }
  function gradeRow(sb) {
    var sc = scale(sb), wa = workingAt(sb), a = wa ? sc.indexOf(wa.g) : -1, b = sb.tg ? sc.indexOf(sb.tg) : -1, d = a >= 0 && b >= 0 ? a - b : null;
    var txt = d == null ? (sb.tg ? 'Target ' + esc(sb.tg) : 'Working at ' + esc(wa.g)) : d <= 0 ? 'On target' : plural(d, 'grade') + ' to go';
    return '<button class="ui-row" type="button" data-subj="' + sb.id + '"><span class="rv-dot" style="background:' + col(sb) + ';width:12px;height:12px;margin-right:4px"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(sb.name) + '</span><span class="ui-row-sub">' + (wa ? 'Working at ' + esc(wa.g) + (wa.from === 'paper' ? ', from your last paper' : '') : 'Working at not set') + '</span></span><span class="ui-row-value"' + (d != null && d <= 0 ? ' style="color:var(--good);font-weight:600"' : '') + '>' + txt + '</span></button>';
  }
  function renderProg() {
    var td = today(), N = GV === 'week' ? 7 : GV === 'month' ? 30 : 0, from = N ? add(td, -(N - 1)) : null;
    var logs = S.log.filter(function (l) { return !from || dayOf(l) >= from; }), all = S.log.reduce(function (a, l) { return a + l.mins; }, 0);
    $('#g-sub').textContent = all ? fmtM(all) + ' revised in all' : 'Your revision, as it adds up';
    var h = '<div class="ui-seg" id="g-seg" style="margin:14px var(--side) 0"><button type="button" data-v="week">7 days</button><button type="button" data-v="month">30 days</button><button type="button" data-v="all">All time</button></div>';
    var mins = logs.reduce(function (a, l) { return a + l.mins; }, 0), dd = {}; logs.forEach(function (l) { dd[dayOf(l)] = 1; });
    var first = S.log.reduce(function (a, l) { var k = dayOf(l); return !a || k < a ? k : a; }, ''), span = N || Math.max(1, first ? gap(first, td) + 1 : 1), nd = Object.keys(dd).length;
    if (S.log.length) h += '<div class="rv-figs"><div><b>' + fmtM(mins) + '</b><small>revised</small></div><div><b>' + logs.length + '</b><small>' + (logs.length === 1 ? 'session' : 'sessions') + '</small></div><div><b>' + nd + '</b><small>' + (nd === 1 ? 'day' : 'days') + '</small></div><div><b>' + fmtM(mins / span) + '</b><small>a day</small></div></div>';
    if (!S.log.length) h += '<p class="rv-quiet" style="margin-top:18px">Finish a session and it shows up here: time each day, each subject, and badges as you go.</p>';
    else {
      h += '<div class="rv-sec"><div class="rv-sh"><h2>' + (N ? 'Each day' : 'Each week') + '</h2><span>minutes</span></div><div id="g-bars" style="padding:0 var(--side)"></div></div>';
      var bs = {}; logs.forEach(function (l) { bs[l.sub] = (bs[l.sub] || 0) + l.mins; });
      var rows = Object.keys(bs).map(function (sid) { return { sb: subOf(sid), v: bs[sid] }; }).filter(function (r) { return r.sb; }).sort(function (a, b) { return b.v - a.v; });
      if (rows.length) h += '<div class="rv-sec"><div class="rv-sh"><h2>By subject</h2></div>' + don(rows.map(function (r) { return { v: r.v, c: col(r.sb), label: r.sb.name }; }), fmtM(mins), N ? (N === 7 ? 'this week' : 'in 30 days') : 'in all', function (v, t) { return Math.round(v / t * 100) + '%'; }) + '</div>';
      var bm = {}; logs.forEach(function (l) { if (l.m) bm[l.m] = (bm[l.m] || 0) + l.mins; });
      var mk = Object.keys(bm).sort(function (a, b) { return bm[b] - bm[a]; }), mx = Math.max.apply(null, mk.map(function (k) { return bm[k]; }).concat([1])), tested = (bm.pp || 0) + (bm.cards || 0) + (bm.blurt || 0) + (bm.teach || 0);
      if (mk.length) h += '<div class="rv-sec"><div class="rv-sh"><h2>How you revise</h2></div><div class="rv-bars">' + mk.map(function (k) { var nm = (METHODS.filter(function (q) { return q[0] === k; })[0] || [k, k])[1]; return '<div class="rv-bar"><span>' + esc(nm) + '</span><b>' + fmtM(bm[k]) + '</b><i><em style="width:' + (bm[k] / mx * 100).toFixed(1) + '%;background:var(--accent)"></em></i></div>'; }).join('') + '</div><p class="rv-quiet" style="margin-top:12px;font-size:14px">' + (tested / Math.max(1, mins) < .4 ? 'Testing yourself, with past papers, flashcards or blurting, sticks far better than reading notes again.' : 'Good mix. Testing yourself is what makes it stick.') + '</p></div>';
    }
    if (on('topics')) { var T = [0, 0, 0, 0]; S.subs.forEach(function (sb) { var r = ragOf(sb); for (var i = 0; i < 4; i++) T[i] += r[i]; }); var tn = T[0] + T[1] + T[2] + T[3]; if (tn) h += '<div class="rv-sec" data-f="topics"><div class="rv-sh"><h2>Topics</h2><span>' + T[3] + ' of ' + tn + ' green</span></div>' + don([{ v: T[3], c: 'var(--green)', label: 'Got it' }, { v: T[2], c: 'var(--amber)', label: 'Getting there' }, { v: T[1], c: 'var(--red)', label: 'Not yet' }, { v: T[0], c: 'var(--fill2)', label: 'Not rated' }], Math.round(T[3] / tn * 100) + '%', 'green', function (v) { return v; }) + '<div class="rv-bars" style="margin-top:18px">' + S.subs.filter(function (sb) { return (sb.topics || []).length; }).map(function (sb) { var r = ragOf(sb), n = sb.topics.length; return '<div class="rv-bar"><span>' + esc(sb.name) + '</span><b>' + Math.round(r[3] / n * 100) + '% green</b><i><em style="width:' + (r[3] / n * 100) + '%;background:var(--green)"></em><em style="width:' + (r[2] / n * 100) + '%;background:var(--amber)"></em><em style="width:' + (r[1] / n * 100) + '%;background:var(--red)"></em></i></div>'; }).join('') + '</div></div>'; }
    if (on('grades')) { var gs = S.subs.filter(function (sb) { return sb.tg || workingAt(sb); }); h += '<div class="rv-sec" data-f="grades"><div class="rv-sh"><h2>Grades</h2></div>' + (gs.length ? '<div class="ui-list" style="margin:0 var(--side)">' + gs.map(gradeRow).join('') + '</div>' : '<p class="rv-quiet">Open a subject and tap Set a target grade to see how close you are.</p>') + '</div>'; }
    if (on('papers')) { var pr = S.subs.map(function (sb) { return { sb: sb, ps: ppsOf(sb.id) }; }).filter(function (r) { return r.ps.length; }); h += '<div class="rv-sec" id="pg-pp" data-f="papers"><div class="rv-sh"><h2>Past papers</h2><button type="button" id="g-addpp">Log one</button></div>' + (pr.length ? '<div class="ui-list" style="margin:0 var(--side)">' + pr.map(function (r) { var l = r.ps[r.ps.length - 1], f = r.ps[0], best = Math.max.apply(null, r.ps.map(pct)), ch = pct(l) - pct(f); return '<button class="ui-row" type="button" data-subj="' + r.sb.id + '"><span class="rv-dot" style="background:' + col(r.sb) + ';width:12px;height:12px;margin-right:4px"></span><span class="ui-row-main"><span class="ui-row-title">' + esc(r.sb.name) + '</span><span class="ui-row-sub">' + plural(r.ps.length, 'paper') + ' · best ' + best + '%' + (r.ps.length > 1 && ch ? ' · <span style="color:' + (ch > 0 ? 'var(--good)' : 'var(--bad)') + ';font-weight:600">' + (ch > 0 ? 'up ' : 'down ') + Math.abs(ch) + '</span> since the first' : '') + '</span></span><span class="ui-row-value"><b style="color:var(--ink)">' + pct(l) + '%</b></span></button>'; }).join('') + '</div>' : '<p class="rv-quiet">Log a past paper with your mark, and your scores show here over time.</p>') + '</div>'; }
    var rd = revDays(), since = function (n) { return Object.keys(rd).filter(function (k) { return k > add(td, -n) && k <= td; }).length; };
    h += '<div class="rv-sec"><div class="rv-sh"><h2>Days you revised</h2></div>' + (Object.keys(rd).length ? '<div class="rv-runs"><div><b>' + since(7) + '</b><small>in 7 days</small></div><div><b>' + since(30) + '</b><small>in 30 days</small></div><div><b>' + Object.keys(rd).length + '</b><small>in all</small></div></div>' : '') + '<div id="g-cal" class="rv-calbox" style="margin-top:0"></div></div>';
    var shown = shownBadges(), fx = badgeFacts();
    h += '<div class="rv-sec"><div class="rv-sh"><h2>Badges</h2><span>' + shown.filter(function (b) { return b[4](fx); }).length + ' of ' + shown.length + '</span></div><div class="rv-meds">' + shown.map(function (b) { var g = b[4](fx); if (g && !S.won[b[0]]) S.won[b[0]] = ymd(new Date()); return '<div class="rv-med' + (g ? ' on' : '') + '">' + medal(b[1], b[3], g) + b[2] + (g ? '<br><span style="font-weight:500;color:var(--ink3)">' + parse(S.won[b[0]]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
    $('#g-body').innerHTML = h; save();
    $$('#g-seg [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === GV); b.onclick = function () { if (GV === b.getAttribute('data-v')) return; GV = b.getAttribute('data-v'); renderProg(); }; });
    if ($('#g-bars')) {
      var items = [];
      if (N) for (var i = N - 1; i >= 0; i--) { var k = add(td, -i); items.push(barItem(logs.filter(function (l) { return dayOf(l) === k; }), N === 7 ? parse(k).toLocaleDateString('en-GB', { weekday: 'narrow' }) : String(parse(k).getDate()))); }
      else { var ws = weekStart(td); for (var w = 11; w >= 0; w--) { var a0 = add(ws, -7 * w), b0 = add(a0, 7); items.push(barItem(S.log.filter(function (l) { var kk = dayOf(l); return kk >= a0 && kk < b0; }), parse(a0).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))); } }
      UI.bars($('#g-bars'), { items: items, height: 150, fmt: function (v) { return fmtM(v); }, every: N ? undefined : 3 });
    }
    UI.calendar($('#g-cal'), { month: new Date(), mark: function (k) { return rd[k] ? 'on' : ''; }, onTap: function (k) { openDay(k); } });
    $$('#g-body [data-subj]').forEach(function (b) { b.onclick = function () { openSubj(b.getAttribute('data-subj')); }; });
    if ($('#g-addpp')) $('#g-addpp').onclick = function () { openPP(null, null); };
  }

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
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S); S.subs = []; S.slots = {}; S.log = []; S.run = null; S.pp = []; S.hw = []; S.won = {}; S.ready = {}; save(); renderAll(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); Object.keys(o).forEach(function (k) { S[k] = o[k]; }); save(); renderAll(); } }); };

  /* ---------- example revision, only for a preview ---------- */
  function demo() {
    var td = today(), A = function (name, ci, conf, papers, topics) { var s = { id: uid(), name: name, col: ci, conf: conf, papers: papers.map(function (p) { return { id: uid(), label: p[0], date: add(td, p[1]), time: p[2] }; }), topics: topics.map(function (t) { return { id: uid(), t: t[0], r: t[1] }; }) }; S.subs.push(s); return s; };
    var ma = A('Maths', 0, 2, [['Mock Paper 1', -18, '09:00'], ['Paper 1', 26, '09:00'], ['Paper 2', 33, '09:00']], [['Algebra', 3], ['Quadratics', 2], ['Trigonometry', 1], ['Probability', 2], ['Vectors', 1], ['Circle theorems', 1]]);
    var bi = A('Biology', 2, 2, [['Paper 1', 28, '13:30']], [['Cell biology', 3], ['Organisation', 2], ['Infection and response', 1], ['Bioenergetics', 2]]);
    var ch = A('Chemistry', 3, 1, [['Paper 1', 30, '09:00']], [['Atomic structure', 2], ['Bonding', 1], ['Quantitative chemistry', 1], ['Energy changes', 2]]);
    var en = A('English Literature', 1, 2, [['Paper 1', 27, '09:00']], [['Macbeth', 2], ['A Christmas Carol', 3], ['Poetry anthology', 1]]);
    A('History', 4, 3, [['Paper 1', 35, '13:30']], [['Medicine through time', 3], ['Weimar and Nazi Germany', 2]]);
    A('French', 5, 2, [['Listening', 31, '09:00'], ['Writing', 34, '09:00']], [['Past tense', 2], ['Opinions', 3], ['Future plans', 1]]);
    var hi = S.subs.filter(function (x) { return x.name === 'History'; })[0], fr = S.subs.filter(function (x) { return x.name === 'French'; })[0];
    ma.papers[0].went = 2; ma.papers[0].room = 'Sports hall'; ma.papers[1].room = 'Sports hall, seat 42'; ma.papers[1].len = 90; ma.papers[2].len = 90; bi.papers[0].len = 105; bi.papers[0].room = 'Main hall';
    ma.q = 'gcse'; ma.tg = '7'; bi.q = 'gcse'; bi.tg = '7'; ch.q = 'gcse'; ch.tg = '6'; ch.now = '5'; en.q = 'gcse'; en.tg = '6'; en.now = '6'; hi.q = 'gcse'; hi.tg = '8'; hi.now = '7'; fr.q = 'gcse'; fr.tg = '7'; fr.now = '6';
    // three weeks of sessions, done
    var cyc = [ma, bi, ch, en, ma, fr, hi, ch, bi, ma], M = ['pp', 'cards', 'blurt', 'notes', 'pp', 'cards', 'map', 'teach', 'pp', 'video'], j = 0;
    for (var dback = 20; dback >= 1; dback--) {
      if (dback === 13 || dback === 9) continue;
      var k = add(td, -dback), many = dback % 3 === 0 ? 3 : dback % 2 ? 2 : 1;
      for (var q = 0; q < many; q++) { var sb = cyc[j % cyc.length], mm = [45, 30, 45, 25, 60][j % 5], tp = sb.topics[j % sb.topics.length], x = { id: uid(), sub: sb.id, topic: tp.id, mins: mm, done: true }; (S.slots[k] = S.slots[k] || []).push(x); S.log.push({ id: uid(), at: parse(k).getTime() + (16 + q * 1.2) * 36e5, slot: x.id, sub: sb.id, topic: x.topic, mins: mm, how: 1 + (j % 3), m: M[j % M.length] }); j++; }
    }
    S.pp.push({ id: uid(), sub: ma.id, name: 'June 2023 Paper 1', got: 48, of: 80, d: add(td, -17), grade: '5', weak: [ma.topics[2].id] }, { id: uid(), sub: ma.id, name: 'June 2023 Paper 2', got: 55, of: 80, d: add(td, -11), grade: '6', weak: [] }, { id: uid(), sub: ma.id, name: 'June 2024 Paper 1', got: 61, of: 80, d: add(td, -4), grade: '6', weak: [ma.topics[4].id] }, { id: uid(), sub: bi.id, name: 'June 2023 Paper 1', got: 58, of: 100, d: add(td, -9), grade: '5', weak: [] }, { id: uid(), sub: ch.id, name: 'Specimen Paper 1', got: 44, of: 100, d: add(td, -6), grade: '4', weak: [ch.topics[1].id] });
    S.hw.push({ id: uid(), t: 'Finish the Macbeth essay plan', sub: en.id, due: td, done: false, at: 0 }, { id: uid(), t: 'Quadratics worksheet', sub: ma.id, due: add(td, 2), done: false, at: 0 }, { id: uid(), t: 'Learn the past tense verbs', sub: fr.id, due: add(td, 5), done: false, at: 0 }, { id: uid(), t: 'Bonding questions, page 42', sub: ch.id, due: add(td, -2), done: true, at: Date.now() - 2 * 864e5 });
    build(td);
    var t0 = S.slots[td] || []; if (t0[0]) { t0[0].done = true; S.log.push({ id: uid(), at: Date.now() - 36e5, slot: t0[0].id, sub: t0[0].sub, topic: t0[0].topic, mins: 45, how: 2 }); }
  }

  /* ---------- moving around ---------- */
  function renderAll() { renderHome(); var t = UI.top(); if (t === 'plan') renderPlan(); if (t === 'exams') renderExams(); if (t === 'prog') renderProg(); if (t === 'subj') renderSubj(); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'plan') { WK = null; renderPlan(); } else if (to === 'exams') renderExams(); else if (to === 'prog') renderProg(); else renderHome(); UI.show(to); }; });
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  // a timetable that has run out of days is topped up; a session left running is picked up again
  if (lastExam() && lastExam() >= today() && !Object.keys(S.slots).some(function (k) { return k >= today(); })) { build(today()); save(); }
  if (S.run && S.run.end) { var rx = slot(S.run.k, S.run.id); if (rx && !rx.done) { TM = { k: S.run.k, x: rx, end: S.run.end, total: rx.mins * 60, paused: 0 }; showTimer(); } else { S.run = null; save(); } }
  // badges already earned before they were kept (an older version, or the example) are kept quietly, never announced late
  if (!Object.keys(S.won).length && S.log.length) { var fx0 = badgeFacts(); shownBadges().forEach(function (b) { if (b[4](fx0)) S.won[b[0]] = ymd(new Date()); }); save(); }
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};