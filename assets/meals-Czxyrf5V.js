var e=`<!doctype html>
<!-- NAME: Meal Plan
IDEA: Your recipes, your week of meals and the shopping list, all in one place.
SHORT: Plan the week, shop the list
PALETTE: #fafaf7, #2b8a3e, #ffffff, #1d2420, #f08c00
MODEL: ReciMe, Paprika, Mob, Samsung Food, MealPrepPro, Mealime -->
<html lang="en" data-seed="#2b8a3e" data-mood="light" data-corners="soft" data-density="regular" data-setlook="soft" data-kit="1"
  data-pin="bg:#fafaf7;surface:#ffffff;surface2:#ffffff;ink:#1d2420;ink2:#5f6a63;ink3:#9aa39d;line:#e8ebe7;fill:#f1f3ef;fill2:#e3e7e1;accent:#2b8a3e;accent-soft:#e6f4e9;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fafaf7">
<title>Meal Plan</title>
<script type="application/json" id="ui-features">
[
{
"id": "groceries",
"label": "Shopping list",
"say": "Your week's ingredients added up, by aisle",
"icon": "list",
"hide": "[data-tab=gr], #pl-shop, #rp-shop"
},
{
"id": "discover",
"label": "Recipe ideas",
"say": "Thirty everyday recipes to pick from",
"icon": "search",
"hide": "[data-tab=dc]"
},
{
"id": "cook",
"label": "Cooking mode",
"say": "One step at a time, with timers",
"icon": "timer",
"hide": "#rp-cook"
},
{
"id": "have",
"label": "What have you got?",
"say": "Recipes that use what's in your kitchen",
"icon": "food",
"hide": "#rc-have, #rc-clearhave"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --b: #f08c00; --l: #1c7ed6; --d: #2b8a3e; --s: #ae3ec9; --lift: 0 1px 2px rgba(29, 36, 32, .05), 0 8px 20px rgba(29, 36, 32, .06); }
:root[data-dark] { --b: #ffa94d; --l: #4dabf7; --d: #51cf66; --s: #da77f2; --lift: none; }
.ml-in { max-width: 720px; margin: 0 auto; }
.num { font-variant-numeric: tabular-nums; }
.ml-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.ml-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; }
.ml-top small { display: block; margin-top: 2px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.ml-acts { display: flex; gap: 8px; flex: none; }
.ml-acts .ui-roundbtn { width: 38px; height: 38px; box-shadow: var(--lift); }
.ml-h { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 26px var(--side) 10px; }
.ml-h h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.02em; }
.ml-seth { margin: 0; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.ml-h button, .ml-link { font: 600 15px/20px var(--ui-font); color: var(--accent); }

/* the week */
.ml-weeknav { display: flex; align-items: center; justify-content: space-between; padding: 14px var(--side) 0; }
.ml-weeknav b { font: 600 15px/20px var(--ui-font); }
.ml-weeknav button { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; color: var(--ink2); background: var(--fill); }
.ml-weeknav button svg { width: 18px; height: 18px; }
.ml-strip { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; padding: 10px calc(var(--side) - 4px) 0; touch-action: pan-y; }
.ml-sd { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 0 7px; border-radius: 14px; color: var(--ink2); }
.ml-sd i { font: 600 11px/13px var(--ui-font); font-style: normal; text-transform: uppercase; letter-spacing: .04em; }
.ml-sd b { font: 700 17px/22px var(--ui-font); color: var(--ink); width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-variant-numeric: tabular-nums; }
.ml-sd.today b { color: var(--accent); }
.ml-sd.sel b { background: var(--accent); color: var(--accent-ink); }
.ml-sd .dots { display: flex; gap: 3px; height: 5px; }
.ml-sd .dots span { width: 5px; height: 5px; border-radius: 50%; }
.ml-bar { display: flex; gap: 10px; padding: 16px var(--side) 0; }
.ml-bar .ui-btn { flex: 1; min-width: 0; height: 46px; padding: 0 10px; font-size: 15px; white-space: nowrap; }
.ml-day { padding: 0 var(--side); }
.ml-dayh { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 28px 0 8px; }
.ml-dayh h3 { margin: 0; font: 700 19px/24px var(--ui-display); letter-spacing: -0.015em; }
.ml-dayh h3 em { font-style: normal; color: var(--accent); }
.ml-dayh span { font: 500 13px/18px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.ml-meal { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; padding: 8px; margin-bottom: 8px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); text-align: left; transition: transform var(--t-tick) var(--ease-out); }
.ml-meal:active { transform: scale(.985); }
.ml-meal .ph { width: 64px; height: 64px; border-radius: calc(var(--r-card) - 6px); overflow: hidden; }
.ml-meal .slot { display: block; font: 600 12px/14px var(--ui-font); }
.ml-meal .t { display: block; margin-top: 2px; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-meal .m { display: block; margin-top: 2px; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.ml-meal.done .t { color: var(--ink2); }
.ml-meal .tick { width: 30px; height: 30px; margin-right: 4px; border-radius: 50%; border: 2px solid var(--fill2); display: grid; place-items: center; color: transparent; }
.ml-meal.done .tick { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.ml-meal .tick svg { width: 16px; height: 16px; }
.ml-note { display: grid; place-items: center; width: 64px; height: 64px; border-radius: calc(var(--r-card) - 6px); background: var(--fill); color: var(--ink2); }
.ml-ghost { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 48px; padding: 0 14px; margin-bottom: 8px; border-radius: var(--r-card); border: 1.5px dashed var(--fill2); color: var(--ink2); font: 500 15px/20px var(--ui-font); text-align: left; }
.ml-ghost svg { width: 18px; height: 18px; color: var(--accent); }

/* pictures of food: a real photo when there is one, else a plate drawn in the recipe's colours */
.ml-ph { position: relative; width: 100%; height: 100%; background: var(--g1, #e6f4e9); overflow: hidden; }
.ml-ph img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ml-ph svg.plate { position: absolute; inset: 0; width: 100%; height: 100%; }

/* recipe cards */
.ml-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; padding: 0 var(--side); }
@media (min-width: 600px) { .ml-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
.ml-card { display: flex; flex-direction: column; width: 100%; text-align: left; transition: transform var(--t-tick) var(--ease-out); }
/* the cards of a row are one height, with their times on one line, whether a name takes one line or two; the picture has
   the lift, not the words under it (22 December 2026) */
html[data-depth] .ml-card { box-shadow: none; }
.ml-card:active { transform: scale(.97); }
.ml-card .ph { position: relative; aspect-ratio: 1 / 1; border-radius: var(--r-card); overflow: hidden; box-shadow: var(--lift); }
.ml-card .fav { position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; background: rgba(255, 255, 255, .92); color: var(--b); }
.ml-card .fav svg { width: 16px; height: 16px; }
.ml-card b { display: block; margin-top: 8px; font: 600 15px/20px var(--ui-font); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.ml-card small { display: block; margin-top: auto; padding-top: 2px; font: 400 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.ml-rail { display: grid; grid-auto-flow: column; grid-auto-columns: 152px; gap: 12px; overflow-x: auto; padding: 14px var(--side) 30px; margin: -14px 0 -26px; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); scrollbar-width: none; }
.ml-rail::-webkit-scrollbar { display: none; }
.ml-rail .ml-card { scroll-snap-align: start; }
.ml-books { display: flex; gap: 8px; overflow-x: auto; padding: 12px var(--side) 0; scrollbar-width: none; }
.ml-books::-webkit-scrollbar { display: none; }
.ml-books .ui-chip { flex: none; }
.ml-sr { display: flex; gap: 8px; align-items: center; padding: 12px var(--side) 0; }
.ml-sr .ui-search { flex: 1; min-width: 0; margin: 0; }
.ml-sr .ui-search input { min-width: 0; width: 100%; }
.ml-sr .ui-roundbtn { width: 44px; height: 44px; flex: none; background: var(--fill); }

/* discover */
.ml-hero { position: relative; display: block; width: calc(100% - 2 * var(--side)); margin: 16px var(--side) 0; aspect-ratio: 16 / 10; border-radius: var(--r-card); overflow: hidden; text-align: left; box-shadow: var(--lift); }
.ml-hero .shade { position: absolute; inset: 0; background: linear-gradient(to top, rgba(10, 20, 14, .8), rgba(10, 20, 14, .62) 49%, rgba(10, 20, 14, .2) 66%, rgba(10, 20, 14, 0) 84%); } /* white words read on a white plate too: 2.2 to 1 before (22 December 2026) */
.ml-hero .cap { position: absolute; left: 16px; right: 16px; bottom: 14px; color: #fff; }
.ml-hero .cap i { font: 600 13px/16px var(--ui-font); font-style: normal; opacity: .9; }
.ml-hero .cap b { display: block; margin-top: 2px; font: 800 24px/29px var(--ui-display); letter-spacing: -0.02em; }
.ml-hero .cap small { display: block; margin-top: 2px; font: 500 14px/18px var(--ui-font); opacity: .9; }
.ml-hero.is-art .shade { display: none; }
.ml-hero.is-art .ml-ph.is-pic img { inset: 9% 4% 9% 46%; width: auto; height: auto; max-width: none; object-fit: contain; }
.ml-hero.is-art .ml-ph svg.plate { left: 40%; width: 60%; }
.ml-hero.is-art .cap { right: 56%; top: 16px; bottom: 16px; display: flex; flex-direction: column; justify-content: flex-end; color: var(--ink); }
.ml-hero.is-art .cap i, .ml-hero.is-art .cap small { color: var(--ink2); opacity: 1; }
.ml-filters { display: flex; gap: 8px; overflow-x: auto; padding: 14px var(--side) 0; scrollbar-width: none; }
.ml-filters::-webkit-scrollbar { display: none; }
.ml-filters .ui-chip { flex: none; }

/* a recipe */
.ml-rhero { position: relative; height: min(42vh, 330px); }
.ml-rhero .btns { position: absolute; top: calc(var(--safe-top) + 10px); left: var(--side); right: var(--side); display: flex; justify-content: space-between; }
.ml-rhero .btns > span { display: flex; gap: 8px; }
.ml-rhero .ui-roundbtn { width: 38px; height: 38px; background: rgba(255, 255, 255, .94); color: #1d2420; box-shadow: 0 2px 8px rgba(0, 0, 0, .12); }
.ml-rhero .credit { position: absolute; right: var(--side); bottom: 30px; max-width: 70%; padding: 2px 8px; border-radius: 999px; background: rgba(0, 0, 0, .42); color: #fff; font: 400 11px/15px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ml-rbody { position: relative; margin-top: -22px; border-radius: 24px 24px 0 0; background: var(--bg); padding: 22px var(--side) 0; }
.ml-rbody h1 { margin: 0; font: 800 28px/33px var(--ui-display); letter-spacing: -0.025em; }
.ml-meta { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 10px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.ml-meta span { display: inline-flex; align-items: center; gap: 5px; }
.ml-meta svg { width: 16px; height: 16px; }
.ml-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.ml-macros { display: grid; grid-template-columns: repeat(4, 1fr); margin-top: 18px; padding: 14px 0; border-top: .5px solid var(--line); border-bottom: .5px solid var(--line); }
.ml-macros div { text-align: center; }
.ml-macros b { display: block; font: 700 20px/24px var(--ui-display); font-variant-numeric: tabular-nums; }
.ml-macros small { display: block; margin-top: 2px; font: 500 12px/15px var(--ui-font); color: var(--ink2); }
.ml-ract { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
.ml-ract .ui-btn { min-width: 0; height: 48px; padding: 0 8px; font-size: 15px; white-space: nowrap; }
.ml-sec { display: flex; align-items: center; justify-content: space-between; margin-top: 30px; }
.ml-sec h2 { margin: 0; font: 700 21px/26px var(--ui-display); letter-spacing: -0.02em; }
.ml-ing { margin-top: 8px; }
.ml-ing button { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; min-height: 48px; padding: 8px 0; border-bottom: .5px solid var(--line); text-align: left; }
.ml-ing .c { width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--fill2); display: grid; place-items: center; color: transparent; }
.ml-ing .c svg { width: 14px; height: 14px; }
.ml-ing .on .c { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.ml-ing .on .n { color: var(--ink3); text-decoration: line-through; }
.ml-ing .n { font: 400 16px/21px var(--ui-font); }
.ml-ing .q { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; text-align: right; }
.ml-steps { list-style: none; margin: 10px 0 0; padding: 0; counter-reset: s; }
.ml-steps li { position: relative; padding: 0 0 18px 44px; font: 400 16px/24px var(--ui-font); counter-increment: s; }
.ml-steps li::before { content: counter(s); position: absolute; left: 0; top: -2px; width: 30px; height: 30px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); display: grid; place-items: center; font: 700 15px/1 var(--ui-font); }
.ml-cookbtn { margin: 8px 0 0; height: 54px; }
.ml-note2 { margin-top: 10px; padding: 12px 14px; border-radius: var(--r-field); background: var(--fill); font: 400 15px/21px var(--ui-font); color: var(--ink2); white-space: pre-wrap; }

/* cooking */
.ml-ck { display: flex; flex-direction: column; min-height: 100%; padding: calc(var(--safe-top) + 10px) var(--side) calc(20px + var(--safe-bottom)); }
.ml-ck-top { display: flex; align-items: center; justify-content: space-between; }
.ml-ck-top b { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.ml-ck-prog { height: 4px; margin-top: 12px; border-radius: 2px; background: var(--fill); overflow: hidden; }
.ml-ck-prog i { display: block; height: 100%; background: var(--accent); border-radius: 2px; transition: width .32s var(--ease-out); }
.ml-ck-step { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 28px 0; }
.ml-ck-step i { font: 600 15px/18px var(--ui-font); font-style: normal; color: var(--accent); }
.ml-ck-step p { margin: 12px 0 0; font: 600 26px/35px var(--ui-display); letter-spacing: -0.015em; }
.ml-ck-step .used { margin-top: 18px; font: 400 15px/22px var(--ui-font); color: var(--ink2); }
.ml-timer { display: inline-flex; align-items: center; gap: 8px; margin-top: 20px; height: 44px; padding: 0 18px; border-radius: 999px; background: var(--accent-soft); color: var(--accent); font: 600 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; align-self: flex-start; }
.ml-timer svg { width: 18px; height: 18px; }
.ml-timer.run { background: var(--accent); color: var(--accent-ink); }
.ml-ck-nav { display: grid; grid-template-columns: 1fr 1.6fr; gap: 10px; }
.ml-ck-nav .ui-btn { height: 54px; }

/* groceries */
.ml-add { display: flex; gap: 8px; align-items: center; margin: 14px var(--side) 0; padding: 0 6px 0 14px; height: 52px; border-radius: var(--r-field); background: var(--surface); box-shadow: var(--lift); }
.ml-add svg { width: 20px; height: 20px; color: var(--accent); flex: none; }
.ml-add input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; font: 400 17px/22px var(--ui-font); color: var(--ink); outline: none; }
.ml-add button { height: 38px; padding: 0 14px; border-radius: 999px; background: var(--accent); color: var(--accent-ink); font: 600 15px/1 var(--ui-font); }
.ml-add button[disabled] { background: var(--fill); color: var(--ink2); }
.ml-fromplan { display: flex; align-items: center; gap: 12px; width: calc(100% - 2 * var(--side)); margin: 12px var(--side) 0; padding: 12px 14px; border-radius: var(--r-card); background: var(--accent-soft); color: var(--ink); text-align: left; }
.ml-fromplan .ic { width: 38px; height: 38px; border-radius: 50%; background: var(--accent); color: var(--accent-ink); display: grid; place-items: center; flex: none; }
.ml-fromplan .ic svg { width: 20px; height: 20px; }
.ml-fromplan b { display: block; font: 600 16px/21px var(--ui-font); }
.ml-fromplan small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.ml-aisle { display: flex; align-items: center; gap: 10px; padding: 24px var(--side) 6px; }
.ml-aisle .ic { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; color: #fff; flex: none; }
.ml-aisle .ic svg { width: 16px; height: 16px; }
.ml-aisle h3 { flex: 1; margin: 0; font: 700 16px/21px var(--ui-font); }
.ml-aisle span { font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.ml-gl { margin: 0 var(--side); border-radius: var(--r-list); background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.ml-gi { position: relative; display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; min-height: 54px; padding: 8px 14px; text-align: left; background: var(--surface); }
.ml-gl .ui-swipe + .ui-swipe .ml-gi::before { content: ""; position: absolute; top: 0; left: 52px; right: 0; height: .5px; background: var(--line); }
.ml-gi .c { width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--fill2); display: grid; place-items: center; color: transparent; }
.ml-gi .c svg { width: 14px; height: 14px; }
.ml-gi.on .c { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.ml-gi.on .n { color: var(--ink3); text-decoration: line-through; }
.ml-gi .n { display: block; font: 400 16px/21px var(--ui-font); }
.ml-gi .f { display: block; font: 400 12px/16px var(--ui-font); color: var(--ink3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ml-gi .q { font: 600 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }

/* empty screens */
.ml-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 30px var(--side) 0; }
.ml-empty svg.art { width: 190px; height: 150px; }
.ml-empty h2 { margin: 14px 0 0; font: 800 24px/29px var(--ui-display); letter-spacing: -0.02em; }
.ml-empty p { margin: 8px 0 0; max-width: 300px; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
.ml-empty .ui-btn { margin-top: 20px; height: 50px; min-width: 220px; }
.ml-empty .ml-link { margin-top: 14px; }

/* sheets */
.ml-f { padding: 0 var(--side); }
.ml-f label.lab { display: block; margin: 18px 0 8px; font: 600 15px/18px var(--ui-font); color: var(--ink2); }
.ml-f textarea.ui-input { min-height: 120px; font: 400 16px/22px var(--ui-font); resize: vertical; }
.ml-f .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.ml-f .hint { margin-top: 6px; font: 400 13px/18px var(--ui-font); color: var(--ink3); }
.ml-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
.ml-days button { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 8px 0; border-radius: 12px; background: var(--fill); color: var(--ink2); font: 600 11px/14px var(--ui-font); text-transform: uppercase; }
.ml-days button b { font: 700 17px/22px var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; }
.ml-days button.on { background: var(--accent); color: var(--accent-ink); }
.ml-days button.on b { color: var(--accent-ink); }
.ml-photo { position: relative; display: grid; place-items: center; width: 100%; height: 170px; border-radius: var(--r-card); background: var(--fill); color: var(--ink2); overflow: hidden; font: 600 15px/20px var(--ui-font); }
.ml-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.ml-photo span { display: flex; flex-direction: column; align-items: center; gap: 6px; }
.ml-photo svg { width: 28px; height: 28px; }
.ml-pick { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; padding: 8px var(--side); text-align: left; }
.ml-pick .ph { width: 52px; height: 52px; border-radius: 12px; overflow: hidden; }
.ml-pick b { display: block; font: 600 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ml-pick small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.ml-pick .add { width: 32px; height: 32px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); display: grid; place-items: center; }
.ml-pick .add svg { width: 18px; height: 18px; }
.ml-busy { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 40px var(--side); text-align: center; color: var(--ink2); font: 500 16px/22px var(--ui-font); }
.ml-busy i { width: 36px; height: 36px; border-radius: 50%; border: 3px solid var(--fill2); border-top-color: var(--accent); animation: ml-spin .9s linear infinite; }
@keyframes ml-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .ml-busy i { animation-duration: 3s; } }

/* nutrition as a ring */
.ml-nut { display: grid; grid-template-columns: 104px minmax(0, 1fr); gap: 18px; align-items: center; margin-top: 18px; padding: 14px 0; border-top: .5px solid var(--line); border-bottom: .5px solid var(--line); }
.ml-nut svg { width: 104px; height: 104px; }
.ml-nut .lg { display: grid; gap: 8px; }
.ml-nut .lg div { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; gap: 8px; align-items: center; font: 500 15px/19px var(--ui-font); }
.ml-nut .lg i { width: 10px; height: 10px; border-radius: 50%; background: var(--c); }
.ml-nut .lg b { font-weight: 700; font-variant-numeric: tabular-nums; }

/* metric or cups */
.ml-units { margin-top: 12px; }
.ml-units .ui-seg { width: 220px; }

/* you made it */
.ml-made { display: flex; align-items: center; gap: 8px; margin-top: 10px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.ml-made .st { color: #e0a526; letter-spacing: 1px; }
.ml-cooks { margin-top: 10px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.ml-cook { padding: 12px 14px; }
.ml-cook + .ml-cook { border-top: .5px solid var(--line); }
.ml-cook b { display: flex; justify-content: space-between; gap: 10px; font: 600 15px/20px var(--ui-font); }
.ml-cook b span { color: #e0a526; font-weight: 500; letter-spacing: 1px; }
.ml-cook p { margin: 4px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); white-space: pre-wrap; }
.ml-rate { display: flex; gap: 6px; justify-content: center; margin: 4px 0 14px; }
.ml-rate button { width: 46px; height: 46px; display: grid; place-items: center; color: color-mix(in srgb, var(--ink) 34%, var(--surface)); }
.ml-rate button.on { color: #e0a526; }
.ml-rate svg { width: 36px; height: 36px; }
.ml-card small .st { color: color-mix(in oklab, #e0a526 58%, var(--ink)); }

/* the recipes on the list */
.ml-fromr { display: flex; gap: 8px; overflow-x: auto; padding: 12px var(--side) 26px; margin-bottom: -24px; scrollbar-width: none; }
.ml-fromr::-webkit-scrollbar { display: none; }
.ml-fromr span { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 6px 0 12px; border-radius: 17px; background: var(--surface); box-shadow: var(--lift); font: 600 13px/1 var(--ui-font); color: var(--ink); max-width: 230px; }
.ml-fromr span em { font-style: normal; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ml-fromr button { width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); flex: none; }
.ml-fromr button svg.ui-i { width: 13px; height: 13px; }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root { --deep: color-mix(in oklab, var(--accent) 72%, #04210f); --deep2: color-mix(in oklab, var(--accent) 88%, #04210f); }
.ml-band { padding-bottom: 20px; background-color: var(--deep); background-image: linear-gradient(165deg, var(--deep), var(--deep2)); box-shadow: 0 -300px 0 var(--deep); border-radius: 0 0 28px 28px; }
.ml-band .ml-top h1, .ml-band .ml-weeknav b { color: #fff; }
.ml-band .ml-top small { color: rgba(255, 255, 255, .86); }
.ml-band .ui-roundbtn, .ml-band .ml-weeknav button { background: rgba(255, 255, 255, .2); color: #fff; box-shadow: none; }
.ml-band .ml-sd i, .ml-band .ml-sd b { color: #fff; }
.ml-band .ml-sd.today b, .ml-band .ml-sd.sel b { background: #fff; color: var(--deep); }
.ml-band .ml-sd .dots span { box-shadow: 0 0 0 1px rgba(255, 255, 255, .85); }
#pl-body .ml-bar { padding-top: 18px; }
#pl-body .ml-row { display: flex; gap: 12px; margin: -4px calc(-1 * var(--side)) 0; padding: 4px var(--side) 18px; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding: 0 var(--side); }
#pl-body .ml-row .ml-meal, #pl-body .ml-row .ml-ghost { flex: 0 0 172px; width: 172px; margin: 0; scroll-snap-align: start; }
#pl-body .ml-row .ml-meal { position: relative; display: flex; flex-direction: column; align-items: stretch; gap: 0; padding: 0 0 14px; border-radius: 22px; overflow: hidden; text-align: left; box-shadow: 0 1px 2px rgba(12, 40, 22, .06), 0 10px 18px -10px rgba(12, 40, 22, .3); }
#pl-body .ml-dayh { padding-top: 14px; }
#pl-body .ml-bar + .ml-day .ml-dayh { padding-top: 26px; }
#pl-body .ml-row .ml-meal > :first-child { width: 100%; height: 132px; border-radius: 0; margin: 0 0 12px; }
#pl-body .ml-row .ml-meal > :nth-child(2) { padding: 0 14px; }
#pl-body .ml-row .ml-meal .t { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; white-space: normal; overflow: hidden; min-height: 42px; font: 700 16px/21px var(--ui-font); }
#pl-body .ml-row .ml-meal .m { white-space: normal; }
#pl-body .ml-row .ml-meal .tick { position: absolute; top: 10px; right: 10px; box-shadow: 0 2px 8px rgba(12, 40, 22, .22); }
#pl-body .ml-row .ml-meal.done { opacity: 1; }
html[data-depth] #pl-body .ml-row .ml-ph.is-pic { padding: 12px 0; background: radial-gradient(circle at 50% 40%, color-mix(in oklab, var(--g1, #e6f4e9) 60%, #fff), color-mix(in oklab, var(--g1, #cfe9d5) 82%, var(--g2, #8fc79d))); }
html[data-depth] #pl-body .ml-row .ml-ph.is-pic .ui-pic { width: 108px; height: 108px; margin: 0 auto; filter: drop-shadow(0 12px 12px rgba(12, 40, 22, .26)); }
#pl-body .ml-row .ml-ghost { min-height: 150px; flex-direction: column; justify-content: center; border-radius: 22px; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Meal plan -->
  <section class="ui-screen has-tabbar" id="pl">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Meal plan</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ml-in"><div id="pl-body"></div></div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="rc"><span data-ti="book"></span>Recipes</button>
      <button class="ui-tab on" type="button" data-tab="pl"><span data-ti="calendar"></span>Meal plan</button>
      <button class="ui-tab" type="button" data-tab="gr"><span data-ti="cart"></span>Groceries</button>
      <button class="ui-tab" type="button" data-tab="dc"><span data-ti="search"></span>Discover</button>
    </nav>
  </section>

  <!-- My recipes -->
  <section class="ui-screen has-tabbar" id="rc" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Recipes</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ml-in"><div id="rc-body"></div></div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab on" type="button" data-tab="rc"><span data-ti="book"></span>Recipes</button>
      <button class="ui-tab" type="button" data-tab="pl"><span data-ti="calendar"></span>Meal plan</button>
      <button class="ui-tab" type="button" data-tab="gr"><span data-ti="cart"></span>Groceries</button>
      <button class="ui-tab" type="button" data-tab="dc"><span data-ti="search"></span>Discover</button>
    </nav>
  </section>

  <!-- Groceries -->
  <section class="ui-screen has-tabbar" id="gr" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Groceries</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ml-in"><div id="gr-body"></div></div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="rc"><span data-ti="book"></span>Recipes</button>
      <button class="ui-tab" type="button" data-tab="pl"><span data-ti="calendar"></span>Meal plan</button>
      <button class="ui-tab on" type="button" data-tab="gr"><span data-ti="cart"></span>Groceries</button>
      <button class="ui-tab" type="button" data-tab="dc"><span data-ti="search"></span>Discover</button>
    </nav>
  </section>

  <!-- Discover -->
  <section class="ui-screen has-tabbar" id="dc" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Discover</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ml-in"><div id="dc-body"></div></div></div>
    <nav class="ui-tabbar">
      <button class="ui-tab" type="button" data-tab="rc"><span data-ti="book"></span>Recipes</button>
      <button class="ui-tab" type="button" data-tab="pl"><span data-ti="calendar"></span>Meal plan</button>
      <button class="ui-tab" type="button" data-tab="gr"><span data-ti="cart"></span>Groceries</button>
      <button class="ui-tab on" type="button" data-tab="dc"><span data-ti="search"></span>Discover</button>
    </nav>
  </section>

  <!-- One recipe -->
  <section class="ui-screen" id="rp" hidden>
    <div class="ui-scroll"><div class="ml-in" id="rp-body"></div></div>
  </section>

  <!-- Cooking, one step at a time -->
  <section class="ui-screen" id="ck" hidden>
    <div class="ui-scroll"><div class="ml-in ml-ck" id="ck-body"></div></div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Your recipes and plan, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="ml-in"><div id="set-body"></div><div style="height:40px"></div></div></div>
  </section>

</div>

<div class="ui-sheet" id="sh-menu" hidden role="dialog" aria-labelledby="mn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mn-t"></h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-list" id="mn-list"></div></div>
</div>

<div class="ui-sheet" id="sh-made" hidden role="dialog" aria-labelledby="md-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-made">Cancel</button><h2 id="md-t">You made it</h2><button class="ui-navbtn" type="button" id="md-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="ml-f" id="md-body"></div><div style="height:16px"></div></div>
</div>
<div class="ui-sheet" id="sh-plan" hidden role="dialog" aria-labelledby="pn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-plan">Cancel</button><h2 id="pn-t">Add to plan</h2><button class="ui-navbtn" type="button" id="pn-go" style="font-weight:600">Add</button></div>
  <div class="ui-sheet-body"><div class="ml-f" id="pn-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-pick" hidden role="dialog" aria-labelledby="pk-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-pick">Cancel</button><h2 id="pk-t">Add a meal</h2><span></span></div>
  <div class="ui-sheet-body" id="pk-body"></div>
</div>

<div class="ui-sheet full" id="sh-ed" hidden role="dialog" aria-labelledby="ed-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-ed">Cancel</button><h2 id="ed-t">New recipe</h2><button class="ui-navbtn" type="button" id="ed-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="ml-f" id="ed-body"></div><div style="height:30px"></div></div>
</div>

<div class="ui-sheet full" id="sh-paste" hidden role="dialog" aria-labelledby="ps-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-paste">Cancel</button><h2 id="ps-t">Paste a recipe</h2><button class="ui-navbtn" type="button" id="ps-go" style="font-weight:600">Next</button></div>
  <div class="ui-sheet-body" id="ps-body"></div>
</div>

<div class="ui-sheet" id="sh-have" hidden role="dialog" aria-labelledby="hv-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-have">Cancel</button><h2 id="hv-t">What have you got?</h2><button class="ui-navbtn" type="button" id="hv-go" style="font-weight:600">Find</button></div>
  <div class="ui-sheet-body"><div class="ml-f" id="hv-body"></div></div>
</div>

<div class="ui-sheet" id="sh-book" hidden role="dialog" aria-labelledby="bk-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-book">Cancel</button><h2 id="bk-t">New cookbook</h2><button class="ui-navbtn" type="button" id="bk-go" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="ml-f" id="bk-body"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2 id="tx-t">Your list</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 14px/20px var(--ui-font)"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'meals:v1', IKEY = 'meals:img', DAY = 864e5;
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (d, n) { var x = parse(d); x.setDate(x.getDate() + n); return ymd(x); };
  var isoDay = function (d) { return (parse(d).getDay() + 6) % 7 + 1; };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var shake = function (el) { if (!el) return; el.classList.remove('ui-shake'); void el.offsetWidth; el.classList.add('ui-shake'); };

  /* ---------- the app's own recipe library: real, tested-style UK recipes (amounts per the servings given) ----------
     key|title|tags|minutes|serves|kcal,protein,carbs,fat per serving|ingredients;…|step~step~…|words for a photo
     tags: b l d s = breakfast lunch dinner snack; veg vegan pesc; quick protein budget family; !x = contains x */
  var LIB_RAW = [
    'porridge|Berry porridge|b,veg,quick,budget,!dairy,!gluten|10|1|380,13,60,9|50 g porridge oats;250 ml milk;80 g frozen mixed berries;1 tsp honey;1 tsp chia seeds|Put the oats and milk in a small pan with a pinch of salt.~Bring to a simmer and stir for 4 to 5 minutes until thick and creamy.~Warm the berries in the microwave for 1 minute while the porridge cooks.~Spoon the porridge into a bowl, top with the berries, chia seeds and a drizzle of honey.|porridge berries',
    'oats|Overnight oats|b,veg,quick,!dairy,!gluten|5|1|410,18,55,12|50 g porridge oats;150 g Greek yogurt;100 ml milk;1 banana;1/2 tsp cinnamon;1 tsp maple syrup|Mash half the banana in a jar or bowl.~Stir in the oats, yogurt, milk, cinnamon and maple syrup.~Cover and chill overnight, or for at least 4 hours.~In the morning, slice the rest of the banana over the top.|overnight oats',
    'eggs|Scrambled eggs on toast|b,veg,quick,protein,!egg,!dairy,!gluten|10|1|420,24,30,22|3 eggs;2 slices wholemeal bread;10 g butter;1 tbsp milk;1 tbsp chives|Beat the eggs with the milk and a pinch of salt and pepper.~Toast the bread.~Melt the butter in a non-stick pan over a low heat, add the eggs and stir gently for 2 to 3 minutes until just set.~Pile onto the toast and scatter over the chopped chives.|scrambled eggs on toast',
    'shakshuka|Shakshuka|b,l,veg,!egg,!dairy|25|2|330,18,20,20|1 tbsp olive oil;1 onion;1 red pepper;2 garlic cloves;1 tsp ground cumin;1 tsp smoked paprika;400 g chopped tomatoes;4 eggs;30 g feta;1 tbsp parsley|Heat the oil in a frying pan and soften the sliced onion and pepper for 8 minutes.~Add the crushed garlic, cumin and paprika and cook for 1 minute.~Tip in the tomatoes and simmer for 8 minutes until thick. Season.~Make four dips in the sauce, crack an egg into each, cover and cook for 6 minutes until the whites are set.~Crumble over the feta and parsley and serve from the pan.|shakshuka',
    'avotoast|Avocado toast with poached eggs|b,veg,quick,!egg,!gluten|10|1|420,18,30,25|2 slices sourdough;1 avocado;2 eggs;1/2 lemon;1/4 tsp chilli flakes|Bring a pan of water to a gentle simmer.~Crack in the eggs and poach for 3 minutes.~Meanwhile toast the bread and mash the avocado with the lemon juice, salt and pepper.~Spread the avocado on the toast, top with the eggs and the chilli flakes.|avocado toast poached egg',
    'pancakes|Banana pancakes|b,veg,quick,family,!egg,!gluten,!dairy|15|2|360,14,54,10|2 bananas;2 eggs;80 g self-raising flour;100 ml milk;1 tsp baking powder;2 tsp maple syrup|Mash one banana and whisk it with the eggs, flour, milk and baking powder.~Heat a non-stick pan over a medium heat.~Add spoonfuls of batter and cook for 2 minutes a side until golden.~Serve stacked with the other banana sliced on top and the maple syrup.|banana pancakes',
    'yogurt|Greek yogurt bowl|s,b,veg,quick,!dairy,!gluten|5|1|260,20,28,7|170 g Greek yogurt;80 g blueberries;20 g granola;1 tsp honey|Spoon the yogurt into a bowl.~Top with the blueberries and granola.~Drizzle with the honey.|greek yogurt granola blueberries',
    'hummus|Hummus and veg sticks|s,vegan,quick,budget|5|2|180,7,15,10|200 g hummus;2 carrots;1 cucumber;1 red pepper|Cut the carrots, cucumber and pepper into sticks.~Spoon the hummus into a bowl and serve with the sticks.|hummus vegetable sticks',
    'apple|Apple with peanut butter|s,vegan,quick,budget,!nuts|2|1|220,6,28,10|1 apple;1 tbsp peanut butter|Core and slice the apple.~Serve with the peanut butter for dipping.|apple slices peanut butter',
    'caesar|Chicken Caesar wrap|l,quick,protein,!gluten,!dairy,!egg,!fish|15|2|480,36,38,20|250 g cooked chicken breast;2 tortilla wraps;1 little gem lettuce;20 g parmesan;2 tbsp Caesar dressing|Slice the chicken and shred the lettuce.~Toss the lettuce with the dressing and most of the parmesan.~Lay out the wraps, add the lettuce and chicken and grate over the rest of the parmesan.~Roll up tightly, folding in the ends, and cut in half.|chicken caesar wrap',
    'lentil|Tomato and red lentil soup|l,vegan,budget|30|4|260,14,40,4|1 tbsp olive oil;1 onion;2 carrots;2 garlic cloves;1 tsp ground cumin;200 g red lentils;400 g chopped tomatoes;1 l vegetable stock|Soften the chopped onion and carrots in the oil for 6 minutes.~Add the garlic and cumin and cook for 1 minute.~Add the lentils, tomatoes and stock and simmer for 20 minutes until the lentils are soft.~Blend until smooth and season to taste.|red lentil soup',
    'tuna|Tuna sweetcorn pasta salad|l,pesc,quick,protein,budget,!gluten,!fish,!egg|20|2|520,32,62,14|150 g pasta;145 g tinned tuna;100 g sweetcorn;2 tbsp mayonnaise;1/2 cucumber;2 spring onions|Cook the pasta for 10 minutes, drain and cool under cold water.~Drain the tuna and dice the cucumber and spring onions.~Mix everything with the mayonnaise and season with pepper.|tuna pasta salad',
    'greek|Greek salad with chickpeas|l,veg,quick,!dairy|10|2|420,16,30,26|400 g chickpeas;1 cucumber;250 g cherry tomatoes;1/2 red onion;100 g feta;50 g black olives;2 tbsp olive oil;1 tsp dried oregano|Drain and rinse the chickpeas.~Chop the cucumber, halve the tomatoes and slice the onion thinly.~Toss everything with the olive oil, oregano and some pepper.~Crumble the feta over the top.|greek salad',
    'halloumi|Halloumi and roasted veg couscous|l,d,veg,!dairy,!gluten|30|2|590,26,55,28|225 g halloumi;150 g couscous;1 courgette;1 red pepper;1 red onion;2 tbsp olive oil;1 lemon;1 tbsp mint|Heat the oven to 200C, fan 180C.~Chop the courgette, pepper and onion, toss with half the oil and roast for 20 minutes.~Pour 200 ml boiling water over the couscous, cover and leave for 5 minutes, then fluff with a fork.~Slice the halloumi and fry in the rest of the oil for 2 minutes a side.~Mix the veg into the couscous with the lemon juice and mint, and top with the halloumi.|halloumi couscous',
    'eggrice|Egg fried rice|l,d,veg,quick,budget,!egg,!gluten|15|2|480,16,68,15|400 g cooked rice;3 eggs;150 g frozen peas;1 carrot;2 spring onions;2 tbsp soy sauce;1 tbsp vegetable oil|Heat the oil in a wok and stir-fry the grated carrot and peas for 2 minutes.~Add the rice and fry for 3 minutes until hot through.~Push the rice to one side, scramble the beaten eggs in the space, then mix through.~Add the soy sauce and spring onions and serve.|egg fried rice',
    'jacket|Jacket potato with beans and cheese|l,veg,budget,family,!dairy|70|2|520,22,80,13|2 baking potatoes;400 g baked beans;60 g cheddar;10 g butter|Heat the oven to 200C, fan 180C. Prick the potatoes and bake for 1 hour until crisp outside and soft inside.~Warm the beans in a pan for 5 minutes.~Split the potatoes, add the butter, spoon over the beans and grate over the cheese.|jacket potato beans cheese',
    'bolognese|Spaghetti bolognese|d,family,!gluten,!dairy|45|4|590,35,68,18|1 tbsp olive oil;1 onion;2 carrots;2 celery sticks;2 garlic cloves;500 g beef mince;400 g chopped tomatoes;2 tbsp tomato puree;300 ml beef stock;1 tsp dried oregano;320 g spaghetti;20 g parmesan|Soften the finely chopped onion, carrots and celery in the oil for 8 minutes.~Add the garlic and mince and brown for 5 minutes.~Stir in the tomatoes, puree, stock and oregano, then simmer for 25 minutes.~Cook the spaghetti for 10 minutes and drain.~Serve the sauce over the spaghetti with grated parmesan.|spaghetti bolognese',
    'tikka|Chicken tikka masala|d,family,protein,!dairy|40|4|540,38,52,18|600 g chicken breast;150 g natural yogurt;3 tbsp tikka paste;1 onion;2 garlic cloves;20 g ginger;400 g chopped tomatoes;150 ml light coconut milk;280 g basmati rice;1 tbsp coriander|Mix the diced chicken with the yogurt and 1 tbsp of the paste and leave for 10 minutes.~Soften the chopped onion in a large pan for 6 minutes, then add the garlic, ginger and the rest of the paste for 1 minute.~Add the chicken and cook for 5 minutes, then add the tomatoes and coconut milk and simmer for 15 minutes.~Cook the rice for 12 minutes.~Scatter the curry with coriander and serve with the rice.|chicken tikka masala',
    'chilli|Chilli con carne|d,family,budget,protein|45|4|560,36,62,16|1 tbsp olive oil;1 onion;1 red pepper;2 garlic cloves;500 g beef mince;2 tsp chilli powder;1 tsp ground cumin;400 g chopped tomatoes;400 g kidney beans;250 ml beef stock;280 g long grain rice|Soften the chopped onion and pepper in the oil for 6 minutes.~Add the garlic, mince and spices and brown for 5 minutes.~Add the tomatoes, drained beans and stock and simmer for 25 minutes.~Cook the rice for 12 minutes and serve with the chilli.|chili con carne',
    'salmon|Salmon and new potato traybake|d,pesc,protein,!fish|35|2|560,36,40,26|2 salmon fillets;400 g new potatoes;200 g tenderstem broccoli;1 lemon;2 tbsp olive oil;1 garlic clove|Heat the oven to 200C, fan 180C.~Halve the potatoes, toss with half the oil and roast for 20 minutes.~Add the broccoli and salmon, drizzle with the rest of the oil and garlic, and squeeze over half the lemon.~Roast for 12 minutes until the salmon is just cooked. Serve with lemon wedges.|salmon traybake potatoes',
    'thai|Thai green chicken curry|d,protein,!fish|30|4|520,32,55,18|500 g chicken thighs;2 tbsp green curry paste;400 ml coconut milk;200 g green beans;1 red pepper;1 tbsp fish sauce;1 lime;280 g jasmine rice|Fry the curry paste in a large pan for 1 minute.~Add the sliced chicken and cook for 5 minutes.~Pour in the coconut milk and simmer for 10 minutes.~Add the beans and sliced pepper and cook for 5 minutes more. Season with the fish sauce and lime juice.~Cook the rice for 12 minutes and serve with the curry.|thai green curry',
    'fajitas|Veggie fajitas|d,veg,quick,family,!gluten,!dairy|20|4|450,15,58,16|2 peppers;1 red onion;400 g black beans;2 tsp fajita seasoning;1 tbsp olive oil;8 tortilla wraps;1 avocado;100 g soured cream;1 lime|Slice the peppers and onion and fry in the oil for 8 minutes.~Add the drained beans and seasoning and cook for 3 minutes.~Mash the avocado with the lime juice.~Warm the wraps and fill with the beans, avocado and soured cream.|vegetable fajitas',
    'prawn|Prawn and noodle stir-fry|d,pesc,quick,protein,!shellfish,!gluten,!egg|15|2|470,30,60,10|200 g egg noodles;200 g king prawns;2 pak choi;1 red pepper;2 garlic cloves;20 g ginger;3 tbsp soy sauce;1 tbsp sesame oil;2 spring onions|Cook the noodles for 4 minutes and drain.~Heat the sesame oil in a wok and stir-fry the garlic and ginger for 30 seconds.~Add the pepper and pak choi for 2 minutes, then the prawns for 2 minutes until pink.~Toss in the noodles and soy sauce, scatter with spring onions and serve.|prawn noodle stir fry',
    'risotto|Mushroom risotto|d,veg,!dairy|40|3|490,14,72,15|1 tbsp olive oil;1 onion;2 garlic cloves;250 g chestnut mushrooms;250 g arborio rice;1 l vegetable stock;30 g vegetarian hard cheese;15 g butter;1 tsp thyme|Soften the chopped onion in the oil for 5 minutes, then add the garlic and sliced mushrooms for 5 minutes.~Stir in the rice for 1 minute.~Add the hot stock a ladle at a time, stirring, for about 20 minutes until the rice is creamy and just tender.~Stir in the butter, cheese and thyme and rest for 2 minutes.|mushroom risotto',
    'sausage|Sausage and bean casserole|d,family,budget,!pork,!gluten|45|4|520,26,45,24|8 pork sausages;1 onion;2 garlic cloves;1 tsp smoked paprika;400 g chopped tomatoes;400 g butter beans;200 ml chicken stock;1 tbsp olive oil|Brown the sausages in the oil for 8 minutes and set aside.~Soften the sliced onion for 5 minutes, then add the garlic and paprika.~Add the tomatoes, drained beans, stock and sausages and simmer for 25 minutes.~Season and serve with crusty bread or mash.|sausage bean casserole',
    'chickpea|Chickpea and spinach curry|d,vegan,budget,quick|25|4|400,13,56,13|1 tbsp vegetable oil;1 onion;2 garlic cloves;20 g ginger;2 tbsp curry powder;400 g chopped tomatoes;400 ml light coconut milk;800 g chickpeas;200 g spinach;280 g basmati rice|Soften the chopped onion in the oil for 5 minutes, then add the garlic, ginger and curry powder for 1 minute.~Add the tomatoes, coconut milk and drained chickpeas and simmer for 15 minutes.~Stir in the spinach until it wilts.~Cook the rice for 12 minutes and serve with the curry.|chickpea spinach curry',
    'orzo|Lemon chicken orzo|d,protein,!gluten,!dairy|30|4|510,38,55,13|500 g chicken breast;300 g orzo;1 onion;2 garlic cloves;800 ml chicken stock;1 lemon;100 g spinach;30 g parmesan;1 tbsp olive oil|Brown the diced chicken in the oil for 5 minutes and set aside.~Soften the onion and garlic for 4 minutes, then stir in the orzo.~Add the stock and the chicken and simmer for 12 minutes, stirring now and then.~Stir in the spinach, lemon zest and juice and the parmesan.|lemon chicken orzo',
    'tacos|Fish tacos|d,pesc,quick,!fish,!gluten,!egg|20|2|480,30,48,18|300 g cod fillets;1 tsp smoked paprika;6 small tortillas;150 g red cabbage;2 tbsp mayonnaise;1 lime;1 tbsp coriander;1 tbsp olive oil|Rub the fish with the paprika, salt and the oil.~Fry for 3 minutes a side, then flake into chunks.~Shred the cabbage and mix with the lime juice. Mix the mayonnaise with a little lime.~Warm the tortillas and fill with the cabbage, fish, lime mayo and coriander.|fish tacos',
    'tofu|Teriyaki tofu rice bowl|d,vegan,!gluten|25|2|520,22,70,16|280 g firm tofu;150 g sushi rice;3 tbsp soy sauce;1 tbsp maple syrup;1 tsp cornflour;1 carrot;150 g edamame beans;1 tsp sesame seeds;2 spring onions;1 tbsp vegetable oil|Cook the rice for 12 minutes.~Press the tofu dry, cut into cubes and fry in the oil for 8 minutes until golden.~Mix the soy sauce, maple syrup, cornflour and 3 tbsp water, pour over the tofu and bubble for 1 minute until glossy.~Cook the edamame for 3 minutes and grate the carrot.~Serve the tofu on the rice with the veg, sesame seeds and spring onions.|teriyaki tofu bowl',
    'pesto|Pesto pasta with peas|d,veg,quick,family,budget,!nuts,!dairy,!gluten|15|4|520,18,70,18|400 g pasta;4 tbsp vegetarian pesto;200 g frozen peas;30 g vegetarian hard cheese|Cook the pasta for 10 minutes, adding the peas for the last 2 minutes.~Drain, keeping a cup of the water.~Stir in the pesto and a splash of the water to loosen.~Serve with the cheese grated over.|pesto pasta peas',
    'burgers|Homemade beef burgers|d,family,!gluten,!dairy,!egg|25|4|620,38,40,32|500 g beef mince;1 small onion;4 brioche buns;1 little gem lettuce;2 tomatoes;4 cheese slices|Grate the onion into the mince, season well and shape into four burgers.~Fry or grill for 4 to 5 minutes a side until cooked through.~Add the cheese for the last minute and toast the buns.~Build the burgers with lettuce and sliced tomato.|beef burger',
    'traybake|Chicken and veg traybake|d,family,protein|45|4|480,36,38,20|800 g chicken thighs;600 g new potatoes;2 red onions;2 peppers;3 tbsp olive oil;1 tsp smoked paprika;1 lemon|Heat the oven to 200C, fan 180C.~Halve the potatoes and cut the onions and peppers into chunks.~Toss everything with the oil, paprika and seasoning in a large tin.~Roast for 40 minutes, turning once, until the chicken is golden and cooked through. Squeeze over the lemon.|chicken tray bake'
  ];
  var LIB = LIB_RAW.map(function (row) {
    var p = row.split('|'), tags = p[2].split(','), n = p[5].split(',').map(Number);
    return { id: 'L:' + p[0], lib: p[0], t: p[1], tags: tags.filter(function (x) { return x[0] !== '!'; }), alg: tags.filter(function (x) { return x[0] === '!'; }).map(function (x) { return x.slice(1); }), mins: +p[3], serves: +p[4], kcal: n[0], pro: n[1], carb: n[2], fat: n[3], ing: p[6].split(';').map(parseIng), steps: p[7].split('~'), q: p[8], img: '', note: '', books: [], fav: false };
  });

  /* ---------- amounts ---------- */
  var UNITS = ['kg', 'g', 'ml', 'l', 'tsp', 'tbsp'];
  function parseIng(s) {
    s = String(s || '').trim().replace(/\\s+/g, ' ');
    var m = s.match(/^(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d*[.,]?\\d+)\\s*(kg|g|ml|l|tsp|tbsp|teaspoons?|tablespoons?|grams?|litres?)?\\.?\\s+(.+)$/i);
    if (!m) return { q: null, u: '', n: s };
    var q = m[1].replace(',', '.'), v;
    if (/\\s/.test(q)) { var w = q.split(/\\s+/), fr = w[1].split('/'); v = +w[0] + fr[0] / fr[1]; } else if (q.indexOf('/') > 0) { var f = q.split('/'); v = f[0] / f[1]; } else v = +q;
    var u = (m[2] || '').toLowerCase();
    if (/^tea/.test(u)) u = 'tsp'; else if (/^table/.test(u)) u = 'tbsp'; else if (/^gram/.test(u)) u = 'g'; else if (/^litre/.test(u)) u = 'l';
    return { q: isFinite(v) ? v : null, u: u, n: m[3] };
  }
  function nice(q) {
    if (q == null) return '';
    if (q >= 100) return String(Math.round(q / 5) * 5);
    if (q >= 10) return String(Math.round(q));
    var whole = Math.floor(q), frac = q - whole, f = '';
    var near = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
    var best = near.reduce(function (a, b) { return Math.abs(b[0] - frac) < Math.abs(a[0] - frac) ? b : a; });
    if (best[0] === 1) { whole += 1; f = ''; } else f = best[1];
    return whole ? whole + f : (f || '0');
  }
  function amount(it, k) {
    if (it.q == null) return '';
    var q = it.q * (k || 1), u = it.u;
    if (u === 'g' && q >= 1000) { q = q / 1000; u = 'kg'; } else if (u === 'ml' && q >= 1000) { q = q / 1000; u = 'l'; }
    var s = (u === 'kg' || u === 'l') ? String(Math.round(q * 10) / 10) : nice(q);
    return u ? s + (u.length <= 2 ? '' : ' ') + u : s;
  }

  // the same amount in metric or US cups and ounces; '1 cup flour' and '8 oz cheese' from American recipes go metric
  var nice1 = function (q) { return String(Math.round(q * 10) / 10); };
  function ingShow(it, k) {
    var us = S.set.units === 'us', n = it.n, a = amount(it, k);
    if (it.q == null) return [a, n];
    var q = it.q * (k || 1), u = it.u, m;
    if (us) {
      if (u === 'g') { var oz = q / 28.35; return [oz >= 16 ? nice1(oz / 16) + ' lb' : nice(oz) + ' oz', n]; }
      if (u === 'kg') return [nice1(q * 2.2046) + ' lb', n];
      if (u === 'ml') return [q < 15 ? nice(q / 5) + ' tsp' : q < 60 ? nice(q / 15) + ' tbsp' : nice(q / 240) + (q / 240 > 1.1 ? ' cups' : ' cup'), n];
      if (u === 'l') return [nice(q * 1000 / 240) + ' cups', n];
      return [a, n];
    }
    if (!u && (m = n.match(/^(cups?|c\\.)\\s+(.+)$/i))) return [String(Math.round(q * 240 / 5) * 5) + 'ml', m[2]];
    if (!u && (m = n.match(/^(oz|ounces?)\\s+(.+)$/i))) return [String(Math.round(q * 28.35 / 5) * 5) + 'g', m[2]];
    if (!u && (m = n.match(/^(lbs?|pounds?)\\s+(.+)$/i))) { var g = q * 453.6; return [g >= 1000 ? nice1(g / 1000) + 'kg' : String(Math.round(g / 10) * 10) + 'g', m[2]]; }
    return [a, n];
  }
  var convertible = function (r) { return (r.ing || []).some(function (i) { return i.q != null && (/^(g|kg|ml|l)$/.test(i.u) || (!i.u && /^(cups?|c\\.|oz|ounces?|lbs?|pounds?)\\s/i.test(i.n))); }) || (r.steps || []).some(function (x) { return /\\d\\s?°\\s?[CF]\\b/.test(x); }); };
  function stepShow(x) {
    if (S.set.units === 'us') return x.replace(/(\\d{2,3})\\s?°\\s?C\\b/g, function (a, c) { return Math.round((+c * 9 / 5 + 32) / 5) * 5 + '°F'; }).replace(/(\\d{2,3})\\s?°\\s?C?\\s?\\(fan\\)/gi, function (a) { return a; });
    return x.replace(/(\\d{3})\\s?°\\s?F\\b/g, function (a, f) { return Math.round(((+f - 32) * 5 / 9) / 5) * 5 + '°C'; });
  }

  /* ---------- aisles, the way a supermarket is laid out ---------- */
  var AISLES = [
    { id: 'veg', t: 'Fruit and veg', c: '#2b8a3e', i: 'leaf', re: /onion|garlic|pepper(?!corn)|carrot|celery|potato|tomato(?!.*(puree|paste|tin|chopped))|cucumber|lettuce|spinach|courgette|broccoli|cabbage|mushroom|avocado|lemon|lime|banana|apple|berr|pak choi|ginger|spring onion|bean sprout|green bean|leek|kale|herb|coriander|parsley|mint|basil|chive|thyme|rosemary|dill|squash|aubergine|sweetcorn cob|pear|orange|grape|melon|mango|salad|rocket|edamame/i },
    { id: 'meat', t: 'Meat and fish', c: '#c92a2a', i: 'fork', re: /chicken|beef|mince|pork|sausage|bacon|lamb|turkey|ham|salmon|cod|tuna(?!.*tin)|prawn|fish fillet|haddock|steak|chorizo/i },
    { id: 'dairy', t: 'Dairy and eggs', c: '#1c7ed6', i: 'cup', re: /milk(?!.*coconut)|cheese|cheddar|parmesan|feta|halloumi|mozzarella|yogurt|yoghurt|butter(?! bean)|cream|egg(?! noodle)|creme/i },
    { id: 'bake', t: 'Bread and bakery', c: '#e8590c', i: 'cart', re: /bread|bun|wrap|tortilla|bagel|pitta|sourdough|naan|roll|crumpet|croissant/i },
    { id: 'frozen', t: 'Frozen', c: '#0c8599', i: 'snow', re: /frozen|ice cream/i },
    { id: 'cup', t: 'Tins, jars and dry food', c: '#9c36b5', i: 'list', re: /pasta|spaghetti|orzo|rice|noodle|couscous|lentil|oats|flour|tinned|chopped tomatoes|tomato puree|tomato paste|beans|chickpea|stock|coconut milk|sauce|paste|pesto|mayonnaise|dressing|honey|maple|syrup|sugar|oil|vinegar|granola|hummus|peanut butter|olive|cornflour|baking powder|seed|nut|sweetcorn|tuna/i },
    { id: 'spice', t: 'Herbs and spices', c: '#f08c00', i: 'leaf', re: /cumin|paprika|chilli|oregano|cinnamon|curry powder|seasoning|turmeric|garam|salt|pepper$|black pepper|nutmeg|dried/i },
    { id: 'other', t: 'Everything else', c: '#5f6a63', i: 'cart', re: /.*/ }
  ];
  function aisleOf(name) {
    var n = String(name || '').toLowerCase();
    if (/frozen/.test(n)) return 'frozen';
    if (/dried|ground |powder|flakes|seasoning|smoked paprika|black pepper|^salt/.test(n)) return 'spice';
    if (/coconut|stock|tinned|chopped tomatoes|peanut butter|tomato puree|baked beans/.test(n)) return 'cup';
    for (var i = 0; i < AISLES.length; i++) if (AISLES[i].re.test(n)) return AISLES[i].id;
    return 'other';
  }
  var aisle = function (id) { return AISLES.filter(function (a) { return a.id === id; })[0] || AISLES[AISLES.length - 1]; };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.recipes);
  if (fresh) S = {};
  S.recipes = Array.isArray(S.recipes) ? S.recipes.filter(function (r) { return r && r.id && r.t; }) : [];
  S.saved = S.saved && typeof S.saved === 'object' ? S.saved : {};
  S.books = Array.isArray(S.books) ? S.books : [];
  S.plan = S.plan && typeof S.plan === 'object' ? S.plan : {};
  S.shop = Array.isArray(S.shop) ? S.shop : [];
  S.set = Object.assign({ people: 2, diet: 'any', avoid: [], slots: { b: true, l: true, d: true, s: false }, kcal: true, week: 1, units: 'metric' }, S.set || {});
  var IMG = {};
  try { IMG = (await UI.store.get(IKEY)) || {}; } catch (e) { IMG = {}; }
  var save = function () { UI.store.set(KEY, S); };
  // the newest 26 are kept on the phone; all of them stay while the app is open, or a photo on the screen would go back to a drawing
  var saveImg = function () { var out = {}; Object.keys(IMG).sort(function (a, b) { return (IMG[b].at || 0) - (IMG[a].at || 0); }).slice(0, 26).forEach(function (x) { out[x] = IMG[x]; }); UI.store.set(IKEY, out); };

  /* ---------- recipes: their own, and the library ones they saved ---------- */
  function recipeOf(id) {
    if (!id) return null;
    if (String(id).indexOf('L:') === 0) {
      var l = LIB.filter(function (x) { return x.id === id; })[0]; if (!l) return null;
      var o = S.saved[l.lib] || null, r = Object.assign({}, l);
      if (o) { r.fav = !!o.fav; r.books = o.books || []; r.note = o.note || ''; r.saved = true; r.img = o.img || ''; r.made = Array.isArray(o.made) ? o.made : []; } else { r.saved = false; r.made = []; }
      return r;
    }
    return S.recipes.filter(function (x) { return x.id === id; })[0] || null;
  }
  function mine() {
    var own = S.recipes.slice(), lib = LIB.filter(function (l) { return S.saved[l.lib]; }).map(function (l) { return recipeOf(l.id); });
    return own.concat(lib).sort(function (a, b) { return (stamp(b) - stamp(a)); });
  }
  var stamp = function (r) { return r.lib ? ((S.saved[r.lib] || {}).at || 0) : (r.at || 0); };
  function setSaved(r, patch) { if (r.lib) { S.saved[r.lib] = Object.assign({ at: Date.now(), fav: false, books: [] }, S.saved[r.lib] || {}, patch); } else { var o = recipeOf(r.id); if (o) Object.assign(o, patch); } save(); }
  function fits(r) {
    var d = S.set.diet, t = r.tags || [];
    if (d === 'veg' && !(t.indexOf('veg') >= 0 || t.indexOf('vegan') >= 0)) return false;
    if (d === 'vegan' && t.indexOf('vegan') < 0) return false;
    if (d === 'pesc' && !(t.indexOf('veg') >= 0 || t.indexOf('vegan') >= 0 || t.indexOf('pesc') >= 0)) return false;
    return !(S.set.avoid || []).some(function (a) { return (r.alg || []).indexOf(a) >= 0; });
  }
  var library = function () { return LIB.map(function (l) { return recipeOf(l.id); }).filter(fits); };
  function metaTxt(r, k) { var bits = []; if (r.mins) bits.push(r.mins + ' min'); if (S.set.kcal && r.kcal) bits.push(r.kcal + ' kcal'); return bits.join(' · '); }

  /* ---------- pictures ---------- */
  var HUE = ['#e6f4e9', '#fff1e0', '#fde8e8', '#e7f0fd', '#f3e8fd', '#e6f7f7', '#fdf5d8'], HUE2 = ['#2b8a3e', '#e8590c', '#c92a2a', '#1c7ed6', '#9c36b5', '#0c8599', '#e67700'];
  function hash(s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function plate(r) {
    var h = hash(r.t), a = HUE[h % 7], b = HUE2[h % 7], c = HUE2[(h + 3) % 7];
    return '<div class="ml-ph" style="--g1:' + a + '"><svg class="plate" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<circle cx="50" cy="52" r="34" fill="#fff" opacity=".96"/><circle cx="50" cy="52" r="26" fill="none" stroke="' + b + '" stroke-opacity=".18" stroke-width="2"/>' +
      '<ellipse cx="44" cy="49" rx="11" ry="8" fill="' + b + '" opacity=".85"/><ellipse cx="58" cy="57" rx="9" ry="7" fill="' + c + '" opacity=".75"/><circle cx="55" cy="44" r="4.5" fill="#51cf66" opacity=".9"/><circle cx="43" cy="60" r="3.5" fill="#fcc419"/>' +
      '<path d="M14 26v12a3 3 0 0 0 6 0V26M17 38v36" stroke="' + b + '" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M86 74V26c-4 3-6 8-6 14v8h6" stroke="' + b + '" stroke-opacity=".45" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
  }
  function picOf(r) { return r.img || (r.lib && IMG[r.lib] && IMG[r.lib].src) || ''; }
  function pic(r) { var s = picOf(r); if (s) return '<div class="ml-ph"><img alt="" src="' + s + '"></div>'; var d = window.UI && UI.pic ? UI.pic(r.t) : ''; return d ? '<div class="ml-ph is-pic" style="--g1:' + HUE[hash(r.t) % 7] + '">' + d + '</div>' : plate(r); }
  var wanting = {}, IMG_BUSY = 0, IMG_OFF = false, IMG_T = 0;
  function shrink(src, max) {
    return new Promise(function (res) {
      try {
        var im = new Image(); im.onload = function () { try { var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.74)); } catch (e) { res(src); } };
        im.onerror = function () { res(''); }; im.src = src;
      } catch (e) { res(src); }
    });
  }
  async function wantImg(r) {
    if (!r || !r.lib || r.img || IMG[r.lib] || wanting[r.lib] || !host || typeof host.web !== 'function' || IMG_BUSY > 5) return;
    wanting[r.lib] = 1; IMG_BUSY++;
    try {
      var a = await host.web('image', { q: r.q || r.t });
      if (a && a.found && a.image) { var s = await shrink(a.image, 420); if (s) { IMG[r.lib] = { src: s, credit: a.credit || '', at: Date.now() }; saveImg(); paintImg(r.lib); } }
      else if (!a) IMG_OFF = true;
      else IMG[r.lib] = { src: '', credit: '', at: Date.now(), none: true }; // looked up, and there is none. No answer at all ("Not now", no signal) is not that: it is asked again next time
    } catch (e) { /* the drawn plate stays */ }
    IMG_BUSY--; setTimeout(function () { askImgs(true); }, 0);
  }
  function paintImg(lib) { var s = IMG[lib] && IMG[lib].src; if (!s) return; $$('[data-pic="' + lib + '"]').forEach(function (el) { el.innerHTML = '<div class="ml-ph"><img alt="" src="' + s + '"></div>'; var h = el.closest('.ml-hero'); if (h) h.classList.remove('is-art'); /* white words over its shade, as over any photo: they stayed dark (22 December 2026) */ }); }
  // Photos are asked for as they come into view, six at a time, and the next as each one lands: only the first four ever were
  // (22 December 2026). No answer (a "Not now", no signal) ends it until a page is drawn again.
  function inView(el) { var b = el.getBoundingClientRect(); return b.width > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth; }
  function askImgs(more) { if (more !== true) { IMG_OFF = false; clearTimeout(IMG_T); IMG_T = setTimeout(function () { askImgs(true); }, 500); /* once a page that slides in has arrived */ } if (IMG_OFF) return; $$('[data-pic]').forEach(function (el) { var r = recipeOf('L:' + el.getAttribute('data-pic')); if (r && !picOf(r) && inView(el)) wantImg(r); }); }
  document.addEventListener('scroll', function () { clearTimeout(IMG_T); IMG_T = setTimeout(function () { askImgs(true); }, 140); }, true);
  var picBox = function (r) { return '<div class="ph"' + (r.lib ? ' data-pic="' + r.lib + '"' : '') + '>' + pic(r) + '</div>'; };

  /* ---------- the plan ---------- */
  var SLOTS = [{ id: 'b', t: 'Breakfast', c: 'var(--b)' }, { id: 'l', t: 'Lunch', c: 'var(--l)' }, { id: 'd', t: 'Dinner', c: 'var(--d)' }, { id: 's', t: 'Snack', c: 'var(--s)' }];
  var slotOf = function (id) { return SLOTS.filter(function (x) { return x.id === id; })[0] || SLOTS[2]; };
  var shownSlots = function () { return SLOTS.filter(function (s) { return S.set.slots[s.id]; }); };
  function weekStart(d) { var wd = isoDay(d); return S.set.week === 7 ? addDays(d, -(wd % 7)) : addDays(d, 1 - wd); }
  var dayItems = function (d) { return S.plan[d] || []; };
  function addMeal(d, slot, r, serves, text) { (S.plan[d] = S.plan[d] || []).push({ id: uid(), slot: slot, r: r ? r.id : null, t: r ? '' : text, serves: serves || S.set.people, done: false }); save(); }
  function dayKcal(d) { return dayItems(d).reduce(function (n, m) { var r = recipeOf(m.r); return n + (r && r.kcal ? r.kcal : 0); }, 0); }
  function weekRecipes(from) { var out = []; for (var i = 0; i < 7; i++) dayItems(addDays(from, i)).forEach(function (m) { var r = recipeOf(m.r); if (r) out.push({ r: r, k: (m.serves || r.serves) / (r.serves || 1), m: m }); }); return out; }

  /* ---------- groceries ---------- */
  var nameKey = function (n) { return String(n).toLowerCase().replace(/\\s*\\(.*?\\)\\s*/g, ' ').replace(/\\bfresh\\b|\\bchopped\\b(?= (?!tomato))|\\bfinely\\b/g, '').replace(/\\s+/g, ' ').trim().replace(/(ch|sh|x|ss|o)es$/, '$1').replace(/([^aeiou])ies$/, '$1y').replace(/([^s])s$/, '$1'); };
  function addItem(n, q, u, from, quiet) {
    n = String(n || '').trim(); if (!n) return null;
    var k = nameKey(n), it = S.shop.filter(function (x) { return !x.done && nameKey(x.n) === k && (x.u || '') === (u || ''); })[0];
    if (it) { if (q != null && it.q != null) it.q += q; else if (q != null && it.q == null && !it.n2) it.q = q; if (from && it.from.indexOf(from) < 0) it.from.push(from); return it; }
    it = { id: uid(), n: n, q: q == null ? null : q, u: u || '', a: aisleOf(n), done: false, from: from ? [from] : [], at: Date.now() };
    S.shop.push(it); return it;
  }
  function addRecipeToList(r, k) { (r.ing || []).forEach(function (i) { addItem(i.n, i.q == null ? null : i.q * (k || 1), i.u, r.t); }); save(); }
  function parseItem(s) { var p = parseIng(s); if (p.q == null) { var m = String(s).trim().match(/^(.+?)\\s*(?:x|×)\\s*(\\d+)$/i); if (m) return { q: +m[2], u: '', n: m[1] }; } return p; }

  /* ---------- small helpers ---------- */
  function menu(title, items) {
    $('#mn-t').textContent = title || '';
    $('#mn-list').innerHTML = items.map(function (it, i) { return '<button type="button" class="ui-row" data-mi="' + i + '"><span class="ui-row-icon"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(it.i) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + esc(it.t) + '</span>' + (it.sub ? '<span class="ui-row-sub">' + esc(it.sub) + '</span>' : '') + '</span>' + (it.on2 ? icon('check') : '') + '</button>'; }).join('');
    $$('#mn-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, 260); }; });
    UI.sheet('sh-menu');
  }
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var shortDay = function (d) { return parse(d).toLocaleDateString('en-GB', { weekday: 'short' }); };
  function dayName(d) { var t = today(); if (d === t) return 'Today'; if (d === addDays(t, 1)) return 'Tomorrow'; if (d === addDays(t, -1)) return 'Yesterday'; return parse(d).toLocaleDateString('en-GB', { weekday: 'long' }); }
  var dateTxt = function (d) { return parse(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  function rangeTxt(a) { var b = addDays(a, 6), A = parse(a), B = parse(b); return A.getMonth() === B.getMonth() ? A.getDate() + '–' + B.getDate() + ' ' + B.toLocaleDateString('en-GB', { month: 'short' }) : dateTxt(a) + ' – ' + dateTxt(b); }
  var ART_PLAN = '<svg class="art" viewBox="0 0 190 150" aria-hidden="true"><rect x="22" y="22" width="146" height="112" rx="18" style="fill:var(--surface)" stroke="var(--fill2)" stroke-width="3"/><rect x="22" y="22" width="146" height="26" rx="13" style="fill:var(--accent-soft)"/><g style="fill:var(--accent)"><circle cx="48" cy="35" r="4"/><circle cx="142" cy="35" r="4"/></g><circle cx="62" cy="86" r="22" fill="#fff" stroke="var(--fill2)" stroke-width="2"/><ellipse cx="57" cy="84" rx="9" ry="7" style="fill:var(--b)"/><circle cx="68" cy="91" r="6" style="fill:var(--d)"/><circle cx="128" cy="86" r="22" fill="#fff" stroke="var(--fill2)" stroke-width="2"/><ellipse cx="124" cy="88" rx="10" ry="7" style="fill:var(--accent)" opacity=".8"/><circle cx="133" cy="80" r="5" fill="#fcc419"/><path d="M95 66v40" stroke="var(--fill2)" stroke-width="2" stroke-dasharray="3 4"/></svg>';
  var ART_BOOK = '<svg class="art" viewBox="0 0 190 150" aria-hidden="true"><rect x="44" y="18" width="104" height="118" rx="10" style="fill:var(--accent)"/><rect x="52" y="18" width="96" height="118" rx="8" style="fill:var(--surface)" stroke="var(--fill2)" stroke-width="2"/><circle cx="100" cy="62" r="22" fill="#fff" stroke="var(--fill2)" stroke-width="2"/><ellipse cx="95" cy="60" rx="9" ry="7" style="fill:var(--b)"/><circle cx="106" cy="66" r="6" style="fill:var(--d)"/><rect x="70" y="96" width="60" height="6" rx="3" style="fill:var(--fill2)"/><rect x="78" y="108" width="44" height="6" rx="3" style="fill:var(--fill2)"/><path d="M134 10l6 10 11 2-8 8 2 11-11-5-10 5 2-11-8-8 11-2z" fill="#fcc419"/></svg>';
  var ART_CART = '<svg class="art" viewBox="0 0 190 150" aria-hidden="true"><path d="M30 34h18l16 66h72l14-48H58" fill="none" stroke="var(--ink3)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="72" cy="118" r="8" style="fill:var(--ink3)"/><circle cx="126" cy="118" r="8" style="fill:var(--ink3)"/><circle cx="86" cy="56" r="14" style="fill:var(--d)"/><path d="M86 42c4-8 10-10 14-8-3 4-7 6-14 8z" fill="#51cf66"/><ellipse cx="114" cy="62" rx="12" ry="17" style="fill:var(--b)" transform="rotate(30 114 62)"/><rect x="128" y="42" width="14" height="30" rx="4" style="fill:var(--l)"/><rect x="131" y="36" width="8" height="8" rx="2" style="fill:var(--l)"/></svg>';

  /* ---------- Meal plan ---------- */
  var PL = { from: null, sel: null };
  function renderPlan() {
    var t = today(); if (!PL.from) PL.from = weekStart(t); if (!PL.sel) PL.sel = t;
    var from = PL.from, h = '';
    var total = 0; for (var i = 0; i < 7; i++) total += dayItems(addDays(from, i)).length;
    h += '<div class="ml-band" data-top><div class="ml-top"><div><h1>Meal plan</h1><small class="num">' + esc(rangeTxt(from)) + (total ? ' · ' + plural(total, 'meal') : '') + '</small></div><div class="ml-acts"><button class="ui-roundbtn" type="button" id="pl-set" aria-label="Settings">' + icon('settings') + '</button></div></div>';
    h += '<div class="ml-weeknav"><button type="button" id="pl-prev" aria-label="Week before">' + icon('back') + '</button><b>' + (from === weekStart(t) ? 'This week' : from === addDays(weekStart(t), 7) ? 'Next week' : from === addDays(weekStart(t), -7) ? 'Last week' : esc(rangeTxt(from))) + '</b><button type="button" id="pl-next" aria-label="Week after">' + icon('forward') + '</button></div>';
    h += '<div class="ml-strip" id="pl-strip">';
    for (var j = 0; j < 7; j++) {
      var d = addDays(from, j), its = dayItems(d);
      h += '<button type="button" class="ml-sd' + (d === t ? ' today' : '') + (d === PL.sel ? ' sel' : '') + '" data-day="' + d + '"><i>' + esc(shortDay(d)) + '</i><b>' + parse(d).getDate() + '</b><span class="dots">' + its.slice(0, 4).map(function (m) { return '<span style="background:' + slotOf(m.slot).c + '"></span>'; }).join('') + '</span></button>';
    }
    h += '</div></div>';
    if (!total) {
      h += '<div class="ml-empty">' + ART_PLAN + '<h2>Plan your week</h2><p>Pick what you\\'ll eat each day. Your groceries list fills itself.</p><button class="ui-btn" type="button" id="pl-fill">Fill my week</button><button class="ml-link" type="button" id="pl-one">Or add meals one at a time</button></div>';
    } else {
      var unadded = weekRecipes(from).filter(function (x) { return !x.m.listed; }).length;
      h += '<div class="ml-bar"><button class="ui-btn tinted" type="button" id="pl-fill">' + icon('shuffle', 'sm') + ' Fill the gaps</button><button class="ui-btn' + (unadded ? '' : ' gray') + '" type="button" id="pl-shop">' + icon('cart', 'sm') + (unadded ? ' Add to groceries' : ' On your list') + '</button></div>';
      for (var k = 0; k < 7; k++) {
        var dd = addDays(from, k), list = dayItems(dd), kc = dayKcal(dd);
        h += '<div class="ml-day" id="day-' + dd + '"><div class="ml-dayh"><h3>' + (dd === t ? '<em>Today</em>' : esc(dayName(dd))) + ' <span>' + esc(dateTxt(dd)) + '</span></h3>' + (S.set.kcal && kc ? '<span>' + kc.toLocaleString('en-GB') + ' kcal</span>' : '') + '</div><div class="ml-row">';
        shownSlots().forEach(function (s) {
          var ms = list.filter(function (m) { return m.slot === s.id; });
          ms.forEach(function (m) { h += mealRow(m, dd); });
          if (!ms.length) h += '<button class="ml-ghost" type="button" data-addto="' + dd + '" data-slot="' + s.id + '">' + icon('add') + 'Add ' + s.t.toLowerCase() + '</button>';
        });
        list.filter(function (m) { return !S.set.slots[m.slot]; }).forEach(function (m) { h += mealRow(m, dd); });
        h += '</div></div>';
      }
    }
    $('#pl-body').innerHTML = h;
    $('#pl-set').onclick = function () { UI.push('set'); renderSet(); };
    // the week slides in from the side it came from (the kit's pane moves), never a swap with no movement
    var slideWeek = function (dir) { document.querySelectorAll('#pl-strip, #pl-body .ml-bar, #pl-body .ml-day, #pl-body .ml-empty').forEach(function (el) { el.classList.add('ui-pane', dir > 0 ? 'from-r' : 'from-l'); }); };
    $('#pl-prev').onclick = function () { PL.from = addDays(PL.from, -7); PL.sel = PL.from; renderPlan(); slideWeek(-1); };
    $('#pl-next').onclick = function () { PL.from = addDays(PL.from, 7); PL.sel = PL.from; renderPlan(); slideWeek(1); };
    $$('#pl-strip [data-day]').forEach(function (b) { b.onclick = function () { PL.sel = b.getAttribute('data-day'); $$('#pl-strip .sel').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); var el = $('#day-' + PL.sel); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); else openPick(PL.sel, firstSlot()); }; });
    var sx = 0, strip = $('#pl-strip'); strip.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true }); strip.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) { PL.from = addDays(PL.from, dx < 0 ? 7 : -7); PL.sel = PL.from; renderPlan(); } }, { passive: true });
    $('#pl-fill').onclick = fillWeek;
    var one = $('#pl-one'); if (one) one.onclick = function () { openPick(PL.sel, firstSlot()); };
    var sh = $('#pl-shop'); if (sh) sh.onclick = shopWeek;
    $$('[data-addto]').forEach(function (b) { b.onclick = function () { openPick(b.getAttribute('data-addto'), b.getAttribute('data-slot')); }; });
    $$('[data-meal]').forEach(function (b) {
      var tm = null;
      b.onclick = function (e) { if (b._held) { b._held = false; return; } var m = mealOf(b.getAttribute('data-meal')); if (!m) return; if (e.target.closest('.tick')) { m.it.done = !m.it.done; save(); renderPlan(); return; } if (m.r) openRecipe(m.r.id, m.it.serves); else mealMenu(b.getAttribute('data-meal')); };
      b.oncontextmenu = function (e) { e.preventDefault(); mealMenu(b.getAttribute('data-meal')); };
      b.addEventListener('touchstart', function () { tm = setTimeout(function () { b._held = true; mealMenu(b.getAttribute('data-meal')); }, 480); }, { passive: true });
      ['touchend', 'touchmove', 'touchcancel'].forEach(function (ev) { b.addEventListener(ev, function () { clearTimeout(tm); }, { passive: true }); });
    });
    askImgs();
  }
  var firstSlot = function () { var t = shownSlots(); return t.length ? (S.set.slots.d ? 'd' : t[0].id) : 'd'; };
  function mealRow(m, d) {
    var r = recipeOf(m.r), s = slotOf(m.slot);
    var sub = r ? [r.mins ? r.mins + ' min' : '', S.set.kcal && r.kcal ? r.kcal + ' kcal' : ''].filter(Boolean).join(' · ') : 'Note';
    return '<button type="button" class="ml-meal' + (m.done ? ' done' : '') + '" data-meal="' + m.id + '">' + (r ? picBox(r) : '<span class="ml-note">' + icon('pen') + '</span>') + '<span style="min-width:0"><span class="slot" style="color:color-mix(in oklab, ' + s.c + ' 66%, var(--ink))">' + s.t + '</span><span class="t">' + esc(r ? r.t : m.t) + '</span><span class="m num">' + esc(sub) + '</span></span><span class="tick" role="checkbox" aria-checked="' + (m.done ? 'true' : 'false') + '" aria-label="Eaten">' + icon('check') + '</span></button>';
  }
  function mealOf(id) { for (var d in S.plan) { var it = (S.plan[d] || []).filter(function (m) { return m.id === id; })[0]; if (it) return { it: it, d: d, r: recipeOf(it.r) }; } return null; }
  function removeMeal(id) { var m = mealOf(id); if (!m) return null; S.plan[m.d] = S.plan[m.d].filter(function (x) { return x.id !== id; }); if (!S.plan[m.d].length) delete S.plan[m.d]; save(); return m; }
  function mealMenu(id) {
    var m = mealOf(id); if (!m) return;
    var items = [];
    if (m.r) items.push({ i: 'book', t: 'Open the recipe', on: function () { openRecipe(m.r.id, m.it.serves); } });
    if (m.r) items.push({ i: 'people', t: 'Servings', sub: plural(m.it.serves || m.r.serves, 'serving'), on: function () { servesMenu(m); } });
    items.push({ i: 'calendar', t: 'Move to another day', on: function () { moveMenu(m); } });
    if (m.r) items.push({ i: 'shuffle', t: 'Swap for something else', on: function () { swap(m); } });
    items.push({ i: 'check', t: m.it.done ? 'Not eaten yet' : 'Mark as eaten', on: function () { m.it.done = !m.it.done; save(); renderPlan(); } });
    items.push({ i: 'delete', t: 'Remove from plan', danger: true, on: function () { var was = clone(m.it), d = m.d; removeMeal(id); renderPlan(); UI.toast('Removed', { undo: function () { (S.plan[d] = S.plan[d] || []).push(was); save(); renderPlan(); } }); } });
    menu(m.r ? m.r.t : m.it.t, items);
  }
  function servesMenu(m) { menu('Servings', [1, 2, 3, 4, 5, 6, 8].map(function (n) { return { i: 'people', t: plural(n, 'serving'), on2: (m.it.serves || m.r.serves) === n, on: function () { m.it.serves = n; m.it.listed = false; save(); renderPlan(); } }; })); }
  function moveMenu(m) {
    var from = weekStart(m.d), items = [];
    for (var i = 0; i < 14; i++) { (function (d) { items.push({ i: 'calendar', t: dayName(d) + ', ' + dateTxt(d), on2: d === m.d, on: function () { removeMeal(m.it.id); (S.plan[d] = S.plan[d] || []).push(m.it); save(); renderPlan(); UI.toast('Moved to ' + dayName(d)); } }); })(addDays(from, i)); }
    menu('Move to', items.filter(function (x, i) { return i >= 0; }).slice(0, 14));
  }
  function pickFor(slot, avoid) {
    var pool = mine().filter(fits).concat(library().filter(function (r) { return !r.saved; }));
    var want = pool.filter(function (r) { return (r.tags || []).indexOf(slot) >= 0 || (!r.lib && slot === 'd'); });
    if (!want.length) want = pool.filter(function (r) { return slot === 'd' ? (r.tags || []).indexOf('l') >= 0 : true; });
    var fresh2 = want.filter(function (r) { return avoid.indexOf(r.id) < 0; });
    var list = fresh2.length ? fresh2 : want; if (!list.length) return null;
    var saved = list.filter(function (r) { return !r.lib || r.saved; });
    if (saved.length && Math.random() < 0.6) list = saved;
    return list[Math.floor(Math.random() * list.length)];
  }
  function swap(m) {
    var used = weekRecipes(weekStart(m.d)).map(function (x) { return x.r.id; });
    var r = pickFor(m.it.slot, used.concat([m.r.id])); if (!r) return;
    var was = m.it.r; m.it.r = r.id; m.it.listed = false; save(); renderPlan();
    UI.toast('Swapped for ' + r.t, { undo: function () { m.it.r = was; save(); renderPlan(); } });
  }
  function fillWeek() {
    var from = PL.from, added = [], used = weekRecipes(from).map(function (x) { return x.r.id; }), t = today();
    for (var i = 0; i < 7; i++) {
      var d = addDays(from, i); if (d < t) continue;
      shownSlots().forEach(function (s) {
        if (dayItems(d).some(function (m) { return m.slot === s.id; })) return;
        var r = pickFor(s.id, used); if (!r) return;
        used.push(r.id); var it = { id: uid(), slot: s.id, r: r.id, t: '', serves: S.set.people, done: false }; (S.plan[d] = S.plan[d] || []).push(it); added.push([d, it.id]);
      });
    }
    save(); renderPlan();
    if (!added.length) { UI.toast(from < weekStart(t) ? 'That week has gone by' : 'Every meal is planned'); return; }
    UI.toast(plural(added.length, 'meal') + ' added', { undo: function () { added.forEach(function (a) { S.plan[a[0]] = (S.plan[a[0]] || []).filter(function (m) { return m.id !== a[1]; }); if (!S.plan[a[0]].length) delete S.plan[a[0]]; }); save(); renderPlan(); } });
  }
  function shopWeek() {
    var w = weekRecipes(PL.from).filter(function (x) { return !x.m.listed; });
    if (!w.length) { tab('gr'); return; }
    var before = clone(S.shop);
    w.forEach(function (x) { addRecipeToList(x.r, x.k); x.m.listed = true; });
    save(); renderPlan();
    UI.toast(plural(w.length, 'meal') + ' added to groceries', { undo: function () { S.shop = before; w.forEach(function (x) { x.m.listed = false; }); save(); renderPlan(); } });
  }

  /* ---------- picking a meal for a day ---------- */
  var PK = { d: null, slot: 'd', q: '' };
  function openPick(d, slot) { PK.d = d; PK.slot = slot || firstSlot(); PK.q = ''; renderPick(); UI.sheet('sh-pick'); }
  function renderPick() {
    $('#pk-t').textContent = dayName(PK.d) + ', ' + dateTxt(PK.d);
    var h = '<div style="padding:0 var(--side)"><div class="ui-seg" id="pk-slot">' + SLOTS.map(function (s) { return '<button type="button" data-v="' + s.id + '"' + (s.id === PK.slot ? ' class="on"' : '') + '>' + s.t + '</button>'; }).join('') + '</div></div>';
    h += '<div class="ml-sr"><label class="ui-search"><span data-i="search"></span><input enterkeyhint="search" id="pk-q" type="search" placeholder="Search recipes" autocomplete="off" value="' + esc(PK.q) + '"></label></div><div id="pk-list"></div>';
    $('#pk-body').innerHTML = h;
    $$('#pk-body [data-i]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-i')); });
    $$('#pk-slot [data-v]').forEach(function (b) { b.onclick = function () { PK.slot = b.getAttribute('data-v'); $$('#pk-slot button').forEach(function (x) { x.classList.toggle('on', x === b); }); pickList(); }; });
    $('#pk-q').oninput = function (e) { PK.q = e.target.value; pickList(); };
    pickList();
  }
  function pickList() {
    var q = PK.q.trim().toLowerCase(), m = mine(), lib = library().filter(function (r) { return !r.saved; });
    var match = function (r) { return !q || r.t.toLowerCase().indexOf(q) >= 0 || (r.ing || []).some(function (i) { return i.n.toLowerCase().indexOf(q) >= 0; }); };
    var forSlot = function (r) { return q || !r.lib || (r.tags || []).indexOf(PK.slot) >= 0; };
    var A = m.filter(match).filter(forSlot), B = lib.filter(match).filter(forSlot), h = '';
    if (q) h += '<button class="ml-pick" type="button" data-note="1"><span class="ml-note" style="width:52px;height:52px">' + icon('pen') + '</span><span><b>Add "' + esc(PK.q.trim()) + '"</b><small>As a note, without a recipe</small></span><span class="add">' + icon('add') + '</span></button>';
    else h += '<div class="ui-chips" style="padding:12px var(--side) 0">' + ['Leftovers', 'Eating out', 'Takeaway'].map(function (t) { return '<button class="ui-chip" type="button" data-quick="' + t + '">' + t + '</button>'; }).join('') + '</div>';
    if (A.length) h += '<div class="ml-h"><h2>Your recipes</h2></div>' + A.map(pickRow).join('');
    if (B.length) h += '<div class="ml-h"><h2>Ideas' + (q ? '' : ' for ' + slotOf(PK.slot).t.toLowerCase()) + '</h2></div>' + B.map(pickRow).join('');
    if (!A.length && !B.length && q) h += '<div class="ml-busy">No recipes match "' + esc(PK.q.trim()) + '".</div>';
    $('#pk-list').innerHTML = h + '<div style="height:24px"></div>';
    $$('#pk-list [data-r]').forEach(function (b) { b.onclick = function () { var r = recipeOf(b.getAttribute('data-r')); addMeal(PK.d, PK.slot, r, S.set.people); UI.close('sh-pick'); renderPlan(); UI.toast(r.t + ' added to ' + dayName(PK.d)); }; });
    $$('#pk-list [data-quick]').forEach(function (b) { b.onclick = function () { addMeal(PK.d, PK.slot, null, 0, b.getAttribute('data-quick')); UI.close('sh-pick'); renderPlan(); }; });
    var nb = $('#pk-list [data-note]'); if (nb) nb.onclick = function () { addMeal(PK.d, PK.slot, null, 0, PK.q.trim().slice(0, 80)); UI.close('sh-pick'); renderPlan(); };
    askImgs();
  }
  var pickRow = function (r) { return '<button class="ml-pick" type="button" data-r="' + r.id + '">' + picBox(r) + '<span style="min-width:0"><b>' + esc(r.t) + '</b><small class="num">' + esc(metaTxt(r)) + '</small></span><span class="add">' + icon('add') + '</span></button>'; };

  /* ---------- My recipes ---------- */
  var RC = { q: '', book: 'all', have: [] };
  function renderRecipes() {
    var all = mine(), h = '';
    h += '<div class="ml-top"><div><h1>Recipes</h1>' + (all.length ? '<small class="num">' + plural(all.length, 'recipe') + '</small>' : '') + '</div><div class="ml-acts"><button class="ui-roundbtn" type="button" id="rc-add" aria-label="Add a recipe">' + icon('add') + '</button></div></div>';
    if (!all.length) {
      h += '<div class="ml-empty">' + ART_BOOK + '<h2>All your recipes, in one place</h2><p>Paste one from anywhere, snap a page from a cookbook, or save ideas from Discover.</p><button class="ui-btn" type="button" id="rc-first">Add a recipe</button><button class="ml-link" type="button" id="rc-dc">Browse ideas</button></div>';
      $('#rc-body').innerHTML = h; $('#rc-add').onclick = addMenu; $('#rc-first').onclick = addMenu; $('#rc-dc').onclick = function () { tab('dc'); }; return;
    }
    h += '<div class="ml-sr"><label class="ui-search"><span data-i="search"></span><input enterkeyhint="search" id="rc-q" type="search" placeholder="Search recipes" autocomplete="off" value="' + esc(RC.q) + '"></label><button class="ui-roundbtn" type="button" id="rc-have" aria-label="Find by what you have">' + icon('fork') + '</button></div>';
    h += '<div class="ml-books" id="rc-books">' + [['all', 'All'], ['fav', 'Favourites']].concat(S.books.map(function (b) { return [b.id, b.name]; })).map(function (b) { return '<button class="ui-chip' + (RC.book === b[0] ? ' on' : '') + '" type="button" data-book="' + b[0] + '">' + esc(b[1]) + '</button>'; }).join('') + '<button class="ui-chip" type="button" id="rc-newbook">' + icon('add', 'sm') + ' Cookbook</button></div>';
    if (RC.have.length) h += '<div class="ml-h" style="padding-top:16px"><h2 style="font-size:16px">Using ' + esc(RC.have.join(', ')) + '</h2><button type="button" id="rc-clearhave">Clear</button></div>';
    h += '<div id="rc-grid" style="padding-top:16px"></div>';
    $('#rc-body').innerHTML = h;
    $$('#rc-body [data-i]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-i')); });
    $('#rc-add').onclick = addMenu;
    $('#rc-q').oninput = function (e) { RC.q = e.target.value; recipeGrid(); };
    $('#rc-have').onclick = openHave;
    $('#rc-newbook').onclick = function () { newBook(); };
    var ch = $('#rc-clearhave'); if (ch) ch.onclick = function () { RC.have = []; renderRecipes(); };
    $$('#rc-books [data-book]').forEach(function (b) { b.onclick = function () { RC.book = b.getAttribute('data-book'); $$('#rc-books [data-book]').forEach(function (x) { x.classList.toggle('on', x === b); }); recipeGrid(); }; b.oncontextmenu = function (e) { e.preventDefault(); bookMenu(b.getAttribute('data-book')); }; });
    recipeGrid();
  }
  function haveScore(r) { if (!RC.have.length) return 1; var n = 0; RC.have.forEach(function (w) { if ((r.ing || []).some(function (i) { return i.n.toLowerCase().indexOf(w) >= 0; })) n++; }); return n; }
  function recipeGrid() {
    var q = RC.q.trim().toLowerCase(), all = mine();
    var list = all.filter(function (r) {
      if (RC.book === 'fav' && !r.fav) return false;
      if (RC.book !== 'all' && RC.book !== 'fav' && (r.books || []).indexOf(RC.book) < 0) return false;
      if (q && r.t.toLowerCase().indexOf(q) < 0 && !(r.ing || []).some(function (i) { return i.n.toLowerCase().indexOf(q) >= 0; })) return false;
      return haveScore(r) > 0;
    });
    if (RC.have.length) list.sort(function (a, b) { return haveScore(b) - haveScore(a); });
    var h = list.length ? '<div class="ml-grid">' + list.map(card).join('') + '</div>' : '<div class="ml-busy">' + (q ? 'Nothing matches "' + esc(RC.q.trim()) + '".' : RC.book === 'fav' ? 'Tap the star on a recipe to keep it here.' : 'No recipes here yet. Long press a recipe to add it to this cookbook.') + '</div>';
    $('#rc-grid').innerHTML = h; bindCards('#rc-grid'); askImgs();
  }
  function card(r) { return '<button class="ml-card" type="button" data-open="' + r.id + '"><div class="ph"' + (r.lib ? ' data-pic="' + r.lib + '"' : '') + '>' + pic(r) + '</div>' + (r.fav ? '' : '') + '<b>' + esc(r.t) + '</b><small class="num">' + (function () { var rt = (r.made || []).filter(function (c) { return c.st; }); return rt.length ? '<span class="st">★ ' + (Math.round(rt.reduce(function (a, c) { return a + c.st; }, 0) / rt.length * 10) / 10) + '</span> · ' : ''; })() + esc(metaTxt(r)) + '</small></button>'; }
  function bindCards(sel) {
    $$(sel + ' [data-open]').forEach(function (b) {
      var tm = null;
      b.onclick = function () { if (b._held) { b._held = false; return; } openRecipe(b.getAttribute('data-open')); };
      b.oncontextmenu = function (e) { e.preventDefault(); recipeMenu(b.getAttribute('data-open')); };
      b.addEventListener('touchstart', function () { tm = setTimeout(function () { b._held = true; recipeMenu(b.getAttribute('data-open')); }, 480); }, { passive: true });
      ['touchend', 'touchmove', 'touchcancel'].forEach(function (ev) { b.addEventListener(ev, function () { clearTimeout(tm); }, { passive: true }); });
    });
  }
  function addMenu() {
    var items = [];
    if (host && typeof host.ai === 'function') { items.push({ i: 'copy', t: 'Paste a recipe', sub: 'From a website, a message or a caption', on: openPaste }); items.push({ i: 'camera', t: 'Snap a recipe', sub: 'A cookbook page or a screenshot', on: snapRecipe }); }
    items.push({ i: 'pen', t: 'Type it in', on: function () { openEditor(null); } });
    items.push({ i: 'search', t: 'Browse ideas', on: function () { tab('dc'); } });
    menu('Add a recipe', items);
  }
  function recipeMenu(id) {
    var r = recipeOf(id); if (!r) return;
    var items = [{ i: 'calendar', t: 'Add to plan', on: function () { openPlanSheet(r); } }, { i: r.fav ? 'starfill' : 'star', t: r.fav ? 'Remove from favourites' : 'Add to favourites', on: function () { setSaved(r, { fav: !r.fav }); renderAll(); } }];
    S.books.forEach(function (b) { var on = (r.books || []).indexOf(b.id) >= 0; items.push({ i: 'book', t: (on ? 'Take out of ' : 'Add to ') + b.name, on: function () { var bs = (r.books || []).slice(); if (on) bs = bs.filter(function (x) { return x !== b.id; }); else bs.push(b.id); setSaved(r, { books: bs }); renderAll(); } }); });
    items.push({ i: 'add', t: 'New cookbook', on: function () { newBook(r); } });
    items.push({ i: 'delete', t: r.lib ? 'Remove from my recipes' : 'Delete recipe', danger: true, on: function () { delRecipe(r); } });
    menu(r.t, items);
  }
  function delRecipe(r) {
    if (r.lib) { var was = S.saved[r.lib]; delete S.saved[r.lib]; save(); renderAll(); UI.toast('Removed from your recipes', { undo: function () { S.saved[r.lib] = was; save(); renderAll(); } }); return; }
    var i = S.recipes.indexOf(recipeOf(r.id)), o = S.recipes[i]; S.recipes.splice(i, 1); save(); if (UI.top() === 'rp') UI.pop(); renderAll();
    UI.toast('Recipe deleted', { undo: function () { S.recipes.splice(i, 0, o); save(); renderAll(); } });
  }
  function newBook(r) {
    $('#bk-body').innerHTML = '<label class="lab" for="bk-n">Name</label><input enterkeyhint="done" class="ui-input" id="bk-n" maxlength="30" placeholder="Weeknight dinners" autocomplete="off">';
    $('#bk-go').onclick = function () { var n = $('#bk-n').value.trim(); if (!n) { shake($('#bk-n')); return; } var b = { id: uid(), name: n }; S.books.push(b); if (r) setSaved(r, { books: (r.books || []).concat([b.id]) }); save(); UI.close('sh-book'); RC.book = b.id; renderAll(); };
    UI.sheet('sh-book'); setTimeout(function () { $('#bk-n').focus(); }, 300);
  }
  function bookMenu(id) {
    var b = S.books.filter(function (x) { return x.id === id; })[0]; if (!b) return;
    menu(b.name, [{ i: 'delete', t: 'Delete cookbook', sub: 'Its recipes stay in All', danger: true, on: function () { var i = S.books.indexOf(b); S.books.splice(i, 1); RC.book = 'all'; save(); renderRecipes(); UI.toast('Cookbook deleted', { undo: function () { S.books.splice(i, 0, b); save(); renderRecipes(); } }); } }]);
  }
  function openHave() {
    $('#hv-body').innerHTML = '<label class="lab" for="hv-q">Ingredients you have</label><input enterkeyhint="done" class="ui-input" id="hv-q" placeholder="chicken, rice, peppers" autocomplete="off" value="' + esc(RC.have.join(', ')) + '"><div class="hint">Separate them with commas. Recipes that use the most of them come first, from your recipes and from ideas.</div>';
    $('#hv-go').onclick = function () { RC.have = $('#hv-q').value.split(/[,;\\n]+/).map(function (x) { return x.trim().toLowerCase().replace(/s$/, ''); }).filter(Boolean).slice(0, 8); UI.close('sh-have'); if (!mine().some(function (r) { return haveScore(r) > 0; }) && RC.have.length) { DC.have = RC.have.slice(); RC.have = []; tab('dc'); } else renderRecipes(); };
    UI.sheet('sh-have'); setTimeout(function () { $('#hv-q').focus(); }, 300);
  }

  /* ---------- Discover: the app's own library ---------- */
  var DC = { f: 'all', have: [] };
  var FILTERS = [['all', 'All'], ['quick', 'Under 20 min'], ['protein', 'High protein'], ['veg', 'Veggie'], ['budget', 'Budget'], ['family', 'Family'], ['b', 'Breakfast'], ['s', 'Snacks']];
  function renderDiscover() {
    var lib = library(), t = today(), h = '';
    var hero = lib.filter(function (r) { return (r.tags || []).indexOf('d') >= 0; }); hero = hero[hash(t) % Math.max(1, hero.length)];
    h += '<div class="ml-top"><div><h1>Discover</h1><small>Ideas for every meal</small></div></div>';
    if (DC.have.length) {
      var hv = lib.map(function (r) { var n = 0; DC.have.forEach(function (w) { if ((r.ing || []).some(function (i) { return i.n.toLowerCase().indexOf(w) >= 0; })) n++; }); return [r, n]; }).filter(function (x) { return x[1]; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; });
      h += '<div class="ml-h"><h2>Using ' + esc(DC.have.join(', ')) + '</h2><button type="button" id="dc-clear">Clear</button></div>' + (hv.length ? '<div class="ml-grid">' + hv.map(card).join('') + '</div>' : '<div class="ml-busy">No ideas use those yet.</div>');
    } else {
      if (hero) h += '<button class="ml-hero' + (picOf(hero) ? '' : ' is-art') + '" type="button" data-open="' + hero.id + '"><div style="position:absolute;inset:0" data-pic="' + hero.lib + '">' + pic(hero) + '</div><span class="shade"></span><span class="cap"><i>Tonight\\'s pick</i><b>' + esc(hero.t) + '</b><small class="num">' + esc(metaTxt(hero)) + '</small></span></button>';
      h += '<div class="ml-filters" id="dc-f">' + FILTERS.map(function (f) { return '<button class="ui-chip' + (DC.f === f[0] ? ' on' : '') + '" type="button" data-f="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div><div id="dc-list"></div>';
    }
    if (S.set.diet !== 'any' || (S.set.avoid || []).length) h += '<div class="ml-busy" style="padding:24px var(--side) 0;font-size:13px">Showing ideas that fit your settings: ' + esc([{ veg: 'vegetarian', vegan: 'vegan', pesc: 'pescatarian' }[S.set.diet] || ''].concat((S.set.avoid || []).map(function (a) { return 'no ' + a; })).filter(Boolean).join(', ')) + '.</div>';
    $('#dc-body').innerHTML = h;
    var c = $('#dc-clear'); if (c) c.onclick = function () { DC.have = []; renderDiscover(); };
    $$('#dc-f [data-f]').forEach(function (b) { b.onclick = function () { DC.f = b.getAttribute('data-f'); $$('#dc-f .ui-chip').forEach(function (x) { x.classList.toggle('on', x === b); }); discoverList(); }; });
    if (!DC.have.length) discoverList(); else { bindCards('#dc-body'); askImgs(); }
    var hb = $('#dc-body .ml-hero'); if (hb) hb.onclick = function () { openRecipe(hb.getAttribute('data-open')); };
    askImgs();
  }
  function discoverList() {
    var lib = library(), el = $('#dc-list'); if (!el) return;
    if (DC.f !== 'all') { var l = lib.filter(function (r) { return (r.tags || []).indexOf(DC.f) >= 0 || (DC.f === 'veg' && (r.tags || []).indexOf('vegan') >= 0); }); el.innerHTML = '<div style="height:16px"></div>' + (l.length ? '<div class="ml-grid">' + l.map(card).join('') + '</div>' : '<div class="ml-busy">Nothing here fits your settings.</div>'); bindCards('#dc-list'); askImgs(); return; }
    var rails = [['Quick dinners', function (r) { return r.tags.indexOf('d') >= 0 && r.mins <= 25; }], ['High protein', function (r) { return r.tags.indexOf('protein') >= 0; }], ['Veggie', function (r) { return r.tags.indexOf('veg') >= 0 || r.tags.indexOf('vegan') >= 0; }], ['Family favourites', function (r) { return r.tags.indexOf('family') >= 0; }], ['Breakfasts', function (r) { return r.tags.indexOf('b') >= 0; }], ['On a budget', function (r) { return r.tags.indexOf('budget') >= 0; }], ['Snacks', function (r) { return r.tags.indexOf('s') >= 0; }]];
    el.innerHTML = rails.map(function (x) { var l = lib.filter(x[1]); return l.length ? '<div class="ml-h"><h2>' + x[0] + '</h2></div><div class="ml-rail">' + l.map(card).join('') + '</div>' : ''; }).join('');
    bindCards('#dc-list'); askImgs();
  }

  /* ---------- one recipe ---------- */
  var RP = { id: null, serves: 2, got: {} };
  function openRecipe(id, serves) { var r = recipeOf(id); if (!r) return; var tt = document.querySelector('.ui-toast.is-open'); if (tt) tt.classList.remove('is-open'); RP.id = id; RP.serves = serves || r.serves || S.set.people; RP.got = {}; UI.push('rp'); renderRecipe(); var sc = $('#rp .ui-scroll'); if (sc) sc.scrollTop = 0; }
  function renderRecipe() {
    var r = recipeOf(RP.id); if (!r) { UI.pop(); return; }
    var k = RP.serves / (r.serves || 1), cr = r.lib && IMG[r.lib] && IMG[r.lib].src && !r.img ? IMG[r.lib].credit : '';
    var h = '<div class="ml-rhero"' + (r.lib ? ' data-pic="' + r.lib + '"' : '') + '>' + pic(r) + '</div>';
    h += '<div style="position:relative;margin-top:calc(-1 * min(42vh, 330px));height:min(42vh, 330px);pointer-events:none"><div class="ml-rhero" style="height:100%"><div class="btns" style="pointer-events:auto"><button class="ui-roundbtn" type="button" id="rp-back" aria-label="Back">' + icon('back') + '</button><span><button class="ui-roundbtn" type="button" id="rp-fav" aria-label="' + (r.fav ? 'Remove from favourites' : 'Add to favourites') + '">' + icon(r.fav ? 'starfill' : 'star') + '</button><button class="ui-roundbtn" type="button" id="rp-more" aria-label="More">' + icon('more') + '</button></span></div>' + (cr ? '<span class="credit">Photo: ' + esc(cr) + '</span>' : '') + '</div></div>';
    h += '<div class="ml-rbody"><h1>' + esc(r.t) + '</h1><div class="ml-meta">' + (r.mins ? '<span>' + icon('clock') + r.mins + ' min</span>' : '') + '<span>' + icon('people') + plural(r.serves || 1, 'serving') + ' in the recipe</span></div>';
    if (r.made && r.made.length) { var rated = r.made.filter(function (c) { return c.st; }), avg = rated.length ? rated.reduce(function (a, c) { return a + c.st; }, 0) / rated.length : 0; h += '<div class="ml-made">' + (avg ? '<span class="st">' + starTxt(avg) + '</span>' : '') + '<span>Made ' + (r.made.length === 1 ? 'once' : r.made.length + ' times') + ', last on ' + esc(parse(r.made[r.made.length - 1].d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + '</span></div>'; }
    var tg = []; (r.tags || []).forEach(function (t) { var w = { veg: 'Vegetarian', vegan: 'Vegan', pesc: 'Pescatarian', quick: 'Quick', protein: 'High protein', budget: 'Budget', family: 'Family' }[t]; if (w) tg.push(w); });
    if (tg.length) h += '<div class="ml-tags">' + tg.map(function (t) { return '<span class="ui-tag">' + t + '</span>'; }).join('') + '</div>';
    if (r.kcal) h += nutRing(r) + '<div class="ui-footnote" style="margin-top:6px;color:var(--ink3)">Per serving' + (r.lib ? '' : r.est ? ', estimated' : '') + '</div>';
    h += '<div class="ml-ract"><button class="ui-btn tinted" type="button" id="rp-plan">' + icon('calendar', 'sm') + ' Add to plan</button><button class="ui-btn tinted" type="button" id="rp-shop">' + icon('cart', 'sm') + ' Add to groceries</button></div>';
    if (r.lib && !r.saved) h += '<button class="ui-btn block" type="button" id="rp-save" style="margin-top:10px;height:48px">' + icon('add', 'sm') + ' Save to my recipes</button>';
    h += '<div class="ml-sec"><h2>Ingredients</h2><div class="ui-stepper"><button type="button" id="rp-dn" aria-label="Fewer servings">' + icon('minus', 'sm') + '</button><span class="num" style="min-width:86px">' + plural(RP.serves, 'serving') + '</span><button type="button" id="rp-up" aria-label="More servings">' + icon('add', 'sm') + '</button></div></div>';
    if (convertible(r)) h += '<div class="ml-units"><div class="ui-seg" id="rp-units"><button type="button" data-u="metric"' + (S.set.units !== 'us' ? ' class="on"' : '') + '>Metric</button><button type="button" data-u="us"' + (S.set.units === 'us' ? ' class="on"' : '') + '>US cups</button></div></div>';
    h += '<div class="ml-ing">' + (r.ing || []).map(function (i, n) { var sh = ingShow(i, k); return '<button type="button" data-got="' + n + '"' + (RP.got[n] ? ' class="on"' : '') + '><span class="c">' + icon('check') + '</span><span class="n">' + esc(sh[1]) + '</span><span class="q">' + esc(sh[0]) + '</span></button>'; }).join('') + '</div>';
    if ((r.steps || []).length) h += '<div class="ml-sec"><h2>Method</h2><button class="ml-link" type="button" id="rp-cook2">Cook mode</button></div><ol class="ml-steps">' + r.steps.map(function (s) { return '<li>' + esc(stepShow(s)) + '</li>'; }).join('') + '</ol>';
    if (r.made && r.made.length) h += '<div class="ml-sec"><h2>When you made it</h2><span class="ui-footnote">' + plural(r.made.length, 'time') + '</span></div><div class="ml-cooks">' + r.made.slice().reverse().slice(0, 5).map(function (c) { return '<div class="ml-cook"><b>' + esc(parse(c.d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })) + (c.st ? '<span>' + starTxt(c.st) + '</span>' : '') + '</b>' + (c.note ? '<p>' + esc(c.note) + '</p>' : '') + '</div>'; }).join('') + '</div>';
    if (r.note) h += '<div class="ml-sec"><h2>Notes</h2></div><div class="ml-note2">' + esc(r.note) + '</div>';
    if (r.src) h += '<div class="ui-footnote" style="margin-top:14px;color:var(--ink3)">From ' + esc(r.src) + '</div>';
    if ((r.steps || []).length) h += '<button class="ui-btn block ml-cookbtn" type="button" id="rp-cook">' + icon('play', 'sm') + ' Start cooking</button>';
    h += '<button class="ui-btn tinted block" type="button" id="rp-made" style="margin-top:10px;height:48px">' + icon('check', 'sm') + ' I made this</button>';
    h += '<div style="height:' + ((r.steps || []).length ? 24 : 60) + 'px"></div></div>';
    $('#rp-body').innerHTML = h;
    $('#rp-back').onclick = function () { UI.pop(); renderAll(); };
    $('#rp-fav').onclick = function () { setSaved(r, { fav: !r.fav }); renderRecipe(); UI.toast(r.fav ? 'Removed from favourites' : 'Added to favourites'); };
    $('#rp-more').onclick = function () { moreMenu(r); };
    $('#rp-plan').onclick = function () { openPlanSheet(r); };
    $('#rp-shop').onclick = function () { var before = clone(S.shop); addRecipeToList(r, k); UI.toast(plural((r.ing || []).length, 'ingredient') + ' added to groceries', { undo: function () { S.shop = before; save(); } }); };
    var sv = $('#rp-save'); if (sv) sv.onclick = function () { setSaved(r, {}); renderRecipe(); UI.toast('Saved to your recipes'); };
    $('#rp-made').onclick = function () { madeSheet(r); };
    $$('#rp-units [data-u]').forEach(function (b) { b.onclick = function () { S.set.units = b.getAttribute('data-u'); save(); renderRecipe(); }; });
    $('#rp-dn').onclick = function () { if (RP.serves > 1) { RP.serves--; renderRecipe(); } };
    $('#rp-up').onclick = function () { if (RP.serves < 24) { RP.serves++; renderRecipe(); } };
    $$('#rp-body [data-got]').forEach(function (b) { b.onclick = function () { var n = b.getAttribute('data-got'); RP.got[n] = !RP.got[n]; b.classList.toggle('on', !!RP.got[n]); }; });
    var ck = $('#rp-cook'), ck2 = $('#rp-cook2'), cook = function () { CK.i = 0; UI.push('ck'); renderCook(); wakeOn(); }; if (ck) ck.onclick = cook; if (ck2) ck2.onclick = cook;
    if (r.lib && !picOf(r)) wantImg(r);
  }
  function moreMenu(r) {
    var items = [];
    if (!r.lib) items.push({ i: 'edit', t: 'Edit recipe', on: function () { openEditor(r); } });
    else items.push({ i: 'edit', t: 'Make my own copy to edit', on: function () { var c = clone(r); delete c.lib; delete c.saved; c.id = uid(); c.at = Date.now(); c.src = ''; c.t = r.t; c.img = picOf(r) || ''; S.recipes.unshift(c); save(); RP.id = c.id; renderRecipe(); setTimeout(function () { openEditor(c); }, 120); } });
    items.push({ i: 'camera', t: picOf(r) && !r.lib ? 'Change photo' : 'Use my own photo', on: async function () { if (!host || typeof host.photo !== 'function') return; try { var p = await host.photo(); if (p && p.thumb) { if (r.lib) setSaved(r, { img: p.thumb }); else { var o = recipeOf(r.id); o.img = p.thumb; save(); } renderRecipe(); } } catch (e) { UI.toast('That photo didn\\'t work'); } } });
    items.push({ i: 'pen', t: r.note ? 'Edit notes' : 'Add notes', on: function () { noteSheet(r); } });
    items.push({ i: 'copy', t: 'Copy the recipe', on: function () { var k = RP.serves / (r.serves || 1); showText(r.t, r.t + '\\n' + plural(RP.serves, 'serving') + (r.mins ? ', ' + r.mins + ' min' : '') + '\\n\\nIngredients\\n' + (r.ing || []).map(function (i) { var a = amount(i, k); return '- ' + (a ? a + ' ' : '') + i.n; }).join('\\n') + '\\n\\nMethod\\n' + (r.steps || []).map(function (s, n) { return (n + 1) + '. ' + s; }).join('\\n')); } });
    items.push({ i: 'book', t: 'Cookbooks', on: function () { recipeMenu(r.id); } });
    items.push({ i: 'delete', t: r.lib ? (r.saved ? 'Remove from my recipes' : 'Hide this idea') : 'Delete recipe', danger: true, on: function () { if (r.lib && !r.saved) { UI.pop(); renderAll(); return; } delRecipe(r); if (UI.top() === 'rp') renderRecipe(); } });
    menu(r.t, items);
  }
  function noteSheet(r) {
    $('#ed-t').textContent = 'Notes';
    $('#ed-body').innerHTML = '<label class="lab" for="nt">Your notes</label><textarea class="ui-input" id="nt" rows="6" maxlength="1500" placeholder="Swaps, what worked, what to change next time">' + esc(r.note || '') + '</textarea>';
    $('#ed-save').onclick = function () { var v = $('#nt').value.trim(); if (r.lib) setSaved(r, { note: v }); else { recipeOf(r.id).note = v; save(); } UI.close('sh-ed'); renderRecipe(); };
    UI.sheet('sh-ed');
  }


  /* ---------- nutrition as a ring: calories, made of protein, carbs and fat ---------- */
  function nutRing(r) {
    var P = (r.pro || 0) * 4, C = (r.carb || 0) * 4, F = (r.fat || 0) * 9, T = P + C + F || 1, R = 42, c = 2 * Math.PI * R, off = 0;
    var arcs = [[P, '#2b8a3e'], [C, '#e8892b'], [F, '#3b6fd6']].map(function (x) { var len = x[0] / T * c, a = '<circle cx="52" cy="52" r="' + R + '" fill="none" stroke="' + x[1] + '" stroke-width="11" stroke-dasharray="' + Math.max(0, len - 2.5).toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 52 52)" stroke-linecap="round"/>'; off += len; return a; }).join('');
    return '<div class="ml-nut"><svg viewBox="0 0 104 104" role="img" aria-label="' + r.kcal + ' kcal a serving"><circle cx="52" cy="52" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="11"/>' + arcs + '<text x="52" y="52" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="800" font-size="21" fill="var(--ink)">' + r.kcal + '</text><text x="52" y="67" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="10" fill="var(--ink2)">kcal</text></svg>' +
      '<div class="lg"><div style="--c:#2b8a3e"><i></i><span>Protein</span><b>' + (r.pro || 0) + 'g</b></div><div style="--c:#e8892b"><i></i><span>Carbs</span><b>' + (r.carb || 0) + 'g</b></div><div style="--c:#3b6fd6"><i></i><span>Fat</span><b>' + (r.fat || 0) + 'g</b></div></div></div>';
  }

  /* ---------- you made it: how it went, kept with the recipe ---------- */
  var starTxt = function (n) { var w = Math.floor(n + .25), half = n - w >= .25; return '★★★★★'.slice(0, w) + (half ? '½' : '') + '☆☆☆☆☆'.slice(0, 5 - w - (half ? 1 : 0)); }; // to the nearest half: 4.5 was drawn as five
  var STARP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z" fill="currentColor"/></svg>';
  function madeSheet(r) {
    var M = { st: 0, d: today() };
    $('#md-t').textContent = r.t.length > 14 ? 'You made it' : 'You made ' + r.t.charAt(0).toLowerCase() + r.t.slice(1);
    var paint = function () {
      var note = $('#md-n') ? $('#md-n').value : '';
      $('#md-body').innerHTML = '<p style="margin:0 0 6px;text-align:center;font:600 17px/22px var(--ui-font)">How was it?</p><div class="ml-rate" id="md-r">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-st="' + n + '" class="' + (M.st >= n ? 'on' : '') + '" aria-label="' + n + ' stars">' + STARP + '</button>'; }).join('') + '</div>' +
        '<label class="lab">When</label><div class="ui-chips" id="md-d">' + [[today(), 'Today'], [addDays(today(), -1), 'Yesterday'], [addDays(today(), -2), parse(addDays(today(), -2)).toLocaleDateString('en-GB', { weekday: 'long' })]].map(function (x) { return '<button type="button" class="ui-chip' + (M.d === x[0] ? ' on' : '') + '" data-d="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<label class="lab" for="md-n">A note for next time</label><textarea class="ui-input" id="md-n" rows="3" maxlength="400" placeholder="Like: less chilli, double the sauce">' + esc(note) + '</textarea>';
      $$('#md-r [data-st]').forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-st'); M.st = M.st === n ? 0 : n; paint(); }; });
      $$('#md-d [data-d]').forEach(function (b) { b.onclick = function () { M.d = b.getAttribute('data-d'); paint(); }; });
    };
    paint();
    $('#md-save').onclick = function () {
      var c = { d: M.d, st: M.st, note: ($('#md-n').value || '').trim().slice(0, 400) }, arr = (r.made || []).slice(); arr.push(c); arr.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
      if (r.lib) setSaved(r, { made: arr }); else { var o = recipeOf(r.id); o.made = arr; save(); }
      UI.close('sh-made'); if (UI.top() === 'rp') renderRecipe(); UI.toast(arr.length === 1 ? 'Saved. Made it once' : 'Saved. Made it ' + arr.length + ' times');
    };
    UI.sheet('sh-made');
  }

  /* ---------- the screen stays on while cooking ---------- */
  var WL = null;
  function wakeOn() { try { if (navigator.wakeLock && !WL) navigator.wakeLock.request('screen').then(function (l) { WL = l; }, function () { WL = null; }); } catch (e) { WL = null; } }
  function wakeOff() { try { if (WL) WL.release(); } catch (e) { /* fine */ } WL = null; }
  /* ---------- cooking mode ---------- */
  var CK = { i: 0, timer: null, left: 0, total: 0 };
  // What a step uses. A word that only says how a thing is cut, or its colour, does not count: "chopped onion" brought in the chopped
  // tomatoes. Three-letter words do (oil, egg), and a stock, a paste or a powder is known by that word alone (22 December 2026).
  var CUTS = /^(chopped|sliced|slices|diced|cooked|grated|red|new|hot|raw|dry|big|and|the|for)$/;
  function renderCook() {
    var r = recipeOf(RP.id); if (!r) { UI.pop(); return; }
    var n = r.steps.length, i = Math.max(0, Math.min(CK.i, n - 1)), s = r.steps[i], k = RP.serves / (r.serves || 1);
    var tm = s.match(/(\\d+)\\s*(?:to\\s*\\d+\\s*)?(minutes?|mins?|hours?|hrs?|seconds?)/i), mins = tm ? (+tm[1]) * (/^h/i.test(tm[2]) ? 60 : /^s/i.test(tm[2]) ? 1 / 60 : 1) : 0;
    var used = (r.ing || []).filter(function (g) { var w = g.n.toLowerCase().split(/\\s+/).map(function (x) { return x.replace(/[^a-z\\u00c0-\\u017f'-]/g, ''); }).filter(function (x) { return x.length > 2 && !CUTS.test(x); }), l = w[w.length - 1]; if (/^(stock|paste|powder|sauce|oats)$/.test(l)) w = [l]; return w.some(function (x) { return new RegExp('\\\\b' + x.replace(/(ch|sh|x|ss|o)es$|s$/, '$1')).test(s.toLowerCase()); }); });
    var h = '<div class="ml-ck-top"><button class="ui-roundbtn" type="button" id="ck-x" aria-label="Stop cooking">' + icon('close') + '</button><b>Step ' + (i + 1) + ' of ' + n + '</b><span style="width:38px"></span></div>';
    h += '<div class="ml-ck-prog"><i style="width:' + Math.round((i + 1) / n * 100) + '%"></i></div>';
    h += '<div class="ml-ck-step"><i>' + esc(r.t) + '</i><p>' + esc(stepShow(s)) + '</p>';
    if (used.length) h += '<div class="used">' + used.map(function (g) { var sh = ingShow(g, k); return esc((sh[0] ? sh[0] + ' ' : '') + sh[1]); }).join(' · ') + '</div>';
    if (mins >= 0.5) h += '<button class="ml-timer' + (CK.timer ? ' run' : '') + '" type="button" id="ck-t">' + icon('timer') + '<span id="ck-tt">' + (CK.timer ? clock(CK.left) : 'Start a ' + (mins >= 60 && mins % 60 === 0 ? plural(mins / 60, 'hour') : Math.round(mins) + ' min') + ' timer') + '</span></button>';
    else if (CK.timer) h += '<button class="ml-timer run" type="button" id="ck-t">' + icon('timer') + '<span id="ck-tt">' + clock(CK.left) + '</span></button>';
    h += '</div><div class="ml-ck-nav"><button class="ui-btn gray" type="button" id="ck-prev"' + (i ? '' : ' disabled') + '>Back</button><button class="ui-btn" type="button" id="ck-next">' + (i < n - 1 ? 'Next step' : 'Done') + '</button></div>';
    $('#ck-body').innerHTML = h;
    $('#ck-x').onclick = function () { wakeOff(); UI.pop(); renderRecipe(); };
    $('#ck-prev').onclick = function () { if (CK.i > 0) { CK.i--; renderCook(); } };
    $('#ck-next').onclick = function () { if (CK.i < n - 1) { CK.i++; renderCook(); } else { wakeOff(); UI.pop(); renderRecipe(); setTimeout(function () { madeSheet(recipeOf(RP.id)); }, 380); } };
    var tb = $('#ck-t'); if (tb) tb.onclick = function () { if (CK.timer) { stopTimer(); renderCook(); UI.toast('Timer stopped'); } else { startTimer(Math.round(mins * 60)); renderCook(); } };
    var sx = 0, body = $('#ck-body'); body.ontouchstart = function (e) { sx = e.touches[0].clientX; }; body.ontouchend = function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 70) { if (dx < 0 && CK.i < n - 1) CK.i++; else if (dx > 0 && CK.i > 0) CK.i--; renderCook(); } };
  }
  var clock = function (s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  function startTimer(secs) {
    stopTimer(); CK.total = secs; var end = Date.now() + secs * 1000; CK.left = secs;
    CK.timer = setInterval(function () { CK.left = (end - Date.now()) / 1000; var el = $('#ck-tt'); if (el) el.textContent = clock(CK.left); if (CK.left <= 0) { stopTimer(); ding(); UI.toast('Time\\'s up'); if (UI.top() === 'ck') renderCook(); } }, 250);
  }
  function stopTimer() { if (CK.timer) clearInterval(CK.timer); CK.timer = null; }
  function ding() { try { var A = window.AudioContext || window.webkitAudioContext, a = new A(); [0, 0.35, 0.7].forEach(function (t) { var o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, a.currentTime + t); g.gain.exponentialRampToValueAtTime(0.25, a.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t + 0.3); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + 0.32); }); } catch (e) { } }

  /* ---------- adding a recipe to the plan ---------- */
  var PN = { r: null, d: null, slot: 'd', serves: 2, wk: 0 };
  function openPlanSheet(r) { PN.r = r; PN.d = today(); PN.slot = (r.tags || []).indexOf('b') >= 0 ? 'b' : (r.tags || []).indexOf('s') >= 0 && (r.tags || []).indexOf('d') < 0 ? 's' : (r.tags || []).indexOf('l') >= 0 && (r.tags || []).indexOf('d') < 0 ? 'l' : 'd'; PN.serves = UI.top() === 'rp' ? RP.serves : S.set.people; PN.wk = 0; renderPlanSheet(); UI.sheet('sh-plan'); }
  function renderPlanSheet() {
    var from = addDays(weekStart(today()), PN.wk * 7), h = '<label class="lab">' + (PN.wk ? 'Next week' : 'This week') + '</label><div class="ml-days" id="pn-days">';
    for (var i = 0; i < 7; i++) { var d = addDays(from, i); h += '<button type="button" data-d="' + d + '"' + (d === PN.d ? ' class="on"' : '') + (d < today() ? ' disabled style="opacity:.35"' : '') + '>' + esc(shortDay(d)) + '<b>' + parse(d).getDate() + '</b></button>'; }
    h += '</div><button class="ml-link" type="button" id="pn-wk" style="min-height:44px">' + (PN.wk ? 'Back to this week' : 'Next week') + '</button>';
    h += '<label class="lab">Meal</label><div class="ui-seg" id="pn-slot">' + SLOTS.map(function (s) { return '<button type="button" data-v="' + s.id + '"' + (s.id === PN.slot ? ' class="on"' : '') + '>' + s.t + '</button>'; }).join('') + '</div>';
    h += '<div class="ui-list" style="margin:18px 0 0"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Servings</span></span><div class="ui-stepper"><button type="button" id="pn-dn" aria-label="Fewer">' + icon('minus', 'sm') + '</button><span class="num" style="min-width:36px">' + PN.serves + '</span><button type="button" id="pn-up" aria-label="More">' + icon('add', 'sm') + '</button></div></div></div><div style="height:20px"></div>';
    $('#pn-body').innerHTML = h; $('#pn-t').textContent = PN.r.t;
    $$('#pn-days [data-d]').forEach(function (b) { b.onclick = function () { PN.d = b.getAttribute('data-d'); renderPlanSheet(); }; });
    $('#pn-wk').onclick = function () { PN.wk = PN.wk ? 0 : 1; PN.d = addDays(weekStart(today()), PN.wk * 7); if (PN.d < today()) PN.d = today(); renderPlanSheet(); };
    $$('#pn-slot [data-v]').forEach(function (b) { b.onclick = function () { PN.slot = b.getAttribute('data-v'); $$('#pn-slot button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $('#pn-dn').onclick = function () { if (PN.serves > 1) { PN.serves--; renderPlanSheet(); } };
    $('#pn-up').onclick = function () { if (PN.serves < 24) { PN.serves++; renderPlanSheet(); } };
    $('#pn-go').onclick = function () { addMeal(PN.d, PN.slot, PN.r, PN.serves); if (!S.set.slots[PN.slot]) { S.set.slots[PN.slot] = true; save(); } UI.close('sh-plan'); PL.from = weekStart(PN.d); PL.sel = PN.d; UI.toast(PN.r.t + ' added to ' + dayName(PN.d), { undo: function () { var l = S.plan[PN.d] || []; l.pop(); if (!l.length) delete S.plan[PN.d]; save(); renderAll(); } }); renderAll(); };
  }

  /* ---------- writing a recipe ---------- */
  var ED = null;
  function openEditor(r, draft) {
    var src = draft || r || {};
    ED = { id: r ? r.id : null, img: src.img || '', books: (r && r.books) || [], est: !!src.est };
    $('#ed-t').textContent = r ? 'Edit recipe' : 'New recipe';
    var ing = (src.ing || []).map(function (i) { var a = amount(i); return (a ? a + ' ' : '') + i.n; }).join('\\n');
    var h = (src.ai ? '<div class="hint" style="margin:2px 0 10px">Written by AI, so it can be wrong. Check it before you save.</div>' : '') + '<button class="ml-photo" type="button" id="ed-ph" style="margin-top:8px">' + (ED.img ? '<img alt="" src="' + ED.img + '">' : '<span>' + icon('camera') + 'Add a photo</span>') + '</button>';
    h += '<label class="lab" for="ed-n">Name</label><input enterkeyhint="done" class="ui-input" id="ed-n" maxlength="80" placeholder="Nan\\'s shepherd\\'s pie" value="' + esc(src.t || '') + '" autocomplete="off">';
    h += '<div class="row2"><div><label class="lab" for="ed-s">Servings</label><input enterkeyhint="done" class="ui-input" id="ed-s" type="number" inputmode="numeric" min="1" max="24" value="' + (src.serves || S.set.people) + '"></div><div><label class="lab" for="ed-m">Minutes</label><input enterkeyhint="done" class="ui-input" id="ed-m" type="number" inputmode="numeric" min="0" max="1440" placeholder="30" value="' + (src.mins || '') + '"></div></div>';
    h += '<label class="lab" for="ed-i">Ingredients</label><textarea class="ui-input" id="ed-i" rows="7" placeholder="500 g beef mince&#10;2 onions&#10;1 tbsp tomato puree">' + esc(ing) + '</textarea><div class="hint">One on each line, with the amount first.</div>';
    h += '<label class="lab" for="ed-st">Method</label><textarea class="ui-input" id="ed-st" rows="7" placeholder="Fry the onions for 5 minutes.&#10;Add the mince and brown it.">' + esc((src.steps || []).join('\\n')) + '</textarea><div class="hint">One step on each line.</div>';
    h += '<label class="lab">Calories per serving</label><div class="row2"><input enterkeyhint="done" class="ui-input" id="ed-k" type="number" inputmode="numeric" min="0" max="5000" placeholder="Optional" value="' + (src.kcal || '') + '">' + (host && typeof host.food === 'function' ? '<button class="ui-btn tinted" type="button" id="ed-est">' + icon('bolt', 'sm') + ' Work it out</button>' : '<span></span>') + '</div><div class="hint" id="ed-kh">' + (src.kcal && src.est ? 'Estimated by AI from the ingredients, so it can be wrong.' : '') + '</div>' + (host && typeof host.food === 'function' && document.documentElement.getAttribute('data-store') ? '<div class="hint">Work it out sends the ingredients and servings above to Claude, an AI made by Anthropic.</div>' : '');
    h += '<label class="lab">Good for</label><div class="ui-chips" id="ed-slots">' + SLOTS.map(function (s) { var on = (src.tags || ['d']).indexOf(s.id) >= 0; return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" data-v="' + s.id + '">' + s.t + '</button>'; }).join('') + '</div>';
    if (src.src) h += '<div class="hint" style="margin-top:14px">From ' + esc(src.src) + '</div>';
    $('#ed-body').innerHTML = h; ED.src = src.src || ''; ED.pro = src.pro || 0; ED.carb = src.carb || 0; ED.fat = src.fat || 0;
    $('#ed-ph').onclick = async function () { if (!host || typeof host.photo !== 'function') return; try { var p = await host.photo(); if (p && p.thumb) { ED.img = p.thumb; $('#ed-ph').innerHTML = '<img alt="" src="' + p.thumb + '">'; } } catch (e) { UI.toast('That photo didn\\'t work'); } };
    $$('#ed-slots [data-v]').forEach(function (b) { b.onclick = function () { b.classList.toggle('on'); }; });
    var est = $('#ed-est'); if (est) est.onclick = estimate;
    $('#ed-save').onclick = saveEditor;
    UI.sheet('sh-ed');
  }
  async function estimate() {
    var lines = $('#ed-i').value.trim(), sv = Math.max(1, +$('#ed-s').value || 1); if (!lines) { shake($('#ed-i')); UI.toast('Add the ingredients first'); return; }
    var b = $('#ed-est'); b.disabled = true; b.innerHTML = 'Working it out…';
    try {
      var a = await host.food({ text: 'A whole recipe that serves ' + sv + ': ' + lines.split('\\n').join(', ') });
      if (a && a.total && a.total.kcal) { $('#ed-k').value = Math.round(a.total.kcal / sv); ED.pro = Math.round((a.total.protein || 0) / sv); ED.carb = Math.round((a.total.carbs || 0) / sv); ED.fat = Math.round((a.total.fat || 0) / sv); ED.est = true; $('#ed-kh').textContent = 'Estimated by AI from the ingredients, so it can be wrong. Change it if you know better.'; }
      else if (a && a.no) $('#ed-kh').textContent = String(a.no);
      else UI.toast(!a && await saidNo() ? 'Nothing was worked out. Tap to try again.' : 'Couldn\\'t work it out this time');
    } catch (e) { UI.toast('Couldn\\'t work it out this time'); }
    b.disabled = false; b.innerHTML = icon('bolt', 'sm') + ' Work it out';
  }
  function saveEditor() {
    var t = $('#ed-n').value.trim(); if (!t) { shake($('#ed-n')); UI.need('#ed-n'); return; }
    var ing = $('#ed-i').value.split('\\n').map(function (x) { return x.replace(/^[-•*\\d.)\\s]+(?=\\D)/, function (m) { return /\\d/.test(m) && !/[.)]\\s*$/.test(m) ? m : ''; }).trim(); }).filter(Boolean).map(parseIng);
    var steps = $('#ed-st').value.split('\\n').map(function (x) { return x.replace(/^\\s*(\\d+[.)]|step \\d+:?)\\s*/i, '').trim(); }).filter(Boolean);
    var tags = $$('#ed-slots .on').map(function (b) { return b.getAttribute('data-v'); });
    var kc = Math.max(0, Math.round(+$('#ed-k').value || 0));
    var data = { t: t.slice(0, 80), serves: Math.max(1, Math.min(24, +$('#ed-s').value || 1)), mins: Math.max(0, Math.min(1440, +$('#ed-m').value || 0)), ing: ing, steps: steps, tags: tags.length ? tags : ['d'], kcal: kc, pro: kc ? ED.pro : 0, carb: kc ? ED.carb : 0, fat: kc ? ED.fat : 0, est: kc ? ED.est : false, img: ED.img, src: ED.src };
    if (ED.id) { var o = recipeOf(ED.id); if (o && !o.lib) Object.assign(o, data); save(); UI.close('sh-ed'); renderAll(); if (UI.top() === 'rp') renderRecipe(); UI.toast('Saved'); return; }
    var r = Object.assign({ id: uid(), at: Date.now(), alg: [], books: RC.book !== 'all' && RC.book !== 'fav' ? [RC.book] : [], fav: false, note: '' }, data);
    S.recipes.unshift(r); save(); UI.close('sh-ed'); if (UI.top() !== 'rc') { UI.show('rc'); } renderAll(); setTimeout(function () { openRecipe(r.id); }, 280);
  }
  function openPaste() {
    $('#ps-body').innerHTML = '<div class="ml-f"><label class="lab" for="ps-x">The recipe</label><textarea class="ui-input" id="ps-x" rows="12" style="min-height:260px" placeholder="Paste the whole recipe here: from a website, a message, or the caption under a video."></textarea><div class="hint">Claude, an AI, turns it into ingredients and steps. It can be wrong, so check them before you save. Only the text you paste is sent.</div></div>';
    $('#ps-go').onclick = async function () {
      var x = $('#ps-x').value.trim(); if (x.length < 20) { shake($('#ps-x')); return; }
      $('#ps-body').innerHTML = '<div class="ml-busy"><i></i>Reading the recipe…</div>';
      var d = await readRecipe(x, null); UI.close('sh-paste');
      setTimeout(function () { if (d && d.t) openEditor(null, d); else UI.toast(d && d.no || (d ? 'Couldn\\'t find a recipe in that. Try typing it in.' : 'Nothing was read. Try again, or type it in.'), { ms: 5000 }); }, 300);
    };
    UI.sheet('sh-paste'); setTimeout(function () { var t = $('#ps-x'); if (t) t.focus(); }, 300);
  }
  async function snapRecipe() {
    if (!host || typeof host.photo !== 'function') return;
    var p = null; try { p = await host.photo(); } catch (e) { p = null; } if (!p) return;
    $('#ps-body').innerHTML = '<div class="ml-busy"><i></i>Reading the recipe…</div>'; $('#ps-go').onclick = null; UI.sheet('sh-paste');
    var d = await readRecipe('', p); UI.close('sh-paste');
    setTimeout(function () { if (d && d.t) openEditor(null, d); else UI.toast(d && d.no || (d ? 'Couldn\\'t find a recipe in that photo' : 'Nothing was read. Try again, or type it in.'), { ms: 5000 }); }, 300);
  }
  // One of the phone's own jobs (22 December 2026): what they pasted, or the photo they took, and nothing else. Gives the recipe;
  // {} when there is none in it; {no: a sentence} when it is not answered; null when nothing came back.
  async function readRecipe(text, photo) {
    try {
      var j = await host.ai(text.slice(0, 6000), { job: 'recipe', photo: photo || undefined });
      if (!j || typeof j !== 'object') return null;
      if (j.no) return { no: String(j.no) };
      if (!j.title || !Array.isArray(j.ingredients) || !j.ingredients.length) return {};
      var meal = { breakfast: 'b', lunch: 'l', dinner: 'd', snack: 's' }[String(j.meal || '').toLowerCase()] || 'd';
      return { ai: true, t: String(j.title).slice(0, 80), serves: Math.max(1, Math.min(24, +j.serves || S.set.people)), mins: Math.max(0, Math.min(1440, +j.minutes || 0)), ing: j.ingredients.slice(0, 60).map(function (x) { return parseIng(String(x)); }), steps: (j.steps || []).slice(0, 40).map(String), tags: [meal], src: String(j.source || '').slice(0, 80) };
    } catch (e) { return null; }
  }

  /* ---------- Groceries ---------- */
  var GR = { showDone: false };
  function renderGroceries() {
    var left = S.shop.filter(function (x) { return !x.done; }), got = S.shop.filter(function (x) { return x.done; }), h = '';
    h += '<div class="ml-top"><div><h1>Groceries</h1>' + (S.shop.length ? '<small class="num">' + (left.length ? plural(left.length, 'item') + ' to get' : 'All in the basket') + '</small>' : '') + '</div><div class="ml-acts">' + (S.shop.length ? '<button class="ui-roundbtn" type="button" id="gr-more" aria-label="More">' + icon('more') + '</button>' : '') + '</div></div>';
    h += '<div class="ml-add"><span>' + icon('add') + '</span><input id="gr-in" placeholder="Add an item, like 6 eggs" autocomplete="off" enterkeyhint="done" maxlength="60"><button type="button" id="gr-go" disabled>Add</button></div>';
    var froms = []; left.forEach(function (x) { x.from.forEach(function (f) { if (froms.indexOf(f) < 0) froms.push(f); }); });
    if (froms.length) h += '<div class="ml-fromr" aria-label="Recipes on the list">' + froms.map(function (f, i) { return '<span><em>' + esc(f) + '</em><button type="button" data-fr="' + i + '" aria-label="Take ' + esc(f) + ' off the list">' + icon('close') + '</button></span>'; }).join('') + '</div>';
    var from = weekStart(today()), w = weekRecipes(from).filter(function (x) { return !x.m.listed; });
    if (w.length) h += '<button class="ml-fromplan" type="button" id="gr-plan"><span class="ic">' + icon('calendar') + '</span><span><b>Add this week\\'s meals</b><small>' + plural(w.length, 'meal') + ' from your plan, with the amounts added up</small></span></button>';
    if (!S.shop.length) {
      h += '<div class="ml-empty">' + ART_CART + '<h2>Your list is empty</h2><p>Add meals to your plan and the ingredients land here, sorted by aisle.</p>' + (w.length ? '' : '<button class="ui-btn" type="button" id="gr-toplan">Plan some meals</button>') + '</div>';
    } else {
      AISLES.forEach(function (a) {
        var its = left.filter(function (x) { return x.a === a.id; }); if (!its.length) return;
        h += '<div class="ml-aisle"><span class="ic" style="background:' + a.c + '">' + icon(a.i) + '</span><h3>' + a.t + '</h3><span class="num">' + its.length + '</span></div><div class="ml-gl">' + its.map(itemRow).join('') + '</div>';
      });
      if (got.length) {
        h += '<div class="ml-aisle"><span class="ic" style="background:var(--ink3)">' + icon('check') + '</span><h3>In the basket</h3><button class="ml-link" type="button" id="gr-sd">' + (GR.showDone ? 'Hide' : 'Show ' + got.length) + '</button></div>';
        if (GR.showDone) h += '<div class="ml-gl">' + got.map(itemRow).join('') + '</div><div style="padding:12px var(--side) 0"><button class="ui-btn gray block" type="button" id="gr-clear" style="height:46px">Clear the basket</button></div>';
      }
    }
    $('#gr-body').innerHTML = h;
    var inp = $('#gr-in'), go = $('#gr-go');
    inp.oninput = function () { go.disabled = !inp.value.trim(); };
    var add = function () { var v = inp.value.trim(); if (!v) return; var p = parseItem(v); addItem(p.n.charAt(0).toUpperCase() + p.n.slice(1), p.q, p.u, '', true); save(); renderGroceries(); setTimeout(function () { var i2 = $('#gr-in'); if (i2) i2.focus(); }, 30); };
    go.onclick = add; inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); add(); } };
    var gp = $('#gr-plan'); if (gp) gp.onclick = function () { PL.from = from; shopWeek(); renderGroceries(); };
    $$('#gr-body [data-fr]').forEach(function (b) { b.onclick = function () { var f = froms[+b.getAttribute('data-fr')], was = clone(S.shop); S.shop = S.shop.filter(function (x) { if (x.done || x.from.indexOf(f) < 0) return true; if (x.from.length === 1) return false; x.from = x.from.filter(function (y) { return y !== f; }); return true; }); save(); renderGroceries(); UI.toast(f + ' taken off the list', { undo: function () { S.shop = was; save(); renderGroceries(); } }); }; });
    var tp = $('#gr-toplan'); if (tp) tp.onclick = function () { tab('pl'); };
    var sd = $('#gr-sd'); if (sd) sd.onclick = function () { GR.showDone = !GR.showDone; renderGroceries(); };
    var cl = $('#gr-clear'); if (cl) cl.onclick = function () { var was = clone(S.shop); S.shop = S.shop.filter(function (x) { return !x.done; }); save(); renderGroceries(); UI.toast('Basket cleared', { undo: function () { S.shop = was; save(); renderGroceries(); } }); };
    var mo = $('#gr-more'); if (mo) mo.onclick = function () {
      menu('Groceries', [
        { i: 'copy', t: 'Copy the list', sub: 'To send or paste anywhere', on: function () { showText('Shopping list', AISLES.map(function (a) { var its = left.filter(function (x) { return x.a === a.id; }); return its.length ? a.t + '\\n' + its.map(function (x) { var q = x.u ? amount(x) : x.q == null ? '' : String(Math.max(1, Math.ceil(x.q - 0.05))); return '- ' + x.n.charAt(0).toUpperCase() + x.n.slice(1) + (q ? ', ' + q : ''); }).join('\\n') : ''; }).filter(Boolean).join('\\n\\n')); } },
        { i: 'check', t: 'Tick everything', on: function () { S.shop.forEach(function (x) { x.done = true; }); save(); renderGroceries(); } },
        { i: 'delete', t: 'Clear the whole list', danger: true, on: function () { var was = clone(S.shop); S.shop = []; save(); renderGroceries(); UI.toast('List cleared', { undo: function () { S.shop = was; save(); renderGroceries(); } }); } }
      ]);
    };
    $$('#gr-body .ui-swipe').forEach(function (w) {
      var id = w.getAttribute('data-it');
      UI.swipeRow(w, function () { var i = S.shop.findIndex(function (x) { return x.id === id; }), o = S.shop[i]; S.shop.splice(i, 1); save(); renderGroceries(); UI.toast('Removed', { undo: function () { S.shop.splice(i, 0, o); save(); renderGroceries(); } }); });
      w.querySelector('.ml-gi').onclick = function () { var it = S.shop.filter(function (x) { return x.id === id; })[0]; if (!it) return; it.done = !it.done; save(); var row = w.querySelector('.ml-gi'); row.classList.toggle('on', it.done); setTimeout(renderGroceries, 380); };
    });
  }
  function itemRow(x) {
    var q = x.u ? amount(x) : x.q == null ? '' : String(Math.max(1, Math.ceil(x.q - 0.05))), f = x.from.length ? 'For ' + x.from.slice(0, 2).join(', ') + (x.from.length > 2 ? ' and ' + (x.from.length - 2) + ' more' : '') : '';
    return '<div class="ui-swipe" data-it="' + x.id + '"><button class="ui-swipe-act" type="button" aria-label="Delete">' + icon('delete') + '</button><div class="ui-swipe-row"><button type="button" class="ml-gi' + (x.done ? ' on' : '') + '" role="checkbox" aria-checked="' + (x.done ? 'true' : 'false') + '"><span class="c">' + icon('check') + '</span><span style="min-width:0"><span class="n">' + esc(x.n.charAt(0).toUpperCase() + x.n.slice(1)) + '</span>' + (f ? '<span class="f">' + esc(f) + '</span>' : '') + '</span><span class="q">' + esc(q) + '</span></button></div></div>';
  }
  function showText(title, text) { $('#tx-t').textContent = title; $('#tx-text').value = text; $('#tx-copy').textContent = 'Copy'; $('#tx-copy').onclick = function () { var t = $('#tx-text'); t.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(function () { $('#tx-copy').textContent = 'Copied'; }, function () { if (ok) $('#tx-copy').textContent = 'Copied'; }); else if (ok) $('#tx-copy').textContent = 'Copied'; }; UI.sheet('sh-text'); }

  /* ---------- Settings ---------- */
  var AVOID = [['nuts', 'Nuts'], ['gluten', 'Gluten'], ['dairy', 'Dairy'], ['egg', 'Eggs'], ['fish', 'Fish'], ['shellfish', 'Shellfish'], ['pork', 'Pork']];
  function renderSet() {
    var s = S.set, h = '<div class="ml-top" style="padding-top:4px"><div><h1>Settings</h1></div></div><div style="height:8px"></div>';
    h += '<div class="ui-section"><div class="ui-section-head"><h3 class="ml-seth">Cooking for</h3></div><div class="ui-list"><div class="ui-row"><span class="ui-row-icon">' + icon('people') + '</span><span class="ui-row-main"><span class="ui-row-title">People</span><span class="ui-row-sub">Servings for new meals in your plan</span></span><div class="ui-stepper"><button type="button" id="s-pd" aria-label="Fewer">' + icon('minus', 'sm') + '</button><span class="num" style="min-width:28px">' + s.people + '</span><button type="button" id="s-pu" aria-label="More">' + icon('add', 'sm') + '</button></div></div></div></div>';
    h += '<div class="ui-section"><div class="ui-section-head"><h3 class="ml-seth">How you eat</h3></div><div style="padding:0 var(--side)"><div class="ui-seg" id="s-diet">' + [['any', 'Anything'], ['veg', 'Veggie'], ['vegan', 'Vegan'], ['pesc', 'Pescatarian']].map(function (d) { return '<button type="button" data-v="' + d[0] + '"' + (s.diet === d[0] ? ' class="on"' : '') + '>' + d[1] + '</button>'; }).join('') + '</div></div>';
    h += '<div class="ui-section-head" style="margin-top:18px"><h3 class="ml-seth">Leave out</h3></div><div class="ui-chips" id="s-avoid" style="padding:0 var(--side)">' + AVOID.map(function (a) { return '<button class="ui-chip' + (s.avoid.indexOf(a[0]) >= 0 ? ' on' : '') + '" type="button" data-v="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div><div class="ui-section-foot ui-footnote">Ideas and Fill my week only suggest recipes that fit. Always check labels yourself if you have an allergy.</div></div>';
    h += '<div class="ui-section"><div class="ui-section-head"><h3 class="ml-seth">Meals in my plan</h3></div><div class="ui-list">' + SLOTS.map(function (x) { return '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">' + x.t + '</span></span><button class="ui-switch" type="button" role="switch" data-slot="' + x.id + '" aria-label="' + x.t + '"></button></div>'; }).join('') + '</div></div>';
    h += '<div class="ui-section"><div class="ui-list"><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Show calories</span></span><button class="ui-switch" type="button" role="switch" id="s-kc" aria-label="Show calories"></button></div><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Week starts on</span></span><div class="ui-seg" id="s-wk" style="width:170px"><button type="button" data-v="1"' + (s.week !== 7 ? ' class="on"' : '') + '>Monday</button><button type="button" data-v="7"' + (s.week === 7 ? ' class="on"' : '') + '>Sunday</button></div></div></div></div>';
    h += '<div class="ui-section"><div class="ui-list"><button class="ui-row" type="button" id="s-copy"><span class="ui-row-icon">' + icon('copy') + '</span><span class="ui-row-main"><span class="ui-row-title">Copy this week\\'s plan</span></span></button></div></div>';
    h += '<div class="ui-section"><div class="ui-list"><button class="ui-row" type="button" id="s-del"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button></div></div>';
    $('#set-body').innerHTML = h;
    $('#s-pd').onclick = function () { if (s.people > 1) { s.people--; save(); renderSet(); } };
    $('#s-pu').onclick = function () { if (s.people < 12) { s.people++; save(); renderSet(); } };
    $$('#s-diet [data-v]').forEach(function (b) { b.onclick = function () { s.diet = b.getAttribute('data-v'); save(); renderSet(); }; });
    $$('#s-avoid [data-v]').forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-v'), i = s.avoid.indexOf(v); if (i >= 0) s.avoid.splice(i, 1); else s.avoid.push(v); save(); b.classList.toggle('on', i < 0); }; });
    $$('#set-body [data-slot]').forEach(function (b) { var k = b.getAttribute('data-slot'); UI.sw(b, !!s.slots[k]); b.onclick = function () { var on = !s.slots[k]; if (!on && shownSlots().length === 1) { UI.toast('Keep at least one meal'); return; } s.slots[k] = on; UI.sw(b, on); save(); }; });
    var kc = $('#s-kc'); UI.sw(kc, s.kcal); kc.onclick = function () { s.kcal = !s.kcal; UI.sw(kc, s.kcal); save(); };
    $$('#s-wk [data-v]').forEach(function (b) { b.onclick = function () { s.week = +b.getAttribute('data-v'); PL.from = null; save(); renderSet(); }; });
    $('#s-copy').onclick = function () { var from = weekStart(today()), out = []; for (var i = 0; i < 7; i++) { var d = addDays(from, i), its = dayItems(d); if (!its.length) continue; out.push(dayName(d) + ', ' + dateTxt(d) + '\\n' + SLOTS.map(function (x) { return its.filter(function (m) { return m.slot === x.id; }).map(function (m) { var r = recipeOf(m.r); return '- ' + x.t + ': ' + (r ? r.t : m.t); }).join('\\n'); }).filter(Boolean).join('\\n')); } showText('This week', out.join('\\n\\n') || 'Nothing planned this week yet.'); };
    $('#s-del').onclick = function () { menu('Delete everything?', [{ i: 'delete', t: 'Delete your recipes, plan and list', danger: true, on: function () { var was = clone(S); S.recipes = []; S.saved = {}; S.books = []; S.plan = {}; S.shop = []; save(); UI.pop(); renderAll(); UI.toast('Everything deleted', { undo: function () { S = was; save(); renderAll(); } }); } }]); };
  }

  /* ---------- bringing recipes in ---------- */
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0;
    lists.forEach(function (l) {
      (l && l.rows || []).forEach(function (row) {
        var pick = function (re) { for (var k in row) if (re.test(k) && row[k] != null && row[k] !== '') return row[k]; return ''; };
        var t = String(pick(/name|title|recipe|dish/i) || '').trim(); if (!t) return;
        var ing = String(pick(/ingredient/i) || '').split(/\\n|;|\\s\\|\\s/).map(function (x) { return x.trim(); }).filter(Boolean).map(parseIng);
        var steps = String(pick(/step|method|instruction|direction/i) || '').split(/\\n|\\s\\|\\s/).map(function (x) { return x.replace(/^\\s*\\d+[.)]\\s*/, '').trim(); }).filter(Boolean);
        S.recipes.push({ id: uid(), t: t.slice(0, 80), serves: Math.max(1, +pick(/serv|portion|yield/i) || S.set.people), mins: Math.max(0, +pick(/min|time/i) || 0), ing: ing, steps: steps, tags: ['d'], kcal: Math.max(0, +pick(/cal/i) || 0), pro: 0, carb: 0, fat: 0, alg: [], books: [], fav: false, note: String(pick(/note/i) || '').slice(0, 1500), img: '', src: '', at: Date.now() + n });
        n++;
      });
    });
    if (n) setTimeout(function () { UI.toast(plural(n, 'recipe') + ' brought in'); }, 600);
  }

  /* ---------- example week, only for a preview ---------- */
  function demo() {
    var t = today(), from = weekStart(t);
    ['bolognese', 'tikka', 'salmon', 'porridge', 'caesar', 'pesto', 'shakshuka', 'thai'].forEach(function (k, i) { S.saved[k] = { at: Date.now() - i * 1000, fav: i < 3, books: [] }; });
    var wk = S.books[0] ? S.books[0].id : (S.books.push({ id: uid(), name: 'Weeknight dinners' }), S.books[0].id); S.saved.pesto.books = [wk]; S.saved.salmon.books = [wk];
    S.saved.bolognese = Object.assign(S.saved.bolognese || { at: Date.now(), fav: true, books: [] }, { made: [{ d: addDays(today(), -12), st: 4, note: 'A splash of milk at the end made it' }, { d: addDays(today(), -3), st: 5, note: '' }] });
    S.recipes.push({ id: uid(), t: 'Nan\\'s shepherd\\'s pie', serves: 4, mins: 75, ing: ['500 g lamb mince', '2 onions', '2 carrots', '1 tbsp tomato puree', '400 ml lamb stock', '1 tbsp Worcestershire sauce', '1 kg potatoes', '50 g butter', '60 ml milk'].map(parseIng), steps: ['Brown the mince, then add the chopped onions and carrots for 8 minutes.', 'Stir in the puree, stock and Worcestershire sauce and simmer for 25 minutes.', 'Boil the potatoes for 15 minutes, drain and mash with the butter and milk.', 'Spoon the mince into a dish, top with the mash and bake at 200C for 25 minutes until golden.'], tags: ['d'], kcal: 610, pro: 32, carb: 52, fat: 30, alg: ['dairy'], books: [wk], fav: true, note: 'Nan always added a pinch of nutmeg to the mash.', img: '', src: '', at: Date.now() + 5000 });
    var put = function (d, slot, k, done) { (S.plan[d] = S.plan[d] || []).push({ id: uid(), slot: slot, r: 'L:' + k, t: '', serves: 2, done: !!done }); };
    var di = isoDay(t) - (S.set.week === 7 ? 0 : 1);
    var plan = [['porridge', 'caesar', 'bolognese'], ['oats', 'greek', 'tikka'], ['eggs', 'lentil', 'salmon'], ['porridge', 'tuna', 'pesto'], ['avotoast', 'caesar', 'thai'], ['pancakes', null, 'fajitas'], ['shakshuka', 'jacket', 'traybake']];
    plan.forEach(function (p, i) { var d = addDays(from, i); if (p[0]) put(d, 'b', p[0], d < t); if (p[1]) put(d, 'l', p[1], d < t); if (p[2]) put(d, 'd', p[2], d < t); });
    (S.plan[addDays(from, 5)] = S.plan[addDays(from, 5)] || []).push({ id: uid(), slot: 'l', r: null, t: 'Eating out', serves: 0, done: false });
    weekRecipes(from).slice(0, 9).forEach(function (x) { addRecipeToList(x.r, x.k); x.m.listed = true; });
    S.shop.slice(0, 5).forEach(function (x) { x.done = true; });
    addItem('Coffee', null, '', '', true); addItem('Kitchen roll', null, '', '', true);
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.recipes.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  function renderAll() {
    var t = UI.top();
    if (t === 'pl') renderPlan(); else if (t === 'rc') renderRecipes(); else if (t === 'gr') renderGroceries(); else if (t === 'dc') renderDiscover(); else if (t === 'rp') renderRecipe(); else if (t === 'set') renderSet();
  }
  function tab(to) {
    if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    UI.show(to); renderAll();
  }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-back]').forEach(function (b) { b.innerHTML = icon('back'); b.setAttribute('aria-label', 'Back'); b.onclick = function () { UI.pop(); renderAll(); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-tab')); }; });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); PL.from = null; PL.sel = null; } renderAll(); });
  UI.show('pl'); renderPlan();
})();
<\/script>
</body>
</html>
`;export{e as default};