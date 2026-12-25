var e=`<!doctype html>
<!-- NAME: Savings Goals
IDEA: Each thing you're saving for as a jar that fills up with coins and notes, or with your own photo. How much to put in each week to get there by your date, regular payments that add themselves, challenges like the 52-week one and 100 envelopes, and the interest and ISA allowance on what you keep.
SHORT: Watch each goal fill up
PALETTE: #f3f6f4, #12805c, #ffffff, #14211b, #f3b23c
MODEL: Money Goals, Loot, Piggy Goals, 52 Week Money Saving Challenge, Moneybox, Plum -->
<html lang="en" data-seed="#12805c" data-mood="light" data-corners="round" data-density="regular" data-setlook="band" data-pin="bg:#ffffff;surface:#ffffff;surface2:#ffffff;ink:#211f26;ink2:#65636d;ink3:#8e8c99;line:#eae7ec;fill:#f2eff3;fill2:#e3dfe6;accent:#6e56cf;accent-soft:#f4f0fe;accent-ink:#ffffff" data-kit="1" data-next="1"
 >
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>Savings Goals</title>
<script type="application/json" id="ui-features">
[
{"id":"plan","label":"A plan for each goal","say":"How much to put in each week or month, by a date or at your own pace","icon":"calendar","hide":"[data-f~=plan]"},
{"id":"sched","label":"This week's payments","say":"What's due this week across your goals, and each payment to tick off","icon":"check","hide":"[data-f~=sched]"},
{"id":"chal","label":"Challenges","say":"The 52-week challenge, 100 envelopes and a penny a day","icon":"trophy","hide":"[data-f~=chal]"},
{"id":"total","label":"All your saving","say":"The total across your goals, each month's saving and how it's grown","icon":"chart","hide":"[data-f~=total]"},
{"id":"miles","label":"Milestones","say":"A badge at a quarter, half and three quarters of the way","icon":"star","hide":"[data-f~=miles]"},
{"id":"isa","label":"Interest and ISAs","say":"Where each goal is kept, the interest it earns and your ISA allowance","icon":"coin","hide":"[data-f~=isa]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --gold: #f3b23c; --gold-ink: #7a5300; }
:root[data-dark] { --gold-ink: #f5c86e; }
.sv-in { max-width: 720px; margin: 0 auto; }
.sv-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.sv-top .acts { display: flex; gap: 10px; flex: none; }
.sv-sec { margin-top: 26px; }
.sv-sh { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 10px; min-height: 30px; }
.sv-sh h2 { margin: 0; font: 700 21px/26px var(--ui-display); letter-spacing: -0.015em; }
.sv-sh > span, .sv-sh > button.lk { font: 500 15px/20px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.sv-sh > button.lk { color: var(--accent); display: inline-flex; align-items: center; gap: 4px; min-height: 36px; }
.sv-sh > button.lk svg { width: 17px; height: 17px; }
.sv-card { margin: 0 var(--side); padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); }

/* the jar */
svg.jar { display: block; overflow: visible; }

/* all goals together */
.sv-total { margin: 14px var(--side) 0; padding: 18px 18px 16px; border-radius: 24px; color: #fff; background: linear-gradient(160deg, #18946b, #0f6e4f 60%, #0b5a40); position: relative; overflow: hidden; display: block; width: calc(100% - 2 * var(--side)); text-align: left; }
.sv-total:active { transform: scale(.99); }
.sv-total small { display: block; font: 600 14px/18px var(--ui-font); opacity: .85; }
.sv-total b { display: block; font: 800 44px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; margin-top: 4px; }
.sv-total .sub { display: block; font: 500 15px/20px var(--ui-font); opacity: .92; margin-top: 2px; padding-right: 96px; }
.sv-total .bar { height: 8px; border-radius: 4px; background: rgba(255, 255, 255, .22); margin-top: 14px; overflow: hidden; }
.sv-total .bar i { display: block; height: 100%; border-radius: 4px; background: var(--gold); transition: width var(--t-row) var(--ease); }
.sv-total svg.coins { position: absolute; right: -6px; top: -4px; width: 120px; height: 96px; opacity: .95; }
.sv-total .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; font: 600 14px/18px var(--ui-font); }
.sv-total .foot .pill { padding: 5px 10px; border-radius: 999px; background: rgba(255, 255, 255, .16); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sv-total .foot .more { display: inline-flex; align-items: center; gap: 2px; opacity: .9; white-space: nowrap; }
.sv-total .foot .more svg { width: 16px; height: 16px; }

/* this week, across goals */
.sv-week { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sv-wr { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 60px; width: 100%; text-align: left; color: var(--ink); }
.sv-wr + .sv-wr { border-top: 1px solid var(--line); }
.sv-wr .ic { width: 38px; height: 38px; border-radius: 12px; display: grid; place-items: center; flex: none; color: #fff; }
.sv-wr .ic svg { width: 20px; height: 20px; }
.sv-wr div { flex: 1; min-width: 0; }
.sv-wr b { display: block; font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-wr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-wr em { font-style: normal; flex: none; padding: 7px 12px; border-radius: 999px; background: var(--accent-soft); color: var(--accent); font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sv-wr.auto em { background: var(--fill); color: var(--ink2); font-weight: 600; }

/* goals as a list of cards */
.sv-lay { display: inline-flex; padding: 3px; border-radius: 12px; background: var(--fill); gap: 2px; }
.sv-lay button { width: 44px; height: 32px; border-radius: 9px; display: grid; place-items: center; color: var(--ink2); }
.sv-lay button svg { width: 18px; height: 18px; }
.sv-lay button.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(0, 0, 0, .1); }
.sv-goals { margin: 0 var(--side); display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.sv-g { display: grid; grid-template-columns: 80px minmax(0, 1fr); gap: 14px; align-items: center; padding: 14px 16px 14px 10px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); width: 100%; }
.sv-g:active, .sv-t:active { transform: scale(.99); }
.sv-g svg.jar { width: 80px; height: 99px; }
.sv-g .nm { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.sv-g .nm b { font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.sv-g .nm span { flex: none; font: 600 13px/18px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.sv-g strong { display: block; font: 800 28px/1.1 var(--ui-display); letter-spacing: -0.025em; font-variant-numeric: tabular-nums; margin-top: 2px; }
.sv-g small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-g .bar { height: 7px; border-radius: 4px; background: var(--fill); margin: 8px 0 6px; overflow: hidden; }
.sv-g .bar i { display: block; height: 100%; border-radius: 4px; }
.sv-g .hint { display: flex; align-items: center; gap: 5px; font: 600 13px/17px var(--ui-font); color: var(--accent); min-width: 0; }
.sv-g .hint span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-g .hint svg { width: 14px; height: 14px; flex: none; }
.sv-g .hint.warn { color: var(--warn); }
.sv-g.done .hint { color: var(--gold-ink); }

/* goals as jars, two to a row */
.sv-tiles { margin: 0 var(--side); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.sv-t { display: flex; flex-direction: column; align-items: center; padding: 14px 10px 14px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); color: var(--ink); text-align: center; min-width: 0; }
.sv-t svg.jar { width: 104px; height: 129px; }
.sv-t b { display: block; max-width: 100%; margin-top: 8px; font: 700 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-t strong { display: block; font: 800 22px/1.15 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.sv-t small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.sv-t.done strong { color: var(--gold-ink); }

/* a goal's own page */
.sv-hero { margin: 4px var(--side) 0; padding: 18px 16px 18px; border-radius: 26px; text-align: center; position: relative; overflow: hidden; }
.sv-hero svg.jar { width: 150px; height: 186px; margin: 0 auto; }
.sv-hero h1 { margin: 8px 0 0; }
.sv-hero .amt { font: 800 44px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; margin-top: 6px; }
.sv-hero p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sv-hero .bar, .sv-photo .bar { height: 10px; border-radius: 5px; background: rgba(0, 0, 0, .07); margin: 14px 6px 0; overflow: hidden; }
.sv-hero .bar i, .sv-photo .bar i { display: block; height: 100%; border-radius: 5px; transition: width var(--t-row) var(--ease); }
.sv-photo { margin: 4px var(--side) 0; }
.sv-photo .pic { position: relative; border-radius: 26px; overflow: hidden; aspect-ratio: 16 / 10; background: var(--fill); }
.sv-photo .pic img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sv-photo .pic .pc { position: absolute; right: 12px; top: 12px; padding: 6px 11px; border-radius: 999px; background: rgba(255, 255, 255, .94); color: var(--ink); font: 700 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; box-shadow: 0 2px 8px rgba(0, 0, 0, .12); }
.sv-photo .pic .cr { position: absolute; left: 10px; bottom: 8px; right: 10px; color: #fff; font: 500 11px/14px var(--ui-font); text-shadow: 0 1px 3px rgba(0, 0, 0, .6); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-photo .meta { padding: 14px 0 0; }
.sv-photo .meta h1 { margin: 0; }
.sv-photo .meta .amt { font: 800 40px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; margin-top: 4px; }
.sv-photo .meta p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.sv-photo .bar { margin: 12px 0 0; }
.sv-btns { margin: 16px var(--side) 0; display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 10px; }
.sv-done { margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 18px; background: color-mix(in srgb, var(--gold) 18%, var(--surface)); color: #6b4a00; font: 600 15px/21px var(--ui-font); display: flex; gap: 10px; align-items: center; }
.sv-done svg { width: 22px; height: 22px; flex: none; }

/* regular payments */
.sv-reg { display: flex; align-items: center; gap: 12px; }
.sv-reg .ic { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; flex: none; background: var(--accent-soft); color: var(--accent); }
.sv-reg .ic svg { width: 22px; height: 22px; }
.sv-reg div { flex: 1; min-width: 0; }
.sv-reg b { display: block; font: 700 17px/22px var(--ui-font); }
.sv-reg small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sv-regbtns { display: flex; gap: 8px; margin-top: 12px; }
.sv-regbtns .ui-btn { flex: 1; }
.sv-add { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; color: var(--ink); }
.sv-add .ic { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; flex: none; background: var(--fill); color: var(--ink2); }
.sv-add .ic svg { width: 22px; height: 22px; }
.sv-add div { flex: 1; min-width: 0; }
.sv-add b { display: block; font: 600 16px/21px var(--ui-font); }
.sv-add small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sv-add > svg { width: 18px; height: 18px; color: var(--ink3); flex: none; }

/* the plan */
.sv-plan .big { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.sv-plan .big b { font: 800 32px/1.1 var(--ui-display); letter-spacing: -0.025em; font-variant-numeric: tabular-nums; color: var(--pc, var(--accent)); }
.sv-plan .sv-use { background: var(--pc, var(--accent)); color: var(--pci, #fff); }
.sv-plan .ui-chip.on { background: var(--pc, var(--accent)); color: var(--pci, #fff); }
.sv-plan .big span { font: 600 16px/21px var(--ui-font); color: var(--ink2); }
.sv-plan p { margin: 6px 0 12px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.sv-plan p strong { color: var(--ink); font-weight: 600; }
.sv-slide { margin: 16px 0 4px; }
.sv-slide .lab { display: flex; justify-content: space-between; gap: 10px; font: 600 13px/18px var(--ui-font); color: var(--ink2); margin-bottom: 4px; }
.sv-slide input[type=range] { width: 100%; margin: 6px 0 0; height: 32px; accent-color: var(--pc, var(--accent)); -webkit-appearance: none; appearance: none; background: none; }
.sv-slide input[type=range]::-webkit-slider-runnable-track { height: 8px; border-radius: 4px; background: linear-gradient(90deg, var(--pc, var(--accent)) var(--p, 50%), var(--fill2) var(--p, 50%)); }
.sv-slide input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 28px; height: 28px; margin-top: -10px; border-radius: 50%; background: #fff; box-shadow: 0 1px 4px rgba(0, 0, 0, .25), 0 0 0 1px rgba(0, 0, 0, .06); }
.sv-ticks { display: flex; justify-content: space-between; padding: 0 12px; height: 12px; align-items: flex-end; }
.sv-ticks i { width: 2px; height: 6px; border-radius: 1px; background: var(--fill2); }
.sv-ticks i.k { height: 12px; background: var(--ink3); }
.sv-quick { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
.sv-use { margin-top: 12px; }
.sv-note { margin: 12px 0 0; padding: 10px 12px; border-radius: 14px; background: var(--fill); font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sv-note strong { color: var(--ink); font-weight: 600; }

/* each payment, ticked */
.sv-sched { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sv-sr { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 58px; width: 100%; text-align: left; color: var(--ink); }
.sv-sr + .sv-sr { border-top: 1px solid var(--line); }
.sv-sr .ring { width: 34px; height: 34px; flex: none; }
.sv-sr div { flex: 1; min-width: 0; }
.sv-sr b { display: block; font: 600 15px/20px var(--ui-font); }
.sv-sr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-sr em { font-style: normal; font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.sv-sr.now { background: var(--accent-soft); }
.sv-sr.past em { color: var(--ink3); }

/* challenge charts */
.sv-chart { margin: 0 var(--side); padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); }
.sv-chart .top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.sv-chart .top b { font: 700 16px/21px var(--ui-font); }
.sv-chart .top small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-wk { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.sv-wk button { position: relative; height: 48px; border-radius: 12px; background: var(--fill); color: var(--ink); display: flex; flex-direction: column; align-items: center; justify-content: center; min-width: 0; }
.sv-wk button span { font: 600 10px/12px var(--ui-font); color: var(--ink3); }
.sv-wk button b { font: 700 14px/17px var(--ui-font); font-variant-numeric: tabular-nums; }
.sv-wk button.ok { background: var(--c); color: var(--ci, #fff); }
.sv-wk button.ok span { color: var(--ci, #fff); opacity: .8; }
.sv-wk button.now { box-shadow: inset 0 0 0 2px var(--c); background: var(--surface); }
.sv-wk button.miss { background: color-mix(in srgb, var(--bad) 9%, var(--surface)); }
.sv-envs { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 5px; }
.sv-env { position: relative; aspect-ratio: 4 / 3; border-radius: 6px; color: var(--ink2); display: grid; place-items: center; min-width: 0; padding: 0; }
.sv-env svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sv-env b { position: relative; font: 700 10px/1 var(--ui-font); font-variant-numeric: tabular-nums; margin-top: 42%; }
.sv-env.ok { color: var(--ci, #fff); }
.sv-days { display: grid; grid-template-columns: repeat(25, minmax(0, 1fr)); gap: 3px; }
.sv-days i { aspect-ratio: 1; border-radius: 3px; background: var(--fill); }
.sv-days i.ok { background: var(--c); }
.sv-days i.miss { background: color-mix(in srgb, var(--bad) 30%, var(--surface)); }
.sv-days i.now { box-shadow: 0 0 0 2px var(--c); background: var(--surface); }
.sv-todo { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 12px 14px; border-radius: 16px; background: var(--fill); margin-bottom: 10px; }
.sv-todo b { display: block; font: 700 16px/21px var(--ui-font); }
.sv-todo small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-legend { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 12px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.sv-legend span { display: inline-flex; align-items: center; gap: 6px; }
.sv-legend i { width: 10px; height: 10px; border-radius: 3px; background: var(--fill); }

/* interest and ISAs */
.sv-kept { display: flex; align-items: center; gap: 12px; }
.sv-kept .ic { width: 42px; height: 42px; border-radius: 14px; display: grid; place-items: center; flex: none; background: color-mix(in srgb, var(--gold) 22%, var(--surface)); color: var(--gold-ink); }
.sv-kept .ic svg { width: 22px; height: 22px; }
.sv-kept div { flex: 1; min-width: 0; }
.sv-kept b { display: block; font: 700 17px/22px var(--ui-font); }
.sv-kept small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.sv-figs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }
.sv-figs div { padding: 10px 12px; border-radius: 14px; background: var(--fill); min-width: 0; }
.sv-figs b { display: block; font: 700 19px/24px var(--ui-display); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-figs small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.sv-isa .bar { height: 10px; border-radius: 5px; background: var(--fill); margin: 12px 0 8px; overflow: hidden; display: flex; }
.sv-isa .bar i { display: block; height: 100%; }
.sv-isa .row { display: flex; justify-content: space-between; gap: 10px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.sv-isa .row b { color: var(--ink); font-weight: 700; font-variant-numeric: tabular-nums; }
.sv-isa h3 { margin: 0; font: 700 17px/22px var(--ui-font); }
.sv-isa .yr { font: 400 13px/18px var(--ui-font); color: var(--ink2); }

/* milestones */
.sv-miles { margin: 0 var(--side); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; text-align: center; }
.sv-miles svg { width: 54px; height: 54px; display: block; margin: 0 auto; }
.sv-miles b { display: block; font: 600 13px/17px var(--ui-font); margin-top: 4px; }
.sv-miles small { display: block; font: 500 11px/15px var(--ui-font); color: var(--ink3); }
.sv-miles .off svg { opacity: .3; filter: grayscale(1); }
.sv-miles .off b { color: var(--ink3); }

/* in and out */
.sv-hist { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sv-hr { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 56px; background: var(--surface); }
.ui-swipe + .ui-swipe .sv-hr { border-top: 1px solid var(--line); }
.sv-hr i { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; flex: none; background: var(--accent-soft); color: var(--accent); }
.sv-hr i.out { background: var(--bad-soft); color: var(--bad); }
.sv-hr i.int { background: color-mix(in srgb, var(--gold) 22%, var(--surface)); color: var(--gold-ink); }
.sv-hr i svg { width: 17px; height: 17px; }
.sv-hr div { flex: 1; min-width: 0; }
.sv-hr b { display: block; font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-hr small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-hr em { font-style: normal; font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--accent); white-space: nowrap; }
.sv-hr em.out { color: var(--bad); }

/* the first open, and challenges */
.sv-hello { margin: 18px var(--side) 0; padding: 18px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); }
.sv-hello svg.art { display: block; width: 100%; height: 150px; overflow: visible; }
.sv-hello h3 { margin: 12px 0 4px; font: 700 21px/26px var(--ui-display); }
.sv-hello p { margin: 0 0 14px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.sv-ideas { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.sv-idea { display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 16px; background: var(--fill); text-align: left; color: var(--ink); font: 600 15px/19px var(--ui-font); min-width: 0; }
.sv-idea span.ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; flex: none; color: #fff; }
.sv-idea span.ic svg { width: 20px; height: 20px; }
.sv-idea .l { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sv-chal { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.sv-ch { display: flex; align-items: center; gap: 14px; padding: 12px 14px; width: 100%; text-align: left; color: var(--ink); min-height: 72px; }
.sv-ch + .sv-ch { border-top: 1px solid var(--line); }
.sv-ch svg.mini { width: 52px; height: 44px; flex: none; }
.sv-ch div { flex: 1; min-width: 0; }
.sv-ch b { display: block; font: 700 16px/21px var(--ui-font); }
.sv-ch small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.sv-ch > svg.ui-i { width: 18px; height: 18px; color: var(--ink3); flex: none; }
@media (prefers-reduced-motion: no-preference) {
  .sv-drop { animation: sv-drop 3.4s cubic-bezier(.45, 0, .7, .4) infinite; }
  @keyframes sv-drop { 0% { transform: translateY(-16px); opacity: 0; } 18% { opacity: 1; } 62% { transform: translateY(22px); opacity: 1; } 74%, 100% { transform: translateY(30px); opacity: 0; } }
}
html.ui-still .sv-drop { animation: none !important; }

/* overview */
.sv-ovtop { margin: 4px var(--side) 0; }
.sv-ovtop small { display: block; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.sv-ovtop b { display: block; font: 800 44px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; margin-top: 2px; }
.sv-ovtop span { display: block; font: 500 15px/20px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.sv-ov3 { margin: 16px var(--side) 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.sv-ov3 div { padding: 10px 12px; border-radius: 16px; background: var(--surface); box-shadow: var(--shadow); min-width: 0; }
.sv-ov3 b { display: block; font: 700 18px/23px var(--ui-display); font-variant-numeric: tabular-nums; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sv-ov3 small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sv-ri { width: 32px; height: 32px; border-radius: 10px; color: #fff !important; flex: none; }
.sv-ri svg { width: 18px; height: 18px; }

/* the party when a goal is reached */
.sv-yay { position: relative; text-align: center; padding: 6px 4px 4px; overflow: hidden; }
.sv-yay svg.jar { width: 150px; height: 186px; margin: 6px auto 0; position: relative; }
.sv-yay h2 { margin: 12px 0 4px; font: 800 30px/1.1 var(--ui-display); letter-spacing: -0.02em; }
.sv-yay p { margin: 0 auto; max-width: 320px; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
.sv-yay .big { font: 800 40px/1.1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: var(--accent); margin-top: 10px; }
.sv-yay .acts { display: grid; gap: 10px; margin-top: 22px; }
.sv-conf { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }
.sv-yay > :not(.sv-conf) { position: relative; z-index: 1; }
.sv-conf i { position: absolute; top: -14px; width: 7px; height: 12px; border-radius: 2px; opacity: .95; }
@media (prefers-reduced-motion: no-preference) {
  .sv-conf i { animation: sv-fall var(--d, 2.8s) linear var(--w, 0s) infinite; }
  @keyframes sv-fall { 0% { transform: translateY(0) rotate(0deg); } 100% { transform: translateY(560px) rotate(var(--r, 540deg)); } }
}
html.ui-still .sv-conf i { animation: none !important; top: var(--y, 20%); }

/* an envelope, opened */
.sv-open { text-align: center; padding: 8px 0 4px; }
.sv-open svg { width: 180px; height: 150px; display: block; margin: 0 auto; }
.sv-open h3 { margin: 8px 0 2px; font: 700 20px/25px var(--ui-display); }
.sv-open .big { font: 800 52px/1.1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.sv-open p { margin: 2px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
@media (prefers-reduced-motion: no-preference) {
  .sv-open .flap { transform-box: fill-box; transform-origin: 50% 100%; animation: sv-flap var(--m-smooth) both .15s; }
  .sv-open .slip { animation: sv-slip var(--m-smooth) both .45s; }
  @keyframes sv-flap { from { transform: scaleY(-1); } }
  @keyframes sv-slip { from { transform: translateY(26px); opacity: 0; } }
}
html.ui-still .sv-open .flap, html.ui-still .sv-open .slip { animation: none !important; }

/* sheets */
.sv-lab { font: 600 13px/18px var(--ui-font); color: var(--ink2); margin: 20px 0 8px; }
.sv-amtbox { display: flex; align-items: baseline; justify-content: center; gap: 4px; padding: 10px 0 4px; }
.sv-amtbox span { font: 700 40px/1 var(--ui-display); color: var(--ink3); }
.sv-amtbox input { width: 2.4ch; max-width: 78%; border: 0; outline: 0; background: none; text-align: center; font: 800 56px/1.1 var(--ui-display); letter-spacing: -0.035em; color: var(--ink); font-variant-numeric: tabular-nums; }
.sv-amtbox input::placeholder { color: var(--fill2); }
.sv-pics { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
.sv-pic { aspect-ratio: 1; border-radius: 14px; display: grid; place-items: center; background: var(--fill); color: var(--ink2); overflow: hidden; padding: 0; }
.sv-pic svg { width: 24px; height: 24px; }
.sv-pic.on { background: var(--c, var(--accent)); color: #fff; }
.sv-pic img { width: 100%; height: 100%; object-fit: cover; }
.sv-pic.ph.on { box-shadow: 0 0 0 3px var(--c, var(--accent)); }
.sv-find { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px; margin-top: 10px; }
.sv-found { margin-top: 10px; display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 12px; align-items: center; padding: 10px; border-radius: 16px; background: var(--fill); }
.sv-found img { width: 96px; height: 72px; border-radius: 10px; object-fit: cover; display: block; }
.sv-found small { display: block; font: 400 12px/16px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.sv-found .b { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
.sv-cols { display: flex; flex-wrap: wrap; gap: 10px; }
.sv-col { width: 36px; height: 36px; border-radius: 50%; background: var(--c); box-shadow: inset 0 0 0 0 #fff; transition: box-shadow var(--t-tick) linear; }
.sv-col.on { box-shadow: inset 0 0 0 3px #fff, 0 0 0 2px var(--c); }
.sv-help { margin: 8px 0 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sv-help strong { color: var(--accent); font-weight: 700; }
.sv-explain { margin: 10px var(--side) 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.sv-act { margin: 26px var(--side) 0; display: flex; flex-direction: column; gap: 10px; }
.sv-opts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.sv-opt { display: flex; align-items: center; gap: 10px; padding: 11px 12px; border-radius: 14px; background: var(--fill); color: var(--ink); text-align: left; font: 600 14px/18px var(--ui-font); min-width: 0; min-height: 48px; }
.sv-opt svg { width: 20px; height: 20px; flex: none; color: var(--ink2); }
.sv-opt.on { background: var(--accent-soft); color: var(--accent); box-shadow: inset 0 0 0 2px var(--accent); }
.sv-opt.on svg { color: var(--accent); }
.sv-kinds { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.sv-kind { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px 10px; border-radius: 16px; background: var(--fill); color: var(--ink); font: 600 13px/17px var(--ui-font); text-align: center; min-width: 0; }
.sv-kind svg { width: 52px; height: 44px; }
.sv-kind.on { background: var(--accent-soft); box-shadow: inset 0 0 0 2px var(--accent); color: var(--accent); }
.sv-sum { margin-top: 16px; padding: 14px; border-radius: 16px; background: color-mix(in srgb, var(--gold) 16%, var(--surface)); }
.sv-sum b { display: block; font: 800 26px/1.15 var(--ui-display); font-variant-numeric: tabular-nums; color: var(--gold-ink); }
.sv-sum small { display: block; font: 400 14px/20px var(--ui-font); color: var(--ink2); margin-top: 2px; }

/* the first screen after a published one (kit/next) */
.nx-hello .sv-idea .ic { background: none !important; }
.nx-hello .sv-idea .ic img { width: 30px; height: 30px; object-fit: contain; }
.sv-top { padding: calc(var(--safe-top) + 6px) 10px 6px; border-bottom: 1px solid var(--line); }
.sv-top .nx-b { width: 44px; height: 44px; display: grid; place-items: center; color: var(--ink); }
.sv-top .nx-b svg.ui-i { width: 26px; height: 26px; }
.nx-h { display: block; width: 100%; padding: 20px 22px 18px; text-align: left; color: var(--ink); }
.nx-h span { display: block; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
.nx-h strong { display: block; font: 700 34px/42px var(--ui-font); letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.nx-c { margin: 0 16px 14px; padding: 18px; border-radius: 20px; background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 8px 22px -8px rgba(22, 22, 34, .12); }
.nx-c h2 { margin: 0; font: 700 19px/24px var(--ui-font); }
.nx-c p { margin: 3px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.nx-c .two { display: flex; gap: 8px; margin-top: 14px; }
.nx-c .two button { flex: 1; min-width: 0; height: 44px; border-radius: 22px; font: 600 16px/20px var(--ui-font); color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
.nx-c .two .m { background: var(--ink); color: var(--bg); }
.nx-c .sv-week { margin: 14px 0 0; box-shadow: none; background: none; border-top: 1px solid var(--line); border-radius: 0; }
.nx-c .sv-wr { padding-left: 0; padding-right: 0; }
.nx-r { display: flex; align-items: center; gap: 16px; width: calc(100% - 44px); margin: 0 22px; min-height: 76px; border-bottom: 1px solid var(--line); text-align: left; color: var(--ink); }
.nx-g { width: 52px; height: 52px; flex: none; border-radius: 50%; display: grid; place-items: center; background: conic-gradient(var(--accent) var(--v), var(--line) 0); }
.nx-g i { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; overflow: hidden; background: var(--bg); }
.nx-g img { width: 28px; height: 28px; object-fit: contain; }
.nx-g img.ph { width: 100%; height: 100%; object-fit: cover; }
.nx-r .n { flex: 1; min-width: 0; }
.nx-r .n b { display: block; font: 500 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-r .n small { display: block; font: 400 14px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nx-r em { flex: none; font: 600 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.nx-s { margin: 26px 22px 2px; font: 600 17px/22px var(--ui-font); }
.nx-hello { padding: 26px 22px 0; text-align: center; }
.nx-hello > img { width: 96px; height: 96px; }
.nx-hello .sv-ideas { text-align: left; }
.nx-hello h3 { margin: 14px 0 0; font: 700 24px/30px var(--ui-font); letter-spacing: -.02em; }
.nx-hello p { margin: 8px auto 20px; max-width: 318px; font: 400 17px/24px var(--ui-font); color: var(--ink2); }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll"><div class="sv-in">
      <div class="sv-top"><button class="nx-b" type="button" data-settings aria-label="Settings"></button><button class="nx-b" type="button" id="h-add" aria-label="New goal"></button></div>
      <div id="h-body"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="gl" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="gl-t"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="gl-edit">Edit</button></div></header>
    <div class="ui-scroll"><div class="sv-in" id="gl-body"></div></div>
  </section>

  <section class="ui-screen" id="ov" hidden data-f="total">
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Your saving</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sv-in" id="ov-body"></div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your goals, kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="sv-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Money</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="£">£ Pounds</button><button type="button" data-v="$">$ Dollars</button><button type="button" data-v="€">€ Euros</button></div></div></div>
      <div class="ui-section"><div class="ui-section-head"><h3 class="ui-headline">Your goals</h3></div><div class="ui-pad"><div class="ui-seg" id="st-sort"><button type="button" data-v="date">By date</button><button type="button" data-v="pct">Nearly there</button><button type="button" data-v="new">Newest</button></div></div>
        <div class="ui-list" style="margin-top:10px">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show reached goals</span><span class="ui-row-sub">Goals you reached, at the end of the list</span></span><button class="ui-switch" type="button" role="switch" id="st-fin" aria-label="Show reached goals"></button></div>
        </div></div>
      <div class="ui-section"><div class="ui-list">
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my goals</span><span class="ui-row-sub">Every payment in and out, as a spreadsheet</span></span></button>
        <button class="ui-row danger" type="button" id="st-wipe" data-confirm="Every goal and every payment in and out. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>
      </div></div>
      <p class="sv-explain" style="margin-top:6px">This keeps count of what you put aside. It can’t see or move money in your bank, so regular payments here are a record of the ones you set up with your bank.</p>
    </div></div>
  </section>
</div>

<div class="ui-sheet full" id="sh-goal" hidden role="dialog" aria-label="A goal">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-goal">Cancel</button><h2 id="gf-t">New goal</h2><button class="ui-navbtn strong" type="button" id="gf-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="gf-body"></div></div>
</div>

<div class="ui-sheet" id="sh-money" hidden role="dialog" aria-label="Money in or out">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-money">Cancel</button><h2 id="mf-t">Add money</h2><button class="ui-navbtn strong" type="button" id="mf-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="mf-body"></div></div>
</div>

<div class="ui-sheet" id="sh-reg" hidden role="dialog" aria-label="A regular payment">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-reg">Cancel</button><h2>Regular payment</h2><button class="ui-navbtn strong" type="button" id="rg-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="rg-body"></div></div>
</div>

<div class="ui-sheet" id="sh-chal" hidden role="dialog" aria-label="Start a challenge">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-chal">Cancel</button><h2>A challenge</h2><button class="ui-navbtn strong" type="button" id="ch-go">Start</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="ch-body"></div></div>
</div>

<div class="ui-sheet" id="sh-env" hidden role="dialog" aria-label="An envelope">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-env">Not now</button><h2 id="ev-t">Envelope</h2><button class="ui-navbtn strong" type="button" id="ev-go">Put it in</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="ev-body"></div></div>
</div>

<div class="ui-sheet" id="sh-yay" hidden role="dialog" aria-label="Goal reached">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="yy-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Your goals">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Close</button><h2>Your goals</h2><button class="ui-navbtn strong" type="button" id="tx-copy">Copy</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;height:auto;padding:12px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'savings:v1';
  var DEMO = root.getAttribute('data-demo') === '1';
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (k, n) { var d = new Date(k + 'T12:00'); d.setDate(d.getDate() + n); return ymd(d); };
  var between = function (a, b) { return Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5); };
  var nice = function (k, o) { return new Date(k + 'T12:00').toLocaleDateString('en-GB', o || { day: 'numeric', month: 'long', year: 'numeric' }); };
  var short = function (k) { return nice(k, { day: 'numeric', month: 'short', year: k.slice(0, 4) !== today().slice(0, 4) ? 'numeric' : undefined }); };
  var wk = function (k) { return nice(k, { weekday: 'short', day: 'numeric', month: 'short' }); };
  var monthYear = function (k) { return nice(k, { month: 'short', year: 'numeric' }); };
  function addMonths(k, n) { var d = new Date(k + 'T12:00'), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return ymd(d); }
  function addPer(k, n, fr) { return fr === 'month' ? addMonths(k, n) : addDays(k, n * (fr === 'fort' ? 14 : 7)); }
  function monthsBetween(a, b) { var x = new Date(a + 'T12:00'), y = new Date(b + 'T12:00'); return (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth() - (y.getDate() < x.getDate() ? 1 : 0); }
  // how many weeks, fortnights or months from today to a day (a part of one counts as one)
  function perUntil(k, fr) {
    if (fr === 'month') { var m = Math.max(0, monthsBetween(today(), k)); return Math.max(1, m + (addMonths(today(), m) < k ? 1 : 0)); }
    return Math.max(1, Math.ceil(between(today(), k) / (fr === 'fort' ? 14 : 7)));
  }
  var ord = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  /* ---------- pictures, drawn ---------- */
  var PICS = {
    plane: '<path d="M3 13.5l7.2-1.6 4.6-7.6c.5-.8 1.8-.6 1.8.4l-1.3 6.2 5.2-1.1c.9-.2 1.6.7 1.2 1.5l-.4.8-6.6 2.6-1.5 5.7-1.7.4.1-4.8-5.8 2.3-.9-.7z"/>',
    car: '<path d="M4 15.5l1.6-5.1c.3-.9 1.1-1.4 2-1.4h8.8c.9 0 1.7.5 2 1.4l1.6 5.1V19H4z"/><circle cx="7.5" cy="16" r="1.3"/><circle cx="16.5" cy="16" r="1.3"/><path d="M5 12.5h14"/>',
    home: '<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v10h12V10"/><path d="M10 20v-5h4v5"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18v3H3zM12 9v11"/><path d="M12 9c-1-3-5-4.4-5.6-2s3 2 5.6 2c2.6 0 6.1.4 5.6-2S13 6 12 9z"/>',
    ring: '<circle cx="12" cy="15" r="5.5"/><path d="M9.2 7l1.3-2.5h3L14.8 7 12 9.6z"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19l-1.5-3.5h-16z"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6.5a2 2 0 0 1-4 0"/><path d="M12 3v-.5"/>',
    baby: '<circle cx="12" cy="9" r="5"/><path d="M10 9h.01M14 9h.01M10.5 11.2c.9.7 2.1.7 3 0"/><path d="M6 21c.6-3.5 3.1-5.5 6-5.5s5.4 2 6 5.5"/>',
    cap: '<path d="M2.5 9L12 5l9.5 4-9.5 4z"/><path d="M6.5 10.8v4.4c3.5 2.5 7.5 2.5 11 0v-4.4"/><path d="M21.5 9v5"/>',
    paw: '<circle cx="7.5" cy="9" r="2"/><circle cx="12" cy="6.5" r="2"/><circle cx="16.5" cy="9" r="2"/><path d="M12 12c-3 0-5.5 3.6-5.5 5.6 0 1.6 1.4 2.4 3 2l2.5-.7 2.5.7c1.6.4 3-.4 3-2C17.5 15.6 15 12 12 12z"/>',
    bike: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3.5 7M9 6.5h3"/>',
    music: '<path d="M9 18V5.5l11-2.5V15"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15" r="2.5"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
    coin: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
    tooth: '<path d="M7.5 4C5 4 4 6 4.5 9c.4 2.6 1.2 4 1.7 7 .4 2.5 1.2 4 2.3 4 1.4 0 1.5-3.5 3.5-3.5s2.1 3.5 3.5 3.5c1.1 0 1.9-1.5 2.3-4 .5-3 1.3-4.4 1.7-7 .5-3-.5-5-3-5-2 0-2.7 1-4.5 1S9.5 4 7.5 4z"/>',
    ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
    piggy: '<path d="M5 11c0-3.3 3.1-5.5 7-5.5 1.6 0 3 .3 4.2 1l2.3-1.5-.4 2.9c1 .9 1.7 2 1.9 3.1H21v3.5h-1.5c-.6 1.3-1.6 2.3-2.9 3V20h-3v-2h-3.4v2h-3v-2.7C5.9 16 5 13.7 5 11z"/><path d="M10.5 6.2c.6-1.6 2.3-2 3.6-1.1M16 10.5h.01"/>',
    bank: '<path d="M3 9.5L12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    shield: '<path d="M12 3.5l7 2.8v5.2c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V6.3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    card: '<rect x="3" y="6" width="18" height="12.5" rx="2"/><path d="M3 10h18M6.5 15h4"/>',
    jarico: '<path d="M8.5 3.5h7v2.5h-7z"/><path d="M8.5 6c0 1.2-3 1.8-3 4.5V18a2.5 2.5 0 0 0 2.5 2.5h8a2.5 2.5 0 0 0 2.5-2.5v-7.5c0-2.7-3-3.3-3-4.5"/><path d="M8.5 14.5h7"/>',
    chart: '<path d="M4 19.5h16"/><path d="M5 15l4.5-4.5 3.5 3 6.5-6.5"/><path d="M15 7h4.5v4.5"/>',
    up: '<path d="M12 19V6M7 11l5-5 5 5"/>', down: '<path d="M12 5v13M7 13l5 5 5-5"/>',
    move: '<path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5"/>',
    rows: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
  };
  function pic(n, cls) { return '<svg class="' + (cls || 'ui-i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (PICS[n] || PICS.star) + '</svg>'; }
  var CHOOSE = ['plane', 'car', 'home', 'gift', 'ring', 'laptop', 'phone', 'umbrella', 'baby', 'cap', 'paw', 'bike', 'music', 'ticket', 'tooth', 'star', 'piggy', 'trophy'];
  // white words on a goal's colour, or dark ones where white would not read (the gold)
  function inkOn(hex) { var h = String(hex || '').replace('#', ''); if (h.length !== 6) return '#fff'; var c = [0, 2, 4].map(function (i) { var v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; return 1.05 / (L + 0.05) >= 3 ? '#fff' : '#1d1a12'; }
  var COLS = ['#12805c', '#2f6fd6', '#e0603a', '#8a55d6', '#e0a11b', '#d6457a', '#1b9aaa', '#5f6b75'];

  // a seeded random, so a goal's jar looks the same every time it is drawn
  function rng(s) { var h = 2166136261 >>> 0; s = String(s || 'x'); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return function () { h = (h + 0x6D2B79F5) >>> 0; var t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var JAR = 'M30 24H70C70 30 88 32 88 46V104Q88 118 74 118H26Q12 118 12 104V46C12 32 30 30 30 24Z';
  var GOLD = ['#f6cd55', '#f1c040', '#eab531', '#f8d66a'];
  function note(x, y, a, col) {
    return '<g transform="rotate(' + a.toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><rect x="' + (x - 12).toFixed(1) + '" y="' + (y - 5.5).toFixed(1) + '" width="24" height="11" rx="1.6" fill="' + col + '"/><rect x="' + (x - 10).toFixed(1) + '" y="' + (y - 3.6).toFixed(1) + '" width="20" height="7.2" rx="1" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".8"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.3" fill="#fff" fill-opacity=".6"/></g>';
  }
  // The jar: glass with a lid, filled up to how far along the goal is, with coins and notes in the goal's colour,
  // or with their own photo, clear below the line and misted above it.
  function jar(frac, col, cls, pid, photo, open) {
    var f = Math.max(0, Math.min(1, frac || 0)), y = 116 - f * 82, id = 'j' + String(pid || 'x').replace(/[^a-z0-9]/gi, '') + Math.random().toString(36).slice(2, 6), R = rng(pid), inner = '';
    if (photo) {
      inner = '<image href="' + esc(photo) + '" x="12" y="22" width="76" height="96" preserveAspectRatio="xMidYMid slice"/>' +
        (f < 1 ? '<rect x="0" y="0" width="100" height="' + y.toFixed(1) + '" fill="#fff" fill-opacity=".66"/>' : '') +
        (f > 0 && f < 1 ? '<path d="M8 ' + y.toFixed(1) + 'H92" stroke="#fff" stroke-width="2.6"/><path d="M8 ' + (y + 1.7).toFixed(1) + 'H92" stroke="' + col + '" stroke-opacity=".6" stroke-width="1.3"/>' : '');
    } else if (f > 0.005) {
      var rows = [], yy = 113;
      inner += '<path d="M6 ' + (y + 4).toFixed(1) + 'Q50 ' + (y - 3).toFixed(1) + ' 94 ' + (y + 4).toFixed(1) + 'V124H6Z" fill="#e9b334" fill-opacity=".32"/>';
      while (yy > y + 1) { rows.push(yy); yy -= 6.4; }
      if (!rows.length) rows.push(113);
      rows.forEach(function (ry, ri) {
        var n = 6 + (ri % 2), off = (ri % 2) ? 6 : 0, topRow = ri === rows.length - 1;
        for (var i = 0; i < n; i++) {
          var cx = 16 + off + i * 12.6 + (R() - 0.5) * 4, cy = ry + (topRow ? Math.abs(cx - 50) / 50 * 4.5 : 0) + (R() - 0.5) * 1.6;
          if (cy < y + 1.5 && rows.length > 1) continue;
          var rx = 6 + R() * 1.4, ryy = 2.4 + R() * 1.2, c = GOLD[Math.floor(R() * GOLD.length)];
          inner += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + (cy + 1.4).toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ryy.toFixed(1) + '" fill="#b88717"/><ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ryy.toFixed(1) + '" fill="' + c + '"/><ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + (rx * 0.6).toFixed(1) + '" ry="' + (ryy * 0.55).toFixed(1) + '" fill="none" stroke="#d29a22" stroke-width=".7"/>';
        }
        if (ri % 2 === 1 || (rows.length < 3 && topRow)) { var nx = 24 + R() * 52, ny = ry - 1 + (R() - 0.5) * 3; if (ny > y + 3 || rows.length < 2) inner += note(nx, ny, (R() - 0.5) * 50, col); }
      });
    }
    return '<svg class="' + (cls || 'jar') + '" viewBox="0 0 100 124" aria-hidden="true"><defs><clipPath id="' + id + '"><path d="' + JAR + '"/></clipPath></defs>' +
      '<ellipse cx="50" cy="120.5" rx="34" ry="3.6" fill="#000" fill-opacity=".08"/>' +
      '<path d="' + JAR + '" fill="' + col + '" fill-opacity=".07"/>' +
      '<g clip-path="url(#' + id + ')">' + inner + '</g>' +
      '<path d="' + JAR + '" fill="none" stroke="' + col + '" stroke-opacity=".5" stroke-width="2"/>' +
      '<path d="M19 52C18 70 18 88 20 104" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/><path d="M81 56v12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>' +
      (open ? '<path d="M30 24.5h40" stroke="' + col + '" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>' : '<rect x="27" y="17" width="46" height="8" rx="2.5" fill="' + col + '" opacity=".6"/><rect x="24" y="5" width="52" height="14" rx="4.5" fill="' + col + '"/><path d="M33 8.5v7M41 8.5v7M50 8.5v7M59 8.5v7M67 8.5v7" stroke="#000" stroke-opacity=".14" stroke-width="1.4" stroke-linecap="round"/>') + '</svg>';
  }
  var bare = function (svg) { return svg.replace(/^<svg[^>]*>|<\\/svg>$/g, ''); };

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ cur: '£', fin: true, lay: 'list', sort: 'date' }, S.set || {});
  S.goals = Array.isArray(S.goals) ? S.goals : [];
  S.goals.forEach(function (g) {
    g.pays = Array.isArray(g.pays) ? g.pays : [];
    if (!g.start) g.start = g.pays.map(function (p) { return p.d; }).sort()[0] || today();
    if (!g.freq) g.freq = 'week';
    if (g.kind && !g.step) g.step = 1;
    if (g.kind && !g.dir) g.dir = 'up';
    if (g.kind === 'env' && !g.envN) g.envN = 100;
    if (g.how === undefined) g.how = !g.kind && g.date ? 'date' : null;
  });
  var save = function () { UI.store.set(KEY, S); };
  var cur = function () { return S.set.cur || '£'; };
  var money = function (v, dp) { var n = Math.abs(v), s = n >= 10000 || dp === 0 || (Math.round(n) === n && dp !== 2) ? Math.round(n).toLocaleString('en-GB') : n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return (v < 0 ? '−' : '') + cur() + s; };
  var m2 = function (v) { return money(v, Math.round(v * 100) % 100 ? 2 : 0); };
  var amtW = function (v) { var s = String(v || '0'); return Math.max(1.4, s.replace(/[.,]/g, '').length + (s.length - s.replace(/[.,]/g, '').length) * 0.42 + 0.25) + 'ch'; };
  var parseAmt = function (s) { var v = parseFloat(String(s == null ? '' : s).replace(/[^0-9.,]/g, '').replace(',', '.')); return isFinite(v) && v > 0 ? Math.round(v * 100) / 100 : null; };

  /* ---------- example content, for a look at it only ---------- */
  var BEACH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb4e8"/><stop offset="1" stop-color="#c9ecfb"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#138fbd"/><stop offset="1" stop-color="#40c4d3"/></linearGradient></defs><rect width="320" height="220" fill="url(#s)"/><circle cx="246" cy="50" r="22" fill="#fff6cf"/><path d="M0 108h320v44H0z" fill="url(#w)"/><path d="M28 120h46M120 128h60M214 118h52M60 140h40M250 138h44" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/><path d="M0 52c18-4 30 2 40 10s16 22 30 30 18 20 22 34H0z" fill="#d79a5e"/><path d="M0 76c12 0 22 6 28 16s14 22 26 30H0z" fill="#c4834a"/><path d="M262 108c10-14 22-26 36-30s22-2 22 0v40h-58z" fill="#cf9157"/><path d="M0 150c60-12 130-10 190-2s90 8 130 2v70H0z" fill="#f3dcab"/><path d="M0 172c80-8 170-2 320-8v56H0z" fill="#ebcd92"/><path d="M178 192l26-50" stroke="#6b4f2e" stroke-width="3"/><path d="M168 148c10-16 38-22 58-6z" fill="#e2483f"/><path d="M188 138c6-2 12-2 18 0l-6 8h-6z" fill="#fff" fill-opacity=".85"/><ellipse cx="148" cy="190" rx="26" ry="6" fill="#2f6fd6" fill-opacity=".9"/></svg>');
  if (DEMO && !S.goals.length) {
    var t0 = today(), pays = function (start, n, every, amt, extra) { var list = []; for (var i = 0; i < n; i++) list.push(Object.assign({ id: uid(), d: addDays(start, i * every), v: typeof amt === 'function' ? amt(i) : amt, note: '' }, extra ? extra(i) : {})); return list; };
    var envs = [7, 64, 23, 91, 15, 38, 50, 2, 77, 12, 45, 30, 88, 5, 61, 19, 33, 70];
    S.goals = [
      { id: 'g1', name: 'Summer in Portugal', pic: 'plane', col: COLS[1], photo: BEACH, target: 1800, date: addDays(t0, 196), freq: 'week', how: 'date', start: addDays(t0, -84), pays: pays(addDays(t0, -84), 12, 7, 45).concat([{ id: uid(), d: addDays(t0, -40), v: 150, note: 'Birthday money' }]) },
      { id: 'g2', name: 'Rainy day fund', pic: 'umbrella', col: COLS[0], target: 3000, date: null, freq: 'month', how: null, kept: 'cash', rate: 4.2, start: addDays(t0, -200), reg: { v: 250, every: 'month', next: addMonths(addDays(t0, -12), 1), on: true },
        pays: pays(addDays(t0, -195), 7, 30, 250, function () { return { note: 'Regular payment', k: 'auto' }; }).concat(pays(addDays(t0, -170), 6, 30, function (i) { return [0.84, 1.71, 2.52, 3.37, 4.25, 5.06][i]; }, function () { return { note: 'Interest', k: 'int' }; }), [{ id: uid(), d: addDays(t0, -23), v: -180, note: 'Boiler repair' }]) },
      { id: 'g3', name: 'First home', pic: 'home', col: COLS[3], target: 20000, date: addDays(t0, 1095), freq: 'month', how: 'date', kept: 'lisa', rate: 4.5, start: addDays(t0, -250), reg: { v: 300, every: 'month', next: addMonths(addDays(t0, -20), 1), on: true },
        pays: pays(addDays(t0, -245), 8, 30, 300, function () { return { note: 'Regular payment', k: 'auto' }; }).concat([{ id: uid(), d: addDays(t0, -120), v: 375, note: 'Government bonus', k: 'bonus' }]) },
      { id: 'g4', name: 'New laptop', pic: 'laptop', col: COLS[2], target: 900, date: null, freq: 'week', how: 'each', each: 40, start: addDays(t0, -60), pays: pays(addDays(t0, -60), 8, 7, 40) },
      { id: 'g5', name: '52-week challenge', pic: 'trophy', col: COLS[4], target: 1378, date: addDays(addDays(t0, -63), 364), freq: 'week', kind: 'w52', step: 1, dir: 'up', start: addDays(t0, -63), pays: pays(addDays(t0, -63), 9, 7, function (i) { return i + 1; }, function (i) { return { n: i, note: 'Week ' + (i + 1) }; }) },
      { id: 'g6', name: '100 envelopes', pic: 'star', col: COLS[5], target: 5050, date: null, freq: 'week', kind: 'env', envN: 100, step: 1, dir: 'up', start: addDays(t0, -40), pays: envs.map(function (k, i) { return { id: uid(), d: addDays(t0, -40 + Math.floor(i * 2.2)), v: k, n: k, note: 'Envelope ' + k }; }) },
      { id: 'g7', name: 'Concert tickets', pic: 'ticket', col: COLS[6], target: 160, date: addDays(t0, -12), freq: 'week', how: 'date', start: addDays(t0, -70), pays: pays(addDays(t0, -70), 8, 7, 20), fin: addDays(t0, -21) }
    ];
    save();
  }

  /* ---------- the sums for a goal ---------- */
  var FREQ = { week: [7, 'a week', 'Weekly', 'week', 'weeks'], fort: [14, 'a fortnight', 'Fortnightly', 'fortnight', 'fortnights'], month: [30.44, 'a month', 'Monthly', 'month', 'months'] };
  var MAXN = { week: 156, fort: 78, month: 60 };
  function saved(g) { return Math.round(g.pays.reduce(function (a, p) { return a + p.v; }, 0) * 100) / 100; }
  function frac(g) { return g.target ? Math.max(0, saved(g) / g.target) : null; }
  function done(g) { return !!g.target && saved(g) >= g.target - 0.004; }
  function gById(id) { return S.goals.filter(function (g) { return g.id === id; })[0] || null; }
  var counts = function (p) { return p.v > 0 && p.k !== 'int' && p.k !== 'bonus' && p.k !== 'move'; }; // money they put in themselves
  function perPeriod(g) {
    if (g.kind || !g.target) return null;
    if (g.how === 'each') return g.each || null;
    if (!g.date) return null;
    var left = g.target - saved(g); if (left <= 0) return 0;
    if (between(today(), g.date) <= 0) return left;
    return Math.ceil(left / perUntil(g.date, g.freq || 'week') * 100) / 100;
  }
  function etaEach(g) { if (!g.each || !g.target || done(g)) return null; return addPer(today(), Math.ceil((g.target - saved(g)) / g.each), g.freq || 'week'); }
  // without a plan: when it gets there at the pace of the last two months
  function eta(g) {
    if (!g.target || done(g)) return null;
    var since = addDays(today(), -60), ins = g.pays.filter(function (p) { return p.d >= since; }).reduce(function (a, p) { return a + p.v; }, 0);
    if (ins <= 0) return null; return addDays(today(), Math.ceil((g.target - saved(g)) / (ins / 60)));
  }
  // the 52-week challenge: week n, put in n (or the other way round); a penny a day: day n, n pence
  function chalDue(g, i) { var st = g.step || 1, n = g.kind === 'w52' ? 52 : 365, k = g.dir === 'down' ? n - i : i + 1; return g.kind === 'w52' ? k * st : Math.round(k * st) / 100; }
  function periods(g) {
    var len = g.kind === 'p365' ? 1 : FREQ[g.freq || 'week'][0], out = [], start = g.start || today(), n = g.kind === 'w52' ? 52 : g.kind === 'p365' ? 365 : 0, per = perPeriod(g);
    if (!n) { var end = g.date || etaEach(g) || addDays(today(), 7 * 12); n = Math.max(1, Math.min(104, Math.ceil(between(start, end) / len))); }
    for (var i = 0; i < n; i++) {
      var a = g.freq === 'month' && !g.kind ? addMonths(start, i) : addDays(start, Math.round(i * len)), b = g.freq === 'month' && !g.kind ? addMonths(start, i + 1) : addDays(start, Math.round((i + 1) * len));
      var got = g.pays.filter(function (p) { return g.kind ? (p.n === i || (p.n == null && p.d >= a && p.d < b && p.v > 0)) : (p.d >= a && p.d < b && counts(p)); }).reduce(function (x, p) { return x + p.v; }, 0);
      out.push({ i: i, a: a, b: b, due: g.kind ? chalDue(g, i) : per, got: Math.round(got * 100) / 100 });
    }
    return out;
  }
  var isOk = function (p) { return !!p.due && p.got >= p.due - 0.004; };
  function curPer(g) { var t = today(); return periods(g).filter(function (p) { return p.a <= t && t < p.b; })[0] || null; }
  function opened(g) { var o = {}; g.pays.forEach(function (p) { if (p.n != null && p.v > 0) o[p.n] = p; }); return o; }
  function regWords(r) {
    if (r.every === 'month') return 'on the ' + ord(+r.next.slice(8, 10)) + ' of each month';
    var day = nice(r.next, { weekday: 'long' });
    return r.every === 'fort' ? 'every other ' + day : 'every ' + day;
  }
  function hint(g) {
    if (done(g)) return ['done', 'Goal reached' + (g.fin ? ' on ' + short(g.fin) : ''), 'trophy'];
    if (g.kind === 'env') { var o = Object.keys(opened(g)).length; return ['', o + ' of ' + g.envN + ' envelopes opened', null]; }
    if (g.kind) { var c = curPer(g); return c ? ['', (g.kind === 'w52' ? 'Week ' : 'Day ') + (c.i + 1) + ': put in ' + m2(c.due) + (isOk(c) ? ', done' : ''), null] : ['', 'Challenge over', null]; }
    if (g.reg && g.reg.on) return ['', m2(g.reg.v) + ' ' + FREQ[g.reg.every][1] + ', adds itself', 'repeat'];
    if (UI.on('plan')) {
      if (g.how === 'each' && g.each) { var e = etaEach(g); return ['', money(g.each, 2) + ' ' + FREQ[g.freq][1] + (e ? ', there by ' + monthYear(e) : ''), null]; }
      var per = perPeriod(g);
      if (per != null) return between(today(), g.date) < 0 ? ['warn', 'Your date has passed', null] : ['', 'Save ' + money(per, 2) + ' ' + FREQ[g.freq][1], null];
      var e2 = eta(g); if (e2) return ['', 'At this pace: ' + monthYear(e2), null];
    }
    return ['', !g.target ? 'Saving with no limit' : fresh(g) ? 'Nothing in yet' : money(g.target - saved(g)) + ' to go', null];
  }
  function sortGoals(list) {
    var s = S.set.sort;
    return list.slice().sort(function (a, b) {
      if (s === 'pct') return (frac(b) || 0) - (frac(a) || 0);
      if (s === 'new') return (b.start || '') < (a.start || '') ? -1 : (b.start || '') > (a.start || '') ? 1 : 0;
      var da = a.date || '9999', db = b.date || '9999'; return da < db ? -1 : da > db ? 1 : 0;
    });
  }

  /* ---------- interest and ISAs ---------- */
  // [what it is, its picture, pays interest, an ISA]
  var KEPT = { save: ['Savings account', 'piggy', true, false], cash: ['Cash ISA', 'shield', true, true], lisa: ['Lifetime ISA', 'home', true, true], ss: ['Stocks and shares ISA', 'chart', false, true], cur: ['Current account', 'card', true, false], home: ['Cash at home', 'jarico', false, false] };
  var mRate = function (g) { return g.rate > 0 ? Math.pow(1 + g.rate / 100, 1 / 12) - 1 : 0; };
  function intEarned(g, from) { return g.pays.filter(function (p) { return p.k === 'int' && (!from || p.d >= from); }).reduce(function (a, p) { return a + p.v; }, 0); }
  function taxYear(k) { var y = +k.slice(0, 4), s = k.slice(5) >= '04-06' ? y : y - 1; return { a: s + '-04-06', b: (s + 1) + '-04-05', label: s + '/' + String((s + 1) % 100).padStart(2, '0') }; }
  function paidIn(goals, ty) { return goals.reduce(function (a, g) { return a + g.pays.filter(function (p) { return p.d >= ty.a && p.d <= ty.b && p.v > 0 && p.k !== 'int' && p.k !== 'bonus'; }).reduce(function (x, p) { return x + p.v; }, 0); }, 0); }
  // what it could be worth by a day with interest added each month, if what goes in each week, fortnight or month goes on
  function grown(g, end, per, fr) {
    var r = mRate(g), m = Math.max(0, monthsBetween(today(), end)), monthly = per ? per * (fr === 'month' ? 1 : fr === 'fort' ? 26 / 12 : 52 / 12) : 0, b = saved(g);
    for (var i = 0; i < m; i++) b = b * (1 + r) + monthly;
    return b;
  }

  /* ---------- home ---------- */
  function dueItems() {
    var t = today(), wkEnd = addDays(t, 6), out = [];
    S.goals.forEach(function (g) {
      if (done(g) || g.kind === 'env') return;
      if (g.kind) {
        var ps = periods(g), c = ps.filter(function (p) { return p.a <= t && t < p.b; })[0];
        if (c && !isOk(c)) out.push({ g: g, due: Math.round((c.due - c.got) * 100) / 100, n: c.i, sub: (g.kind === 'w52' ? 'Week ' : 'Day ') + (c.i + 1) + (g.kind === 'w52' ? ', by ' + wk(addDays(c.b, -1)) : ', today') });
        return;
      }
      if (g.reg && g.reg.on) { if (g.reg.next <= wkEnd) out.push({ g: g, auto: true, sub: m2(g.reg.v) + ' on ' + (g.reg.next === t ? 'today' : wk(g.reg.next)) }); return; }
      var per = perPeriod(g); if (!per || !UI.on('plan')) return;
      var c2 = curPer(g); if (c2 && c2.got < per - 0.004) out.push({ g: g, due: Math.round((per - c2.got) * 100) / 100, sub: (c2.got ? m2(c2.got) + ' in so far, ' : '') + 'by ' + wk(addDays(c2.b, -1)) });
    });
    return out;
  }
  var PIC3 = { plane: 'plane', car: 'car', home: 'house', gift: 'gift', ring: 'ring', laptop: 'laptop', phone: 'phone', umbrella: 'umbrella', baby: 'baby-bottle', cap: 'graduation', paw: 'paw', bike: 'bicycle', music: 'music', star: 'star', coin: 'coin', trophy: 'trophy', tooth: 'tooth', ticket: 'ticket', piggy: 'money-bag', bank: 'money-bag', shield: 'lock', card: 'card', jarico: 'coin' };
  var pic3 = function (n) { return '<img alt="" draggable="false" src="' + esc((root.getAttribute('data-kit3d') || 'kit3d/') + n + '.webp') + '">'; };
  var allDues = false;
  function nxHead() { var tot = S.goals.reduce(function (a, g) { return a + Math.max(0, saved(g)); }, 0); return '<button type="button" class="nx-h" id="h-total" data-f="total" aria-label="All your saving"><span>Put away so far</span><strong>' + money(tot) + '</strong></button>'; }
  function nxWeek(dues) {
    var put = dues.filter(function (x) { return !x.auto; }), sum = put.reduce(function (a, x) { return a + (x.due || 0); }, 0), one = put.length === 1;
    var list = put.slice(0, 3).map(function (x) { return esc(x.g.name) + (one ? '' : ' ' + m2(x.due)); }), more = put.length - list.length;
    var words = list.join(', ') + (more > 0 ? ' and ' + more + ' more' : ''), auto = dues.length - put.length;
    if (!put.length) return '<div class="nx-c" data-f="sched"><h2>Nothing to put in this week</h2><p>' + (auto === 1 ? 'One payment adds itself.' : auto + ' payments add themselves.') + '</p></div>';
    return '<div class="nx-c" data-f="sched"><h2>This week: ' + money(sum, 2) + '</h2><p>' + words + '</p><div class="two"><button type="button" class="m" id="nx-put">Put it in</button><button type="button" id="nx-other">' + (allDues ? 'Close' : 'Another amount') + '</button></div>' + (allDues ? '<div class="sv-week">' + put.map(dueRow).join('') + '</div>' : '') + '</div>';
  }
  function nxGoal(g) {
    var f = frac(g), sub = g.target ? (done(g) ? 'Reached' : 'of ' + money(g.target)) + (g.date && !g.kind && g.how === 'date' && !done(g) ? ', by ' + short(g.date) : '') : 'No limit';
    return '<button type="button" class="nx-r" data-g="' + g.id + '"><span class="nx-g" style="--v:' + (f == null ? 0 : Math.min(100, f * 100)).toFixed(1) + '%"><i>' + (g.photo ? '<img class="ph" alt="" src="' + g.photo + '">' : pic3(PIC3[g.pic] || 'coin')) + '</i></span><span class="n"><b>' + esc(g.name) + '</b><small>' + esc(sub) + '</small></span><em>' + money(saved(g)) + '</em></button>';
  }
  function putAll() {
    var put = dueItems().filter(function (x) { return !x.auto; }).map(function (x) { var p = { id: uid(), d: today(), v: x.due, note: '' }; if (x.n != null) p.n = x.n; x.g.pays.push(p); var over = done(x.g) && !x.g.fin; if (over) x.g.fin = today(); return [x.g, p, over]; });
    if (!put.length) return;
    allDues = false; save(); renderHome();
    UI.toast('In: ' + money(put.reduce(function (a, x) { return a + x[1].v; }, 0), 2), { ms: 6000, undo: function () { put.forEach(function (x) { x[0].pays = x[0].pays.filter(function (p) { return p.id !== x[1].id; }); if (x[2]) x[0].fin = null; }); save(); renderHome(); } });
  }
  function renderHome() {
    var list = sortGoals(S.goals.filter(function (g) { return !done(g); })), fin = S.goals.filter(done), html = '', first = true;
    var gap = function () { var m = first ? (UI.on('total') && S.goals.length ? 24 : 16) : 26; first = false; return 'margin-top:' + m + 'px'; };
    if (!S.goals.length) {
      html += helloHtml(); first = false; html += chalHtml();
    } else {
      if (UI.on('total')) html += nxHead(); else html += '<div style="height:18px"></div>';
      var dues = UI.on('sched') ? dueItems() : [];
      if (dues.length) html += nxWeek(dues);
      html += list.map(nxGoal).join('');
      if (fin.length && S.set.fin) html += '<h2 class="nx-s">Reached</h2>' + fin.map(nxGoal).join('');
      if (!S.goals.some(function (g) { return g.kind; })) html += chalHtml();
    }
    $('#h-body').innerHTML = html + '<div style="height:20px"></div>';
    $$('#h-body [data-g]').forEach(function (b) { b.onclick = function () { openGoal(b.getAttribute('data-g')); }; });
    $$('#h-body [data-idea]').forEach(function (b) { b.onclick = function () { var x = b.getAttribute('data-idea').split('|'); openGoalForm(null, { name: x[1], pic: x[0], col: COLS[+x[2]] }); }; });
    $$('#h-body [data-chal]').forEach(function (b) { b.onclick = function () { openChal(b.getAttribute('data-chal')); }; });
    $$('#h-body [data-lay]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-lay'); if (S.set.lay === v) return; S.set.lay = v; save(); renderHome(); }; });
    $$('#h-body [data-due-g]').forEach(function (b) { b.onclick = function () { var g = gById(b.getAttribute('data-due-g')); if (!g) return; if (b.hasAttribute('data-auto')) { openGoal(g.id); return; } var n = b.getAttribute('data-n'); openMoney(g.id, 1, b.getAttribute('data-v'), today(), n != null ? { n: +n } : null); }; });
    if ($('#nx-put')) $('#nx-put').onclick = putAll;
    if ($('#nx-other')) $('#nx-other').onclick = function () { var put = dueItems().filter(function (x) { return !x.auto; }); if (put.length === 1) { openMoney(put[0].g.id, 1, '', today(), put[0].n != null ? { n: put[0].n } : null); return; } allDues = !allDues; renderHome(); };
    var tb = $('#h-total'); if (tb) tb.onclick = function () { renderOv(); UI.push('ov'); };
  }
  function dueRow(x) {
    return '<button type="button" class="sv-wr' + (x.auto ? ' auto' : '') + '" data-due-g="' + x.g.id + '"' + (x.auto ? ' data-auto' : ' data-v="' + x.due + '"') + (x.n != null ? ' data-n="' + x.n + '"' : '') + '><span class="ic" style="background:' + x.g.col + '">' + pic(x.g.pic) + '</span><div><b>' + esc(x.g.name) + '</b><small>' + esc(x.sub) + '</small></div><em>' + (x.auto ? 'Adds itself' : money(x.due, 2)) + '</em></button>';
  }
  // Until something is in it, a jar shows what it is for and never £0 and 0% (pick A, 21 December 2026)
  var fresh = function (g) { return !!g.target && saved(g) <= 0; };
  function totalHtml() {
    var tot = S.goals.reduce(function (a, g) { return a + Math.max(0, saved(g)); }, 0), withT = S.goals.filter(function (g) { return g.target; }), tgt = withT.reduce(function (a, g) { return a + g.target; }, 0), tsv = withT.reduce(function (a, g) { return a + Math.min(g.target, Math.max(0, saved(g))); }, 0);
    var mk = today().slice(0, 7), mIn = S.goals.reduce(function (a, g) { return a + g.pays.filter(function (p) { return p.d.slice(0, 7) === mk && p.v > 0 && p.k !== 'move'; }).reduce(function (x, p) { return x + p.v; }, 0); }, 0);
    return '<button type="button" class="sv-total" id="h-total" data-f="total"><svg class="coins" viewBox="0 0 120 96" aria-hidden="true"><ellipse cx="78" cy="72" rx="22" ry="9" fill="#c99520"/><ellipse cx="78" cy="70" rx="22" ry="9" fill="#f3c24f" stroke="#c99520"/><ellipse cx="78" cy="62" rx="22" ry="9" fill="#f3c24f" stroke="#c99520"/><ellipse cx="78" cy="54" rx="22" ry="9" fill="#f6cf62" stroke="#c99520"/><ellipse cx="44" cy="74" rx="18" ry="7.5" fill="#f3c24f" stroke="#c99520"/><ellipse cx="44" cy="67" rx="18" ry="7.5" fill="#f6cf62" stroke="#c99520"/><circle cx="102" cy="30" r="13" fill="#f6cf62" stroke="#c99520"/><text x="102" y="35" text-anchor="middle" font-size="14" font-weight="800" fill="#b8860b" font-family="-apple-system,system-ui">' + esc(cur()) + '</text></svg>' +
      '<small>' + (tot || !tgt ? 'Saved' : 'To save') + ', across ' + S.goals.length + ' goal' + (S.goals.length === 1 ? '' : 's') + '</small><b>' + money(tot || !tgt ? tot : tgt) + '</b><span class="sub">' + (tgt && tot ? Math.floor(tsv / tgt * 100) + '% of the way to ' + money(tgt) : tgt ? 'Put any amount in to start' : 'Keep going') + '</span>' + (tgt && tot ? '<span class="bar" style="display:block"><i style="width:' + Math.min(100, tsv / tgt * 100).toFixed(1) + '%"></i></span>' : '') +
      '<span class="foot"><span class="pill">' + (mIn ? '+' + money(mIn) + ' this month' : 'Nothing in yet this month') + '</span><span class="more">See it all' + icon('forward') + '</span></span></button>';
  }
  function goalsHtml(list) { return S.set.lay === 'grid' ? '<div class="sv-tiles">' + list.map(goalTile).join('') + '</div>' : '<div class="sv-goals">' + list.map(goalCard).join('') + '</div>'; }
  function goalCard(g) {
    var f = frac(g), s = saved(g), h = hint(g);
    var sub = g.target ? (fresh(g) ? 'to save' : 'of ' + money(g.target)) + (g.date && !g.kind && g.how === 'date' && !done(g) ? ' · by ' + short(g.date) : '') : 'No limit';
    return '<button type="button" class="sv-g' + (done(g) ? ' done' : '') + '" data-g="' + g.id + '">' + jar(f == null ? 0.35 : f, g.col, 'jar', g.id, g.photo) + '<div><span class="nm"><b>' + esc(g.name) + '</b>' + (f != null && !fresh(g) ? '<span>' + Math.floor(Math.min(1, f) * 100) + '%</span>' : '') + '</span><strong>' + money(fresh(g) ? g.target : s) + '</strong><small>' + esc(sub) + '</small>' + (g.target ? '<div class="bar"><i style="width:' + Math.min(100, f * 100).toFixed(1) + '%;background:' + g.col + '"></i></div>' : '') + '<span class="hint ' + h[0] + '">' + (h[2] ? icon(h[2]) : '') + '<span>' + esc(h[1]) + '</span></span></div></button>';
  }
  function goalTile(g) {
    var f = frac(g);
    return '<button type="button" class="sv-t' + (done(g) ? ' done' : '') + '" data-g="' + g.id + '">' + jar(f == null ? 0.35 : f, g.col, 'jar', 't' + g.id, g.photo) + '<b>' + esc(g.name) + '</b><strong>' + money(fresh(g) ? g.target : saved(g)) + '</strong><small>' + (g.target ? (done(g) ? 'Reached' : fresh(g) ? 'to save' : 'of ' + money(g.target)) : 'No limit') + '</small></button>';
  }
  function helloHtml() {
    var art = '<svg class="art" viewBox="0 0 320 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + UI.obj3('pig', 320, 150, .8) + '</svg>';
    return '<div class="nx-hello">' + pic3('money-bag') + '<h3>What are you saving for?</h3><p>Each goal has a ring that fills as you put money in. Give it a date, and you’ll see what to put aside each week.</p><div class="sv-ideas">' +
      [['plane', 'A holiday', 1], ['umbrella', 'Rainy day fund', 0], ['car', 'A car', 2], ['home', 'A first home', 3], ['gift', 'Christmas', 5], ['laptop', 'Something new', 6]].map(function (x) { return '<button type="button" class="sv-idea" data-idea="' + x[0] + '|' + esc(x[1]) + '|' + x[2] + '"><span class="ic" style="background:' + COLS[x[2]] + '">' + pic3(PIC3[x[0]]) + '</span><span class="l">' + esc(x[1]) + '</span></button>'; }).join('') + '</div></div>';
  }
  // small drawings of each challenge
  function chalArt(k) {
    if (k === 'w52') { var sq = ''; for (var i = 0; i < 18; i++) { var r = Math.floor(i / 6), c = i % 6; sq += '<rect x="' + (2 + c * 8.3) + '" y="' + (6 + r * 11.5) + '" width="6.8" height="9.5" rx="1.8" fill="' + (i < 8 ? '#e0a11b' : i === 8 ? '#fff' : '#e3e9e5') + '"' + (i === 8 ? ' stroke="#e0a11b" stroke-width="1.4"' : '') + '/>'; } return '<svg class="mini" viewBox="0 0 52 44" aria-hidden="true">' + sq + '</svg>'; }
    if (k === 'env') return '<svg class="mini" viewBox="0 0 52 44" aria-hidden="true">' + UI.obj3('envelope', 52, 44, 1) + '</svg>';
    return '<svg class="mini" viewBox="0 0 52 44" aria-hidden="true">' + UI.obj3('coin', 52, 44, 1) + '</svg>';
  }
  var CHAL = { w52: ['52-week challenge', function () { return 'Week 1 put in ' + money(1) + ', week 2 ' + money(2) + ', up to ' + money(52) + '. ' + money(1378) + ' in a year.'; }], env: ['100 envelopes', function () { return 'Open one numbered envelope at a time and put that much in. ' + money(5050) + ' when they’re all open.'; }], p365: ['A penny a day', function () { return 'Day 1 a penny, day 2 two pence, up to ' + money(3.65, 2) + '. ' + money(667.95, 2) + ' in a year.'; }] };
  function chalHtml() {
    return '<div class="sv-sec" data-f="chal"><div class="sv-sh"><h2>Try a challenge</h2></div><div class="sv-chal">' + ['w52', 'env', 'p365'].map(function (k) { return '<button type="button" class="sv-ch" data-chal="' + k + '">' + chalArt(k) + '<div><b>' + CHAL[k][0] + '</b><small>' + esc(CHAL[k][1]()) + '</small></div>' + icon('forward') + '</button>'; }).join('') + '</div></div>';
  }

  /* ---------- a goal's own page ---------- */
  var GL = null, PL = null;
  function openGoal(id) { GL = id; PL = null; renderGoal(); UI.push('gl'); }
  function heroSub(g) {
    var s = saved(g);
    if (!g.target) return 'Saving with no limit';
    if (done(g)) return 'Goal reached' + (g.fin ? ' on ' + short(g.fin) : '');
    var left = fresh(g) ? 'to save' : money(g.target - s) + ' to go of ' + money(g.target);
    if (g.kind === 'env') return left;
    if (g.date && (g.how === 'date' || g.kind)) { var d = between(today(), g.date); return left + ' · ' + (d > 1 ? d + ' days left' : d === 1 ? '1 day left' : d === 0 ? 'today' : 'date passed'); }
    return fresh(g) ? 'to save. Put any amount in to start' : left;
  }
  function renderGoal() {
    var g = gById(GL); if (!g) return;
    var s = saved(g), f = frac(g), html = '', pct = f == null || fresh(g) ? '' : Math.floor(Math.min(1, f) * 100) + '%', big = money(fresh(g) ? g.target : s);
    $('#gl-t').textContent = g.name;
    var bar = g.target && !fresh(g) ? '<div class="bar"><i style="width:' + Math.min(100, f * 100).toFixed(1) + '%;background:' + g.col + '"></i></div>' : '';
    if (g.photo) html += '<div class="sv-photo"><div class="pic"><img alt="" src="' + esc(g.photo) + '">' + (pct ? '<span class="pc">' + pct + '</span>' : '') + (g.credit ? '<span class="cr">' + esc(g.credit) + '</span>' : '') + '</div><div class="meta"><h1 class="ui-title1">' + esc(g.name) + '</h1><div class="amt">' + big + '</div><p>' + esc(heroSub(g)) + '</p>' + bar + '</div></div>';
    else html += '<div class="sv-hero" style="background:linear-gradient(180deg,' + g.col + '1f,' + g.col + '08)">' + jar(f == null ? 0.35 : f, g.col, 'jar', 'h' + g.id) + '<h1 class="ui-title1">' + esc(g.name) + '</h1><div class="amt">' + big + '</div><p>' + esc(heroSub(g)) + (pct && !done(g) ? ' · ' + pct : '') + '</p>' + bar + '</div>';
    if (done(g)) html += '<div class="sv-done">' + pic('trophy') + '<span>You did it. ' + money(g.target) + ' saved for ' + esc(g.name) + '.</span></div>';
    html += '<div class="sv-btns"><button class="ui-btn" type="button" id="gl-in" style="background:' + g.col + ';color:' + inkOn(g.col) + '">' + icon('add') + 'Add money</button><button class="ui-btn gray" type="button" id="gl-out">Take out</button></div>';
    if (g.kind) html += chartHtml(g);
    else {
      html += regHtml(g);
      if (g.target && !done(g)) html += planHtml(g);
      if (!done(g)) html += schedHtml(g);
      html += keptHtml(g);
    }
    if (UI.on('miles') && g.target) html += milesHtml(g, f);
    html += histHtml(g);
    html += '<div class="sv-act"><button class="ui-btn danger block" type="button" id="gl-del" data-confirm="This goal and every payment in and out of it. You can undo it straight after.">Delete this goal</button></div><div style="height:28px"></div>';
    $('#gl-body').innerHTML = html;
    bindGoal(g);
  }
  function regHtml(g) {
    var r = g.reg;
    if (r) return '<div class="sv-sec"><div class="sv-sh"><h2>Regular payment</h2></div><div class="sv-card"><div class="sv-reg"><span class="ic">' + icon('repeat') + '</span><div><b>' + money(r.v, 2) + ' ' + esc(regWords(r)) + '</b><small>' + (r.on ? 'Adds itself. Next on ' + wk(r.next) : 'Paused') + '</small></div></div><div class="sv-regbtns">' + (r.on ? '<button class="ui-btn gray" type="button" id="gl-skip">Skip the next one</button>' : '<button class="ui-btn tinted" type="button" id="gl-resume">Start it again</button>') + '<button class="ui-btn gray" type="button" id="gl-reg">Change</button></div></div></div>';
    if (done(g)) return '';
    return '<div class="sv-sec"><div class="sv-card"><button type="button" class="sv-add" id="gl-reg"><span class="ic">' + icon('repeat') + '</span><div><b>Add a regular payment</b><small>Like a standing order: it adds itself each week or month</small></div>' + icon('forward') + '</button></div></div>';
  }
  function planN(g, fr) {
    var left = Math.max(0, g.target - saved(g)), n;
    if (g.how === 'date' && g.date && between(today(), g.date) > 0) n = perUntil(g.date, fr);
    else if (g.how === 'each' && g.each) n = Math.ceil(left / (g.each / FREQ[g.freq || 'week'][0] * FREQ[fr][0]));
    else n = { week: 26, fort: 13, month: 12 }[fr];
    return Math.max(1, Math.min(MAXN[fr], n || 1));
  }
  function planState(g) {
    var fr = PL && PL.g === g.id ? PL.fr : g.freq || 'week', n = PL && PL.g === g.id && PL.n ? PL.n : planN(g, fr), left = Math.max(0, g.target - saved(g));
    var amt = PL && PL.g === g.id && PL.amt ? PL.amt : Math.ceil(left / n * 100) / 100;
    var changed = !!(PL && PL.g === g.id && (PL.fr !== (g.freq || 'week') || PL.n !== planN(g, PL.fr) || (PL.amt && !(g.how === 'each' && g.each === PL.amt)))) || !g.how;
    return { fr: fr, n: n, amt: amt, end: addPer(today(), n, fr), left: left, changed: changed };
  }
  function planSay(g, st) {
    if (!g.how && !(PL && PL.g === g.id)) return 'Slide to pick when you want to get there, or tap an amount you can put in.';
    return 'Put ' + money(st.amt, 2) + ' aside ' + FREQ[st.fr][1] + ' and you’ll have <strong>' + money(g.target) + '</strong> by <strong>' + nice(st.end) + '</strong>.';
  }
  function quickAmts(st) {
    var c = [5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 250, 300, 400, 500, 750, 1000, 1500, 2000], out = [];
    var near = c.reduce(function (a, x) { return Math.abs(x - st.amt) < Math.abs(a - st.amt) ? x : a; }, c[0]), i = c.indexOf(near);
    [i - 1, i, i + 1].forEach(function (j) { var v = c[j]; if (v && Math.ceil(st.left / v) <= MAXN[st.fr] && st.left / v >= 1) out.push(v); });
    return out;
  }
  function planHtml(g) {
    var st = planState(g), max = MAXN[st.fr], int = UI.on('isa') && g.rate > 0 ? grown(g, st.end, st.amt, st.fr) : 0;
    return '<div class="sv-sec" data-f="plan"><div class="sv-sh"><h2>Your plan</h2>' + (g.how === 'each' ? '<span>At your own pace</span>' : g.how === 'date' ? '<span>By a date</span>' : '') + '</div><div class="sv-card sv-plan" style="--pc:' + g.col + ';--pci:' + inkOn(g.col) + '">' +
      '<div class="ui-seg" id="pl-fr">' + ['week', 'fort', 'month'].map(function (k) { return '<button type="button" data-v="' + k + '"' + (st.fr === k ? ' class="on"' : '') + '>' + FREQ[k][2] + '</button>'; }).join('') + '</div>' +
      '<div class="big" style="margin-top:14px"><b id="pl-per">' + money(st.amt, 2) + '</b><span id="pl-fw">' + FREQ[st.fr][1] + '</span></div>' +
      '<p id="pl-say">' + planSay(g, st) + '</p>' +
      '<div class="sv-slide"><div class="lab"><span id="pl-n">' + st.n + ' ' + FREQ[st.fr][st.n === 1 ? 3 : 4] + '</span><span id="pl-end">' + short(st.end) + '</span></div><input type="range" id="pl-r" min="1" max="' + max + '" step="1" value="' + st.n + '" aria-label="How long to get there" style="--p:' + ((st.n - 1) / (max - 1) * 100).toFixed(1) + '%"><div class="sv-ticks" aria-hidden="true">' + Array.apply(null, Array(13)).map(function (_, i) { return '<i' + (i % 4 === 0 ? ' class="k"' : '') + '></i>'; }).join('') + '</div></div>' +
      '<div class="sv-quick" id="pl-q">' + quickAmts(st).map(function (v) { return '<button type="button" class="ui-chip' + (PL && PL.g === g.id && PL.amt === v ? ' on' : '') + '" data-amt="' + v + '">' + money(v) + ' ' + FREQ[st.fr][1] + '</button>'; }).join('') + '</div>' +
      (int ? '<p class="sv-note" id="pl-int">With ' + g.rate + '% interest, you’d have about <strong>' + money(int) + '</strong> by then.</p>' : '') +
      '<button class="ui-btn block sv-use" type="button" id="pl-use"' + (st.changed ? '' : ' hidden') + '>Use this plan</button></div></div>';
  }
  function paintPlan(g) {
    var st = planState(g), max = MAXN[st.fr], r = $('#pl-r');
    $('#pl-per').textContent = money(st.amt, 2); $('#pl-fw').textContent = FREQ[st.fr][1];
    $('#pl-say').innerHTML = planSay(g, st); $('#pl-n').textContent = st.n + ' ' + FREQ[st.fr][st.n === 1 ? 3 : 4]; $('#pl-end').textContent = short(st.end);
    if (r) r.style.setProperty('--p', ((st.n - 1) / (max - 1) * 100).toFixed(1) + '%');
    $('#pl-use').hidden = !st.changed;
    $$('#pl-q [data-amt]').forEach(function (b) { b.classList.toggle('on', !!(PL && PL.amt === +b.getAttribute('data-amt'))); });
    var ni = $('#pl-int'); if (ni && g.rate > 0) ni.innerHTML = 'With ' + g.rate + '% interest, you’d have about <strong>' + money(grown(g, st.end, st.amt, st.fr)) + '</strong> by then.';
  }
  function schedHtml(g) {
    var per = perPeriod(g); if (per == null || !g.how) return '';
    var ps = periods(g), t = today(), ci = ps.findIndex(function (p) { return p.a <= t && t < p.b; }), from = Math.max(0, ci - 2), show = ps.slice(from, from + 6);
    if (!show.length) return '';
    var unit = g.freq === 'month' ? 'month' : g.freq === 'fort' ? 'fortnight' : 'week';
    return '<div class="sv-sec" data-f="sched"><div class="sv-sh"><h2>Each ' + unit + '</h2><span>' + ps.filter(function (p) { return p.b <= t && p.got >= per - 0.004; }).length + ' of ' + ps.filter(function (p) { return p.b <= t; }).length + ' done so far</span></div><div class="sv-sched">' + show.map(function (p) {
      var fr = per ? Math.min(1, p.got / per) : 0, ok = per && p.got >= per - 0.004, isNow = p.a <= t && t < p.b, past = p.b <= t, r = 14, c = 2 * Math.PI * r;
      return '<button type="button" class="sv-sr' + (isNow ? ' now' : '') + (past ? ' past' : '') + '" data-due="' + p.i + '"><svg class="ring" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="' + r + '" fill="none" stroke="var(--fill2)" stroke-width="3.5"/>' + (fr ? '<circle cx="17" cy="17" r="' + r + '" fill="none" stroke="' + g.col + '" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - fr)).toFixed(1) + '" transform="rotate(-90 17 17)"/>' : '') + (ok ? '<path d="M11 17.5l4 4 8-9" fill="none" stroke="' + g.col + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : '') + '</svg><div><b>' + short(p.a) + (isNow ? ' · now' : '') + '</b><small>' + (p.got ? money(p.got, 2) + ' put in' : past ? 'Nothing put in' : isNow ? 'Tap to put it in' : 'Coming up') + '</small></div><em>' + money(per, 2) + '</em></button>';
    }).join('') + '</div></div>';
  }
  function keptHtml(g) {
    var k = KEPT[g.kept];
    if (!k) return '<div class="sv-sec" data-f="isa"><div class="sv-card"><button type="button" class="sv-add" id="gl-kept"><span class="ic">' + pic('bank') + '</span><div><b>Where is it kept?</b><small>Add the account and its interest rate to see what it earns</small></div>' + icon('forward') + '</button></div></div>';
    var mi = saved(g) * mRate(g), earned = intEarned(g), ty = taxYear(today()), html = '';
    html += '<div class="sv-kept"><span class="ic">' + pic(k[1]) + '</span><div><b>' + k[0] + (g.rate > 0 ? ' at ' + g.rate + '%' : '') + '</b><small>' + (g.rate > 0 ? 'About ' + money(mi, 2) + ' a month in interest right now' : k[2] ? 'Add its interest rate to see what it earns' : g.kept === 'ss' ? 'Investments can go down as well as up' : 'This doesn’t earn interest') + '</small></div><button class="ui-navbtn" type="button" id="gl-kept">Change</button></div>';
    if (k[2]) html += '<div class="sv-figs"><div><b>' + money(earned, 2) + '</b><small>Interest so far</small></div><div><b>' + money(intEarned(g, ty.a), 2) + '</b><small>This tax year</small></div></div>';
    if (g.kept === 'lisa') { var pin = paidIn([g], ty), bonus = Math.min(1000, Math.min(pin, 4000) * 0.25); html += '<p class="sv-note">The government adds 25% to what you put in a Lifetime ISA, up to <strong>£1,000 a year</strong>. You’ve put in <strong>£' + Math.round(pin).toLocaleString('en-GB') + '</strong> this tax year, so about <strong>£' + bonus.toFixed(2) + '</strong> in bonus. Taking money out for anything but a first home, or before you’re 60, usually costs 25%.</p>'; }
    else if (k[3]) html += '<p class="sv-note">Counts towards your ISA allowance: <strong>£' + Math.round(paidIn(S.goals.filter(function (x) { return KEPT[x.kept] && KEPT[x.kept][3]; }), ty)).toLocaleString('en-GB') + ' of £20,000</strong> used this tax year.</p>';
    if (k[2]) html += '<div class="sv-regbtns"><button class="ui-btn tinted" type="button" id="gl-int">' + icon('add') + 'Interest paid</button>' + (g.kept === 'lisa' ? '<button class="ui-btn tinted" type="button" id="gl-bonus">' + icon('add') + 'A bonus</button>' : '') + '</div>';
    return '<div class="sv-sec" data-f="isa"><div class="sv-sh"><h2>Where it’s kept</h2></div><div class="sv-card">' + html + '</div></div>';
  }
  function milesHtml(g, f) {
    var M = [[0.25, 'A quarter'], [0.5, 'Halfway'], [0.75, 'Three quarters'], [1, 'There']];
    return '<div class="sv-sec" data-f="miles"><div class="sv-sh"><h2>Milestones</h2></div><div class="sv-miles">' + M.map(function (m) { var on = f >= m[0] - 0.0001, when = on ? whenReached(g, m[0]) : null; return '<div class="' + (on ? '' : 'off') + '"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24" fill="' + (on ? g.col : '#c9d1cc') + '"/><circle cx="27" cy="27" r="18" fill="#fff" opacity=".22"/><text x="27" y="32.5" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="-apple-system,system-ui">' + Math.round(m[0] * 100) + '%</text></svg><b>' + m[1] + '</b><small>' + (when ? short(when) : 'Not yet') + '</small></div>'; }).join('') + '</div></div>';
  }
  function whenReached(g, m) { var run = 0, list = g.pays.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }); for (var i = 0; i < list.length; i++) { run += list[i].v; if (run >= g.target * m - 0.004) return list[i].d; } return null; }
  function payLook(p) {
    if (p.k === 'int') return ['int', 'coin', 'Interest'];
    if (p.k === 'bonus') return ['int', 'star', 'Government bonus'];
    if (p.k === 'auto') return ['', 'repeat', 'Regular payment'];
    if (p.k === 'move') return [p.v < 0 ? 'out' : '', 'move', p.v < 0 ? 'Moved out' : 'Moved in'];
    return p.v < 0 ? ['out', 'down', 'Taken out'] : ['', 'up', 'Put in'];
  }
  function histHtml(g) {
    var hist = g.pays.slice().sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
    return '<div class="sv-sec"><div class="sv-sh"><h2>In and out</h2><button type="button" class="lk" id="gl-add2">' + icon('add') + 'Add</button></div>' + (hist.length ? '<div class="sv-hist" id="gl-hist">' + hist.slice(0, 40).map(function (p) { var L = payLook(p); return '<div class="ui-swipe" data-pay="' + p.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row"><div class="sv-hr"><i class="' + L[0] + '">' + (L[1] === 'repeat' ? icon('repeat') : pic(L[1])) + '</i><div><b>' + esc(p.note || L[2]) + '</b><small>' + wk(p.d) + '</small></div><em class="' + (p.v < 0 ? 'out' : '') + '">' + (p.v < 0 ? '−' : '+') + money(Math.abs(p.v), 2) + '</em></div></div></div>'; }).join('') + '</div><p class="sv-explain">Swipe one left to delete it.' + (hist.length > 40 ? ' The latest 40 are shown.' : '') + '</p>' : '<p class="sv-explain">Nothing in yet. Tap Add money when you put some aside.</p>') + '</div>';
  }
  function bindGoal(g) {
    $('#gl-in').onclick = function () { openMoney(g.id, 1); };
    $('#gl-out').onclick = function () { if (saved(g) <= 0) { UI.toast('There’s nothing in this goal yet'); return; } openMoney(g.id, -1); };
    $('#gl-add2').onclick = function () { openMoney(g.id, 1); };
    var b;
    if ((b = $('#gl-reg'))) b.onclick = function () { openReg(g.id); };
    if ((b = $('#gl-skip'))) b.onclick = function () { var was = g.reg.next; g.reg.next = addPer(was, 1, g.reg.every); save(); renderGoal(); renderHome(); UI.toast('Skipped ' + wk(was), { undo: function () { g.reg.next = was; save(); renderGoal(); renderHome(); } }); };
    if ((b = $('#gl-resume'))) b.onclick = function () { var n = g.reg.next; while (n < today()) n = addPer(n, 1, g.reg.every); g.reg.next = n; g.reg.on = true; save(); afterRegs(); renderGoal(); renderHome(); UI.toast('It’s on again. Next on ' + wk(g.reg.next)); };
    if ((b = $('#gl-kept'))) b.onclick = function () { openGoalForm(g.id, null, 'kept'); };
    if ((b = $('#gl-int'))) b.onclick = function () { openMoney(g.id, 1, '', today(), { k: 'int', note: 'Interest' }); };
    if ((b = $('#gl-bonus'))) b.onclick = function () { openMoney(g.id, 1, '', today(), { k: 'bonus', note: 'Government bonus' }); };
    // the plan
    $$('#pl-fr [data-v]').forEach(function (x) { x.onclick = function () { var fr = x.getAttribute('data-v'); if (planState(g).fr === fr) return; PL = { g: g.id, fr: fr, n: planN(g, fr), amt: null }; renderGoal(); }; });
    var r = $('#pl-r');
    if (r) r.oninput = function () { var st = planState(g); PL = { g: g.id, fr: st.fr, n: +r.value, amt: null }; paintPlan(g); };
    $$('#pl-q [data-amt]').forEach(function (x) { x.onclick = function () { var st = planState(g), v = +x.getAttribute('data-amt'); PL = { g: g.id, fr: st.fr, n: Math.max(1, Math.min(MAXN[st.fr], Math.ceil(st.left / v))), amt: v }; if (r) r.value = PL.n; paintPlan(g); }; });
    if ((b = $('#pl-use'))) b.onclick = function () { var st = planState(g); g.freq = st.fr; if (PL && PL.amt) { g.how = 'each'; g.each = PL.amt; g.date = null; } else { g.how = 'date'; g.date = st.end; g.each = null; } PL = null; save(); renderGoal(); renderHome(); UI.toast(g.how === 'each' ? money(g.each) + ' ' + FREQ[g.freq][1] + ' it is' : 'Plan saved: ' + nice(g.date)); };
    $$('#gl-body [data-due]').forEach(function (x) { x.onclick = function () { var p = periods(g)[+x.getAttribute('data-due')], per = perPeriod(g); if (!p) return; var left = Math.max(0, Math.round((per - p.got) * 100) / 100); openMoney(g.id, 1, left || per, p.a <= today() ? (today() < p.b ? today() : addDays(p.b, -1)) : today()); }; });
    bindChart(g);
    $$('#gl-hist [data-pay]').forEach(function (row) { UI.swipeRow(row, function () { var id = row.getAttribute('data-pay'), i = g.pays.findIndex(function (p) { return p.id === id; }); if (i < 0) return; var was = g.pays.splice(i, 1)[0], fin = g.fin; if (!done(g)) g.fin = null; save(); renderGoal(); renderHome(); UI.toast('Deleted', { undo: function () { g.pays.splice(i, 0, was); g.fin = fin; save(); renderGoal(); renderHome(); } }); }); });
    $('#gl-del').onclick = function () { var i = S.goals.indexOf(g); S.goals.splice(i, 1); save(); UI.pop(); renderHome(); UI.toast('Goal deleted', { undo: function () { S.goals.splice(i, 0, g); save(); renderHome(); } }); };
  }
  $('#gl-edit').onclick = function () { openGoalForm(GL); };

  /* ---------- challenge charts ---------- */
  function envSvg(on, col) {
    return on ? '<svg viewBox="0 0 40 30" preserveAspectRatio="none" aria-hidden="true"><rect x=".75" y=".75" width="38.5" height="28.5" rx="4" fill="' + col + '"/><path d="M2.5 3.2L20 15 37.5 3.2" fill="none" stroke="' + inkOn(col) + '" stroke-opacity=".55" stroke-width="1.5" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 40 30" preserveAspectRatio="none" aria-hidden="true"><rect x=".75" y=".75" width="38.5" height="28.5" rx="4" style="fill:var(--surface);stroke:var(--fill2)" stroke-width="1.5"/><path d="M2.5 3.2L20 15 37.5 3.2" fill="none" style="stroke:var(--fill2)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  }
  function chartHtml(g) {
    var t = today(), cs = 'style="--c:' + g.col + ';--ci:' + inkOn(g.col) + '"';
    if (g.kind === 'env') {
      var N = g.envN || 100, op = opened(g), cnt = Object.keys(op).length, cells = '';
      for (var k = 1; k <= N; k++) cells += '<button type="button" class="sv-env' + (op[k] ? ' ok' : '') + '" data-env="' + k + '" aria-label="Envelope ' + k + (op[k] ? ', opened' : '') + '">' + envSvg(!!op[k], g.col) + '<b>' + k + '</b></button>';
      return '<div class="sv-sec"><div class="sv-sh"><h2>Your envelopes</h2><span>' + cnt + ' of ' + N + ' opened</span></div><div class="sv-chart" ' + cs + '><div class="sv-todo"><div><b>' + (cnt < N ? 'Open one today' : 'Every envelope is open') + '</b><small>Tap any envelope, or let it pick one for you</small></div>' + (cnt < N ? '<button class="ui-btn small" type="button" id="ch-pick" style="background:' + g.col + ';color:' + inkOn(g.col) + '">Pick one</button>' : '') + '</div><div class="sv-envs">' + cells + '</div></div></div>';
    }
    var ps = periods(g), okN = ps.filter(isOk).length, c = ps.filter(function (p) { return p.a <= t && t < p.b; })[0];
    var leg = '<div class="sv-legend"><span><i style="background:' + g.col + '"></i>Done</span><span><i style="background:var(--surface);box-shadow:inset 0 0 0 2px ' + g.col + '"></i>' + (g.kind === 'w52' ? 'This week' : 'Today') + '</span><span><i style="background:color-mix(in srgb,var(--bad) 30%,var(--surface))"></i>Missed</span></div>';
    if (g.kind === 'w52') {
      return '<div class="sv-sec"><div class="sv-sh"><h2>Your chart</h2><span>' + okN + ' of 52 done</span></div><div class="sv-chart" ' + cs + '><div class="sv-wk">' + ps.map(function (p) {
        var cls = isOk(p) ? 'ok' : (c && p.i === c.i) ? 'now' : p.b <= t ? 'miss' : '';
        return '<button type="button" class="' + cls + '" data-wk="' + p.i + '" aria-label="Week ' + (p.i + 1) + ', ' + m2(p.due) + '"><span>' + (p.i + 1) + '</span><b>' + m2(p.due) + '</b></button>';
      }).join('') + '</div>' + leg + '</div></div>';
    }
    var missed = ps.filter(function (p) { return p.b <= t && !isOk(p); }), mSum = missed.reduce(function (a, p) { return a + p.due - p.got; }, 0);
    return '<div class="sv-sec"><div class="sv-sh"><h2>Each day</h2><span>' + okN + ' of 365 done</span></div><div class="sv-chart" ' + cs + '>' +
      (c ? '<div class="sv-todo"><div><b>Day ' + (c.i + 1) + ': ' + money(c.due, 2) + '</b><small>' + (isOk(c) ? 'Done for today' : 'Put it in today') + '</small></div>' + (isOk(c) ? '' : '<button class="ui-btn small" type="button" id="ch-today" style="background:' + g.col + ';color:' + inkOn(g.col) + '">Put it in</button>') + '</div>' : '') +
      (missed.length ? '<div class="sv-todo"><div><b>' + missed.length + ' day' + (missed.length === 1 ? '' : 's') + ' to catch up</b><small>' + money(mSum, 2) + ' in all</small></div><button class="ui-btn small gray" type="button" id="ch-catch">Put it all in</button></div>' : '') +
      '<div class="sv-days">' + ps.map(function (p) { return '<i class="' + (isOk(p) ? 'ok' : (c && p.i === c.i) ? 'now' : p.b <= t ? 'miss' : '') + '"></i>'; }).join('') + '</div>' + leg + '</div></div>';
  }
  function bindChart(g) {
    var b;
    $$('#gl-body [data-wk]').forEach(function (x) { x.onclick = function () {
      var i = +x.getAttribute('data-wk'), p = periods(g)[i]; if (!p) return;
      if (isOk(p)) { var mine = g.pays.filter(function (q) { return q.n === i; }); if (!mine.length) { UI.toast('Week ' + (i + 1) + ' is done'); return; } var keep = g.pays.slice(), fin = g.fin; g.pays = g.pays.filter(function (q) { return q.n !== i; }); if (!done(g)) g.fin = null; save(); renderGoal(); renderHome(); UI.toast('Week ' + (i + 1) + ' unticked', { undo: function () { g.pays = keep; g.fin = fin; save(); renderGoal(); renderHome(); } }); return; }
      openMoney(g.id, 1, Math.round((p.due - p.got) * 100) / 100, p.a <= today() ? (today() < p.b ? today() : addDays(p.b, -1)) : today(), { n: i, note: 'Week ' + (i + 1) });
    }; });
    $$('#gl-body [data-env]').forEach(function (x) { x.onclick = function () { var k = +x.getAttribute('data-env'), op = opened(g); if (op[k]) { UI.toast('Envelope ' + k + ' was opened on ' + short(op[k].d)); return; } openEnv(g.id, k); }; });
    if ((b = $('#ch-pick'))) b.onclick = function () { var op = opened(g), left = []; for (var k = 1; k <= (g.envN || 100); k++) if (!op[k]) left.push(k); if (left.length) openEnv(g.id, left[Math.floor(Math.random() * left.length)]); };
    if ((b = $('#ch-today'))) b.onclick = function () { var c = curPer(g); if (c) openMoney(g.id, 1, Math.round((c.due - c.got) * 100) / 100, today(), { n: c.i, note: 'Day ' + (c.i + 1) }); };
    if ((b = $('#ch-catch'))) b.onclick = function () {
      var t = today(), ps = periods(g).filter(function (p) { return p.b <= t && !isOk(p); }); if (!ps.length) return;
      var keep = g.pays.slice(), was = done(g);
      ps.forEach(function (p) { g.pays.push({ id: uid(), d: addDays(p.b, -1), v: Math.round((p.due - p.got) * 100) / 100, n: p.i, note: 'Day ' + (p.i + 1) }); });
      if (!was && done(g)) g.fin = t; save(); renderGoal(); renderHome();
      UI.toast(ps.length + ' days caught up', { undo: function () { g.pays = keep; if (!done(g)) g.fin = null; save(); renderGoal(); renderHome(); } });
      if (!was && done(g)) celebrate(g);
    };
  }

  /* ---------- an envelope, opened ---------- */
  var EV = null;
  function openEnv(gid, k) {
    var g = gById(gid); if (!g) return; EV = { gid: gid, k: k };
    $('#ev-t').textContent = 'Envelope ' + k;
    $('#ev-body').innerHTML = '<div class="sv-open"><svg viewBox="0 0 180 150" aria-hidden="true">' + UI.obj3('envelope', 180, 150, .8) + '</svg>' +
      '<div class="big">' + esc(m2(k * (g.step || 1))) + '</div><p>Put ' + esc(m2(k * (g.step || 1))) + ' in, then tap Put it in.</p></div>';
    UI.sheet('sh-env');
  }
  $('#ev-go').onclick = function () {
    var g = gById(EV.gid); if (!g) return; var v = EV.k * (g.step || 1), was = done(g);
    g.pays.push({ id: uid(), d: today(), v: v, n: EV.k, note: 'Envelope ' + EV.k });
    if (!was && done(g)) g.fin = today();
    save(); UI.close('sh-env'); renderGoal(); renderHome();
    if (!was && done(g)) celebrate(g); else UI.toast('+' + m2(v) + '. ' + (g.envN - Object.keys(opened(g)).length) + ' envelopes left');
  };

  /* ---------- starting a challenge ---------- */
  var CH = null;
  function chTotal(c) { return c.k === 'w52' ? 1378 * c.step : c.k === 'env' ? c.N * (c.N + 1) / 2 : 667.95; }
  function openChal(k) { CH = { k: k || 'w52', step: 1, dir: 'up', N: 100 }; renderChal(); UI.sheet('sh-chal'); }
  function renderChal() {
    var c = CH, html = '<div class="sv-kinds">' + ['w52', 'env', 'p365'].map(function (k) { return '<button type="button" class="sv-kind' + (c.k === k ? ' on' : '') + '" data-ck="' + k + '">' + chalArt(k).replace('class="mini"', '') + '<span>' + ({ w52: '52 weeks', env: 'Envelopes', p365: 'A penny a day' })[k] + '</span></button>'; }).join('') + '</div>';
    if (c.k === 'w52') {
      html += '<div class="sv-lab">The first week</div><div class="ui-seg" id="ch-step">' + [1, 2, 5].map(function (s) { return '<button type="button" data-v="' + s + '"' + (c.step === s ? ' class="on"' : '') + '>' + money(s) + '</button>'; }).join('') + '</div>';
      html += '<div class="sv-lab">Which way</div><div class="ui-seg" id="ch-dir"><button type="button" data-v="up"' + (c.dir === 'up' ? ' class="on"' : '') + '>Small to big</button><button type="button" data-v="down"' + (c.dir === 'down' ? ' class="on"' : '') + '>Big to small</button></div>';
      html += '<p class="sv-help">' + (c.dir === 'up' ? 'Week 1 is ' + money(c.step) + ' and week 52 is ' + money(52 * c.step) + '. The weeks grow as you get used to it.' : 'Week 1 is ' + money(52 * c.step) + ' and week 52 is ' + money(c.step) + ', so the last weeks are the easiest.') + ' Tick weeks off in any order.</p>';
    } else if (c.k === 'env') {
      html += '<div class="sv-lab">How many envelopes</div><div class="ui-seg" id="ch-n"><button type="button" data-v="100"' + (c.N === 100 ? ' class="on"' : '') + '>100</button><button type="button" data-v="50"' + (c.N === 50 ? ' class="on"' : '') + '>50</button></div>';
      html += '<p class="sv-help">Envelopes numbered 1 to ' + c.N + '. Open one whenever you can, in any order, and put in its number in pounds. Some days are ' + money(1) + ', some are ' + money(c.N) + '.</p>';
    } else {
      html += '<div class="sv-lab">Which way</div><div class="ui-seg" id="ch-dir"><button type="button" data-v="up"' + (c.dir === 'up' ? ' class="on"' : '') + '>Small to big</button><button type="button" data-v="down"' + (c.dir === 'down' ? ' class="on"' : '') + '>Big to small</button></div>';
      html += '<p class="sv-help">' + (c.dir === 'up' ? 'Day 1 is 1p and day 365 is ' + money(3.65, 2) + '.' : 'Day 1 is ' + money(3.65, 2) + ' and day 365 is 1p, so it gets easier.') + ' Miss a day and you can catch up in one go.</p>';
    }
    html += '<div class="sv-sum"><b>' + money(chTotal(c), c.k === 'p365' ? 2 : 0) + '</b><small>' + (c.k === 'env' ? 'when every envelope is open' : 'saved in a year, if you keep going') + '</small></div><div style="height:12px"></div>';
    $('#ch-body').innerHTML = html;
    $$('#ch-body [data-ck]').forEach(function (b) { b.onclick = function () { if (c.k === b.getAttribute('data-ck')) return; c.k = b.getAttribute('data-ck'); renderChal(); }; });
    $$('#ch-step [data-v]').forEach(function (b) { b.onclick = function () { c.step = +b.getAttribute('data-v'); renderChal(); }; });
    $$('#ch-dir [data-v]').forEach(function (b) { b.onclick = function () { c.dir = b.getAttribute('data-v'); renderChal(); }; });
    $$('#ch-n [data-v]').forEach(function (b) { b.onclick = function () { c.N = +b.getAttribute('data-v'); renderChal(); }; });
  }
  $('#ch-go').onclick = function () {
    var c = CH, t = today(), name = c.k === 'w52' ? '52-week challenge' : c.k === 'env' ? c.N + ' envelopes' : 'A penny a day';
    var g = { id: uid(), name: name, pic: c.k === 'w52' ? 'trophy' : c.k === 'env' ? 'star' : 'coin', col: c.k === 'env' ? COLS[5] : COLS[4], target: chTotal(c), date: c.k === 'env' ? null : addDays(t, 364), freq: 'week', kind: c.k, step: c.k === 'p365' ? 1 : c.step, dir: c.dir, envN: c.k === 'env' ? c.N : undefined, start: t, how: null, pays: [] };
    S.goals.push(g); save(); UI.close('sh-chal'); renderHome(); openGoal(g.id);
    UI.toast(c.k === 'w52' ? 'Started. Week 1 is ' + m2(chalDue(g, 0)) : c.k === 'env' ? 'Started. Open your first envelope' : 'Started. Today is ' + m2(chalDue(g, 0)));
  };

  /* ---------- money in or out ---------- */
  var MF = null;
  var IN_NOTES = ['Payday', 'Gift', 'Sold something', 'Spare change'], OUT_NOTES = ['Spent it', 'Emergency'];
  function openMoney(gid, sign, amt, day, x) {
    var g = gById(gid); if (!g) return; x = x || {};
    MF = { gid: gid, sign: sign, v: amt ? String(amt) : '', note: x.note || '', k: x.k || null, n: x.n != null ? x.n : null, d: day || today(), to: null, rep: false, every: g.freq || 'week', fixed: x.n != null || x.k === 'int' || x.k === 'bonus' };
    $('#mf-t').textContent = sign > 0 ? (x.k === 'int' ? 'Interest paid' : x.k === 'bonus' ? 'A bonus' : 'Add money') : 'Take money out'; $('#mf-save').textContent = sign > 0 ? 'Add' : 'Take out';
    renderMoney(); UI.sheet('sh-money'); setTimeout(function () { var i = $('#mf-v'); if (i && !MF.v) i.focus(); }, 320);
  }
  function renderMoney() {
    var g = gById(MF.gid), per = perPeriod(g), quick = [], others = S.goals.filter(function (o) { return o.id !== g.id && !o.kind; });
    if (MF.sign > 0) { if (per) quick.push([per, m2(per)]); if (g.reg && g.reg.v !== per) quick.push([g.reg.v, m2(g.reg.v)]); [5, 10, 20, 50].forEach(function (q) { if (!quick.some(function (x) { return x[0] === q; })) quick.push([q, m2(q)]); }); }
    else { var all = saved(g); quick = [10, 20, 50, 100].filter(function (q) { return q < all; }).slice(0, 3).map(function (q) { return [q, m2(q)]; }); if (all > 0) quick.push([all, 'All ' + m2(all)]); }
    var html = '<div class="sv-amtbox"><span>' + esc(cur()) + '</span><input enterkeyhint="done" id="mf-v" type="text" inputmode="decimal" maxlength="9" placeholder="0" value="' + esc(MF.v) + '" aria-label="Amount"></div>';
    if (!MF.fixed) html += '<div class="ui-chips" style="justify-content:center">' + quick.slice(0, 5).map(function (q) { return '<button type="button" class="ui-chip' + (parseAmt(MF.v) === q[0] ? ' on' : '') + '" data-q="' + q[0] + '">' + esc(q[1]) + '</button>'; }).join('') + '</div>';
    if (MF.sign > 0 && !MF.fixed) html += '<div class="sv-lab">Where it came from (if you like)</div><div class="ui-chips">' + IN_NOTES.map(function (t) { return '<button type="button" class="ui-chip' + (MF.note === t ? ' on' : '') + '" data-nt="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
    if (MF.sign < 0) html += '<div class="sv-lab">Where it went</div><div class="ui-chips">' + OUT_NOTES.map(function (t) { return '<button type="button" class="ui-chip' + (MF.note === t && !MF.to ? ' on' : '') + '" data-nt="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + (others.length ? '<button type="button" class="ui-chip' + (MF.to ? ' on' : '') + '" id="mf-move">To another goal</button>' : '') + '</div>' +
      (MF.to ? '<div class="sv-lab">Which goal</div><div class="ui-chips">' + others.map(function (o) { return '<button type="button" class="ui-chip' + (MF.to === o.id ? ' on' : '') + '" data-to="' + o.id + '">' + esc(o.name) + '</button>'; }).join('') + '</div>' : '');
    html += '<input enterkeyhint="done" class="ui-input" id="mf-note" type="text" maxlength="40" placeholder="' + (MF.sign > 0 ? 'A note, like birthday money' : 'A note, like a car repair') + '" value="' + esc(MF.note) + '" style="margin-top:10px">';
    html += '<div class="sv-lab">When</div><div class="ui-chips"><button type="button" class="ui-chip' + (MF.d === today() ? ' on' : '') + '" data-md="' + today() + '">Today</button><button type="button" class="ui-chip' + (MF.d === addDays(today(), -1) ? ' on' : '') + '" data-md="' + addDays(today(), -1) + '">Yesterday</button><input class="ui-input" type="date" id="mf-d" value="' + MF.d + '" max="' + today() + '" style="width:auto;flex:1;min-width:140px;height:34px"></div>';
    if (MF.sign > 0 && !MF.fixed && !g.kind && !g.reg) {
      html += '<div class="ui-list" style="margin:18px 0 0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Repeat it</span><span class="ui-row-sub">Adds itself, like a standing order</span></span><button class="ui-switch" type="button" role="switch" id="mf-rep" aria-label="Repeat it"></button></div></div>';
      if (MF.rep) html += '<div class="ui-seg" id="mf-every" style="margin-top:10px">' + ['week', 'fort', 'month'].map(function (k) { return '<button type="button" data-v="' + k + '"' + (MF.every === k ? ' class="on"' : '') + '>' + FREQ[k][2] + '</button>'; }).join('') + '</div><p class="sv-help">The next one adds itself on <strong>' + wk(addPer(MF.d, 1, MF.every)) + '</strong>.</p>';
    }
    html += '<div style="height:14px"></div>';
    $('#mf-body').innerHTML = html;
    var fit = function () { var i = $('#mf-v'); i.style.width = amtW(i.value); };
    fit();
    $('#mf-v').oninput = function () { MF.v = this.value; fit(); };
    $('#mf-note').oninput = function () { MF.note = this.value; $$('#mf-body [data-nt]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-nt') === MF.note && !MF.to); }); };
    $$('#mf-body [data-q]').forEach(function (b) { b.onclick = function () { MF.v = b.getAttribute('data-q'); $('#mf-v').value = MF.v; fit(); $$('#mf-body [data-q]').forEach(function (c) { c.classList.toggle('on', c === b); }); }; });
    $$('#mf-body [data-nt]').forEach(function (b) { b.onclick = function () { var t = b.getAttribute('data-nt'); MF.note = MF.note === t && !MF.to ? '' : t; MF.to = null; renderMoney(); }; });
    var mv = $('#mf-move'); if (mv) mv.onclick = function () { MF.to = MF.to ? null : (others[0] && others[0].id); if (MF.to) MF.note = ''; renderMoney(); };
    $$('#mf-body [data-to]').forEach(function (b) { b.onclick = function () { MF.to = b.getAttribute('data-to'); renderMoney(); }; });
    $$('#mf-body [data-md]').forEach(function (b) { b.onclick = function () { MF.d = b.getAttribute('data-md'); renderMoney(); }; });
    $('#mf-d').onchange = function () { if (this.value) { MF.d = this.value > today() ? today() : this.value; renderMoney(); } };
    var rp = $('#mf-rep'); if (rp) { UI.sw(rp, MF.rep); rp.onclick = function () { MF.rep = !MF.rep; renderMoney(); }; }
    $$('#mf-every [data-v]').forEach(function (b) { b.onclick = function () { MF.every = b.getAttribute('data-v'); renderMoney(); }; });
  }
  $('#mf-save').onclick = function () {
    var g = gById(MF.gid), v = parseAmt(MF.v);
    if (!v) { UI.need($('#mf-v'), 'How much?'); return; }
    if (MF.sign < 0 && v > saved(g) + 0.004) { UI.need($('#mf-v'), 'There’s ' + money(saved(g), 2) + ' in this goal'); return; }
    var was = done(g), before = frac(g) || 0, to = MF.to ? gById(MF.to) : null, toWas = to ? done(to) : false;
    var p = { id: uid(), d: MF.d, v: MF.sign * v, note: (MF.note || '').trim() };
    if (MF.k) p.k = MF.k; if (MF.n != null) p.n = MF.n;
    if (to) { p.k = 'move'; p.note = p.note || 'To ' + to.name; to.pays.push({ id: uid(), d: MF.d, v: v, note: 'From ' + g.name, k: 'move' }); if (!toWas && done(to)) to.fin = MF.d; }
    g.pays.push(p);
    if (!was && done(g)) g.fin = today(); if (was && !done(g)) g.fin = null;
    if (MF.rep && MF.sign > 0) g.reg = { v: v, every: MF.every, next: addPer(MF.d, 1, MF.every), on: true };
    save(); UI.close('sh-money'); afterRegs(); renderGoal(); renderHome();
    var after = frac(g) || 0, hit = [0.25, 0.5, 0.75].filter(function (m) { return before < m && after >= m; }).pop();
    if (!was && done(g)) { celebrate(g); return; }
    if (to && !toWas && done(to)) { celebrate(to); return; }
    UI.toast(MF.sign > 0 ? '+' + money(v, 2) + ' to ' + g.name + (hit && UI.on('miles') ? '. ' + (hit === 0.5 ? 'Halfway there' : Math.round(hit * 100) + '% there') : '') + (MF.rep ? '. It repeats ' + FREQ[MF.every][1] : '') : to ? money(v, 2) + ' moved to ' + to.name : money(v, 2) + ' taken out');
  };

  /* ---------- regular payments ---------- */
  var RG = null;
  function openReg(gid) {
    var g = gById(gid); if (!g) return; var r = g.reg;
    RG = { gid: gid, v: r ? String(r.v) : (perPeriod(g) ? String(perPeriod(g)) : ''), every: r ? r.every : g.freq || 'week', next: r ? r.next : addDays(today(), 1), had: !!r };
    renderReg(); UI.sheet('sh-reg');
  }
  function renderReg() {
    var g = gById(RG.gid), t = today(), soon = [t, addDays(t, 1)];
    for (var i = 2; i < 8; i++) { var k = addDays(t, i); if (new Date(k + 'T12:00').getDay() === 5) soon.push(k); }
    var html = '<div class="sv-amtbox"><span>' + esc(cur()) + '</span><input enterkeyhint="done" id="rg-v" type="text" inputmode="decimal" maxlength="9" placeholder="0" value="' + esc(RG.v) + '" aria-label="Amount"></div>' +
      '<div class="sv-lab">How often</div><div class="ui-seg" id="rg-every">' + ['week', 'fort', 'month'].map(function (k) { return '<button type="button" data-v="' + k + '"' + (RG.every === k ? ' class="on"' : '') + '>' + FREQ[k][2] + '</button>'; }).join('') + '</div>' +
      '<div class="sv-lab">The next one</div><div class="ui-chips">' + soon.map(function (k, i) { return '<button type="button" class="ui-chip' + (RG.next === k ? ' on' : '') + '" data-rn="' + k + '">' + (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : nice(k, { weekday: 'long' })) + '</button>'; }).join('') + '<input class="ui-input" type="date" id="rg-d" value="' + RG.next + '" min="' + t + '" style="width:auto;flex:1;min-width:140px;height:34px"></div>' +
      '<p class="sv-help">' + (parseAmt(RG.v) ? '<strong>' + money(parseAmt(RG.v), 2) + '</strong> ' + esc(regWords({ every: RG.every, next: RG.next })) + ', starting ' + wk(RG.next) + '. ' : '') + 'It adds itself to ' + esc(g.name) + ' on the day, so it matches the standing order you set up with your bank.</p>' +
      (RG.had ? '<button class="ui-btn danger block" type="button" id="rg-stop" style="margin-top:18px">Stop this regular payment</button>' : '') + '<div style="height:14px"></div>';
    $('#rg-body').innerHTML = html;
    var vi = $('#rg-v'); vi.style.width = amtW(vi.value);
    vi.oninput = function () { RG.v = this.value; this.style.width = amtW(this.value); };
    vi.onchange = function () { renderReg(); };
    $$('#rg-every [data-v]').forEach(function (b) { b.onclick = function () { RG.every = b.getAttribute('data-v'); renderReg(); }; });
    $$('#rg-body [data-rn]').forEach(function (b) { b.onclick = function () { RG.next = b.getAttribute('data-rn'); renderReg(); }; });
    $('#rg-d').onchange = function () { if (this.value) { RG.next = this.value < today() ? today() : this.value; renderReg(); } };
    var st = $('#rg-stop'); if (st) st.onclick = function () { var g2 = gById(RG.gid), was = g2.reg; g2.reg = null; save(); UI.close('sh-reg'); renderGoal(); renderHome(); UI.toast('Regular payment stopped', { undo: function () { g2.reg = was; save(); renderGoal(); renderHome(); } }); };
  }
  $('#rg-save').onclick = function () {
    var g = gById(RG.gid), v = parseAmt(RG.v); if (!v) { UI.need($('#rg-v'), 'How much each time?'); return; }
    g.reg = { v: v, every: RG.every, next: RG.next < today() ? today() : RG.next, on: true };
    save(); UI.close('sh-reg'); afterRegs(); renderGoal(); renderHome();
    if (!done(g)) UI.toast(money(v, 2) + ' ' + regWords(g.reg) + '. Next on ' + wk(g.reg.next));
  };
  // regular payments due up to today add themselves; a goal that is reached stops its own
  function runRegs() {
    var added = 0, t = today(), hit = [];
    S.goals.forEach(function (g) {
      var r = g.reg, guard = 0; if (!r || !r.on || !r.v || !r.next) return;
      while (r.next <= t && guard < 200) {
        if (done(g)) { r.on = false; break; }
        g.pays.push({ id: uid(), d: r.next, v: r.v, note: 'Regular payment', k: 'auto' }); added++; guard++;
        r.next = addPer(r.next, 1, r.every);
        if (done(g)) { g.fin = g.pays[g.pays.length - 1].d; r.on = false; hit.push(g); }
      }
    });
    if (added) save();
    return { added: added, hit: hit };
  }
  function afterRegs(quiet) {
    var r = runRegs(); if (!r.added) return;
    if (r.hit.length) celebrate(r.hit[0], true);
    else if (!quiet) UI.toast(r.added === 1 ? 'A regular payment was added' : r.added + ' regular payments were added');
  }

  /* ---------- the party when a goal is reached ---------- */
  function celebrate(g, regPaused) {
    if (g.reg && g.reg.on) { g.reg.on = false; regPaused = true; save(); }
    var first = g.pays.map(function (p) { return p.d; }).sort()[0], took = first ? between(first, g.fin || today()) : 0;
    var dur = took >= 60 ? Math.round(took / 30.44) + ' months' : took >= 14 ? Math.round(took / 7) + ' weeks' : took > 1 ? took + ' days' : '';
    var conf = '', cols = [g.col, '#f3b23c', '#e0603a', '#2f6fd6', '#8a55d6', '#1b9aaa'], R = rng(g.id + 'y');
    for (var i = 0; i < 34; i++) conf += '<i style="left:' + (R() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';--d:' + (2.2 + R() * 1.8).toFixed(2) + 's;--w:' + (R() * 2.2).toFixed(2) + 's;--r:' + Math.round(200 + R() * 600) + 'deg;--y:' + (R() * 90).toFixed(0) + '%;transform:rotate(' + Math.round(R() * 180) + 'deg);width:' + (5 + R() * 5).toFixed(1) + 'px"></i>';
    $('#yy-body').innerHTML = '<div class="sv-yay"><div class="sv-conf" aria-hidden="true">' + conf + '</div>' + jar(1, g.col, 'jar', 'y' + g.id, g.photo) + '<h2>Goal reached</h2><div class="big">' + money(saved(g)) + '</div><p>saved for ' + esc(g.name) + (dur ? ', in ' + dur : '') + '.</p>' +
      (regPaused ? '<p class="sv-note" style="text-align:left">Its regular payment has stopped here. If you set up a standing order with your bank, remember to stop that too.</p>' : '') +
      '<div class="acts"><button class="ui-btn block" type="button" id="yy-new">Start a new goal</button><button class="ui-btn gray block" type="button" id="yy-more">Keep saving into it</button><button class="ui-btn plain block" type="button" id="yy-ok">Done</button></div></div>';
    UI.sheet('sh-yay');
    $('#yy-new').onclick = function () { UI.close('sh-yay'); setTimeout(function () { openGoalForm(null); }, 280); };
    $('#yy-more').onclick = function () { UI.close('sh-yay'); setTimeout(function () { openGoalForm(g.id, null, 'target'); }, 280); };
    $('#yy-ok').onclick = function () { UI.close('sh-yay'); };
  }

  /* ---------- a goal: new or changed ---------- */
  var GF = null, FIND = null;
  function shrink(src, max) {
    return new Promise(function (res) {
      try {
        var im = new Image(); im.onload = function () { try { var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.78)); } catch (e) { res(src); } };
        im.onerror = function () { res(''); }; im.src = src;
      } catch (e) { res(src); }
    });
  }
  var photoRoom = function (exceptId) { return S.goals.reduce(function (n, g) { return n + (g.id !== exceptId && g.photo ? g.photo.length : 0); }, 0) < 2200000; };
  function openGoalForm(id, pre, focus) {
    var g = id ? gById(id) : null;
    GF = g ? JSON.parse(JSON.stringify(g)) : Object.assign({ id: null, name: '', pic: 'star', col: COLS[0], target: null, date: null, freq: 'week', how: null, each: null, kept: null, rate: null, photo: null, credit: '', pays: [], first: '' }, pre || {});
    GF.isNew = !g; GF.noLimit = !!g && !g.target && !g.kind;
    FIND = { open: false, q: '', busy: false, res: null, none: false };
    $('#gf-t').textContent = g ? 'Edit goal' : 'New goal';
    renderGF(); UI.sheet('sh-goal');
    if (focus) setTimeout(function () { var el = $('#gf-' + focus); if (!el) return; el.scrollIntoView({ block: 'center' }); if (el.tagName === 'INPUT') el.focus(); }, 360);
  }
  function gfSaved(p) { return p.isNew ? (parseAmt(p.first) || 0) : p.pays.reduce(function (a, x) { return a + x.v; }, 0); }
  function renderGF() {
    var p = GF, body = $('#gf-body'), sc = body.parentNode, y = sc.scrollTop, canPhoto = !!(host && typeof host.photo === 'function'), canFind = !!(host && typeof host.web === 'function'), html = '';
    html += '<div class="sv-lab" style="margin-top:6px">What you’re saving for</div><input enterkeyhint="done" class="ui-input" id="gf-name" type="text" maxlength="32" placeholder="Like a summer holiday" value="' + esc(p.name) + '">';
    html += '<div class="sv-lab">Its picture</div><div class="sv-pics" style="--c:' + p.col + '">' + CHOOSE.map(function (k) { return '<button type="button" class="sv-pic' + (p.pic === k ? ' on' : '') + '" data-pic="' + k + '" aria-label="' + k + '">' + pic(k) + '</button>'; }).join('') + '</div>';
    if (canPhoto || canFind || p.photo) {
      html += '<div class="sv-lab">A photo of it, if you like</div>';
      if (p.photo) html += '<div class="sv-found"><img alt="" src="' + esc(p.photo) + '"><div><small>' + (p.credit ? esc(p.credit) : 'It fills the jar as you save') + '</small><div class="b"><button class="ui-btn small gray" type="button" id="gf-unph">Remove photo</button></div></div></div>';
      else {
        html += '<div class="sv-opts">' + (canPhoto ? '<button type="button" class="sv-opt" id="gf-ph">' + icon('camera') + 'Use my photo</button>' : '') + (canFind ? '<button type="button" class="sv-opt' + (FIND.open ? ' on' : '') + '" id="gf-find">' + icon('search') + 'Find one</button>' : '') + '</div>';
        if (FIND.open) html += '<div class="sv-find"><input enterkeyhint="search" class="ui-input" id="gf-q" type="text" maxlength="40" placeholder="Like Algarve beach" value="' + esc(FIND.q) + '"><button class="ui-btn small" type="button" id="gf-go">Search</button></div>' +
          (FIND.busy ? '<p class="sv-help">Looking…</p>' : FIND.res ? '<div class="sv-found"><img alt="" src="' + esc(FIND.res.img) + '"><div><small>' + esc(FIND.res.credit || 'From Wikimedia Commons') + '</small><div class="b"><button class="ui-btn small" type="button" id="gf-use">Use this</button><button class="ui-btn small gray" type="button" id="gf-again">Other words</button></div></div></div>' : FIND.none ? '<p class="sv-help">' + (FIND.none === 'not' ? 'Nothing was looked up. Tap Search to try again.' : 'Nothing found for that. Try the name of the place or the thing.') + '</p>' : '');
      }
    }
    html += '<div class="sv-lab">Its colour</div><div class="sv-cols">' + COLS.map(function (c) { return '<button type="button" class="sv-col' + (p.col === c ? ' on' : '') + '" data-col="' + c + '" style="--c:' + c + '" aria-label="Colour"></button>'; }).join('') + '</div>';
    if (!p.kind) {
      html += '<div class="sv-lab">How much</div><div class="ui-seg" id="gf-lim"><button type="button" data-v="1"' + (!p.noLimit ? ' class="on"' : '') + '>A set amount</button><button type="button" data-v="0"' + (p.noLimit ? ' class="on"' : '') + '>No limit</button></div>' +
        (!p.noLimit ? '<input enterkeyhint="done" class="ui-input" id="gf-target" type="text" inputmode="decimal" maxlength="9" placeholder="' + esc(cur()) + ' How much in all" value="' + (p.target ? esc(p.target) : '') + '" style="margin-top:10px">' : '');
      if (!p.noLimit) {
        var left = (p.target || 0) - gfSaved(p), help = '';
        if (p.how === 'date' && p.date && p.target && left > 0) help = 'That’s <strong>' + money(Math.ceil(left / perUntil(p.date, p.freq) * 100) / 100, 2) + ' ' + FREQ[p.freq][1] + '</strong> to get there.';
        if (p.how === 'each' && p.each && p.target && left > 0) help = 'You’ll get there by <strong>' + nice(addPer(today(), Math.ceil(left / p.each), p.freq), { month: 'long', year: 'numeric' }) + '</strong>.';
        html += '<div data-f="plan"><div class="sv-lab">How you’ll get there</div><div class="sv-opts" id="gf-how">' + [['date', 'calendar', 'By a date'], ['each', 'repeat', 'So much each time']].map(function (x) { return '<button type="button" class="sv-opt' + (p.how === x[0] ? ' on' : '') + '" data-how="' + x[0] + '">' + icon(x[1]) + x[2] + '</button>'; }).join('') + '</div>' +
          (p.how === 'date' ? '<input class="ui-input" type="date" id="gf-date" value="' + (p.date || addDays(today(), 180)) + '" min="' + addDays(today(), 1) + '" style="margin-top:10px">' : '') +
          (p.how === 'each' ? '<input enterkeyhint="done" class="ui-input" id="gf-each" type="text" inputmode="decimal" maxlength="8" placeholder="' + esc(cur()) + ' How much each time" value="' + (p.each ? esc(p.each) : '') + '" style="margin-top:10px">' : '') +
          (p.how ? '<div class="sv-lab">How often you put money in</div><div class="ui-seg" id="gf-freq">' + ['week', 'fort', 'month'].map(function (k) { return '<button type="button" data-v="' + k + '"' + (p.freq === k ? ' class="on"' : '') + '>' + FREQ[k][2] + '</button>'; }).join('') + '</div>' : '<p class="sv-help">Or leave it, and see when you’ll get there at the pace you save.</p>') +
          (help ? '<p class="sv-help">' + help + '</p>' : '') + '</div>';
      }
    }
    html += '<div data-f="isa"><div class="sv-lab" id="gf-kept">Where it’s kept</div><div class="sv-opts">' + Object.keys(KEPT).map(function (k) { return '<button type="button" class="sv-opt' + (p.kept === k ? ' on' : '') + '" data-kept="' + k + '">' + pic(KEPT[k][1]) + KEPT[k][0] + '</button>'; }).join('') + '</div>' +
      (KEPT[p.kept] && KEPT[p.kept][2] ? '<div class="sv-lab">Its interest rate (AER)</div><input enterkeyhint="done" class="ui-input" id="gf-rate" type="text" inputmode="decimal" maxlength="5" placeholder="Like 4.2" value="' + (p.rate ? esc(p.rate) : '') + '"><p class="sv-help">The yearly rate your bank shows, as a percentage. Leave it empty if you’re not sure.</p>' : '') + '</div>';
    if (p.isNew) html += '<div class="sv-lab">Already put aside, if you have</div><input enterkeyhint="done" class="ui-input" id="gf-first" type="text" inputmode="decimal" maxlength="9" placeholder="' + esc(cur()) + '0" value="' + esc(p.first || '') + '">';
    html += '<div style="height:20px"></div>';
    body.innerHTML = html; sc.scrollTop = y;
    var on = function (sel, fn) { var el = $(sel); if (el) el.onclick = fn; };
    $('#gf-name').oninput = function () { p.name = this.value; };
    $$('[data-pic]', body).forEach(function (b) { b.onclick = function () { p.pic = b.getAttribute('data-pic'); renderGF(); }; });
    $$('[data-col]', body).forEach(function (b) { b.onclick = function () { p.col = b.getAttribute('data-col'); renderGF(); }; });
    on('#gf-unph', function () { p.photo = null; p.credit = ''; renderGF(); });
    on('#gf-ph', async function () {
      if (!photoRoom(p.id)) { UI.toast('No room for more photos. Remove one from another goal first.'); return; }
      var r = null; try { r = await host.photo(); } catch (e) { r = null; }
      if (r && r.thumb) { var s = await shrink(r.thumb, 640); if (s) { p.photo = s; p.credit = ''; renderGF(); } else UI.toast('That photo didn’t work'); }
    });
    on('#gf-find', function () { FIND.open = !FIND.open; if (FIND.open && !FIND.q) FIND.q = p.name; renderGF(); var q = $('#gf-q'); if (q) q.focus(); });
    var q = $('#gf-q'); if (q) { q.oninput = function () { FIND.q = this.value; }; q.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); search(); } }; }
    on('#gf-go', search);
    on('#gf-use', function () { if (!photoRoom(p.id)) { UI.toast('No room for more photos. Remove one from another goal first.'); return; } p.photo = FIND.res.img; p.credit = FIND.res.credit || ''; FIND = { open: false, q: '', busy: false, res: null, none: false }; renderGF(); });
    on('#gf-again', function () { FIND.res = null; FIND.none = false; renderGF(); var q2 = $('#gf-q'); if (q2) { q2.focus(); q2.select(); } });
    $$('#gf-lim [data-v]', body).forEach(function (b) { b.onclick = function () { p.noLimit = b.getAttribute('data-v') === '0'; renderGF(); }; });
    var later = function (el, fn) { clearTimeout(el._t); el._t = setTimeout(function () { var id = el.id, pos = el.selectionStart; fn(); renderGF(); var n = $('#' + id); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* not a text box */ } } }, 700); };
    var t = $('#gf-target'); if (t) t.oninput = function () { p.target = parseAmt(this.value); if (p.how) later(t, function () {}); };
    $$('#gf-how [data-how]', body).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-how'); p.how = p.how === v ? null : v; if (p.how === 'date' && !p.date) p.date = addDays(today(), 180); renderGF(); }; });
    var d = $('#gf-date'); if (d) d.onchange = function () { if (d.value) { p.date = d.value <= today() ? addDays(today(), 1) : d.value; renderGF(); } };
    var e1 = $('#gf-each'); if (e1) e1.oninput = function () { p.each = parseAmt(this.value); later(e1, function () {}); };
    $$('#gf-freq [data-v]', body).forEach(function (b) { b.onclick = function () { p.freq = b.getAttribute('data-v'); renderGF(); }; });
    $$('[data-kept]', body).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-kept'); p.kept = p.kept === k ? null : k; renderGF(); }; });
    var rt = $('#gf-rate'); if (rt) rt.oninput = function () { var v = parseFloat(String(this.value).replace(',', '.')); p.rate = isFinite(v) && v > 0 && v < 30 ? Math.round(v * 100) / 100 : null; };
    var f = $('#gf-first'); if (f) f.oninput = function () { p.first = this.value; };
  }
  async function search() {
    var w = (FIND.q || '').trim(); if (!w) { UI.need($('#gf-q'), 'What should it look for?'); return; }
    FIND.busy = true; FIND.res = null; FIND.none = false; renderGF();
    var a = null; try { a = await host.web('image', { q: w }); } catch (e) { a = null; }
    var img = a && a.found && a.image ? await shrink(a.image, 640) : '';
    FIND.busy = false; if (img) FIND.res = { img: img, credit: a.credit || '' }; else FIND.none = a ? true : 'not'; // no answer at all ("Not now", no signal) is not "none found"
    if (GF) renderGF();
  }
  $('#gf-save').onclick = function () {
    var p = GF;
    if (!(p.name || '').trim()) { UI.need($('#gf-name'), 'What are you saving for?'); return; }
    if (!p.kind && !p.noLimit && !p.target) { UI.need($('#gf-target'), 'How much in all?'); return; }
    if (!p.kind && !p.noLimit && p.how === 'each' && !p.each) { UI.need($('#gf-each'), 'How much each time?'); return; }
    var g = p.isNew ? { id: uid(), pays: [], start: today() } : gById(p.id), wasDone = !p.isNew && done(g);
    g.name = p.name.trim(); g.pic = p.pic; g.col = p.col; g.photo = p.photo || null; g.credit = p.photo ? p.credit || '' : '';
    if (!p.kind) { g.target = p.noLimit ? null : p.target; g.how = p.noLimit ? null : p.how || null; g.freq = p.freq || 'week'; g.date = g.how === 'date' ? p.date || addDays(today(), 180) : null; g.each = g.how === 'each' ? p.each : null; }
    g.kept = p.kept || null; g.rate = KEPT[g.kept] && KEPT[g.kept][2] && p.rate > 0 ? p.rate : null;
    if (p.isNew) { var first = parseAmt(p.first); if (first) g.pays.push({ id: uid(), d: today(), v: first, note: 'Already put aside' }); S.goals.push(g); }
    var reached = !wasDone && done(g);
    if (done(g) && !g.fin) g.fin = today(); if (!done(g)) g.fin = null;
    PL = null; save(); UI.close('sh-goal'); renderHome();
    if (UI.top() === 'gl') renderGoal(); else if (p.isNew) openGoal(g.id);
    if (reached) celebrate(g); else UI.toast(p.isNew ? g.name + ' added' : 'Saved');
  };

  /* ---------- all your saving ---------- */
  function renderOv() {
    var t = today(), goals = S.goals, mk = t.slice(0, 7), yk = t.slice(0, 4), html = '';
    var put = function (g, pred) { return g.pays.filter(function (p) { return p.v > 0 && p.k !== 'move' && pred(p); }).reduce(function (x, p) { return x + p.v; }, 0); };
    var ins = function (pred) { return goals.reduce(function (a, g) { return a + put(g, pred); }, 0); };
    var tot = goals.reduce(function (a, g) { return a + Math.max(0, saved(g)); }, 0), withT = goals.filter(function (g) { return g.target; }), tgt = withT.reduce(function (a, g) { return a + g.target; }, 0), tsv = withT.reduce(function (a, g) { return a + Math.min(g.target, Math.max(0, saved(g))); }, 0);
    var months = []; for (var i = 11; i >= 0; i--) months.push(addMonths(mk + '-01', -i).slice(0, 7));
    var all = []; goals.forEach(function (g) { g.pays.forEach(function (p) { all.push(p); }); });
    var firstM = all.map(function (p) { return p.d; }).sort()[0], firstMk = firstM ? firstM.slice(0, 7) : mk;
    var full = months.slice(0, 11).filter(function (m) { return m >= firstMk; }).slice(-6), avg = full.length ? full.reduce(function (a, m) { return a + ins(function (p) { return p.d.slice(0, 7) === m; }); }, 0) / full.length : 0;
    html += '<div class="ui-head"><h1 class="ui-largetitle">Your saving</h1></div><div class="sv-ovtop"><small>Saved in all</small><b>' + money(tot) + '</b><span>Across ' + goals.length + ' goal' + (goals.length === 1 ? '' : 's') + (tgt ? ', ' + Math.floor(tsv / tgt * 100) + '% of the way to ' + money(tgt) : '') + '</span></div>';
    html += '<div class="sv-ov3"><div><b>' + money(ins(function (p) { return p.d.slice(0, 7) === mk; })) + '</b><small>This month</small></div><div><b>' + money(ins(function (p) { return p.d.slice(0, 4) === yk; })) + '</b><small>This year</small></div><div><b>' + money(avg) + '</b><small>Usual month</small></div></div>';
    var shown = goals.filter(function (g) { return months.some(function (m) { return put(g, function (p) { return p.d.slice(0, 7) === m; }) > 0; }); });
    html += '<div class="sv-sec"><div class="sv-sh"><h2>Each month</h2><span>Money put in</span></div><div class="sv-card"><div id="ov-bars"></div>' + (shown.length ? '<div class="sv-legend">' + shown.map(function (g) { return '<span><i style="background:' + g.col + '"></i>' + esc(g.name) + '</span>'; }).join('') + '</div>' : '') + '</div></div>';
    html += '<div class="sv-sec"><div class="sv-sh"><h2>How it’s grown</h2><span>All your goals</span></div><div class="sv-card"><div id="ov-line"></div></div></div>';
    var regs = goals.filter(function (g) { return g.reg && g.reg.on; });
    if (regs.length) {
      var perMonth = regs.reduce(function (a, g) { return a + g.reg.v * (g.reg.every === 'month' ? 1 : g.reg.every === 'fort' ? 26 / 12 : 52 / 12); }, 0);
      html += '<div class="sv-sec"><div class="sv-sh"><h2>Regular payments</h2><span>About ' + money(perMonth) + ' a month</span></div><div class="ui-list sv-reglist" style="margin:0 var(--side)">' + regs.map(function (g) { return '<button class="ui-row" type="button" data-og="' + g.id + '"><span class="ui-row-icon sv-ri" style="background:' + g.col + '">' + pic(g.pic) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(g.name) + '</span><span class="ui-row-sub">' + esc(m2(g.reg.v) + ' ' + regWords(g.reg) + ', next ' + wk(g.reg.next)) + '</span></span></button>'; }).join('') + '</div></div>';
    }
    if (UI.on('isa')) {
      var ty = taxYear(t), isaG = goals.filter(function (g) { return KEPT[g.kept] && KEPT[g.kept][3]; }), intAll = goals.reduce(function (a, g) { return a + intEarned(g); }, 0), intNow = goals.reduce(function (a, g) { return a + Math.max(0, saved(g)) * mRate(g); }, 0);
      if (intAll || intNow) html += '<div class="sv-sec" data-f="isa"><div class="sv-sh"><h2>Interest</h2></div><div class="sv-figs" style="margin:0 var(--side)"><div><b>' + money(intAll, 2) + '</b><small>Earned in all</small></div><div><b>' + money(goals.reduce(function (a, g) { return a + intEarned(g, ty.a); }, 0), 2) + '</b><small>This tax year</small></div><div><b>' + money(intNow, 2) + '</b><small>A month at today’s rates</small></div><div><b>' + money(intNow * 12, 2) + '</b><small>A year at today’s rates</small></div></div></div>';
      if (isaG.length && cur() === '£') {
        var used = paidIn(isaG, ty), lisaG = isaG.filter(function (g) { return g.kept === 'lisa'; }), lisa = paidIn(lisaG, ty), bonus = Math.min(1000, Math.min(lisa, 4000) * 0.25), w1 = Math.min(100, (used - Math.min(lisa, used)) / 200), w2 = Math.min(100 - w1, Math.min(lisa, used) / 200), daysLeft = between(t, ty.b);
        html += '<div class="sv-sec" data-f="isa"><div class="sv-sh"><h2>ISA allowance</h2><span>' + ty.label + '</span></div><div class="sv-card sv-isa"><div class="row"><span>Put in this tax year</span><b>£' + Math.round(used).toLocaleString('en-GB') + ' of £20,000</b></div><div class="bar"><i style="width:' + w1.toFixed(1) + '%;background:var(--accent)"></i><i style="width:' + w2.toFixed(1) + '%;background:var(--gold)"></i></div><div class="row"><span>£' + Math.max(0, Math.round(20000 - used)).toLocaleString('en-GB') + ' left</span><span>' + daysLeft + ' days to 5 April</span></div>' +
          (lisaG.length ? '<p class="sv-note">Lifetime ISA: <strong>£' + Math.round(lisa).toLocaleString('en-GB') + ' of £4,000</strong> this tax year, so about <strong>£' + bonus.toFixed(2) + '</strong> in government bonus.</p>' : '') +
          '<p class="yr" style="margin:12px 0 0">You can put up to £20,000 a year into ISAs, from 6 April to 5 April. Up to £4,000 of it can go into a Lifetime ISA. Only what you put in counts: interest and the bonus don’t.</p></div></div>';
      }
    }
    var fin = goals.filter(done);
    if (fin.length) html += '<div class="sv-sec"><div class="sv-sh"><h2>Goals reached</h2><span>' + fin.length + '</span></div><div class="ui-list" style="margin:0 var(--side)">' + fin.map(function (g) { return '<button class="ui-row" type="button" data-og="' + g.id + '"><span class="ui-row-icon sv-ri" style="background:' + g.col + ';color:#fff">' + pic('trophy') + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(g.name) + '</span><span class="ui-row-sub">' + (g.fin ? 'Reached ' + short(g.fin) : 'Reached') + '</span></span><span class="ui-row-value">' + money(g.target) + '</span></button>'; }).join('') + '</div></div>';
    html += '<div style="height:28px"></div>';
    $('#ov-body').innerHTML = html;
    var mname = function (m) { return new Date(m + '-15T12:00').toLocaleDateString('en-GB', { month: 'short' }); };
    UI.bars($('#ov-bars'), { items: months.map(function (m) { var parts = goals.map(function (g) { return { v: put(g, function (p) { return p.d.slice(0, 7) === m; }), color: g.col }; }).filter(function (x) { return x.v > 0; }); return { label: mname(m), v: parts.reduce(function (a, x) { return a + x.v; }, 0), parts: parts }; }), fmt: function (v) { return money(v); }, height: 150 });
    var pts = [], from = months.filter(function (m) { return m >= firstMk; });
    (from.length ? from : [mk]).forEach(function (m) { var end = m === mk ? t : addDays(addMonths(m + '-01', 1), -1); pts.push({ t: end, v: Math.max(0, all.filter(function (p) { return p.d <= end; }).reduce(function (a, p) { return a + p.v; }, 0)) }); });
    if (pts.length < 2 && firstM) pts.unshift({ t: addDays(firstM, -1), v: 0 });
    UI.line($('#ov-line'), { points: pts, fmt: function (v) { var a = Math.abs(v); return a >= 10000 ? cur() + (v / 1000).toFixed(a >= 100000 ? 0 : 1).replace(/\\.0$/, '') + 'k' : money(Math.round(v), 0); }, height: 170 });
    $$('#ov-body [data-og]').forEach(function (b) { b.onclick = function () { GL = b.getAttribute('data-og'); PL = null; renderGoal(); UI.push('gl'); }; });
  }

  /* ---------- settings ---------- */
  function renderSet() {
    $$('#st-cur [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === cur()); });
    $$('#st-sort [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.set.sort); });
    UI.sw($('#st-fin'), !!S.set.fin);
  }
  $$('#st-cur [data-v]').forEach(function (b) { b.onclick = function () { S.set.cur = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  $$('#st-sort [data-v]').forEach(function (b) { b.onclick = function () { S.set.sort = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  $('#st-fin').onclick = function () { S.set.fin = !S.set.fin; save(); UI.sw(this, S.set.fin); renderHome(); };
  $('#st-copy').onclick = function () {
    var lines = ['goal\\ttarget\\tby\\tdate\\tin or out\\tamount\\tkind\\tnote'];
    S.goals.forEach(function (g) { g.pays.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (p) { lines.push([g.name, g.target || '', g.date || '', p.d, p.v < 0 ? 'out' : 'in', Math.abs(p.v).toFixed(2), ({ int: 'interest', bonus: 'bonus', auto: 'regular', move: 'moved' })[p.k] || '', p.note || ''].join('\\t')); }); if (!g.pays.length) lines.push([g.name, g.target || '', g.date || '', '', '', '', '', ''].join('\\t')); });
    $('#tx-text').value = lines.join('\\n'); UI.sheet('sh-text');
  };
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { UI.toast(ok ? 'Copied' : 'Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };
  $('#st-wipe').onclick = function () { var keep = JSON.stringify(S); S.goals = []; save(); UI.pop(); renderHome(); UI.toast('Everything deleted', { undo: function () { S = JSON.parse(keep); save(); renderHome(); } }); };

  /* ---------- moving around ---------- */
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); PL = null; renderHome(); if (UI.top() === 'ov') renderOv(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#h-add').innerHTML = icon('add'); $('#h-add').onclick = function () { openGoalForm(null); };
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { afterRegs(true); renderHome(); if (UI.top() === 'gl') renderGoal(); if (UI.top() === 'ov') renderOv(); } });
  var r0 = runRegs();
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
  if (r0.hit.length) celebrate(r0.hit[0], true); else if (r0.added) UI.toast(r0.added === 1 ? 'A regular payment was added' : r0.added + ' regular payments were added');
})();
<\/script>
</body>
</html>
`;export{e as default};