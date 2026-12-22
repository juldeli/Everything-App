var e=`<!doctype html>
<!-- NAME: Books
IDEA: Your shelf of books read, reading and next, with a timer for reading sessions, a goal for the year and what you've read in numbers.
SHORT: Track every book you read
PALETTE: #f7f4ee, #b3412e, #ffffff, #1f1a17, #2f6f6a
MODEL: Goodreads, Bookly, Reading List, Fable, StoryGraph, Bookmory -->
<html lang="en" data-seed="#b3412e" data-mood="light" data-corners="soft" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f7f4ee">
<title>Books</title>
<script type="application/json" id="ui-features">
[
{
"id": "goal",
"label": "Reading goal",
"say": "How many books this year, and whether you're on track",
"icon": "target",
"hide": "#goal"
},
{
"id": "shelf",
"label": "Your shelf",
"say": "The books you've read on a drawn wooden shelf",
"icon": "book",
"hide": ".bk-sec:has(#shelf)"
},
{
"id": "quotes",
"label": "Quotes",
"say": "Save the lines you love, with their page",
"icon": "note",
"hide": ".bk-sec:has(#b-quotes)"
},
{
"id": "stats",
"label": "Stats",
"say": "Your year in books, a calendar and badges",
"icon": "chart",
"hide": "[data-tab=st]"
},
{
"id": "streak",
"label": "Days in a row",
"say": "This week, with a freeze for one missed day, and pages or minutes a day",
"icon": "flame",
"hide": "#streak"
},
{
"id": "lists",
"label": "Your own lists",
"say": "Book club, holiday reads, anything",
"icon": "list",
"hide": ".bk-ltab, #b-lists-sec"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(31, 26, 23, .05), 0 10px 24px rgba(31, 26, 23, .08); --serif: "New York", "Iowan Old Style", Georgia, "Times New Roman", serif; }
.bk-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.bk-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.bk-top .ui-largetitle { margin: 0; }
.bk-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bk-rbs { display: flex; gap: 8px; }
.bk-rb { width: 44px; height: 44px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--surface); color: var(--ink); box-shadow: var(--lift); }
.bk-rb.fill { background: var(--accent); color: var(--accent-ink); }
.bk-rb:active { transform: scale(.9); transition-duration: 60ms; }
.bk-rb svg.ui-i { width: 22px; height: 22px; }

/* the cover, drawn for each book unless they add a photo */
.bk-cv { position: relative; aspect-ratio: 2 / 3; border-radius: 4px 6px 6px 4px; overflow: hidden; box-shadow: 0 1px 2px rgba(0, 0, 0, .12), 0 6px 14px rgba(0, 0, 0, .12); background: #ccc center / cover no-repeat; flex: none; }
.bk-cv::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0, 0, 0, .18), rgba(255, 255, 255, .08) 4%, transparent 9%); pointer-events: none; }
.bk-cv svg { width: 100%; height: 100%; display: block; }

/* the year's goal */
.bk-goal { display: flex; align-items: center; gap: 16px; margin: 18px var(--side) 0; }
.bk-goal .txt { flex: 1; min-width: 0; }
.bk-goal b { display: block; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.bk-goal small { display: block; font: 500 15px/20px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.bk-goal .bar { height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; margin-top: 10px; }
.bk-goal .bar i { display: block; height: 100%; border-radius: 4px; background: var(--accent); width: 0; transition: width 700ms var(--ease); }
.bk-goal .stack { position: relative; width: 74px; height: 64px; flex: none; }

/* currently reading */
.bk-now { display: flex; gap: 16px; overflow-x: auto; padding: 4px var(--side) 24px; margin-bottom: -14px; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); scrollbar-width: none; }
.bk-now::-webkit-scrollbar { display: none; }
.bk-cur { flex: none; width: 100%; display: flex; gap: 16px; scroll-snap-align: start; text-align: left; color: var(--ink); }
.bk-cur.many { width: calc(100% - 34px); }
.bk-cur .bk-cv { width: 104px; }
.bk-cur .info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.bk-cur h3 { margin: 2px 0 0; font: 700 20px/25px var(--serif); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bk-cur p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-cur .prog { margin-top: auto; }
.bk-cur .prog span { display: flex; justify-content: space-between; font: 600 13px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bk-cur .prog .bar { height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; margin: 6px 0 10px; }
.bk-cur .prog .bar i { display: block; height: 100%; background: var(--accent); border-radius: 3px; }
.bk-cur .acts { display: flex; gap: 8px; }
.bk-cur .acts .ui-btn { flex: 1; }

/* the shelf, drawn: spines of the books they've read */
.bk-shelf { margin: 0 var(--side); border-radius: 18px; overflow: hidden; background: linear-gradient(#efe6d6, #e6dac4); box-shadow: inset 0 1px 0 rgba(255, 255, 255, .6); padding: 14px 12px 0; }
.bk-row { display: flex; align-items: flex-end; gap: 3px; min-height: 120px; padding: 0 6px; position: relative; }
.bk-row::after { content: ""; position: absolute; left: -12px; right: -12px; bottom: -10px; height: 12px; background: linear-gradient(#b78e5e, #9c7447); box-shadow: 0 4px 8px rgba(80, 50, 20, .25); }
.bk-row + .bk-row { margin-top: 26px; }
.bk-spine { position: relative; flex: none; border-radius: 2px 2px 1px 1px; display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: inset -2px 0 0 rgba(0, 0, 0, .12), inset 2px 0 0 rgba(255, 255, 255, .15); }
.bk-spine span { writing-mode: vertical-rl; transform: rotate(180deg); font: 700 11px/1 var(--serif); letter-spacing: .02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-height: 92%; }
.bk-spine i { position: absolute; left: 0; right: 0; height: 3px; background: rgba(255, 255, 255, .35); }
.bk-lean { transform: rotate(-9deg); transform-origin: bottom right; margin-left: 8px; }
.bk-plant { flex: none; width: 34px; margin-left: auto; }
.bk-shelfpad { height: 24px; }
.bk-shelf .none { padding: 26px 10px 34px; text-align: center; font: 600 15px/21px var(--ui-font); color: #6a5236; }

.bk-sec { margin-top: 34px; }
.bk-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.bk-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.bk-sh span, .bk-sh button { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bk-sh button { color: var(--accent); font-weight: 600; }
.bk-tabs { display: flex; gap: 8px; padding: 0 var(--side); margin-bottom: 14px; overflow-x: auto; scrollbar-width: none; }
.bk-tabs::-webkit-scrollbar { display: none; }
.bk-tabs button { flex: none; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--fill); font: 600 15px/1 var(--ui-font); color: var(--ink); }
.bk-tabs button.on { background: var(--ink); color: var(--bg); }
.bk-ldot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 7px; vertical-align: 1px; }
.bk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px 14px; padding: 0 var(--side); }
.bk-cell { text-align: left; color: var(--ink); min-width: 0; }
.bk-cell .bk-cv { width: 100%; }
.bk-cell b { display: block; font: 600 14px/18px var(--ui-font); margin-top: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-cell small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bk-stars { color: #e0a526; letter-spacing: 1px; font-size: 13px; }
.bk-empty { padding: 6px var(--side) 0; font: 500 15px/21px var(--ui-font); color: var(--ink2); margin: 0; }

/* a book's own page */
.bk-hero { display: flex; flex-direction: column; align-items: center; padding: 10px var(--side) 0; text-align: center; }
.bk-hero .bk-cv { width: 150px; box-shadow: 0 2px 4px rgba(0, 0, 0, .14), 0 18px 36px rgba(0, 0, 0, .18); }
.bk-hero h1 { margin: 18px 0 0; font: 700 26px/31px var(--serif); letter-spacing: -0.01em; }
.bk-hero p { margin: 4px 0 0; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.bk-rate { display: flex; gap: 4px; justify-content: center; margin-top: 12px; }
.bk-rate button { width: 36px; height: 36px; display: grid; place-items: center; color: color-mix(in oklab, var(--ink3) 60%, var(--fill2)); }
.bk-rate button.on { color: #e0a526; }
.bk-rate svg { width: 28px; height: 28px; }
.bk-rhint { margin: 2px 0 0 !important; font: 500 13px/17px var(--ui-font) !important; color: var(--ink3) !important; }
.bk-stat { display: grid; grid-template-columns: repeat(3, 1fr); padding: 0 var(--side); margin-top: 22px; }
.bk-stat div { text-align: center; }
.bk-stat div + div { border-left: 1px solid var(--line); }
.bk-stat b { display: block; font: 800 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.bk-stat span { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.bk-pbig { margin: 0 var(--side); }
.bk-pbig .bar { height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.bk-pbig .bar i { display: block; height: 100%; border-radius: 5px; background: var(--accent); transition: width 600ms var(--ease); }
.bk-pbig p { display: flex; justify-content: space-between; margin: 8px 0 0; font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bk-pacts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px var(--side) 0; }
.bk-quote { margin: 0 var(--side); padding: 14px 16px 14px 18px; border-left: 3px solid var(--accent); background: var(--surface); border-radius: 0 14px 14px 0; }
.bk-quote + .bk-quote { margin-top: 10px; }
.bk-quote p { margin: 0; font: 400 17px/25px var(--serif); font-style: italic; }
.bk-quote small { display: block; margin-top: 6px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.bk-notes { margin: 0 var(--side); }
.bk-notes textarea { width: 100%; min-height: 110px; border-radius: 14px; border: 0; background: var(--surface); padding: 14px 16px; font: 400 17px/24px var(--serif); color: var(--ink); resize: vertical; box-shadow: var(--lift); }

/* search results */
.bk-res { display: flex; gap: 14px; align-items: center; padding: 12px var(--side); text-align: left; width: 100%; color: var(--ink); }
.bk-res + .bk-res { border-top: 1px solid var(--line); }
.bk-res .bk-cv { width: 46px; }
.bk-res b { display: block; font: 600 16px/21px var(--ui-font); }
.bk-res small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bk-res .add { margin-left: auto; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.bk-res .add svg.ui-i { width: 20px; height: 20px; }
.bk-status { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; padding: 0 var(--side); }
.bk-status button { padding: 12px 6px; border-radius: 14px; background: var(--fill); font: 600 14px/18px var(--ui-font); color: var(--ink); text-align: center; }
.bk-status button.on { background: var(--accent); color: var(--accent-ink); }

/* the reading timer */
.bk-timer { text-align: center; padding: 8px var(--side) 0; }
.bk-timer .bk-cv { width: 120px; margin: 0 auto; }
.bk-timer h2 { margin: 14px 0 0; font: 700 20px/25px var(--serif); }
.bk-timer .t { margin-top: 22px; font: 800 64px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.bk-timer .l { margin-top: 6px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bk-timer .acts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 26px; }
.bk-pg { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 12px; }
.bk-pg button { width: 52px; height: 52px; border-radius: 50%; background: var(--fill); font: 600 24px/1 var(--ui-font); color: var(--ink); }
.bk-pg input { width: 140px; height: 64px; text-align: center; border-radius: 16px; border: 0; background: var(--surface); box-shadow: var(--lift); font: 800 36px/1 var(--ui-display); color: var(--ink); font-variant-numeric: tabular-nums; }
.bk-pgl { text-align: center; font: 500 15px/20px var(--ui-font); color: var(--ink2); margin: 10px 0 0; }

/* numbers */
.bk-figs { display: grid; grid-template-columns: 1fr 1fr; gap: 22px 16px; padding: 0 var(--side); }
.bk-fig b { display: block; font: 800 28px/1.05 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bk-fig span { display: block; margin-top: 4px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-panel { margin: 0 var(--side); padding: 14px 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.bk-hist { display: grid; gap: 8px; padding: 0 var(--side); }
.bk-hist div { display: grid; grid-template-columns: 70px 1fr 26px; gap: 10px; align-items: center; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-hist i { display: block; height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.bk-hist i em { display: block; height: 100%; background: #e0a526; border-radius: 5px; }
.bk-hist b { text-align: right; font-weight: 600; color: var(--ink); font-variant-numeric: tabular-nums; }
.bk-high { display: flex; gap: 14px; align-items: center; margin: 0 var(--side); padding: 12px 0; }
.bk-high + .bk-high { border-top: 1px solid var(--line); }
.bk-high .bk-cv { width: 44px; }
.bk-high small { display: block; font: 600 13px/17px var(--ui-font); color: var(--accent); }
.bk-high b { display: block; font: 600 16px/21px var(--ui-font); }
.bk-high span { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }

/* days in a row, this week and a daily goal */
.bk-streak { margin: 20px var(--side) 0; padding: 14px 12px 12px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); }
.bk-stk { display: flex; align-items: center; gap: 12px; padding: 0 4px 10px; }
.bk-stk .fl { width: 42px; height: 42px; border-radius: 14px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, #f27a2b 16%, transparent); color: #e2661a; }
.bk-stk .fl.off { background: var(--fill); color: var(--ink3); }
.bk-stk .fl svg.ui-i { width: 23px; height: 23px; }
.bk-stk .tx { flex: 1; min-width: 0; }
.bk-stk b { display: block; font: 700 17px/22px var(--ui-font); }
.bk-stk small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-stk .ui-btn { height: 36px; padding: 0 14px; flex: none; }
.bk-stk .done { display: inline-flex; align-items: center; gap: 4px; font: 600 14px/18px var(--ui-font); color: var(--good); flex: none; }
.bk-stk .done svg.ui-i { width: 18px; height: 18px; stroke-width: 2.6; }
#stk-week.ui-week { padding: 0; }
.bk-dg { display: flex; align-items: center; gap: 10px; margin: 10px 4px 0; padding-top: 10px; box-shadow: inset 0 .5px 0 var(--line); text-align: left; width: calc(100% - 8px); color: var(--ink); }
.bk-dg .bar { flex: 1; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; }
.bk-dg .bar i { display: block; height: 100%; border-radius: 4px; background: var(--accent); transition: width 600ms var(--ease); }
.bk-dg b { font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.bk-dg span { font: 500 14px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; }

/* a quote from the shelf */
.bk-qcard { margin: 0 var(--side); padding: 18px 18px 14px; border-radius: 22px; position: relative; overflow: hidden; text-align: left; width: calc(100% - var(--side) * 2); display: block; }
.bk-qcard p { margin: 0; font: 400 19px/27px var(--serif); font-style: italic; position: relative; }
.bk-qcard small { display: block; margin-top: 10px; font: 600 13px/17px var(--ui-font); opacity: .8; position: relative; }
.bk-qcard .mk { position: absolute; right: 10px; top: -18px; font: 700 120px/1 var(--serif); opacity: .14; }

/* the kind of book */
.bk-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 var(--side); }
.bk-chips button { height: 34px; padding: 0 13px; border-radius: 17px; background: var(--fill); font: 600 14px/1 var(--ui-font); color: var(--ink); display: inline-flex; align-items: center; gap: 7px; }
.bk-chips button i { width: 9px; height: 9px; border-radius: 50%; background: var(--c); }
.bk-chips button.on { background: var(--c, var(--accent)); color: #fff; }
.bk-chips button.on i { background: #fff; }
.bk-chips button.add { background: transparent; color: var(--accent); box-shadow: inset 0 0 0 1px var(--line); }

/* a reading log on a book's page */
.bk-log { margin: 0 var(--side); border-radius: 18px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.bk-log div { display: flex; justify-content: space-between; gap: 12px; padding: 12px 16px; font: 500 15px/20px var(--ui-font); }
.bk-log div + div { box-shadow: inset 0 .5px 0 var(--line); }
.bk-log span { color: var(--ink2); }
.bk-log b { font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; }

/* the year in books */
.bk-year { margin: 0 var(--side); padding: 16px; border-radius: 22px; background: linear-gradient(160deg, #2b211c, #3b2a22); color: #f7efe4; box-shadow: var(--lift); }
.bk-year h3 { margin: 0; font: 700 22px/27px var(--serif); }
.bk-year p { margin: 4px 0 0; font: 500 14px/19px var(--ui-font); color: rgba(247, 239, 228, .72); }
.bk-mos { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; margin-top: 14px; }
.bk-mos .bk-cv { width: 100%; border-radius: 2px 3px 3px 2px; box-shadow: 0 1px 2px rgba(0, 0, 0, .4); }
.bk-mos .more { aspect-ratio: 2 / 3; border-radius: 3px; display: grid; place-items: center; background: rgba(255, 255, 255, .1); font: 700 13px/1 var(--ui-font); }
.bk-year .none { margin-top: 12px; padding: 18px 10px; border-radius: 14px; background: rgba(255, 255, 255, .06); text-align: center; font: 500 14px/19px var(--ui-font); color: rgba(247, 239, 228, .72); }

/* what you read */
.bk-kinds { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 16px; align-items: center; }
.bk-kinds svg { width: 120px; height: 120px; }
.bk-kinds .lg { display: grid; gap: 6px; }
.bk-kinds .lg div { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 8px; align-items: center; font: 500 14px/18px var(--ui-font); }
.bk-kinds .lg i { width: 10px; height: 10px; border-radius: 50%; background: var(--c); }
.bk-kinds .lg b { font-weight: 600; font-variant-numeric: tabular-nums; }

/* badges */
.bk-meds { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 8px; padding: 0 var(--side); }
.bk-med { text-align: center; font: 600 12px/15px var(--ui-font); color: var(--ink2); }
.bk-med svg { width: 58px; height: 66px; display: block; margin: 0 auto 4px; }
.bk-med.on { color: var(--ink); }

/* a row that opens a screen */
.bk-go { display: flex; align-items: center; gap: 12px; margin: 0 var(--side); padding: 14px 16px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); width: calc(100% - var(--side) * 2); text-align: left; color: var(--ink); }
.bk-go .ic { width: 36px; height: 36px; border-radius: 11px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.bk-go .ic svg.ui-i { width: 20px; height: 20px; }
.bk-go b { display: block; font: 600 16px/21px var(--ui-font); }
.bk-go small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-go .chev { margin-left: auto; color: var(--ink3); }
.bk-go .chev svg.ui-i { width: 18px; height: 18px; }
.bk-go + .bk-go { margin-top: 10px; }

/* the reading calendar */
.bk-mhead { display: flex; align-items: center; gap: 8px; padding: 6px var(--side) 0; }
.bk-mhead h2 { margin: 0 auto 0 0; font: 800 24px/30px var(--ui-display); letter-spacing: -0.015em; }
.bk-mhead button { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.bk-mhead button:disabled { opacity: .35; }
.bk-mhead button svg.ui-i { width: 20px; height: 20px; }
.bk-mfig { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin: 14px var(--side) 0; padding: 12px 4px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.bk-mfig div { text-align: center; }
.bk-mfig div + div { box-shadow: inset .5px 0 0 var(--line); }
.bk-mfig b { display: block; font: 800 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.bk-mfig span { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.bk-cal { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px 5px; padding: 16px var(--side) 0; }
.bk-cal .wd { text-align: center; font: 600 12px/16px var(--ui-font); color: var(--ink3); }
.bk-cday { position: relative; aspect-ratio: 2 / 3; border-radius: 6px; background: var(--fill); display: grid; place-items: center; font: 600 13px/1 var(--ui-font); color: var(--ink3); overflow: hidden; }
.bk-cday.has { background: none; padding: 0; }
.bk-cday.has .bk-cv { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; border-radius: 4px 5px 5px 4px; }
.bk-cday.has .bk-cv text { display: none; }
.bk-cday.has em { position: absolute; left: 3px; top: 3px; min-width: 17px; height: 17px; padding: 0 3px; border-radius: 9px; background: rgba(0, 0, 0, .55); color: #fff; font: 700 10px/17px var(--ui-font); font-style: normal; text-align: center; z-index: 1; }
.bk-cday.done::before { content: ""; position: absolute; right: 4px; top: 0; width: 9px; height: 14px; background: #e0a526; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%); z-index: 1; }
.bk-cday.mark { background: var(--accent-soft); color: var(--accent); }
.bk-cday.today { box-shadow: 0 0 0 2px var(--accent); }
.bk-cday.fut { background: none; box-shadow: inset 0 0 0 1px var(--line); }
.bk-cday.pad { visibility: hidden; }

/* a day, and the quotes */
.bk-drow { display: flex; gap: 12px; align-items: center; padding: 10px 0; }
.bk-drow + .bk-drow { box-shadow: inset 0 .5px 0 var(--line); }
.bk-drow .bk-cv { width: 40px; }
.bk-drow b { display: block; font: 600 16px/21px var(--ui-font); }
.bk-drow small { display: block; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bk-qs { display: grid; gap: 12px; padding: 0 var(--side); }
.bk-qs .bk-qcard { margin: 0; width: 100%; }
.bk-qrow { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; position: relative; }
.bk-qrow small { margin: 0; }
.bk-qrow button { height: 30px; padding: 0 12px; border-radius: 15px; background: rgba(255, 255, 255, .18); font: 600 13px/1 var(--ui-font); color: inherit; }

/* the timer's extras */
.bk-tchips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 10px; }
.bk-tchips button { height: 34px; padding: 0 13px; border-radius: 17px; background: var(--fill); font: 600 14px/1 var(--ui-font); color: var(--ink); display: inline-flex; align-items: center; gap: 6px; }
.bk-tchips button svg.ui-i { width: 17px; height: 17px; }
.bk-tchips button.on { background: var(--ink); color: var(--bg); }
.bk-tlab { margin: 22px 0 0; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bk-tacts2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Library -->
  <section class="ui-screen has-tabbar" id="lib">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Books</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" data-add aria-label="Add a book"></button></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top"><div><h1 class="ui-largetitle">Books</h1><p id="lib-sub"></p></div><div class="bk-rbs"><button class="bk-rb" type="button" data-settings aria-label="Settings"></button><button class="bk-rb fill" type="button" data-add aria-label="Add a book"></button></div></div>
        <div class="bk-goal" id="goal"></div>
        <div class="bk-streak" id="streak"></div>
        <div class="bk-sec" id="now-sec"><div class="bk-sh"><h2>Reading now</h2><span id="now-s"></span></div><div class="bk-now" id="now"></div></div>
        <div class="bk-sec" id="q-sec" hidden><div class="bk-sh"><h2>From your shelf</h2><button type="button" id="q-more">All quotes</button></div><div id="q-card"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2 id="shelf-t">Your shelf</h2><span id="shelf-s"></span></div><div class="bk-shelf" id="shelf"></div></div>
        <div class="bk-sec"><div class="bk-tabs" id="shelves"></div><div class="bk-grid" id="grid"></div><p class="bk-empty" id="grid-empty" hidden></p></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="lib"><span data-ti="book"></span>Books</button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
    </nav>
  </section>

  <!-- Stats -->
  <section class="ui-screen has-tabbar" id="st" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Stats</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top"><div><h1 class="ui-largetitle">Stats</h1><p id="st-sub"></p></div></div>
        <div style="padding:14px var(--side) 0"><div class="ui-seg" id="st-year"></div></div>
        <div class="bk-sec" style="margin-top:18px"><div class="bk-year" id="st-yearbox"></div></div>
        <div class="bk-sec" style="margin-top:26px"><div class="bk-figs" id="st-figs"></div></div>
        <div class="bk-sec" style="margin-top:26px"><button class="bk-go" type="button" id="st-cal"><span class="ic"></span><span><b>Reading calendar</b><small id="st-cal-s"></small></span><span class="chev"></span></button><button class="bk-go" type="button" id="st-quotes"><span class="ic"></span><span><b>Your quotes</b><small id="st-q-s"></small></span><span class="chev"></span></button></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Books each month</h2><span id="st-m-s"></span></div><div class="bk-panel"><div id="st-months"></div></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Pages, last 30 days</h2><span id="st-p-s"></span></div><div class="bk-panel"><div id="st-pages"></div></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>What you read</h2><span id="st-k-s"></span></div><div class="bk-panel" style="padding:16px"><div id="st-kinds"></div></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Your ratings</h2><span id="st-r-s"></span></div><div class="bk-hist" id="st-rates"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Badges</h2><span id="st-b-s"></span></div><div class="bk-meds" id="st-meds"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Highlights</h2></div><div id="st-high"></div></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="lib"><span data-ti="book"></span>Books</button>
      <button class="ui-tab on" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
    </nav>
  </section>

  <!-- a book -->
  <section class="ui-screen" id="book" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="b-nav"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="b-edit">Edit</button></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-hero"><div class="bk-cv" id="b-cv"></div><h1 id="b-title"></h1><p id="b-author"></p><div class="bk-rate" id="b-rate"></div><p class="bk-rhint" id="b-rhint"></p></div>
        <div class="bk-sec" style="margin-top:22px"><div class="bk-status" id="b-status"></div></div>
        <div id="b-prog-wrap" class="bk-sec" style="margin-top:22px"><div class="bk-pbig"><div class="bar"><i id="b-bar"></i></div><p><span id="b-pg"></span><span id="b-pct"></span></p></div>
          <div class="bk-pacts"><button class="ui-btn" type="button" id="b-read">Start reading</button><button class="ui-btn tinted" type="button" id="b-upd">Update page</button></div></div>
        <div class="bk-stat" id="b-stat"></div>
        <div class="bk-sec" id="b-log-sec"><div class="bk-sh"><h2>Reading log</h2><span id="b-log-s"></span></div><div class="bk-log" id="b-log"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>What kind of book</h2></div><div class="bk-chips" id="b-kind"></div></div>
        <div class="bk-sec" id="b-lists-sec"><div class="bk-sh"><h2>Your lists</h2></div><div class="bk-chips" id="b-lists"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Quotes</h2><button type="button" id="b-qadd">Add</button></div><div id="b-quotes"></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Your notes</h2><span id="b-note-s"></span></div><div class="bk-notes"><textarea id="b-note" maxlength="4000" placeholder="What you thought, what stayed with you"></textarea></div></div>
        <div class="bk-sec"><div class="bk-sh"><h2>Reading sessions</h2><span id="b-ses-s"></span></div><div class="ui-list" id="b-ses" style="margin:0 var(--side)"></div></div>
        <div style="height:32px"></div>
      </div>
    </div>
  </section>

  <!-- the reading calendar -->
  <section class="ui-screen" id="cal" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Calendar</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-mhead"><h2 id="c-title"></h2><button type="button" id="c-prev" aria-label="The month before"></button><button type="button" id="c-next" aria-label="The month after"></button></div>
        <div class="bk-mfig" id="c-figs"></div>
        <div class="bk-cal" id="c-grid"></div>
        <p class="bk-empty" id="c-note" style="margin-top:14px"></p>
        <div style="height:32px"></div>
      </div>
    </div>
  </section>

  <!-- every quote -->
  <section class="ui-screen" id="qs" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Quotes</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top" style="padding-top:4px"><div><h1 class="ui-largetitle">Quotes</h1><p id="qs-sub"></p></div></div>
        <div class="bk-qs" id="qs-list" style="margin-top:16px"></div>
        <div style="height:32px"></div>
      </div>
    </div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your shelves, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="bk-in">
        <div class="bk-top" style="padding-top:4px"><h1 class="ui-largetitle">Settings</h1></div>
        <div class="ui-section" style="margin-top:18px"><div class="ui-list">
          <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Books this year</span><span class="ui-row-sub">Your reading goal</span></span><div class="ui-stepper"><button type="button" id="s-gdn" aria-label="Fewer">−</button><b id="s-goal"></b><button type="button" id="s-gup" aria-label="More">+</button></div></div>
        </div></div>
        <div class="ui-section" style="margin-top:28px" id="s-daily-sec"><div class="ui-list">
          <button class="ui-row" type="button" id="s-daily"><span class="ui-row-main"><span class="ui-row-title">Each day</span><span class="ui-row-sub">Pages or minutes, for your streak</span></span><span class="ui-row-value" id="s-daily-v"></span></button>
        </div></div>
        <div class="ui-section" style="margin-top:28px"><div class="ui-list">
          <button class="ui-row" type="button" id="s-import"><span class="ui-row-main"><span class="ui-row-title">Bring in your books</span><span class="ui-row-sub">From a list, or a file saved from another app</span></span></button>
          <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy my books</span></span></button>
          <button class="ui-row" type="button" id="s-wipe" data-confirm="Every book, quote, note and reading session. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
        </div></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>
</div>

<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="bk-half"><stop offset="50%" stop-color="#e0a526"/><stop offset="50%" stop-color="var(--fill2)"/></linearGradient></defs></svg>

<!-- add a book -->
<div class="ui-sheet full" id="add" hidden role="dialog" aria-label="Add a book">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="a-cancel">Cancel</button><h2>Add a book</h2><button class="ui-navbtn strong" type="button" id="a-own">Type it in</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><div class="ui-search"><span data-ti="search"></span><input id="a-q" type="search" placeholder="Title or author" autocomplete="off" enterkeyhint="search"></div></div>
    <div class="ui-pad" style="margin-top:10px" id="a-scan-w" hidden><button class="ui-btn gray block" type="button" id="a-scan">Scan the barcode</button></div>
    <p class="bk-empty" id="a-msg" style="margin-top:14px"></p>
    <div id="a-res" style="margin-top:6px"></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- a book's details -->
<div class="ui-sheet full" id="ed" hidden role="dialog" aria-label="Book">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="e-cancel">Cancel</button><h2 id="e-title">New book</h2><button class="ui-navbtn strong" type="button" id="e-save">Add</button></div>
  <div class="ui-sheet-body">
    <div style="display:flex;gap:16px;padding:6px var(--side) 0;align-items:flex-start">
      <button class="bk-cv" type="button" id="e-cv" style="width:96px" aria-label="Cover"></button>
      <div style="flex:1;display:grid;gap:8px;min-width:0">
        <input enterkeyhint="done" class="ui-input" id="e-t" type="text" maxlength="140" placeholder="Title" autocomplete="off">
        <input enterkeyhint="done" class="ui-input" id="e-a" type="text" maxlength="80" placeholder="Author" autocomplete="off">
        <input enterkeyhint="done" class="ui-input" id="e-p" type="number" inputmode="numeric" min="1" max="5000" placeholder="Pages">
      </div>
    </div>
    <div class="ui-pad" style="margin-top:10px"><button class="ui-btn sm gray" type="button" id="e-photo">Use a photo of the cover</button></div>
    <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Shelf</h3></div><div class="bk-status" id="e-status"></div></div>
    <div class="ui-section" style="margin-top:22px" id="e-done-wrap"><div class="ui-section-head"><h3 class="ui-headline">Finished on</h3></div><div class="ui-pad"><input class="ui-input" id="e-done" type="date"></div></div>
    <div class="ui-section" style="margin-top:36px" id="e-del-wrap"><div class="ui-list"><button class="ui-row center" type="button" id="e-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Remove this book</span></span></button></div></div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- update the page they're on -->
<div class="ui-sheet" id="upd" hidden role="dialog" aria-label="Update page">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="u-cancel">Cancel</button><h2 id="u-title">What page are you on?</h2><button class="ui-navbtn strong" type="button" id="u-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="bk-pg"><button type="button" id="u-dn" aria-label="Back a page">−</button><input enterkeyhint="done" id="u-pg" type="number" inputmode="numeric" min="0"><button type="button" id="u-up" aria-label="Forward a page">+</button></div>
    <p class="bk-pgl" id="u-l"></p>
    <div class="ui-pad" style="margin-top:16px"><button class="ui-btn tinted block" type="button" id="u-fin">I finished it</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<!-- the reading timer -->
<div class="ui-sheet full" id="tm" hidden role="dialog" aria-label="Reading session">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="t-cancel">Discard</button><h2>Reading</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body">
    <div class="bk-timer"><div class="bk-cv" id="t-cv"></div><h2 id="t-title"></h2><div class="t" id="t-t">0:00</div><div class="l" id="t-l"></div>
      <div class="acts"><button class="ui-btn gray" type="button" id="t-pause">Pause</button><button class="ui-btn" type="button" id="t-stop">Finish</button></div>
      <div class="bk-tacts2"><button class="ui-btn tinted" type="button" id="t-quote">Save a quote</button><button class="ui-btn tinted" type="button" id="t-thought">Add a thought</button></div>
      <p class="bk-tlab">Read for</p><div class="bk-tchips" id="t-for"></div>
      <p class="bk-tlab">Sound</p><div class="bk-tchips" id="t-snd"></div>
    </div>
    <div style="height:24px"></div>
  </div>
</div>

<!-- one day of reading -->
<div class="ui-sheet" id="day" hidden role="dialog" aria-labelledby="d-title">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="d-title"></h2><button class="ui-navbtn strong" type="button" id="d-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="d-body"></div><div style="height:20px"></div></div>
</div>

<!-- a daily goal -->
<div class="ui-sheet" id="dg" hidden role="dialog" aria-labelledby="dg-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="dg-cancel">Cancel</button><h2 id="dg-t">Each day</h2><button class="ui-navbtn strong" type="button" id="dg-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="dg-body"></div><div style="height:20px"></div></div>
</div>

<!-- a list of your own -->
<div class="ui-sheet" id="ls" hidden role="dialog" aria-labelledby="ls-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="ls-cancel">Cancel</button><h2 id="ls-t">A new list</h2><button class="ui-navbtn strong" type="button" id="ls-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="ls-body"></div><div style="height:20px"></div></div>
</div>

<!-- a thought while reading -->
<div class="ui-sheet" id="th" hidden role="dialog" aria-label="A thought">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="th-cancel">Cancel</button><h2>A thought</h2><button class="ui-navbtn strong" type="button" id="th-save">Add</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><textarea class="ui-input" id="th-text" rows="4" maxlength="600" placeholder="What you think so far" style="height:auto;padding-top:12px;font-family:var(--serif)"></textarea></div>
    <p class="bk-empty" style="margin-top:10px">It goes in your notes on this book, with the page.</p>
    <div style="height:20px"></div>
  </div>
</div>

<!-- a quote -->
<div class="ui-sheet" id="qt" hidden role="dialog" aria-label="A quote">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="q-cancel">Cancel</button><h2>A quote</h2><button class="ui-navbtn strong" type="button" id="q-save">Save</button></div>
  <div class="ui-sheet-body">
    <div class="ui-pad" style="margin-top:6px"><textarea class="ui-input" id="q-text" rows="4" maxlength="800" placeholder="Copy out the line you want to keep" style="height:auto;padding-top:12px;font-family:var(--serif)"></textarea></div>
    <div class="ui-pad" style="margin-top:10px"><input enterkeyhint="done" class="ui-input" id="q-page" type="number" inputmode="numeric" min="1" placeholder="Page (optional)"></div>
    <div class="ui-pad" style="margin-top:10px" id="q-del-wrap"><button class="ui-btn danger block" type="button" id="q-del">Delete quote</button></div>
    <div style="height:20px"></div>
  </div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'books:v1', DAY = 864e5, MIN = 6e4;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var plural = function (n, w) { return n.toLocaleString('en-GB') + ' ' + w + (n === 1 ? '' : 's'); };
  var hm = function (m) { m = Math.round(m); return m >= 60 ? Math.floor(m / 60) + 'h' + (m % 60 ? ' ' + m % 60 + 'm' : '') : m + 'm'; };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short', year: 'numeric' }); };
  var SHELVES = [['reading', 'Reading'], ['want', 'Want to read'], ['read', 'Read'], ['dnf', 'Stopped']];
  var KINDS = [['fiction', 'Fiction', '#b3412e'], ['fantasy', 'Fantasy', '#6a4fb6'], ['crime', 'Crime', '#2c3e50'], ['romance', 'Romance', '#d1497b'], ['scifi', 'Sci-fi', '#1f7a8c'], ['classic', 'Classic', '#5e1f2b'], ['ya', 'Young adult', '#d9931c'], ['history', 'History', '#8a6d3b'], ['bio', 'Biography', '#c76b3a'], ['self', 'Self-help', '#2f8f5b'], ['nonfic', 'Non-fiction', '#3b6fd6'], ['poetry', 'Poetry', '#9b59b6']];
  var PAL = [['#1f3a5f', '#f2c14e'], ['#b3412e', '#f7e8d0'], ['#2f6f6a', '#f4d9a6'], ['#3d2c4f', '#e8a3b3'], ['#e7d7b8', '#2a2420'], ['#203a2a', '#d8c27a'], ['#c76b3a', '#1f1a17'], ['#e9e3d6', '#8a2f2f'], ['#14213d', '#fca311'], ['#6b4f3a', '#f1e3c8'], ['#8aa29e', '#1f2a2a'], ['#5e1f2b', '#f0c9a0']];
  var hash = function (s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.books);
  if (fresh) S = { books: [], goal: 12, shelf: 'want' };
  S.days = S.days && typeof S.days === 'object' ? S.days : {}; S.lists = Array.isArray(S.lists) ? S.lists : []; S.daily = S.daily && S.daily.v > 0 ? S.daily : null;
  S.snd = S.snd && S.snd.id ? S.snd : { id: 'off' }; S.won = S.won && typeof S.won === 'object' ? S.won : {}; S.qi = S.qi || 0;
  S.books.forEach(function (b) { if (!Array.isArray(b.lists)) b.lists = []; if (!Array.isArray(b.sessions)) b.sessions = []; if (!Array.isArray(b.quotes)) b.quotes = []; });
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && host && Array.isArray(host.imported)) { host.imported.forEach(function (l) { bringIn(l && l.rows || []); }); if (S.books.length) save(); }
  if (fresh && !S.books.length && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function bringIn(rows) {
    var n = 0, have = {}; S.books.forEach(function (b) { have[(b.title + '|' + b.author).toLowerCase()] = 1; });
    rows.forEach(function (r) {
      var keys = Object.keys(r), g = function () { var names = [].slice.call(arguments); for (var i = 0; i < names.length; i++) { var nm = names[i], k = keys.filter(function (x) { return x.toLowerCase().replace(/[^a-z]/g, '') === nm; })[0]; if (k && r[k] !== '' && r[k] != null) return r[k]; } return ''; };
      var title = String(g('title', 'name') || '').trim().slice(0, 140); if (!title) return;
      var author = String(g('author', 'authors', 'by') || '').trim().slice(0, 80), id = (title + '|' + author).toLowerCase(); if (have[id]) return; have[id] = 1;
      var sh = String(g('exclusiveshelf', 'readstatus', 'shelf', 'status') || '').toLowerCase(), status = /current|reading/.test(sh) ? 'reading' : /to-read|want|to read/.test(sh) ? 'want' : /did-not|dnf|did not/.test(sh) ? 'dnf' : 'read';
      var rating = Math.round((Number(g('myrating', 'starrating', 'rating')) || 0) * 2) / 2, pages = parseInt(g('numberofpages', 'pages', 'pagecount'), 10) || 0, done = String(g('dateread', 'lastdateread', 'finished', 'datefinished') || '');
      var dk = /^\\d{4}-\\d{2}-\\d{2}/.test(done) ? done.slice(0, 10) : /^\\d{4}\\/\\d{2}\\/\\d{2}/.test(done) ? done.slice(0, 10).replace(/\\//g, '-') : '';
      S.books.push({ id: uid(), title: title, author: author, pages: pages, status: status, page: status === 'read' ? pages : 0, rating: Math.max(0, Math.min(5, rating)), added: Date.now(), done: status === 'read' ? (dk || '') : '', sessions: [], quotes: [], note: '', lists: [] }); n++;
    });
    return n;
  }
  function demo() {
    var now = new Date(), y = now.getFullYear(), d = function (m, day) { return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + day).slice(-2); };
    var mk = function (t, a, p, st, r, dk, page) { return { id: uid(), title: t, author: a, pages: p, status: st, page: page != null ? page : st === 'read' ? p : 0, rating: r || 0, added: Date.now() - 90 * DAY, done: dk || '', sessions: [], quotes: [], note: '', lists: [] }; };
    S.books = [
      mk('The Salt Road', 'Imogen Hale', 384, 'reading', 0, '', 212), mk('Small Hours', 'Daniel Okafor', 248, 'reading', 0, '', 41),
      mk('A Field Guide to Clouds', 'Ruth Bannerman', 192, 'read', 5, d(11, 28)), mk('The Lighthouse Year', 'Sam Petrakis', 336, 'read', 4, d(11, 9)), mk('Paper Kingdoms', 'Lena Morris', 412, 'read', 4, d(10, 17)),
      mk('Night Ferry', 'J. K. Adeyemi', 290, 'read', 3, d(9, 22)), mk('Orchard', 'Hannah Lowe-Barnes', 220, 'read', 5, d(8, 30)), mk('The Quiet Engine', 'Marcus Feld', 356, 'read', 4, d(7, 14)),
      mk('Winter Rooms', 'Clara Voss', 268, 'read', 3, d(6, 2)), mk('Tidewater', 'Noor Haddad', 310, 'read', 4, d(4, 19)), mk('The Map Room', 'Felix Arden', 455, 'read', 5, d(3, 3)),
      mk('Moth & Lantern', 'Iris Pell', 198, 'want'), mk('Second Summer', 'Tomás Reyes', 344, 'want'), mk('The Glass Orchard', 'Beatrix Lyle', 402, 'want'), mk('Under the Viaduct', 'Kofi Mensah', 276, 'dnf', 2, '', 88)
    ];
    var b = S.books[0]; for (var i = 1; i <= 18; i++) if (i !== 2) b.sessions.push({ t: Date.now() - i * DAY + 21 * 36e5, mins: 18 + (i * 7) % 25, from: Math.max(0, 212 - i * 11), to: 212 - (i - 1) * 11 });
    S.books[1].sessions.push({ t: Date.now() - 2 * DAY, mins: 26, from: 0, to: 41 });
    b.quotes = [{ id: uid(), text: 'The road remembers everyone who walks it, but it only ever speaks of the last.', page: 141 }];
    b.note = 'Slow start, then I couldn\\'t put it down. The chapter in the salt flats is the best thing I\\'ve read this year.';
    var kinds = ['fiction', 'fiction', 'nonfic', 'fiction', 'fantasy', 'crime', 'fiction', 'scifi', 'fiction', 'history', 'fiction', 'fantasy', 'romance', 'fiction', 'crime'];
    S.books.forEach(function (x, i) { x.kind = kinds[i] || ''; if (x.done) { var dd = parse(x.done); dd.setDate(dd.getDate() - (9 + (i * 5) % 17)); x.started = ymd(dd); } });
    S.books[3].rating = 4.5; S.books[6].rating = 4.5; S.books[1].started = ymd(new Date(Date.now() - 2 * DAY)); b.started = ymd(new Date(Date.now() - 19 * DAY));
    S.books[1].sessions.push({ t: Date.now() - 40 * MIN, mins: 22, from: 41, to: 56 }); S.books[1].page = 56;
    S.books[3].quotes = [{ id: uid(), text: 'Every light is a promise that someone is still awake.', page: 88, at: Date.now() - 50 * DAY }];
    S.books[2].quotes = [{ id: uid(), text: 'Nothing up there is still. It only looks still from down here.', page: 23, at: Date.now() - 30 * DAY }];
    S.lists = [{ id: 'club', name: 'Book club', c: '#2f6f6a' }, { id: 'hol', name: 'Holiday reads', c: '#e0a526' }];
    [0, 3, 5].forEach(function (i) { S.books[i].lists.push('club'); }); [11, 12, 6].forEach(function (i) { S.books[i].lists.push('hol'); });
    S.daily = { kind: 'pages', v: 20 };
  }
  var byId = function (id) { return S.books.filter(function (b) { return b.id === id; })[0]; };
  var on = function (st) { return S.books.filter(function (b) { return b.status === st; }); };

  /* ---------- covers, drawn for each book ---------- */
  function cover(b) {
    if (b.photo) return '';
    var h = hash(b.title + '|' + b.author), p = PAL[h % PAL.length], bg = p[0], fg = p[1], lay = (h >> 8) % 4, t = esc(b.title), a = esc(b.author || '');
    var words = b.title.split(/\\s+/), lines = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > 11 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) lines.push(cur); lines = lines.slice(0, 4);
    // the title always fits the cover: the longest line sets the size (Georgia bold is about 0.6 of its size a letter)
    var longest = Math.max.apply(null, lines.map(function (l) { return l.length; }));
    var fs = Math.min(lines.length > 3 ? 17 : lines.length > 2 ? 19 : 22, Math.floor((lay === 2 ? 98 : 100) / (longest * 0.6))), txt = function (y0, anchor, x) { return lines.map(function (l, i) { return '<text x="' + x + '" y="' + (y0 + i * (fs + 3)) + '" text-anchor="' + anchor + '" font-family="Georgia,\\'Times New Roman\\',serif" font-weight="700" font-size="' + fs + '" fill="' + fg + '">' + esc(l) + '</text>'; }).join(''); };
    var au = '<text x="60" y="166" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="8.5" letter-spacing=".6" fill="' + fg + '" opacity=".85">' + a.toUpperCase().slice(0, 26) + '</text>';
    var art = '';
    if (lay === 0) art = '<circle cx="60" cy="112" r="26" fill="' + fg + '" opacity=".9"/><path d="M0 128 C30 118 50 134 120 120 V180 H0Z" fill="' + bg + '" opacity=".55"/>' + txt(40, 'middle', 60);
    else if (lay === 1) art = '<rect x="10" y="10" width="100" height="160" fill="none" stroke="' + fg + '" stroke-width="1.2" opacity=".7"/><rect x="14" y="14" width="92" height="152" fill="none" stroke="' + fg + '" stroke-width=".6" opacity=".5"/><path d="M60 98l7 12h-14z" fill="' + fg + '"/>' + txt(52, 'middle', 60);
    else if (lay === 2) art = '<rect y="0" width="120" height="70" fill="' + fg + '" opacity=".14"/><g stroke="' + fg + '" stroke-width="1.4" opacity=".55">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M0 ' + (112 + i * 7) + ' C40 ' + (104 + i * 7) + ' 80 ' + (120 + i * 7) + ' 120 ' + (110 + i * 7) + '" fill="none"/>'; }).join('') + '</g>' + txt(32, 'start', 12).replace(/x="12"/g, 'x="12"');
    else art = '<rect x="0" y="94" width="120" height="86" fill="' + fg + '"/><text x="60" y="140" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="' + bg + '">&#10022;</text>' + txt(34, 'middle', 60);
    var auC = lay === 3 ? au.replace('fill="' + fg + '"', 'fill="' + bg + '"') : au;
    return '<svg viewBox="0 0 120 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + t + '"><rect width="120" height="180" fill="' + bg + '"/>' + art + auC + '</svg>';
  }
  function cv(b, cls) { return '<div class="bk-cv' + (cls ? ' ' + cls : '') + '"' + (b.photo ? ' style="background-image:url(' + b.photo + ')"' : '') + '>' + cover(b) + '</div>'; }
  var STARP = 'M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z';
  function stars(n) {
    if (!n) return ''; var h = '<span class="bk-stars" role="img" aria-label="' + rStr(n) + ' stars">';
    for (var i = 1; i <= 5; i++) h += '<svg viewBox="0 0 24 24" width="13" height="13" style="vertical-align:-2px" aria-hidden="true"><path d="' + STARP + '" fill="' + (n >= i ? '#e0a526' : n >= i - .5 ? 'url(#bk-half)' : 'var(--fill2)') + '"/></svg>';
    return h + '</span>';
  }
  var rStr = function (n) { return n % 1 ? n.toFixed(1) : String(n); };
  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z" fill="currentColor"/></svg>';

  /* ---------- the library ---------- */
  var yearOf = function (b) { return b.done ? +b.done.slice(0, 4) : 0; };
  function readThisYear() { var y = new Date().getFullYear(); return on('read').filter(function (b) { return yearOf(b) === y; }); }
  function renderLib() {
    var y = new Date().getFullYear(), read = readThisYear(), n = read.length, g = S.goal;
    $('#lib-sub').textContent = S.books.length ? plural(S.books.length, 'book') + ' on your shelves' : 'Add the books you read';
    var dayOfYear = Math.floor((Date.now() - new Date(y, 0, 1)) / DAY) + 1, should = g * dayOfYear / (new Date(y, 11, 31) - new Date(y, 0, 1) + DAY) * DAY, diff = Math.round(n - should);
    var pace = n >= g ? 'Goal reached. Well read.' : diff > 0 ? plural(diff, 'book') + ' ahead of schedule' : diff < 0 ? plural(-diff, 'book') + ' behind schedule' : 'Right on schedule';
    // until the year's first finished book the line is the goal itself, never a zero (pick A, 21 December 2026)
    if (!n) pace = on('reading').length ? 'Your goal. Finish one and it counts.' : g === 12 ? 'Your goal, a book a month. Tap to change it.' : 'Your goal. Tap to change it.';
    $('#goal').innerHTML = '<div class="stack">' + stackArt(Math.min(1, n / g)) + '</div><div class="txt"><b>' + (n ? n + ' of ' + g + ' books in ' : plural(g, 'book') + ' in ') + y + '</b><small>' + pace + '</small>' + (n ? '<div class="bar"><i id="goal-bar"></i></div>' : '') + '</div>';
    $('#goal').onclick = function () { renderSet(); UI.push('set'); };
    requestAnimationFrame(function () { var b = $('#goal-bar'); if (b) b.style.width = Math.min(100, n / g * 100) + '%'; });
    var now = on('reading');
    $('#now-sec').hidden = !now.length; $('#now-s').textContent = now.length > 1 ? plural(now.length, 'book') : '';
    $('#now').innerHTML = now.map(function (b) {
      var pct = b.pages ? Math.round(b.page / b.pages * 100) : 0;
      return '<div class="bk-cur' + (now.length > 1 ? ' many' : '') + '" data-open="' + b.id + '" role="button" tabindex="0">' + cv(b) + '<div class="info"><h3>' + esc(b.title) + '</h3><p>' + esc(b.author || '') + '</p>' +
        '<div class="prog"><span><span>' + (b.pages ? 'Page ' + b.page + ' of ' + b.pages : 'Page ' + b.page) + '</span><span>' + (b.pages ? pct + '%' : '') + '</span></span><div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="acts"><button class="ui-btn sm" type="button" data-timer="' + b.id + '">Start</button><button class="ui-btn sm tinted" type="button" data-upd="' + b.id + '">Update</button></div></div></div></div>';
    }).join('');
    $$('#now [data-open]').forEach(function (el) { el.onclick = function (e) { if (e.target.closest('button')) return; openBook(el.getAttribute('data-open')); }; });
    $$('#now [data-timer]').forEach(function (b) { b.onclick = function () { openTimer(byId(b.getAttribute('data-timer'))); }; });
    $$('#now [data-upd]').forEach(function (b) { b.onclick = function () { openUpd(byId(b.getAttribute('data-upd'))); }; });
    renderStreak(); renderQuoteCard(); renderShelf(); renderGrid();
  }

  /* ---------- days in a row ---------- */
  function sesDays() { var o = {}; S.books.forEach(function (b) { b.sessions.forEach(function (x) { var k = ymd(new Date(x.t)); o[k] = o[k] || { mins: 0, pages: 0 }; o[k].mins += x.mins || 0; o[k].pages += Math.max(0, x.to - x.from); }); if (b.done) { o[b.done] = o[b.done] || { mins: 0, pages: 0 }; } }); return o; }
  function readDays() { var o = sesDays(); Object.keys(S.days).forEach(function (k) { if (S.days[k] && !o[k]) o[k] = { mins: 0, pages: 0, mark: true }; }); return o; }
  // the kit works out the run, with one missed day a week covered by a freeze (22 December 2026)
  function run() { return UI.streak(readDays()); }
  function dayAmt(o, k) { var x = o[k]; return x ? (S.daily && S.daily.kind === 'mins' ? x.mins : x.pages) : 0; }
  var unit = function (v) { return S.daily && S.daily.kind === 'mins' ? v + ' min' : plural(v, 'page'); };
  function renderStreak() {
    var el = $('#streak'), o = readDays(), so = sesDays(), k = ymd(), r = run(), n = r.n, best = r.best, real = !!so[k], marked = !real && !!S.days[k];
    el.hidden = !S.books.length; if (el.hidden) return;
    var btn = real ? '<span class="done">' + icon('check') + 'Read today</span>' : marked ? '<button class="ui-btn gray" type="button" id="stk-btn">Marked today</button>' : '<button class="ui-btn" type="button" id="stk-btn">I read today</button>';
    var sub = real || marked ? (n >= 2 && n >= best ? 'Your best run yet' : best > n ? 'Your best is ' + plural(best, 'day') : 'Come back tomorrow') : n ? 'Read today to keep it going' : best > 1 ? 'Your best is ' + plural(best, 'day') : 'A few pages a day is enough';
    var dg = '';
    if (S.daily) { var amt = dayAmt(so, k), f = Math.min(1, amt / S.daily.v); dg = '<button class="bk-dg" type="button" id="stk-dg"><span>Today</span><span class="bar"><i style="width:' + (f * 100).toFixed(1) + '%"></i></span><b>' + (f >= 1 ? 'Done' : amt + ' of ' + unit(S.daily.v)) + '</b></button>'; }
    else dg = '<button class="bk-dg" type="button" id="stk-dg"><span>Add a goal for each day</span><span class="bar" style="visibility:hidden"></span><b style="color:var(--accent)">Set</b></button>';
    el.innerHTML = '<div class="bk-stk"><span class="fl' + (n ? '' : ' off') + '">' + icon('flame') + '</span><span class="tx"><b>' + (n ? plural(n, 'day') + ' in a row' : 'Start a streak') + '</b><small>' + sub + '</small></span>' + btn + '</div><div id="stk-week"></div>' + dg;
    UI.week($('#stk-week'), { frac: function (d) { if (!o[d]) return null; return S.daily ? Math.max(.12, Math.min(1, dayAmt(so, d) / S.daily.v)) : 1; }, run: r, onTap: openDay });
    var b = $('#stk-btn'); if (b) b.onclick = function () {
      if (S.days[k]) { delete S.days[k]; save(); renderStreak(); UI.toast('Taken off today', { undo: function () { S.days[k] = 1; save(); renderStreak(); } }); }
      else { S.days[k] = 1; save(); renderStreak(); var m = run().n; UI.toast(m > 1 ? plural(m, 'day') + ' in a row' : 'Today counts', { undo: function () { delete S.days[k]; save(); renderStreak(); } }); }
    };
    $('#stk-dg').onclick = openDaily;
  }

  /* ---------- one day ---------- */
  var DK = '';
  function openDay(k) { DK = k; paintDay(); UI.sheet('day'); }
  function paintDay() {
    var k = DK, rows = [], tm = 0, tp = 0;
    S.books.forEach(function (b) {
      var ses = b.sessions.filter(function (x) { return ymd(new Date(x.t)) === k; });
      if (ses.length) { var m = ses.reduce(function (a, x) { return a + (x.mins || 0); }, 0), pg = ses.reduce(function (a, x) { return a + Math.max(0, x.to - x.from); }, 0); tm += m; tp += pg; rows.push([b, [m ? hm(m) : '', pg ? plural(pg, 'page') : ''].filter(Boolean).join(', ') || 'A session']); }
      if (b.done === k) rows.push([b, 'Finished it']);
    });
    $('#d-title').textContent = parse(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var h = rows.map(function (r) { return '<div class="bk-drow">' + cv(r[0]) + '<span style="min-width:0"><b>' + esc(r[0].title) + '</b><small>' + esc(r[1]) + '</small></span></div>'; }).join('');
    if (S.days[k]) h += '<div class="bk-drow"><span class="ic" style="width:40px;text-align:center;color:var(--accent)">' + icon('check') + '</span><span><b>You marked this day as read</b><small>It counts for your streak</small></span></div>';
    if (!h) h = '<p class="bk-empty" style="padding:6px 0 0">Nothing logged on this day.' + (UI.on('streak') && run().state(k) === 'freeze' ? ' Your freeze for that week covered it.' : '') + '</p>';
    if (rows.length && (tm || tp)) h = '<p class="bk-empty" style="padding:0 0 6px">' + [tp ? plural(tp, 'page') : '', tm ? hm(tm) + ' timed' : ''].filter(Boolean).join(' · ') + '</p>' + h;
    var real = rows.length > 0;
    if (!real && k <= ymd()) h += S.days[k] ? '<button class="ui-btn gray block" type="button" id="d-mark" style="margin-top:14px">Take it off</button>' : '<button class="ui-btn tinted block" type="button" id="d-mark" style="margin-top:14px">I read on this day</button>';
    $('#d-body').innerHTML = h;
    var m = $('#d-mark'); if (m) m.onclick = function () { if (S.days[k]) delete S.days[k]; else S.days[k] = 1; save(); paintDay(); renderStreak(); if (UI.top() === 'cal') renderCal(); };
  }
  $('#d-done').onclick = function () { UI.close('day'); };

  /* ---------- a goal for each day ---------- */
  var DG = null;
  function openDaily() { DG = { kind: S.daily ? S.daily.kind : 'pages', v: S.daily ? S.daily.v : 0 }; paintDaily(); UI.sheet('dg'); }
  function paintDaily() {
    var picks = DG.kind === 'pages' ? [10, 20, 30, 50] : [10, 15, 30, 60];
    $('#dg-body').innerHTML = '<div class="ui-seg" id="dg-k"><button type="button" data-v="pages"' + (DG.kind === 'pages' ? ' class="on"' : '') + '>Pages</button><button type="button" data-v="mins"' + (DG.kind === 'mins' ? ' class="on"' : '') + '>Minutes</button></div>' +
      '<p class="bk-tlab">How many each day?</p><div class="bk-chips" style="padding:0" id="dg-p">' + picks.map(function (v) { var o = DG.v === v; return '<button type="button" data-v="' + v + '" class="' + (o ? 'on' : '') + '" aria-pressed="' + o + '">' + v + (DG.kind === 'pages' ? ' pages' : ' min') + '</button>'; }).join('') + '</div>' +
      '<input enterkeyhint="done" class="ui-input" id="dg-n" inputmode="numeric" placeholder="Or your own number" value="' + (DG.v && picks.indexOf(DG.v) < 0 ? DG.v : '') + '" style="margin-top:12px">' +
      '<p class="bk-empty" style="padding:10px 0 0">Pages come from Update page and the timer. Minutes come from the timer.</p>' +
      (S.daily ? '<button class="ui-btn gray block" type="button" id="dg-off" style="margin-top:14px;color:var(--bad)">No goal each day</button>' : '');
    $$('#dg-k [data-v]').forEach(function (b) { b.onclick = function () { DG.kind = b.getAttribute('data-v'); DG.v = 0; paintDaily(); }; });
    $$('#dg-p [data-v]').forEach(function (b) { b.onclick = function () { DG.v = +b.getAttribute('data-v'); paintDaily(); }; });
    var off = $('#dg-off'); if (off) off.onclick = function () { var was = S.daily; S.daily = null; save(); UI.close('dg'); renderStreak(); renderSet(); UI.toast('No goal each day', { undo: function () { S.daily = was; save(); renderStreak(); renderSet(); } }); };
  }
  $('#dg-cancel').onclick = function () { UI.close('dg'); };
  $('#dg-save').onclick = function () {
    var typed = parseInt($('#dg-n').value, 10), v = typed > 0 ? typed : DG.v;
    if (!(v > 0)) { UI.need('#dg-n', 'Pick a number for each day'); return; }
    S.daily = { kind: DG.kind, v: Math.min(DG.kind === 'pages' ? 1000 : 600, v) }; save(); UI.close('dg'); renderStreak(); renderSet(); UI.toast(unit(S.daily.v) + ' a day');
  };

  /* ---------- a quote from the shelf ---------- */
  function allQuotes() { var a = []; S.books.forEach(function (b) { b.quotes.forEach(function (q) { a.push({ q: q, b: b }); }); }); return a.sort(function (x, y) { return (y.q.at || 0) - (x.q.at || 0); }); }
  function qColors(b) { var p = PAL[hash(b.title + '|' + b.author) % PAL.length]; return 'background:' + p[0] + ';color:' + p[1]; }
  function renderQuoteCard() {
    var a = allQuotes(), sec = $('#q-sec'); sec.hidden = !a.length || !UI.on('quotes'); if (sec.hidden) return;
    var x = a[(S.qi || 0) % a.length];
    $('#q-card').innerHTML = '<div class="bk-qcard" style="' + qColors(x.b) + '"><span class="mk" aria-hidden="true">“</span><p>' + esc(x.q.text) + '</p><div class="bk-qrow"><small>' + esc(x.b.title) + (x.q.page ? ', page ' + x.q.page : '') + '</small>' + (a.length > 1 ? '<button type="button" id="q-next">Another</button>' : '') + '</div></div>';
    var nx = $('#q-next'); if (nx) nx.onclick = function () { S.qi = ((S.qi || 0) + 1) % a.length; save(); renderQuoteCard(); };
  }
  function renderQuotes() {
    var a = allQuotes();
    $('#qs-sub').textContent = a.length ? plural(a.length, 'quote') + ' from ' + plural(S.books.filter(function (b) { return b.quotes.length; }).length, 'book') : 'Lines you save show up here';
    $('#qs-list').innerHTML = a.length ? a.map(function (x, i) { return '<div class="bk-qcard" style="' + qColors(x.b) + '"><span class="mk" aria-hidden="true">“</span><p>' + esc(x.q.text) + '</p><div class="bk-qrow"><small>' + esc(x.b.title) + (x.q.page ? ', page ' + x.q.page : '') + '</small><span style="display:flex;gap:6px"><button type="button" data-qc="' + i + '">Copy</button><button type="button" data-qe="' + i + '">Edit</button></span></div></div>'; }).join('')
      : '<p class="bk-empty" style="padding:0">Save a line while you read, or from a book\\'s page, and it lands here.</p>';
    $$('#qs-list [data-qc]').forEach(function (b) { b.onclick = function () { var x = a[+b.getAttribute('data-qc')]; UI.copy('“' + x.q.text + '” ' + x.b.title + (x.b.author ? ', ' + x.b.author : '')); }; });
    $$('#qs-list [data-qe]').forEach(function (b) { b.onclick = function () { var x = a[+b.getAttribute('data-qe')]; openQuote(x.b, x.q); }; });
  }
  function openQuotes() { renderQuotes(); UI.push('qs'); }
  $('#q-more').onclick = openQuotes;

  /* ---------- lists of your own ---------- */
  var LCOL = ['#2f6f6a', '#1f3a5f', '#b3412e', '#e0a526', '#6a4fb6', '#d1497b'];
  var listOf = function (id) { return S.lists.filter(function (l) { return l.id === id; })[0] || null; };
  var LS = null;
  function openList(l, book) {
    LS = { l: l || null, book: book || null, name: l ? l.name : '', c: l ? l.c : LCOL[S.lists.length % LCOL.length] };
    var paint = function () {
      $('#ls-t').textContent = LS.l ? 'Edit list' : 'A new list';
      $('#ls-body').innerHTML = '<input enterkeyhint="done" class="ui-input" id="ls-name" type="text" maxlength="30" autocomplete="off" placeholder="Like Book club" value="' + esc(LS.name) + '"><p class="bk-tlab">Colour</p><div class="bk-chips" style="padding:0" id="ls-c">' + LCOL.map(function (c) { return '<button type="button" data-c="' + c + '" style="--c:' + c + ';width:34px;padding:0;justify-content:center" class="' + (LS.c === c ? 'on' : '') + '" aria-label="Colour" aria-pressed="' + (LS.c === c) + '"><i></i></button>'; }).join('') + '</div>' +
        (LS.l ? '<button class="ui-btn gray block" type="button" id="ls-del" style="margin-top:20px;color:var(--bad)">Delete this list</button><p class="bk-empty" style="padding:8px 0 0">The books stay on your shelves.</p>' : '');
      $$('#ls-c [data-c]').forEach(function (b) { b.onclick = function () { LS.name = $('#ls-name').value; LS.c = b.getAttribute('data-c'); paint(); }; });
      var d = $('#ls-del'); if (d) d.onclick = function () {
        var l = LS.l, i = S.lists.indexOf(l), had = S.books.filter(function (b) { return b.lists.indexOf(l.id) >= 0; });
        S.lists.splice(i, 1); had.forEach(function (b) { b.lists.splice(b.lists.indexOf(l.id), 1); }); if (S.shelf === 'l:' + l.id) S.shelf = 'want';
        save(); UI.close('ls'); renderLib(); if (UI.top() === 'book') renderBook();
        UI.toast(l.name + ' deleted', { undo: function () { S.lists.splice(i, 0, l); had.forEach(function (b) { b.lists.push(l.id); }); save(); renderLib(); if (UI.top() === 'book') renderBook(); } });
      };
    };
    paint(); UI.sheet('ls'); if (!l) setTimeout(function () { var n = $('#ls-name'); if (n) n.focus(); }, 360);
  }
  $('#ls-cancel').onclick = function () { UI.close('ls'); };
  $('#ls-save').onclick = function () {
    var name = $('#ls-name').value.trim().slice(0, 30); if (!name) { UI.need('#ls-name', 'Give the list a name'); return; }
    if (LS.l) { LS.l.name = name; LS.l.c = LS.c; }
    else { var l = { id: uid(), name: name, c: LS.c }; S.lists.push(l); if (LS.book) LS.book.lists.push(l.id); else S.shelf = 'l:' + l.id; }
    save(); UI.close('ls'); renderLib(); if (UI.top() === 'book') renderBook(); UI.toast(LS.l ? 'Saved' : LS.book ? 'Added to ' + name : name + ' made');
  };
  function stackArt(f) {
    var n = Math.max(1, Math.round(f * 6)), cols = ['#b3412e', '#2f6f6a', '#1f3a5f', '#e0a526', '#6b4f3a', '#3d2c4f'], h = '';
    for (var i = 0; i < 6; i++) { var y = 58 - (i + 1) * 9, w = 56 - (i % 3) * 6, x = 8 + (i % 2) * 5; h += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="8" rx="1.5" fill="' + (i < n ? cols[i] : 'var(--fill2)') + '"/>' + (i < n ? '<rect x="' + (x + 6) + '" y="' + (y + 3) + '" width="' + (w - 18) + '" height="1.4" fill="#fff" opacity=".45"/>' : ''); }
    return '<svg viewBox="0 0 74 64" width="74" height="64" aria-hidden="true">' + h + '<rect x="2" y="58" width="70" height="4" rx="2" fill="var(--ink3)" opacity=".35"/></svg>';
  }
  function renderShelf() {
    var read = on('read').slice().sort(function (a, b) { return (b.done || '').localeCompare(a.done || ''); }), el = $('#shelf');
    $('#shelf-s').textContent = read.length ? plural(read.length, 'book') + ' read' : '';
    if (!read.length) { ['role', 'tabindex', 'aria-label', 'data-art'].forEach(function (a) { el.removeAttribute(a); }); el.onclick = null; el.innerHTML = '<div class="none">Books you finish stand here.<br>Tap + to add one you\\'ve read.</div><div class="bk-row" style="min-height:10px"></div><div class="bk-shelfpad"></div>'; return; }
    var width = Math.max(280, el.clientWidth - 24 || 320), rows = [], cur = [], used = 0;
    read.slice(0, 40).forEach(function (b) { var w = Math.max(18, Math.min(34, Math.round((b.pages || 300) / 14))); if (used + w + 3 > width - 46 && cur.length) { rows.push(cur); cur = []; used = 0; } cur.push([b, w]); used += w + 3; });
    if (cur.length) rows.push(cur); rows = rows.slice(0, 3);
    el.innerHTML = rows.map(function (r, ri) {
      return '<div class="bk-row">' + r.map(function (x, i) {
        var b = x[0], h2 = hash(b.title + '|' + b.author), p = PAL[h2 % PAL.length], ht = 92 + (h2 >> 5) % 26, lean = ri === 0 && i === r.length - 1 && r.length > 4;
        return '<span class="bk-spine' + (lean ? ' bk-lean' : '') + '" style="width:' + x[1] + 'px;height:' + ht + 'px;background:' + p[0] + ';color:' + p[1] + '"><i style="top:8px"></i><i style="bottom:8px"></i><span>' + esc(b.title) + '</span></span>';
      }).join('') + (ri === rows.length - 1 ? '<svg class="bk-plant" viewBox="0 0 34 60" aria-hidden="true"><path d="M17 40c-2-10-10-14-14-12 2 6 8 10 14 12zM17 40c1-12 8-18 13-17-1 7-7 13-13 17zM17 42c0-10-3-18-1-26 3 8 3 16 1 26z" fill="#4f8f5a"/><path d="M8 40h18l-2 18H10z" fill="#d9e2e6"/><path d="M8 40h18v3H8z" fill="#bfcbd1"/></svg>' : '') + '</div>';
    }).join('') + '<div class="bk-shelfpad"></div>';
    // the shelf is a drawing of the books read; a tap opens the Read shelf, where each book is a full-size cell
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0'); el.setAttribute('aria-label', 'Books you\\'ve read'); el.setAttribute('data-art', '');
    el.onclick = function () { S.shelf = 'read'; save(); renderGrid(); var t = $('#shelves'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  }
  function renderGrid() {
    if (S.shelf.indexOf('l:') === 0 && (!UI.on('lists') || !listOf(S.shelf.slice(2)))) S.shelf = 'want';
    $('#shelves').innerHTML = SHELVES.map(function (s) { var n = on(s[0]).length; return '<button type="button" data-sh="' + s[0] + '" class="' + (S.shelf === s[0] ? 'on' : '') + '">' + s[1] + (n ? ' ' + n : '') + '</button>'; }).join('') +
      S.lists.map(function (l) { var n = S.books.filter(function (b) { return b.lists.indexOf(l.id) >= 0; }).length, o = S.shelf === 'l:' + l.id; return '<button type="button" data-sh="l:' + l.id + '" class="bk-ltab' + (o ? ' on' : '') + '"><i class="bk-ldot" style="background:' + l.c + '"></i>' + esc(l.name) + (n ? ' ' + n : '') + '</button>'; }).join('') +
      '<button type="button" class="bk-ltab" id="ls-new">+ New list</button>';
    $('#ls-new').onclick = function () { openList(null, null); };
    $$('#shelves [data-sh]').forEach(function (b) { b.onclick = function () { S.shelf = b.getAttribute('data-sh'); save(); renderGrid(); }; });
    var isL = S.shelf.indexOf('l:') === 0, theL = isL ? listOf(S.shelf.slice(2)) : null;
    var list = (isL ? S.books.filter(function (b) { return b.lists.indexOf(theL.id) >= 0; }) : on(S.shelf)).slice().sort(function (a, b) { return S.shelf === 'read' ? (b.done || '').localeCompare(a.done || '') : b.added - a.added; });
    $('#grid').innerHTML = list.map(function (b) { return '<button class="bk-cell" type="button" data-open="' + b.id + '">' + cv(b) + '<b>' + esc(b.title) + '</b><small>' + (S.shelf === 'read' && b.rating ? stars(b.rating) : esc(b.author || '')) + '</small></button>'; }).join('');
    $$('#grid [data-open]').forEach(function (b) { b.onclick = function () { openBook(b.getAttribute('data-open')); }; });
    var e = $('#grid-empty'); e.hidden = !!list.length;
    e.textContent = isL ? 'Nothing on ' + theL.name + ' yet. Add books from their own page.' : { reading: 'Nothing on the go. Start one from Want to read.', want: 'Books you want to read next go here. Tap + to search for one.', read: 'Books you finish go here.', dnf: 'Books you stop reading go here. No guilt.' }[S.shelf];
    var lb = $('#ls-bar'); if (!lb) { $('#grid').insertAdjacentHTML('beforebegin', '<div id="ls-bar" style="display:flex;justify-content:space-between;align-items:center;padding:0 var(--side);margin:-4px 0 12px"></div>'); lb = $('#ls-bar'); }
    lb.hidden = !isL; if (isL) { lb.innerHTML = '<span style="font:500 15px/20px var(--ui-font);color:var(--ink2)">' + plural(list.length, 'book') + '</span><button type="button" id="ls-edit" style="font:600 15px/20px var(--ui-font);color:var(--accent)">Edit list</button>'; $('#ls-edit').onclick = function () { openList(theL, null); }; }
  }

  /* ---------- adding a book ---------- */
  var qT = 0, lastQ = '';
  function openAdd() { $('#a-q').value = ''; lastQ = ''; $('#a-res').innerHTML = ''; $('#a-scan-w').hidden = !(host && host.photo && host.ai && host.web); $('#a-msg').textContent = host && host.web ? 'Search by title, author or ISBN.' : 'Type the title and author in.'; UI.sheet('add'); setTimeout(function () { $('#a-q').focus(); }, 360); }
  $('#a-scan').onclick = async function () {
    var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (!p) return;
    $('#a-msg').textContent = 'Reading the barcode…'; var r = null;
    // One of the phone's own jobs (22 December 2026): the photo goes, and nothing else. isbn is how the answer came before.
    try { r = await host.ai('', { job: 'read', what: 'number', photo: p }); } catch (e) { r = null; }
    if (r && r.no) { $('#a-msg').textContent = r.no; return; }
    if (!r) { $('#a-msg').textContent = 'Nothing was read. Try again, or search by title.'; return; }
    var isbn = [r.isbn].concat(r.lines || []).map(function (x) { return String(x || '').replace(/[^0-9Xx]/g, ''); }).filter(function (x) { return x.length === 13 || x.length === 10; })[0] || '';
    if (!isbn) { $('#a-msg').textContent = 'Couldn\\'t read the barcode. Try again in good light, or search by title.'; return; }
    $('#a-q').value = isbn; lastQ = ''; search();
  };
  $('#a-q').oninput = function () { clearTimeout(qT); qT = setTimeout(search, 450); };
  $('#a-q').onkeydown = function (e) { if (e.key === 'Enter') { clearTimeout(qT); search(); } };
  async function search() {
    var q = $('#a-q').value.trim(); if (q.length < 2 || q === lastQ) return; lastQ = q;
    if (!host || !host.web) { $('#a-msg').textContent = 'Search isn\\'t available here. Tap Type it in.'; return; }
    $('#a-msg').textContent = 'Searching…'; var r = null;
    try { r = await host.web('books', { q: q }); } catch (e) { r = null; }
    var no = !r && await saidNo();
    if (q !== $('#a-q').value.trim()) return;
    if (!r) lastQ = ''; // nothing was looked up: the same words may be tried again
    var items = r && Array.isArray(r.items) ? r.items.filter(function (x) { return x && x.title; }) : [];
    $('#a-msg').textContent = no ? 'Nothing was looked up. Try again, or tap Type it in.' : !r ? 'Couldn\\'t search just now. Tap Type it in.' : items.length ? 'From Open Library' : 'Nothing found. Try fewer words, or type it in.';
    $('#a-res').innerHTML = items.map(function (x, i) { var b = { title: x.title, author: x.author || '' }; return '<button class="bk-res" type="button" data-r="' + i + '">' + cv(b) + '<span style="min-width:0"><b>' + esc(x.title) + '</b><small>' + esc([x.author, x.year].filter(Boolean).join(', ')) + (x.pages ? ' · ' + x.pages + ' pages' : '') + '</small></span><span class="add">' + icon('add') + '</span></button>'; }).join('');
    $$('#a-res [data-r]').forEach(function (b) { b.onclick = function () { var x = items[+b.getAttribute('data-r')]; UI.close('add'); setTimeout(function () { openEd(null, { title: x.title, author: x.author || '', pages: x.pages || 0 }); }, 320); }; });
  }
  $('#a-cancel').onclick = function () { UI.close('add'); };
  $('#a-own').onclick = function () { var q = $('#a-q').value.trim(); UI.close('add'); setTimeout(function () { openEd(null, { title: q, author: '', pages: 0 }); }, 320); };

  var E = null;
  function openEd(b, pre) {
    E = { b: b || null, status: b ? b.status : (S.shelf === 'read' || S.shelf === 'reading' ? S.shelf : 'want'), photo: b ? b.photo || '' : '' };
    var src = b || pre || {};
    $('#e-title').textContent = b ? 'Edit book' : 'New book'; $('#e-save').textContent = b ? 'Save' : 'Add';
    $('#e-t').value = src.title || ''; $('#e-a').value = src.author || ''; $('#e-p').value = src.pages || '';
    $('#e-done').value = b && b.done ? b.done : ymd(); $('#e-del-wrap').hidden = !b; $('#e-photo').hidden = !(host && host.photo);
    paintEd(); UI.sheet('ed'); if (!src.title) setTimeout(function () { $('#e-t').focus(); }, 360);
  }
  function paintEd() {
    var tmp = { title: $('#e-t').value || 'Untitled', author: $('#e-a').value, photo: E.photo };
    $('#e-cv').style.backgroundImage = E.photo ? 'url(' + E.photo + ')' : ''; $('#e-cv').innerHTML = cover(tmp);
    $('#e-status').innerHTML = [['want', 'Want to read'], ['reading', 'Reading'], ['read', 'Read']].map(function (s) { return '<button type="button" data-st="' + s[0] + '" class="' + (E.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('');
    $$('#e-status [data-st]').forEach(function (x) { x.onclick = function () { E.status = x.getAttribute('data-st'); paintEd(); }; });
    $('#e-done-wrap').hidden = E.status !== 'read';
  }
  $('#e-t').oninput = $('#e-a').oninput = function () { paintEd(); };
  $('#e-cv').onclick = $('#e-photo').onclick = async function () { if (!host || !host.photo) return; var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (p && p.thumb) { E.photo = p.thumb; paintEd(); } };
  $('#e-cancel').onclick = function () { UI.close('ed'); };
  $('#e-save').onclick = function () {
    var t = $('#e-t').value.trim().slice(0, 140); if (!t) { $('#e-t').focus(); UI.toast('Add the title first.'); return; }
    var a = $('#e-a').value.trim().slice(0, 80), p = Math.max(0, Math.min(5000, parseInt($('#e-p').value, 10) || 0)), dk = $('#e-done').value || ymd();
    if (E.b) {
      var b = E.b, was = b.status; b.title = t; b.author = a; b.pages = p; b.photo = E.photo; setStatus(b, E.status, dk);
      if (was !== 'read' && E.status === 'read') celebrate(b);
    } else {
      var nb = { id: uid(), title: t, author: a, pages: p, status: 'want', page: 0, rating: 0, added: Date.now(), done: '', sessions: [], quotes: [], note: '', photo: E.photo, lists: [] };
      if (S.shelf.indexOf('l:') === 0 && listOf(S.shelf.slice(2))) nb.lists.push(S.shelf.slice(2));
      S.books.push(nb); setStatus(nb, E.status, dk); if (S.shelf.indexOf('l:') !== 0) S.shelf = E.status;
      UI.toast('Added to ' + SHELVES.filter(function (s) { return s[0] === E.status; })[0][1], { undo: function () { S.books.splice(S.books.indexOf(nb), 1); save(); renderLib(); } });
    }
    save(); UI.close('ed'); renderLib(); if (UI.top() === 'book') renderBook();
  };
  function setStatus(b, st, dk) { b.status = st; if (st === 'read') { b.done = dk || b.done || ymd(); if (b.pages) b.page = b.pages; } else b.done = ''; if (st === 'reading' && !b.started) b.started = ymd(); }
  $('#e-del').onclick = function () {
    var b = E.b, i = S.books.indexOf(b); S.books.splice(i, 1); save(); UI.close('ed');
    if (UI.top() === 'book') UI.pop(); renderLib();
    UI.toast('Removed ' + b.title, { undo: function () { S.books.splice(i, 0, b); save(); renderLib(); } });
  };
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = openAdd; });

  /* ---------- a book's page ---------- */
  var cur = null;
  function openBook(id) { cur = byId(id); if (!cur) return; renderBook(); UI.push('book'); }
  function renderBook() {
    var b = cur; if (!b) return;
    $('#b-nav').textContent = b.title; $('#b-cv').outerHTML = '<div class="bk-cv" id="b-cv"' + (b.photo ? ' style="background-image:url(' + b.photo + ')"' : '') + '>' + cover(b) + '</div>';
    $('#b-title').textContent = b.title; $('#b-author').textContent = b.author || '';
    $('#b-rate').innerHTML = [1, 2, 3, 4, 5].map(function (n) { var full = b.rating >= n, half = !full && b.rating >= n - .5; return '<button type="button" data-rt="' + n + '" class="' + (full ? 'on' : '') + '" aria-label="' + n + ' stars">' + (half ? STAR.replace('fill="currentColor"', 'fill="url(#bk-half)"') : STAR) + '</button>'; }).join('');
    $('#b-rhint').textContent = b.rating ? rStr(b.rating) + (b.rating === 1 ? ' star' : ' stars') + '. Tap the star again for a half.' : 'Tap a star to rate it. Twice for a half.';
    $$('#b-rate [data-rt]').forEach(function (x) { x.onclick = function () { var n = +x.getAttribute('data-rt'); b.rating = b.rating === n ? n - .5 : b.rating === n - .5 ? 0 : n; save(); renderBook(); renderLib(); }; });
    $('#b-status').innerHTML = [['want', 'Want to read'], ['reading', 'Reading'], ['read', 'Read']].map(function (s) { return '<button type="button" data-st="' + s[0] + '" class="' + (b.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('');
    $$('#b-status [data-st]').forEach(function (x) { x.onclick = function () { var st = x.getAttribute('data-st'), was = b.status, old = { done: b.done, page: b.page }; if (st === was) return; setStatus(b, st); save(); renderBook(); renderLib(); if (st === 'read') celebrate(b); else UI.toast('Moved to ' + SHELVES.filter(function (s) { return s[0] === st; })[0][1], { undo: function () { b.status = was; b.done = old.done; b.page = old.page; save(); renderBook(); renderLib(); } }); }; });
    var pct = b.pages ? Math.round(b.page / b.pages * 100) : 0;
    $('#b-prog-wrap').hidden = b.status === 'want';
    $('#b-bar').style.width = (b.status === 'read' ? 100 : pct) + '%'; $('#b-pg').textContent = b.status === 'read' ? 'Finished ' + (b.done ? nice(parse(b.done)) : '') : b.pages ? 'Page ' + b.page + ' of ' + b.pages : 'Page ' + b.page;
    $('#b-pct').textContent = b.status === 'read' ? '100%' : b.pages ? pct + '%' : '';
    $('#b-read').textContent = b.status === 'read' ? 'Read again' : 'Start reading'; $('#b-upd').hidden = b.status === 'read';
    var mins = b.sessions.reduce(function (a, s) { return a + s.mins; }, 0), pp = b.sessions.reduce(function (a, s) { return a + Math.max(0, s.to - s.from); }, 0), speed = mins >= 10 && pp ? pp / mins : 0;
    var left = b.pages && b.status !== 'read' ? b.pages - b.page : 0;
    $('#b-stat').innerHTML = '<div><b>' + (b.pages || '–') + '</b><span>pages</span></div><div><b>' + (mins ? hm(mins) : '–') + '</b><span>read so far</span></div><div><b>' + (speed && left ? hm(left / speed) : speed ? Math.round(speed * 60) + '/h' : '–') + '</b><span>' + (speed && left ? 'to the end' : speed ? 'pages an hour' : 'to the end') + '</span></div>';
    var log = [];
    if (b.added) log.push(['Added', nice(b.added)]);
    if (b.started) log.push(['Started', nice(parse(b.started))]);
    if (b.done) log.push(['Finished', nice(parse(b.done))]);
    if (b.started && b.done) { var took = Math.max(1, Math.round((parse(b.done) - parse(b.started)) / DAY) + 1); log.push(['Took', plural(took, 'day') + (b.pages ? ', ' + Math.round(b.pages / took) + ' pages a day' : '')]); }
    else if (b.started && b.status === 'reading') { var since = Math.max(1, Math.round((Date.now() - parse(b.started)) / DAY) + 1); log.push(['Reading for', plural(since, 'day')]); }
    $('#b-log').innerHTML = log.map(function (r) { return '<div><span>' + r[0] + '</span><b>' + esc(r[1]) + '</b></div>'; }).join(''); $('#b-log-sec').hidden = log.length < 2; $('#b-log-s').textContent = '';
    $('#b-kind').innerHTML = KINDS.map(function (k) { var o = b.kind === k[0]; return '<button type="button" data-k="' + k[0] + '" style="--c:' + k[2] + '" class="' + (o ? 'on' : '') + '" aria-pressed="' + o + '"><i></i>' + k[1] + '</button>'; }).join('');
    $$('#b-kind [data-k]').forEach(function (x) { x.onclick = function () { var k = x.getAttribute('data-k'); b.kind = b.kind === k ? '' : k; save(); $$('#b-kind [data-k]').forEach(function (y) { var o = y.getAttribute('data-k') === b.kind; y.classList.toggle('on', o); y.setAttribute('aria-pressed', o); }); }; });
    $('#b-lists').innerHTML = S.lists.map(function (l) { var o = b.lists.indexOf(l.id) >= 0; return '<button type="button" data-l="' + l.id + '" style="--c:' + l.c + '" class="' + (o ? 'on' : '') + '" aria-pressed="' + o + '"><i></i>' + esc(l.name) + '</button>'; }).join('') + '<button type="button" class="add" id="b-lnew">+ New list</button>';
    $$('#b-lists [data-l]').forEach(function (x) { x.onclick = function () { var id = x.getAttribute('data-l'), i = b.lists.indexOf(id); if (i >= 0) b.lists.splice(i, 1); else b.lists.push(id); save(); var o = i < 0; x.classList.toggle('on', o); x.setAttribute('aria-pressed', o); UI.toast((o ? 'Added to ' : 'Taken off ') + listOf(id).name); }; });
    $('#b-lnew').onclick = function () { openList(null, b); };
    $('#b-quotes').innerHTML = b.quotes.length ? b.quotes.map(function (q) { return '<button type="button" class="bk-quote" data-q="' + q.id + '" style="display:block;width:calc(100% - var(--side) * 2);text-align:left;color:var(--ink)"><p>“' + esc(q.text) + '”</p><small>' + (q.page ? 'Page ' + q.page : 'Saved ' + nice(q.at || Date.now(), { day: 'numeric', month: 'short' })) + '</small></button>'; }).join('') : '<p class="bk-empty">Save the lines you want to keep.</p>';
    $$('#b-quotes [data-q]').forEach(function (x) { x.onclick = function () { openQuote(b, b.quotes.filter(function (q) { return q.id === x.getAttribute('data-q'); })[0]); }; });
    $('#b-note').value = b.note || ''; $('#b-note-s').textContent = '';
    $('#b-ses-s').textContent = b.sessions.length ? plural(b.sessions.length, 'session') : '';
    var ses = b.sessions.slice().sort(function (x, y) { return y.t - x.t; }).slice(0, 12);
    $('#b-ses').innerHTML = ses.length ? ses.map(function (s) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + nice(s.t, { weekday: 'short', day: 'numeric', month: 'short' }) + '</span><span class="ui-row-sub">' + [s.mins ? hm(s.mins) : '', s.to > s.from ? 'pages ' + s.from + ' to ' + s.to : ''].filter(Boolean).join(', ') + '</span></span></div>'; }).join('') : '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-sub">Tap Start reading to time a session.</span></span></div>';
  }
  var noteT = 0; $('#b-note').oninput = function () { clearTimeout(noteT); noteT = setTimeout(function () { if (cur) { cur.note = $('#b-note').value.slice(0, 4000); save(); $('#b-note-s').textContent = 'Saved'; } }, 600); };
  $('#b-edit').onclick = function () { openEd(cur); };
  $('#b-read').onclick = function () { if (cur.status !== 'reading') { setStatus(cur, 'reading'); if (cur.pages && cur.page >= cur.pages) cur.page = 0; save(); renderLib(); } openTimer(cur); };
  $('#b-upd').onclick = function () { openUpd(cur); };
  $('#b-qadd').onclick = function () { openQuote(cur, null); };
  function celebrate(b) {
    var n = readThisYear().length; UI.toast('Finished. That\\'s ' + plural(n, 'book') + ' this year.' + (n === S.goal ? ' Goal reached.' : ''), { ms: 5000 });
    if (!b.rating && UI.top() === 'book') setTimeout(function () { var r = $('#b-rate'); if (r) r.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 400);
  }

  /* ---------- updating the page ---------- */
  var U = null;
  function openUpd(b) { U = { b: b }; $('#u-pg').value = b.page || 0; paintUpd(); UI.sheet('upd'); }
  function paintUpd() { var b = U.b, v = parseInt($('#u-pg').value, 10) || 0; $('#u-title').textContent = b.title; $('#u-l').textContent = b.pages ? 'of ' + b.pages + ' pages · ' + Math.round(Math.min(v, b.pages) / b.pages * 100) + '%' : 'Add the number of pages in Edit to see how far through you are'; }
  $('#u-pg').oninput = paintUpd;
  $('#u-dn').onclick = function () { $('#u-pg').value = Math.max(0, (parseInt($('#u-pg').value, 10) || 0) - 1); paintUpd(); };
  $('#u-up').onclick = function () { var v = (parseInt($('#u-pg').value, 10) || 0) + 1; $('#u-pg').value = U.b.pages ? Math.min(U.b.pages, v) : v; paintUpd(); };
  $('#u-cancel').onclick = function () { UI.close('upd'); };
  $('#u-save').onclick = function () {
    var b = U.b, v = Math.max(0, parseInt($('#u-pg').value, 10) || 0); if (b.pages) v = Math.min(b.pages, v);
    var old = b.page; b.page = v; if (b.status === 'want') setStatus(b, 'reading');
    var before = todayAmt();
    if (v > old) b.sessions.push({ t: Date.now(), mins: 0, from: old, to: v });
    save(); UI.close('upd'); renderLib(); if (UI.top() === 'book') renderBook(); dailyCheer(before);
    if (b.pages && v >= b.pages) { setStatus(b, 'read'); save(); renderLib(); if (UI.top() === 'book') renderBook(); celebrate(b); }
    else UI.toast(v > old ? '+' + plural(v - old, 'page') : 'Saved', { undo: function () { b.page = old; if (v > old) b.sessions.pop(); save(); renderLib(); if (UI.top() === 'book') renderBook(); } });
  };
  $('#u-fin').onclick = function () { var b = U.b; UI.close('upd'); setStatus(b, 'read'); save(); renderLib(); if (UI.top() === 'book') renderBook(); celebrate(b); };

  function todayAmt() { return dayAmt(sesDays(), ymd()); }
  function dailyCheer(before) { if (!S.daily || !UI.on('streak')) return; var now = todayAmt(); if (before < S.daily.v && now >= S.daily.v) setTimeout(function () { UI.toast('Today\\'s goal done: ' + unit(S.daily.v), { ms: 4000 }); }, 900); }

  /* ---------- the reading timer ---------- */
  var T = null, tT = 0;
  function openTimer(b) {
    T = { b: b, start: Date.now(), acc: 0, paused: false, from: b.page || 0 };
    $('#t-cv').outerHTML = '<div class="bk-cv" id="t-cv"' + (b.photo ? ' style="background-image:url(' + b.photo + ')"' : '') + '>' + cover(b) + '</div>';
    $('#t-title').textContent = b.title; $('#t-pause').textContent = 'Pause'; T.goal = S.tfor || 0;
    paintTimerOpts(); UI.sheet('tm', { onClose: function () { stopSound(); if (T) finishTimer(); } }); clearInterval(tT); tT = setInterval(paintT, 500); paintT(); unlockAudio(); syncSound();
  }
  var elapsed = function () { return T.acc + (T.paused ? 0 : Date.now() - T.start); };
  function paintT() { if (!T) return; var s = Math.floor(elapsed() / 1000), m = Math.floor(s / 60); $('#t-t').textContent = (m >= 60 ? Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2) : m) + ':' + ('0' + s % 60).slice(-2); $('#t-l').textContent = T.paused ? 'Paused' : T.goal && !T.rang ? Math.max(0, Math.ceil(T.goal - elapsed() / MIN)) + ' min to go' : 'Starting from page ' + T.from; }
  $('#t-pause').onclick = function () { if (T.paused) { T.start = Date.now(); T.paused = false; this.textContent = 'Pause'; } else { T.acc += Date.now() - T.start; T.paused = true; this.textContent = 'Carry on'; } paintT(); syncSound(); };
  $('#t-cancel').onclick = function () { clearInterval(tT); T = null; stopSound(); UI.close('tm'); };
  // the time they chose to read for: a soft chime, then they carry on or finish
  setInterval(function () { if (!T || T.paused || !T.goal || T.rang) return; if (elapsed() >= T.goal * MIN) { T.rang = true; chime(); UI.toast('That\\'s ' + T.goal + ' minutes. Keep going, or tap Finish.', { ms: 6000 }); paintT(); } }, 1000);
  function paintTimerOpts() {
    $('#t-for').innerHTML = [0, 15, 30, 60].map(function (m) { var o = (T ? T.goal : 0) === m; return '<button type="button" data-m="' + m + '" class="' + (o ? 'on' : '') + '" aria-pressed="' + o + '">' + (m ? m + ' min' : 'No limit') + '</button>'; }).join('');
    $$('#t-for [data-m]').forEach(function (b) { b.onclick = function () { var m = +b.getAttribute('data-m'); S.tfor = m; save(); if (T) { T.goal = m; T.rang = !!m && elapsed() >= m * MIN; } paintTimerOpts(); paintT(); }; });
    $('#t-snd').innerHTML = TSND.map(function (x) { var o = S.snd.id === x[0]; return '<button type="button" data-s="' + x[0] + '" class="' + (o ? 'on' : '') + '" aria-pressed="' + o + '">' + icon(x[2]) + x[1] + '</button>'; }).join('');
    $$('#t-snd [data-s]').forEach(function (b) { b.onclick = function () { S.snd.id = b.getAttribute('data-s'); save(); unlockAudio(); paintTimerOpts(); syncSound(); }; });
  }

  /* ---------- sounds while reading, made by the phone ---------- */
  var TSND = [['off', 'Off', 'x'], ['rain', 'Rain', 'umbrella'], ['cafe', 'Café', 'cup'], ['fire', 'Fire', 'flame'], ['stream', 'Stream', 'drop']];
  var actx = null, SN = { cur: null, id: '', ev: 0 };
  function unlockAudio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') { var pr = actx.resume(); if (pr && pr.catch) pr.catch(function () { /* waits for a tap */ }); } } catch (e) { actx = null; } }
  function chime() { if (!actx) return; try { [[784, 0], [1047, .18]].forEach(function (n) { var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + n[1]; o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + .9); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1); }); } catch (e) { /* no sound here */ } }
  function noiseBuf(ctx, kind) {
    var n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, i;
    for (i = 0; i < n; i++) {
      var w = Math.random() * 2 - 1;
      if (kind === 'brown' || kind === 'crackle') { last = (last + .02 * w) / 1.02; d[i] = last * (kind === 'crackle' ? 1.4 : 3.2); }
      else { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .1; b6 = w * .115926; }
    }
    if (kind === 'crackle') for (var c = 0; c < 52; c++) { var at = Math.floor(Math.random() * (n - 2000)), len = Math.floor(ctx.sampleRate * (c % 9 ? .002 + Math.random() * .006 : .018)), amp = c % 9 ? .2 + Math.random() * .6 : .9; for (var j = 0; j < len; j++) d[at + j] += (Math.random() * 2 - 1) * amp * Math.exp(-j / (len / 4)); }
    return b;
  }
  function makeSound(ctx, id) {
    var nodes = [], src = ctx.createBufferSource();
    src.buffer = noiseBuf(ctx, id === 'fire' ? 'crackle' : id === 'cafe' ? 'brown' : 'pink'); src.loop = true; nodes.push(src);
    var chain = src, amp = ctx.createGain();
    var f = function (type, freq, q) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = freq; if (q) x.Q.value = q; chain.connect(x); chain = x; return x; };
    var lfo = function (rate, depth, param) { var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); nodes.push(o); };
    if (id === 'rain') { f('highpass', 900); f('lowpass', 7000); amp.gain.value = .9; }
    else if (id === 'cafe') { f('lowpass', 900); var bp = f('bandpass', 450, .9); amp.gain.value = 1.4; lfo(.6, .22, amp.gain); lfo(.21, 120, bp.frequency); }
    else if (id === 'stream') { f('highpass', 400); var b3 = f('bandpass', 1900, .6); amp.gain.value = 1.3; lfo(2.3, .18, amp.gain); lfo(.37, 500, b3.frequency); }
    else { f('highpass', 110); f('lowpass', 5200); amp.gain.value = 1; }
    chain.connect(amp); src.start();
    var vol = ctx.createGain(); vol.gain.value = 0; amp.connect(vol);
    return { vol: vol, nodes: nodes };
  }
  function clink(ctx, out) { var t = ctx.currentTime + .02, f0 = 2600 + Math.random() * 1400; [1, 2.76].forEach(function (k, i) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f0 * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(i ? .012 : .035, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + .35); o.connect(g); g.connect(out); o.start(t); o.stop(t + .4); }); }
  function syncSound() {
    var want = T && !T.paused && S.snd.id !== 'off' ? S.snd.id : '';
    if (want === SN.id) return; stopSound(); if (!want || !actx) return;
    try { SN.cur = makeSound(actx, want); } catch (e) { SN.cur = null; return; }
    SN.cur.vol.connect(actx.destination); SN.cur.vol.gain.setTargetAtTime(.55, actx.currentTime, .6); SN.id = want;
    if (want === 'cafe') SN.ev = setInterval(function () { if (SN.cur && actx && Math.random() < .15) clink(actx, SN.cur.vol); }, 700);
  }
  function stopSound() {
    clearInterval(SN.ev); SN.ev = 0; var c = SN.cur; SN.cur = null; SN.id = ''; if (!c || !actx) return;
    try { c.vol.gain.cancelScheduledValues(actx.currentTime); c.vol.gain.setTargetAtTime(0, actx.currentTime, .3); } catch (e) { /* fine */ }
    setTimeout(function () { c.nodes.forEach(function (x) { try { x.stop(); } catch (e) { /* fine */ } }); try { c.vol.disconnect(); } catch (e) { /* fine */ } }, 1500);
  }
  $('#t-stop').onclick = function () { finishTimer(); };
  // Finish, or the sheet pulled down: the time is never lost
  function finishTimer() {
    if (!T) return;
    var mins = Math.max(1, Math.round(elapsed() / MIN)), b = T.b, from = T.from; clearInterval(tT);
    T = null; stopSound(); UI.close('tm');
    var before = todayAmt(); b.sessions.push({ t: Date.now(), mins: mins, from: from, to: from }); save(); renderLib(); dailyCheer(before);
    setTimeout(function () { U = { b: b, ses: b.sessions[b.sessions.length - 1] }; $('#u-pg').value = from; paintUpd(); $('#u-title').textContent = hm(mins) + ' of reading. What page now?'; UI.sheet('upd'); }, 360);
  };
  // when the page sheet closes after a timed session, the session takes the new page
  var saveUpd = $('#u-save').onclick; $('#u-save').onclick = function () { var ses = U && U.ses, v = parseInt($('#u-pg').value, 10) || 0; if (ses) { var before = todayAmt(); ses.to = Math.max(ses.from, U.b.pages ? Math.min(U.b.pages, v) : v); var old = U.b.page; U.b.page = ses.to; save(); UI.close('upd'); renderLib(); if (UI.top() === 'book') renderBook(); if (U.b.pages && ses.to >= U.b.pages) { setStatus(U.b, 'read'); save(); renderLib(); if (UI.top() === 'book') renderBook(); celebrate(U.b); } else UI.toast('Saved: ' + hm(ses.mins) + ', ' + plural(ses.to - ses.from, 'page')); dailyCheer(before); return; } saveUpd(); };
  $('#t-quote').onclick = function () { openQuote(T.b, null); };
  $('#t-thought').onclick = function () { $('#th-text').value = ''; UI.sheet('th'); setTimeout(function () { $('#th-text').focus(); }, 360); };
  $('#th-cancel').onclick = function () { UI.close('th'); };
  $('#th-save').onclick = function () {
    var t = $('#th-text').value.trim().slice(0, 600); if (!t) { UI.need('#th-text', 'Write your thought first'); return; }
    var b = T ? T.b : cur; if (!b) { UI.close('th'); return; }
    b.note = (b.note ? b.note + '\\n\\n' : '') + nice(Date.now(), { day: 'numeric', month: 'short' }) + (b.page ? ', page ' + b.page : '') + ': ' + t; save(); UI.close('th'); UI.toast('Added to your notes');
  };

  /* ---------- quotes ---------- */
  var Q = null;
  function openQuote(b, q) { Q = { b: b, q: q || null }; $('#q-text').value = q ? q.text : ''; $('#q-page').value = q && q.page ? q.page : b.page || ''; $('#q-del-wrap').hidden = !q; UI.sheet('qt'); if (!q) setTimeout(function () { $('#q-text').focus(); }, 360); }
  $('#q-cancel').onclick = function () { UI.close('qt'); };
  $('#q-save').onclick = function () {
    var t = $('#q-text').value.trim().slice(0, 800); if (!t) { UI.toast('Copy out the quote first.'); return; }
    var p = parseInt($('#q-page').value, 10) || 0;
    if (Q.q) { Q.q.text = t; Q.q.page = p; } else Q.b.quotes.push({ id: uid(), text: t, page: p, at: Date.now() });
    save(); UI.close('qt'); if (UI.top() === 'book') renderBook(); if (UI.top() === 'qs') renderQuotes(); renderQuoteCard(); UI.toast('Quote saved');
  };
  var reQ = function () { if (UI.top() === 'book') renderBook(); if (UI.top() === 'qs') renderQuotes(); renderQuoteCard(); };
  $('#q-del').onclick = function () { var a = Q.b.quotes, i = a.indexOf(Q.q), q = Q.q; a.splice(i, 1); save(); UI.close('qt'); reQ(); UI.toast('Quote deleted', { undo: function () { a.splice(i, 0, q); save(); reQ(); } }); };

  /* ---------- stats ---------- */
  var stYear = new Date().getFullYear();
  function renderSt() {
    var years = {}; on('read').forEach(function (b) { if (yearOf(b)) years[yearOf(b)] = 1; }); years[new Date().getFullYear()] = 1;
    var ys = Object.keys(years).map(Number).sort().slice(-4);
    $('#st-year').parentNode.hidden = ys.length < 2;
    $('#st-year').innerHTML = ys.map(function (y) { return '<button type="button" data-y="' + y + '" class="' + (y === stYear ? 'on' : '') + '">' + y + '</button>'; }).join('');
    $$('#st-year [data-y]').forEach(function (b) { b.onclick = function () { stYear = +b.getAttribute('data-y'); renderSt(); }; });
    var read = on('read').filter(function (b) { return yearOf(b) === stYear; }), pages = read.reduce(function (a, b) { return a + (b.pages || 0); }, 0);
    var allSes = []; S.books.forEach(function (b) { b.sessions.forEach(function (s) { if (new Date(s.t).getFullYear() === stYear) allSes.push(s); }); });
    var mins = allSes.reduce(function (a, s) { return a + s.mins; }, 0), rated = read.filter(function (b) { return b.rating; }), avg = rated.length ? rated.reduce(function (a, b) { return a + b.rating; }, 0) / rated.length : 0;
    $('#st-sub').textContent = stYear === new Date().getFullYear() ? read.length + ' of ' + S.goal + ' books so far this year' : read.length + ' books in ' + stYear;
    var isNow = stYear === new Date().getFullYear(), dayN = isNow ? Math.floor((Date.now() - new Date(stYear, 0, 1)) / DAY) + 1 : 365, timed = read.filter(function (b) { return b.started && b.done; }), took = timed.length ? timed.reduce(function (a, b) { return a + Math.max(1, Math.round((parse(b.done) - parse(b.started)) / DAY) + 1); }, 0) / timed.length : 0, withP = read.filter(function (b) { return b.pages; });
    $('#st-figs').innerHTML = fig(read.length, read.length === 1 ? 'book read' : 'books read') + fig(pages.toLocaleString('en-GB'), 'pages') + fig(pages ? Math.round(pages / dayN) : '–', 'pages a day') + fig(withP.length ? Math.round(withP.reduce(function (a, b) { return a + b.pages; }, 0) / withP.length) : '–', 'pages in an average book') + fig(took ? Math.round(took) + (Math.round(took) === 1 ? ' day' : ' days') : '–', 'to finish a book') + fig(avg ? avg.toFixed(1) + ' ★' : '–', 'average rating');
    var yr = read.slice().sort(function (a, b) { return (a.done || '').localeCompare(b.done || ''); }), cap = yr.length > 18 ? 17 : 18;
    $('#st-yearbox').innerHTML = '<h3>' + (isNow ? 'Your ' + stYear + ' in books' : stYear + ' in books') + '</h3><p>' + (yr.length ? plural(yr.length, 'book') + ', ' + plural(pages, 'page') + (rated.length ? ', ' + avg.toFixed(1) + ' stars on average' : '') : 'Nothing finished yet') + '</p>' +
      (yr.length ? '<div class="bk-mos">' + yr.slice(0, cap).map(function (b) { return cv(b); }).join('') + (yr.length > cap ? '<div class="more">+' + (yr.length - cap) + '</div>' : '') + '</div>' : '<div class="none">Books you finish in ' + stYear + ' line up here, cover by cover.</div>');
    var rd = readDays(), dIn = Object.keys(rd).filter(function (k) { return +k.slice(0, 4) === stYear; }).length;
    $('#st-cal-s').textContent = dIn ? plural(dIn, 'day') + ' of reading in ' + stYear : 'Each day you read, with its cover';
    var nq = allQuotes().length; $('#st-q-s').textContent = nq ? plural(nq, 'quote') + ' saved' : 'Lines you save while you read'; $('#st-quotes').hidden = !UI.on('quotes');
    renderKinds(read); renderMeds(rd);
    var months = []; for (var m = 0; m < 12; m++) months.push({ label: 'JFMAMJJASOND'[m], v: read.filter(function (b) { return +b.done.slice(5, 7) === m + 1; }).length });
    UI.bars($('#st-months'), { items: months, height: 120 });
    var best = months.slice().sort(function (a, b) { return b.v - a.v; })[0]; $('#st-m-s').textContent = best && best.v ? 'Most: ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][months.indexOf(best)] : '';
    var days = []; for (var i = 29; i >= 0; i--) { var k = ymd(new Date(Date.now() - i * DAY)); days.push({ label: String(parse(k).getDate()), v: 0, k: k, cls: i === 0 ? 'now' : '' }); }
    S.books.forEach(function (b) { b.sessions.forEach(function (s) { var k = ymd(new Date(s.t)), d = days.filter(function (x) { return x.k === k; })[0]; if (d) d.v += Math.max(0, s.to - s.from); }); });
    UI.bars($('#st-pages'), { items: days, height: 110, every: 7 });
    var tot = days.reduce(function (a, d) { return a + d.v; }, 0); $('#st-p-s').textContent = tot ? plural(tot, 'page') : '';
    var hist = [5, 4, 3, 2, 1].map(function (n) { return [n, read.filter(function (b) { return Math.floor(b.rating) === n; }).length]; }), mx = Math.max.apply(null, hist.map(function (h) { return h[1]; }).concat([1]));
    $('#st-rates').innerHTML = hist.map(function (h) { return '<div><span>' + '★★★★★'.slice(0, h[0]) + '</span><i><em style="width:' + (h[1] / mx * 100) + '%"></em></i><b>' + h[1] + '</b></div>'; }).join('');
    $('#st-r-s').textContent = rated.length ? plural(rated.length, 'book') + ' rated' : '';
    var hi = '', top = rated.slice().sort(function (a, b) { return b.rating - a.rating || (b.done || '').localeCompare(a.done || ''); })[0], longest = read.slice().sort(function (a, b) { return (b.pages || 0) - (a.pages || 0); })[0], shortest = read.filter(function (b) { return b.pages; }).sort(function (a, b) { return a.pages - b.pages; })[0];
    if (top) hi += high(top, 'Highest rated', stars(top.rating));
    if (longest && longest.pages) hi += high(longest, 'Longest', longest.pages + ' pages');
    if (shortest && shortest !== longest) hi += high(shortest, 'Shortest', shortest.pages + ' pages');
    $('#st-high').innerHTML = hi || '<p class="bk-empty">Finish a book to see your highlights.</p>';
    $$('#st-high [data-open]').forEach(function (x) { x.onclick = function () { openBook(x.getAttribute('data-open')); }; });
  }

  /* what you read, as a ring */
  function renderKinds(read) {
    var cnt = {}, n = 0; read.forEach(function (b) { if (b.kind) { cnt[b.kind] = (cnt[b.kind] || 0) + 1; n++; } });
    var ks = KINDS.filter(function (k) { return cnt[k[0]]; }).sort(function (a, b) { return cnt[b[0]] - cnt[a[0]]; });
    $('#st-k-s').textContent = n ? plural(n, 'book') : '';
    if (!n) { $('#st-kinds').innerHTML = '<p class="bk-empty" style="padding:0">Tap what kind of book each one is on its page, and see what you read most.</p>'; return; }
    var r = 46, c = 2 * Math.PI * r, off = 0, arcs = ks.map(function (k) { var len = cnt[k[0]] / n * c, a = '<circle cx="60" cy="60" r="' + r + '" fill="none" stroke="' + k[2] + '" stroke-width="18" stroke-dasharray="' + Math.max(0, len - 2).toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 60 60)"/>'; off += len; return a; }).join('');
    $('#st-kinds').innerHTML = '<div class="bk-kinds"><svg viewBox="0 0 120 120" role="img" aria-label="What you read"><circle cx="60" cy="60" r="' + r + '" fill="none" stroke="var(--fill)" stroke-width="18"/>' + arcs + '<text x="60" y="58" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="22" fill="var(--ink)">' + Math.round(cnt[ks[0][0]] / n * 100) + '%</text><text x="60" y="76" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="11" fill="var(--ink2)">' + esc(ks[0][1]) + '</text></svg>' +
      '<div class="lg">' + ks.slice(0, 5).map(function (k) { return '<div style="--c:' + k[2] + '"><i></i><span>' + k[1] + '</span><b>' + cnt[k[0]] + '</b></div>'; }).join('') + (ks.length > 5 ? '<div style="--c:var(--fill2)"><i></i><span>Others</span><b>' + ks.slice(5).reduce(function (a, k) { return a + cnt[k[0]]; }, 0) + '</b></div>' : '') + '</div></div>';
  }
  /* badges, earned for good */
  var BADGES = [['b1', '1', 'First book', '#2f6f6a', function (x) { return x.books >= 1; }], ['b10', '10', '10 books', '#1f3a5f', function (x) { return x.books >= 10; }], ['b25', '25', '25 books', '#b3412e', function (x) { return x.books >= 25; }], ['b50', '50', '50 books', '#6a4fb6', function (x) { return x.books >= 50; }],
    ['p1', '1K', '1,000 pages', '#c76b3a', function (x) { return x.pages >= 1000; }], ['p10', '10K', '10,000 pages', '#8a6d3b', function (x) { return x.pages >= 10000; }], ['s7', '7', 'A week in a row', '#e2661a', function (x) { return x.best >= 7; }], ['s30', '30', 'A month in a row', '#d1497b', function (x) { return x.best >= 30; }]];
  function medal(txt, col, got) {
    var c = got ? col : '#c9c4bd';
    return '<svg viewBox="0 0 58 66" aria-hidden="true"><path d="M16 1h11l5 20H21z" fill="' + c + '" opacity=".75"/><path d="M42 1H31l-5 20h11z" fill="' + c + '"/><circle cx="29" cy="40" r="23" fill="' + c + '"/><circle cx="29" cy="40" r="18" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="2 2.5"/><text x="29" y="46" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="' + (txt.length > 2 ? 13 : 16) + '" fill="#fff">' + txt + '</text></svg>';
  }
  function renderMeds(rd) {
    var x = { books: on('read').length, pages: on('read').reduce(function (a, b) { return a + (b.pages || 0); }, 0) + on('reading').reduce(function (a, b) { return a + (b.page || 0); }, 0), best: UI.streak(rd).best }, got = 0, changed = false;
    $('#st-meds').innerHTML = BADGES.map(function (m) { var g = m[4](x); if (g) { got++; if (!S.won[m[0]]) { S.won[m[0]] = ymd(); changed = true; } } return '<div class="bk-med' + (g ? ' on' : '') + '">' + medal(m[1], m[3], g) + m[2] + (g && S.won[m[0]] ? '<br><span style="font-weight:500;color:var(--ink3)">' + nice(parse(S.won[m[0]]), { day: 'numeric', month: 'short' }) + '</span>' : '') + '</div>'; }).join('');
    $('#st-b-s').textContent = got + ' of ' + BADGES.length; if (changed) save();
  }

  /* ---------- the reading calendar ---------- */
  var CM = null;
  function openCal(k) { var d = k ? parse(k) : new Date(); CM = new Date(d.getFullYear(), d.getMonth(), 1); renderCal(); UI.push('cal'); }
  function renderCal() {
    var y = CM.getFullYear(), m = CM.getMonth(), last = new Date(y, m + 1, 0).getDate(), today = ymd(), first = (new Date(y, m, 1).getDay() + 6) % 7, now = new Date();
    $('#c-title').textContent = CM.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    $('#c-next').disabled = y > now.getFullYear() || (y === now.getFullYear() && m >= now.getMonth());
    var D = {}, key = function (t) { return ymd(new Date(t)); }, inM = function (k) { return +k.slice(0, 4) === y && +k.slice(5, 7) === m + 1; };
    S.books.forEach(function (b) {
      b.sessions.forEach(function (x) { var k = key(x.t); if (!inM(k)) return; var d = D[k] = D[k] || { by: {}, fin: [], pages: 0, mins: 0 }; var pg = Math.max(0, x.to - x.from); d.pages += pg; d.mins += x.mins || 0; d.by[b.id] = (d.by[b.id] || 0) + pg + (x.mins || 0) / 10 + .01; });
      if (b.done && inM(b.done)) { var d2 = D[b.done] = D[b.done] || { by: {}, fin: [], pages: 0, mins: 0 }; d2.fin.push(b); }
    });
    Object.keys(S.days).forEach(function (k) { if (S.days[k] && inM(k) && !D[k]) D[k] = { by: {}, fin: [], pages: 0, mins: 0, mark: true }; });
    var ks = Object.keys(D), fin = ks.reduce(function (a, k) { return a + D[k].fin.length; }, 0), pg = ks.reduce(function (a, k) { return a + D[k].pages; }, 0), mn = ks.reduce(function (a, k) { return a + D[k].mins; }, 0);
    $('#c-figs').innerHTML = '<div><b>' + ks.length + '</b><span>' + (ks.length === 1 ? 'day read' : 'days read') + '</span></div><div><b>' + fin + '</b><span>finished</span></div><div><b>' + pg.toLocaleString('en-GB') + '</b><span>pages</span></div><div><b>' + (mn ? hm(mn) : '–') + '</b><span>timed</span></div>';
    var h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (w) { return '<span class="wd">' + w + '</span>'; }).join('');
    for (var i = 0; i < first; i++) h += '<span class="bk-cday pad"></span>';
    for (var dd = 1; dd <= last; dd++) {
      var k = y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + dd).slice(-2), d = D[k], fut = k > today, cls = 'bk-cday' + (k === today ? ' today' : '') + (fut ? ' fut' : '');
      if (d && (Object.keys(d.by).length || d.fin.length)) {
        var ids = Object.keys(d.by).sort(function (a, b) { return d.by[b] - d.by[a]; }), main = ids.length ? byId(ids[0]) : d.fin[0];
        h += '<button type="button" class="' + cls + ' has' + (d.fin.length ? ' done' : '') + '" data-day="' + k + '" aria-label="' + esc(parse(k).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) + ': ' + (main ? main.title : '')) + '">' + (main ? cv(main) : '') + '<em>' + dd + '</em></button>';
      } else if (d) h += '<button type="button" class="' + cls + ' mark" data-day="' + k + '">' + dd + '</button>';
      else h += fut ? '<span class="' + cls + '">' + dd + '</span>' : '<button type="button" class="' + cls + '" data-day="' + k + '">' + dd + '</button>';
    }
    $('#c-grid').innerHTML = h;
    $$('#c-grid [data-day]').forEach(function (b) { b.onclick = function () { openDay(b.getAttribute('data-day')); }; });
    $('#c-note').textContent = ks.length ? 'Each day shows the book you read most. A ribbon means you finished one.' : 'Nothing logged this month. Days you read show their book\\'s cover here.';
  }
  $('#c-prev').onclick = function () { CM = new Date(CM.getFullYear(), CM.getMonth() - 1, 1); renderCal(); };
  $('#c-next').onclick = function () { if (this.disabled) return; CM = new Date(CM.getFullYear(), CM.getMonth() + 1, 1); renderCal(); };
  $('#c-prev').innerHTML = icon('back'); $('#c-next').innerHTML = icon('forward');
  $('#st-cal').onclick = function () { openCal(null); };
  $('#st-quotes').onclick = openQuotes;
  $$('.bk-go .ic').forEach(function (el, i) { el.innerHTML = icon(i ? 'chat' : 'calendar'); }); $$('.bk-go .chev').forEach(function (el) { el.innerHTML = icon('forward'); });
  function high(b, label, extra) { return '<button type="button" class="bk-high" data-open="' + b.id + '" style="width:calc(100% - var(--side) * 2);text-align:left;color:var(--ink)">' + cv(b) + '<span style="min-width:0"><small>' + label + '</small><b>' + esc(b.title) + '</b><span>' + extra + '</span></span></button>'; }
  function fig(b, s) { return '<div class="bk-fig"><b>' + esc(b) + '</b><span>' + esc(s) + '</span></div>'; }

  /* ---------- settings ---------- */
  function renderSet() { $('#s-goal').textContent = S.goal; $('#s-import').hidden = !(host && host.importRows); $('#s-daily-v').textContent = S.daily ? unit(S.daily.v) : 'Off'; $('#s-daily-sec').hidden = !UI.on('streak'); }
  $('#s-daily').onclick = openDaily;
  $('#s-gdn').onclick = function () { S.goal = Math.max(1, S.goal - 1); save(); renderSet(); renderLib(); };
  $('#s-gup').onclick = function () { S.goal = Math.min(365, S.goal + 1); save(); renderSet(); renderLib(); };
  $('#s-import').onclick = async function () {
    if (!host || !host.importRows) return; var rows = null;
    try { rows = await host.importRows({ what: 'your books', fields: [{ id: 'title', label: 'Title', type: 'text', need: true }, { id: 'author', label: 'Author', type: 'text' }, { id: 'shelf', label: 'Shelf', type: 'text' }, { id: 'rating', label: 'Rating', type: 'number' }, { id: 'pages', label: 'Pages', type: 'number' }, { id: 'dateread', label: 'Date read', type: 'date' }] }); } catch (e) { rows = null; }
    if (!rows || !rows.length) return; var n = bringIn(rows); save(); renderLib(); UI.toast(n ? 'Brought in ' + plural(n, 'book') : 'Those books are already here');
  };
  $('#s-copy').onclick = function () {
    var lines = ['Title,Author,Shelf,Rating,Pages,Date read,Kind'];
    S.books.forEach(function (b) { var k = KINDS.filter(function (x) { return x[0] === b.kind; })[0]; lines.push(['"' + b.title.replace(/"/g, '""') + '"', '"' + (b.author || '').replace(/"/g, '""') + '"', b.status, b.rating || '', b.pages || '', b.done || '', k ? k[1] : ''].join(',')); });
    UI.copy(lines.join('\\n'), 'Copied ' + plural(S.books.length, 'book'));
  };
  $('#s-wipe').onclick = function () { var old = { books: S.books, days: S.days, lists: S.lists, won: S.won, daily: S.daily }; S.books = []; S.days = {}; S.lists = []; S.won = {}; S.daily = null; S.shelf = 'want'; save(); renderLib(); renderSet(); UI.toast('Everything deleted', { ms: 6000, undo: function () { S.books = old.books; S.days = old.days; S.lists = old.lists; S.won = old.won; S.daily = old.daily; save(); renderLib(); renderSet(); } }); };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) return; if (to === 'st') renderSt(); else renderLib(); UI.show(to); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderLib(); if (UI.top() === 'st') renderSt(); if (UI.top() === 'qs') renderQuotes(); }; });
  renderLib(); UI.show('lib');
  window.addEventListener('resize', function () { if (UI.top() === 'lib') renderShelf(); });
})();
<\/script>
</body>
</html>
`;export{e as default};