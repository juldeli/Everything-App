var e=`<!doctype html>
<!-- NAME: Chores
IDEA: A chore chart for the family: each child's jobs for today by morning, after school and evening, taking turns and jobs up for grabs, a star for every one done, bonus stars for being kind, their own board to tick, rewards to save stars for, and pocket money with saving jars.
SHORT: Jobs done, stars earned
PALETTE: #fff7ea, #f27b13, #ffffff, #2b2118, #2fb36e
MODEL: NatWest Rooster Money, GoHenry, Joon, Homey, Chorsee, Neat Kid, S'moresUp, OurHome -->
<html lang="en" data-seed="#f27b13" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fff7ea">
<title>Chores</title>
<script type="application/json" id="ui-features">
[
{
"id": "week",
"label": "The week's chart",
"say": "Who did what each day, week by week",
"icon": "grid",
"hide": "[data-tab=week]"
},
{
"id": "rew",
"label": "Rewards",
"say": "Stars saved up and swapped for treats",
"icon": "star",
"hide": "#r-starsw, .ch-goalw"
},
{
"id": "money",
"label": "Pocket money",
"say": "Money for jobs, pocket money each week and saving jars",
"icon": "coin",
"hide": "#r-moneyw, .ui-row:has(#st-money), #st-allow-w"
},
{
"id": "prog",
"label": "Progress and badges",
"say": "Stars each week, days in a row and badges to earn",
"icon": "trophy",
"hide": "[data-tab=prog]"
},
{
"id": "check",
"label": "Check jobs first",
"say": "Jobs they tick wait for you to check before the stars count",
"icon": "check",
"hide": ".ui-row:has(#st-check), #t-checkw"
},
{
"id": "photo",
"label": "A photo when it's done",
"say": "A photo of the made bed or tidy room before it counts",
"icon": "camera",
"hide": "#j-photow"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --star: #ffb703; --lift: 0 1px 2px rgba(43, 33, 24, .06), 0 10px 22px rgba(43, 33, 24, .07); --mixk: #000; --deep: 78%; }
:root:not([data-dark]) { --bg: #fff7ea; }
html[data-dark] { --mixk: #fff; --deep: 70%; }
.ch-in { max-width: 720px; margin: 0 auto; }
.ch-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.ch-top h1 { margin: 0; }
.ch-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.ch-back { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px; border-radius: 16px; background: var(--ink); color: var(--bg); font: 700 14px/1 var(--ui-font); margin-bottom: 4px; flex: none; }
.ch-kids { display: flex; gap: 10px; overflow-x: auto; padding: 14px calc(var(--side) - 6px) 4px; scrollbar-width: none; }
.ch-kids::-webkit-scrollbar { display: none; }
.ch-kid { flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; width: 72px; color: var(--ink); }
.ch-kid .av { width: 60px; height: 60px; border-radius: 50%; display: grid; place-items: center; box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px transparent; transition: box-shadow 180ms var(--ease); position: relative; }
.ch-kid.on .av { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--ink); }
.ch-kid .av em { position: absolute; right: -2px; top: -2px; min-width: 20px; height: 20px; padding: 0 5px; border-radius: 10px; background: var(--bad); color: #fff; font: 800 11px/20px var(--ui-font); font-style: normal; box-shadow: 0 0 0 2px var(--bg); }
.ch-kid b { font: 700 13px/16px var(--ui-font); max-width: 72px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-kid small { font: 700 12px/14px var(--ui-font); color: var(--ink2); display: flex; align-items: center; gap: 2px; }
.ch-kid small svg { width: 12px; height: 12px; color: var(--star); }
.ch-av { width: 100%; height: 100%; display: block; }
.ch-av-ph { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
.ch-wk { margin: 8px var(--side) 0; }

.ch-hero { --c: #f27b13; margin: 14px var(--side) 0; padding: 16px; border-radius: 24px; background: var(--c); color: #fff; position: relative; overflow: hidden; }
.ch-hero::after { content: ''; position: absolute; right: -30px; bottom: -60px; width: 180px; height: 180px; border-radius: 50%; background: rgba(255, 255, 255, .12); pointer-events: none; }
.ch-hrow { display: flex; align-items: center; gap: 14px; position: relative; z-index: 1; }
.ch-hero .av { width: 64px; height: 64px; flex: none; border-radius: 50%; background: rgba(255, 255, 255, .25); display: grid; place-items: center; }
.ch-hero .tx { flex: 1; min-width: 0; }
.ch-hero .tx b { display: block; font: 800 22px/27px var(--ui-display); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-hero .tx span { display: block; font: 600 15px/20px var(--ui-font); opacity: .94; }
.ch-hero .st { text-align: center; flex: none; }
.ch-hero .st b { display: flex; align-items: center; gap: 4px; font: 800 34px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.ch-hero .st b svg { width: 28px; height: 28px; color: #fff3c4; }
.ch-hero .st small { font: 700 12px/16px var(--ui-font); opacity: .9; }
.ch-hbar { position: relative; z-index: 1; height: 10px; margin-top: 14px; border-radius: 5px; background: rgba(255, 255, 255, .28); overflow: hidden; }
.ch-hbar i { display: block; height: 100%; border-radius: 5px; background: #fff; transition: width 500ms var(--ease); }
.ch-hbtns { position: relative; z-index: 1; display: flex; gap: 8px; margin-top: 12px; }
.ch-hbtns button { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 40px; border-radius: 20px; background: rgba(255, 255, 255, .22); color: #fff; font: 700 15px/1 var(--ui-font); transition: transform var(--t-tick) var(--ease); }
.ch-hbtns button svg { width: 18px; height: 18px; }
.ch-hbtns button:active { transform: scale(.96); }
.ch-sec { margin-top: 22px; }
.ch-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.ch-sh h2 { margin: 0; font: 800 20px/26px var(--ui-display); letter-spacing: -0.015em; }
.ch-sh span { font: 600 15px/20px var(--ui-font); color: var(--ink2); flex: none; }
.ch-sh .lnk { font: 600 16px/20px var(--ui-font); color: var(--accent); flex: none; }
.ch-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.ch-job { --c: #f27b13; display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); transition: transform 140ms var(--ease); position: relative; }
.ch-job:active { transform: scale(.98); }
.ch-job .ic { width: 48px; height: 48px; border-radius: 15px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 16%, var(--surface)); color: var(--c); overflow: hidden; }
.ch-job .ic svg { width: 26px; height: 26px; }
.ch-job .ic img { width: 100%; height: 100%; object-fit: cover; }
.ch-job .m { flex: 1; min-width: 0; }
.ch-job .m b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-job .m small { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-job .m small .s { display: inline-flex; align-items: center; gap: 1px; }
.ch-job .m small svg { width: 15px; height: 15px; color: var(--star); }
.ch-tag { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 8px; border-radius: 10px; background: var(--fill); font: 700 12px/1 var(--ui-font); color: var(--ink2); }
.ch-tag svg { width: 12px !important; height: 12px !important; color: currentColor !important; }
.ch-tag.wait { background: color-mix(in srgb, var(--warn) 22%, var(--surface)); color: color-mix(in srgb, var(--warn) var(--deep), var(--mixk)); }
.ch-tick { width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center; box-shadow: inset 0 0 0 2.5px var(--line); color: transparent; transition: background 180ms var(--ease), box-shadow 180ms var(--ease), transform 220ms var(--ease); overflow: hidden; }
.ch-tick svg { width: 22px; height: 22px; stroke-width: 3; }
.ch-tick .who { width: 100%; height: 100%; }
.ch-job.done { box-shadow: none; background: color-mix(in srgb, var(--good) 10%, var(--surface)); }
.ch-job.done .m b { color: var(--ink2); }
.ch-job.done .ch-tick { background: var(--good); box-shadow: none; color: #fff; transform: scale(1.06); }
.ch-job.wait .ch-tick { background: color-mix(in srgb, var(--warn) 30%, var(--surface)); box-shadow: none; color: color-mix(in srgb, var(--warn) var(--deep), var(--mixk)); }
.ch-job.grab { box-shadow: none; background: transparent; outline: 2px dashed color-mix(in srgb, var(--c) 45%, transparent); outline-offset: -2px; }
.ch-job.grab.done { outline: 0; background: color-mix(in srgb, var(--good) 10%, var(--surface)); }
.ch-burst { position: fixed; pointer-events: none; z-index: 60; width: 0; height: 0; }
.ch-burst i { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; color: var(--star); animation: ch-fly 700ms cubic-bezier(.2, .7, .3, 1) forwards; }
.ch-burst i svg { width: 100%; height: 100%; }
@keyframes ch-fly { 0% { transform: translate(0, 0) scale(.4); opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(1); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .ch-burst { display: none; } }
.ch-all { margin: 0 var(--side); padding: 18px; border-radius: 22px; background: color-mix(in srgb, var(--good) 14%, var(--surface)); text-align: center; }
.ch-all b { display: block; font: 800 22px/28px var(--ui-display); }
.ch-all p { margin: 4px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.ch-done { display: flex; align-items: center; gap: 14px; margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 22px; background: color-mix(in srgb, var(--star) 22%, var(--surface)); }
.ch-done svg { width: 56px; height: 56px; flex: none; }
.ch-done b { display: block; font: 800 20px/25px var(--ui-display); }
.ch-done span { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.ch-fam { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.ch-frow { --c: #f27b13; display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); }
.ch-frow .av { width: 52px; height: 52px; flex: none; border-radius: 50%; display: grid; place-items: center; }
.ch-frow .m { flex: 1; min-width: 0; }
.ch-frow .m b { display: block; font: 700 17px/22px var(--ui-font); }
.ch-frow .m small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-frow .bar { height: 8px; margin-top: 6px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.ch-frow .bar i { display: block; height: 100%; border-radius: 4px; background: var(--c); }
.ch-frow .stars { display: flex; align-items: center; gap: 3px; font: 800 20px/1 var(--ui-display); font-variant-numeric: tabular-nums; flex: none; }
.ch-frow .stars svg { width: 20px; height: 20px; color: var(--star); }
.ch-bonus { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px; background: color-mix(in srgb, var(--star) 16%, var(--surface)); font: 600 15px/20px var(--ui-font); }
.ch-bonus svg { width: 20px; height: 20px; color: var(--star); flex: none; }
.ch-bonus span { flex: 1; min-width: 0; }
.ch-bonus b { font-variant-numeric: tabular-nums; }

/* to check: jobs they ticked, waiting for a grown-up */
.ch-check { margin: 14px var(--side) 0; padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.ch-checkh { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
.ch-checkh b { font: 800 18px/23px var(--ui-display); }
.ch-ci { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-top: .5px solid var(--line); }
.ch-ci .av { width: 40px; height: 40px; flex: none; border-radius: 50%; display: grid; place-items: center; overflow: hidden; }
.ch-ci .ph { width: 44px; height: 44px; flex: none; border-radius: 12px; object-fit: cover; }
.ch-ci .m { flex: 1; min-width: 0; }
.ch-ci .m b { display: block; font: 700 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-ci .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.ch-ci button { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--fill); color: var(--ink); }
.ch-ci button.ok { background: var(--good); color: #fff; }
.ch-ci button svg { width: 20px; height: 20px; }

/* the week chart */
.ch-wnav { display: flex; align-items: center; justify-content: space-between; margin: 12px var(--side) 0; }
.ch-wnav b { font: 700 17px/22px var(--ui-font); }
.ch-how { margin: 26px var(--side) 0; }
.ch-how h2 { margin: 0 0 6px; font: 700 20px/25px var(--ui-font); }
.ch-how .row { display: flex; align-items: center; gap: 14px; padding: 10px 0; }
.ch-how .ic { width: 48px; height: 48px; flex: none; border-radius: 16px; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 16%, var(--surface)); }
.ch-how .ic svg { width: 26px; height: 26px; }
.ch-how .ic svg.ch-av { width: 40px; height: 40px; }
.ch-how .m { min-width: 0; }
.ch-how b { display: block; font: 600 17px/22px var(--ui-font); }
.ch-how small { display: block; margin-top: 2px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
@media (min-height: 701px) and (max-height: 740px) { .ch-how { margin-top: 16px; } .ch-how .row { padding: 5px 0; } }
.ch-chart { margin: 10px var(--side) 0; padding: 12px 10px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.ch-row { padding: 6px 2px; }
.ch-cells { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; margin-top: 6px; }
.ch-row.hd { padding-top: 0; }
.ch-row.hd .ch-cells { margin-top: 0; }
.ch-row + .ch-row { border-top: 1px solid var(--line); }
.ch-row .n { display: flex; align-items: center; gap: 8px; min-width: 0; font: 600 14px/18px var(--ui-font); }
.ch-row .n span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-row .n em { width: 26px; height: 26px; border-radius: 8px; flex: none; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 16%, var(--surface)); }
.ch-row .n em svg { width: 16px; height: 16px; }
.ch-row .d { width: 100%; height: 30px; border-radius: 10px; display: grid; place-items: center; background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line); color: transparent; }
.ch-row .d[disabled] { box-shadow: none; background: repeating-linear-gradient(135deg, var(--fill) 0 4px, transparent 4px 8px); }
.ch-row .d svg { width: 18px; height: 18px; }
.ch-row .d.on { background: var(--star); color: #fff; }
.ch-row .d.wait { background: color-mix(in srgb, var(--warn) 30%, var(--surface)); color: color-mix(in srgb, var(--warn) var(--deep), var(--mixk)); }
.ch-row .d.off { background: transparent; box-shadow: none; position: relative; }
.ch-row .d.off::after { content: ''; width: 4px; height: 4px; border-radius: 50%; background: var(--line); }
.ch-row .d.away { background: transparent; box-shadow: none; color: var(--ink3); }
.ch-row .d.today { box-shadow: inset 0 0 0 2px var(--ink); }
.ch-row .d.on.today { box-shadow: none; }
.ch-row .h { text-align: center; font: 700 12px/16px var(--ui-font); color: var(--ink2); }
.ch-row .h.today { color: var(--ink); }
.ch-wsum { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 12px var(--side) 0; }
.ch-wsum div { padding: 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.ch-wsum b { display: block; font: 800 22px/1.1 var(--ui-display); font-variant-numeric: tabular-nums; }
.ch-wsum small { display: block; margin-top: 2px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }

/* rewards */
.ch-goal { --c: #f27b13; display: flex; align-items: center; gap: 14px; margin: 14px var(--side) 0; padding: 16px; border-radius: 24px; background: var(--surface); box-shadow: var(--lift); width: calc(100% - 2 * var(--side)); text-align: left; color: var(--ink); }
.ch-goal .ui-ring { flex: none; }
.ch-goal .ui-ring > div svg { width: 30px; height: 30px; color: color-mix(in srgb, var(--star) var(--deep), var(--mixk)); }
.ch-goal .m { flex: 1; min-width: 0; }
.ch-goal .m small { display: block; font: 700 12px/16px var(--ui-font); letter-spacing: .03em; color: var(--ink3); }
.ch-goal .m b { display: block; font: 800 20px/25px var(--ui-display); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-goal .m span { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.ch-rgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.ch-rt { position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); min-width: 0; }
.ch-rt .ic { width: 52px; height: 52px; border-radius: 16px; display: grid; place-items: center; background: color-mix(in srgb, var(--star) 24%, var(--surface)); color: color-mix(in srgb, #e08a00 var(--deep), var(--mixk)); }
.ch-rt .ic svg { width: 30px; height: 30px; }
.ch-rt b { font: 700 16px/20px var(--ui-font); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 40px; }
.ch-rt small { display: flex; align-items: center; gap: 3px; font: 700 14px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.ch-rt small svg { width: 15px; height: 15px; color: var(--star); }
.ch-rt .bar { width: 100%; height: 7px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.ch-rt .bar i { display: block; height: 100%; border-radius: 4px; background: var(--star); }
.ch-rt .pin { position: absolute; right: 10px; top: 10px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink3); }
.ch-rt .pin.on { background: var(--star); color: #fff; }
.ch-rt .pin svg { width: 16px; height: 16px; }
.ch-rt .go { align-self: stretch; height: 38px; border-radius: 19px; background: var(--accent); color: var(--accent-ink); font: 700 15px/1 var(--ui-font); }
.ch-rt .go:disabled { background: var(--fill); color: var(--ink3); }
.ch-rt .edit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
.ch-rt > *:not(.edit) { position: relative; z-index: 1; }
.ch-rt .ic, .ch-rt b, .ch-rt small, .ch-rt .bar { pointer-events: none; }

/* pocket money */
.ch-bal { --c: #2fb36e; margin: 0 var(--side); padding: 16px; border-radius: 24px; background: var(--surface); box-shadow: var(--lift); }
.ch-bal .top { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; }
.ch-bal .top b { display: block; font: 800 38px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.ch-bal .top small { display: block; margin-top: 4px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-bal .next { margin-top: 12px; padding: 10px 12px; border-radius: 14px; background: color-mix(in srgb, var(--good) 12%, var(--surface)); font: 600 14px/19px var(--ui-font); }
.ch-bal .btns { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
.ch-bal .btns button { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 10px 4px; border-radius: 16px; background: var(--fill); color: var(--ink); font: 700 13px/16px var(--ui-font); }
.ch-bal .btns button svg { width: 22px; height: 22px; color: var(--accent); }
.ch-jars { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.ch-jar { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 14px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: center; color: var(--ink); min-width: 0; }
.ch-jar svg.j { width: 64px; height: 76px; }
.ch-jar b { font: 700 16px/20px var(--ui-font); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ch-jar small { font: 600 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.ch-jar .add { height: 34px; padding: 0 14px; border-radius: 17px; background: color-mix(in srgb, var(--good) 16%, var(--surface)); color: color-mix(in srgb, var(--good) var(--deep), var(--mixk)); font: 700 14px/1 var(--ui-font); }
.ch-jar .edit { position: absolute; inset: 0; border-radius: inherit; z-index: 0; }
.ch-jar > *:not(.edit) { position: relative; z-index: 1; }
.ch-jar svg.j, .ch-jar b, .ch-jar small { pointer-events: none; }
.ch-led { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.ch-led .ui-row-value { font-variant-numeric: tabular-nums; font-weight: 700; }
.ch-led .plus { color: color-mix(in srgb, var(--good) var(--deep), var(--mixk)); }

/* progress */
.ch-figs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.ch-figs div { padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.ch-figs b { display: flex; align-items: center; gap: 4px; font: 800 26px/1.1 var(--ui-display); font-variant-numeric: tabular-nums; }
.ch-figs b svg { width: 22px; height: 22px; color: var(--star); }
.ch-figs small { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.ch-figs em { font-style: normal; font: 700 13px/17px var(--ui-font); color: color-mix(in srgb, var(--good) var(--deep), var(--mixk)); }
.ch-figs em.down { color: var(--ink3); }
.ch-box { margin: 0 var(--side); padding: 14px 14px 10px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.ch-badges { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.ch-badge { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); text-align: center; }
.ch-badge svg { width: 62px; height: 62px; }
.ch-badge b { font: 700 13px/16px var(--ui-font); }
.ch-badge small { font: 500 12px/15px var(--ui-font); color: var(--ink2); }
.ch-badge.off svg { filter: grayscale(1); opacity: .35; }
.ch-badge.off b { color: var(--ink3); }
.ch-most { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }

/* their own board, handed to the child */
.ch-km { position: fixed; inset: 0; z-index: 40; display: flex; flex-direction: column; background: var(--bg); overflow: hidden; }
.ch-km[hidden] { display: none !important; }
.ch-kmtop { --c: #f27b13; position: relative; padding: calc(var(--safe-top) + 10px) var(--side) 18px; background: var(--c); color: #fff; border-radius: 0 0 32px 32px; overflow: hidden; flex: none; }
.ch-kmtop::after { content: ''; position: absolute; right: -50px; top: -40px; width: 200px; height: 200px; border-radius: 50%; background: rgba(255, 255, 255, .12); pointer-events: none; }
.ch-kmbar { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; }
.ch-kmbar button { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px 0 10px; border-radius: 18px; background: rgba(255, 255, 255, .22); color: #fff; font: 700 14px/1 var(--ui-font); }
.ch-kmbar button svg { width: 18px; height: 18px; }
.ch-kmbar span { display: inline-flex; align-items: center; gap: 4px; height: 36px; padding: 0 14px; border-radius: 18px; background: rgba(255, 255, 255, .22); font: 800 18px/1 var(--ui-display); font-variant-numeric: tabular-nums; }
.ch-kmbar span svg { width: 20px; height: 20px; color: #fff3c4; }
.ch-kmme { position: relative; z-index: 1; display: flex; align-items: center; gap: 14px; margin-top: 12px; }
.ch-kmme .av { width: 84px; height: 84px; flex: none; border-radius: 50%; background: rgba(255, 255, 255, .25); display: grid; place-items: center; }
.ch-kmme b { display: block; font: 800 30px/34px var(--ui-display); }
.ch-kmme span { display: block; font: 700 17px/22px var(--ui-font); opacity: .94; }
.ch-kmgoal { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; margin-top: 14px; padding: 10px 12px; border-radius: 18px; background: rgba(255, 255, 255, .2); }
.ch-kmgoal svg { width: 26px; height: 26px; flex: none; }
.ch-kmgoal .m { flex: 1; min-width: 0; font: 700 14px/18px var(--ui-font); }
.ch-kmgoal .m .bar { height: 8px; margin-top: 5px; border-radius: 4px; background: rgba(255, 255, 255, .3); overflow: hidden; }
.ch-kmgoal .m .bar i { display: block; height: 100%; border-radius: 4px; background: #fff; }
.ch-kmlist { flex: 1; overflow-y: auto; padding: 16px var(--side) calc(var(--safe-bottom) + 24px); }
.ch-kmgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.ch-kmlist.tight { padding-top: 10px; }
.ch-kmlist.tight .ch-kmgrid { gap: 10px; }
.ch-kmlist.tight .ch-kmh { margin: 12px 0 8px; }
.ch-kmlist.tight .ch-kmh:first-child { margin-top: 0; }
.ch-kmlist.tight .ch-kmdone { padding-top: 8px; }
.ch-kt { --c: #f27b13; position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 10px 14px; border-radius: 26px; background: var(--surface); box-shadow: var(--lift); color: var(--ink); text-align: center; transition: transform 160ms var(--ease), background 200ms linear; }
.ch-kt:active { transform: scale(.95); }
.ch-kt .ic { width: 64px; height: 64px; border-radius: 22px; display: grid; place-items: center; background: color-mix(in srgb, var(--c) 16%, var(--surface)); color: var(--c); }
.ch-kt .ic svg { width: 36px; height: 36px; }
.ch-kt b { font: 800 17px/21px var(--ui-display); }
.ch-kt small { display: inline-flex; align-items: center; gap: 1px; }
.ch-kt small svg { width: 17px; height: 17px; color: var(--star); }
.ch-kt .tk { position: absolute; right: 10px; top: 10px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 2.5px var(--line); color: transparent; }
.ch-kt .tk svg { width: 18px; height: 18px; stroke-width: 3; }
.ch-kt.done { background: color-mix(in srgb, var(--good) 14%, var(--surface)); box-shadow: none; }
.ch-kt.done .tk { background: var(--good); color: #fff; box-shadow: none; }
.ch-kt.wait .tk { background: color-mix(in srgb, var(--warn) 34%, var(--surface)); box-shadow: none; color: color-mix(in srgb, var(--warn) var(--deep), var(--mixk)); }
.ch-kmh { margin: 18px 0 10px; font: 800 18px/23px var(--ui-display); }
.ch-kmh:first-child { margin-top: 0; }
.ch-kmdone { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 6px; padding: 18px 10px 8px; }
.ch-kmdone svg { width: 110px; height: 110px; }
.ch-kmdone b { font: 800 26px/31px var(--ui-display); }
.ch-kmdone span { font: 600 16px/21px var(--ui-font); color: var(--ink2); }

/* sheets */
.ch-inlist { margin-left: 0; margin-right: 0; }
.ch-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ch-icons { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.ch-icons button { aspect-ratio: 1; border-radius: 12px; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.ch-icons button svg { width: 22px; height: 22px; }
.ch-icons button.on { background: var(--accent); color: var(--accent-ink); }
.ch-pick { display: flex; flex-wrap: wrap; gap: 8px; }
.ch-pick button { display: inline-flex; align-items: center; gap: 6px; padding: 8px 12px; border-radius: 18px; background: var(--fill); font: 600 15px/18px var(--ui-font); color: var(--ink); }
.ch-pick button svg { width: 16px; height: 16px; }
.ch-pick button.on { background: var(--ink); color: var(--bg); }
.ch-faces { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.ch-faces button { aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; box-shadow: 0 0 0 3px transparent; }
.ch-faces button.on { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }
.ch-wd { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
.ch-wd button { height: 40px; border-radius: 12px; background: var(--fill); font: 700 14px/1 var(--ui-font); color: var(--ink); }
.ch-wd button.on { background: var(--ink); color: var(--bg); }
.ch-stars { display: flex; gap: 8px; }
.ch-stars button { width: 52px; height: 44px; border-radius: 14px; background: var(--fill); display: flex; align-items: center; justify-content: center; gap: 2px; font: 800 16px/1 var(--ui-font); color: var(--ink); }
.ch-stars button svg { width: 16px; height: 16px; color: var(--star); }
.ch-stars button.on { background: var(--ink); color: var(--bg); }
.ch-who { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.ch-who button { display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 16px; background: var(--fill); text-align: left; color: var(--ink); font: 600 15px/19px var(--ui-font); min-width: 0; }
.ch-who button span { min-width: 0; }
.ch-who button small { display: block; font: 500 12px/15px var(--ui-font); color: var(--ink2); }
.ch-who button svg { width: 20px; height: 20px; flex: none; }
.ch-who button.on { background: var(--ink); color: var(--bg); }
.ch-who button.on small { color: color-mix(in srgb, var(--bg) 75%, transparent); }
.ch-turns { margin-top: 10px; padding: 12px; border-radius: 16px; background: var(--fill); }
.ch-turns p { margin: 0 0 8px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.ch-amt { display: flex; align-items: center; gap: 10px; }
.ch-amt input { flex: 1; min-width: 0; height: 56px; border: 0; border-radius: 16px; background: var(--fill); padding: 0 14px; font: 800 28px/1 var(--ui-display); font-variant-numeric: tabular-nums; color: var(--ink); outline: none; }
.ch-amt span { font: 800 28px/1 var(--ui-display); color: var(--ink2); }
.ch-ideah { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 16px; background: var(--fill); margin-top: 8px; }
.ch-ideah .ic { width: 38px; height: 38px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--accent); }
.ch-ideah .ic svg { width: 22px; height: 22px; }
.ch-ideah .m { flex: 1; min-width: 0; }
.ch-ideah .m b { display: block; font: 700 15px/20px var(--ui-font); }
.ch-ideah .m small { display: flex; align-items: center; gap: 2px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.ch-ideah .m small svg { width: 13px; height: 13px; color: var(--star); }
.ch-ideah button { height: 34px; padding: 0 14px; border-radius: 17px; background: var(--accent); color: var(--accent-ink); font: 700 14px/1 var(--ui-font); flex: none; }
.ch-ideah button:disabled { background: transparent; color: var(--ink3); }
/* on a shorter phone the eight ideas for an age fit without a little give */
@media (max-height: 700px) { .ch-ideah { padding: 7px 12px; margin-top: 6px; } .ch-ideah .ic { width: 34px; height: 34px; border-radius: 11px; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <!-- today: each child's jobs, up for grabs, to check -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle" id="t-title">Today</h1><p id="t-date"></p></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings" style="margin-bottom:2px"></button></div>
      <div class="ch-kids" id="t-kids"></div>
      <div class="ch-wk" id="t-wk"></div>
      <div id="t-checkw"></div>
      <div id="t-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-addjob aria-label="Add a chore"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab" type="button" data-tab="rew"><span data-ti="gift"></span><span data-rewlab>Rewards</span></button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="trophy"></span>Progress</button>
    </nav>
  </section>

  <!-- the week's chart -->
  <section class="ui-screen has-tabbar" id="week" hidden>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle">Week</h1><p id="w-sub"></p></div></div>
      <div class="ch-kids" id="w-kids"></div>
      <div id="w-body"></div>
      <div style="height:16px"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-addjob aria-label="Add a chore"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab" type="button" data-tab="rew"><span data-ti="gift"></span><span data-rewlab>Rewards</span></button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="trophy"></span>Progress</button>
    </nav>
  </section>

  <!-- rewards and pocket money -->
  <section class="ui-screen has-tabbar" id="rew" hidden>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle" data-rewlab>Rewards</h1><p id="r-sub"></p></div></div>
      <div class="ch-kids" id="r-kids"></div>
      <div id="r-body"></div>
      <div style="height:16px"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" id="r-add" aria-label="Add a reward"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab on" type="button" data-tab="rew"><span data-ti="gift"></span><span data-rewlab>Rewards</span></button>
      <button class="ui-tab" type="button" data-tab="prog"><span data-ti="trophy"></span>Progress</button>
    </nav>
  </section>

  <!-- progress and badges -->
  <section class="ui-screen has-tabbar" id="prog" hidden>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle">Progress</h1><p id="p-sub"></p></div></div>
      <div class="ch-kids" id="p-kids"></div>
      <div id="p-body"></div>
      <div style="height:16px"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-addstar aria-label="Give a star"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="check"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="week"><span data-ti="calendar"></span>Week</button>
      <button class="ui-tab" type="button" data-tab="rew"><span data-ti="gift"></span><span data-rewlab>Rewards</span></button>
      <button class="ui-tab on" type="button" data-tab="prog"><span data-ti="trophy"></span>Progress</button>
    </nav>
  </section>

  <!-- everything paid in and out -->
  <section class="ui-screen" id="led" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="l-t">Pocket money</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ch-top"><div><h1 class="ui-largetitle" id="l-h">Pocket money</h1><p id="l-big"></p></div></div>
      <div id="l-body"></div>
      <div style="height:30px"></div>
    </div></div>
  </section>

  <!-- settings -->
  <section class="ui-screen" id="set" data-sub="Your family's chart, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ch-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Children</h3></div><div class="ui-list" id="st-kids"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Chores</h3></div><div class="ui-list" id="st-chores"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Pocket money</span><span class="ui-row-sub">Money for jobs and each week</span></span><button class="ui-switch" type="button" role="switch" id="st-money" aria-label="Pocket money"></button></div>
        <div class="ui-row"><span class="ui-row-icon" data-ti="check" style="--tile:#34c759"></span><span class="ui-row-main"><span class="ui-row-title">Check jobs first</span><span class="ui-row-sub">Jobs ticked on their own board wait for you</span></span><button class="ui-switch" type="button" role="switch" id="st-check" aria-label="Check jobs first"></button></div>
        <button class="ui-row" type="button" id="st-off"><span class="ui-row-icon" data-ti="sun" style="--tile:#ff9500"></span><span class="ui-row-main"><span class="ui-row-title">Days off</span><span class="ui-row-sub">Holidays and sick days: nothing is due</span></span><span class="ui-row-value" id="st-off-v"></span></button>
      </div></div>
      <div class="ui-section" id="st-allow-w" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Pocket money each week</h3></div><div class="ui-list" id="st-allow"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy this week’s chart</span><span class="ui-row-sub">To send or print</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every child, chore, star, reward and payment. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- their own board -->
<div class="ch-km" id="km" hidden role="dialog" aria-label="Their own board">
  <div class="ch-kmtop" id="km-top"></div>
  <div class="ch-kmlist" id="km-list"></div>
</div>

<!-- a child -->
<div class="ui-sheet" id="sh-kid" hidden role="dialog" aria-label="A child">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="k-cancel">Cancel</button><h2 id="k-t">Add a child</h2><button class="ui-navbtn strong" type="button" id="k-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="k-name" type="text" maxlength="20" placeholder="Their name">
    <span class="ch-lab">Pick a face</span>
    <div class="ch-faces" id="k-faces"></div>
    <button class="ui-btn gray block" type="button" id="k-photo" style="margin-top:12px" hidden>Use a photo instead</button>
    <span class="ch-lab">Their colour</span>
    <div class="ch-pick" id="k-cols"></div>
    <button class="ui-btn gray block" type="button" id="k-del" style="margin-top:18px;color:var(--bad)">Remove this child</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a chore -->
<div class="ui-sheet full" id="sh-job" hidden role="dialog" aria-label="A chore">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="j-cancel">Cancel</button><h2 id="j-t">Add a chore</h2><button class="ui-navbtn strong" type="button" id="j-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="j-name" type="text" maxlength="30" placeholder="Make your bed, feed the cat…">
    <div id="j-ideasw"><div class="ch-pick" id="j-ideas" style="margin-top:10px"></div><button class="ui-btn plain" type="button" id="j-more" style="padding:0;margin-top:6px">More ideas by age</button></div>
    <span class="ch-lab">Picture</span>
    <div class="ch-icons" id="j-icons"></div>
    <span class="ch-lab">Who does it</span>
    <div class="ch-who" id="j-who"></div>
    <div id="j-turnw"></div>
    <span class="ch-lab">Which days</span>
    <div class="ch-wd" id="j-days"></div>
    <span class="ch-lab">When</span>
    <div class="ui-seg" id="j-when"><button type="button" data-v="am">Morning</button><button type="button" data-v="pm">After school</button><button type="button" data-v="eve">Evening</button><button type="button" data-v="any">Any time</button></div>
    <span class="ch-lab">Stars for doing it</span>
    <div class="ch-stars" id="j-stars"></div>
    <div id="j-moneyw"><span class="ch-lab">Money for doing it</span><div class="ch-pick" id="j-money"></div></div>
    <div id="j-photow" class="ui-list ch-inlist" style="margin:18px 0 0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">A photo when it's done</span><span class="ui-row-sub">On their own board, before it counts</span></span><button class="ui-switch" type="button" role="switch" id="j-photo" aria-label="A photo when it's done"></button></div></div>
    <button class="ui-btn gray block" type="button" id="j-del" style="margin-top:20px;color:var(--bad)">Delete this chore</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- ideas by age -->
<div class="ui-sheet" id="sh-ideas" hidden role="dialog" aria-label="Chore ideas">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-ideas">Close</button><h2>Ideas by age</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-seg" id="i-age"><button type="button" data-a="0">3 to 5</button><button type="button" data-a="1">6 to 8</button><button type="button" data-a="2">9 to 12</button><button type="button" data-a="3">13 and up</button></div>
    <div id="i-list" style="margin-top:6px"></div>
    <div style="height:14px"></div>
  </div></div>
</div>

<!-- a bonus star -->
<div class="ui-sheet" id="sh-star" hidden role="dialog" aria-label="Give a star">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-star">Cancel</button><h2>Give a star</h2><button class="ui-navbtn strong" type="button" id="g-save">Give</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div id="g-whow"><span class="ch-lab" style="margin-top:4px">To</span><div class="ch-pick" id="g-who"></div></div>
    <span class="ch-lab">What for</span>
    <div class="ch-pick" id="g-why"></div>
    <input class="ui-input" id="g-own" type="text" maxlength="40" placeholder="Or in your own words" style="margin-top:10px">
    <span class="ch-lab">How many</span>
    <div class="ch-stars" id="g-n"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a reward -->
<div class="ui-sheet" id="sh-rew" hidden role="dialog" aria-label="A reward">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="w-cancel">Cancel</button><h2 id="w-t">Add a reward</h2><button class="ui-navbtn strong" type="button" id="w-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="w-name" type="text" maxlength="30" placeholder="Pick the film, a trip to the park…">
    <div class="ch-pick" id="w-ideas" style="margin-top:10px"></div>
    <span class="ch-lab">Picture</span>
    <div class="ch-icons" id="w-icons"></div>
    <span class="ch-lab">Stars it costs</span>
    <div class="ch-pick" id="w-cost"></div>
    <span class="ch-lab">For</span>
    <div class="ch-pick" id="w-who"></div>
    <button class="ui-btn gray block" type="button" id="w-del" style="margin-top:20px;color:var(--bad)">Delete this reward</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- money in or out -->
<div class="ui-sheet" id="sh-money" hidden role="dialog" aria-label="Money">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-money">Cancel</button><h2 id="m-t">Money</h2><button class="ui-navbtn strong" type="button" id="m-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-seg" id="m-kind"><button type="button" data-k="add">Money in</button><button type="button" data-k="spend">Spent</button><button type="button" data-k="cash">Paid out</button></div>
    <p class="ui-muted" id="m-say" style="margin:10px 2px 0;font:500 14px/19px var(--ui-font)"></p>
    <span class="ch-lab">How much</span>
    <div class="ch-amt"><span>£</span><input id="m-amt" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" aria-label="How much"></div>
    <div class="ch-pick" id="m-chips" style="margin-top:10px"></div>
    <span class="ch-lab">What for</span>
    <input class="ui-input" id="m-note" type="text" maxlength="40" placeholder="Birthday money from Gran">
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- pocket money each week -->
<div class="ui-sheet" id="sh-allow" hidden role="dialog" aria-label="Pocket money each week">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-allow">Cancel</button><h2 id="a-t">Pocket money</h2><button class="ui-navbtn strong" type="button" id="a-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span class="ch-lab" style="margin-top:4px">Each week</span>
    <div class="ch-amt"><span>£</span><input id="a-amt" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" aria-label="Pocket money each week"></div>
    <div class="ch-pick" id="a-chips" style="margin-top:10px"></div>
    <span class="ch-lab">Paid on</span>
    <div class="ch-wd" id="a-day"></div>
    <div class="ui-list ch-inlist" style="margin:18px 0 0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Only for jobs done</span><span class="ui-row-sub">Half the jobs done, half the money</span></span><button class="ui-switch" type="button" role="switch" id="a-prop" aria-label="Only for jobs done"></button></div></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a saving jar -->
<div class="ui-sheet" id="sh-jar" hidden role="dialog" aria-label="A saving jar">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-jar">Cancel</button><h2 id="b-t">Saving for</h2><button class="ui-navbtn strong" type="button" id="b-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input class="ui-input" id="b-name" type="text" maxlength="24" placeholder="New bike, Lego set…">
    <span class="ch-lab">It costs</span>
    <div class="ch-amt"><span>£</span><input id="b-amt" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" aria-label="It costs"></div>
    <div id="b-movew"><span class="ch-lab">Put money in or take it out</span><div class="ch-pick" id="b-move"></div></div>
    <button class="ui-btn gray block" type="button" id="b-del" style="margin-top:20px;color:var(--bad)">Delete this jar</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- days off -->
<div class="ui-sheet" id="sh-off" hidden role="dialog" aria-label="Days off">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-off">Cancel</button><h2>Days off</h2><button class="ui-navbtn strong" type="button" id="o-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-muted" style="margin:0 2px;font:500 15px/20px var(--ui-font)">Nothing is due on days off, and a run of days stays unbroken.</p>
    <span class="ch-lab">From</span>
    <input class="ui-input" id="o-from" type="date">
    <span class="ch-lab">Until</span>
    <input class="ui-input" id="o-to" type="date">
    <div class="ch-pick" id="o-quick" style="margin-top:12px"></div>
    <button class="ui-btn gray block" type="button" id="o-clear" style="margin-top:18px">No days off</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'chores:v1', DAY = 864e5;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var still = function () { return root.classList.contains('ui-still') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var today = function () { return ymd(new Date()); };
  var between = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };
  var weekOf = function (k) { var d = parse(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
  var money = function (v) { var n = Math.round(Math.abs(v) * 100) / 100; return (v < -0.004 ? '−' : '') + '£' + n.toFixed(2); };
  var pence = function (v) { return v ? (v < 1 ? Math.round(v * 100) + 'p' : money(v)) : ''; };
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------- our own drawings ---------- */
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  var G = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  // chores
  var ICONS = {
    bed: icon('bed'), tooth: G('<path d="M7 3c-2.5 0-4 2-4 4.5 0 2 1 3.5 1.5 5.5L6 20c.3 1 1.7 1 2 0l1.5-5c.3-1 2.7-1 3 0L14 20c.3 1 1.7 1 2 0l1.5-7c.5-2 1.5-3.5 1.5-5.5C19 5 17.5 3 15 3c-1.4 0-2 .7-3 .7S8.4 3 7 3z"/>'),
    plate: G('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/>'), bin: icon('delete'), shirt: icon('shirt'), paw: G('<circle cx="7" cy="10" r="1.8"/><circle cx="17" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><path d="M8.5 17c0-2.2 1.6-4 3.5-4s3.5 1.8 3.5 4c0 1.6-1.2 2.6-2.4 2.2-.8-.2-1.4-.2-2.2 0-1.2.4-2.4-.6-2.4-2.2z"/>'),
    book: icon('book'), leaf: icon('leaf'), home: icon('home'), fork: icon('fork'), music: icon('music'), bag: G('<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'), car: icon('car'), heart: icon('heart'), drop: icon('drop'), cart: icon('cart'),
    toy: G('<rect x="3" y="12" width="8" height="8" rx="1.5"/><rect x="13" y="12" width="8" height="8" rx="1.5"/><rect x="8" y="4" width="8" height="8" rx="1.5"/>'),
    wash: G('<path d="M4 9h16l-2 11H6z"/><path d="M4 9l2-4h12l2 4"/><path d="M9 13v4M12 13v4M15 13v4"/>'),
    sink: G('<path d="M3 12h18l-2 7H5z"/><circle cx="9" cy="7" r="2"/><circle cx="14" cy="5" r="1.5"/><circle cx="16" cy="9" r="1.2"/>'),
    dishes: G('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16"/><circle cx="12" cy="14.5" r="3.5"/><path d="M7 5.5h2"/>'),
    hoover: G('<path d="M14 3v13"/><path d="M14 16H8a3 3 0 0 0-3 3v1h12v-1a3 3 0 0 0-3-3"/><path d="M11 3h6"/>'),
    pan: G('<path d="M3 11h14v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 12h4"/><path d="M8 7c0-1 1-1 1-2M12 7c0-1 1-1 1-2"/>'),
    lawn: G('<path d="M3 20h18"/><path d="M5 20v-4M8 20v-6M11 20v-4M14 20v-7M17 20v-5M20 20v-4"/>'),
    lunch: G('<path d="M4 18L12 5l8 13z"/><path d="M6.5 14h11"/>'),
    iron: G('<path d="M3 17h17l-1.5-6A4 4 0 0 0 14.6 8H8"/><path d="M8 8V6h5"/>'),
    sparkle: G('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
    hand: G('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.6 0-4.2-1.4-5.4-3.4L3.8 13.4a1.5 1.5 0 0 1 2.4-1.7L8 13.5"/>'),
    recycle: icon('repeat'), dress: G('<path d="M9 3h6l-1 4 4 13H6l4-13z"/><path d="M10 7h4"/>')
  };
  // rewards
  var RIC = {
    film: G('<path d="M6 9l1.5 12h9L18 9"/><path d="M6 9a2 2 0 0 1 1-3.7A2.5 2.5 0 0 1 12 4a2.5 2.5 0 0 1 5 1.3A2 2 0 0 1 18 9"/><path d="M10 9l.5 12M14 9l-.5 12"/>'),
    tv: G('<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>'),
    moon: icon('moon'), ice: G('<path d="M8 11l4 10 4-10"/><path d="M7 11a5 5 0 0 1 10 0z"/>'),
    pizza: G('<path d="M12 21L3 6a14 14 0 0 1 18 0z"/><circle cx="10" cy="10" r="1"/><circle cx="14" cy="13" r="1"/><circle cx="12" cy="16.5" r="1"/>'),
    tent: G('<path d="M3 20L12 4l9 16z"/><path d="M12 4v16M9 20l3-5 3 5"/>'),
    cake: G('<path d="M4 20h16v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16c2 1 4 1 6 0s4-1 6 0 4 1 4 0"/><path d="M12 12V8"/><path d="M12 4.5c.8.8.8 1.8 0 2.4-.8-.6-.8-1.6 0-2.4z"/>'),
    game: icon('game'), gift: icon('gift'), book: icon('book'), tree: icon('tree'),
    coin: G('<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.4-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2 0 2.5 5 1.5 5 4 0 1.2-1 2-2.5 2-1.1 0-2.1-.5-2.5-1.5M12 6.5V8M12 16v1.5"/>'),
    star: G('<path d="M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.5l-5.3 2.9 1.1-6-4.4-4.1 6-.8z"/>'), music: icon('music')
  };
  var REW_IDEAS = [['Pick the film', 'film', 10], ['30 minutes more screen time', 'tv', 8], ['Stay up 30 minutes later', 'moon', 15], ['An ice cream out', 'ice', 12], ['Choose dinner', 'pizza', 10], ['A trip to the park café', 'ice', 25], ['A sleepover', 'tent', 40], ['Bake a cake together', 'cake', 20], ['A new book', 'book', 30], ['A day out', 'tree', 50], ['A small toy', 'gift', 30], ['Play a game with you', 'game', 6]];
  var KCOLS = ['#f27b13', '#3b82f6', '#2fb36e', '#e64980', '#7c5cff', '#0ea5a4', '#d97706', '#64748b'];
  // eight drawn faces, from one simple head
  var FACES = [
    { id: 'fox', head: '#f28b3c', ears: 'pointy', earIn: '#fff1e6', muzzle: '#fff4ea', nose: '#3a2a20' },
    { id: 'bear', head: '#a8754d', ears: 'round', earIn: '#d9a77c', muzzle: '#e8c7a5', nose: '#3a2a20' },
    { id: 'cat', head: '#9aa3ad', ears: 'pointy', earIn: '#f3c1cf', muzzle: '#e9edf1', nose: '#e46a8a' },
    { id: 'rabbit', head: '#f2eee9', ears: 'long', earIn: '#f6b8c8', muzzle: '#ffffff', nose: '#e46a8a' },
    { id: 'panda', head: '#ffffff', ears: 'round', earIn: '#2b2b2b', muzzle: '#ffffff', nose: '#2b2b2b', patch: true },
    { id: 'frog', head: '#5cc46b', ears: 'eyes', earIn: '#ffffff', muzzle: '#8fdc95', nose: '#2f6b3a' },
    { id: 'lion', head: '#f2b84b', ears: 'mane', earIn: '#c97a24', muzzle: '#fbe3b1', nose: '#5a3a1f' },
    { id: 'owl', head: '#8a6bd1', ears: 'tufts', earIn: '#b9a6ea', muzzle: '#f4c95d', nose: '#f4a62a', owl: true }
  ];
  function face(id, size, live) {
    var f = FACES.filter(function (x) { return x.id === id; })[0] || FACES[0], e = '';
    if (f.ears === 'pointy') e = '<path d="M14 26 L20 6 L34 20 Z" fill="' + f.head + '"/><path d="M66 20 L80 6 L86 26 Z" fill="' + f.head + '"/><path d="M19 22 L21 12 L28 19 Z" fill="' + f.earIn + '"/><path d="M72 19 L79 12 L81 22 Z" fill="' + f.earIn + '"/>';
    else if (f.ears === 'round') e = '<circle cx="22" cy="22" r="11" fill="' + (f.patch ? '#2b2b2b' : f.head) + '"/><circle cx="78" cy="22" r="11" fill="' + (f.patch ? '#2b2b2b' : f.head) + '"/><circle cx="22" cy="22" r="5.5" fill="' + f.earIn + '"/><circle cx="78" cy="22" r="5.5" fill="' + f.earIn + '"/>';
    else if (f.ears === 'long') e = '<rect x="27" y="-2" width="13" height="36" rx="6.5" fill="' + f.head + '" transform="rotate(-10 33 16)"/><rect x="60" y="-2" width="13" height="36" rx="6.5" fill="' + f.head + '" transform="rotate(10 66 16)"/><rect x="30.5" y="3" width="6" height="24" rx="3" fill="' + f.earIn + '" transform="rotate(-10 33 16)"/><rect x="63.5" y="3" width="6" height="24" rx="3" fill="' + f.earIn + '" transform="rotate(10 66 16)"/>';
    else if (f.ears === 'mane') e = '<circle cx="50" cy="54" r="44" fill="' + f.earIn + '"/>';
    else if (f.ears === 'tufts') e = '<path d="M20 30 L24 10 L38 24 Z" fill="' + f.head + '"/><path d="M62 24 L76 10 L80 30 Z" fill="' + f.head + '"/>';
    var eyes = f.ears === 'eyes' ? '<circle cx="32" cy="26" r="12" fill="' + f.head + '"/><circle cx="68" cy="26" r="12" fill="' + f.head + '"/><circle cx="32" cy="26" r="7.5" fill="#fff"/><circle cx="68" cy="26" r="7.5" fill="#fff"/><circle cx="33" cy="27" r="4" fill="#22301f"/><circle cx="69" cy="27" r="4" fill="#22301f"/>'
      : f.owl ? '<circle cx="36" cy="46" r="13" fill="#fff"/><circle cx="64" cy="46" r="13" fill="#fff"/><circle cx="37" cy="47" r="6" fill="#2b2140"/><circle cx="65" cy="47" r="6" fill="#2b2140"/>'
        : (f.patch ? '<ellipse cx="36" cy="48" rx="9" ry="11" fill="#2b2b2b" transform="rotate(-20 36 48)"/><ellipse cx="64" cy="48" rx="9" ry="11" fill="#2b2b2b" transform="rotate(20 64 48)"/>' : '') + '<circle cx="37" cy="49" r="4.6" fill="' + (f.patch ? '#fff' : '#2b2118') + '"/><circle cx="63" cy="49" r="4.6" fill="' + (f.patch ? '#fff' : '#2b2118') + '"/><circle cx="38.4" cy="47.6" r="1.5" fill="#fff" opacity="' + (f.patch ? 0 : .9) + '"/><circle cx="64.4" cy="47.6" r="1.5" fill="#fff" opacity="' + (f.patch ? 0 : .9) + '"/>';
    var mouth = f.owl ? '<path d="M45 56 L55 56 L50 66 Z" fill="' + f.nose + '"/>' : '<ellipse cx="50" cy="66" rx="15" ry="11" fill="' + f.muzzle + '"/><ellipse cx="50" cy="61" rx="4.6" ry="3.4" fill="' + f.nose + '"/><path d="M50 64 v4 M44 70 q6 4 12 0" stroke="' + f.nose + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    var cheeks = '<circle cx="27" cy="62" r="5" fill="#ff8fa3" opacity=".45"/><circle cx="73" cy="62" r="5" fill="#ff8fa3" opacity=".45"/>';
    return '<svg class="ch-av" viewBox="0 0 100 100" style="width:' + (size || 100) + '%;height:' + (size || 100) + '%" aria-hidden="true">' + e + '<circle cx="50" cy="54" r="34" fill="' + f.head + '"' + (f.id === 'rabbit' || f.id === 'panda' ? ' stroke="#e6e0d8" stroke-width="1.5"' : '') + '/>' + (f.owl ? '<path d="M24 40 Q50 26 76 40 L76 70 Q50 92 24 70 Z" fill="' + f.earIn + '" opacity=".5"/>' : '') + (live ? '<g class="ui-blink" style="animation-delay:-' + live + 's">' + eyes + '</g>' : eyes) + mouth + (f.owl ? '' : cheeks) + '</svg>';
  }
  var avatar = function (k, size, live) { return k.photo ? '<img class="ch-av-ph" alt="" src="' + k.photo + '">' : face(k.face, size || 92, live); };
  // a flame for days in a row (S'moresUp's streak)
  var FLAME = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4c4 10 16 16 16 32a16 16 0 0 1-32 0c0-8 4-13 8-17 0 6 3 9 6 10-2-8 0-17 2-25z" fill="#ff7a1a"/><path d="M32 30c3 5 9 8 9 15a9 9 0 0 1-18 0c0-5 3-8 5-10 0 3 2 5 3 5-1-4 0-7 1-10z" fill="#ffd166"/></svg>';
  // badges: a medal in the badge's colour with its picture
  function medal(c, ic, on) {
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h10l4 14-9 4zM44 4H34l-4 14 9 4z" fill="' + (on ? '#e64980' : '#c7c7cc') + '"/><path d="M24 4h4l3 12M40 4h-4l-3 12" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/><circle cx="32" cy="38" r="20" fill="' + c + '"/><circle cx="32" cy="38" r="15" fill="#fff" fill-opacity=".25"/><circle cx="32" cy="38" r="20" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="2"/><g transform="translate(20 26)" style="color:#fff">' + (ICONS[ic] || RIC[ic] || STAR).replace('<svg', '<svg width="24" height="24"') + '</g></svg>';
  }
  // a saving jar that fills
  function jarSvg(frac, c) {
    var f = Math.max(0, Math.min(1, frac || 0)), top = 30, bot = 72, y = bot - (bot - top) * f;
    return '<svg class="j" viewBox="0 0 64 76" aria-hidden="true"><defs><clipPath id="jc' + Math.round(f * 1000) + c.replace('#', '') + '"><path d="M12 24h40v42a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z"/></clipPath></defs><rect x="16" y="12" width="32" height="10" rx="3" fill="' + c + '" opacity=".9"/><path d="M12 24h40v42a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" style="fill:var(--fill)"/><g clip-path="url(#jc' + Math.round(f * 1000) + c.replace('#', '') + ')"><rect x="10" y="' + y.toFixed(1) + '" width="44" height="60" fill="' + c + '" opacity=".85"/><circle cx="24" cy="' + (y + 8).toFixed(1) + '" r="5" fill="#ffd166"/><circle cx="38" cy="' + (y + 12).toFixed(1) + '" r="5" fill="#ffc233"/><circle cx="31" cy="' + (y + 20).toFixed(1) + '" r="5" fill="#ffd166"/></g><path d="M12 24h40v42a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="none" style="stroke:var(--line)" stroke-width="2"/><path d="M18 30v26" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  /* ---------- chore ideas by age (from the chore lists parents share most) ---------- */
  var AGES = [
    [['Put toys away', 'toy', 'pm', 1], ['Get dressed by yourself', 'dress', 'am', 1], ['Brush your teeth', 'tooth', 'am', 1], ['Put clothes in the wash basket', 'wash', 'eve', 1], ['Feed the pet', 'paw', 'am', 1], ['Water the plants', 'leaf', 'pm', 1], ['Help set the table', 'fork', 'eve', 1], ['Make your bed', 'bed', 'am', 1]],
    [['Make your bed', 'bed', 'am', 1], ['Tidy your room', 'home', 'pm', 2], ['Clear the table', 'plate', 'eve', 1], ['Pack your school bag', 'bag', 'eve', 1], ['Help unload the dishwasher', 'dishes', 'pm', 2], ['Fold the washing', 'shirt', 'pm', 2], ['Reading, 20 minutes', 'book', 'eve', 1], ['Sort the recycling', 'recycle', 'pm', 1]],
    [['Load the dishwasher', 'dishes', 'eve', 2], ['Take the bins out', 'bin', 'eve', 2], ['Hoover your room', 'hoover', 'pm', 2], ['Help cook dinner', 'pan', 'eve', 3], ['Walk the dog', 'paw', 'pm', 2], ['Clean the bathroom sink', 'sink', 'pm', 2], ['Change your bed sheets', 'bed', 'pm', 2], ['Practise your instrument', 'music', 'pm', 2]],
    [['Cook a family meal', 'pan', 'eve', 3], ['Do your own washing', 'wash', 'pm', 3], ['Mow the lawn', 'lawn', 'any', 3], ['Wash the car', 'car', 'any', 3], ['Clean the bathroom', 'sparkle', 'pm', 3], ['Make packed lunches', 'lunch', 'eve', 2], ['Iron your school clothes', 'iron', 'eve', 2], ['Do the food shop with a list', 'cart', 'any', 3]]
  ];
  var IDEAS = AGES[1].concat(AGES[0].slice(0, 3), AGES[2].slice(0, 3));
  var WHY = ['Kind to someone', 'Helped without being asked', 'Good listening', 'Tried something new', 'Brave', 'Shared nicely', 'Good manners', 'Great at school'];

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.kids = Array.isArray(S.kids) ? S.kids : []; S.jobs = Array.isArray(S.jobs) ? S.jobs : []; S.done = S.done && typeof S.done === 'object' ? S.done : {}; S.rews = Array.isArray(S.rews) ? S.rews : []; S.spent = Array.isArray(S.spent) ? S.spent : [];
  S.bonus = Array.isArray(S.bonus) ? S.bonus : []; S.led = Array.isArray(S.led) ? S.led : []; S.jars = Array.isArray(S.jars) ? S.jars : []; S.allow = S.allow && typeof S.allow === 'object' ? S.allow : {}; S.won = S.won && typeof S.won === 'object' ? S.won : {};
  // money handed over before this version becomes money paid out
  if (Array.isArray(S.paid)) { S.paid.forEach(function (p) { if (p && p.kid && p.amt) S.led.push({ id: p.id || uid(), kid: p.kid, at: p.at || Date.now(), amt: -Math.abs(p.amt), k: 'cash', t: 'Paid out' }); }); delete S.paid; }
  S.jobs.forEach(function (j) { if (!j.when) j.when = 'am'; if (!j.days) j.days = [0, 1, 2, 3, 4, 5, 6]; if (j.stars == null) j.stars = 1; });
  S.rews.forEach(function (r) { if (!r.ic) r.ic = 'gift'; if (!r.who) r.who = 'all'; });
  // what they picked while it was made is on from the first open
  if (fresh) { S.money = UI.on('money'); S.check = UI.on('check'); }
  S.money = !!S.money && UI.on('money');
  S.check = !!S.check && UI.on('check');
  S.v = 2;
  var save = function () { UI.store.set(KEY, S); };
  var kidOf = function (id) { return S.kids.filter(function (k) { return k.id === id; })[0]; };
  var jobOf = function (id) { return S.jobs.filter(function (j) { return j.id === id; })[0]; };
  var rewOf = function (id) { return S.rews.filter(function (r) { return r.id === id; })[0]; };
  var colOf = function (k) { return KCOLS[(k && k.col) || 0] || KCOLS[0]; };

  /* ---------- what is due, and whose turn it is ---------- */
  var isOff = function (k) { return !!(S.off && S.off.from && k >= S.off.from && k <= (S.off.to || S.off.from)); };
  var dueOn = function (j, k) { return (j.days || [0, 1, 2, 3, 4, 5, 6]).indexOf(parse(k).getDay()) >= 0 && !isOff(k) && (!j.made || k >= j.made); };
  // Taking turns (Chorsee's rotate): by each day it is due, or each week
  var TURNC = {};
  function turnOf(j, k) {
    var ck = j.id + k + (j.turn ? (j.turn.kids || []).join() + j.turn.every + j.turn.from : '') + (S.off ? S.off.from + S.off.to : '') + (j.days || []).join();
    if (ck in TURNC) return TURNC[ck];
    return (TURNC[ck] = turnNow(j, k));
  }
  function turnNow(j, k) {
    var t = j.turn || {}, ks = (t.kids || []).filter(function (id) { return kidOf(id); }); if (!ks.length) return null;
    var from = t.from || j.made || k, n = 0;
    if (t.every === 'week') n = Math.floor(between(weekOf(from), weekOf(k)) / 7);
    else { var d = from, guard = 0; while (d < k && guard++ < 800) { if (dueOn(j, d)) n++; d = add(d, 1); } }
    return ks[((n % ks.length) + ks.length) % ks.length];
  }
  function mine(j, kid, k) { return j.who === 'all' || j.who === kid || (j.who === 'turns' && turnOf(j, k) === kid); }
  var jobsFor = function (kid, k) { return S.jobs.filter(function (j) { return j.who !== 'any' && dueOn(j, k) && mine(j, kid, k); }); };
  var grabsOn = function (k) { return S.jobs.filter(function (j) { return j.who === 'any' && dueOn(j, k); }); };
  var entry = function (j, kid, k) { return S.done[k] && S.done[k][j.id + '_' + kid]; };
  var isDone = function (j, kid, k) { var e = entry(j, kid, k); return !!(e && e.st !== 'wait'); };
  var isWait = function (j, kid, k) { var e = entry(j, kid, k); return !!(e && e.st === 'wait'); };
  function grabber(j, k) { var d = S.done[k] || {}, ks = Object.keys(d).filter(function (key) { return key.indexOf(j.id + '_') === 0; }); return ks.length ? ks[0].slice(j.id.length + 1) : null; }
  // stars: every job done and checked, every bonus star, less what was swapped
  function eachDone(fn) { Object.keys(S.done).forEach(function (k) { var d = S.done[k]; Object.keys(d).forEach(function (key) { var i = key.lastIndexOf('_'); fn(k, key.slice(0, i), key.slice(i + 1), d[key]); }); }); }
  function earnedStars(kid, from, to) {
    var n = 0; eachDone(function (k, jid, kd, e) { if (kd === kid && e.st !== 'wait' && (!from || k >= from) && (!to || k <= to)) n += e.s || 0; });
    S.bonus.forEach(function (b) { var k = ymd(new Date(b.at)); if (b.kid === kid && (!from || k >= from) && (!to || k <= to)) n += b.s; });
    return n;
  }
  var spentStars = function (kid, from, to) { return S.spent.filter(function (s) { var k = ymd(new Date(s.at)); return s.kid === kid && (!from || k >= from) && (!to || k <= to); }).reduce(function (a, s) { return a + s.stars; }, 0); };
  var starsOf = function (kid) { return earnedStars(kid) - spentStars(kid); };
  // what a day asked of a child: done of due (up for grabs left out)
  function dayOf(kid, k) { var js = jobsFor(kid, k); return { due: js.length, done: js.filter(function (j) { return isDone(j, kid, k); }).length, wait: js.filter(function (j) { return isWait(j, kid, k); }).length }; }
  // days in a row with every job done (days off and days with nothing due are skipped, not broken)
  function streakOf(kid) {
    var k = today(), n = 0, guard = 0, d0 = dayOf(kid, k);
    if (!(d0.due && d0.done === d0.due)) k = add(k, -1);
    while (guard++ < 400) { var d = dayOf(kid, k); if (isOff(k) || !d.due) { k = add(k, -1); if (guard > 60 && !n) break; continue; } if (d.done < d.due) break; n++; k = add(k, -1); }
    return n;
  }

  /* ---------- pocket money: a balance for each child ---------- */
  function choreMoney(kid, from, to) { var n = 0; eachDone(function (k, jid, kd, e) { if (kd === kid && e.st !== 'wait' && (!from || k >= from) && (!to || k <= to)) n += e.m || 0; }); return n; }
  var ledOf = function (kid) { return S.led.filter(function (l) { return l.kid === kid; }); };
  var inJar = function (jar) { return -S.led.filter(function (l) { return l.k === 'jar' && l.jar === jar.id; }).reduce(function (a, l) { return a + l.amt; }, 0); };
  var balanceOf = function (kid) { return Math.round((choreMoney(kid) + ledOf(kid).reduce(function (a, l) { return a + l.amt; }, 0)) * 100) / 100; };
  // the weekly pocket money, added on its day (GoHenry's allowance; "only for jobs done" is Chores & Allowance Bot's)
  function nextPay(kid) { var a = S.allow[kid]; if (!a || !a.amt) return null; var d = new Date(); for (var i = 0; i < 8; i++) { var k = ymd(d); if (d.getDay() === a.day && k > (a.from || '') && !ledOf(kid).some(function (l) { return l.k === 'allow' && l.wk === k; })) return k; d.setDate(d.getDate() + 1); } return null; }
  function payFor(kid, k) {
    var a = S.allow[kid]; if (!a || !a.amt) return 0; if (!a.prop) return a.amt;
    var due = 0, done = 0; for (var i = 1; i <= 7; i++) { var d = dayOf(kid, add(k, -i)); due += d.due; done += d.done; }
    return due ? Math.round(a.amt * done / due * 100) / 100 : a.amt;
  }
  function creditAllow() {
    if (!S.money) return false; var td = today(), changed = false;
    Object.keys(S.allow).forEach(function (kid) {
      var a = S.allow[kid]; if (!a || !a.amt || !kidOf(kid)) return;
      var k = a.from || td, guard = 0;
      while (k <= td && guard++ < 400) { if (parse(k).getDay() === a.day && k > (a.from || '') && !ledOf(kid).some(function (l) { return l.k === 'allow' && l.wk === k; })) { var amt = payFor(kid, k); if (amt > 0) { S.led.push({ id: uid(), kid: kid, at: parse(k).getTime() + 9 * 36e5, amt: amt, k: 'allow', wk: k, t: 'Pocket money' }); changed = true; } } k = add(k, 1); }
    });
    if (changed) save(); return changed;
  }

  /* ---------- example family ---------- */
  if (fresh && root.getAttribute('data-demo') === '1') demo();
  function demo() {
    var td = today(), made = add(td, -35);
    S.kids = [{ id: uid(), name: 'Maya', face: 'fox', col: 0 }, { id: uid(), name: 'Leo', face: 'bear', col: 1 }];
    var M = S.kids[0].id, L = S.kids[1].id;
    var J = function (t, ic, when, who, stars, m, days, extra) { var j = Object.assign({ id: uid(), t: t, ic: ic, when: when, who: who, stars: stars, m: m || 0, days: days || [0, 1, 2, 3, 4, 5, 6], made: made }, extra || {}); S.jobs.push(j); return j; };
    J('Make your bed', 'bed', 'am', 'all', 1, .2, null, { photo: true });
    J('Brush your teeth', 'tooth', 'am', 'all', 1, 0);
    J('Feed the cat', 'paw', 'am', 'turns', 2, .3, null, { turn: { kids: [M, L], every: 'day', from: made } });
    J('Homework', 'book', 'pm', 'all', 2, .5, [1, 2, 3, 4]);
    J('Practise piano', 'music', 'pm', L, 2, .5, [1, 3, 5]);
    J('Tidy your room', 'home', 'pm', 'all', 2, .5, [6]);
    J('Clear the table', 'plate', 'eve', 'all', 1, .2);
    J('Pack your school bag', 'bag', 'eve', M, 1, .1, [0, 1, 2, 3, 4]);
    J('Take the bins out', 'bin', 'eve', 'any', 3, 1, [4]);
    J('Wash the car', 'car', 'any', 'any', 3, 2, [6]);
    S.money = UI.on('money'); S.check = UI.on('check');
    for (var i = 28; i >= 0; i--) {
      var k = add(td, -i);
      S.kids.forEach(function (kid, ki) {
        jobsFor(kid.id, k).forEach(function (j, ji) {
          if (i === 0 && (ki ? ji > 0 : ji > 1)) return;
          if ((i * 3 + ji + ki * 2) % 7 === 5 && i > 3) return;
          (S.done[k] = S.done[k] || {})[j.id + '_' + kid.id] = { at: parse(k).getTime() + (j.when === 'am' ? 7.5 : j.when === 'pm' ? 16.5 : 19) * 36e5, s: j.stars, m: S.money ? j.m : 0 };
        });
      });
      grabsOn(k).forEach(function (j) { if (i % 3 === 0 && i) (S.done[k] = S.done[k] || {})[j.id + '_' + S.kids[i % 2].id] = { at: parse(k).getTime() + 18 * 36e5, s: j.stars, m: S.money ? j.m : 0 }; });
    }
    // two jobs ticked on their own boards this morning, waiting to be checked
    if (S.check) {
      var lb = S.jobs[1], mb = S.jobs.filter(function (j) { return j.who === 'turns'; })[0], who = turnOf(mb, td);
      (S.done[td] = S.done[td] || {})[lb.id + '_' + L] = { at: Date.now() - 50 * 60e3, s: lb.stars, m: 0, st: 'wait' };
      if (!S.done[td][mb.id + '_' + who]) S.done[td][mb.id + '_' + who] = { at: Date.now() - 35 * 60e3, s: mb.stars, m: S.money ? mb.m : 0, st: 'wait' };
    }
    S.bonus = [{ id: uid(), kid: M, at: Date.now() - 2 * DAY, s: 2, why: 'Helped Leo with his reading' }, { id: uid(), kid: L, at: Date.now() - DAY, s: 1, why: 'Tidied up without being asked' }, { id: uid(), kid: M, at: Date.now() - 2 * 36e5, s: 1, why: 'Kind to someone' }, { id: uid(), kid: L, at: Date.now() - 9 * DAY, s: 2, why: 'Brave at the dentist' }];
    S.rews = [{ id: uid(), t: 'Pick the film', ic: 'film', cost: 10, who: 'all' }, { id: uid(), t: '30 minutes more screen time', ic: 'tv', cost: 8, who: 'all' }, { id: uid(), t: 'Stay up 30 minutes later', ic: 'moon', cost: 15, who: 'all' }, { id: uid(), t: 'Bake a cake together', ic: 'cake', cost: 20, who: 'all' }, { id: uid(), t: 'A trip to the park café', ic: 'ice', cost: 25, who: 'all' }, { id: uid(), t: 'A sleepover', ic: 'tent', cost: 40, who: M }];
    S.spent = [{ id: uid(), kid: M, rid: S.rews[0].id, t: 'Pick the film', stars: 10, at: Date.now() - 6 * DAY }, { id: uid(), kid: L, rid: S.rews[1].id, t: '30 minutes more screen time', stars: 8, at: Date.now() - 3 * DAY }, { id: uid(), kid: M, rid: S.rews[3].id, t: 'Bake a cake together', stars: 20, at: Date.now() - 16 * DAY }];
    S.kids[0].goal = S.rews[4].id; S.kids[1].goal = S.rews[2].id;
    S.allow[M] = { amt: 3, day: 6, prop: false, from: add(td, -26) }; S.allow[L] = { amt: 2, day: 6, prop: false, from: add(td, -26) };
    S.jars = [{ id: uid(), kid: M, t: 'New bike', target: 60, ic: 'car' }, { id: uid(), kid: L, t: 'Lego set', target: 25, ic: 'toy' }];
    S.led.push({ id: uid(), kid: M, at: Date.now() - 12 * DAY, amt: 10, k: 'add', t: 'Birthday money from Gran' });
    S.led.push({ id: uid(), kid: M, at: Date.now() - 11 * DAY, amt: -12, k: 'jar', jar: S.jars[0].id, t: 'Saved in New bike' });
    S.led.push({ id: uid(), kid: M, at: Date.now() - 4 * DAY, amt: -6, k: 'jar', jar: S.jars[0].id, t: 'Saved in New bike' });
    S.led.push({ id: uid(), kid: L, at: Date.now() - 5 * DAY, amt: -1.5, k: 'spend', t: 'Football stickers' });
    S.led.push({ id: uid(), kid: L, at: Date.now() - 8 * DAY, amt: -6, k: 'jar', jar: S.jars[1].id, t: 'Saved in Lego set' });
    S.led.push({ id: uid(), kid: M, at: Date.now() - 9 * DAY, amt: -2, k: 'cash', t: 'Paid out' });
    save();
  }
  creditAllow();

  /* ---------- the children along the top ---------- */
  var SEL = S.kids[0] ? S.kids[0].id : null, VD = null;
  var viewDay = function () { return VD && VD <= today() ? VD : today(); };
  function kidsRow(el, all) {
    var td = today();
    $(el).innerHTML = (all && S.kids.length > 1 ? '<button class="ch-kid' + (SEL === 'all' ? ' on' : '') + '" type="button" data-k="all" aria-pressed="' + (SEL === 'all') + '"><span class="av" style="background:var(--fill)">' + icon('people').replace('<svg', '<svg style="width:28px;height:28px"') + '</span><b>Everyone</b><small>&nbsp;</small></button>' : '') +
      S.kids.map(function (k) { var w = S.check ? jobsFor(k.id, td).filter(function (j) { return isWait(j, k.id, td); }).length + grabsOn(td).filter(function (j) { return isWait(j, k.id, td); }).length : 0; return '<button class="ch-kid' + (SEL === k.id ? ' on' : '') + '" type="button" data-k="' + k.id + '" aria-pressed="' + (SEL === k.id) + '"><span class="av" style="background:' + colOf(k) + '22">' + avatar(k) + (w ? '<em>' + w + '</em>' : '') + '</span><b>' + esc(k.name) + '</b><small>' + STAR + starsOf(k.id) + '</small></button>'; }).join('') +
      '<button class="ch-kid" type="button" data-k="+"><span class="av" style="background:var(--fill);color:var(--ink2)">' + icon('add').replace('<svg', '<svg style="width:26px;height:26px"') + '</span><b>Add</b><small>&nbsp;</small></button>';
    $$(el + ' [data-k]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); if (k === '+') { openKid(null); return; } var was = SEL; if (was === k && k !== 'all') { openKid(kidOf(k)); return; } SEL = k; renderAll(); slideIn(); }; });
  }
  function slideIn() { var b = $('#' + UI.top() + ' .ch-kids'); if (!b || still()) return; var n = b.nextElementSibling; while (n) { if (n.animate) n.animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); n = n.nextElementSibling; } }

  /* ---------- today ---------- */
  var WHEN = [['am', 'Morning'], ['pm', 'After school'], ['eve', 'Evening'], ['any', 'Any time']];
  function jobTile(j, kid, k, c, mode) {
    var e = entry(j, kid, k), on = e && e.st !== 'wait', wait = e && e.st === 'wait', ph = e && e.ph;
    var sub = '<span class="s">' + new Array(j.stars + 1).join(STAR) + '</span>' + (S.money && j.m ? '<span>' + pence(j.m) + '</span>' : '');
    if (j.who === 'turns' && mode !== 'grab') sub += '<span class="ch-tag">' + icon('repeat') + 'Taking turns</span>';
    if (wait) sub += '<span class="ch-tag wait">' + icon('clock') + 'Waiting for a check</span>';
    return '<button class="ch-job' + (on ? ' done' : '') + (wait ? ' wait' : '') + '" type="button" data-j="' + j.id + '" data-kid="' + kid + '" style="--c:' + c + '" aria-pressed="' + !!on + '"><span class="ic">' + (ph ? '<img alt="" src="' + ph + '">' : ICONS[j.ic] || ICONS.home) + '</span><span class="m"><b>' + esc(j.t) + '</b><small>' + sub + '</small></span><span class="ch-tick">' + (wait ? icon('clock') : icon('check')) + '</span></button>';
  }
  function grabTile(j, k) {
    var by = grabber(j, k), kd = by && kidOf(by), e = by && entry(j, by, k), wait = e && e.st === 'wait';
    var sub = '<span class="s">' + new Array(j.stars + 1).join(STAR) + '</span>' + (S.money && j.m ? '<span>' + pence(j.m) + '</span>' : '') + (kd ? '<span>' + esc(kd.name) + (wait ? ' did it, waiting for a check' : ' did it') + '</span>' : '<span class="ch-tag">Up for grabs</span>');
    return '<button class="ch-job grab' + (kd && !wait ? ' done' : '') + (wait ? ' wait' : '') + '" type="button" data-g="' + j.id + '" style="--c:' + (kd ? colOf(kd) : 'var(--accent)') + '"><span class="ic">' + (ICONS[j.ic] || ICONS.home) + '</span><span class="m"><b>' + esc(j.t) + '</b><small>' + sub + '</small></span><span class="ch-tick">' + (kd ? '<span class="who">' + avatar(kd, 100) + '</span>' : icon('add')) + '</span></button>';
  }
  function checkPanel() {
    var el = $('#t-checkw'); if (!S.check) { el.innerHTML = ''; return; }
    var items = [], td = today();
    for (var i = 0; i < 3; i++) { var k = add(td, -i), d = S.done[k] || {}; Object.keys(d).forEach(function (key) { if (d[key].st !== 'wait') return; var p = key.lastIndexOf('_'), j = jobOf(key.slice(0, p)), kd = kidOf(key.slice(p + 1)); if (j && kd && (SEL === 'all' || SEL === kd.id)) items.push({ k: k, key: key, j: j, kd: kd, e: d[key] }); }); }
    if (!items.length) { el.innerHTML = ''; return; }
    el.innerHTML = '<div class="ch-check"><div class="ch-checkh"><b>To check · ' + items.length + '</b>' + (items.length > 1 ? '<button class="ui-btn sm" type="button" id="c-all">Looks good, all</button>' : '') + '</div>' + items.map(function (x, i) {
      var when = new Date(x.e.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + (x.k === td ? '' : ', ' + nice(x.k, { weekday: 'long' }));
      return '<div class="ch-ci">' + (x.e.ph ? '<img class="ph" alt="Their photo" src="' + x.e.ph + '">' : '<span class="av" style="background:' + colOf(x.kd) + '22">' + avatar(x.kd) + '</span>') + '<span class="m"><b>' + esc(x.kd.name) + ': ' + esc(x.j.t) + '</b><small>Ticked at ' + when + ' · ' + x.e.s + (x.e.s === 1 ? ' star' : ' stars') + '</small></span><button type="button" data-no="' + i + '" aria-label="Not done yet">' + icon('undo') + '</button><button type="button" class="ok" data-ok="' + i + '" aria-label="Looks good">' + icon('check') + '</button></div>';
    }).join('') + '</div>';
    $$('#t-checkw [data-ok]').forEach(function (b) { b.onclick = function () { var x = items[+b.getAttribute('data-ok')]; delete x.e.st; save(); renderAll(); badges(x.kd.id); UI.toast('+' + x.e.s + (x.e.s === 1 ? ' star' : ' stars') + ' for ' + x.kd.name, { undo: function () { x.e.st = 'wait'; save(); renderAll(); } }); }; });
    $$('#t-checkw [data-no]').forEach(function (b) { b.onclick = function () { var x = items[+b.getAttribute('data-no')], was = x.e; delete S.done[x.k][x.key]; save(); renderAll(); UI.toast('Sent back to ' + x.kd.name, { undo: function () { S.done[x.k][x.key] = was; save(); renderAll(); } }); }; });
    var all = $('#c-all'); if (all) all.onclick = function () { items.forEach(function (x) { delete x.e.st; }); save(); renderAll(); items.forEach(function (x) { badges(x.kd.id); }); UI.toast(items.length + ' jobs checked', { undo: function () { items.forEach(function (x) { x.e.st = 'wait'; }); save(); renderAll(); } }); };
  }
  function renderHome() {
    var td = today(), k = viewDay(), past = k !== td;
    $('#t-title').textContent = past ? nice(k, { weekday: 'long' }) : 'Today';
    $('#t-date').innerHTML = past ? esc(nice(k, { day: 'numeric', month: 'long' })) + ' · <button class="ui-btn plain sm" type="button" id="t-today" style="padding:0;height:auto;vertical-align:baseline">Back to today</button>' : esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    if ($('#t-today')) $('#t-today').onclick = function () { VD = null; renderHome(); slideIn(); };
    if (!S.kids.length) {
      $('#t-kids').innerHTML = ''; $('#t-wk').innerHTML = ''; $('#t-checkw').innerHTML = '';
      $('#t-body').innerHTML = '<div class="ch-all" style="margin-top:16px;background:var(--surface);box-shadow:var(--lift)"><div style="display:flex;justify-content:center;gap:4px;margin-bottom:8px">' + ['fox', 'bear', 'rabbit', 'owl'].map(function (f, i) { return '<span style="width:58px;height:58px;display:block">' + face(f, 0, [1.2, 3.9, 2.4, 0.4][i]) + '</span>'; }).join('') + '</div><b>Who’s doing chores?</b><p>Add each child, then their jobs. They earn a star for every one done, and can tick them off on their own board.</p><button class="ui-btn block" type="button" id="t-first" style="margin-top:14px">' + icon('add') + ' Add a child</button></div>' +
        '<div class="ch-how"><h2>How it works</h2>' +
        '<div class="row"><span class="ic" style="--c:#f27b13">' + face('lion', 0) + '</span><span class="m"><b>Add your children</b><small>An animal or a photo for each, and their own colour.</small></span></div>' +
        '<div class="row"><span class="ic" style="--c:#3b82f6">' + ICONS.bed + '</span><span class="m"><b>Give them jobs</b><small>Ideas for every age, or your own. Every day, some days, or taking turns.</small></span></div>' +
        '<div class="row"><span class="ic" style="--c:#ffb703">' + STAR + '</span><span class="m"><b>Stars for every job</b><small>They swap them for rewards you choose' + (UI.on('money') ? ', or earn pocket money' : '') + '.</small></span></div></div>';
      $('#t-first').onclick = function () { openKid(null); };
      return;
    }
    if (!SEL || (SEL !== 'all' && !kidOf(SEL))) SEL = S.kids[0].id;
    kidsRow('#t-kids', true);
    // the week as rings: how much of each day was done (Neat Kid's week, Joon's day picker)
    UI.week($('#t-wk'), { sel: k, frac: function (d) { var ks = SEL === 'all' ? S.kids : [kidOf(SEL)], due = 0, dn = 0; ks.forEach(function (x) { var o = dayOf(x.id, d); due += o.due; dn += o.done; }); return due ? dn / due : null; }, color: function () { return SEL === 'all' ? 'var(--accent)' : colOf(kidOf(SEL)); }, onTap: function (d) { var was = viewDay(); VD = d === td ? null : d; renderHome(); if (was !== viewDay()) slideIn(); }, onWeek: function () { } });
    checkPanel();
    var h = '';
    if (isOff(k)) h += '<div class="ch-sec"><div class="ch-all" style="background:var(--surface);box-shadow:var(--lift)"><b>A day off</b><p>Nothing is due' + (S.off.to && S.off.to !== S.off.from ? ' until ' + esc(nice(S.off.to, { weekday: 'long', day: 'numeric', month: 'long' })) : ' today') + '. Runs of days stay unbroken.</p><button class="ui-btn gray block" type="button" id="t-offend" style="margin-top:12px">Back to normal</button></div></div>';
    if (SEL === 'all') {
      h += S.kids.map(function (kd) {
        var js = jobsFor(kd.id, k), dn = js.filter(function (j) { return isDone(j, kd.id, k); }).length, c = colOf(kd);
        var row = '<button class="ch-frow" type="button" data-pick="' + kd.id + '" style="--c:' + c + '"><span class="av" style="background:' + c + '22">' + avatar(kd) + '</span><span class="m"><b>' + esc(kd.name) + '</b><small>' + (js.length ? (dn === js.length ? 'All done' + (past ? '' : ' today') : dn + ' of ' + js.length + ' done') : 'Nothing ' + (past ? 'that day' : 'today')) + '</small><span class="bar"><i style="width:' + (js.length ? dn / js.length * 100 : 0) + '%"></i></span></span><span class="stars">' + STAR + starsOf(kd.id) + '</span></button>';
        var list = js.length ? '<div class="ch-list" style="margin-top:8px">' + js.map(function (j) { return jobTile(j, kd.id, k, c); }).join('') + '</div>' : '';
        return '<div class="ch-sec" style="margin-top:16px"><div class="ch-fam">' + row + '</div>' + list + '</div>';
      }).join('');
    } else {
      var kid = kidOf(SEL), c = colOf(kid), js = jobsFor(kid.id, k), dn = js.filter(function (j) { return isDone(j, kid.id, k); }).length, sk = streakOf(kid.id);
      var g = kid.goal && rewOf(kid.goal), have = starsOf(kid.id);
      h += '<div class="ch-hero" style="--c:' + c + '"><div class="ch-hrow"><span class="av">' + avatar(kid) + '</span><span class="tx"><b>' + (js.length && dn === js.length ? 'All done, ' + esc(kid.name) : esc(kid.name) + '’s jobs') + '</b><span>' + (js.length ? dn + ' of ' + js.length + ' done' + (past ? '' : ' today') : 'Nothing ' + (past ? 'that day' : 'to do today')) + '</span></span><span class="st"><b>' + STAR + '<span>' + have + '</span></b><small>' + (have === 1 ? 'star' : 'stars') + '</small></span></div>' +
        (js.length ? '<div class="ch-hbar"><i style="width:' + (dn / js.length * 100).toFixed(1) + '%"></i></div>' : '') +
        '<div class="ch-hbtns"><button type="button" id="t-star">' + STAR.replace('<svg', '<svg style="color:#fff3c4"') + 'Give a star</button><button type="button" id="t-board">' + icon('people') + esc(kid.name) + '’s board</button></div></div>';
      if (!past && js.length && dn === js.length) h += '<div class="ch-done">' + FLAME + '<div><b>Done for the day</b><span>' + (sk > 1 ? sk + ' days in a row' : 'Every job ticked off') + (g && UI.on('rew') ? ' · ' + Math.max(0, g.cost - have) + ' stars to ' + esc(g.t.toLowerCase()) : '') + '</span></div></div>';
      if (!S.jobs.length) h += '<div class="ch-sec"><div class="ch-all" style="background:var(--surface);box-shadow:var(--lift)"><b>Add the first chore</b><p>Making the bed, feeding the pet, homework…</p><button class="ui-btn block" type="button" id="t-job" style="margin-top:12px">' + icon('add') + ' Add a chore</button><button class="ui-btn plain block" type="button" id="t-ideas" style="margin-top:4px">Ideas by age</button></div></div>';
      WHEN.forEach(function (w) { var l = js.filter(function (j) { return (j.when || 'am') === w[0]; }); if (!l.length) return; h += '<div class="ch-sec"><div class="ch-sh"><h2>' + w[1] + '</h2><span>' + l.filter(function (j) { return isDone(j, kid.id, k); }).length + ' of ' + l.length + '</span></div><div class="ch-list">' + l.map(function (j) { return jobTile(j, kid.id, k, c); }).join('') + '</div></div>'; });
      var bs = S.bonus.filter(function (b) { return b.kid === kid.id && ymd(new Date(b.at)) === k; });
      if (bs.length) h += '<div class="ch-sec"><div class="ch-sh"><h2>Bonus stars</h2></div><div class="ch-list">' + bs.map(function (b) { return '<div class="ch-bonus">' + STAR + '<span>' + esc(b.why) + '</span><b>+' + b.s + '</b></div>'; }).join('') + '</div></div>';
    }
    var gs = grabsOn(k);
    if (gs.length) h += '<div class="ch-sec"><div class="ch-sh"><h2>Up for grabs</h2><span>First to do it</span></div><div class="ch-list">' + gs.map(function (j) { return grabTile(j, k); }).join('') + '</div></div>';
    $('#t-body').innerHTML = h;
    $$('#t-body [data-pick]').forEach(function (b) { b.onclick = function () { SEL = b.getAttribute('data-pick'); renderAll(); slideIn(); }; });
    $$('#t-body [data-j]').forEach(function (b) { b.onclick = function () { tick(b.getAttribute('data-j'), b.getAttribute('data-kid'), viewDay(), b, false); }; });
    $$('#t-body [data-g]').forEach(function (b) { b.onclick = function () { grab(b.getAttribute('data-g'), viewDay(), b, false); }; });
    if ($('#t-job')) $('#t-job').onclick = function () { openJob(null); };
    if ($('#t-ideas')) $('#t-ideas').onclick = function () { openIdeas(); };
    if ($('#t-star')) $('#t-star').onclick = function () { openStar(SEL); };
    if ($('#t-board')) $('#t-board').onclick = function () { openBoard(SEL); };
    if ($('#t-offend')) $('#t-offend').onclick = function () { var was = S.off; S.off = null; save(); renderAll(); UI.toast('Back to normal', { undo: function () { S.off = was; save(); renderAll(); } }); };
  }
  // A tick by a grown-up counts at once; a tick on a child's own board waits for a check when that is switched on.
  async function tick(jid, kid, k, el, own) {
    var j = jobOf(jid), kd = kidOf(kid); if (!j || !kd) return; var key = jid + '_' + kid, day = (S.done[k] = S.done[k] || {});
    if (day[key]) {
      if (own && day[key].st !== 'wait') { UI.toast('Already done. Ask a grown-up to untick it'); return; }
      if (!own && day[key].st === 'wait') {
        // a grown-up tapping a job that waits for a check says it's done
        var w0 = day[key]; delete w0.st; save(); if (el) burst(el); renderAll(); var nb0 = badges(kid);
        UI.toast('+' + (w0.s || 0) + ((w0.s || 0) === 1 ? ' star' : ' stars') + ' for ' + kd.name + (nb0 ? ' · new badge: ' + nb0 : ''), { undo: function () { w0.st = 'wait'; save(); renderAll(); } }); return;
      }
      var was = day[key]; delete day[key]; save(); renderAll(); if (own) renderBoard();
      UI.toast(own ? 'Unticked' : 'Unticked for ' + kd.name, { undo: function () { (S.done[k] = S.done[k] || {})[key] = was; save(); renderAll(); if (own) renderBoard(); } }); return;
    }
    var e = { at: Date.now(), s: j.stars, m: S.money ? (j.m || 0) : 0 };
    if (own && j.photo && UI.on('photo') && host && typeof host.photo === 'function') {
      var p = null; try { p = await host.photo(); } catch (x) { p = null; }
      if (!p || !p.thumb) { UI.toast('Take a photo to tick it off'); return; }
      e.ph = p.thumb;
    }
    if (own && S.check) e.st = 'wait';
    day[key] = e; save();
    if (el) burst(el);
    try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { /* fine */ }
    renderAll(); if (own) renderBoard();
    var o = dayOf(kid, k);
    if (e.st === 'wait') { UI.toast('Done. A grown-up will check it'); return; }
    var nb = badges(kid);
    UI.toast(o.due && o.done === o.due && k === today() ? 'All done today, ' + kd.name : '+' + j.stars + (j.stars === 1 ? ' star' : ' stars') + ' for ' + kd.name + (nb ? ' · new badge: ' + nb : ''));
  }
  async function grab(jid, k, el, own) {
    var j = jobOf(jid); if (!j) return; var by = grabber(j, k);
    if (by) { var key = jid + '_' + by, was = S.done[k][key], kd = kidOf(by); if (own && was.st !== 'wait') { UI.toast((kd ? kd.name : 'Someone') + ' did this one'); return; } delete S.done[k][key]; save(); renderAll(); if (own) renderBoard(); UI.toast('Up for grabs again', { undo: function () { S.done[k][key] = was; save(); renderAll(); if (own) renderBoard(); } }); return; }
    if (own) { tick(jid, BK, k, el, true); return; }
    if (S.kids.length === 1) { tick(jid, S.kids[0].id, k, el, false); return; }
    if (SEL && SEL !== 'all') { tick(jid, SEL, k, el, false); return; }
    GRAB = { j: jid, k: k }; openStar(null, true);
  }
  var GRAB = null;
  function burst(el) {
    if (still()) return; var t = el.querySelector('.ch-tick, .tk') || el;
    var r = t.getBoundingClientRect(), b = document.createElement('div'); b.className = 'ch-burst'; b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = (r.top + r.height / 2) + 'px';
    for (var i = 0; i < 7; i++) { var a = (i / 7) * Math.PI * 2 - Math.PI / 2, d = 46 + (i % 2) * 14, s = document.createElement('i'); s.innerHTML = STAR; s.style.setProperty('--x', (Math.cos(a) * d).toFixed(1) + 'px'); s.style.setProperty('--y', (Math.sin(a) * d).toFixed(1) + 'px'); s.style.animationDelay = (i * 18) + 'ms'; b.appendChild(s); }
    document.body.appendChild(b); setTimeout(function () { b.remove(); }, 900);
  }

  /* ---------- their own board (Joon's and Neat Kid's child view) ---------- */
  var BK = null;
  function openBoard(kid) {
    BK = kid; var km = $('#km'); km.hidden = false; renderBoard();
    if (!still() && km.animate) km.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  function closeBoard() { var km = $('#km'); if (still() || !km.animate) { km.hidden = true; BK = null; renderAll(); return; } var a = km.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 220, easing: 'ease-in' }); a.onfinish = function () { km.hidden = true; BK = null; renderAll(); }; }
  // the board fits the screen, or scrolls properly: never a little give
  function fitBoard() {
    var l = $('#km-list'); if (!l || $('#km').hidden) return; l.style.paddingBottom = ''; l.classList.remove('tight');
    var over = l.scrollHeight - l.clientHeight; if (over <= 0 || over >= 60) return;
    l.classList.add('tight'); over = l.scrollHeight - l.clientHeight; if (over <= 0) return;
    l.style.paddingBottom = Math.max(6, (parseFloat(getComputedStyle(l).paddingBottom) || 0) - over) + 'px';
  }
  addEventListener('resize', function () { if (BK) fitBoard(); });
  function renderBoard() {
    var kd = kidOf(BK); if (!kd) return; var c = colOf(kd), k = today(), js = jobsFor(kd.id, k), gs = grabsOn(k).filter(function (j) { var by = grabber(j, k); return !by || by === kd.id; });
    var left = js.filter(function (j) { return !entry(j, kd.id, k); }).length, have = starsOf(kd.id), g = kd.goal && rewOf(kd.goal);
    $('#km-top').style.setProperty('--c', c);
    $('#km-top').innerHTML = '<div class="ch-kmbar"><button type="button" id="km-x">' + icon('back') + 'Grown-ups</button><span>' + STAR + have + '</span></div><div class="ch-kmme"><span class="av">' + avatar(kd, 92, 1.3) + '</span><div><b>Hi ' + esc(kd.name) + '</b><span>' + (js.length ? (left ? left + (left === 1 ? ' job to go' : ' jobs to go') : 'All done for today') : 'No jobs today') + '</span></div></div>' +
      (g && UI.on('rew') ? '<div class="ch-kmgoal">' + (RIC[g.ic] || RIC.gift) + '<div class="m">' + esc(g.t) + ' · ' + Math.min(have, g.cost) + ' of ' + g.cost + '<div class="bar"><i style="width:' + Math.min(100, have / g.cost * 100).toFixed(1) + '%"></i></div></div></div>' : '');
    var tile = function (j, grabbed) { var e = entry(j, kd.id, k), on = e && e.st !== 'wait', wait = e && e.st === 'wait'; return '<button class="ch-kt' + (on ? ' done' : '') + (wait ? ' wait' : '') + '" type="button" ' + (grabbed ? 'data-kg' : 'data-kj') + '="' + j.id + '" style="--c:' + c + '" aria-pressed="' + !!on + '"><span class="tk">' + (wait ? icon('clock') : icon('check')) + '</span><span class="ic">' + (ICONS[j.ic] || ICONS.home) + '</span><b>' + esc(j.t) + '</b><small>' + new Array(j.stars + 1).join(STAR) + '</small></button>'; };
    var h = '';
    var waitN = js.filter(function (j) { return isWait(j, kd.id, k); }).length, todayS = earnedStars(kd.id, k, k);
    if (js.length && !left) h += '<div class="ch-kmdone">' + FLAME + '<b>All done</b><span>' + (waitN ? (waitN === 1 ? 'One job is' : waitN + ' jobs are') + ' waiting for a grown-up to check. ' : streakOf(kd.id) > 1 ? streakOf(kd.id) + ' days in a row. ' : '') + (todayS ? 'You earned ' + todayS + (todayS === 1 ? ' star' : ' stars') + ' today.' : '') + '</span></div>';
    WHEN.forEach(function (w) { var l = js.filter(function (j) { return (j.when || 'am') === w[0]; }); if (!l.length) return; h += '<div class="ch-kmh">' + w[1] + '</div><div class="ch-kmgrid">' + l.map(function (j) { return tile(j); }).join('') + '</div>'; });
    if (gs.length) h += '<div class="ch-kmh">Extra stars</div><div class="ch-kmgrid">' + gs.map(function (j) { return tile(j, true); }).join('') + '</div>';
    if (!js.length && !gs.length) h += '<div class="ch-kmdone"><b>Nothing to do today</b><span>Enjoy your day.</span></div>';
    $('#km-list').innerHTML = h; fitBoard();
    $$('#km-list [data-kj]').forEach(function (b) { b.onclick = function () { tick(b.getAttribute('data-kj'), kd.id, k, b, true); }; });
    $$('#km-list [data-kg]').forEach(function (b) { b.onclick = function () { grab(b.getAttribute('data-kg'), k, b, true); }; });
    // back to the grown-up view takes a long press, so a child does not leave it by accident
    var x = $('#km-x'), t0 = 0, tm = null;
    x.addEventListener('pointerdown', function () { t0 = Date.now(); tm = setTimeout(function () { tm = null; t0 = 0; closeBoard(); }, 650); });
    var up = function () { if (tm) { clearTimeout(tm); tm = null; if (t0) UI.toast('Hold to go back to the grown-ups'); } t0 = 0; };
    x.addEventListener('pointerup', up); x.addEventListener('pointercancel', function () { if (tm) clearTimeout(tm); tm = null; t0 = 0; });
    x.onclick = function (ev) { if (!ev.isTrusted || ev.detail === 0) closeBoard(); };
  }

  /* ---------- a bonus star (Reward Charts' stars for being good, Joon's bonus) ---------- */
  var GS = null;
  function openStar(kid, forGrab) {
    GS = { kid: kid || (SEL && SEL !== 'all' ? SEL : S.kids[0] && S.kids[0].id), n: 1, why: '', grab: !!forGrab };
    if (!GS.kid) { openKid(null); return; }
    $('#sh-star h2').textContent = forGrab ? 'Who did it' : 'Give a star';
    $('#g-save').textContent = forGrab ? 'Tick' : 'Give';
    $('#g-whow').hidden = !forGrab && S.kids.length < 2;
    var labs = $$('#sh-star .ch-lab'); labs[0].textContent = forGrab ? 'Who' : 'To'; labs[1].hidden = forGrab; labs[2].hidden = forGrab;
    $('#g-why').hidden = forGrab; $('#g-own').hidden = forGrab; $('#g-n').hidden = forGrab;
    $('#g-own').value = '';
    paintStar(); UI.sheet('sh-star');
  }
  function paintStar() {
    $('#g-who').innerHTML = S.kids.map(function (k) { return '<button type="button" data-k="' + k.id + '"' + (GS.kid === k.id ? ' class="on"' : '') + ' aria-pressed="' + (GS.kid === k.id) + '">' + esc(k.name) + '</button>'; }).join('');
    $$('#g-who [data-k]').forEach(function (b) { b.onclick = function () { GS.kid = b.getAttribute('data-k'); paintStar(); }; });
    $('#g-why').innerHTML = WHY.map(function (w) { return '<button type="button" data-w="' + esc(w) + '"' + (GS.why === w ? ' class="on"' : '') + ' aria-pressed="' + (GS.why === w) + '">' + esc(w) + '</button>'; }).join('');
    $$('#g-why [data-w]').forEach(function (b) { b.onclick = function () { GS.why = GS.why === b.getAttribute('data-w') ? '' : b.getAttribute('data-w'); paintStar(); }; });
    $('#g-n').innerHTML = [1, 2, 3].map(function (n) { return '<button type="button" data-s="' + n + '"' + (GS.n === n ? ' class="on"' : '') + ' aria-pressed="' + (GS.n === n) + '">' + n + STAR + '</button>'; }).join('');
    $$('#g-n [data-s]').forEach(function (b) { b.onclick = function () { GS.n = +b.getAttribute('data-s'); paintStar(); }; });
  }
  $('#g-save').onclick = function () {
    var kd = kidOf(GS.kid); if (!kd) return;
    if (GS.grab && GRAB) { var g = GRAB; GRAB = null; UI.close('sh-star'); setTimeout(function () { tick(g.j, kd.id, g.k, null, false); }, 220); return; }
    var why = $('#g-own').value.trim() || GS.why; if (!why) { UI.need('#g-own', 'What is the star for?'); return; }
    var b = { id: uid(), kid: kd.id, at: Date.now(), s: GS.n, why: why.slice(0, 40) }; S.bonus.push(b); save(); UI.close('sh-star'); renderAll();
    var nb = badges(kd.id);
    UI.toast('+' + b.s + (b.s === 1 ? ' star' : ' stars') + ' for ' + kd.name + (nb ? ' · new badge: ' + nb : ''), { undo: function () { S.bonus = S.bonus.filter(function (x) { return x !== b; }); save(); renderAll(); } });
  };

  /* ---------- the week's chart (Chores & Allowance Bot's and Chorsee's grid) ---------- */
  var WS = null;
  function renderWeek() {
    if (!S.kids.length) { $('#w-kids').innerHTML = ''; $('#w-body').innerHTML = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Add a child on Today to see their week.</p>'; $('#w-sub').textContent = ''; return; }
    if (!SEL || SEL === 'all' || !kidOf(SEL)) SEL = S.kids[0].id;
    kidsRow('#w-kids', false);
    var td = today(), ws = WS || weekOf(td), kid = kidOf(SEL), c = colOf(kid), days = [];
    for (var i = 0; i < 7; i++) days.push(add(ws, i));
    var cur = ws === weekOf(td), label = cur ? 'This week' : ws === add(weekOf(td), -7) ? 'Last week' : nice(ws, { day: 'numeric', month: 'short' }) + ' to ' + nice(days[6], { day: 'numeric', month: 'short' });
    var mineJ = S.jobs.filter(function (j) { return j.who === 'all' || j.who === kid.id || (j.who === 'turns' && (j.turn && (j.turn.kids || []).indexOf(kid.id) >= 0)) || j.who === 'any'; });
    var got = 0, could = 0;
    var h = '<div class="ch-wnav"><button class="ui-iconbtn" type="button" id="w-prev" aria-label="Week before">' + icon('back') + '</button><b>' + label + '</b><button class="ui-iconbtn" type="button" id="w-next" aria-label="Week after"' + (cur ? ' disabled style="opacity:.3"' : '') + '>' + icon('forward') + '</button></div>';
    h += '<div class="ch-chart" id="w-chart" style="--c:' + c + '"><div class="ch-row hd"><span class="ch-cells">' + days.map(function (k) { return '<span class="h' + (k === td ? ' today' : '') + '">' + parse(k).toLocaleDateString('en-GB', { weekday: 'short' }) + '</span>'; }).join('') + '</span></div>';
    mineJ.forEach(function (j) {
      var any = false, cells = days.map(function (k) {
        var due = dueOn(j, k) && (j.who !== 'turns' || turnOf(j, k) === kid.id), on, wait;
        if (j.who === 'any') { var by = dueOn(j, k) ? grabber(j, k) : null; due = dueOn(j, k); on = by === kid.id && isDone(j, kid.id, k); wait = by === kid.id && isWait(j, kid.id, k); if (due && by && by !== kid.id) return '<span class="d away" title="Someone else did it">' + icon('people').replace('<svg', '<svg style="width:15px;height:15px"') + '</span>'; }
        else { on = isDone(j, kid.id, k); wait = isWait(j, kid.id, k); }
        if (!due) return isOff(k) && (j.days || []).indexOf(parse(k).getDay()) >= 0 ? '<span class="d away">' + icon('sun').replace('<svg', '<svg style="width:15px;height:15px"') + '</span>' : '<span class="d off"></span>';
        any = true; if (k <= td && j.who !== 'any') { could++; if (on) got++; }
        return '<button type="button" class="d' + (on ? ' on' : '') + (wait ? ' wait' : '') + (k === td ? ' today' : '') + '" data-w="' + j.id + '|' + k + '"' + (k > td ? ' disabled' : '') + ' aria-label="' + esc(j.t) + ', ' + parse(k).toLocaleDateString('en-GB', { weekday: 'long' }) + (on ? ', done' : wait ? ', waiting for a check' : '') + '">' + (wait ? icon('clock').replace('<svg', '<svg style="width:15px;height:15px"') : STAR) + '</button>';
      }).join('');
      if (any) h += '<div class="ch-row"><span class="n"><em>' + (ICONS[j.ic] || ICONS.home) + '</em><span>' + esc(j.t) + (j.who === 'any' ? ' · up for grabs' : j.who === 'turns' ? ' · taking turns' : '') + '</span></span><span class="ch-cells">' + cells + '</span></div>';
    });
    h += '</div>';
    if (!mineJ.length) h = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">No chores for ' + esc(kid.name) + ' yet.</p>';
    var wkStars = earnedStars(kid.id, days[0], days[6]), best = null, bestN = -1;
    days.forEach(function (k) { if (k > td) return; var o = dayOf(kid.id, k); if (o.done > bestN && o.due) { bestN = o.done; best = k; } });
    h += '<div class="ch-wsum"><div><b>' + (could ? Math.round(got / could * 100) + '%' : '0%') + '</b><small>of jobs done</small></div><div><b>' + wkStars + '</b><small>stars ' + (cur ? 'so far' : 'that week') + '</small></div><div><b>' + (best && bestN > 0 ? parse(best).toLocaleDateString('en-GB', { weekday: 'short' }) : '-') + '</b><small>best day</small></div></div>';
    $('#w-sub').textContent = could ? got + ' of ' + could + ' done' + (cur ? ' so far' : '') : 'Nothing due yet';
    $('#w-body').innerHTML = h + '<p style="padding:12px var(--side) 0;margin:0;color:var(--ink2);font:500 14px/19px var(--ui-font)">Tap a box to tick or untick a day. A dot means it isn’t on that day.</p>';
    $$('#w-body [data-w]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-w').split('|'), j = jobOf(p[0]); if (j && j.who === 'any') { var by = grabber(j, p[1]); if (by && by !== kid.id) return; } tick(p[0], kid.id, p[1], null, false); }; });
    var slide = function (dir) { var el = $('#w-chart'); if (el && el.animate && !still()) el.animate([{ opacity: 0, transform: 'translateX(' + (dir * 24) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
    $('#w-prev').onclick = function () { WS = add(ws, -7); renderWeek(); slide(-1); };
    $('#w-next').onclick = function () { if (cur) return; WS = add(ws, 7); if (WS >= weekOf(td)) WS = null; renderWeek(); slide(1); };
  }

  /* ---------- badges (S'moresUp's and Joon's) ---------- */
  var BADGES = [
    { id: 'first', t: 'First star', say: 'A first job done', c: '#ffb703', ic: 'star' },
    { id: 'ten', t: 'Helping hand', say: '10 jobs done', c: '#f27b13', ic: 'hand' },
    { id: 'fifty', t: 'Super helper', say: '50 jobs done', c: '#e64980', ic: 'sparkle' },
    { id: 'early', t: 'Early bird', say: 'Mornings done on 5 days', c: '#3b82f6', ic: 'bed' },
    { id: 'run3', t: 'On a roll', say: '3 days in a row', c: '#2fb36e', ic: 'recycle' },
    { id: 'run7', t: 'Week on fire', say: '7 days in a row', c: '#ff7a1a', ic: 'star' },
    { id: 'kind', t: 'Kind heart', say: '3 bonus stars', c: '#7c5cff', ic: 'heart' },
    { id: 'team', t: 'Team player', say: 'Did a job up for grabs', c: '#0ea5a4', ic: 'toy' },
    { id: 'saver', t: 'Goal getter', say: 'Swapped stars for a reward', c: '#d97706', ic: 'gift' }
  ];
  // goes back through a child's history: how many jobs, the best run, and the day each badge was first earned
  function history(kid) {
    var d = {}, ev = [], td = today();
    eachDone(function (k, jid, kd, e) { if (kd !== kid || e.st === 'wait') return; var j = jobOf(jid); ev.push({ k: k, grab: !!(j && j.who === 'any') }); });
    ev.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    if (ev[0]) d.first = ev[0].k; if (ev[9]) d.ten = ev[9].k; if (ev[49]) d.fifty = ev[49].k;
    var g = ev.filter(function (x) { return x.grab; })[0]; if (g) d.team = g.k;
    var m = 0, run = 0, best = 0, k = ev[0] ? ev[0].k : td, guard = 0;
    while (k <= td && guard++ < 1200) {
      var js = jobsFor(kid, k), am = js.filter(function (j) { return j.when === 'am'; });
      if (am.length && am.every(function (j) { return isDone(j, kid, k); }) && ++m === 5) d.early = k;
      if (!isOff(k) && js.length) {
        if (js.every(function (j) { return isDone(j, kid, k); })) { run++; best = Math.max(best, run); if (run === 3 && !d.run3) d.run3 = k; if (run === 7 && !d.run7) d.run7 = k; }
        else if (k < td) run = 0;
      }
      k = add(k, 1);
    }
    var kn = 0; S.bonus.filter(function (b) { return b.kid === kid; }).sort(function (a, b) { return a.at - b.at; }).some(function (b) { kn += b.s; if (kn >= 3) { d.kind = ymd(new Date(b.at)); return true; } return false; });
    var sp = S.spent.filter(function (x) { return x.kid === kid; }).sort(function (a, b) { return a.at - b.at; })[0]; if (sp) d.saver = ymd(new Date(sp.at));
    return { d: d, jobs: ev.length, best: best };
  }
  // remembers the day each badge was earned, and returns the name of one earned just now
  function badges(kid) {
    if (!UI.on('prog') || !kidOf(kid)) return '';
    var h = history(kid), w = S.won[kid] = S.won[kid] || {}, got = '', td = today();
    BADGES.forEach(function (b) { var k = h.d[b.id]; if (k && !w[b.id]) { w[b.id] = k === td ? Date.now() : parse(k).getTime() + 18 * 36e5; if (k === td) got = b.t; } });
    if (got || Object.keys(h.d).length) save(); return got;
  }

  /* ---------- progress (Joon's progress, Star Reward Charts' records) ---------- */
  function renderProg() {
    if (!S.kids.length) { $('#p-kids').innerHTML = ''; $('#p-sub').textContent = ''; $('#p-body').innerHTML = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Add a child on Today first.</p>'; return; }
    if (!SEL || SEL === 'all' || !kidOf(SEL)) SEL = S.kids[0].id;
    kidsRow('#p-kids', false);
    var kd = kidOf(SEL), c = colOf(kd), td = today(), w0 = weekOf(td), lw0 = add(w0, -7), lw6 = add(w0, -1);
    var thisW = earnedStars(kd.id, w0, td), lastW = earnedStars(kd.id, lw0, add(lw0, between(w0, td))), diff = thisW - lastW;
    var due = 0, dn = 0; for (var i = 0; i < 7; i++) { var k = add(w0, i); if (k > td) break; var o = dayOf(kd.id, k); due += o.due; dn += o.done; }
    var sk = streakOf(kd.id), facts = history(kd.id);
    badges(kd.id);
    $('#p-sub').textContent = facts.jobs + (facts.jobs === 1 ? ' job done' : ' jobs done') + ' · ' + earnedStars(kd.id) + ' stars earned in all';
    var h = '<div class="ch-sec" style="margin-top:14px"><div class="ch-figs">' +
      '<div><b>' + STAR + thisW + '</b><small>stars this week</small>' + (lastW || thisW ? '<em' + (diff < 0 ? ' class="down"' : '') + '>' + (diff >= 0 ? '+' + diff : '−' + Math.abs(diff)) + ' on this time last week</em>' : '') + '</div>' +
      '<div><b>' + (due ? Math.round(dn / due * 100) : 0) + '%</b><small>of jobs done this week</small></div>' +
      '<div><b>' + FLAME.replace('<svg', '<svg style="width:24px;height:24px"') + sk + '</b><small>' + (sk === 1 ? 'day in a row' : 'days in a row') + '</small>' + (facts.best > sk ? '<em class="down">Best ' + facts.best + '</em>' : '') + '</div>' +
      '<div><b>' + STAR + starsOf(kd.id) + '</b><small>stars to spend</small></div></div></div>';
    // stars each day for two weeks, jobs and bonus stars
    var items = []; for (var j = 13; j >= 0; j--) { var d = add(td, -j), jobsS = 0; eachDone(function (k2, jid, k3, e) { if (k2 === d && k3 === kd.id && e.st !== 'wait') jobsS += e.s || 0; }); var bon = S.bonus.filter(function (b) { return b.kid === kd.id && ymd(new Date(b.at)) === d; }).reduce(function (a, b) { return a + b.s; }, 0); items.push({ label: parse(d).toLocaleDateString('en-GB', { weekday: 'narrow' }), v: jobsS + bon, parts: [{ v: jobsS, c: c }, { v: bon, c: '#ffb703' }] }); }
    h += '<div class="ch-sec"><div class="ch-sh"><h2>Stars each day</h2><span>Two weeks</span></div><div class="ch-box"><div id="p-bars"></div><div style="display:flex;gap:14px;margin-top:8px;font:500 13px/17px var(--ui-font);color:var(--ink2)"><span style="display:inline-flex;align-items:center;gap:6px"><i style="width:10px;height:10px;border-radius:3px;background:' + c + '"></i>Jobs</span><span style="display:inline-flex;align-items:center;gap:6px"><i style="width:10px;height:10px;border-radius:3px;background:#ffb703"></i>Bonus stars</span></div></div></div>';
    // the star statement
    var earnW = earnedStars(kd.id, w0, td), spentW = spentStars(kd.id, w0, td), bonW = S.bonus.filter(function (b) { return b.kid === kd.id && ymd(new Date(b.at)) >= w0; }).reduce(function (a, b) { return a + b.s; }, 0);
    h += '<div class="ch-sec"><div class="ch-sh"><h2>This week’s stars</h2></div><div class="ch-most"><div class="ui-list" style="margin:0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Earned for jobs</span></span><span class="ui-row-value">+' + (earnW - bonW) + '</span></div><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Bonus stars</span></span><span class="ui-row-value">+' + bonW + '</span></div>' + (UI.on('rew') ? '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Swapped for rewards</span></span><span class="ui-row-value">' + (spentW ? '−' + spentW : '0') + '</span></div>' : '') + '</div></div></div>';
    // badges
    var w = S.won[kd.id] || {};
    h += '<div class="ch-sec"><div class="ch-sh"><h2>Badges</h2><span>' + BADGES.filter(function (b) { return w[b.id]; }).length + ' of ' + BADGES.length + '</span></div><div class="ch-badges">' + BADGES.map(function (b) { var on = !!w[b.id]; return '<div class="ch-badge' + (on ? '' : ' off') + '">' + medal(b.c, b.ic, on) + '<b>' + esc(b.t) + '</b><small>' + (on ? new Date(w[b.id]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : esc(b.say)) + '</small></div>'; }).join('') + '</div></div>';
    // which jobs get done, and which get missed, this month
    var m0 = add(td, -29), tally = {};
    for (var q = 0; q < 30; q++) { var dd = add(m0, q); jobsFor(kd.id, dd).forEach(function (jb) { var t = tally[jb.id] = tally[jb.id] || { j: jb, due: 0, done: 0 }; t.due++; if (isDone(jb, kd.id, dd)) t.done++; }); }
    var rows = Object.keys(tally).map(function (id) { return tally[id]; }).filter(function (t) { return t.due >= 2; }).sort(function (a, b) { return b.done / b.due - a.done / a.due; });
    if (rows.length) h += '<div class="ch-sec"><div class="ch-sh"><h2>Jobs this month</h2><span>Done of due</span></div><div class="ch-most"><div class="ui-list" style="margin:0">' + rows.map(function (t) { var p = Math.round(t.done / t.due * 100); return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(t.j.t) + '</span><span class="ui-row-sub">' + t.done + ' of ' + t.due + (p < 60 ? ' · often missed' : p === 100 ? ' · every time' : '') + '</span></span><span class="ui-row-value">' + p + '%</span></div>'; }).join('') + '</div></div></div>';
    $('#p-body').innerHTML = h;
    UI.bars($('#p-bars'), { items: items, height: 130, fmt: function (v) { return v + (v === 1 ? ' star' : ' stars'); } });
  }

  /* ---------- rewards (Neat Kid's and Star Reward Charts' treats, Rooster Money's goals) ---------- */
  function renderRew() {
    $('#r-add').innerHTML = icon('add');
    $$('[data-rewlab]').forEach(function (el) { el.textContent = UI.on('rew') ? 'Rewards' : 'Money'; });
    $('#r-add').setAttribute('aria-label', UI.on('rew') ? 'Add a reward' : 'Add money');
    if (!S.kids.length) { $('#r-kids').innerHTML = ''; $('#r-sub').textContent = ''; $('#r-body').innerHTML = '<p style="padding:16px var(--side);color:var(--ink2);font:500 15px/20px var(--ui-font)">Add a child on Today first.</p>'; return; }
    if (!SEL || SEL === 'all' || !kidOf(SEL)) SEL = S.kids[0].id;
    kidsRow('#r-kids', false);
    var kd = kidOf(SEL), have = starsOf(kd.id), c = colOf(kd), h = '';
    $('#r-sub').textContent = UI.on('rew') ? kd.name + ' has ' + have + (have === 1 ? ' star' : ' stars') + ' to spend' : kd.name + ' has ' + money(balanceOf(kd.id)) + ' to spend';
    var rs = S.rews.filter(function (r) { return r.who === 'all' || r.who === kd.id; }).sort(function (a, b) { return a.cost - b.cost; });
    var g = kd.goal && rewOf(kd.goal);
    if (g && rs.indexOf(g) < 0) g = null;
    if (g) h += '<div class="ch-goalw"><button class="ch-goal" type="button" id="r-goal" style="--c:' + c + '"><span class="ui-ring" id="r-ring"><div>' + (RIC[g.ic] || RIC.gift) + '</div></span><span class="m"><small>SAVING UP FOR</small><b>' + esc(g.t) + '</b><span>' + (have >= g.cost ? 'Ready to swap' : Math.max(0, g.cost - have) + ' more ' + (g.cost - have === 1 ? 'star' : 'stars') + ' · ' + Math.min(have, g.cost) + ' of ' + g.cost) + '</span></span></button></div>';
    h += '<div id="r-starsw"><div class="ch-sec"><div class="ch-sh"><h2>Swap stars for</h2><button class="lnk" type="button" id="r-new">Add one</button></div>' + (rs.length ? '<div class="ch-rgrid">' + rs.map(function (r) {
      var ok = have >= r.cost, pin = kd.goal === r.id;
      return '<div class="ch-rt"><button class="edit" type="button" data-re="' + r.id + '" aria-label="Change ' + esc(r.t) + '"></button><button class="pin' + (pin ? ' on' : '') + '" type="button" data-pin="' + r.id + '" aria-label="' + (pin ? 'Saving up for this' : 'Save up for this') + '" aria-pressed="' + pin + '">' + STAR + '</button><span class="ic">' + (RIC[r.ic] || RIC.gift) + '</span><b>' + esc(r.t) + '</b><small>' + STAR + r.cost + (ok ? '' : ' · ' + (r.cost - have) + ' to go') + '</small><span class="bar"><i style="width:' + Math.min(100, have / r.cost * 100).toFixed(1) + '%"></i></span><button class="go" type="button" data-buy="' + r.id + '"' + (ok ? '' : ' disabled') + '>Swap</button></div>';
    }).join('') + '</div>' : '<div class="ch-all" style="background:var(--surface);box-shadow:var(--lift)"><b>Something to save for</b><p>Choosing the film, a trip out, a treat. Pick from ideas or make your own.</p><button class="ui-btn block" type="button" id="r-first" style="margin-top:12px">' + icon('add') + ' Add a reward</button></div>') + '</div>';
    var sp = S.spent.filter(function (s) { return s.kid === kd.id; }).sort(function (a, b) { return b.at - a.at; }).slice(0, 6);
    if (sp.length) h += '<div class="ch-sec"><div class="ch-sh"><h2>Swapped</h2><span>' + spentStars(kd.id) + ' stars in all</span></div><div class="ch-most"><div class="ui-list" style="margin:0">' + sp.map(function (s) { var r = rewOf(s.rid); return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(s.t) + '</span><span class="ui-row-sub">' + new Date(s.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</span></span><span class="ui-row-value">' + s.stars + ' stars</span></div>'; }).join('') + '</div></div></div>';
    h += '</div>';
    if (S.money) h += moneyBlock(kd);
    $('#r-body').innerHTML = h;
    if ($('#r-ring')) UI.ring($('#r-ring'), Math.min(1, have / g.cost), 76, 9, '#ffb703');
    $$('#r-body [data-buy]').forEach(function (b) {
      b.onclick = function () {
        var r = rewOf(b.getAttribute('data-buy')); if (!r || starsOf(kd.id) < r.cost) return;
        var s = { id: uid(), kid: kd.id, rid: r.id, t: r.t, stars: r.cost, at: Date.now() }, wasGoal = kd.goal; S.spent.push(s); if (kd.goal === r.id) kd.goal = null; save(); renderAll(); badges(kd.id);
        celebrate(b);
        UI.toast(kd.name + ' swapped ' + r.cost + ' stars for ' + r.t.toLowerCase(), { undo: function () { S.spent = S.spent.filter(function (x) { return x !== s; }); kd.goal = wasGoal; save(); renderAll(); } });
      };
    });
    $$('#r-body [data-pin]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-pin'); kd.goal = kd.goal === id ? null : id; save(); renderRew(); UI.toast(kd.goal ? kd.name + ' is saving up for ' + rewOf(id).t.toLowerCase() : 'No goal for now'); }; });
    $$('#r-body [data-re]').forEach(function (b) { b.onclick = function () { openRew(rewOf(b.getAttribute('data-re'))); }; });
    if ($('#r-goal')) $('#r-goal').onclick = function () { var el = $('[data-buy="' + g.id + '"]'); if (el) { try { el.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); } catch (e) { /* fine */ } var t = el.closest('.ch-rt'); if (t && t.animate && !still()) t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 420, delay: 250 }); } };
    if ($('#r-new')) $('#r-new').onclick = function () { openRew(null); };
    if ($('#r-first')) $('#r-first').onclick = function () { openRew(null); };
    wireMoney(kd);
  }
  function celebrate(el) { burst(el); try { if (navigator.vibrate) navigator.vibrate([20, 40, 20]); } catch (e) { /* fine */ } }

  /* ---------- pocket money (Rooster Money's balance and goals, GoHenry's allowance) ---------- */
  function moneyBlock(kd) {
    var bal = balanceOf(kd.id), a = S.allow[kd.id], np = nextPay(kd.id), w0 = weekOf(today()), jobsW = choreMoney(kd.id, w0, today());
    var jars = S.jars.filter(function (j) { return j.kid === kd.id && !j.done; }), inJars = jars.reduce(function (s, j) { return s + inJar(j); }, 0);
    var h = '<div id="r-moneyw"><div class="ch-sec"><div class="ch-sh"><h2>Pocket money</h2><button class="lnk" type="button" id="r-all">See all</button></div><div class="ch-bal"><div class="top"><div><b>' + money(bal) + '</b><small>' + esc(kd.name) + '’s to spend' + (inJars ? ' · ' + money(inJars) + ' in jars' : '') + '</small></div></div>';
    h += '<div class="next">' + (jobsW ? money(jobsW) + ' from jobs this week' : 'Nothing from jobs yet this week') + (a && a.amt && np ? ' · ' + money(np === today() ? payFor(kd.id, np) : a.amt) + ' pocket money ' + (np === today() ? 'today' : 'on ' + DAYN[parse(np).getDay()]) : '') + '</div>';
    h += '<div class="btns"><button type="button" data-mk="add">' + icon('add') + 'Money in</button><button type="button" data-mk="spend">' + icon('cart') + 'Spent</button><button type="button" data-mk="cash">' + RIC.coin + 'Paid out</button></div>' + (a && a.amt ? '' : '<button class="ui-btn plain block" type="button" id="r-setallow" style="margin-top:8px">Pocket money each week</button>') + '</div></div>';
    h += '<div class="ch-sec"><div class="ch-sh"><h2>Saving for</h2><button class="lnk" type="button" id="r-jar">Add a jar</button></div>' + (jars.length ? '<div class="ch-jars">' + jars.map(function (j) { var s = inJar(j), f = j.target ? s / j.target : 0; return '<div class="ch-jar"><button class="edit" type="button" data-jar="' + j.id + '" aria-label="Change ' + esc(j.t) + '"></button>' + jarSvg(f, colOf(kd)) + '<b>' + esc(j.t) + '</b><small>' + money(s) + ' of ' + money(j.target) + '</small><button class="add" type="button" data-jadd="' + j.id + '">' + (s >= j.target ? 'Bought it' : 'Put money in') + '</button></div>'; }).join('') + '</div>' : '<div class="ch-all" style="background:var(--surface);box-shadow:var(--lift)"><b>A jar to save in</b><p>A bike, a Lego set, a trip. Put money in bit by bit and watch it fill.</p></div>') + '</div>';
    var led = ledOf(kd.id).slice().sort(function (a, b) { return b.at - a.at; }).slice(0, 4);
    if (led.length) h += '<div class="ch-sec"><div class="ch-sh"><h2>Lately</h2></div><div class="ch-led"><div class="ui-list" style="margin:0">' + led.map(ledRow).join('') + '</div></div></div>';
    return h + '</div>';
  }
  function ledRow(l) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + esc(l.t || ({ allow: 'Pocket money', add: 'Money in', spend: 'Spent', cash: 'Paid out', jar: 'Into a jar' })[l.k]) + '</span><span class="ui-row-sub">' + new Date(l.at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</span></span><span class="ui-row-value' + (l.amt > 0 ? ' plus' : '') + '">' + (l.amt > 0 ? '+' : '') + money(l.amt) + '</span></div>'; }
  function wireMoney(kd) {
    $$('#r-body [data-mk]').forEach(function (b) { b.onclick = function () { openMoney(kd.id, b.getAttribute('data-mk')); }; });
    if ($('#r-setallow')) $('#r-setallow').onclick = function () { openAllow(kd.id); };
    if ($('#r-jar')) $('#r-jar').onclick = function () { openJar(null, kd.id); };
    if ($('#r-all')) $('#r-all').onclick = function () { renderLed(kd.id); UI.push('led'); };
    $$('#r-body [data-jar]').forEach(function (b) { b.onclick = function () { openJar(S.jars.filter(function (j) { return j.id === b.getAttribute('data-jar'); })[0], kd.id); }; });
    $$('#r-body [data-jadd]').forEach(function (b) {
      b.onclick = function () {
        var j = S.jars.filter(function (x) { return x.id === b.getAttribute('data-jadd'); })[0]; if (!j) return; var s = inJar(j);
        if (s >= j.target) { var e = { id: uid(), kid: kd.id, at: Date.now(), amt: 0, k: 'spend', t: 'Bought ' + j.t, jar: j.id }; j.done = Date.now(); S.led.push(e); save(); renderRew(); celebrate(b); UI.toast(kd.name + ' saved up for ' + j.t.toLowerCase(), { undo: function () { delete j.done; S.led = S.led.filter(function (x) { return x !== e; }); save(); renderRew(); } }); return; }
        openJar(j, kd.id, true);
      };
    });
  }
  // everything paid in and out for one child (Chorsee's balance history)
  function renderLed(kid) {
    var kd = kidOf(kid); if (!kd) return; $('#l-t').textContent = $('#l-h').textContent = kd.name + '’s money'; $('#l-big').textContent = money(balanceOf(kid)) + ' to spend';
    var rows = ledOf(kid).slice(), byWeek = {};
    eachDone(function (k, jid, k2, e) { if (k2 === kid && e.st !== 'wait' && e.m) { var w = weekOf(k); byWeek[w] = (byWeek[w] || 0) + e.m; } });
    Object.keys(byWeek).forEach(function (w) { rows.push({ at: Math.min(Date.now(), parse(w).getTime() + 6 * DAY + 20 * 36e5), amt: Math.round(byWeek[w] * 100) / 100, k: 'jobs', t: 'Jobs, week of ' + nice(w, { day: 'numeric', month: 'short' }) }); });
    rows.sort(function (a, b) { return b.at - a.at; });
    var inn = rows.filter(function (r) { return r.amt > 0; }).reduce(function (a, r) { return a + r.amt; }, 0), out = rows.filter(function (r) { return r.amt < 0 && r.k !== 'jar'; }).reduce(function (a, r) { return a + r.amt; }, 0);
    $('#l-body').innerHTML = '<div class="ch-wsum" style="margin-top:6px"><div><b>' + money(inn) + '</b><small>came in</small></div><div><b>' + money(-out) + '</b><small>spent or paid</small></div><div><b>' + money(S.jars.filter(function (j) { return j.kid === kid && !j.done; }).reduce(function (a, j) { return a + inJar(j); }, 0)) + '</b><small>in jars</small></div></div>' +
      '<div class="ch-sec"><div class="ch-led"><div class="ui-list" style="margin:0">' + (rows.length ? rows.map(function (r) { return r.id ? '<div class="ui-swipe" data-l="' + r.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row">' + ledRow(r) + '</div></div>' : ledRow(r); }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Nothing yet</span></span></div>') + '</div></div></div><p class="ui-footnote" style="padding:12px var(--side) 0">Money from jobs is added up by week. Swipe a payment to delete it.</p>';
    $$('#l-body [data-l]').forEach(function (w) { UI.swipeRow(w, function () { var i = S.led.findIndex(function (l) { return l.id === w.getAttribute('data-l'); }); if (i < 0) return; var x = S.led.splice(i, 1)[0]; save(); renderLed(kid); UI.toast('Deleted', { undo: function () { S.led.splice(i, 0, x); save(); renderLed(kid); } }); }); });
  }

  /* ---------- money in, spent or paid out ---------- */
  var MS = null;
  var MSAY = { add: 'Birthday money, a gift, money for an extra job.', spend: 'Something they bought with their money.', cash: 'Money you handed over, so it comes off what they have here.' };
  function openMoney(kid, k) { MS = { kid: kid, k: k || 'add' }; $('#m-amt').value = ''; $('#m-note').value = ''; paintMoney(); UI.sheet('sh-money'); }
  function paintMoney() {
    var kd = kidOf(MS.kid); $('#m-t').textContent = kd ? kd.name + '’s money' : 'Money';
    $$('#m-kind [data-k]').forEach(function (b) { var on = b.getAttribute('data-k') === MS.k; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { MS.k = b.getAttribute('data-k'); paintMoney(); }; });
    $('#m-say').textContent = MSAY[MS.k];
    $('#m-note').placeholder = MS.k === 'add' ? 'Birthday money from Gran' : MS.k === 'spend' ? 'Football stickers' : 'Cash for the school trip';
    $('#m-chips').innerHTML = [1, 2, 5, 10, 20].map(function (v) { return '<button type="button" data-v="' + v + '">' + money(v) + '</button>'; }).join('');
    $$('#m-chips [data-v]').forEach(function (b) { b.onclick = function () { $('#m-amt').value = (+b.getAttribute('data-v')).toFixed(2); }; });
  }
  var readAmt = function (s) { var v = parseFloat(String(s || '').replace(/[£,\\s]/g, '')); return isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : 0; };
  $('#m-save').onclick = function () {
    var v = readAmt($('#m-amt').value); if (!v) { UI.need('#m-amt', 'How much?'); return; }
    var kd = kidOf(MS.kid); if (!kd) return;
    if (MS.k !== 'add' && v > balanceOf(kd.id) + 0.001) { UI.need('#m-amt', kd.name + ' has ' + money(balanceOf(kd.id)) + ' to spend'); return; }
    var e = { id: uid(), kid: kd.id, at: Date.now(), amt: MS.k === 'add' ? v : -v, k: MS.k, t: $('#m-note').value.trim().slice(0, 40) || ({ add: 'Money in', spend: 'Spent', cash: 'Paid out' })[MS.k] };
    S.led.push(e); save(); UI.close('sh-money'); renderAll(); if (UI.top() === 'led') renderLed(kd.id);
    UI.toast((MS.k === 'add' ? '+' : '−') + money(v) + ' for ' + kd.name, { undo: function () { S.led = S.led.filter(function (x) { return x !== e; }); save(); renderAll(); } });
  };

  /* ---------- pocket money each week ---------- */
  var AS = null;
  function openAllow(kid) { var a = S.allow[kid] || {}; AS = { kid: kid, day: a.day == null ? 6 : a.day, prop: !!a.prop }; $('#a-amt').value = a.amt ? a.amt.toFixed(2) : ''; $('#a-t').textContent = (kidOf(kid) || { name: '' }).name + '’s pocket money'; paintAllow(); UI.sheet('sh-allow'); }
  function paintAllow() {
    $('#a-chips').innerHTML = [1, 2, 3, 5, 10].map(function (v) { return '<button type="button" data-v="' + v + '">' + money(v) + '</button>'; }).join('');
    $$('#a-chips [data-v]').forEach(function (b) { b.onclick = function () { $('#a-amt').value = (+b.getAttribute('data-v')).toFixed(2); }; });
    var W = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], WD = [1, 2, 3, 4, 5, 6, 0];
    $('#a-day').innerHTML = WD.map(function (d, i) { return '<button type="button" data-d="' + d + '"' + (AS.day === d ? ' class="on"' : '') + ' aria-pressed="' + (AS.day === d) + '" aria-label="' + DAYN[d] + 's">' + W[i] + '</button>'; }).join('');
    $$('#a-day [data-d]').forEach(function (b) { b.onclick = function () { AS.day = +b.getAttribute('data-d'); paintAllow(); }; });
    UI.sw($('#a-prop'), AS.prop);
  }
  $('#a-prop').onclick = function () { AS.prop = !AS.prop; paintAllow(); };
  $('#a-save').onclick = function () {
    var v = readAmt($('#a-amt').value), was = S.allow[AS.kid];
    if (!v) { delete S.allow[AS.kid]; save(); UI.close('sh-allow'); renderAll(); renderSet(); UI.toast('No pocket money each week'); return; }
    S.allow[AS.kid] = { amt: v, day: AS.day, prop: AS.prop, from: was && was.from ? was.from : today() };
    save(); UI.close('sh-allow'); renderAll(); renderSet();
    UI.toast(money(v) + ' every ' + DAYN[AS.day], { undo: function () { if (was) S.allow[AS.kid] = was; else delete S.allow[AS.kid]; save(); renderAll(); renderSet(); } });
  };

  /* ---------- a saving jar ---------- */
  var BJ = null;
  function openJar(j, kid, moveOnly) {
    BJ = { j: j, kid: kid }; $('#b-t').textContent = j ? j.t : 'Saving for'; $('#b-name').value = j ? j.t : ''; $('#b-amt').value = j ? j.target.toFixed(2) : ''; $('#b-del').hidden = !j; $('#b-movew').hidden = !j;
    if (j) { var bal = balanceOf(kid), s = inJar(j); $('#b-move').innerHTML = [1, 2, 5, 10].filter(function (v) { return v <= bal + .001; }).map(function (v) { return '<button type="button" data-in="' + v + '">' + icon('add') + money(v) + '</button>'; }).join('') + (bal > 0 ? '<button type="button" data-in="' + bal + '">All of it</button>' : '') + (s > 0 ? '<button type="button" data-out="' + s + '">' + icon('minus') + 'Take it out</button>' : '') + (!bal && !s ? '<span class="ui-muted" style="font:500 14px/19px var(--ui-font)">No money to put in yet.</span>' : ''); }
    $$('#b-move [data-in], #b-move [data-out]').forEach(function (b) {
      b.onclick = function () {
        var inn = b.hasAttribute('data-in'), v = +(b.getAttribute(inn ? 'data-in' : 'data-out')), kd = kidOf(kid);
        var e = { id: uid(), kid: kid, at: Date.now(), amt: inn ? -v : v, k: 'jar', jar: j.id, t: (inn ? 'Saved in ' : 'Taken from ') + j.t };
        S.led.push(e); save(); UI.close('sh-jar'); renderAll();
        UI.toast(money(v) + (inn ? ' saved in ' : ' taken from ') + j.t, { undo: function () { S.led = S.led.filter(function (x) { return x !== e; }); save(); renderAll(); } });
      };
    });
    UI.sheet('sh-jar');
    if (moveOnly) setTimeout(function () { var m = $('#b-movew'); if (m) try { m.scrollIntoView({ block: 'center' }); } catch (e) { /* fine */ } }, 300);
  }
  $('#b-save').onclick = function () {
    var n = $('#b-name').value.trim(), v = readAmt($('#b-amt').value);
    if (!n) { UI.need('#b-name', 'What are they saving for?'); return; } if (!v) { UI.need('#b-amt', 'How much does it cost?'); return; }
    if (BJ.j) { BJ.j.t = n.slice(0, 24); BJ.j.target = v; } else S.jars.push({ id: uid(), kid: BJ.kid, t: n.slice(0, 24), target: v, ic: 'gift' });
    save(); UI.close('sh-jar'); renderAll(); UI.toast(BJ.j ? 'Saved' : 'A jar for ' + n.toLowerCase());
  };
  $('#b-del').onclick = function () {
    var j = BJ.j; if (!j) return; var i = S.jars.indexOf(j), s = inJar(j), e = null;
    if (s > 0) { e = { id: uid(), kid: j.kid, at: Date.now(), amt: s, k: 'jar', jar: j.id, t: 'Taken from ' + j.t }; S.led.push(e); }
    S.jars.splice(i, 1); save(); UI.close('sh-jar'); renderAll();
    UI.toast(j.t + ' deleted' + (s > 0 ? ', ' + money(s) + ' back to spend' : ''), { undo: function () { S.jars.splice(i, 0, j); if (e) S.led = S.led.filter(function (x) { return x !== e; }); save(); renderAll(); } });
  };

  /* ---------- a child ---------- */
  var KE = null, KF = null;
  function openKid(k) {
    KE = k; KF = { face: k ? k.face : FACES[S.kids.length % FACES.length].id, photo: k ? k.photo || null : null, col: k ? (k.col || 0) : S.kids.length % KCOLS.length };
    $('#k-t').textContent = k ? k.name : 'Add a child'; $('#k-save').textContent = k ? 'Save' : 'Add'; $('#k-name').value = k ? k.name : ''; $('#k-del').hidden = !k;
    $('#k-photo').hidden = !(host && typeof host.photo === 'function');
    paintKid(); UI.sheet('sh-kid');
  }
  function paintKid() {
    $('#k-faces').innerHTML = FACES.map(function (f) { var on = !KF.photo && KF.face === f.id; return '<button type="button" data-f="' + f.id + '" aria-label="' + f.id + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + ' style="background:' + KCOLS[KF.col] + '22">' + face(f.id, 84) + '</button>'; }).join('');
    $$('#k-faces [data-f]').forEach(function (b) { b.onclick = function () { KF.face = b.getAttribute('data-f'); KF.photo = null; paintKid(); }; });
    $('#k-photo').textContent = KF.photo ? 'Photo chosen · tap to change' : 'Use a photo instead';
    $('#k-cols').innerHTML = KCOLS.map(function (c, i) { var on = KF.col === i; return '<button type="button" data-c="' + i + '" aria-label="Colour ' + (i + 1) + '" aria-pressed="' + on + '" style="width:36px;height:36px;padding:0;border-radius:50%;background:' + c + ';' + (on ? 'box-shadow:0 0 0 2px var(--surface),0 0 0 4px ' + c : '') + '"></button>'; }).join('');
    $$('#k-cols [data-c]').forEach(function (b) { b.onclick = function () { KF.col = +b.getAttribute('data-c'); paintKid(); }; });
  }
  $('#k-photo').onclick = async function () { try { var p = await host.photo(); if (p && p.thumb) { KF.photo = p.thumb; paintKid(); } } catch (e) { /* fine */ } };
  $('#k-cancel').onclick = function () { UI.close('sh-kid'); };
  $('#k-save').onclick = function () {
    var n = $('#k-name').value.trim(); if (!n) { UI.need('#k-name', 'Type their name'); return; }
    if (KE) { KE.name = n.slice(0, 20); KE.face = KF.face; KE.photo = KF.photo; KE.col = KF.col; }
    else { var k = { id: uid(), name: n.slice(0, 20), face: KF.face, photo: KF.photo, col: KF.col }; S.kids.push(k); SEL = k.id; }
    save(); UI.close('sh-kid'); renderAll(); renderSet(); UI.toast(KE ? 'Saved' : n + ' added');
  };
  $('#k-del').onclick = function () {
    var k = KE, i = S.kids.indexOf(k); if (i < 0) return;
    S.kids.splice(i, 1); if (SEL === k.id) SEL = S.kids[0] ? S.kids[0].id : null; TURNC = {}; save(); UI.close('sh-kid'); renderAll(); renderSet();
    UI.toast(k.name + ' removed', { undo: function () { S.kids.splice(i, 0, k); TURNC = {}; save(); renderAll(); renderSet(); } });
  };

  /* ---------- a chore ---------- */
  var JE = null, JF = null;
  function openJob(j, preset) {
    JE = j;
    JF = j ? { ic: j.ic, who: j.who, turn: JSON.parse(JSON.stringify(j.turn || { kids: S.kids.map(function (k) { return k.id; }), every: 'day' })), days: (j.days || [0, 1, 2, 3, 4, 5, 6]).slice(), when: j.when || 'am', stars: j.stars || 1, m: j.m || 0, photo: !!j.photo }
      : { ic: 'home', who: SEL && SEL !== 'all' ? SEL : 'all', turn: { kids: S.kids.map(function (k) { return k.id; }), every: 'day' }, days: [0, 1, 2, 3, 4, 5, 6], when: 'am', stars: 1, m: S.money ? .2 : 0, photo: false };
    $('#j-t').textContent = j ? 'Change chore' : 'Add a chore'; $('#j-save').textContent = j ? 'Save' : 'Add'; $('#j-name').value = j ? j.t : ''; $('#j-del').hidden = !j; $('#j-ideasw').hidden = !!j;
    if (preset) { $('#j-name').value = preset[0]; JF.ic = preset[1]; JF.when = preset[2]; JF.stars = preset[3] || 1; }
    $('#j-ideas').innerHTML = IDEAS.filter(function (x) { return !S.jobs.some(function (y) { return y.t === x[0]; }); }).slice(0, 6).map(function (x) { return '<button type="button" data-i="' + esc(x[0]) + '">' + (ICONS[x[1]] || '') + esc(x[0]) + '</button>'; }).join('');
    $$('#j-ideas [data-i]').forEach(function (b) { b.onclick = function () { var x = IDEAS.filter(function (y) { return y[0] === b.getAttribute('data-i'); })[0]; $('#j-name').value = x[0]; JF.ic = x[1]; JF.when = x[2]; JF.stars = x[3] || 1; paintJob(); }; });
    paintJob(); UI.sheet('sh-job');
  }
  var WHO = [['all', 'Everyone', 'Each child does it', 'people'], ['any', 'Up for grabs', 'First one to do it', 'star'], ['turns', 'Take turns', 'One at a time', 'repeat']];
  function paintJob() {
    $('#j-icons').innerHTML = Object.keys(ICONS).map(function (k) { var on = JF.ic === k; return '<button type="button" data-ic="' + k + '" aria-label="' + k + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + ICONS[k] + '</button>'; }).join('');
    $$('#j-icons [data-ic]').forEach(function (b) { b.onclick = function () { JF.ic = b.getAttribute('data-ic'); paintJob(); }; });
    var opts = (S.kids.length > 1 ? WHO.slice(0, S.kids.length > 1 ? 3 : 1) : []).concat(S.kids.map(function (k) { return [k.id, k.name, 'Just ' + k.name, null, k]; }));
    $('#j-who').innerHTML = opts.map(function (o) { var on = JF.who === o[0]; return '<button type="button" data-w="' + o[0] + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + (o[4] ? '<span style="width:24px;height:24px;flex:none;display:block">' + avatar(o[4], 100) + '</span>' : (o[0] === 'any' ? STAR.replace('<svg', '<svg style="color:var(--star)"') : icon(o[3]))) + '<span>' + esc(o[1]) + '<small>' + esc(o[2]) + '</small></span></button>'; }).join('');
    $$('#j-who [data-w]').forEach(function (b) { b.onclick = function () { JF.who = b.getAttribute('data-w'); paintJob(); }; });
    // taking turns: who is in the turns, in order, and how often it moves on (Chorsee's rotate)
    if (JF.who === 'turns') {
      var tk = JF.turn.kids.filter(function (id) { return kidOf(id); });
      $('#j-turnw').innerHTML = '<div class="ch-turns"><p>Turns go in this order. Tap to leave someone out.</p><div class="ch-pick" id="j-tk">' + S.kids.map(function (k) { var i = tk.indexOf(k.id); return '<button type="button" data-t="' + k.id + '"' + (i >= 0 ? ' class="on"' : '') + ' aria-pressed="' + (i >= 0) + '">' + (i >= 0 ? (i + 1) + '. ' : '') + esc(k.name) + '</button>'; }).join('') + '</div><div class="ui-seg" id="j-every" style="margin-top:10px"><button type="button" data-e="day">Each time</button><button type="button" data-e="week">Each week</button></div></div>';
      $$('#j-tk [data-t]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-t'), i = JF.turn.kids.indexOf(id); if (i >= 0) { if (JF.turn.kids.filter(function (x) { return kidOf(x); }).length > 2) JF.turn.kids.splice(i, 1); else UI.toast('Turns need two children'); } else JF.turn.kids.push(id); paintJob(); }; });
      $$('#j-every [data-e]').forEach(function (b) { var on = b.getAttribute('data-e') === (JF.turn.every || 'day'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { JF.turn.every = b.getAttribute('data-e'); paintJob(); }; });
    } else $('#j-turnw').innerHTML = '';
    var W = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], WD = [1, 2, 3, 4, 5, 6, 0];
    $('#j-days').innerHTML = WD.map(function (d, i) { var on = JF.days.indexOf(d) >= 0; return '<button type="button" data-d="' + d + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '" aria-label="' + DAYN[d] + 's">' + W[i] + '</button>'; }).join('');
    $$('#j-days [data-d]').forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), i = JF.days.indexOf(d); if (i >= 0) { if (JF.days.length > 1) JF.days.splice(i, 1); else UI.toast('At least one day'); } else JF.days.push(d); paintJob(); }; });
    $$('#j-when [data-v]').forEach(function (b) { var on = b.getAttribute('data-v') === JF.when; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { JF.when = b.getAttribute('data-v'); paintJob(); }; });
    $('#j-stars').innerHTML = [1, 2, 3, 5].map(function (n) { var on = JF.stars === n; return '<button type="button" data-s="' + n + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + n + STAR + '</button>'; }).join('');
    $$('#j-stars [data-s]').forEach(function (b) { b.onclick = function () { JF.stars = +b.getAttribute('data-s'); paintJob(); }; });
    $('#j-moneyw').hidden = !S.money;
    $('#j-money').innerHTML = [0, .1, .2, .5, 1, 2].map(function (v) { var on = Math.abs(JF.m - v) < .001; return '<button type="button" data-m="' + v + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + (v ? pence(v) : 'None') + '</button>'; }).join('');
    $$('#j-money [data-m]').forEach(function (b) { b.onclick = function () { JF.m = +b.getAttribute('data-m'); paintJob(); }; });
    UI.sw($('#j-photo'), JF.photo);
  }
  $('#j-photo').onclick = function () { JF.photo = !JF.photo; paintJob(); };
  $('#j-more').onclick = function () { openIdeas(); };
  $('#j-cancel').onclick = function () { UI.close('sh-job'); };
  $('#j-save').onclick = function () {
    var n = $('#j-name').value.trim(); if (!n) { UI.need('#j-name', 'What’s the chore?'); return; }
    if (JF.who === 'turns' && JF.turn.kids.filter(function (x) { return kidOf(x); }).length < 2) { UI.toast('Turns need two children'); return; }
    var o = JE || { id: uid(), made: today() };
    o.t = n.slice(0, 30); o.ic = JF.ic; o.who = JF.who; o.days = JF.days.slice(); o.when = JF.when; o.stars = JF.stars; o.m = JF.m; o.photo = JF.photo;
    if (JF.who === 'turns') o.turn = { kids: JF.turn.kids.filter(function (x) { return kidOf(x); }), every: JF.turn.every || 'day', from: (JE && JE.turn && JE.turn.from) || today() }; else delete o.turn;
    if (!JE) S.jobs.push(o); TURNC = {}; save(); UI.close('sh-job'); renderAll(); renderSet(); UI.toast(JE ? 'Saved' : n + ' added');
  };
  $('#j-del').onclick = function () { var j = JE, i = S.jobs.indexOf(j); if (i < 0) return; S.jobs.splice(i, 1); TURNC = {}; save(); UI.close('sh-job'); renderAll(); renderSet(); UI.toast(j.t + ' deleted', { undo: function () { S.jobs.splice(i, 0, j); TURNC = {}; save(); renderAll(); renderSet(); } }); };

  /* ---------- ideas by age (Neat Kid's and Joon's ready-made chores) ---------- */
  var AGE = 1;
  function openIdeas() { paintIdeas(); UI.sheet('sh-ideas'); }
  function paintIdeas() {
    $$('#i-age [data-a]').forEach(function (b) { var on = +b.getAttribute('data-a') === AGE; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { AGE = +b.getAttribute('data-a'); paintIdeas(); var l = $('#i-list'); if (l.animate && !still()) l.animate([{ opacity: 0, transform: 'translateX(12px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }); }; });
    $('#i-list').innerHTML = AGES[AGE].map(function (x, i) { var have = S.jobs.some(function (j) { return j.t === x[0]; }); return '<div class="ch-ideah"><span class="ic">' + (ICONS[x[1]] || ICONS.home) + '</span><span class="m"><b>' + esc(x[0]) + '</b><small>' + new Array(x[3] + 1).join(STAR) + ' · ' + ({ am: 'Morning', pm: 'After school', eve: 'Evening', any: 'Any time' })[x[2]] + '</small></span><button type="button" data-ii="' + i + '"' + (have ? ' disabled' : '') + '>' + (have ? 'Added' : 'Add') + '</button></div>'; }).join('');
    $$('#i-list [data-ii]').forEach(function (b) { b.onclick = function () { var x = AGES[AGE][+b.getAttribute('data-ii')]; UI.close('sh-ideas'); if ($('#sh-job').classList.contains('is-open')) { $('#j-name').value = x[0]; JF.ic = x[1]; JF.when = x[2]; JF.stars = x[3]; paintJob(); return; } setTimeout(function () { openJob(null, x); }, 260); }; });
  }

  /* ---------- a reward ---------- */
  var RE = null, RF = null;
  function openRew(r) {
    RE = r; RF = { cost: r ? r.cost : 10, ic: r ? r.ic || 'gift' : 'gift', who: r ? r.who || 'all' : 'all' };
    $('#w-t').textContent = r ? 'Change reward' : 'Add a reward'; $('#w-save').textContent = r ? 'Save' : 'Add'; $('#w-name').value = r ? r.t : ''; $('#w-del').hidden = !r; $('#w-ideas').hidden = !!r;
    $('#w-ideas').innerHTML = REW_IDEAS.filter(function (x) { return !S.rews.some(function (y) { return y.t === x[0]; }); }).slice(0, 8).map(function (x) { return '<button type="button" data-i="' + esc(x[0]) + '">' + (RIC[x[1]] || '') + esc(x[0]) + '</button>'; }).join('');
    $$('#w-ideas [data-i]').forEach(function (b) { b.onclick = function () { var x = REW_IDEAS.filter(function (y) { return y[0] === b.getAttribute('data-i'); })[0]; $('#w-name').value = x[0]; RF.ic = x[1]; RF.cost = x[2]; paintRew(); }; });
    paintRew(); UI.sheet('sh-rew');
  }
  function paintRew() {
    $('#w-icons').innerHTML = Object.keys(RIC).map(function (k) { var on = RF.ic === k; return '<button type="button" data-ic="' + k + '" aria-label="' + k + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + RIC[k] + '</button>'; }).join('');
    $$('#w-icons [data-ic]').forEach(function (b) { b.onclick = function () { RF.ic = b.getAttribute('data-ic'); paintRew(); }; });
    $('#w-cost').innerHTML = [5, 8, 10, 12, 15, 20, 25, 30, 40, 50].map(function (n) { var on = RF.cost === n; return '<button type="button" data-c="' + n + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + n + '</button>'; }).join('');
    $$('#w-cost [data-c]').forEach(function (b) { b.onclick = function () { RF.cost = +b.getAttribute('data-c'); paintRew(); }; });
    $('#w-who').innerHTML = [['all', 'Everyone']].concat(S.kids.map(function (k) { return [k.id, k.name]; })).map(function (o) { var on = RF.who === o[0]; return '<button type="button" data-w="' + o[0] + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + esc(o[1]) + '</button>'; }).join('');
    $$('#w-who [data-w]').forEach(function (b) { b.onclick = function () { RF.who = b.getAttribute('data-w'); paintRew(); }; });
  }
  $('#w-cancel').onclick = function () { UI.close('sh-rew'); };
  $('#w-save').onclick = function () { var n = $('#w-name').value.trim(); if (!n) { UI.need('#w-name', 'What’s the reward?'); return; } var o = RE || { id: uid() }; o.t = n.slice(0, 30); o.cost = RF.cost; o.ic = RF.ic; o.who = RF.who; if (!RE) S.rews.push(o); save(); UI.close('sh-rew'); renderAll(); UI.toast(RE ? 'Saved' : n + ' added'); };
  $('#w-del').onclick = function () { var r = RE, i = S.rews.indexOf(r); if (i < 0) return; var goals = S.kids.filter(function (k) { return k.goal === r.id; }); S.rews.splice(i, 1); goals.forEach(function (k) { k.goal = null; }); save(); UI.close('sh-rew'); renderAll(); UI.toast(r.t + ' deleted', { undo: function () { S.rews.splice(i, 0, r); goals.forEach(function (k) { k.goal = r.id; }); save(); renderAll(); } }); };

  /* ---------- days off (Chores & Allowance Bot's pause for holidays) ---------- */
  function openOff() {
    $('#o-from').value = S.off ? S.off.from : today(); $('#o-to').value = S.off ? (S.off.to || S.off.from) : today();
    $('#o-quick').innerHTML = [['Just today', 0], ['This weekend', -1], ['A week', 6], ['Two weeks', 13]].map(function (x) { return '<button type="button" data-q="' + x[1] + '">' + x[0] + '</button>'; }).join('');
    $$('#o-quick [data-q]').forEach(function (b) { b.onclick = function () { var q = +b.getAttribute('data-q'), f = today(), t = f; if (q < 0) { var d = parse(f); var sat = (6 - d.getDay() + 7) % 7; f = add(f, sat); t = add(f, 1); } else t = add(f, q); $('#o-from').value = f; $('#o-to').value = t; $$('#o-quick button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    UI.sheet('sh-off');
  }
  $('#o-save').onclick = function () { var f = $('#o-from').value, t = $('#o-to').value || f; if (!f) { UI.need('#o-from', 'Pick the first day off'); return; } if (t < f) { var x = f; f = t; t = x; } var was = S.off; S.off = { from: f, to: t }; TURNC = {}; save(); UI.close('sh-off'); renderAll(); renderSet(); UI.toast(f === t ? 'A day off on ' + nice(f, { weekday: 'long' }) : 'Days off until ' + nice(t, { weekday: 'long', day: 'numeric', month: 'short' }), { undo: function () { S.off = was; TURNC = {}; save(); renderAll(); renderSet(); } }); };
  $('#o-clear').onclick = function () { var was = S.off; S.off = null; TURNC = {}; save(); UI.close('sh-off'); renderAll(); renderSet(); UI.toast('No days off', { undo: function () { S.off = was; TURNC = {}; save(); renderAll(); renderSet(); } }); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-kids').innerHTML = S.kids.map(function (k) { return '<button class="ui-row" type="button" data-k="' + k.id + '"><span style="width:32px;height:32px;margin-right:12px;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;background:' + colOf(k) + '22">' + avatar(k, 100) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(k.name) + '</span><span class="ui-row-sub">' + starsOf(k.id) + ' stars' + (S.money ? ' · ' + money(balanceOf(k.id)) : '') + '</span></span></button>'; }).join('') + '<button class="ui-row" type="button" id="st-addkid"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add a child</span></span></button>';
    var whoName = function (j) { return j.who === 'all' ? 'Everyone' : j.who === 'any' ? 'Up for grabs' : j.who === 'turns' ? 'Taking turns' : (kidOf(j.who) || { name: '' }).name; };
    $('#st-chores').innerHTML = S.jobs.map(function (j) { return '<button class="ui-row" type="button" data-j="' + j.id + '"><span style="width:32px;height:32px;margin-right:12px;flex:none;border-radius:10px;display:grid;place-items:center;background:var(--fill);color:var(--accent)">' + (ICONS[j.ic] || ICONS.home).replace('<svg', '<svg style="width:18px;height:18px"') + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(j.t) + '</span><span class="ui-row-sub">' + esc(whoName(j)) + ' · ' + j.stars + (j.stars === 1 ? ' star' : ' stars') + ((j.days || []).length === 1 ? ' · ' + DAYN[j.days[0]] + 's' : (j.days || []).length < 7 ? ' · ' + (j.days || []).length + ' days a week' : '') + '</span></span></button>'; }).join('') + '<button class="ui-row" type="button" id="st-addjob"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add a chore</span></span></button><button class="ui-row" type="button" id="st-ideas"><span class="ui-row-icon" style="--tile:#af52de">' + icon('list') + '</span><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Ideas by age</span></span></button>';
    $$('#st-kids [data-k]').forEach(function (b) { b.onclick = function () { openKid(kidOf(b.getAttribute('data-k'))); }; });
    $$('#st-chores [data-j]').forEach(function (b) { b.onclick = function () { openJob(jobOf(b.getAttribute('data-j'))); }; });
    $('#st-addkid').onclick = function () { openKid(null); }; $('#st-addjob').onclick = function () { openJob(null); }; $('#st-ideas').onclick = function () { openIdeas(); };
    UI.sw($('#st-money'), S.money); UI.sw($('#st-check'), S.check);
    $('#st-off-v').textContent = S.off ? (S.off.from === (S.off.to || S.off.from) ? nice(S.off.from) : nice(S.off.from, { day: 'numeric', month: 'short' }) + ' to ' + nice(S.off.to, { day: 'numeric', month: 'short' })) : 'None';
    $('#st-allow-w').hidden = !S.money || !S.kids.length;
    $('#st-allow').innerHTML = S.kids.map(function (k) { var a = S.allow[k.id]; return '<button class="ui-row" type="button" data-a="' + k.id + '"><span class="ui-row-main"><span class="ui-row-title">' + esc(k.name) + '</span><span class="ui-row-sub">' + (a && a.amt ? 'Every ' + DAYN[a.day] + (a.prop ? ', for jobs done' : '') : 'None yet') + '</span></span><span class="ui-row-value">' + (a && a.amt ? money(a.amt) : '') + '</span></button>'; }).join('');
    $$('#st-allow [data-a]').forEach(function (b) { b.onclick = function () { openAllow(b.getAttribute('data-a')); }; });
  }
  $('#st-money').onclick = function () { S.money = !S.money; save(); if (S.money) creditAllow(); renderSet(); renderAll(); };
  $('#st-check').onclick = function () {
    S.check = !S.check;
    if (!S.check) Object.keys(S.done).forEach(function (k) { Object.keys(S.done[k]).forEach(function (key) { delete S.done[k][key].st; }); });
    save(); renderSet(); renderAll(); UI.toast(S.check ? 'Jobs ticked on their own board will wait for you' : 'Their ticks count straight away');
  };
  $('#st-off').onclick = function () { openOff(); };
  $('#st-copy').onclick = function () {
    var ws = weekOf(today()), lines = ['Chores, week of ' + nice(ws, { day: 'numeric', month: 'long' }), ''];
    S.kids.forEach(function (k) { lines.push(k.name + ' · ' + starsOf(k.id) + ' stars'); S.jobs.filter(function (j) { return j.who === 'all' || j.who === k.id || (j.who === 'turns' && j.turn && j.turn.kids.indexOf(k.id) >= 0); }).forEach(function (j) { var row = ''; for (var i = 0; i < 7; i++) { var d = add(ws, i); row += !dueOn(j, d) || (j.who === 'turns' && turnOf(j, d) !== k.id) ? ' . ' : isDone(j, k.id, d) ? ' * ' : ' - '; } lines.push('  ' + j.t + ':' + row); }); lines.push(''); });
    try { navigator.clipboard.writeText(lines.join('\\n')).then(function () { UI.toast('Copied this week'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S); S.kids = []; S.jobs = []; S.done = {}; S.rews = []; S.spent = []; S.bonus = []; S.led = []; S.jars = []; S.allow = {}; S.won = {}; S.off = null; SEL = null; TURNC = {}; save(); renderAll(); renderSet(); UI.toast('Everything deleted', { undo: function () { var o = JSON.parse(was); Object.keys(o).forEach(function (k) { S[k] = o[k]; }); SEL = S.kids[0] ? S.kids[0].id : null; TURNC = {}; save(); renderAll(); renderSet(); } }); };

  /* ---------- moving around ---------- */
  if (!UI.on('rew') && !UI.on('money')) { var st = document.createElement('style'); st.textContent = '[data-tab=rew]{display:none!important}'; document.head.appendChild(st); }
  $$('[data-rewlab]').forEach(function (el) { el.textContent = UI.on('rew') ? 'Rewards' : 'Money'; });
  function renderAll() { renderHome(); var t = UI.top(); if (t === 'week') renderWeek(); if (t === 'rew') renderRew(); if (t === 'prog') renderProg(); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-addjob]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { if (!S.kids.length) openKid(null); else openJob(null); }; });
  $$('[data-addstar]').forEach(function (b) { b.innerHTML = STAR.replace('<svg', '<svg class="ui-i"'); b.onclick = function () { if (!S.kids.length) { openKid(null); return; } openStar(SEL && SEL !== 'all' ? SEL : null); }; });
  $('#r-add').onclick = function () { if (UI.on('rew')) openRew(null); else if (S.kids.length) openMoney(SEL && SEL !== 'all' ? SEL : S.kids[0].id, 'add'); };
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'week') renderWeek(); else if (to === 'rew') renderRew(); else if (to === 'prog') renderProg(); else renderHome(); UI.show(to); }; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (creditAllow()) renderAll(); else if (UI.top() === 'home') renderHome(); });
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};