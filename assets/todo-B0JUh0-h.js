var e=`<!doctype html>
<!-- NAME: To Do
IDEA: Everything you need to do, sorted into today, upcoming and your own lists.
SHORT: Today's tasks and what's next
PALETTE: #bf3022, #dc4c3e, #ffffff, #202020, #246fe0
MODEL: Todoist, Microsoft To Do, TickTick, Any.do, Lists To do -->
<html lang="en" data-seed="#dc4c3e" data-mood="light" data-corners="soft" data-density="regular" data-setlook="mono" data-kit="1"
  data-pin="bg:#fbfaf9;surface:#ffffff;surface2:#ffffff;ink:#202020;ink2:#666666;ink3:#a3a3a3;line:#ededed;fill:#f3f2f1;fill2:#e7e5e3;accent:#dc4c3e;accent-soft:#fcebe9;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fbfaf9">
<title>To Do</title>
<script type="application/json" id="ui-features">
[
{
"id": "up",
"label": "Upcoming",
"say": "The week ahead, day by day",
"icon": "calendar",
"hide": "[data-tab=up]"
},
{
"id": "goal",
"label": "Daily goal",
"say": "A ring for how many you finish a day",
"icon": "target",
"hide": "#td-ring, #br-goal, #br-ring"
},
{
"id": "repeat",
"label": "Repeating tasks",
"say": "Every day, every Monday, every month",
"icon": "repeat",
"hide": "#dt-rep, #sh-rep"
},
{
"id": "prio",
"label": "Priorities",
"say": "Mark what matters most in red, orange or blue",
"icon": "flag",
"hide": "#qa-p"
},
{
"id": "matrix",
"label": "Priority matrix",
"say": "What's urgent and what's important, in four boxes",
"icon": "grid",
"hide": "#br-mx"
},
{
"id": "photos",
"label": "Photos on tasks",
"say": "Add a photo to a task, like a receipt or a part to buy",
"icon": "camera",
"hide": "#tk-ph, .td-ph"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --p1: #d1453b; --p2: #eb8909; --p3: #246fe0; --p4: #a3a3a3; --today: #058527; --soon: #ad6200; --week: #692ec2; --l0: #dc4c3e; --l1: #246fe0; --l2: #058527; --l3: #eb8909; --l4: #692ec2; --l5: #0d9488; --l6: #db2777; --l7: #4b5563; --star: #b85c00; --lift: 0 1px 2px rgba(32, 32, 32, .04), 0 6px 18px rgba(32, 32, 32, .05); }
:root[data-dark] { --today: #25b84c; --soon: #e0a030; --week: #a970ff; --p4: #7d7d7d; --lift: none; }
.td-in { max-width: 720px; margin: 0 auto; }
.num { font-variant-numeric: tabular-nums; }
.td-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.td-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; overflow-wrap: anywhere; }
.td-top small { display: block; margin-top: 2px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.td-top .ui-roundbtn { width: 36px; height: 36px; flex: none; box-shadow: var(--lift); }

/* home */
.td-search { margin: 12px var(--side) 0; }
.td-card { margin: 14px var(--side) 0; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.td-nav { position: relative; display: grid; grid-template-columns: 32px minmax(0, 1fr) auto 14px; gap: 12px; align-items: center; min-height: 52px; padding: 6px 14px; width: 100%; text-align: left; }
.td-nav + .td-nav::before { content: ""; position: absolute; top: 0; right: 0; left: 58px; height: .5px; background: var(--line); }
.td-nav .ic { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; color: #fff; }
.td-nav .ic svg.ui-i { width: 19px; height: 19px; }
.td-nav .ic b { font: 800 12px/1 var(--ui-font); color: #fff; margin-top: 3px; }
.td-nav span.t { font: 500 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.td-nav span.n { font: 500 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.td-nav span.n.hot { color: var(--p1); font-weight: 700; }
.td-nav svg.ui-chev { width: 14px; height: 14px; color: var(--ink3); }
.td-h { display: flex; align-items: center; justify-content: space-between; padding: 22px var(--side) 0; }
.td-h + * { margin-top: 14px !important; }
.td-h h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.01em; }
.td-h button { font: 500 15px/20px var(--ui-font); color: var(--accent); }
.td-goal { display: flex; align-items: center; gap: 14px; padding: 14px 16px; }
.td-goal .t { min-width: 0; }
.td-goal .t b { display: block; font: 700 17px/22px var(--ui-font); }
.td-goal .t small { display: block; margin-top: 2px; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.td-goal .ui-ring b { font: 800 15px/1 var(--ui-font); font-variant-numeric: tabular-nums; }

/* a list's head, in the list's own colour */
.td-band { padding: calc(var(--safe-top) + 12px) var(--side) 16px; color: #fff; }
.td-band .bk { display: inline-flex; align-items: center; gap: 2px; margin-left: -6px; padding: 4px 6px; font: 500 16px/20px var(--ui-font); color: inherit; }
.td-band .bk svg.ui-i { width: 20px; height: 20px; }
.td-band h1 { margin: 10px 0 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; overflow-wrap: anywhere; }
.td-band small { display: block; margin-top: 2px; font: 500 14px/18px var(--ui-font); opacity: .85; }
.td-band .row { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.td-band .acts { display: flex; gap: 10px; flex: none; }
.td-band .more { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .18); color: inherit; flex: none; }

/* tasks */
.td-grp { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 18px var(--side) 10px; }
.td-grp h3 { margin: 0; font: 700 15px/20px var(--ui-font); }
.td-grp h3.over { color: var(--p1); }
.td-grp button { font: 600 14px/18px var(--ui-font); color: var(--accent); }
.td-grp span { font: 500 13px/17px var(--ui-font); color: var(--ink3); }
.td-list { margin: 0 var(--side); border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.td-sw { position: relative; }
.td-row { position: relative; display: grid; grid-template-columns: 26px minmax(0, 1fr) 30px; gap: 12px; align-items: start; min-height: 54px; padding: 12px 10px 10px 14px; background: var(--surface); text-align: left; width: 100%; transition: opacity 260ms linear; }
.td-sw + .td-sw .td-row::before { content: ""; position: absolute; top: 0; right: 0; left: 52px; height: .5px; background: var(--line); }
.td-row.gone { opacity: 0; }
.td-ck { width: 24px; height: 24px; margin-top: 1px; border-radius: 50%; display: grid; place-items: center; box-shadow: inset 0 0 0 1.8px var(--pc, var(--p4)); background: color-mix(in srgb, var(--pc, var(--p4)) 10%, transparent); transition: background var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.td-ck svg { width: 14px; height: 14px; opacity: 0; transition: opacity var(--t-tick) linear; color: var(--pc, var(--p4)); }
.td-ck:hover svg { opacity: .75; }
.td-ck:active { transform: scale(.86); transition-duration: 60ms; }
.td-row.done .td-ck { background: var(--pc, var(--p4)); }
.td-row.done .td-ck svg { opacity: 1; color: #fff; }
.td-row .bd { min-width: 0; display: block; width: 100%; text-align: left; }
.td-row .bd b { display: block; font: 400 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.td-row.done .bd b { color: var(--ink3); text-decoration: line-through; }
.td-row .bd small { display: block; margin-top: 2px; font: 400 13px/18px var(--ui-font); color: var(--ink2); overflow-wrap: anywhere; }
.td-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-top: 4px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.td-meta span { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; }
.td-meta svg.ui-i { width: 13px; height: 13px; }
.td-meta .over { color: var(--p1); } .td-meta .today { color: var(--today); } .td-meta .soon { color: var(--soon); } .td-meta .week { color: var(--week); }
.td-meta i.dot { width: 7px; height: 7px; border-radius: 50%; }
.td-star { width: 44px; height: 44px; margin: -7px; display: grid; place-items: center; color: var(--ink3); }
.td-star.on { color: var(--accent); }
.td-star svg.ui-i { width: 20px; height: 20px; }
.td-addrow { display: flex; align-items: center; gap: 10px; width: fit-content; min-width: 50%; padding: 12px 14px; text-align: left; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.td-addrow svg.ui-i { color: var(--accent); width: 20px; height: 20px; }
.td-empty { text-align: center; padding: 28px 30px 0; }
.td-empty svg.art { width: 160px; height: auto; display: block; margin: 0 auto 12px; }
.td-empty h3 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.02em; }
@media (max-height: 700px) { .td-empty { padding-top: 16px; } .td-empty svg.art { width: 144px; margin-bottom: 8px; } } /* an iPhone SE: all of it on one screen */
.td-empty p { margin: 6px auto 0; max-width: 300px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.td-done-tg { display: flex; align-items: center; gap: 6px; margin: 16px var(--side) 0; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.td-done-tg svg.ui-i { width: 16px; height: 16px; transition: transform var(--t-row) var(--ease); }
.td-done-tg.open svg.ui-i { transform: rotate(90deg); }

/* upcoming: a week strip, then each day */
.td-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; padding: 12px var(--side) 0; }
.td-wd { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 4px 0 8px; border-radius: 14px; }
.td-wd small { font: 500 12px/15px var(--ui-font); color: var(--ink3); }
.td-wd b { width: 34px; height: 34px; display: grid; place-items: center; border-radius: 50%; font: 600 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.td-wd.today b { color: var(--accent); }
/* days gone by are quieter, never faded below reading */
.td-wd[data-past] b { color: var(--ink3); font-weight: 500; }
.td-wd[data-past] i { opacity: .5; }
.td-wd.on b { background: var(--ink); color: var(--bg); }
.td-wd i { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); }
.td-wd i.no { background: transparent; }

/* quick add: a line that understands "tomorrow 4pm p1 #Groceries" */
.td-qa { padding: 2px var(--side) 6px; }
.td-qa .t { display: block; width: 100%; border: 0; outline: 0; background: none; padding: 2px 0; color: var(--ink); font: 600 18px/24px var(--ui-font); resize: none; overflow: hidden; min-height: 28px; }
.td-qa .t::placeholder { color: var(--ink3); font-weight: 500; }
.td-qa input.n { width: 100%; border: 0; outline: 0; background: none; padding: 4px 0 0; min-height: 34px; color: var(--ink2); font: 400 16px/20px var(--ui-font); }
.td-qa .got { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; min-height: 30px; }
.td-pill { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 10px; border-radius: 8px; box-shadow: inset 0 0 0 1px var(--line); font: 500 13px/1 var(--ui-font); color: var(--ink2); white-space: nowrap; }
.td-pill svg.ui-i { width: 15px; height: 15px; }
.td-pill.on { box-shadow: none; background: var(--fill); color: var(--ink); }
.td-qa .bar { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding-top: 12px; box-shadow: inset 0 .5px 0 var(--line); }
.td-qa .bar .sp { flex: 1; } .td-qa .bar .td-hint { margin-top: 0; }
.td-qa .send { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); transition: opacity var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.td-qa .send:disabled { opacity: .35; }
.td-qa .send:active { transform: scale(.92); }
.td-qa .send svg.ui-i { width: 20px; height: 20px; }
.td-hint { margin-top: 8px; font: 400 12px/16px var(--ui-font); color: var(--ink3); }

/* the task sheet */
.td-dt { padding: 0 var(--side); }
.td-dt textarea.t { width: 100%; border: 0; outline: 0; background: none; resize: none; padding: 0; color: var(--ink); font: 700 22px/28px var(--ui-display); letter-spacing: -0.01em; min-height: 30px; }
.td-dt textarea.n { width: 100%; border: 0; outline: 0; background: none; resize: none; padding: 6px 0 0; color: var(--ink2); font: 400 16px/22px var(--ui-font); min-height: 44px; }
.td-dt .ui-list { margin-top: 12px; }
/* the date sheet's quick days, calendar, time and repeat fit a phone 784 high without a little give */
#sh-date .ui-row { min-height: 44px; --row-pad: 8px; }
#sh-date .ui-cal-d { height: 44px; }
.td-pri { display: flex; gap: 8px; }
.td-pri button { min-width: 40px; padding: 0 10px; height: 34px; border-radius: 8px; display: grid; place-items: center; background: var(--fill); }
.td-pri button.on { box-shadow: inset 0 0 0 2px currentColor; }
.td-pri button svg.ui-i { width: 18px; height: 18px; }
@media (max-width: 380px) { .td-pri-l { display: none; } .td-pri { gap: 6px; } }
.td-rp-every { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; font: 600 17px/22px var(--ui-font); }
.td-rp-days { display: flex; justify-content: space-between; margin-top: 18px; }
.td-rp-days button { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); font: 600 15px/1 var(--ui-font); transition: background var(--t-tick) linear, color var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.td-rp-days button.on { background: var(--accent); color: var(--accent-ink); }
.td-rp-days button:active { transform: scale(.92); }
.td-rp-say { margin: 18px 0 8px; color: var(--ink2); font: 400 15px/20px var(--ui-font); text-align: center; }
.td-sub { display: flex; align-items: center; gap: 12px; min-height: 46px; }
.td-sub + .td-sub { box-shadow: inset 0 .5px 0 var(--line); }
.td-sub .td-ck { --pc: var(--ink3); flex: none; }
.td-sub.done .td-ck { background: var(--ink3); }
.td-sub.done .td-ck svg { opacity: 1; color: #fff; }
.td-sub span { flex: 1; min-width: 0; font: 400 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.td-sub.done span { color: var(--ink3); text-decoration: line-through; }
.td-sub input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; padding: 0; height: 44px; text-align: left; color: var(--ink); font: 400 16px/21px var(--ui-font); }
.td-cols { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
.td-cols button { width: 34px; height: 34px; border-radius: 50%; outline: 2.5px solid transparent; outline-offset: 2px; }
.td-cols button.on { outline-color: var(--ink); }
.td-sugg { padding: 26px var(--side) 0; }
.td-sugg .ui-title3 { margin: 0 0 10px; }
.td-sgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.td-stile { display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 0 12px; border-radius: 16px; background: var(--surface); box-shadow: 0 0 0 .5px var(--line); color: var(--ink); font: 600 15px/19px var(--ui-font); text-align: left; transition: transform var(--t-tick) var(--ease); }
.td-stile:active { transform: scale(.97); }
.td-stile .l { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.td-stile .c { width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; color: var(--accent); background: var(--accent-soft); flex: none; }
.td-stile .c svg.ui-i { width: 18px; height: 18px; }

/* the places, as tiles */
.td-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px var(--side) 0; }
.td-tile { position: relative; display: flex; flex-direction: column; justify-content: space-between; min-height: 82px; padding: 11px 12px 10px; border-radius: 16px; background: var(--c); color: #fff; text-align: left; box-shadow: var(--lift); overflow: hidden; }
.td-tile:active { transform: scale(.97); transition-duration: 60ms; }
.td-tile .ic { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .22); }
.td-tile .ic svg.ui-i { width: 18px; height: 18px; }
.td-tile .ic b { font: 800 13px/1 var(--ui-font); margin-top: 2px; }
.td-tile .n { position: absolute; right: 12px; top: 8px; font: 800 26px/32px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.td-tile .l { font: 700 15px/19px var(--ui-font); }
.td-lp { display: block; height: 4px; margin-top: 6px; border-radius: 2px; background: var(--fill); overflow: hidden; }
.td-lp i { display: block; height: 100%; border-radius: 2px; background: var(--c); }
.td-nav span.t small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); margin-top: 1px; }

/* the priority matrix */
.td-mx { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px var(--side) 0; }
.td-q { border-radius: 18px; background: var(--surface); box-shadow: var(--lift); overflow: hidden; display: flex; flex-direction: column; min-height: 210px; }
.td-q .hd { display: flex; align-items: center; gap: 8px; padding: 11px 12px 9px; border-bottom: .5px solid var(--line); }
.td-q .hd i { width: 10px; height: 10px; border-radius: 3px; background: var(--c); flex: none; }
.td-q .hd b { font: 700 14px/18px var(--ui-font); color: var(--c); flex: 1; min-width: 0; }
.td-q .hd span { font: 600 13px/17px var(--ui-font); color: var(--ink3); }
.td-q .bdy { padding: 4px 0; flex: 1; }
.td-mxr { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 8px; align-items: start; padding: 7px 12px; }
.td-mxr .td-ck { width: 20px; height: 20px; margin-top: 0; }
.td-mxr .td-ck svg { width: 12px; height: 12px; }
.td-mxr .bd { text-align: left; min-width: 0; color: var(--ink); }
.td-mxr .bd b { display: block; font: 400 14px/18px var(--ui-font); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.td-mxr .bd small { display: block; font: 500 12px/15px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.td-q .more { padding: 2px 12px 8px; font: 500 13px/17px var(--ui-font); color: var(--ink3); }
.td-q .none { padding: 12px; font: 400 13px/18px var(--ui-font); color: var(--ink3); }
.td-q .add { display: flex; align-items: center; gap: 6px; padding: 9px 12px 11px; font: 600 13px/17px var(--ui-font); color: var(--c); border-top: .5px solid var(--line); text-align: left; }
.td-q .add svg.ui-i { width: 16px; height: 16px; }
.td-mxnote { margin: 12px var(--side) 0; font: 400 13px/18px var(--ui-font); color: var(--ink2); }

/* sections inside a list */
.td-grp .secm { width: 30px; height: 30px; display: grid; place-items: center; color: var(--ink3); border-radius: 50%; }
.td-grp .secm svg.ui-i { width: 18px; height: 18px; }
.td-grp h3.sec { font: 700 17px/22px var(--ui-font); }

/* photos on a task */
.td-ph { display: flex; gap: 6px; margin-top: 7px; }
.td-ph i { width: 54px; height: 54px; border-radius: 8px; background: var(--fill) center / cover no-repeat; flex: none; }
.td-phs { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.td-phs button { width: 84px; height: 84px; border-radius: 12px; background: var(--fill) center / cover no-repeat; }
.td-phs .add { display: grid; place-items: center; align-content: center; gap: 4px; background: var(--accent-soft); color: var(--accent); font: 600 12px/15px var(--ui-font); }
.td-phs .add svg.ui-i { width: 22px; height: 22px; }

/* suggestions for today */
.td-sug { display: grid; grid-template-columns: minmax(0, 1fr) 34px; gap: 10px; align-items: center; padding: 11px 14px; }
.td-sug + .td-sug { border-top: .5px solid var(--line); }
.td-sug b { display: block; font: 400 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.td-sug small { display: block; margin-top: 2px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.td-sug button { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.td-sug button svg.ui-i { width: 18px; height: 18px; }
.td-top .tbtns { display: flex; align-items: center; gap: 8px; }

/* templates */
.td-tpl { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; padding: 12px 14px; text-align: left; color: var(--ink); }
.td-tpl + .td-tpl { border-top: .5px solid var(--line); }
.td-starth { margin: 28px var(--side) 8px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.td-startbox { margin: 0 var(--side); border-radius: var(--r-card); background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
@media (min-height: 701px) and (max-height: 740px) { .td-startbox .td-tpl:nth-child(3) { display: none; } }
.td-tpl .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; color: #fff; background: var(--c); }
.td-tpl .ic svg.ui-i { width: 21px; height: 21px; }
.td-tpl b { display: block; font: 600 16px/21px var(--ui-font); }
.td-tpl small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.td-tpl .go { font: 600 14px/18px var(--ui-font); color: var(--accent); }

/* done this week */
.td-wk { margin: 14px var(--side) 0; padding: 14px 14px 10px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); }
.td-wk p { margin: 0 0 8px; font: 600 15px/20px var(--ui-font); }
.td-wk p span { font-weight: 400; color: var(--ink2); }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root { --w1: color-mix(in oklab, var(--accent) 84%, #4a0d05); --w2: color-mix(in oklab, var(--accent) 94%, #4a0d05); --w3: color-mix(in oklab, var(--accent) 48%, #ffd0a0); }
.td-day { position: relative; padding-bottom: 40px; background-color: var(--w1); background-image: radial-gradient(60% 46% at 88% 60%, rgba(255, 226, 170, .5), transparent 72%), linear-gradient(165deg, var(--w1), var(--w2) 60%, var(--w3)); box-shadow: 0 -300px 0 var(--w1); color: #fff; }
.td-day .td-top h1, .td-day .td-top small { color: #fff; }
.td-day .td-top .ui-roundbtn { background: rgba(255, 255, 255, .24); color: #fff; box-shadow: none; }
.td-pad { display: flex; align-items: center; justify-content: space-between; width: 100%; padding: 0 14px 0 var(--side); margin-top: -4px; text-align: left; color: #fff; }
.td-pad b { display: block; font: 800 64px/64px var(--ui-display); letter-spacing: -.04em; font-variant-numeric: tabular-nums; }
.td-pad b i { font-style: normal; font-size: 30px; letter-spacing: -.02em; }
.td-pad small { display: block; margin-top: 4px; font: 600 16px/20px var(--ui-font); color: #fff; }
.td-pad svg { flex: none; width: 172px; height: 172px; margin: -14px 0 -8px; }
.td-pad:active svg { transform: scale(.97); }
.td-sheet { position: relative; margin-top: -28px; padding-top: 6px; border-radius: 28px 28px 0 0; background: var(--bg); min-height: 300px; }
.td-list, .td-card { box-shadow: 0 1px 2px rgba(60, 20, 12, .05), 0 12px 28px -12px rgba(60, 20, 12, .18); border-radius: 20px; }
.td-grp h3 { display: flex; align-items: center; gap: 9px; font-size: 16px; line-height: 24px; }
.td-grp h3 svg.ui-i { width: 26px; height: 26px; padding: 5px; border-radius: 50%; color: #fff; background: linear-gradient(160deg, #8f97a5, #69717f); }
.td-grp .of-mor svg.ui-i, .td-grp .of-aft svg.ui-i { background: linear-gradient(160deg, #f8b93a, #de8a08); }
.td-grp .of-eve svg.ui-i { background: linear-gradient(160deg, #7d70e8, #4f41c4); }
.td-row { min-height: 60px; padding-top: 14px; }
.td-row .bd b { font-weight: 600; font-size: 16px; line-height: 22px; }
.td-ck { width: 26px; height: 26px; margin-top: 0; box-shadow: inset 0 0 0 2.2px var(--pc, var(--p4)); }
.td-ck svg { width: 16px; height: 16px; stroke-width: 3; }
.td-ck:hover svg { opacity: 0; } .td-row.done .td-ck:hover svg, .td-sub.done .td-ck:hover svg { opacity: 1; } /* a phone has no pointer: after a tap the faint tick stayed on the next task */
.td-meta { gap: 6px; margin-top: 7px; }
.td-meta span { min-height: 22px; padding: 2px 8px; border-radius: 11px; background: var(--fill); white-space: normal; }
.td-meta .over { background: color-mix(in srgb, var(--p1) 12%, var(--surface)); } .td-meta .today { background: color-mix(in srgb, var(--today) 12%, var(--surface)); }
.td-nav .ic { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .3), 0 5px 10px -5px rgba(20, 20, 30, .5); border-radius: 11px; }
.ui-fab { background: linear-gradient(160deg, color-mix(in oklab, var(--accent) 88%, #fff), var(--w1)); }
@media (max-height: 700px) { .td-pad svg { width: 132px; height: 132px; } .td-pad b { font-size: 50px; line-height: 50px; } }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Inbox -->
  <section class="ui-screen has-tabbar" id="ib" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Inbox</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="td-in"><div id="ib-body"></div></div></div>
    <button class="ui-fab in-bar" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab" type="button" data-tab="td"><span data-ti="calendar"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="up"><span data-ti="list"></span>Upcoming</button>
      <button class="ui-tab" type="button" data-tab="br"><span data-ti="cards"></span>Browse</button>
    </nav>
  </section>

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="td">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Today</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="td-in"><div id="td-body"></div></div></div>
    <button class="ui-fab in-bar" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab on" type="button" data-tab="td"><span data-ti="calendar"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="up"><span data-ti="list"></span>Upcoming</button>
      <button class="ui-tab" type="button" data-tab="br"><span data-ti="cards"></span>Browse</button>
    </nav>
  </section>

  <!-- Upcoming -->
  <section class="ui-screen has-tabbar" id="up" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Upcoming</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="td-in"><div id="up-body"></div></div></div>
    <button class="ui-fab in-bar" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab" type="button" data-tab="td"><span data-ti="calendar"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="up"><span data-ti="list"></span>Upcoming</button>
      <button class="ui-tab" type="button" data-tab="br"><span data-ti="cards"></span>Browse</button>
    </nav>
  </section>

  <!-- Browse -->
  <section class="ui-screen has-tabbar" id="br" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title" data-appname>To Do</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="td-in"><div id="br-body"></div></div></div>
    <button class="ui-fab in-bar" type="button" data-add aria-label="Add a task"></button>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="ib"><span data-ti="import"></span>Inbox</button>
      <button class="ui-tab" type="button" data-tab="td"><span data-ti="calendar"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="up"><span data-ti="list"></span>Upcoming</button>
      <button class="ui-tab on" type="button" data-tab="br"><span data-ti="cards"></span>Browse</button>
    </nav>
  </section>

  <!-- one list, or the starred tasks, or what search finds -->
  <section class="ui-screen" id="ls" hidden>
    <div class="ui-scroll"><div class="td-in"><div id="ls-body"></div></div></div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your tasks, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="td-in"><div id="set-body"></div><div style="height:40px"></div></div></div>
  </section>

</div>

<div class="ui-sheet" id="sh-qa" hidden role="dialog" aria-label="Add a task">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body" id="qa-body"></div>
</div>

<div class="ui-sheet full" id="sh-task" hidden role="dialog" aria-labelledby="tk-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-task">Close</button><h2 id="tk-t">Task</h2><button class="ui-navbtn" type="button" id="tk-more" aria-label="More"></button></div>
  <div class="ui-sheet-body" id="tk-body"></div>
</div>

<div class="ui-sheet" id="sh-list" hidden role="dialog" aria-labelledby="li-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-list">Cancel</button><h2 id="li-t">New list</h2><button class="ui-navbtn" type="button" id="li-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="td-dt" id="li-body"></div></div>
</div>

<div class="ui-sheet" id="sh-date" hidden role="dialog" aria-labelledby="dt-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="dt-t">Date</h2><button class="ui-navbtn" type="button" data-close="sh-date">Done</button></div>
  <div class="ui-sheet-body"><div class="td-dt" id="dt-body"></div></div>
</div>

<div class="ui-sheet" id="sh-menu" hidden role="dialog" aria-labelledby="mn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mn-t"></h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-list" id="mn-list"></div></div>
</div>

<div class="ui-sheet" id="sh-rep" hidden role="dialog" aria-labelledby="rp-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-rep">Cancel</button><h2 id="rp-t">Repeat</h2><button class="ui-navbtn" type="button" id="rp-done" style="font-weight:600">Done</button></div>
  <div class="ui-sheet-body"><div class="td-dt" id="rp-body"></div></div>
</div>

<div class="ui-sheet" id="sh-sug" hidden role="dialog" aria-labelledby="sg-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="sg-t">Plan today</h2><button class="ui-navbtn strong" type="button" data-close="sh-sug">Done</button></div>
  <div class="ui-sheet-body"><div id="sg-body"></div><div style="height:20px"></div></div>
</div>

<div class="ui-sheet" id="sh-sec" hidden role="dialog" aria-labelledby="sc-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-sec">Cancel</button><h2 id="sc-t">New section</h2><button class="ui-navbtn strong" type="button" id="sc-save">Save</button></div>
  <div class="ui-sheet-body"><div class="td-dt"><input enterkeyhint="done" class="ui-input" id="sc-n" maxlength="30" placeholder="Like Before we go, or Packing" autocomplete="off" aria-label="Section name"></div><div style="height:20px"></div></div>
</div>

<div class="ui-sheet full" id="sh-tpl" hidden role="dialog" aria-label="Templates">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-tpl">Close</button><h2>Templates</h2><span></span></div>
  <div class="ui-sheet-body"><p style="margin:2px var(--side) 12px;font:400 15px/20px var(--ui-font);color:var(--ink2)">A ready list to start from. Change anything once it is yours.</p><div class="td-card" id="tp-list" style="margin-top:0"></div><div style="height:24px"></div></div>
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
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'todo:v1', DAY = 864e5;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (d, n) { var x = parse(d); x.setDate(x.getDate() + n); return ymd(x); };
  var daysBetween = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };
  var isoDay = function (d) { return (parse(d).getDay() + 6) % 7 + 1; };
  var mondayOf = function (d) { return addDays(d, 1 - isoDay(d)); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.tasks);
  if (fresh) S = {};
  S.tasks = Array.isArray(S.tasks) ? S.tasks.filter(function (t) { return t && t.id && t.t; }) : [];
  S.lists = Array.isArray(S.lists) ? S.lists : [];
  S.log = Array.isArray(S.log) ? S.log : [];
  S.set = Object.assign({ goal: 5, week: 1, showDone: true }, S.set || {});
  var save = function () { UI.store.set(KEY, S); };
  S.lists.forEach(function (l) { if (!Array.isArray(l.secs)) l.secs = []; });
  var taskOf = function (id) { return S.tasks.filter(function (t) { return t.id === id; })[0] || null; };
  var listOf = function (id) { return S.lists.filter(function (l) { return l.id === id; })[0] || null; };
  var lcol = function (i) { return 'var(--l' + (((+i || 0) % 8) + 8) % 8 + ')'; };
  var pcol = function (p) { return 'var(--p' + (p || 4) + ')'; };
  // words in a priority's colour are mixed with the ink, so P2's orange reads on a pale fill
  var ptx = function (p) { return 'color-mix(in oklab, var(--p' + (p || 4) + ') 70%, var(--ink))'; };

  /* ---------- dates in words, coloured as they are typed ---------- */
  var MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  function dueTxt(t) {
    if (!t.due) return null;
    var n = daysBetween(today(), t.due), d = parse(t.due), time = t.time ? ' ' + t.time : '';
    if (n < 0) return { t: (n === -1 ? 'Yesterday' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + time, c: 'over' };
    if (n === 0) return { t: 'Today' + time, c: 'today' };
    if (n === 1) return { t: 'Tomorrow' + time, c: 'soon' };
    if (n < 7) return { t: d.toLocaleDateString('en-GB', { weekday: 'long' }) + time, c: 'week' };
    return { t: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + time, c: '' };
  }
  var repTxt = function (r) {
    if (!r || !r.kind) return '';
    var e = Math.max(1, r.every || 1);
    if (r.kind === 'daily') return e === 1 ? 'Every day' : 'Every ' + e + ' days';
    if (r.kind === 'weekdays') return 'Every weekday';
    if (r.kind === 'monthly') return e === 1 ? 'Every month' : 'Every ' + e + ' months';
    if (r.kind === 'yearly') return e === 1 ? 'Every year' : 'Every ' + e + ' years';
    if (r.kind === 'weekly') { var ds = r.days && r.days.length ? r.days : null; if (!ds) return e === 1 ? 'Every week' : 'Every ' + e + ' weeks'; if (e === 1 && ds.length === 2 && ds[0] === 6 && ds[1] === 7) return 'Every weekend'; return (e === 1 ? 'Every ' : 'Every ' + e + ' weeks on ') + ds.map(function (d) { return parse(addDays('2026-01-05', d - 1)).toLocaleDateString('en-GB', { weekday: 'long' }); }).join(', '); }
    return '';
  };
  // the next day a repeating task comes round, after the day it was due
  function nextDue(t) {
    var r = t.rep, d = t.due || today(), e = Math.max(1, r.every || 1), i;
    if (r.kind === 'daily') return addDays(d, e);
    if (r.kind === 'weekdays') { var x = addDays(d, 1); while (isoDay(x) > 5) x = addDays(x, 1); return x; }
    if (r.kind === 'weekly') { var ds = r.days && r.days.length ? r.days : [isoDay(d)], y = d; for (i = 1; i <= 7; i++) { y = addDays(d, i); if (ds.indexOf(isoDay(y)) >= 0) break; } if (e > 1 && mondayOf(y) !== mondayOf(d)) y = addDays(y, 7 * (e - 1)); return y; }
    var a = parse(d), mm = r.kind === 'yearly' ? 12 * e : e, nd = new Date(a.getFullYear(), a.getMonth() + mm, 1), last = new Date(nd.getFullYear(), nd.getMonth() + 1, 0).getDate();
    return ymd(new Date(nd.getFullYear(), nd.getMonth(), Math.min(a.getDate(), last)));
  }

  /* ---------- quick add: what you type becomes a date, a time, a priority, a list and a repeat ---------- */
  function readQuick(s) {
    var o = { t: s, due: null, time: null, pri: null, list: null, rep: null, bits: [] }, m, txt = ' ' + s + ' ';
    var cut = function (re, fn) { m = re.exec(txt); if (m) { fn(m); txt = txt.replace(m[0], ' '); return true; } return false; };
    cut(/\\s(p[1-3])\\s/i, function (m) { o.pri = +m[1].charAt(1); o.bits.push('pri'); });
    cut(/\\s!(1|2|3)?\\s/, function (m) { o.pri = +(m[1] || 1); });
    cut(/\\s#([^\\s#]+)/, function (m) { var w = m[1].toLowerCase(), l = S.lists.filter(function (x) { return x.name.toLowerCase().replace(/\\s+/g, '') === w; })[0] || S.lists.filter(function (x) { return x.name.toLowerCase().indexOf(w) === 0; })[0]; if (l) o.list = l.id; else o.newList = m[1]; });
    var uniq = function (k, i, a) { return a.indexOf(k) === i; };
    // every 2 weeks, every other day
    cut(/\\severy\\s+(other|\\d{1,2})\\s+(day|week|month|year)s?\\s/i, function (m) { o.rep = { kind: { day: 'daily', week: 'weekly', month: 'monthly', year: 'yearly' }[m[2].toLowerCase()], every: /other/i.test(m[1]) ? 2 : Math.min(99, Math.max(1, +m[1])) }; }) ||
    // every mon, wed and fri; every weekend
    cut(/\\severy\\s+((?:mon|tue|wed|thu|fri|sat|sun)[a-z]*(?:\\s*(?:,|and|&)\\s*(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*)+|weekend)s?\\s/i, function (m) {
      var ks = /weekend/i.test(m[1]) ? [6, 7] : m[1].toLowerCase().match(/mon|tue|wed|thu|fri|sat|sun/g).map(function (w) { return DAYS.indexOf(w) + 1; }).filter(uniq).sort();
      o.rep = { kind: 'weekly', every: 1, days: ks }; if (!o.due) { var x = today(); while (ks.indexOf(isoDay(x)) < 0) x = addDays(x, 1); o.due = x; }
    }) ||
    cut(/\\severy\\s+(weekday|day|week|month|year|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)s?\\s/i, function (m) {
      var w = m[1].toLowerCase();
      if (w === 'day') o.rep = { kind: 'daily', every: 1 }; else if (w === 'weekday') o.rep = { kind: 'weekdays', every: 1 }; else if (w === 'week') o.rep = { kind: 'weekly', every: 1 }; else if (w === 'month') o.rep = { kind: 'monthly', every: 1 }; else if (w === 'year') o.rep = { kind: 'yearly', every: 1 };
      else { var k = DAYS.indexOf(w.slice(0, 3)) + 1; o.rep = { kind: 'weekly', every: 1, days: [k] }; if (!o.due) { var x = today(); while (isoDay(x) !== k) x = addDays(x, 1); o.due = x; } }
    });
    cut(/\\s(?:at\\s)?(\\d{1,2})(?::(\\d{2}))?\\s?(am|pm)\\s/i, function (m) { var h = +m[1] % 12 + (m[3].toLowerCase() === 'pm' ? 12 : 0); o.time = (h < 10 ? '0' : '') + h + ':' + (m[2] || '00'); }) ||
      cut(/\\s(?:at\\s)(\\d{1,2})(?::(\\d{2}))?\\s/i, function (m) { var h = +m[1]; if (h < 24) o.time = (h < 10 ? '0' : '') + h + ':' + (m[2] || '00'); }) ||
      cut(/\\s(\\d{1,2}):(\\d{2})\\s/, function (m) { if (+m[1] < 24) o.time = (+m[1] < 10 ? '0' : '') + +m[1] + ':' + m[2]; });
    cut(/\\s(today|tod|tonight)\\s/i, function () { o.due = today(); }) ||
      cut(/\\s(tomorrow|tmr|tmrw)\\s/i, function () { o.due = addDays(today(), 1); }) ||
      cut(/\\snext week\\s/i, function () { var x = addDays(today(), 1); while (isoDay(x) !== 1) x = addDays(x, 1); o.due = x; }) ||
      cut(/\\sin (\\d{1,3}) (day|week|month)s?\\s/i, function (m) { var n = +m[1], u = m[2].toLowerCase(); o.due = u === 'day' ? addDays(today(), n) : u === 'week' ? addDays(today(), n * 7) : ymd(new Date(new Date().getFullYear(), new Date().getMonth() + n, new Date().getDate())); }) ||
      cut(/\\s(next\\s)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)\\s/i, function (m) { var k = DAYS.indexOf(m[2].toLowerCase().slice(0, 3)) + 1, x = addDays(today(), 1); while (isoDay(x) !== k) x = addDays(x, 1); if (m[1]) x = addDays(x, 7 * (daysBetween(today(), x) < 7 ? 0 : 0)); o.due = x; }) ||
      cut(/\\s(\\d{1,2})(?:st|nd|rd|th)?\\s(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\s/i, function (m) { var mo = MONTHS.indexOf(m[2].toLowerCase().slice(0, 3)), y = new Date().getFullYear(), d = ymd(new Date(y, mo, +m[1])); if (d < today()) d = ymd(new Date(y + 1, mo, +m[1])); o.due = d; }) ||
      cut(/\\s(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\s(\\d{1,2})(?:st|nd|rd|th)?\\s/i, function (m) { var mo = MONTHS.indexOf(m[1].toLowerCase().slice(0, 3)), y = new Date().getFullYear(), d = ymd(new Date(y, mo, +m[2])); if (d < today()) d = ymd(new Date(y + 1, mo, +m[2])); o.due = d; }) ||
      cut(/\\s(\\d{1,2})\\/(\\d{1,2})\\s/, function (m) { var y = new Date().getFullYear(), d = ymd(new Date(y, +m[2] - 1, +m[1])); if (d < today()) d = ymd(new Date(y + 1, +m[2] - 1, +m[1])); o.due = d; });
    if (o.time && !o.due) o.due = today();
    if (o.rep && !o.due) o.due = today();
    o.t = txt.replace(/\\s+/g, ' ').trim();
    return o;
  }

  /* ---------- a task row ---------- */
  function row(t, o) {
    o = o || {};
    var d = dueTxt(t), l = listOf(t.list), subs = (t.subs || []).length, sd = (t.subs || []).filter(function (x) { return x.done; }).length, done = !!t.done;
    var meta = [];
    if (d && !o.noDate) meta.push('<span class="' + (done ? '' : d.c) + '">' + icon('calendar') + esc(d.t) + (t.rep ? ' ' + icon('repeat') : '') + '</span>');
    else if (o.noDate && (t.time || t.rep)) meta.push('<span>' + (t.time ? icon('clock') + esc(t.time) : '') + (t.rep ? (t.time ? '</span><span>' : '') + icon('repeat') + esc(repTxt(t.rep)) : '') + '</span>');
    if (subs) meta.push('<span>' + icon('list') + sd + '/' + subs + '</span>');
    if (t.notes) meta.push('<span>' + icon('pen') + '</span>');
    if (t.photos && t.photos.length && !UI.on('photos')) meta.push('<span>' + icon('camera') + '</span>');
    if (l && !o.noList) meta.push('<span><i class="dot" style="background:' + lcol(l.col) + '"></i>' + esc(l.name) + '</span>');
    else if (!t.list && !o.noList && o.showInbox) meta.push('<span>' + icon('import') + 'Inbox</span>');
    return '<div class="ui-swipe td-sw" data-t="' + t.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row td-row' + (done ? ' done' : '') + '" style="--pc:' + pcol(t.pri) + '">' +
      '<button type="button" class="td-ck" data-ck="' + t.id + '" aria-label="' + (done ? 'Not done' : 'Done') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button type="button" class="bd" data-open="' + t.id + '"><b>' + esc(t.t) + '</b>' + (t.notes && o.notes ? '<small>' + esc(t.notes.slice(0, 90)) + '</small>' : '') + (meta.length ? '<span class="td-meta">' + meta.join('') + '</span>' : '') + (t.photos && t.photos.length ? '<span class="td-ph">' + t.photos.slice(0, 3).map(function (u) { return '<i style="background-image:url(' + esc(u) + ')"></i>'; }).join('') + '</span>' : '') + '</button>' +
      '<button type="button" class="td-star' + (t.star ? ' on' : '') + '" data-star="' + t.id + '" aria-label="' + (t.star ? 'Unstar' : 'Star') + '">' + icon(t.star ? 'starfill' : 'star') + '</button></div></div>';
  }
  function wire(scope, rerender) {
    $$(scope + ' [data-t]').forEach(function (w) { var id = w.getAttribute('data-t'); UI.swipeRow(w, function () { delTask(id); }); });
    $$(scope + ' [data-ck]').forEach(function (b) { b.onclick = function () { complete(b.getAttribute('data-ck'), b.closest('.td-row')); }; });
    $$(scope + ' [data-open]').forEach(function (b) { b.onclick = function () { openTask(b.getAttribute('data-open')); }; });
    $$(scope + ' [data-star]').forEach(function (b) { b.onclick = function () { var t = taskOf(b.getAttribute('data-star')); if (!t) return; t.star = !t.star; save(); b.classList.toggle('on', t.star); b.innerHTML = icon(t.star ? 'starfill' : 'star'); }; });
    $$(scope + ' [data-qa]').forEach(function (b) { b.onclick = function () { openQuick(JSON.parse(b.getAttribute('data-qa') || '{}')); }; });
  }
  var sortTasks = function (a, b) { return (a.due || '9') < (b.due || '9') ? -1 : (a.due || '9') > (b.due || '9') ? 1 : (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : (a.pri || 4) - (b.pri || 4) || (a.at || 0) - (b.at || 0); };

  /* ---------- ticking off: a repeating task moves to its next day, anything else waits a moment, then goes ---------- */
  function complete(id, rowEl) {
    var t = taskOf(id); if (!t) return;
    if (t.done) { t.done = null; save(); renderAll(); return; }
    S.log.push({ id: t.id, t: t.t, at: Date.now(), day: today(), list: t.list || null });
    if (t.rep) {
      var was = t.due, next = nextDue(t); t.due = next; (t.subs || []).forEach(function (x) { x.done = false; });
      save(); if (rowEl) rowEl.classList.add('done');
      setTimeout(function () { renderAll(); }, 380);
      var dt = (dueTxt(t) || { t: next }).t; dt = /^(Today|Tomorrow)/.test(dt) ? dt.charAt(0).toLowerCase() + dt.slice(1) : 'on ' + dt;
      UI.toast('Done. Next one ' + dt, { undo: function () { t.due = was; S.log.pop(); save(); renderAll(); } });
      return;
    }
    t.done = Date.now(); save();
    if (rowEl) { rowEl.classList.add('done'); setTimeout(function () { rowEl.classList.add('gone'); }, 420); }
    setTimeout(function () { renderAll(); }, 680);
    var left = goalLeft();
    UI.toast(left === 0 ? 'Daily goal reached' : 'Done', { undo: function () { t.done = null; S.log.pop(); save(); renderAll(); } });
  }
  function delTask(id) {
    var i = -1; S.tasks.forEach(function (t, k) { if (t.id === id) i = k; }); if (i < 0) return;
    var gone = S.tasks.splice(i, 1)[0]; save(); UI.close('sh-task'); renderAll();
    UI.toast('Task deleted', { undo: function () { S.tasks.splice(i, 0, gone); save(); renderAll(); } });
  }
  var doneToday = function () { var d = today(); return S.log.filter(function (x) { return x.day === d; }).length; };
  var goalLeft = function () { return Math.max(0, S.set.goal - doneToday()); };
  // on how many of the last seven days the goal was reached
  function goalDays() { var by = {}, n = 0; S.log.forEach(function (x) { by[x.day] = (by[x.day] || 0) + 1; }); for (var i = 0; i < 7; i++) if ((by[addDays(today(), -i)] || 0) >= S.set.goal) n++; return n; }

  /* ---------- small helpers ---------- */
  function menu(title, items) {
    $('#mn-t').textContent = title || '';
    $('#mn-list').innerHTML = items.map(function (it, i) { return '<button type="button" class="ui-row" data-mi="' + i + '"><span class="ui-row-icon"' + (it.color ? ' style="color:' + it.color + '"' : it.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(it.i) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + esc(it.t) + '</span>' + (it.sub ? '<span class="ui-row-sub">' + esc(it.sub) + '</span>' : '') + '</span>' + (it.on2 ? icon('check') : '') + '</button>'; }).join('');
    $$('#mn-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, it.now ? 0 : 260); }; });
    UI.sheet('sh-menu');
  }
  var shake = function (el) { if (!el) return; el.classList.remove('ui-shake'); void el.offsetWidth; el.classList.add('ui-shake'); };
  var ART = '<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><rect x="30" y="14" width="100" height="96" rx="16" style="fill:var(--surface);stroke:var(--fill2)" stroke-width="3"/><circle cx="52" cy="42" r="8" style="fill:var(--accent)"/><path d="m48 42 3 3 6-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="68" y="38" width="46" height="8" rx="4" style="fill:var(--fill2)"/><circle cx="52" cy="66" r="7" fill="none" style="stroke:var(--p2)" stroke-width="2.5"/><rect x="68" y="62" width="38" height="8" rx="4" style="fill:var(--fill2)"/><circle cx="52" cy="89" r="7" fill="none" style="stroke:var(--p3)" stroke-width="2.5"/><rect x="68" y="85" width="30" height="8" rx="4" style="fill:var(--fill2)"/><path d="M124 14l6-8 6 8-6 4z" style="fill:var(--p2)"/></svg>';

  /* ---------- Today: overdue first, then today, then what got done ---------- */
  var SHOW = { done: false };
  var open = function (t) { return !t.done; };
  function doneSince(d) { return S.tasks.filter(function (t) { return t.done && ymd(new Date(t.done)) >= d; }).sort(function (a, b) { return b.done - a.done; }); }
  function addRow(q, label) { return '<button type="button" class="td-addrow" data-qa=\\'' + esc(JSON.stringify(q)) + '\\'>' + icon('add') + esc(label || 'Add task') + '</button>'; }
  // the day as a pad: a line for each task of the goal, five at most, ticked from the top as they are done
  function pad(dn, g) {
    var n = Math.max(1, Math.min(5, g)), t = g > 5 ? Math.floor(Math.min(1, dn / g) * 5) : Math.min(n, dn), s = '', top = 47, gap = 17;
    for (var i = 0; i < n; i++) { var y = top + i * gap, on = i < t; s += '<circle cx="46" cy="' + y + '" r="6" fill="' + (on ? '#1f9d57' : '#fff') + '" stroke="' + (on ? '#1f9d57' : '#d9c8bf') + '" stroke-width="2"/>' + (on ? '<path d="M43 ' + y + 'l2.2 2.3 4-4.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '<rect x="59" y="' + (y - 3) + '" width="' + [44, 34, 48, 28, 40][i] + '" height="6" rx="3" fill="' + (on ? '#e6d9d1' : '#f0a08c') + '"/>'; }
    return '<svg viewBox="0 0 160 160" aria-hidden="true"><defs><linearGradient id="pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff0e6"/></linearGradient><linearGradient id="pn" x1="0" x2="1"><stop offset="0" stop-color="#ffd35c"/><stop offset=".5" stop-color="#f7b52c"/><stop offset="1" stop-color="#df9413"/></linearGradient><radialGradient id="ps"><stop offset="0" stop-color="#5e1a10" stop-opacity=".4"/><stop offset="1" stop-color="#5e1a10" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse cx="82" cy="146" rx="66" ry="11" fill="url(#ps)"/><g transform="rotate(7 80 84)"><rect x="33" y="24" width="92" height="116" rx="13" fill="#b7352a"/><rect x="28" y="18" width="92" height="116" rx="13" fill="url(#pp)"/><path d="M28 31a13 13 0 0 1 13-13h66a13 13 0 0 1 13 13v3H28z" fill="#ffcfbd"/>' +
      [44, 60, 76, 92, 104].map(function (x) { return '<rect x="' + (x - 2.5) + '" y="10" width="5" height="17" rx="2.5" fill="#7d241b"/>'; }).join('') + s + '</g>' +
      '<g transform="translate(120 58) rotate(24)"><path d="M-7 0h14v62l-7 15-7-15z" fill="url(#pn)"/><path d="M-7 62h14l-7 15z" fill="#ffe7c7"/><path d="M-2.6 71.500h5.200l-2.600 5.500z" fill="#3a2a26"/><rect x="-7" y="-13" width="14" height="9" rx="4" fill="#f38a94"/><rect x="-7" y="-6" width="14" height="7" fill="#d8dde4"/></g></svg>';
  }
  function renderToday() {
    var td = today(), over = S.tasks.filter(function (t) { return open(t) && t.due && t.due < td; }).sort(sortTasks), now = S.tasks.filter(function (t) { return open(t) && t.due === td; }).sort(sortTasks), html = '';
    var dn = doneToday(), g = S.set.goal;
    html += '<div class="td-day" data-top><div class="td-top"><div><h1>Today</h1><small>' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</small></div><div class="tbtns"><button class="ui-roundbtn" type="button" id="td-sug" aria-label="Plan today">' + icon('sun') + '</button></div></div><button type="button" class="td-pad" id="td-ring" aria-label="Daily goal"><span><b>' + (dn ? Math.min(dn, g) + '<i>/' + g + '</i>' : g) + '</b><small>' + (dn ? 'done today' : 'goal') + '</small></span>' + pad(dn, g) + '</button></div><div class="td-sheet">';
    if (over.length) html += '<div class="td-grp"><h3 class="over">Overdue</h3><button type="button" id="td-move">Move to today</button></div><div class="td-list">' + over.map(function (t) { return row(t, { showInbox: true }); }).join('') + '</div>';
    // with times in the day, it reads like the day goes: morning, afternoon, evening, then any time
    var DAYP = [['Morning', function (t) { return t.time && t.time < '12:00'; }], ['Afternoon', function (t) { return t.time && t.time >= '12:00' && t.time < '17:00'; }], ['Evening', function (t) { return t.time && t.time >= '17:00'; }], ['Any time', function (t) { return !t.time; }]];
    if (now.length && now.some(function (t) { return t.time; }) && now.some(function (t) { return !t.time || t.time >= '12:00'; })) {
      var shown = DAYP.filter(function (pp) { return now.some(pp[1]); });
      html += shown.map(function (pp, i) { var its = now.filter(pp[1]); return '<div class="td-grp"><h3 class="of-' + pp[0].slice(0, 3).toLowerCase() + '">' + icon({ Morning: 'sun', Afternoon: 'sun', Evening: 'moon' }[pp[0]] || 'clock') + pp[0] + '</h3><span>' + its.length + '</span></div><div class="td-list">' + its.map(function (t) { return row(t, { noDate: true, showInbox: true }); }).join('') + (i === shown.length - 1 ? addRow({ due: td }) : '') + '</div>'; }).join('');
    } else if (now.length || over.length) html += '<div class="td-grp"><h3>' + (over.length ? 'Today' : plural(now.length, 'task')) + '</h3></div><div class="td-list">' + now.map(function (t) { return row(t, { noDate: true, showInbox: true }); }).join('') + addRow({ due: td }) + '</div>';
    else html += '<div class="td-empty">' + ART + '<h3>' + (dn ? 'All clear' : 'Nothing due today') + '</h3><p>' + (dn ? 'You got ' + plural(dn, 'thing') + ' done today.' : 'Add what you want to get done, or give something in your inbox a day.') + '</p></div><div class="td-list" style="margin-top:18px">' + addRow({ due: td }) + '</div>' + (S.tasks.length ? '' : '<div class="td-starth">Or start from a list</div><div class="td-startbox">' + [3, 0, 2].map(function (i) { var x = TPL[i]; return '<button type="button" class="td-tpl" data-tps="' + i + '" style="--c:' + lcol(x.col) + '"><span class="ic">' + icon(x.ic) + '</span><span><b>' + esc(x.name) + '</b><small>' + plural(tplCount(x), 'task') + (x.secs ? ' in ' + plural(x.secs.length, 'section') : ', every week') + '</small></span><span class="go">Use</span></button>'; }).join('') + '</div>');
    var fin = doneSince(td);
    if (fin.length && S.set.showDone) html += '<button type="button" class="td-done-tg' + (SHOW.done ? ' open' : '') + '" id="td-dtg">' + icon('forward') + 'Completed ' + fin.length + '</button>' + (SHOW.done ? '<div class="td-list" style="margin-top:8px">' + fin.map(function (t) { return row(t, { showInbox: true }); }).join('') + '</div>' : '');
    $('#td-body').innerHTML = html + '</div>';
    wire('#td-body');
    $$('#td-body [data-tps]').forEach(function (b) { b.onclick = function () { useTpl(TPL[+b.getAttribute('data-tps')]); }; });
    var mv = $('#td-move'); if (mv) mv.onclick = function () { var moved = over.slice(), was = moved.map(function (t) { return t.due; }); moved.forEach(function (t) { t.due = td; }); save(); renderAll(); UI.toast(plural(moved.length, 'task') + ' moved to today', { undo: function () { moved.forEach(function (t, i) { t.due = was[i]; }); save(); renderAll(); } }); };
    var tg = $('#td-dtg'); if (tg) tg.onclick = function () { SHOW.done = !SHOW.done; renderToday(); };
    $('#td-ring').onclick = function () { UI.push('set'); renderSet(); };
    $('#td-sug').onclick = openSug;
  }

  /* ---------- plan today: what is worth doing today ---------- */
  function openSug() { drawSug(); UI.sheet('sh-sug', { onClose: function () { renderAll(); } }); }
  function drawSug() {
    var td = today(), soon = addDays(td, 3), used = {}, take = function (f) { return S.tasks.filter(function (t) { if (!open(t) || t.due === td || used[t.id] || !f(t)) return false; used[t.id] = 1; return true; }).sort(sortTasks); };
    var groups = [['Overdue', take(function (t) { return t.due && t.due < td; })], ['Coming up', take(function (t) { return t.due && t.due > td && t.due <= soon; })], ['Starred', take(function (t) { return t.star; })], ['No date yet', take(function (t) { return !t.due; }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }).slice(0, 6)]];
    var h = groups.filter(function (g) { return g[1].length; }).map(function (g) {
      return '<div class="td-grp" style="padding-top:14px"><h3' + (g[0] === 'Overdue' ? ' class="over"' : '') + '>' + g[0] + '</h3><span>' + g[1].length + '</span></div><div class="td-list">' + g[1].map(function (t) { var d = dueTxt(t), l = listOf(t.list); return '<div class="td-sug"><span><b>' + esc(t.t) + '</b><small>' + esc([d ? d.t : '', l ? l.name : 'Inbox'].filter(Boolean).join(' · ')) + '</small></span><button type="button" data-sg="' + t.id + '" aria-label="Add to today">' + icon('add') + '</button></div>'; }).join('') + '</div>';
    }).join('');
    $('#sg-body').innerHTML = h || '<div class="td-empty" style="padding-top:10px">' + ART + '<h3>Nothing to add</h3><p>No overdue, starred or waiting tasks. You are on top of it.</p></div>';
    $$('#sg-body [data-sg]').forEach(function (b) { b.onclick = function () { var t = taskOf(b.getAttribute('data-sg')); if (!t) return; var was = t.due; t.due = td; save(); drawSug(); UI.toast('Added to today', { undo: function () { t.due = was; save(); drawSug(); renderAll(); } }); }; });
  }

  /* ---------- Inbox: everything with no list ---------- */
  function renderInbox() {
    var list = S.tasks.filter(function (t) { return open(t) && !t.list; }).sort(sortTasks), html = '<div class="td-top"><div><h1>Inbox</h1><small>' + (list.length ? plural(list.length, 'task') : 'Empty') + '</small></div></div>';
    html += list.length ? '<div class="td-list" style="margin-top:14px">' + list.map(function (t) { return row(t, { noList: true }); }).join('') + addRow({}) + '</div>'
      : '<div class="td-empty">' + ART + '<h3>Your inbox is clear</h3><p>Anything you add without a list lands here. Try typing “Call the dentist tomorrow at 10am”.</p></div><div class="td-list" style="margin-top:18px">' + addRow({}) + '</div>';
    // A short inbox never leaves half the screen empty (15 December): everyday things, one tap each.
    if (list.length < 7) html += '<div class="td-sugg"><h2 class="ui-title3">Things people often need to do</h2><div class="td-sgrid">' + SUGG.slice(0, list.length ? 4 : 6).map(function (x, i) { return '<button class="td-stile" type="button" data-sg="' + i + '"><span class="c">' + icon(x[1]) + '</span><span class="l">' + x[0] + '</span></button>'; }).join('') + '</div></div>';
    $('#ib-body').innerHTML = html; wire('#ib-body');
    $$('#ib-body [data-sg]').forEach(function (b) { b.onclick = function () { var x = SUGG[+b.getAttribute('data-sg')]; S.tasks.push({ id: uid(), t: x[0], notes: '', due: null, time: null, pri: 4, list: null, rep: null, subs: [], done: null, star: false, at: Date.now() }); save(); renderAll(); UI.toast('Added to your inbox'); }; });
  }
  var SUGG = [['Do the laundry', 'shirt'], ['Food shop', 'cart'], ['Call someone', 'chat'], ['Tidy up', 'home'], ['Pay a bill', 'wallet'], ['Make a booking', 'calendar']];

  /* ---------- Upcoming: a week strip, then the days ahead ---------- */
  var UP = { from: null };
  function renderUpcoming() {
    var td = today(); if (!UP.from) UP.from = td;
    var start = S.set.week === 7 ? addDays(UP.from, -(parse(UP.from).getDay())) : addDays(UP.from, 1 - isoDay(UP.from)), strip = '';
    for (var i = 0; i < 7; i++) { var k = addDays(start, i), has = S.tasks.some(function (t) { return open(t) && t.due === k; }); strip += '<button type="button" class="td-wd' + (k === UP.from ? ' on' : '') + (k === td ? ' today' : '') + '" data-wd="' + k + '"' + (k < td ? ' data-past disabled' : '') + '><small>' + esc(parse(k).toLocaleDateString('en-GB', { weekday: 'short' })) + '</small><b>' + parse(k).getDate() + '</b><i class="' + (has ? '' : 'no') + '"></i></button>'; }
    var html = '<div class="td-top"><div><h1>Upcoming</h1><small>' + esc(parse(UP.from).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })) + '</small></div><button class="ui-roundbtn" type="button" id="up-cal" aria-label="Pick a day">' + icon('calendar') + '</button></div><div class="td-week" id="up-week">' + strip + '</div>';
    var over = S.tasks.filter(function (t) { return open(t) && t.due && t.due < td; }).sort(sortTasks);
    if (over.length && UP.from === td) html += '<div class="td-grp"><h3 class="over">Overdue</h3></div><div class="td-list">' + over.map(function (t) { return row(t); }).join('') + '</div>';
    for (var j = 0; j < 14; j++) {
      var d = addDays(UP.from < td ? td : UP.from, j), items = S.tasks.filter(function (t) { return open(t) && t.due === d; }).sort(sortTasks), n = daysBetween(td, d);
      var label = (n === 0 ? 'Today, ' : n === 1 ? 'Tomorrow, ' : '') + parse(d).toLocaleDateString('en-GB', n < 2 ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'short' });
      html += '<div class="td-grp"><h3>' + esc(label) + '</h3>' + (items.length ? '<span>' + items.length + '</span>' : '') + '</div><div class="td-list">' + items.map(function (t) { return row(t, { noDate: true }); }).join('') + addRow({ due: d }) + '</div>';
    }
    $('#up-body').innerHTML = html; wire('#up-body');
    $$('#up-week [data-wd]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-wd'); UP.from = k < td ? td : k; renderUpcoming(); }; });
    $('#up-cal').onclick = function () { pickDate({ due: UP.from, noTime: true, noNone: true }, function (v) { if (v.due) { UP.from = v.due < td ? td : v.due; renderUpcoming(); } }); };
    (function () { var w = $('#up-week'), x0 = null; w.onpointerdown = function (e) { x0 = e.clientX; }; w.onpointerup = function (e) { if (x0 == null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) { var nf = addDays(UP.from, dx < 0 ? 7 : -7); UP.from = nf < td ? td : nf; renderUpcoming(); } }; })();
  }

  /* ---------- Browse: search, the fixed places, your lists, your goal ---------- */
  var BQ = { q: '' };
  function renderBrowse() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'To Do'; });
    var td = today(), cnt = function (f) { return S.tasks.filter(function (t) { return open(t) && f(t); }).length; };
    var overN = cnt(function (t) { return t.due && t.due < td; }), todayN = cnt(function (t) { return t.due && t.due <= td; });
    var nav = function (id, ic, bg, t, n, hot) { return '<button type="button" class="td-nav" id="' + id + '"><span class="ic" style="background:' + bg + '">' + ic + '</span><span class="t">' + esc(t) + '</span><span class="n' + (hot ? ' hot' : '') + '">' + (n || '') + '</span>' + icon('forward', 'ui-chev') + '</button>'; };
    var html = '<div class="td-top"><div><h1 data-appname>' + esc(document.title || 'To Do') + '</h1></div><button class="ui-roundbtn" type="button" id="br-set" aria-label="Settings">' + icon('settings') + '</button></div>' +
      '<label class="ui-search td-search">' + icon('search') + '<input type="search" id="br-q" placeholder="Search tasks" value="' + esc(BQ.q) + '" autocomplete="off" enterkeyhint="search"></label>';
    if (BQ.q.trim()) {
      var q = BQ.q.trim().toLowerCase(), found = S.tasks.filter(function (t) { return (t.t + ' ' + (t.notes || '')).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0) || sortTasks(a, b); });
      html += found.length ? '<div class="td-list" style="margin-top:14px">' + found.slice(0, 80).map(function (t) { return row(t, { showInbox: true }); }).join('') + '</div>' : '<p style="margin:20px var(--side) 0;text-align:center;font:400 15px/20px var(--ui-font);color:var(--ink2)">Nothing matches “' + esc(BQ.q.trim()) + '”.</p>';
      $('#br-body').innerHTML = html; wire('#br-body'); wireBrowse(); return;
    }
    var tile = function (id, ic, bg, t, n) { return '<button type="button" class="td-tile" id="' + id + '" style="--c:' + bg + '"><span class="ic">' + ic + '</span><span class="n">' + (n || '') + '</span><span class="l">' + esc(t) + '</span></button>'; };
    html += '<div class="td-tiles">' + tile('br-td', '<b>' + new Date().getDate() + '</b>', '#058527', overN ? 'Today, ' + overN + ' overdue' : 'Today', todayN) + tile('br-up', icon('calendar'), 'var(--l4)', 'Upcoming', cnt(function (t) { return t.due && t.due > td; })) +
      tile('br-all', icon('list'), '#55575d', 'All', cnt(function () { return true; })) + tile('br-st', icon('starfill'), 'var(--star)', 'Starred', cnt(function (t) { return t.star; })) +
      tile('br-ib', icon('import'), 'var(--l1)', 'Inbox', cnt(function (t) { return !t.list; })) + tile('br-dn', icon('check'), 'var(--l7)', 'Completed', S.log.length) + '</div>';
    var urg = function (t) { return t.due && t.due <= addDays(td, 1); }, imp = function (t) { return (t.pri && t.pri <= 2) || t.star; };
    html += '<div class="td-card" id="br-mx">' + nav('br-mxn', icon('chart'), 'var(--p1)', 'Priority matrix', cnt(function (t) { return urg(t) && imp(t); })) + '</div>';
    html += '<div class="td-h"><h2>My lists</h2><button type="button" id="br-new">New list</button></div>';
    var lrow = function (l) { var all = S.tasks.filter(function (t) { return t.list === l.id; }), dn = all.filter(function (t) { return t.done; }).length, op = all.length - dn; return '<button type="button" class="td-nav" id="br-l-' + l.id + '"><span class="ic" style="background:' + lcol(l.col) + '">' + icon(l.ic || 'list') + '</span><span class="t">' + esc(l.name) + (dn ? '<small>' + (op ? dn + ' of ' + all.length + ' done' : 'All done') + '</small><span class="td-lp" style="--c:' + lcol(l.col) + '"><i style="width:' + Math.round(dn / all.length * 100) + '%"></i></span>' : all.length ? '' : '<small>Empty</small>') + '</span><span class="n">' + (op || '') + '</span>' + icon('forward', 'ui-chev') + '</button>'; };
    html += S.lists.length ? '<div class="td-card">' + S.lists.map(lrow).join('') + '</div>'
      : '<p style="margin:8px var(--side) 0;font:400 15px/20px var(--ui-font);color:var(--ink2)">Group tasks into lists, like Work, Home or Shopping.</p>';
    html += '<div class="td-card">' + nav('br-tpl', icon('copy'), 'var(--l5)', 'Start from a template', '') + '</div>';
    var dn = doneToday(), gd = goalDays();
    html += '<div class="td-h"><h2>Your goal</h2><button type="button" id="br-goal">Change</button></div><div class="td-card td-goal"><div class="ui-ring" id="br-ring"><div><b>' + (dn ? Math.min(dn, S.set.goal) + '/' + S.set.goal : S.set.goal) + '</b></div></div><div class="t"><b>' + (dn >= S.set.goal ? 'Goal reached today' : dn ? plural(S.set.goal - dn, 'more task') + ' for today’s goal' : 'Today’s goal is ' + plural(S.set.goal, 'task')) + '</b><small>' + (gd ? 'Reached on ' + gd + ' of the last 7 days' : 'Tick off your first task and it starts to fill') + '</small></div></div>';
    $('#br-body').innerHTML = html;
    UI.ring($('#br-ring'), S.set.goal ? Math.min(1, dn / S.set.goal) : 0, 64, 7);
    wireBrowse();
  }
  function wireBrowse() {
    var q = $('#br-q'); q.oninput = function () { BQ.q = q.value; var pos = q.selectionStart; renderBrowse(); var n = $('#br-q'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* fine */ } };
    $('#br-set').onclick = function () { renderSet(); UI.push('set'); };
    var go = function (id, fn) { var b = $('#' + id); if (b) b.onclick = fn; };
    go('br-ib', function () { tab('ib'); }); go('br-td', function () { tab('td'); }); go('br-up', function () { tab('up'); });
    go('br-st', function () { openList({ kind: 'starred' }); }); go('br-dn', function () { openList({ kind: 'done' }); });
    go('br-all', function () { openList({ kind: 'all' }); }); go('br-mxn', function () { openList({ kind: 'matrix' }); }); go('br-tpl', openTpl);
    go('br-new', function () { openListSheet(null); }); go('br-goal', function () { renderSet(); UI.push('set'); });
    S.lists.forEach(function (l) { go('br-l-' + l.id, function () { openList({ kind: 'list', id: l.id }); }); });
    wire('#br-body');
  }

  /* ---------- one list, in its own colour ---------- */
  var LV = null;
  function openList(v) { LV = v; renderList(); UI.push('ls'); }
  function renderList() {
    if (!LV) return;
    var l = LV.kind === 'list' ? listOf(LV.id) : null; if (LV.kind === 'list' && !l) { UI.pop(); return; }
    var bg = l ? lcol(l.col) : LV.kind === 'starred' ? 'var(--star)' : LV.kind === 'all' ? 'var(--ink)' : LV.kind === 'matrix' ? 'var(--p1)' : 'var(--l7)', name = l ? l.name : LV.kind === 'starred' ? 'Starred' : LV.kind === 'all' ? 'All' : LV.kind === 'matrix' ? 'Priority matrix' : 'Completed';
    var items = LV.kind === 'list' ? S.tasks.filter(function (t) { return t.list === l.id && open(t); }).sort(sortTasks) : LV.kind === 'starred' ? S.tasks.filter(function (t) { return t.star && open(t); }).sort(sortTasks) : LV.kind === 'all' || LV.kind === 'matrix' ? S.tasks.filter(open).sort(sortTasks) : [];
    var html = '<div class="td-band" style="background:' + bg + '"><div class="row"><button type="button" class="bk" id="ls-back">' + icon('back') + 'Browse</button><span class="acts">' + (LV.kind === 'done' ? '' : '<button type="button" class="more" id="ls-add" aria-label="Add a task">' + icon('add') + '</button>') + (l ? '<button type="button" class="more" id="ls-more" aria-label="List options">' + icon('more') + '</button>' : '') + '</span></div><h1>' + esc(name) + '</h1><small>' + (LV.kind === 'done' ? plural(S.log.length, 'task') + ' done' : plural(items.length, 'task')) + '</small></div>';
    var ready = function () { var ad = $('#ls-add'); if (ad) ad.onclick = function () { openQuick(l ? { list: l.id } : {}); }; };
    if (LV.kind === 'matrix') { $('#ls-body').innerHTML = html + matrixHtml(items); ready(); wireMatrix(); $('#ls-back').onclick = function () { UI.pop(); renderBrowse(); }; return; }
    if (LV.kind === 'all') {
      var groups = [{ n: 'Inbox', f: function (t) { return !t.list; }, list: null }].concat(S.lists.map(function (x) { return { n: x.name, f: function (t) { return t.list === x.id; }, list: x.id, c: lcol(x.col) }; }));
      html += items.length ? groups.map(function (g) { var its = items.filter(g.f); return its.length ? '<div class="td-grp"><h3>' + (g.c ? '<i class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px;background:' + g.c + '"></i>' : '') + esc(g.n) + '</h3><span>' + its.length + '</span></div><div class="td-list">' + its.map(function (t) { return row(t, { noList: true }); }).join('') + addRow({ list: g.list }) + '</div>' : ''; }).join('')
        : '<div class="td-empty">' + ART + '<h3>Nothing to do</h3><p>Every task you add, from every list, shows here.</p></div>';
      $('#ls-body').innerHTML = html; wire('#ls-body'); ready(); $('#ls-back').onclick = function () { UI.pop(); renderBrowse(); }; return;
    }
    if (LV.kind === 'done') {
      var wk = []; for (var wi = 6; wi >= 0; wi--) { var wd = addDays(today(), -wi); wk.push({ label: parse(wd).toLocaleDateString('en-GB', { weekday: 'narrow' }), v: S.log.filter(function (x) { return x.day === wd; }).length, cls: wi === 0 ? 'now' : '' }); }
      var wsum = wk.reduce(function (a, x) { return a + x.v; }, 0), wbest = wk.slice().sort(function (a, b) { return b.v - a.v; })[0];
      if (S.log.length) html += '<div class="td-wk"><p>' + plural(wsum, 'task') + ' done <span>in the last 7 days' + (wbest && wbest.v ? ', ' + wbest.v + ' on your best day' : '') + '</span></p><div id="ls-wk"></div></div>';
      var by = {}, order = []; S.log.slice().reverse().slice(0, 300).forEach(function (x) { if (!by[x.day]) { by[x.day] = []; order.push(x.day); } by[x.day].push(x); });
      html += order.length ? order.map(function (d) { var n = daysBetween(d, today()); return '<div class="td-grp"><h3>' + esc(n === 0 ? 'Today' : n === 1 ? 'Yesterday' : parse(d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })) + '</h3><span>' + by[d].length + '</span></div><div class="td-list">' + by[d].map(function (x) { var ll = listOf(x.list); return '<div class="td-row done" style="--pc:var(--ink3)"><span class="td-ck"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="bd"><b>' + esc(x.t) + '</b><span class="td-meta"><span>' + esc(new Date(x.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) + '</span>' + (ll ? '<span><i class="dot" style="background:' + lcol(ll.col) + '"></i>' + esc(ll.name) + '</span>' : '') + '</span></span><span></span></div>'; }).join('') + '</div>'; }).join('')
        : '<div class="td-empty"><p>Tasks you tick off show here.</p></div>';
    } else {
      if (l && l.secs && l.secs.length) {
        var known = {}; l.secs.forEach(function (x) { known[x.id] = 1; });
        var loose = items.filter(function (t) { return !t.sec || !known[t.sec]; });
        html += (loose.length ? '<div class="td-list" style="margin-top:14px">' + loose.map(function (t) { return row(t, { noList: true }); }).join('') + '</div>' : '') +
          l.secs.map(function (sc) { var its = items.filter(function (t) { return t.sec === sc.id; }); return '<div class="td-grp"><h3 class="sec">' + esc(sc.name) + '</h3><button type="button" class="secm" data-secm="' + sc.id + '" aria-label="Section options">' + icon('more') + '</button></div><div class="td-list">' + its.map(function (t) { return row(t, { noList: true }); }).join('') + addRow({ list: l.id, sec: sc.id }) + '</div>'; }).join('');
      } else html += items.length ? '<div class="td-list" style="margin-top:14px">' + items.map(function (t) { return row(t, { noList: LV.kind === 'list', showInbox: true }); }).join('') + (l ? addRow({ list: l.id }) : '') + '</div>'
        : '<div class="td-empty"><p>' + (l ? 'Nothing in ' + esc(l.name) + ' yet.' : 'Star a task to keep it here.') + '</p></div>' + (l ? '<div class="td-list" style="margin-top:18px">' + addRow({ list: l.id }) + '</div>' : '');
      if (l) { var fin = S.tasks.filter(function (t) { return t.list === l.id && t.done; }).sort(function (a, b) { return b.done - a.done; }); if (fin.length && S.set.showDone) html += '<button type="button" class="td-done-tg' + (SHOW.ldone ? ' open' : '') + '" id="ls-dtg">' + icon('forward') + 'Completed ' + fin.length + '</button>' + (SHOW.ldone ? '<div class="td-list" style="margin-top:8px">' + fin.slice(0, 50).map(function (t) { return row(t, { noList: true }); }).join('') + '</div>' : ''); }
    }
    $('#ls-body').innerHTML = html; wire('#ls-body'); ready();
    if ($('#ls-wk')) UI.bars($('#ls-wk'), { items: wk, goal: UI.on('goal') ? S.set.goal : 0, goalLabel: UI.on('goal') ? 'Goal' : '', height: 110 });
    $$('#ls-body [data-secm]').forEach(function (b) { b.onclick = function () { var sc = (l.secs || []).filter(function (x) { return x.id === b.getAttribute('data-secm'); })[0]; if (!sc) return; menu(sc.name, [{ i: 'edit', t: 'Rename section', on: function () { openSec(l, sc); } }, { i: 'delete', t: 'Delete section', danger: true, sub: 'Its tasks stay in ' + l.name, on: function () { delSec(l, sc); } }]); }; });
    $('#ls-back').onclick = function () { UI.pop(); renderBrowse(); };
    var tg = $('#ls-dtg'); if (tg) tg.onclick = function () { SHOW.ldone = !SHOW.ldone; renderList(); };
    var mo = $('#ls-more'); if (mo) mo.onclick = function () { menu(l.name, [{ i: 'edit', t: 'Edit list', on: function () { openListSheet(l); } }, { i: 'add', t: 'Add a section', sub: 'Like Before we go, or Packing', on: function () { openSec(l, null); } }, { i: 'delete', t: 'Delete list', danger: true, sub: 'Its tasks go to your inbox', on: function () { delList(l.id); } }]); };
  }
  function delList(id) {
    var i = -1; S.lists.forEach(function (l, k) { if (l.id === id) i = k; }); if (i < 0) return;
    var gone = S.lists.splice(i, 1)[0], moved = S.tasks.filter(function (t) { return t.list === id; }); moved.forEach(function (t) { t.list = null; });
    save(); UI.pop(); renderAll();
    UI.toast(gone.name + ' deleted', { undo: function () { S.lists.splice(i, 0, gone); moved.forEach(function (t) { t.list = id; }); save(); renderAll(); } });
  }

  /* ---------- sections inside a list ---------- */
  var SC = null;
  function openSec(l, sc) { if (!Array.isArray(l.secs)) l.secs = []; SC = { l: l, sc: sc }; $('#sc-t').textContent = sc ? 'Rename section' : 'New section'; $('#sc-n').value = sc ? sc.name : ''; UI.sheet('sh-sec'); setTimeout(function () { $('#sc-n').focus(); }, 360); }
  $('#sc-save').onclick = function () {
    var n = $('#sc-n').value.trim().slice(0, 30); if (!n) { UI.need('#sc-n', 'Give the section a name'); return; }
    if (SC.sc) SC.sc.name = n; else SC.l.secs.push({ id: uid(), name: n });
    save(); UI.close('sh-sec'); renderList(); UI.toast(SC.sc ? 'Renamed' : n + ' added');
  };
  $('#sc-n').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#sc-save').click(); } };
  function delSec(l, sc) {
    var i = l.secs.indexOf(sc), had = S.tasks.filter(function (t) { return t.list === l.id && t.sec === sc.id; });
    l.secs.splice(i, 1); had.forEach(function (t) { t.sec = null; }); save(); renderList();
    UI.toast(sc.name + ' deleted', { undo: function () { l.secs.splice(i, 0, sc); had.forEach(function (t) { t.sec = sc.id; }); save(); renderList(); } });
  }

  /* ---------- the priority matrix: urgent is due by tomorrow, important is priority 1 or 2, or starred ---------- */
  var MXQ = [['do', 'Do first', 'Urgent and important', 'var(--p1)'], ['plan', 'Plan it', 'Important, not urgent', 'var(--p2)'], ['quick', 'Quick ones', 'Urgent, not important', 'var(--p3)'], ['later', 'Later', 'Neither', 'var(--today)']];
  function quadOf(t) { var u = t.due && t.due <= addDays(today(), 1), i = (t.pri && t.pri <= 2) || t.star; return u && i ? 'do' : i ? 'plan' : u ? 'quick' : 'later'; }
  function matrixHtml(items) {
    return '<div class="td-mx">' + MXQ.map(function (q) {
      var its = items.filter(function (t) { return quadOf(t) === q[0]; });
      return '<div class="td-q" style="--c:' + q[3] + '"><div class="hd"><i></i><b>' + q[1] + '</b><span>' + its.length + '</span></div><div class="bdy">' +
        (its.length ? its.slice(0, 5).map(function (t) { var d = dueTxt(t); return '<div class="td-mxr"><button type="button" class="td-ck" data-ck="' + t.id + '" style="--pc:' + pcol(t.pri) + '" aria-label="Done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="bd" data-open="' + t.id + '"><b>' + esc(t.t) + '</b>' + (d ? '<small style="color:var(--' + (d.c === 'over' ? 'p1' : d.c || 'ink2') + ')">' + esc(d.t) + '</small>' : '') + '</button></div>'; }).join('') + (its.length > 5 ? '<div class="more">and ' + (its.length - 5) + ' more</div>' : '') : '<div class="none">' + q[2] + '. Nothing here.</div>') +
        '</div><button type="button" class="add" data-mxa="' + q[0] + '">' + icon('add') + 'Add</button></div>';
    }).join('') + '</div><p class="td-mxnote">Urgent means due by tomorrow. Important means priority 1 or 2, or starred.</p>';
  }
  function wireMatrix() {
    wire('#ls-body');
    $$('#ls-body [data-mxa]').forEach(function (b) { b.onclick = function () { var q = b.getAttribute('data-mxa'), td = today(); openQuick(q === 'do' ? { due: td, pri: 1 } : q === 'plan' ? { due: null, pri: 2 } : q === 'quick' ? { due: td } : { due: null }); }; });
  }

  /* ---------- templates: a ready list, ours to change ---------- */
  var TPL = [
    { name: 'Packing for a trip', ic: 'luggage', col: 4, secs: [['Clothes', ['Tops', 'Trousers or shorts', 'Underwear and socks', 'Something warm', 'Shoes', 'Pyjamas']], ['Wash bag', ['Toothbrush and toothpaste', 'Shampoo', 'Sun cream', 'Medicines']], ['Documents', ['Passport', 'Tickets', 'Bank card and some cash', 'Travel insurance']], ['Before you leave', ['Charge everything', 'Water the plants', 'Take the bins out', 'Lock up']]] },
    { name: 'Christmas', ic: 'gift', col: 0, secs: [['Presents', ['Make the present list', 'Order online in time', 'Wrapping paper and tape']], ['Food', ['Plan the big meal', 'Book a supermarket slot', 'Order the turkey or nut roast']], ['Around the house', ['Put the tree up', 'Write the cards', 'Post cards abroad early']]] },
    { name: 'Moving house', ic: 'home', col: 2, secs: [['A few weeks before', ['Get quotes from removal firms', 'Give notice on the old place', 'Start packing what you rarely use', 'Sort out the post redirect']], ['The week before', ['Tell the bank and the GP', 'Set up gas, electric and broadband', 'Defrost the freezer']], ['Moving day', ['Read the meters', 'Keep the kettle and mugs handy', 'Check every cupboard']], ['After', ['Register to vote', 'Update your address everywhere', 'Meet the neighbours']]] },
    { name: 'Weekly reset', ic: 'repeat', col: 1, weekly: true, tasks: ['Plan the week ahead', 'Clear your inbox', 'Do the laundry', 'Food shop', 'Tidy the desk', 'Pay any bills due'] },
    { name: 'Spring clean', ic: 'leaf', col: 2, secs: [['Kitchen', ['Clean the oven', 'Wipe the cupboards', 'Clear out the fridge']], ['Bathroom', ['Descale the shower', 'Wash the bath mat']], ['Everywhere', ['Wash the windows', 'Dust the skirting boards', 'Bag up things to give away']]] },
    { name: 'Looking for a job', ic: 'briefcase', col: 3, secs: [['Get ready', ['Update your CV', 'Tidy your online profile', 'Ask two people for references']], ['Applying', ['Make a list of places to apply', 'Write a cover letter to reuse', 'Send three applications this week']], ['Interviews', ['Practise common questions', 'Plan the journey', 'Send a thank you after']]] }
  ];
  function tplCount(x) { return x.tasks ? x.tasks.length : x.secs.reduce(function (a, s) { return a + s[1].length; }, 0); }
  function openTpl() {
    $('#tp-list').innerHTML = TPL.map(function (x, i) { return '<button type="button" class="td-tpl" data-tp="' + i + '" style="--c:' + lcol(x.col) + '"><span class="ic">' + icon(x.ic) + '</span><span><b>' + esc(x.name) + '</b><small>' + plural(tplCount(x), 'task') + (x.secs ? ' in ' + plural(x.secs.length, 'section') : ', every week') + '</small></span><span class="go">Use</span></button>'; }).join('');
    $$('#tp-list [data-tp]').forEach(function (b) { b.onclick = function () { useTpl(TPL[+b.getAttribute('data-tp')]); }; });
    UI.sheet('sh-tpl');
  }
  function useTpl(x) {
    var l = { id: uid(), name: x.name.slice(0, 30), col: x.col, ic: x.ic, secs: [] }, made = [], at = Date.now(), sunday = (function () { var d = today(); while (isoDay(d) !== 7) d = addDays(d, 1); return d; })();
    var mk = function (t, sec) { var o = { id: uid(), t: t, notes: '', due: null, time: null, pri: 4, list: l.id, sec: sec || null, rep: null, subs: [], done: null, star: false, at: at++ }; if (x.weekly) { o.due = sunday; o.rep = { kind: 'weekly', every: 1, days: [7] }; } made.push(o); };
    if (x.secs) x.secs.forEach(function (sc) { var s2 = { id: uid(), name: sc[0] }; l.secs.push(s2); sc[1].forEach(function (t) { mk(t, s2.id); }); }); else x.tasks.forEach(function (t) { mk(t); });
    S.lists.push(l); made.forEach(function (t) { S.tasks.push(t); }); save(); UI.close('sh-tpl'); renderAll();
    setTimeout(function () { openList({ kind: 'list', id: l.id }); }, 300);
    UI.toast(x.name + ' added', { undo: function () { S.lists.splice(S.lists.indexOf(l), 1); S.tasks = S.tasks.filter(function (t) { return t.list !== l.id; }); save(); if (UI.top() === 'ls') UI.pop(); renderAll(); } });
  }
  var LS = null;
  var LICONS = ['list', 'briefcase', 'home', 'cart', 'heart', 'book', 'people', 'dumbbell', 'star', 'luggage', 'gift', 'leaf', 'music', 'pen', 'target', 'calendar'];
  function openListSheet(l) {
    LS = l ? { id: l.id, name: l.name, col: l.col, ic: l.ic || 'list' } : { id: null, name: '', col: S.lists.length % 8, ic: 'list' };
    $('#li-t').textContent = l ? 'Edit list' : 'New list';
    var draw = function () {
      $('#li-body').innerHTML = '<input enterkeyhint="done" class="ui-input" id="li-n" maxlength="30" placeholder="Like Work, Home or Shopping" value="' + esc(LS.name) + '" autocomplete="off" style="height:50px;font:600 18px/24px var(--ui-font)" aria-label="List name">' +
        '<div class="td-cols">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<button type="button" data-c="' + i + '" class="' + (LS.col === i ? 'on' : '') + '" style="background:' + lcol(i) + '" aria-label="Colour ' + (i + 1) + '"></button>'; }).join('') + '</div>' +
        '<div class="ui-chips" style="margin-top:14px">' + LICONS.map(function (k) { return '<button type="button" class="ui-chip' + (LS.ic === k ? ' on' : '') + '" data-li="' + k + '" style="width:44px;padding:0;justify-content:center" aria-label="' + k + '">' + icon(k, 'sm') + '</button>'; }).join('') + '</div><div style="height:16px"></div>';
      $$('#li-body [data-c]').forEach(function (b) { b.onclick = function () { LS.name = $('#li-n').value; LS.col = +b.getAttribute('data-c'); draw(); }; });
      $$('#li-body [data-li]').forEach(function (b) { b.onclick = function () { LS.name = $('#li-n').value; LS.ic = b.getAttribute('data-li'); draw(); }; });
    };
    draw(); UI.sheet('sh-list'); if (!l) setTimeout(function () { $('#li-n').focus(); }, 380);
  }
  $('#li-save').onclick = function () {
    var n = ($('#li-n').value || '').trim().slice(0, 30); if (!n) { UI.need('#li-n'); return; }
    if (LS.id) { var l = listOf(LS.id); if (l) { l.name = n; l.col = LS.col; l.ic = LS.ic; } } else S.lists.push({ id: uid(), name: n, col: LS.col, ic: LS.ic, secs: [] });
    save(); UI.close('sh-list'); renderAll(); if (UI.top() === 'ls') renderList();
  };

  /* ---------- quick add ---------- */
  var QA = null;
  function openQuick(def) {
    def = def || {};
    // what the screen suggests (Today, a day in Upcoming, a list) is a default: words typed in the line win over it, a pick from the pills wins over both
    QA = { sec: def.sec || null, secList: def.list || null, t: '', n: '', due: def.due !== undefined ? def.due : (UI.top() === 'td' ? today() : null), time: null, pri: null, list: def.list === undefined ? (LV && UI.top() === 'ls' && LV.kind === 'list' ? LV.id : null) : def.list, rep: null, star: UI.top() === 'ls' && LV && LV.kind === 'starred', m: {} };
    if (def.pri) QA.pri = def.pri;
    drawQuick(); UI.sheet('sh-qa');
    setTimeout(function () { var i = $('#qa-t'); if (i) i.focus(); }, 380);
  }
  function quickState() {
    var p = readQuick(QA.t || '');
    return { t: p.t, due: QA.m.due ? QA.due : p.due || QA.due, time: QA.m.time ? QA.time : p.time || null, pri: QA.m.pri ? QA.pri : p.pri || QA.pri, list: QA.m.list ? QA.list : p.list || QA.list, newList: QA.m.list ? null : p.newList, rep: QA.m.rep ? QA.rep : p.rep || QA.rep };
  }
  function drawQuick() {
    $('#qa-body').innerHTML = '<div class="td-qa"><textarea class="t" id="qa-t" rows="1" maxlength="200" placeholder="Call Mum tomorrow at 5pm p1" autocomplete="off" enterkeyhint="send" aria-label="Task">' + esc(QA.t) + '</textarea><input enterkeyhint="done" class="n" id="qa-n" maxlength="300" placeholder="Description" autocomplete="off" value="' + esc(QA.n) + '" aria-label="Description">' +
      '<div class="got" id="qa-got"></div><div class="bar"><span class="sp td-hint" id="qa-hint">Type a day, a time, p1 to p3 for priority, # for a list</span><button type="button" class="send" id="qa-go" aria-label="Add task" disabled>' + icon('forward') + '</button></div></div>';
    var t = $('#qa-t'), n = $('#qa-n');
    var fit = function () { t.style.height = 'auto'; var h = Math.max(28, t.scrollHeight); t.style.height = Math.min(h, 76) + 'px'; t.style.overflowY = h > 76 ? 'auto' : 'hidden'; };
    t.oninput = function () { if (/\\n/.test(t.value)) t.value = t.value.replace(/\\s*\\n+\\s*/g, ' '); QA.t = t.value; fit(); pills(); };
    fit();
    n.oninput = function () { QA.n = n.value; };
    t.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); addQuick(); } };
    $('#qa-go').onclick = addQuick;
    pills();
  }
  function pills() {
    var q = quickState(), d = q.due ? dueTxt({ due: q.due, time: q.time }) : null, l = listOf(q.list);
    $('#qa-got').innerHTML =
      '<button type="button" class="td-pill' + (d ? ' on' : '') + '" id="qa-d" style="' + (d ? 'color:var(--' + (d.c === 'over' ? 'p1' : d.c || 'ink2') + ')' : '') + '">' + icon('calendar') + esc(d ? d.t : 'Date') + (q.rep ? ' ' + icon('repeat') : '') + '</button>' +
      '<button type="button" class="td-pill' + (q.pri && q.pri < 4 ? ' on' : '') + '" id="qa-p" style="' + (q.pri && q.pri < 4 ? 'color:' + ptx(q.pri) : '') + '">' + icon('flame') + (q.pri && q.pri < 4 ? 'P' + q.pri : 'Priority') + '</button>' +
      '<button type="button" class="td-pill' + (l || q.newList ? ' on' : '') + '" id="qa-l">' + (l ? '<i class="dot" style="width:8px;height:8px;border-radius:50%;background:' + lcol(l.col) + '"></i>' + esc(l.name) : q.newList ? icon('add') + 'New list ' + esc(q.newList) : icon('import') + 'Inbox') + '</button>';
    $('#qa-go').disabled = !q.t;
    $('#qa-d').onclick = function () { pickDate({ due: q.due, time: q.time, rep: q.rep }, function (v) { QA.due = v.due; QA.time = v.time; QA.rep = v.rep; QA.m.due = true; QA.m.time = true; QA.m.rep = true; pills(); }); };
    $('#qa-p').onclick = function () { menu('Priority', [1, 2, 3, 4].map(function (p) { return { i: 'flame', color: pcol(p), t: p === 4 ? 'No priority' : 'Priority ' + p, on2: (q.pri || 4) === p, now: true, on: function () { QA.pri = p; QA.m.pri = true; pills(); } }; })); };
    $('#qa-l').onclick = function () { menu('Move to', [{ i: 'import', t: 'Inbox', on2: !q.list, now: true, on: function () { QA.list = null; QA.m.list = true; pills(); } }].concat(S.lists.map(function (l2) { return { i: l2.ic || 'list', color: lcol(l2.col), t: l2.name, on2: q.list === l2.id, now: true, on: function () { QA.list = l2.id; QA.m.list = true; pills(); } }; }))); };
  }
  function addQuick() {
    var q = quickState(); if (!q.t) { shake($('#qa-t')); return; }
    if (!q.list && q.newList) { var nl = { id: uid(), name: q.newList.slice(0, 30), col: S.lists.length % 8, ic: 'list' }; S.lists.push(nl); q.list = nl.id; }
    var t = { id: uid(), t: q.t.slice(0, 200), notes: (QA.n || '').trim().slice(0, 1000), due: q.due || null, time: q.due ? q.time : null, pri: q.pri || 4, list: q.list || null, sec: QA.sec && q.list === QA.secList ? QA.sec : null, rep: q.due ? q.rep : null, subs: [], done: null, star: !!QA.star, at: Date.now() };
    S.tasks.push(t); save(); renderAll(); if (UI.top() === 'ls') renderList();
    var where = t.due ? (dueTxt(t) || {}).t : listOf(t.list) ? listOf(t.list).name : 'Inbox';
    UI.toast('Added to ' + where);
    QA.t = ''; QA.n = ''; QA.time = null; QA.pri = null; QA.rep = null; QA.m.pri = false; QA.m.rep = false; QA.m.time = false;
    drawQuick(); setTimeout(function () { var i = $('#qa-t'); if (i) i.focus(); }, 30);
  }

  /* ---------- a day (and a time, and a repeat) ---------- */
  var DT = null;
  function pickDate(v, cb) {
    DT = { due: v.due || null, time: v.time || null, rep: v.rep || null, cb: cb, m: parse((v.due || today()).slice(0, 7) + '-01'), noTime: v.noTime, noNone: v.noNone };
    drawDate(); UI.sheet('sh-date', { onClose: function () { if (DT && DT.cb) { var f = DT.cb; DT.cb = null; f({ due: DT.due, time: DT.due ? DT.time : null, rep: DT.due ? DT.rep : null }); } } });
  }
  function drawDate() {
    var td = today(), sat = (function () { var x = td; while (isoDay(x) !== 6) x = addDays(x, 1); return x; })(), mon = (function () { var x = addDays(td, 1); while (isoDay(x) !== 1) x = addDays(x, 1); return x; })();
    var opts = [['Today', td, 'today'], ['Tomorrow', addDays(td, 1), 'soon'], ['This weekend', sat, 'week'], ['Next week', mon, '']];
    $('#dt-body').innerHTML = '<div class="ui-list" style="margin-top:0">' + opts.map(function (o) { return '<button type="button" class="ui-row" data-dq="' + o[1] + '"><span class="ui-row-icon" style="color:var(--' + (o[2] || 'ink2') + ')">' + icon('calendar') + '</span><span class="ui-row-main"><span class="ui-row-title">' + o[0] + '</span></span><span class="ui-row-value">' + esc(parse(o[1]).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })) + '</span>' + (DT.due === o[1] ? icon('check') : '') + '</button>'; }).join('') +
      (DT.noNone ? '' : '<button type="button" class="ui-row" data-dq=""><span class="ui-row-icon">' + icon('x') + '</span><span class="ui-row-main"><span class="ui-row-title">No date</span></span>' + (!DT.due ? icon('check') : '') + '</button>') + '</div>' +
      '<div id="dt-cal" style="margin-top:14px"></div>' +
      (DT.noTime ? '' : '<div class="ui-list" style="margin-top:12px"><label class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('clock') + '</span><span class="ui-row-main"><span class="ui-row-title">Time</span></span><input type="time" id="dt-time" value="' + esc(DT.time || '') + '" style="border:0;background:var(--fill);border-radius:8px;padding:6px 8px;font:500 16px var(--ui-font);color:var(--ink)"></label>' +
        '<button type="button" class="ui-row" id="dt-rep"><span class="ui-row-icon">' + icon('repeat') + '</span><span class="ui-row-main"><span class="ui-row-title">Repeat</span>' + (repTxt(DT.rep).length > 16 ? '<span class="ui-row-sub">' + esc(repTxt(DT.rep)) + '</span>' : '') + '</span>' + (repTxt(DT.rep).length > 16 ? '' : '<span class="ui-row-value">' + esc(repTxt(DT.rep) || 'Never') + '</span>') + icon('forward', 'ui-chev') + '</button></div>') + '<div style="height:16px"></div>';
    UI.calendar($('#dt-cal'), { month: DT.m, future: true, tapFuture: true, sel: DT.due, onTap: function (k) { DT.due = k; DT.m = parse(k.slice(0, 7) + '-01'); drawDate(); } });
    $$('#dt-body [data-dq]').forEach(function (b) { b.onclick = function () { DT.due = b.getAttribute('data-dq') || null; UI.close('sh-date'); }; });
    var tm = $('#dt-time'); if (tm) tm.onchange = function () { DT.time = tm.value || null; if (!DT.due) DT.due = today(); };
    var rp = $('#dt-rep'); if (rp) rp.onclick = function () {
      var base = DT.due || today(), wd = parse(base).toLocaleDateString('en-GB', { weekday: 'long' });
      var presets = [[null, 'Never'], [{ kind: 'daily', every: 1 }, 'Every day'], [{ kind: 'weekdays', every: 1 }, 'Every weekday'], [{ kind: 'weekly', every: 1, days: [isoDay(base)] }, 'Every week on ' + wd], [{ kind: 'monthly', every: 1 }, 'Every month on the ' + parse(base).getDate() + ordinal(parse(base).getDate())], [{ kind: 'yearly', every: 1 }, 'Every year']];
      var mine = !presets.some(function (o) { return JSON.stringify(DT.rep) === JSON.stringify(o[0]); });
      menu('Repeat', presets.map(function (o) { return { i: 'repeat', t: o[1], on2: JSON.stringify(DT.rep) === JSON.stringify(o[0]), now: true, on: function () { DT.rep = o[0]; if (o[0] && !DT.due) DT.due = today(); drawDate(); } }; }).concat([{ i: 'edit', t: 'Custom', sub: mine ? repTxt(DT.rep) : 'Every few days, weeks or months, or on chosen days', on2: mine, on: openRep }]));
    };
  }
  // a repeat of their own: every so many days, weeks, months or years, and for weeks, which days
  var RP = null;
  function openRep() {
    var base = DT.due || today(), r = DT.rep || { kind: 'weekly', every: 1, days: [isoDay(base)] };
    RP = { kind: r.kind === 'weekdays' ? 'weekly' : r.kind, every: Math.max(1, r.every || 1), days: r.kind === 'weekdays' ? [1, 2, 3, 4, 5] : r.days && r.days.length ? r.days.slice() : [isoDay(base)] };
    drawRep(); UI.sheet('sh-rep');
  }
  var repOf = function () { var r = { kind: RP.kind, every: RP.every }; if (RP.kind === 'weekly') r.days = RP.days.slice().sort(); return r; };
  function drawRep() {
    var units = [['daily', 'Day', 'Days'], ['weekly', 'Week', 'Weeks'], ['monthly', 'Month', 'Months'], ['yearly', 'Year', 'Years']], dayName = function (d) { return parse(addDays('2026-01-05', d - 1)).toLocaleDateString('en-GB', { weekday: 'long' }); };
    $('#rp-body').innerHTML = '<div class="td-rp-every"><span>Every</span><span class="ui-stepper"><button type="button" id="rp-m" aria-label="Fewer">' + icon('minus') + '</button><span id="rp-n">' + RP.every + '</span><button type="button" id="rp-p" aria-label="More">' + icon('add') + '</button></span></div>' +
      '<div class="ui-seg" style="margin-top:14px">' + units.map(function (u) { return '<button type="button" data-u="' + u[0] + '" class="' + (u[0] === RP.kind ? 'on' : '') + '">' + (RP.every === 1 ? u[1] : u[2]) + '</button>'; }).join('') + '</div>' +
      (RP.kind === 'weekly' ? '<div class="td-rp-days">' + [1, 2, 3, 4, 5, 6, 7].map(function (d) { return '<button type="button" data-d="' + d + '" class="' + (RP.days.indexOf(d) >= 0 ? 'on' : '') + '" aria-label="' + dayName(d) + '" aria-pressed="' + (RP.days.indexOf(d) >= 0) + '">' + dayName(d).charAt(0) + '</button>'; }).join('') + '</div>' : '') +
      '<p class="td-rp-say">' + esc(repTxt(repOf())) + '</p>';
    $('#rp-m').onclick = function () { if (RP.every > 1) { RP.every--; drawRep(); } };
    $('#rp-p').onclick = function () { if (RP.every < 99) { RP.every++; drawRep(); } };
    $$('#rp-body [data-u]').forEach(function (b) { b.onclick = function () { RP.kind = b.getAttribute('data-u'); drawRep(); }; });
    $$('#rp-body [data-d]').forEach(function (b) { b.onclick = function () { var d = +b.getAttribute('data-d'), i = RP.days.indexOf(d); if (i >= 0) { if (RP.days.length === 1) { shake(b); return; } RP.days.splice(i, 1); } else RP.days.push(d); drawRep(); }; });
  }
  $('#rp-done').onclick = function () {
    var r = repOf(); DT.rep = r; if (!DT.due) DT.due = today();
    if (r.kind === 'weekly' && r.days.indexOf(isoDay(DT.due)) < 0) { var x = DT.due; while (r.days.indexOf(isoDay(x)) < 0) x = addDays(x, 1); DT.due = x; }
    UI.close('sh-rep'); drawDate();
  };
  var ordinal = function (n) { return n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'; };

  /* ---------- a task: everything about it, changed as you go ---------- */
  var TV = null;
  function openTask(id) {
    var t = taskOf(id); if (!t) return; TV = { id: id };
    drawTask(); UI.sheet('sh-task', { onClose: function () { TV = null; renderAll(); if (UI.top() === 'ls') renderList(); } });
  }
  function drawTask() {
    var t = taskOf(TV && TV.id); if (!t) { UI.close('sh-task'); return; }
    var d = dueTxt(t), l = listOf(t.list);
    $('#tk-t').textContent = l ? l.name : 'Inbox';
    $('#tk-more').innerHTML = icon('more');
    $('#tk-body').innerHTML = '<div class="td-dt"><div style="display:flex;gap:12px;align-items:flex-start"><button type="button" class="td-ck" id="tk-ck" style="--pc:' + pcol(t.pri) + ';margin-top:4px;flex:none' + (t.done ? ';background:' + pcol(t.pri) : '') + '" aria-label="Done"><svg viewBox="0 0 24 24" aria-hidden="true" style="' + (t.done ? 'opacity:1;color:#fff' : '') + '"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<textarea class="t" id="tk-name" rows="1" maxlength="200" aria-label="Task">' + esc(t.t) + '</textarea></div>' +
      '<textarea class="n" id="tk-notes" rows="2" maxlength="1000" placeholder="Description" aria-label="Description">' + esc(t.notes || '') + '</textarea>' +
      '<div class="ui-list">' +
      '<button type="button" class="ui-row" id="tk-date"><span class="ui-row-icon" style="color:var(--' + (d ? (d.c === 'over' ? 'p1' : d.c || 'ink2') : 'ink2') + ')">' + icon('calendar') + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(d ? d.t : 'Date') + '</span>' + (t.rep ? '<span class="ui-row-sub">' + esc(repTxt(t.rep)) + '</span>' : '') + '</span>' + icon('forward', 'ui-chev') + '</button>' +
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon" style="color:' + pcol(t.pri) + '">' + icon('flame') + '</span><span class="ui-row-main"><span class="ui-row-title td-pri-l">Priority</span></span><span class="td-pri">' + [1, 2, 3, 4].map(function (p) { return '<button type="button" data-pr="' + p + '" class="' + ((t.pri || 4) === p ? 'on' : '') + '" style="color:' + pcol(p) + '" aria-label="' + (p === 4 ? 'No priority' : 'Priority ' + p) + '">' + (p === 4 ? '<b style="font:600 12px/1 var(--ui-font);color:var(--ink2)">None</b>' : '<b style="font:700 13px/1 var(--ui-font);color:' + ptx(p) + '">P' + p + '</b>') + '</button>'; }).join('') + '</span></div>' +
      '<button type="button" class="ui-row" id="tk-list"><span class="ui-row-icon">' + (l ? '<i style="display:block;width:12px;height:12px;border-radius:50%;background:' + lcol(l.col) + '"></i>' : icon('import')) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(l ? l.name : 'Inbox') + '</span></span>' + icon('forward', 'ui-chev') + '</button>' + (l && l.secs && l.secs.length ? '<button type="button" class="ui-row" id="tk-sec"><span class="ui-row-icon">' + icon('list') + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc((l.secs.filter(function (x) { return x.id === t.sec; })[0] || { name: 'No section' }).name) + '</span><span class="ui-row-sub">Section</span></span>' + icon('forward', 'ui-chev') + '</button>' : '') + '</div>' +
      '<div class="td-steps" style="margin-top:20px"><div style="font:600 13px/17px var(--ui-font);color:var(--ink2)">Steps</div><div id="tk-subs">' + (t.subs || []).map(function (x, i) { return '<div class="td-sub' + (x.done ? ' done' : '') + '"><button type="button" class="td-ck" data-sk="' + i + '" aria-label="Done"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><span>' + esc(x.t) + '</span><button type="button" data-sx="' + i + '" aria-label="Remove step" style="color:var(--ink3)">' + icon('x', 'sm') + '</button></div>'; }).join('') +
      '<div class="td-sub"><span style="flex:none;width:24px;display:grid;place-items:center;color:var(--accent)">' + icon('add', 'sm') + '</span><input id="tk-sub" maxlength="120" placeholder="Add a step" enterkeyhint="done" aria-label="Add a step"></div></div></div>' +
      (host && host.photo ? '<div id="tk-ph"><div style="margin-top:20px;font:600 13px/17px var(--ui-font);color:var(--ink2)">Photos</div><div class="td-phs">' + (t.photos || []).map(function (u, i) { return '<button type="button" data-phv="' + i + '" style="background-image:url(' + esc(u) + ')" aria-label="Photo ' + (i + 1) + '"></button>'; }).join('') + ((t.photos || []).length < 3 ? '<button type="button" class="add" id="tk-phadd">' + icon('camera') + 'Add</button>' : '') + '</div></div>' : '') +
      '<p style="margin:18px 0 0;font:400 13px/18px var(--ui-font);color:var(--ink3)">Added ' + esc(new Date(t.at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })) + '</p><div style="height:28px"></div></div>';
    var name = $('#tk-name'), notes = $('#tk-notes');
    var grow = function (el) { el.style.height = 'auto'; if (el.scrollHeight) el.style.height = el.scrollHeight + 'px'; }; grow(name); grow(notes);
    name.oninput = function () { grow(name); var v = name.value.replace(/\\n/g, ' ').trim(); if (v) { t.t = v.slice(0, 200); save(); } };
    name.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); name.blur(); } };
    notes.oninput = function () { grow(notes); t.notes = notes.value.slice(0, 1000); save(); };
    $('#tk-ck').onclick = function () { var id = t.id; UI.close('sh-task'); setTimeout(function () { complete(id, null); }, 220); };
    $('#tk-date').onclick = function () { pickDate({ due: t.due, time: t.time, rep: t.rep }, function (v) { t.due = v.due; t.time = v.time; t.rep = v.rep; save(); drawTask(); }); };
    $$('#tk-body [data-pr]').forEach(function (b) { b.onclick = function () { t.pri = +b.getAttribute('data-pr'); save(); drawTask(); }; });
    $('#tk-list').onclick = function () { menu('Move to', [{ i: 'import', t: 'Inbox', on2: !t.list, now: true, on: function () { t.list = null; t.sec = null; save(); drawTask(); } }].concat(S.lists.map(function (l2) { return { i: l2.ic || 'list', color: lcol(l2.col), t: l2.name, on2: t.list === l2.id, now: true, on: function () { if (t.list !== l2.id) t.sec = null; t.list = l2.id; save(); drawTask(); } }; }))); };
    var ts = $('#tk-sec'); if (ts) ts.onclick = function () { menu('Section', [{ i: 'list', t: 'No section', on2: !t.sec, now: true, on: function () { t.sec = null; save(); drawTask(); } }].concat(l.secs.map(function (x) { return { i: 'list', t: x.name, on2: t.sec === x.id, now: true, on: function () { t.sec = x.id; save(); drawTask(); } }; }))); };
    var pa = $('#tk-phadd'); if (pa) pa.onclick = async function () { var ph = null; try { ph = await host.photo(); } catch (e) { ph = null; } if (!ph || !ph.thumb) return; var used = S.tasks.reduce(function (a, x) { return a + (x.photos || []).reduce(function (b, u) { return b + u.length; }, 0); }, 0); if (used + ph.thumb.length > 1800000) { UI.toast('Photos are full. Remove one from another task first.'); return; } t.photos = (t.photos || []).concat([ph.thumb]).slice(0, 3); save(); drawTask(); };
    $$('#tk-body [data-phv]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-phv'); menu('Photo', [{ i: 'delete', t: 'Remove photo', danger: true, now: true, on: function () { var u = t.photos.splice(i, 1)[0]; save(); drawTask(); UI.toast('Photo removed', { undo: function () { t.photos.splice(i, 0, u); save(); drawTask(); } }); } }]); }; });
    $$('#tk-subs [data-sk]').forEach(function (b) { b.onclick = function () { var x = t.subs[+b.getAttribute('data-sk')]; x.done = !x.done; save(); drawTask(); }; });
    $$('#tk-subs [data-sx]').forEach(function (b) { b.onclick = function () { t.subs.splice(+b.getAttribute('data-sx'), 1); save(); drawTask(); }; });
    var sub = $('#tk-sub'); sub.onkeydown = function (e) { if (e.key === 'Enter') { var v = sub.value.trim(); if (!v) return; t.subs = t.subs || []; t.subs.push({ id: uid(), t: v.slice(0, 120), done: false }); save(); drawTask(); setTimeout(function () { var x = $('#tk-sub'); if (x) x.focus(); }, 30); } };
    $('#tk-more').onclick = function () { menu(t.t, [{ i: t.star ? 'starfill' : 'star', t: t.star ? 'Unstar' : 'Star', now: true, on: function () { t.star = !t.star; save(); drawTask(); } }, { i: 'copy', t: 'Duplicate', on: function () { var c = clone(t); c.id = uid(); c.at = Date.now(); c.done = null; S.tasks.push(c); save(); UI.toast('Duplicated'); } }, { i: 'delete', t: 'Delete task', danger: true, on: function () { delTask(t.id); } }]); };
  }

  /* ---------- Settings ---------- */
  function renderSet() {
    $('#set-body').innerHTML = '<div class="td-top"><div><h1>Settings</h1></div></div><div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Productivity</h3></div><div class="ui-list">' +
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('target') + '</span><span class="ui-row-main"><span class="ui-row-title">Daily goal</span><span class="ui-row-sub">' + plural(S.set.goal, 'task') + ' a day</span></span><span class="ui-stepper"><button type="button" id="s-g-" aria-label="Fewer">' + icon('minus', 'sm') + '</button><button type="button" id="s-gp" aria-label="More">' + icon('add', 'sm') + '</button></span></div>' +
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('check') + '</span><span class="ui-row-main"><span class="ui-row-title">Show completed tasks</span></span><button class="ui-switch" type="button" role="switch" id="s-done" aria-checked="' + !!S.set.showDone + '" aria-label="Show completed tasks"></button></div>' +
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('calendar') + '</span><span class="ui-row-main"><span class="ui-row-title">Week starts on</span></span><span class="ui-seg" id="s-wk" style="width:150px"><button type="button" data-v="1"' + (S.set.week !== 7 ? ' class="on"' : '') + '>Monday</button><button type="button" data-v="7"' + (S.set.week === 7 ? ' class="on"' : '') + '>Sunday</button></span></div></div></div>' +
      '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your tasks</h3></div><div class="ui-list">' +
      (canImport() ? '<button type="button" class="ui-row" id="s-imp"><span class="ui-row-icon">' + icon('import') + '</span><span class="ui-row-main"><span class="ui-row-title">Bring in tasks</span><span class="ui-row-sub">From another app or a spreadsheet</span></span>' + icon('forward', 'ui-chev') + '</button>' : '') +
      '<button type="button" class="ui-row" id="s-copy"><span class="ui-row-icon">' + icon('copy') + '</span><span class="ui-row-main"><span class="ui-row-title">Copy your tasks</span><span class="ui-row-sub">As text, to paste anywhere</span></span>' + icon('forward', 'ui-chev') + '</button>' +
      '<button type="button" class="ui-row" id="s-wipe"><span class="ui-row-icon" style="color:var(--bad)">' + icon('delete') + '</span><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button></div>' +
      '<p class="ui-section-foot ui-footnote">Everything stays on this phone.</p></div>';
    $('#s-g-').onclick = function () { S.set.goal = Math.max(1, S.set.goal - 1); save(); renderSet(); };
    $('#s-gp').onclick = function () { S.set.goal = Math.min(30, S.set.goal + 1); save(); renderSet(); };
    $('#s-done').onclick = function () { S.set.showDone = !S.set.showDone; UI.sw(this, S.set.showDone); save(); };
    $$('#s-wk button').forEach(function (b) { b.onclick = function () { S.set.week = +b.getAttribute('data-v'); save(); renderSet(); }; });
    var imp = $('#s-imp'); if (imp) imp.onclick = importTasks;
    $('#s-copy').onclick = function () {
      var lines = [], groups = [{ n: 'Inbox', f: function (t) { return !t.list; } }].concat(S.lists.map(function (l) { return { n: l.name, f: function (t) { return t.list === l.id; } }; }));
      groups.forEach(function (g) { var ts = S.tasks.filter(function (t) { return open(t) && g.f(t); }).sort(sortTasks); if (!ts.length) return; lines.push(g.n); ts.forEach(function (t) { var d = dueTxt(t); lines.push('- [ ] ' + t.t + (d ? ' (' + d.t + ')' : '') + (t.pri < 4 ? ' p' + t.pri : '')); (t.subs || []).forEach(function (x) { lines.push('    - [' + (x.done ? 'x' : ' ') + '] ' + x.t); }); }); lines.push(''); });
      $('#tx-text').value = lines.join('\\n') || 'No tasks yet.'; UI.sheet('sh-text');
    };
    $('#s-wipe').onclick = function () { menu('Delete every task and list?', [{ i: 'delete', t: 'Delete everything', danger: true, sub: 'You can undo it straight after', on: function () { var keep = clone(S); S.tasks = []; S.lists = []; S.log = []; save(); renderAll(); UI.toast('Deleted', { undo: function () { S = keep; save(); renderAll(); }, ms: 6000 }); } }]); };
  }
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { if (!ok) UI.toast('Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };

  /* ---------- bringing tasks in ---------- */
  var canImport = function () { return !!(host && typeof host.importRows === 'function'); };
  var FIELDS = [
    { id: 'title', label: 'Task', type: 'text', need: true, hints: ['content', 'task', 'title', 'name', 'to do', 'todo', 'item'] },
    { id: 'due', label: 'Due date', type: 'date', need: false, hints: ['date', 'due', 'due date', 'deadline', 'when'] },
    { id: 'list', label: 'List', type: 'text', need: false, hints: ['project', 'list', 'section', 'folder', 'category'] },
    { id: 'priority', label: 'Priority', type: 'text', need: false, hints: ['priority', 'importance'] },
    { id: 'notes', label: 'Notes', type: 'text', need: false, hints: ['description', 'notes', 'note', 'details'] }
  ];
  function addRows(rows) {
    var n = 0, have = {}; S.tasks.forEach(function (t) { have[t.t.toLowerCase() + '|' + (t.due || '')] = 1; });
    (rows || []).slice(0, 3000).forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var keys = Object.keys(r), pick = function (re, not) { var k = keys.filter(function (x) { return re.test(x) && !(not && not.test(x)); })[0]; return k == null ? null : r[k]; };
      var title = String(pick(/title|task|content|name|todo|item|what/i, /list|project|note|desc/i) || '').replace(/\\s+/g, ' ').trim().slice(0, 200); if (!title) return;
      var dv = String(pick(/due|date|when|deadline/i) || ''), due = /^\\d{4}-\\d{2}-\\d{2}/.test(dv) ? dv.slice(0, 10) : null, time = dv.length >= 16 && /T\\d{2}:\\d{2}/.test(dv) ? dv.slice(11, 16) : null;
      if (have[title.toLowerCase() + '|' + (due || '')]) return;
      var ln = String(pick(/list|project|section|folder|categ/i) || '').trim().slice(0, 30), list = null;
      if (ln && !/^inbox$/i.test(ln)) { var l = S.lists.filter(function (x) { return x.name.toLowerCase() === ln.toLowerCase(); })[0]; if (!l) { l = { id: uid(), name: ln, col: S.lists.length % 8, ic: 'list' }; S.lists.push(l); } list = l.id; }
      var pv = String(pick(/prior|import/i) || ''), pri = /1|urgent|high/i.test(pv) ? 1 : /2|med/i.test(pv) ? 2 : /3|low/i.test(pv) ? 3 : 4;
      S.tasks.push({ id: uid(), t: title, notes: String(pick(/desc|note|detail/i) || '').slice(0, 1000), due: due, time: time, pri: pri, list: list, rep: null, subs: [], done: null, star: false, at: Date.now() + n });
      n++;
    });
    return n;
  }
  async function importTasks() {
    var r = null; try { r = await host.importRows({ what: 'your tasks', from: 'In your to-do app, look for a way to save your tasks as a file (a CSV), or copy the rows from a spreadsheet, with one task on each row. Choose the file here, or paste them.', fields: FIELDS }); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.rows)) return;
    var n = addRows(r.rows); save(); renderAll(); UI.toast(n ? plural(n, 'task') + ' brought in' : 'Nothing new to bring in');
  }
  function bringIn() { var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0; lists.forEach(function (l) { n += addRows(l && l.rows); }); if (n) setTimeout(function () { UI.toast(plural(n, 'task') + ' brought in'); }, 600); }

  /* ---------- example tasks, only for a preview ---------- */
  function demo() {
    var td = today(), at = Date.now() - 864e5 * 9;
    var L = function (name, col, ic) { var l = { id: uid(), name: name, col: col, ic: ic, secs: [] }; S.lists.push(l); return l.id; };
    var work = L('Work', 1, 'briefcase'), home = L('Home', 2, 'home'), shop = L('Shopping', 3, 'cart'), trip = L('Lisbon trip', 4, 'luggage');
    var tl = listOf(trip); tl.secs = [{ id: 'bf', name: 'Before we go' }, { id: 'pk', name: 'Packing' }];
    var T = function (t, o) { S.tasks.push(Object.assign({ id: uid(), t: t, notes: '', due: null, time: null, pri: 4, list: null, rep: null, subs: [], done: null, star: false, at: at += 3600e3 }, o || {})); };
    T('Send the invoice to Ana', { due: addDays(td, -1), pri: 1, list: work });
    T('Finish the quarterly report', { due: td, time: '11:00', pri: 1, list: work, notes: 'Charts from last month, then the summary', subs: [{ id: uid(), t: 'Update the charts', done: true }, { id: uid(), t: 'Write the summary', done: false }, { id: uid(), t: 'Send for review', done: false }] });
    T('Call Mum', { due: td, time: '18:30', pri: 2, star: true });
    T('Water the plants', { due: td, list: home, rep: { kind: 'weekly', every: 1, days: [1, 4] } });
    T('Gym', { due: td, time: '07:30', rep: { kind: 'weekly', every: 1, days: [1, 3, 5] } });
    T('Book the dentist', { due: addDays(td, 1), pri: 3 });
    T('Team meeting', { due: addDays(td, 1), time: '10:00', list: work, rep: { kind: 'weekly', every: 1, days: [isoDay(addDays(td, 1))] } });
    T('Bins out', { due: addDays(td, 2), list: home, rep: { kind: 'weekly', every: 1, days: [isoDay(addDays(td, 2))] } });
    T('Pay the rent', { due: addDays(td, 4), pri: 1, list: home, rep: { kind: 'monthly', every: 1 } });
    T('Renew passport', { due: addDays(td, 9), pri: 2, list: trip, star: true, sec: 'bf' });
    T('Book the airport transfer', { list: trip, sec: 'bf' });
    T('Change some euros', { list: trip, sec: 'bf' });
    T('Pack the adapter', { list: trip, sec: 'pk' }); T('Sun cream', { list: trip, sec: 'pk' }); T('Swimming things', { list: trip, sec: 'pk' });
    T('Milk', { list: shop }); T('Coffee beans', { list: shop }); T('Batteries', { list: shop, pri: 3 });
    T('Read the book Sam lent me', {}); T('Sort out the photos from summer', {});
    var done = function (t, daysAgo, list) { S.log.push({ id: uid(), t: t, at: Date.now() - daysAgo * 864e5 - 3600e3 * (daysAgo + 2), day: addDays(td, -daysAgo), list: list || null }); };
    ['Reply to the landlord', 'Gym', 'Draft the plan'].forEach(function (t) { done(t, 0, work); });
    for (var d = 1; d <= 6; d++) for (var k = 0; k < 5 + (d % 3); k++) done(['Emails', 'Gym', 'Shopping', 'Stand-up', 'Laundry', 'Read', 'Call the bank'][(d + k) % 7], d);
    var s1 = S.tasks.filter(function (t) { return t.t === 'Milk'; })[0]; if (s1) { s1.done = Date.now() - 3600e3; }
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.tasks.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  function renderAll() {
    var t = UI.top();
    if (t === 'td') renderToday(); else if (t === 'ib') renderInbox(); else if (t === 'up') renderUpcoming(); else if (t === 'br') renderBrowse(); else if (t === 'ls') renderList(); else if (t === 'set') renderSet();
  }
  function tab(to) {
    if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    UI.show(to); renderAll();
  }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-back]').forEach(function (b) { b.innerHTML = icon('back'); b.setAttribute('aria-label', 'Back'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openQuick(UI.top() === 'up' && UP.from ? { due: UP.from } : {}); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-tab')); }; });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); UP.from = null; } renderAll(); });
  UI.show('td'); renderToday();
})();
<\/script>
<!--IDEAS: Show how many tasks you finished this week | Add a This evening group to Today | Let a task carry a link to a web page-->
</body>
</html>
`;export{e as default};