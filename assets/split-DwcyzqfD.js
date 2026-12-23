var e=`<!doctype html>
<!-- NAME: Split
IDEA: Share costs with flatmates, friends, a partner or on a trip: who paid for what, split equally or any way you like, costs abroad in their own currency, who owes who in every group and with every friend, and settling up in as few payments as possible.
SHORT: Who owes who, sorted
PALETTE: #f2f6f4, #12a37f, #ffffff, #14211d, #f08c2e
MODEL: Splitwise, tricount, Splid, Settle Up, Splitser, Kittysplit -->
<html lang="en" data-seed="#12a37f" data-mood="light" data-corners="soft" data-density="regular" data-setlook="band" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f2f6f4">
<title>Split</title>
<script type="application/json" id="ui-features">
[
{
"id": "friends",
"label": "Friends",
"say": "What you and each person owe, across every group",
"icon": "people",
"hide": "[data-tab=fr]"
},
{
"id": "tot",
"label": "Totals and charts",
"say": "What each group spent on what, month by month, and who paid",
"icon": "chart",
"hide": "#g-view [data-v=tot]"
},
{
"id": "shares",
"label": "Uneven splits",
"say": "Split by amounts, shares or percentages, and several people paying",
"icon": "sliders",
"hide": "[data-m=ex], [data-m=sh], [data-m=pc], #x-multi"
},
{
"id": "fx",
"label": "Other currencies",
"say": "Costs abroad turned into your money at the day's rate",
"icon": "globe",
"hide": "#x-fxw"
},
{
"id": "photo",
"label": "Receipt photos",
"say": "A photo of the receipt on any cost",
"icon": "camera",
"hide": "#x-photow"
},
{
"id": "repeat",
"label": "Costs that repeat",
"say": "Rent, bills and subscriptions added by themselves",
"icon": "repeat",
"hide": "#x-repw"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --owed: #128a64; --owe: #d9480f; --lift: 0 1px 2px rgba(20, 33, 29, .05), 0 10px 24px rgba(20, 33, 29, .06); --mixk: #000; --deep: 72%; }
html[data-dark] { --owed: #3ecf9b; --owe: #ff8c55; --lift: 0 0 0 .5px var(--line); --mixk: #fff; --deep: 60%; }
.bl-in { max-width: 720px; margin: 0 auto; }
.bl-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.bl-top h1 { margin: 0; }
.pos { color: var(--owed); }
.neg { color: var(--owe); }
.zero { color: var(--ink3); }
.bl-sec { margin-top: 24px; }
.bl-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin-bottom: 10px; }
.bl-sh h2 { margin: 0; font: 700 20px/25px var(--ui-font); letter-spacing: -0.01em; }
.bl-sh span, .bl-sh .lnk { font: 500 15px/20px var(--ui-font); color: var(--ink2); white-space: nowrap; }
.bl-sh .lnk { color: var(--accent); font-weight: 600; }
.bl-box { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.bl-note { padding: 10px var(--side) 0; margin: 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }

/* the overall card on Groups and Friends */
.bl-hero { position: relative; margin: 14px var(--side) 0; padding: 18px 18px 16px; border-radius: 26px; background: linear-gradient(150deg, color-mix(in srgb, var(--accent) 86%, #000) 0%, color-mix(in srgb, var(--accent) 100%, #fff 0%) 100%); color: #fff; overflow: hidden; }
.bl-hero.owe { background: linear-gradient(150deg, #a8410f 0%, #e0601e 100%); }
.bl-hero.even { background: linear-gradient(150deg, #22302b 0%, #3a4a44 100%); }
.bl-hero .pat { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .16; pointer-events: none; }
.bl-hero .art { position: absolute; right: 10px; top: 10px; width: 96px; height: 96px; pointer-events: none; }
.bl-hero small { position: relative; display: block; font: 600 15px/20px var(--ui-font); opacity: .9; }
.bl-hero b { position: relative; display: block; margin-top: 2px; font: 800 38px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.bl-hero .two { position: relative; display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
.bl-hero .two span { display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 14px; background: rgba(255, 255, 255, .16); font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.bl-hero .two svg { width: 15px; height: 15px; }
.bl-hero .btns { position: relative; display: flex; gap: 8px; margin-top: 14px; }
.bl-hero .btns button { flex: 1; height: 42px; border-radius: 21px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; background: #fff; color: #14211d; font: 700 15px/1 var(--ui-font); }
.bl-hero .btns button.ghost { background: rgba(255, 255, 255, .18); color: #fff; }
.bl-hero .btns button svg { width: 18px; height: 18px; }
.bl-hero .btns button:active { transform: scale(.97); }

/* filters */
.bl-fil { display: flex; gap: 8px; padding: 14px var(--side) 0; overflow-x: auto; scrollbar-width: none; }
.bl-fil::-webkit-scrollbar { display: none; }
.bl-fil button { flex: none; height: 34px; padding: 0 14px; border-radius: 17px; background: var(--fill); font: 600 14px/1 var(--ui-font); color: var(--ink); }
.bl-fil button.on { background: var(--ink); color: var(--bg); }

/* a group's card */
.bl-list { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.bl-grp { --c: #12a37f; display: flex; align-items: flex-start; gap: 12px; width: 100%; padding: 14px; border-radius: 22px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); transition: transform var(--t-tick) var(--ease); }
.bl-grp:active { transform: scale(.985); }
.bl-pic { position: relative; width: 56px; height: 56px; border-radius: 18px; flex: none; display: grid; place-items: center; background: var(--c); color: #fff; overflow: hidden; }
.bl-pic::before { content: ''; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255, 255, 255, .22), rgba(255, 255, 255, 0) 55%); }
.bl-pic svg { position: relative; width: 28px; height: 28px; }
.bl-pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.bl-grp .m { flex: 1; min-width: 0; }
.bl-grp .m > b { display: block; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-grp .m > small { display: block; margin-top: 1px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bl-lines { margin-top: 6px; display: grid; gap: 2px; }
.bl-lines span { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-lines span b { font-weight: 700; font-variant-numeric: tabular-nums; }
.bl-amt { text-align: right; flex: none; }
.bl-amt small { display: block; font: 600 12px/16px var(--ui-font); }
.bl-amt b { display: block; font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.bl-fold { display: flex; align-items: center; gap: 10px; width: calc(100% - 2 * var(--side)); margin: 14px var(--side) 0; padding: 12px 14px; border-radius: 16px; background: var(--fill); color: var(--ink2); font: 600 15px/20px var(--ui-font); text-align: left; }
.bl-fold svg { width: 18px; height: 18px; margin-left: auto; transition: transform var(--t-tick) var(--ease); }
.bl-fold.open svg { transform: rotate(90deg); }

/* first open */
.bl-first { margin: 18px var(--side) 0; padding: 22px 20px 20px; border-radius: 26px; background: var(--surface); box-shadow: var(--lift); text-align: center; }
.bl-first > svg { width: 210px; height: 140px; display: block; margin: 0 auto 6px; }
.bl-first b { display: block; font: 800 24px/29px var(--ui-display); letter-spacing: -0.02em; }
.bl-first p { margin: 6px 0 16px; font: 400 16px/22px var(--ui-font); color: var(--ink2); }
.bl-starts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.bl-start { --c: #12a37f; display: flex; align-items: center; gap: 10px; padding: 12px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); text-align: left; color: var(--ink); font: 600 15px/19px var(--ui-font); }
.bl-start .bl-pic { width: 42px; height: 42px; border-radius: 14px; }
.bl-start .bl-pic svg { width: 22px; height: 22px; }
.bl-how { margin: 26px var(--side) 0; }
.bl-how h2 { margin: 0 0 6px; font: 700 20px/25px var(--ui-font); }
.bl-how .row { display: flex; align-items: center; gap: 14px; padding: 10px 0; }
.bl-how .ic { width: 46px; height: 46px; flex: none; border-radius: 15px; display: grid; place-items: center; color: var(--c); background: color-mix(in srgb, var(--c) 15%, var(--surface)); }
.bl-how .ic svg { width: 24px; height: 24px; }
.bl-how b { display: block; font: 600 17px/22px var(--ui-font); }
.bl-how small { display: block; margin-top: 2px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }

/* avatars */
.bl-av { --c: #12a37f; width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--c); color: #fff; font: 700 16px/1 var(--ui-font); position: relative; }
.bl-av.sm { width: 28px; height: 28px; font-size: 12px; }
.bl-av.lg { width: 72px; height: 72px; font-size: 30px; box-shadow: 0 0 0 4px var(--surface); }
.bl-av.me { background: var(--ink); color: var(--bg); }
.bl-avs { display: flex; }
.bl-avs .bl-av { box-shadow: 0 0 0 2px var(--c2, var(--surface)); }
.bl-avs .bl-av + .bl-av { margin-left: -8px; }

/* friends */
.bl-fr { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; color: var(--ink); background: var(--surface); }
.bl-fr + .bl-fr { box-shadow: inset 0 .5px 0 var(--line); }
.bl-fr .m { flex: 1; min-width: 0; }
.bl-fr .m b { display: block; font: 600 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-fr .m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* a group's page and a friend's page */
.bl-gband { --c: #12a37f; position: relative; height: calc(var(--safe-top) + 150px); background: var(--c); overflow: hidden; }
.bl-gband .pat { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .2; }
.bl-gband > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.bl-gband.ph::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, .34), rgba(0, 0, 0, .08) 55%, rgba(0, 0, 0, .18)); }
.bl-gtop { position: absolute; z-index: 2; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; padding: calc(var(--safe-top) + 10px) var(--side) 0; }
.bl-glass { height: 40px; min-width: 40px; padding: 0 12px; border-radius: 20px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; background: rgba(0, 0, 0, .2); color: #fff; font: 600 16px/1 var(--ui-font); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.bl-glass.round { width: 40px; padding: 0; }
.bl-glass svg.ui-i { width: 22px; height: 22px; }
.bl-glass:active { transform: scale(.94); }
.bl-ghead { position: relative; margin-top: -38px; padding: 0 var(--side); }
.bl-ghead .bl-pic { width: 76px; height: 76px; border-radius: 24px; box-shadow: 0 0 0 4px var(--bg); }
.bl-ghead .bl-pic svg { width: 38px; height: 38px; }
.bl-ghead h1 { margin: 12px 0 0; font: 800 28px/33px var(--ui-display); letter-spacing: -0.025em; overflow-wrap: anywhere; }
.bl-ghead .who { margin-top: 4px; display: flex; align-items: center; gap: 8px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bl-you { margin-top: 12px; font: 600 17px/22px var(--ui-font); }
.bl-you b { font-variant-numeric: tabular-nums; }
.bl-you .ln { display: block; margin-top: 4px; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.bl-pills { display: flex; gap: 8px; padding: 14px var(--side) 0; overflow-x: auto; scrollbar-width: none; }
.bl-pills::-webkit-scrollbar { display: none; }
.bl-pills button { flex: 1 1 auto; justify-content: center; white-space: nowrap; height: 38px; padding: 0 12px; border-radius: 19px; display: inline-flex; align-items: center; gap: 6px; background: var(--surface); box-shadow: var(--lift); color: var(--ink); font: 600 15px/1 var(--ui-font); }
.bl-pills button.main { background: var(--owe); color: #fff; box-shadow: none; }
.bl-pills button.main.ok { background: var(--accent); color: var(--accent-ink); }
.bl-pills button svg { width: 17px; height: 17px; }
.bl-pills button:active { transform: scale(.96); }
/* on a narrower phone the three buttons still share one line */
@media (max-width: 380px) { .bl-pills { gap: 6px; } .bl-pills button { padding: 0 10px; gap: 5px; font-size: 14px; } }
.bl-views { margin: 18px var(--side) 0; }

/* spending */
.bl-find { margin: 14px var(--side) 0; }
.bl-month { display: flex; justify-content: space-between; gap: 10px; padding: 0 var(--side); margin: 20px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bl-month b { font-variant-numeric: tabular-nums; }
.bl-exp { display: flex; align-items: center; gap: 12px; width: 100%; padding: 11px 14px; text-align: left; color: var(--ink); background: var(--surface); }
.bl-rows > * + * { box-shadow: inset 0 .5px 0 var(--line); }
.bl-exp .day { width: 30px; text-align: center; flex: none; font: 600 11px/13px var(--ui-font); color: var(--ink2); text-transform: none; }
.bl-exp .day b { display: block; font: 700 18px/20px var(--ui-font); color: var(--ink); }
.bl-cat { --cc: #12a37f; position: relative; width: 42px; height: 42px; border-radius: 13px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--cc) 15%, var(--surface)); color: var(--cc); }
.bl-cat svg { width: 22px; height: 22px; }
.bl-cat img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: inherit; }
.bl-cat .rp { position: absolute; right: -4px; bottom: -4px; width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink2); box-shadow: 0 0 0 .5px var(--line); }
.bl-cat .rp svg { width: 11px; height: 11px; }
.bl-exp .m { flex: 1; min-width: 0; }
.bl-exp .m b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-exp .m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-reps { margin: 16px var(--side) 0; border-radius: 18px; background: color-mix(in srgb, var(--accent) 9%, var(--surface)); overflow: hidden; }
.bl-rep { display: flex; align-items: center; gap: 12px; padding: 12px 14px; }
.bl-rep + .bl-rep { box-shadow: inset 0 .5px 0 var(--line); }
.bl-rep .m { flex: 1; min-width: 0; }
.bl-rep .m b { display: block; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-rep .m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.bl-rep button { flex: none; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--surface); color: var(--ink); font: 600 14px/1 var(--ui-font); }

/* balances */
.bl-up { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: var(--surface); }
.bl-up .arrow { display: flex; align-items: center; gap: 4px; flex: none; color: var(--ink3); }
.bl-up .arrow svg { width: 16px; height: 16px; }
.bl-up .m { flex: 1; min-width: 0; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.bl-up .m b { display: block; font: 700 17px/22px var(--ui-font); color: var(--ink); font-variant-numeric: tabular-nums; }
.bl-up .acts { display: flex; gap: 6px; flex: none; }
.bl-up .acts button { height: 36px; padding: 0 13px; border-radius: 18px; background: var(--accent); color: var(--accent-ink); font: 700 14px/1 var(--ui-font); }
.bl-up .acts button.nudge { width: 36px; padding: 0; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.bl-up .acts button svg { width: 17px; height: 17px; }
.bl-bal { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 0 10px; padding: 10px 14px; background: var(--surface); }
.bl-bal .who { grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; font: 600 16px/21px var(--ui-font); }
.bl-bal .who .nm { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-bal .who b { flex: none; font: 700 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.bl-bal .l, .bl-bal .r { height: 10px; margin-top: 8px; display: flex; }
.bl-bal .l { justify-content: flex-end; box-shadow: inset -1px 0 0 var(--line); }
.bl-bal .l i { display: block; height: 100%; border-radius: 5px 0 0 5px; background: var(--owe); }
.bl-bal .r i { display: block; height: 100%; border-radius: 0 5px 5px 0; background: var(--owed); }
.bl-simp { display: flex; align-items: center; gap: 12px; margin: 12px var(--side) 0; padding: 12px 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.bl-simp .m { flex: 1; min-width: 0; }
.bl-simp .m b { display: block; font: 600 16px/21px var(--ui-font); }
.bl-simp .m small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.bl-even { margin: 16px var(--side) 0; padding: 22px 18px; border-radius: 24px; background: color-mix(in srgb, var(--accent) 12%, var(--surface)); text-align: center; }
.bl-even svg { width: 110px; height: 84px; display: block; margin: 0 auto 6px; }
.bl-even b { display: block; font: 800 22px/27px var(--ui-display); }
.bl-even p { margin: 4px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.bl-next { display: flex; align-items: center; gap: 12px; margin: 12px var(--side) 0; padding: 12px 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.bl-next .m { flex: 1; min-width: 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.bl-next .m b { display: block; font: 600 16px/21px var(--ui-font); color: var(--ink); }

/* totals */
.bl-figs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.bl-figs div { padding: 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--lift); }
.bl-figs b { display: block; font: 700 24px/29px var(--ui-font); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.bl-figs small { display: block; margin-top: 2px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.bl-donut { display: flex; align-items: center; gap: 18px; padding: 16px; }
.bl-donut .ring { position: relative; flex: none; width: 140px; height: 140px; }
.bl-donut .ring svg { width: 140px; height: 140px; }
.bl-donut .ring div { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; }
.bl-donut .ring b { display: block; font: 700 19px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.bl-donut .ring small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.bl-leg { flex: 1; min-width: 0; display: grid; gap: 8px; }
.bl-leg div { display: flex; align-items: center; gap: 8px; font: 500 14px/18px var(--ui-font); }
.bl-leg em { width: 10px; height: 10px; border-radius: 3px; flex: none; }
.bl-leg span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-leg b { font-variant-numeric: tabular-nums; font-weight: 600; }
.bl-chart { padding: 14px 14px 12px; }
.bl-bars { display: grid; gap: 14px; padding: 14px; }
.bl-bar { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 6px 10px; }
.bl-bar .nm { font: 600 15px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-bar b { font: 500 14px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; text-align: right; }
.bl-bar i { grid-column: 1 / -1; height: 8px; border-radius: 4px; background: var(--fill); overflow: hidden; display: flex; }
.bl-bar i em { display: block; height: 100%; border-radius: 4px; }
.bl-facts { display: grid; gap: 0; }
.bl-fact { display: flex; align-items: center; gap: 12px; padding: 12px 14px; }
.bl-fact + .bl-fact { box-shadow: inset 0 .5px 0 var(--line); }
.bl-fact .m { flex: 1; min-width: 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.bl-fact .m b { display: block; font: 600 16px/21px var(--ui-font); color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-fact .v { flex: none; font: 600 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }

/* activity */
.bl-day { padding: 0 var(--side); margin: 20px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }

/* sheets */
.bl-lab { display: block; margin: 18px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.bl-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.bl-chips button { display: inline-flex; align-items: center; gap: 6px; min-height: 38px; padding: 6px 12px; border-radius: 19px; background: var(--fill); font: 600 15px/18px var(--ui-font); color: var(--ink); }
.bl-chips button.on { background: var(--ink); color: var(--bg); }
.bl-chips button svg { width: 17px; height: 17px; }
.bl-chips button .bl-av { width: 24px; height: 24px; margin-left: -6px; font-size: 11px; box-shadow: none; }
.bl-amtrow { display: flex; align-items: center; gap: 10px; margin-top: 12px; }
.bl-amtrow .ui-bigfield { flex: 1; min-width: 0; padding: 0; justify-content: flex-start; }
.bl-amtrow .ui-bigfield input { width: 100%; text-align: left; font-size: 44px; }
.bl-curb { flex: none; height: 52px; min-width: 52px; padding: 0 12px; border-radius: 16px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; background: var(--fill); color: var(--ink); font: 700 22px/1 var(--ui-font); }
.bl-curb small { font: 600 13px/1 var(--ui-font); color: var(--ink2); }
.bl-curb[disabled] { opacity: 1; }
.bl-fx { margin-top: 8px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bl-fx b { color: var(--ink); font-variant-numeric: tabular-nums; }
.bl-fx button { color: var(--accent); font: 600 14px/19px var(--ui-font); }
.bl-catg { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.bl-catg button { display: grid; justify-items: center; gap: 4px; padding: 8px 2px 6px; border-radius: 14px; background: var(--fill); color: var(--ink); font: 600 12px/15px var(--ui-font); }
.bl-catg button .bl-cat { width: 36px; height: 36px; border-radius: 11px; }
.bl-catg button .bl-cat svg { width: 20px; height: 20px; }
.bl-catg button.on { background: var(--surface); box-shadow: inset 0 0 0 2px var(--ink); }
.bl-split { display: grid; gap: 0; border-radius: 16px; background: var(--fill); overflow: hidden; }
.bl-sp { display: flex; align-items: center; gap: 10px; min-height: 52px; padding: 6px 12px; }
.bl-sp + .bl-sp { box-shadow: inset 0 .5px 0 var(--line); }
.bl-sp .n { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bl-sp .v { flex: none; font: 500 15px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.bl-sp input { width: 96px; height: 40px; padding: 0 10px; border-radius: 11px; border: 0; background: var(--surface); color: var(--ink); font: 600 16px/1 var(--ui-font); text-align: right; font-variant-numeric: tabular-nums; }
.bl-sp .tk { width: 26px; height: 26px; border-radius: 50%; flex: none; display: grid; place-items: center; box-shadow: inset 0 0 0 2px var(--line); color: transparent; }
.bl-sp .tk.on { background: var(--accent); box-shadow: none; color: var(--accent-ink); }
.bl-sp .tk svg { width: 15px; height: 15px; }
.bl-sp.off .n { color: var(--ink3); }
.bl-step { display: flex; align-items: center; gap: 4px; flex: none; }
.bl-step button { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--surface); color: var(--ink); }
.bl-step button svg { width: 16px; height: 16px; }
.bl-step b { min-width: 26px; text-align: center; font: 700 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; }
.bl-check { margin-top: 8px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.bl-check.bad { color: var(--bad); }
.bl-check.ok { color: var(--owed); }
.bl-photo { display: flex; align-items: center; gap: 12px; }
.bl-photo img { width: 64px; height: 64px; border-radius: 14px; object-fit: cover; }
.bl-icons { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 6px; }
.bl-icons button { aspect-ratio: 1; border-radius: 13px; display: grid; place-items: center; background: var(--fill); color: var(--ink); overflow: hidden; position: relative; }
.bl-icons button svg { width: 22px; height: 22px; }
.bl-icons button img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.bl-icons button.on { background: var(--c, var(--accent)); color: #fff; }
.bl-cols { display: flex; gap: 10px; flex-wrap: wrap; }
.bl-cols button { width: 36px; height: 36px; border-radius: 50%; }
.bl-people { display: grid; gap: 8px; }
.bl-prow { display: flex; align-items: center; gap: 8px; }
.bl-prow .bl-av { width: 36px; height: 36px; font-size: 14px; }
.bl-prow input { flex: 1; min-width: 0; }
.bl-prow .you { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); padding-left: 4px; }
.bl-prow button { width: 44px; height: 44px; border-radius: 12px; flex: none; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.bl-prow button svg { width: 18px; height: 18px; }
.bl-flow { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 6px 0 4px; }
.bl-flow .side { display: grid; justify-items: center; gap: 6px; min-width: 0; font: 600 15px/19px var(--ui-font); max-width: 120px; text-align: center; }
.bl-flow .side span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 120px; }
.bl-flow > svg { width: 28px; height: 28px; color: var(--ink3); flex: none; }

/* a cost's details */
.bl-dhead { display: flex; align-items: center; gap: 14px; }
.bl-dhead .bl-cat { width: 64px; height: 64px; border-radius: 20px; }
.bl-dhead .bl-cat svg { width: 32px; height: 32px; }
.bl-dhead b { display: block; font: 700 22px/27px var(--ui-font); overflow-wrap: anywhere; }
.bl-dhead big { display: block; margin-top: 2px; font: 800 32px/1.1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.bl-dmeta { margin-top: 10px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.bl-dwho { margin-top: 16px; border-radius: 18px; background: var(--fill); overflow: hidden; }
.bl-dwho .r { display: flex; align-items: center; gap: 10px; padding: 10px 12px; }
.bl-dwho .r + .r { box-shadow: inset 0 .5px 0 var(--line); }
.bl-dwho .r .m { flex: 1; min-width: 0; font: 500 15px/20px var(--ui-font); }
.bl-dwho .r .m b { font-weight: 700; }
.bl-dwho .r .v { flex: none; font: 600 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.bl-dwho .r.pay { background: color-mix(in srgb, var(--owed) 10%, transparent); }
.bl-dnote { margin-top: 14px; padding: 12px 14px; border-radius: 16px; background: var(--fill); font: 400 15px/21px var(--ui-font); white-space: pre-wrap; overflow-wrap: anywhere; }
.bl-dph { margin-top: 14px; width: 100%; max-height: 300px; border-radius: 18px; object-fit: cover; display: block; }
.bl-dbtns { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 18px; }
.bl-dbtns button { display: grid; justify-items: center; gap: 4px; padding: 10px 4px; border-radius: 16px; background: var(--fill); color: var(--ink); font: 600 13px/16px var(--ui-font); }
.bl-dbtns button svg { width: 22px; height: 22px; }
.bl-dbtns button.bad { color: var(--bad); }

/* currencies */
.bl-curs { display: grid; gap: 0; margin-top: 12px; border-radius: 16px; background: var(--fill); overflow: hidden; }
.bl-curs button { display: flex; align-items: center; gap: 12px; padding: 12px 14px; text-align: left; color: var(--ink); }
.bl-curs button + button { box-shadow: inset 0 .5px 0 var(--line); }
.bl-curs .sym { width: 40px; height: 32px; border-radius: 9px; flex: none; display: grid; place-items: center; background: var(--surface); font: 700 14px/1 var(--ui-font); }
.bl-curs .m { flex: 1; min-width: 0; font: 600 16px/21px var(--ui-font); }
.bl-curs .m small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.bl-curs .tk { width: 22px; height: 22px; color: var(--accent); }

/* a little celebration */
.bl-conf { position: fixed; inset: 0; pointer-events: none; z-index: 90; overflow: hidden; }
.bl-conf i { position: absolute; top: -12px; width: 8px; height: 12px; border-radius: 2px; }
</style>
</head>
<body>
<div class="ui-app">
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll"><div class="bl-in">
      <div class="bl-top"><div><h1 class="ui-largetitle">Groups</h1></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div>
      <div id="h-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a cost"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="people"></span>Groups</button>
      <button class="ui-tab" type="button" data-tab="fr"><span data-ti="profile"></span>Friends</button>
      <button class="ui-tab" type="button" data-tab="act"><span data-ti="history"></span>Activity</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="fr" hidden>
    <div class="ui-scroll"><div class="bl-in">
      <div class="bl-top"><div><h1 class="ui-largetitle">Friends</h1></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div>
      <div id="f-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a cost"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="people"></span>Groups</button>
      <button class="ui-tab on" type="button" data-tab="fr"><span data-ti="profile"></span>Friends</button>
      <button class="ui-tab" type="button" data-tab="act"><span data-ti="history"></span>Activity</button>
    </nav>
  </section>

  <section class="ui-screen has-tabbar" id="act" hidden>
    <div class="ui-scroll"><div class="bl-in">
      <div class="bl-top"><div><h1 class="ui-largetitle">Activity</h1></div><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div>
      <div id="a-body"></div>
    </div></div>
    <button class="ui-tabadd fill" type="button" data-add aria-label="Add a cost"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="people"></span>Groups</button>
      <button class="ui-tab" type="button" data-tab="fr"><span data-ti="profile"></span>Friends</button>
      <button class="ui-tab on" type="button" data-tab="act"><span data-ti="history"></span>Activity</button>
    </nav>
  </section>

  <section class="ui-screen" id="grp" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="g-nt"></div><div class="ui-nav-r"><button class="ui-navbtn" type="button" data-gedit>Edit</button></div></header>
    <div class="ui-scroll"><div class="bl-in">
      <div id="g-head"></div>
      <div class="bl-views"><div class="ui-seg" id="g-view"><button type="button" data-v="exp" class="on">Spending</button><button type="button" data-v="bal">Balances</button><button type="button" data-v="tot">Totals</button></div></div>
      <div id="g-body"></div>
    </div></div>
    <button class="ui-fab" type="button" id="g-add" aria-label="Add a cost"></button>
  </section>

  <section class="ui-screen" id="fp" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title" id="p-nt"></div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="bl-in">
      <div id="p-head"></div>
      <div id="p-body"></div>
    </div></div>
    <button class="ui-fab" type="button" id="p-add" aria-label="Add a cost with them"></button>
  </section>

  <section class="ui-screen" id="set" data-sub="Your groups, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="bl-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-section-head"><h3 class="ui-headline">Your name in groups</h3></div><div class="ui-pad"><input enterkeyhint="done" class="ui-input" id="st-me" type="text" maxlength="20" placeholder="You"></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-cur"><span class="ui-row-main"><span class="ui-row-title">Currency for new groups</span></span><span class="ui-row-value" id="st-cur-v"></span></button>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Fewer payments</span><span class="ui-row-sub">Settle up in as few payments as possible, in new groups</span></span><button class="ui-switch" type="button" role="switch" id="st-simp" aria-label="Fewer payments"></button></div>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy who owes who</span><span class="ui-row-sub">Every group, ready to paste in a chat</span></span></button>
        <button class="ui-row" type="button" id="st-csv"><span class="ui-row-main"><span class="ui-row-title">Copy every cost as a spreadsheet</span><span class="ui-row-sub">To paste into Numbers, Excel or Sheets</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Every group, cost and payment. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">This keeps the sums for you. It never moves money: pay each other however you usually do, then mark it paid here.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- a cost -->
<div class="ui-sheet full" id="sh-exp" hidden role="dialog" aria-label="A cost">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="x-cancel">Cancel</button><h2 id="x-t">Add a cost</h2><button class="ui-navbtn strong" type="button" id="x-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="ui-seg" id="x-kind"><button type="button" data-k="cost" class="on">A cost</button><button type="button" data-k="in">Money in</button></div>
    <p class="bl-check" id="x-kindsay" style="margin-top:8px"></p>
    <input enterkeyhint="done" class="ui-input" id="x-what" type="text" maxlength="40" placeholder="What was it? Pizza, train tickets…" style="margin-top:12px">
    <div class="bl-amtrow"><button class="bl-curb" type="button" id="x-curb" aria-label="Currency"><span id="x-sym">£</span></button><div class="ui-bigfield"><input enterkeyhint="done" id="x-amt" type="text" inputmode="decimal" placeholder="0.00" aria-label="Amount"></div></div>
    <div id="x-fxw"><div class="bl-fx" id="x-fx"></div></div>
    <span class="bl-lab" id="x-bylab">Paid by</span>
    <div class="bl-chips" id="x-by"></div>
    <div id="x-multi"></div>
    <span class="bl-lab" id="x-splab">Split</span>
    <div class="ui-seg" id="x-mode"><button type="button" data-m="eq">Equally</button><button type="button" data-m="ex">Amounts</button><button type="button" data-m="sh">Shares</button><button type="button" data-m="pc">%</button></div>
    <div class="bl-split" id="x-split" style="margin-top:12px"></div>
    <div class="bl-check" id="x-check"></div>
    <span class="bl-lab">What for</span>
    <div class="bl-catg" id="x-cat"></div>
    <span class="bl-lab">When</span>
    <div class="bl-chips" id="x-when"></div>
    <input class="ui-input" id="x-date" type="date" style="margin-top:10px" hidden>
    <div id="x-repw"><span class="bl-lab">Repeat</span><div class="ui-seg" id="x-rep"><button type="button" data-r="">Never</button><button type="button" data-r="week">Every week</button><button type="button" data-r="month">Every month</button></div></div>
    <div id="x-photow"><span class="bl-lab">Receipt</span><div class="bl-photo" id="x-photo"></div></div>
    <span class="bl-lab">Notes</span>
    <textarea class="ui-input" id="x-note" rows="2" maxlength="300" placeholder="Anything to remember about it"></textarea>
    <button class="ui-btn gray block" type="button" id="x-del" style="margin-top:20px;color:var(--bad)">Delete this cost</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a cost's details -->
<div class="ui-sheet" id="sh-det" hidden role="dialog" aria-label="A cost">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-det">Close</button><h2 id="d-t">Details</h2><button class="ui-navbtn strong" type="button" id="d-edit">Edit</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="d-body"></div></div>
</div>

<!-- a payment -->
<div class="ui-sheet" id="sh-pay" hidden role="dialog" aria-label="A payment">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-pay">Cancel</button><h2 id="y-t">Record a payment</h2><button class="ui-navbtn strong" type="button" id="y-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="bl-flow" id="y-flow"></div>
    <span class="bl-lab">Who paid</span>
    <div class="bl-chips" id="y-from"></div>
    <span class="bl-lab">Who to</span>
    <div class="bl-chips" id="y-to"></div>
    <div class="bl-amtrow"><span class="bl-curb" id="y-sym">£</span><div class="ui-bigfield"><input enterkeyhint="done" id="y-amt" type="text" inputmode="decimal" placeholder="0.00" aria-label="Amount"></div></div>
    <p class="bl-check" id="y-say"></p>
    <span class="bl-lab">How</span>
    <div class="bl-chips" id="y-how"></div>
    <span class="bl-lab">When</span>
    <div class="bl-chips" id="y-when"></div>
    <input class="ui-input" id="y-date" type="date" style="margin-top:10px" hidden>
    <button class="ui-btn gray block" type="button" id="y-del" style="margin-top:20px;color:var(--bad)">Delete this payment</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- settle up -->
<div class="ui-sheet" id="sh-up" hidden role="dialog" aria-label="Settle up">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-up">Close</button><h2>Settle up</h2><span style="width:56px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="u-body"></div></div>
</div>

<!-- a group -->
<div class="ui-sheet full" id="sh-grp" hidden role="dialog" aria-label="A group">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="n-cancel">Cancel</button><h2 id="n-t">New group</h2><button class="ui-navbtn strong" type="button" id="n-save">Make</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input enterkeyhint="done" class="ui-input" id="n-name" type="text" maxlength="30" placeholder="Flat 4B, Lisbon trip, Friday nights…">
    <span class="bl-lab">Picture</span>
    <div class="bl-icons" id="n-icons"></div>
    <span class="bl-lab">Colour</span>
    <div class="bl-cols" id="n-cols"></div>
    <span class="bl-lab">Who’s in it</span>
    <div class="bl-people" id="n-people"></div>
    <button class="ui-btn gray block" type="button" id="n-addp" style="margin-top:10px"></button>
    <div class="ui-list" style="margin:18px 0 0">
      <button class="ui-row" type="button" id="n-cur"><span class="ui-row-main"><span class="ui-row-title">Currency</span><span class="ui-row-sub">What everything in this group is counted in</span></span><span class="ui-row-value" id="n-cur-v"></span></button>
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Fewer payments</span><span class="ui-row-sub">Settle up in as few payments as possible</span></span><button class="ui-switch" type="button" role="switch" id="n-simp" aria-label="Fewer payments"></button></div>
      <div class="ui-row" id="n-archw"><span class="ui-row-main"><span class="ui-row-title">Tuck it away</span><span class="ui-row-sub">Move it to settled groups</span></span><button class="ui-switch" type="button" role="switch" id="n-arch" aria-label="Tuck it away"></button></div>
      <button class="ui-row" type="button" id="n-csv"><span class="ui-row-main"><span class="ui-row-title">Copy its costs as a spreadsheet</span></span></button>
    </div>
    <button class="ui-btn gray block" type="button" id="n-del" style="margin-top:20px;color:var(--bad)">Delete this group</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a currency -->
<div class="ui-sheet" id="sh-cur" hidden role="dialog" aria-label="Currency">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-cur">Cancel</button><h2>Currency</h2><span style="width:56px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <label class="ui-search" style="margin:0"><span data-ti="search"></span><input enterkeyhint="search" type="search" id="c-find" placeholder="Search" aria-label="Search currencies"></label>
    <div class="bl-curs" id="c-list"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- where a new cost goes -->
<div class="ui-sheet" id="sh-pick" hidden role="dialog" aria-label="Add a cost to">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-pick">Cancel</button><h2>Add a cost to</h2><span style="width:56px"></span></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="k-body"></div></div>
</div>

<!-- someone new to split with -->
<div class="ui-sheet" id="sh-friend" hidden role="dialog" aria-label="A friend">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-friend">Cancel</button><h2>With a friend</h2><button class="ui-navbtn strong" type="button" id="w-go">Next</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="bl-check" style="margin-top:0">A cost between just the two of you, outside any group.</p>
    <input enterkeyhint="done" class="ui-input" id="w-name" type="text" maxlength="20" placeholder="Their name" style="margin-top:10px">
    <div class="bl-chips" id="w-known" style="margin-top:12px"></div>
    <div style="height:18px"></div>
  </div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'split:v1', DAY = 864e5;
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var still = function () { return root.classList.contains('ui-still') || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var add = function (k, n) { var d = parse(k); d.setDate(d.getDate() + n); return ymd(d); };
  var nice = function (k, o) { return parse(k).toLocaleDateString('en-GB', o || { weekday: 'short', day: 'numeric', month: 'short' }); };
  var r2 = function (v) { return Math.round(v * 100) / 100; };
  var dayWord = function (k) { var td = today(); return k === td ? 'Today' : k === add(td, -1) ? 'Yesterday' : nice(k, { weekday: 'long', day: 'numeric', month: 'long' }); };
  var ago = function (k) { var n = Math.round((parse(today()) - parse(k)) / DAY); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n < 7 ? n + ' days ago' : n < 14 ? 'a week ago' : n < 60 ? Math.round(n / 7) + ' weeks ago' : nice(k, { month: 'short', year: 'numeric' }); };

  /* ---------- money: the currencies the European Central Bank gives a daily rate for ---------- */
  var CUR = {
    GBP: ['£', 'Pound sterling'], EUR: ['€', 'Euro'], USD: ['$', 'US dollar'], AUD: ['A$', 'Australian dollar'], CAD: ['C$', 'Canadian dollar'], NZD: ['NZ$', 'New Zealand dollar'],
    CHF: ['CHF ', 'Swiss franc'], JPY: ['¥', 'Japanese yen', 0], CNY: ['CN¥', 'Chinese yuan'], HKD: ['HK$', 'Hong Kong dollar'], SGD: ['S$', 'Singapore dollar'], INR: ['₹', 'Indian rupee'],
    THB: ['฿', 'Thai baht'], IDR: ['Rp ', 'Indonesian rupiah', 0], MYR: ['RM ', 'Malaysian ringgit'], PHP: ['₱', 'Philippine peso'], KRW: ['₩', 'South Korean won', 0], ZAR: ['R ', 'South African rand'],
    MXN: ['MX$', 'Mexican peso'], BRL: ['R$', 'Brazilian real'], TRY: ['₺', 'Turkish lira'], ILS: ['₪', 'Israeli shekel'], SEK: ['kr ', 'Swedish krona'], NOK: ['kr ', 'Norwegian krone'],
    DKK: ['kr ', 'Danish krone'], ISK: ['kr ', 'Icelandic króna', 0], PLN: ['zł ', 'Polish złoty'], CZK: ['Kč ', 'Czech koruna'], HUF: ['Ft ', 'Hungarian forint', 0], RON: ['lei ', 'Romanian leu']
  };
  var COMMON = ['GBP', 'EUR', 'USD'];
  var dec = function (code) { var c = CUR[code]; return c && c[2] != null ? c[2] : 2; };
  var sym = function (code) { return (CUR[code] || CUR.GBP)[0].trim(); };
  function money(v, code) { var c = CUR[code] || CUR.GBP, d = dec(code); return c[0] + Math.abs(v || 0).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  var readAmt = function (s) { var v = parseFloat(String(s || '').replace(/[^0-9.,-]/g, '').replace(/,(?=\\d{3}(\\D|$))/g, '').replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; };

  /* ---------- what a cost was for, guessed from its words ---------- */
  var CATS = [
    { id: 'food', t: 'Food', ic: icon('fork'), c: '#e8590c', k: /pizza|dinner|lunch|breakfast|brunch|take ?away|curry|burger|sushi|restaurant|meal|snack|bbq|barbecue|tapas|kebab|chips|food|bakery|pastr|picnic|caf[eé]|chippy|noodle/ },
    { id: 'drinks', t: 'Drinks', ic: icon('glass'), c: '#c2255c', k: /drink|pub|beer|wine|cocktail|\\bbar\\b|pints?\\b|\\bround\\b|prosecco|\\bgin\\b|vodka|coffee|\\btea\\b|bubble tea|shots/ },
    { id: 'shop', t: 'Shopping', ic: icon('cart'), c: '#2f9e44', k: /shop|grocer|supermarket|cleaning|toilet|washing|supplies|essentials|bin bags|kitchen roll|milk|bread/ },
    { id: 'home', t: 'Rent', ic: icon('home'), c: '#3b6fd8', k: /rent|deposit|mortgage|landlord|furniture|sofa|repairs?/ },
    { id: 'bills', t: 'Bills', ic: icon('receipt'), c: '#0c8599', k: /electric|\\bgas\\b|water|broadband|wi-?fi|internet|council|phone|tv licen|netflix|spotify|disney|subscription|insurance|\\bbills?\\b|energy/ },
    { id: 'travel', t: 'Travel', ic: icon('car'), c: '#7048e8', k: /train|taxi|uber|\\bcab\\b|\\bbus\\b|flight|plane|petrol|fuel|diesel|parking|car hire|tram|tube|metro|coach|ferry|toll|transport|airport|railcard/ },
    { id: 'stay', t: 'Stay', ic: icon('bed'), c: '#d6336c', k: /hotel|airbnb|apartment|hostel|\\broom\\b|cabin|villa|camping|campsite|lodge|\\bstay\\b|cottage/ },
    { id: 'fun', t: 'Fun', ic: icon('star'), c: '#e0a10b', k: /cinema|film|gig|concert|festival|\\bgame|bowling|golf|pitch|match|museum|tour|activity|escape room|karaoke|ticket|\\bshow\\b|theatre|ski|lift pass|surf|boat|trip/ },
    { id: 'gift', t: 'Gifts', ic: icon('gift'), c: '#be4bdb', k: /gift|present|birthday|card\\b|flowers|leaving do/ },
    { id: 'other', t: 'Other', ic: icon('wallet'), c: '#5c6b73', k: /$^/ }
  ];
  var catOf = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || CATS[CATS.length - 1]; };
  var guessCat = function (t) { t = String(t || '').toLowerCase(); for (var i = 0; i < CATS.length - 1; i++) if (CATS[i].k.test(t)) return CATS[i].id; return null; };

  /* ---------- groups: a picture and a colour each ---------- */
  var GICONS = { home: icon('home'), luggage: icon('luggage'), glass: icon('glass'), cup: icon('cup'), car: icon('car'), people: icon('people'), heart: icon('heart'), gift: icon('gift'), music: icon('music'), game: icon('game'), trophy: icon('trophy'), tree: icon('tree'), snow: icon('snow'), sun: icon('sun'), cart: icon('cart'), briefcase: icon('briefcase') };
  var GCOLS = ['#12a37f', '#3b6fd8', '#e8590c', '#c2255c', '#7048e8', '#0c8599', '#d99a06', '#3f4a45'];
  var STARTS = [['Our flat', 'home', 1], ['A trip away', 'luggage', 2], ['A night out', 'glass', 3], ['Me and my partner', 'heart', 3], ['A sports team', 'trophy', 4], ['A present for someone', 'gift', 5]];
  // everyone keeps the same colour in every group
  var PCOLS = ['#12a37f', '#3b6fd8', '#e8590c', '#c2255c', '#7048e8', '#0c8599', '#d99a06', '#5c940d', '#ae3ec9', '#1c7ed6'];
  var pcol = function (name) { var s = String(name || '').trim().toLowerCase(), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return PCOLS[h % PCOLS.length]; };

  /* ---------- our own drawings ---------- */
  // a band of soft triangles, the same every time for a group
  function pattern(seed) {
    var h = 0, s = String(seed || 'x'); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647;
    var rnd = function () { h = (h * 16807) % 2147483647; return h / 2147483647; }, out = '';
    for (var n = 0; n < 16; n++) { var x = rnd() * 430 - 20, y = rnd() * 200 - 20, r = 26 + rnd() * 60, a = rnd() * Math.PI * 2, pts = []; for (var k = 0; k < 3; k++) { var b = a + k * 2.1 + rnd() * .5; pts.push((x + Math.cos(b) * r).toFixed(1) + ',' + (y + Math.sin(b) * r).toFixed(1)); } out += '<polygon points="' + pts.join(' ') + '" fill="#fff" fill-opacity="' + (.18 + rnd() * .5).toFixed(2) + '"/>'; }
    return '<svg class="pat" viewBox="0 0 390 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + out + '</svg>';
  }
  // three friends around a shared bill, for the first open
  var ART_FIRST = '<svg viewBox="0 0 210 140" aria-hidden="true">' +
    '<ellipse cx="105" cy="128" rx="78" ry="8" fill="var(--fill)"/>' +
    '<g class="ui-bob" style="animation-delay:-.6s"><path d="M78 20h54v86l-6.75 6-6.75-6-6.75 6-6.75-6-6.75 6-6.75-6-6.75 6L78 106z" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/><path d="M88 36h34M88 48h24M88 60h30M88 72h20" stroke="var(--ink3)" stroke-width="3.5" stroke-linecap="round"/><path d="M88 90h34" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round"/></g>' +
    '<circle cx="34" cy="62" r="20" fill="#3b6fd8"/><circle cx="34" cy="56" r="7" fill="#fff" fill-opacity=".9"/><path d="M22 74c3-7 8-10 12-10s9 3 12 10" fill="#fff" fill-opacity=".9"/>' +
    '<circle cx="176" cy="62" r="20" fill="#e8590c"/><circle cx="176" cy="56" r="7" fill="#fff" fill-opacity=".9"/><path d="M164 74c3-7 8-10 12-10s9 3 12 10" fill="#fff" fill-opacity=".9"/>' +
    '<circle cx="105" cy="118" r="0" fill="none"/>' +
    '<path d="M56 62h14M64 56l6 6-6 6" stroke="var(--ink3)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M154 62h-14M146 56l-6 6 6 6" stroke="var(--ink3)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g class="ui-bob" style="animation-delay:-1.4s"><circle cx="152" cy="22" r="11" fill="#f5c542"/><circle cx="152" cy="22" r="7" fill="none" stroke="#d99a06" stroke-width="2"/></g><g class="ui-bob" style="animation-delay:-.2s"><circle cx="58" cy="26" r="8" fill="#f5c542"/><circle cx="58" cy="26" r="4.5" fill="none" stroke="#d99a06" stroke-width="1.8"/></g>' +
    '</svg>';
  // everyone square: a tick with coins
  var ART_EVEN = '<svg viewBox="0 0 110 84" aria-hidden="true"><circle cx="55" cy="44" r="30" fill="var(--accent)"/><path d="M42 45l9 9 18-19" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g class="ui-bob" style="animation-delay:-.8s"><circle cx="18" cy="24" r="9" fill="#f5c542"/><circle cx="18" cy="24" r="5.5" fill="none" stroke="#d99a06" stroke-width="1.6"/></g><g class="ui-bob"><circle cx="94" cy="18" r="7" fill="#f5c542"/><circle cx="94" cy="18" r="4" fill="none" stroke="#d99a06" stroke-width="1.4"/></g><circle cx="96" cy="62" r="4" fill="var(--accent)" fill-opacity=".4"/><circle cx="12" cy="60" r="3" fill="var(--accent)" fill-opacity=".4"/></svg>';
  // coins for the overall card
  var ART_COINS = '<svg viewBox="0 0 96 96" aria-hidden="true"><g opacity=".95"><ellipse cx="58" cy="78" rx="24" ry="7" fill="#fff" fill-opacity=".22"/><rect x="34" y="58" width="48" height="12" rx="6" fill="#f5c542"/><rect x="34" y="48" width="48" height="12" rx="6" fill="#ffd866"/><rect x="34" y="38" width="48" height="12" rx="6" fill="#f5c542"/><g class="ui-bob"><circle cx="30" cy="22" r="13" fill="#ffd866"/><circle cx="30" cy="22" r="8.5" fill="none" stroke="#d99a06" stroke-width="2"/></g></g></svg>';

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.groups = Array.isArray(S.groups) ? S.groups : [];
  if (!S.code) S.code = ({ '£': 'GBP', '€': 'EUR', '$': 'USD' })[S.cur] || 'GBP';
  S.me = S.me || 'You'; if (S.simp == null) S.simp = true;
  S.groups.forEach(function (g) {
    g.people = Array.isArray(g.people) ? g.people : []; g.items = Array.isArray(g.items) ? g.items : []; g.pays = Array.isArray(g.pays) ? g.pays : []; g.reps = Array.isArray(g.reps) ? g.reps : [];
    if (!g.cur) g.cur = S.code; if (g.simp == null) g.simp = true; if (g.col == null) g.col = 0; if (!g.ic) g.ic = 'people';
    if (!g.people.some(function (p) { return p.me; })) g.people.unshift({ id: uid(), name: 'You', me: true });
    g.items.forEach(function (x) { if (!x.kind) x.kind = 'cost'; if (!x.date) x.date = ymd(new Date(x.at || Date.now())); if (!x.at) x.at = parse(x.date).getTime(); });
    g.pays.forEach(function (p) { if (!p.date) p.date = ymd(new Date(p.at || Date.now())); if (!p.at) p.at = parse(p.date).getTime(); });
  });
  S.v = 2;
  var save = function () { UI.store.set(KEY, S); };
  var groupOf = function (id) { return S.groups.filter(function (g) { return g.id === id; })[0]; };
  var personOf = function (g, id) { return g.people.filter(function (p) { return p.id === id; })[0]; };
  var pname = function (g, id) { var p = personOf(g, id); return p ? (p.me ? S.me : p.name) : 'Someone'; };
  var meOf = function (g) { return (g.people.filter(function (p) { return p.me; })[0] || g.people[0] || {}).id; };
  var isMe = function (g, id) { return id === meOf(g); };
  // "You" in a sentence, or their name
  var who = function (g, id, start) { return isMe(g, id) ? (start ? 'You' : 'you') : pname(g, id); };
  var av = function (g, id, cls) { var p = personOf(g, id), n = p ? (p.me ? S.me : p.name) : '?'; return '<span class="bl-av' + (cls ? ' ' + cls : '') + (p && p.me ? ' me' : '') + '" style="--c:' + pcol(n) + '">' + esc((n || '?').charAt(0).toUpperCase()) + '</span>'; };
  var avName = function (name, cls) { return '<span class="bl-av' + (cls ? ' ' + cls : '') + '" style="--c:' + pcol(name) + '">' + esc(String(name || '?').charAt(0).toUpperCase()) + '</span>'; };
  var gpic = function (g) { return '<span class="bl-pic" style="--c:' + GCOLS[g.col || 0] + '">' + (g.photo ? '<img alt="" src="' + g.photo + '">' : (GICONS[g.ic] || GICONS.people)) + '</span>'; };

  /* ---------- the sums ---------- */
  // shares an amount out by weights in the money's smallest units, so the parts always add up exactly
  function spread(amt, w, tot, d) {
    var u = Math.pow(10, d == null ? 2 : d), whole = Math.round(amt * u), ids = Object.keys(w), out = {}, given = 0, rem = [];
    ids.forEach(function (id) { var exact = whole * w[id] / tot, f = Math.floor(exact + 1e-9); out[id] = f; given += f; rem.push({ id: id, r: exact - f }); });
    rem.sort(function (a, b) { return b.r - a.r || (a.id < b.id ? -1 : 1); });
    for (var i = 0; given < whole && i < rem.length; i++, given++) out[rem[i].id]++;
    ids.forEach(function (id) { out[id] = out[id] / u; });
    return out;
  }
  // what each person's part of a cost comes to, in the group's money
  function shares(g, x) {
    var ids = g.people.map(function (p) { return p.id; }), sp = x.split || { mode: 'eq' }, m = sp.mode || 'eq';
    if ((m === 'ex' || m === 'sh' || m === 'pc') && sp[m]) {
      var w = {}, tot = 0; Object.keys(sp[m]).forEach(function (id) { var v = +sp[m][id] || 0; if (v > 0 && ids.indexOf(id) >= 0) { w[id] = v; tot += v; } });
      if (tot) return spread(x.amt, w, tot, dec(g.cur));
    }
    var on = (sp.who || ids).filter(function (id) { return ids.indexOf(id) >= 0; }); if (!on.length) return {};
    var w2 = {}; on.forEach(function (id) { w2[id] = 1; }); return spread(x.amt, w2, on.length, dec(g.cur));
  }
  // who paid how much of it (for money in: who got it)
  function payers(g, x) {
    if (x.byx) { var w = {}, tot = 0; Object.keys(x.byx).forEach(function (id) { var v = +x.byx[id] || 0; if (v > 0 && personOf(g, id)) { w[id] = v; tot += v; } }); if (tot) return spread(x.amt, w, tot, dec(g.cur)); }
    var o = {}; o[x.by] = x.amt; return o;
  }
  function balances(g) {
    var b = {}; g.people.forEach(function (p) { b[p.id] = 0; });
    g.items.forEach(function (x) { var sg = x.kind === 'in' ? -1 : 1, pd = payers(g, x), sh = shares(g, x); Object.keys(pd).forEach(function (id) { b[id] = (b[id] || 0) + sg * pd[id]; }); Object.keys(sh).forEach(function (id) { b[id] = (b[id] || 0) - sg * sh[id]; }); });
    g.pays.forEach(function (p) { b[p.from] = (b[p.from] || 0) + p.amt; b[p.to] = (b[p.to] || 0) - p.amt; });
    Object.keys(b).forEach(function (k) { b[k] = r2(b[k]); });
    return b;
  }
  // how you came out of one cost: + you lent, - you borrowed
  function side(g, x, id) { id = id || meOf(g); var sg = x.kind === 'in' ? -1 : 1; return r2(sg * ((payers(g, x)[id] || 0) - (shares(g, x)[id] || 0))); }
  // who pays who to settle up: as few payments as possible, or each debt as it is
  function settle(g) {
    if (g.simp === false) return pairwise(g);
    var b = balances(g), cr = [], db = [], out = [];
    Object.keys(b).forEach(function (id) { if (b[id] > .005) cr.push({ id: id, v: b[id] }); else if (b[id] < -.005) db.push({ id: id, v: -b[id] }); });
    cr.sort(function (a, c) { return c.v - a.v; }); db.sort(function (a, c) { return c.v - a.v; });
    var i = 0, j = 0; while (i < db.length && j < cr.length) { var v = r2(Math.min(db[i].v, cr[j].v)); if (v > 0) out.push({ from: db[i].id, to: cr[j].id, amt: v }); db[i].v = r2(db[i].v - v); cr[j].v = r2(cr[j].v - v); if (db[i].v <= .005) i++; if (cr[j].v <= .005) j++; }
    return out;
  }
  function pairwise(g) {
    var d = {}, owe = function (a, b, v) { v = r2(v); if (a === b || v <= 0) return; var k2 = b + '|' + a; if (d[k2]) { var m = Math.min(d[k2], v); d[k2] = r2(d[k2] - m); v = r2(v - m); } if (v > 0) d[a + '|' + b] = r2((d[a + '|' + b] || 0) + v); };
    g.items.forEach(function (x) { var pd = payers(g, x), sh = shares(g, x); if (!x.amt) return; Object.keys(sh).forEach(function (i) { Object.keys(pd).forEach(function (p) { var v = sh[i] * pd[p] / x.amt; if (x.kind === 'in') owe(p, i, v); else owe(i, p, v); }); }); });
    g.pays.forEach(function (p) { owe(p.to, p.from, p.amt); });
    var out = []; Object.keys(d).forEach(function (k) { if (d[k] > .005) { var ab = k.split('|'); out.push({ from: ab[0], to: ab[1], amt: d[k] }); } });
    return out.sort(function (a, b) { return b.amt - a.amt; });
  }
  var spent = function (g) { return r2(g.items.reduce(function (a, x) { return a + (x.kind === 'in' ? 0 : x.amt); }, 0)); };
  var myBal = function (g) { return balances(g)[meOf(g)] || 0; };
  // the lines under a group: who owes you, and who you owe
  function myLines(g) { var me = meOf(g); return settle(g).filter(function (t) { return t.from === me || t.to === me; }); }
  var live = function () { return S.groups.filter(function (g) { return !g.solo || UI.on('friends'); }); };

  /* ---------- friends: everyone you split with, by name, across groups ---------- */
  var fkey = function (n) { return String(n || '').trim().toLowerCase(); };
  function friends() {
    var map = {};
    live().forEach(function (g) {
      var me = meOf(g), tr = settle(g);
      g.people.forEach(function (p) {
        if (p.me) return; var k = fkey(p.name); if (!k) return;
        var f = map[k] = map[k] || { k: k, name: p.name, groups: [], bal: 0, last: '' };
        var v = 0; tr.forEach(function (t) { if (t.from === p.id && t.to === me) v += t.amt; else if (t.from === me && t.to === p.id) v -= t.amt; });
        f.groups.push({ g: g, p: p, v: r2(v) }); f.bal = r2(f.bal + v);
        g.items.forEach(function (x) { if (x.date > f.last && (x.by === p.id || (shares(g, x)[p.id] || 0) > 0)) f.last = x.date; });
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return Math.abs(b.bal) - Math.abs(a.bal) || (a.last < b.last ? 1 : -1); });
  }
  // the group for costs with just one friend
  function soloWith(name, make) {
    var k = fkey(name), g = S.groups.filter(function (x) { return x.solo && x.people.some(function (p) { return !p.me && fkey(p.name) === k; }); })[0];
    if (!g && make) { g = { id: uid(), solo: true, name: name, ic: 'people', col: 0, cur: S.code, simp: true, made: today(), people: [{ id: uid(), name: 'You', me: true }, { id: uid(), name: name.trim().slice(0, 20) }], items: [], pays: [], reps: [] }; S.groups.push(g); }
    return g;
  }

  /* ---------- costs that repeat ---------- */
  function nextOf(r, k) { var d = parse(k); if (r.every === 'week') d.setDate(d.getDate() + 7); else { var day = r.day || d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); } return ymd(d); }
  function runReps() {
    if (!UI.on('repeat')) return false; var td = today(), changed = false;
    S.groups.forEach(function (g) {
      (g.reps || []).forEach(function (r) {
        var guard = 0;
        while (r.on !== false && r.next && r.next <= td && guard++ < 60) {
          var x = JSON.parse(JSON.stringify(r.x)); x.id = uid(); x.date = r.next; x.at = parse(r.next).getTime() + 9 * 36e5; x.rep = r.id; g.items.push(x);
          r.next = nextOf(r, r.next); changed = true;
        }
      });
    });
    if (changed) save(); return changed;
  }

  /* ---------- an example to look at ---------- */
  if (fresh && root.getAttribute('data-demo') === '1') demo();
  function demo() {
    var D = function (n) { return add(today(), -n); };
    var mk = function (name, ic, col, names, extra) { var g = { id: uid(), name: name, ic: ic, col: col, cur: 'GBP', simp: true, made: D(70), people: [{ id: uid(), name: 'You', me: true }].concat(names.map(function (n) { return { id: uid(), name: n }; })), items: [], pays: [], reps: [] }; Object.keys(extra || {}).forEach(function (k) { g[k] = extra[k]; }); S.groups.push(g); return g; };
    var X = function (g, t, amt, by, cat, n, o) { var x = { id: uid(), kind: 'cost', t: t, amt: amt, by: by, cat: cat, date: D(n), at: Date.now() - n * DAY - 3600e3, split: { mode: 'eq', who: g.people.map(function (p) { return p.id; }) } }; Object.keys(o || {}).forEach(function (k) { x[k] = o[k]; }); g.items.push(x); return x; };
    var Y = function (g, from, to, amt, n, how) { g.pays.push({ id: uid(), from: from, to: to, amt: amt, date: D(n), at: Date.now() - n * DAY, how: how || 'bank' }); };
    var flat = mk('Flat 4B', 'home', 1, ['Sam', 'Priya', 'Ollie']), F = flat.people;
    X(flat, 'Big shop', 86.40, F[1].id, 'shop', 1);
    var bb = { mode: 'eq', who: F.map(function (p) { return p.id; }) };
    X(flat, 'Broadband', 32, F[2].id, 'bills', 34, { rep: 'r1' }); X(flat, 'Broadband', 32, F[2].id, 'bills', 3, { rep: 'r1' });
    flat.reps.push({ id: 'r1', every: 'month', day: parse(D(3)).getDate(), next: nextOf({ every: 'month', day: parse(D(3)).getDate() }, D(3)), on: true, x: { kind: 'cost', t: 'Broadband', amt: 32, by: F[2].id, cat: 'bills', split: bb } });
    X(flat, 'Takeaway', 54.60, F[3].id, 'food', 4);
    X(flat, 'Cleaning stuff', 18.75, F[0].id, 'shop', 9);
    X(flat, 'Electric', 120, F[0].id, 'bills', 12, { note: 'November and the start of December' });
    X(flat, 'Pizza night', 42, F[0].id, 'food', 15, { split: { mode: 'eq', who: [F[0].id, F[1].id, F[2].id] } });
    X(flat, 'Toilet roll and bin bags', 12.40, F[2].id, 'shop', 22);
    X(flat, 'Gas top-up', 60, F[3].id, 'bills', 27, { split: { mode: 'sh', sh: (function () { var o = {}; o[F[0].id] = 2; o[F[1].id] = 1; o[F[2].id] = 1; o[F[3].id] = 1; return o; })() }, note: 'Double for the big room' });
    Y(flat, F[3].id, F[1].id, 20, 5); Y(flat, F[0].id, F[2].id, 15, 20, 'cash');
    var trip = mk('Lisbon trip', 'luggage', 2, ['Maya', 'Jack']), T = trip.people;
    X(trip, 'Flights', 312, T[1].id, 'travel', 30);
    X(trip, 'Apartment', 413.00, T[2].id, 'stay', 21, { cur: 'EUR', orig: 480, rate: .8604, note: 'Three nights in Alfama' });
    X(trip, 'Dinner by the river', 94.72, T[0].id, 'food', 19, { cur: 'EUR', orig: 110, rate: .8611 });
    X(trip, 'Tram passes', 24.54, T[1].id, 'travel', 19, { cur: 'EUR', orig: 28.5, rate: .8611 });
    X(trip, 'Pastries and coffee', 12.23, T[2].id, 'food', 18, { cur: 'EUR', orig: 14.2, rate: .8613 });
    X(trip, 'Sunset boat trip', 64.60, T[0].id, 'fun', 18, { cur: 'EUR', orig: 75, rate: .8613, split: { mode: 'ex', ex: (function () { var o = {}; o[T[0].id] = 25; o[T[1].id] = 35; o[T[2].id] = 15; return o; })() }, note: 'Maya had the drinks package' });
    X(trip, 'Deposit back', 86.04, T[2].id, 'home', 16, { kind: 'in', cur: 'EUR', orig: 100, rate: .8604 });
    Y(trip, T[0].id, T[2].id, 80, 10);
    var five = mk('Five-a-side', 'trophy', 4, ['Dan', 'Kofi', 'Tom']), V = five.people;
    [23, 16, 9, 2].forEach(function (n) { X(five, 'Pitch hire', 60, V[1].id, 'fun', n, { rep: 'r2' }); });
    five.reps.push({ id: 'r2', every: 'week', next: add(D(2), 7), on: true, x: { kind: 'cost', t: 'Pitch hire', amt: 60, by: V[1].id, cat: 'fun', split: { mode: 'eq', who: V.map(function (p) { return p.id; }) } } });
    X(five, 'Bibs and a new ball', 26.50, V[2].id, 'shop', 8);
    Y(five, V[0].id, V[1].id, 30, 9); Y(five, V[3].id, V[1].id, 30, 9); Y(five, V[2].id, V[1].id, 45, 8, 'cash'); Y(five, V[0].id, V[1].id, 15, 1);
    var maya = soloWith('Maya', true), M = maya.people; maya.made = D(40);
    X(maya, 'Concert tickets', 68, M[0].id, 'fun', 6); X(maya, 'Coffee', 7.40, M[1].id, 'drinks', 2);
    var bd = mk('Ben’s birthday', 'gift', 3, ['Ben', 'Lucy'], { arch: true }), B = bd.people;
    X(bd, 'Present from all of us', 45, B[0].id, 'gift', 52); Y(bd, B[1].id, B[0].id, 15, 50); Y(bd, B[2].id, B[0].id, 15, 49);
    save();
  }
  runReps();

  /* ---------- Groups ---------- */
  var FIL = 'all', SHOWARCH = false;
  function hero(bal, owed, owe, code, btns) {
    var cls = bal > .005 ? '' : bal < -.005 ? ' owe' : ' even';
    return '<div class="bl-hero' + cls + '">' + pattern('overall') + '<div class="art">' + ART_COINS + '</div>' +
      '<small>' + (bal > .005 ? 'Overall, you’re owed' : bal < -.005 ? 'Overall, you owe' : 'Overall') + '</small><b data-roll>' + (Math.abs(bal) > .005 ? money(bal, code) : 'All settled up') + '</b>' +
      (owed > .005 || owe > .005 ? '<div class="two">' + (owed > .005 ? '<span>' + icon('down') + 'You’re owed ' + money(owed, code) + '</span>' : '') + (owe > .005 ? '<span>' + icon('down').replace('<svg', '<svg style="transform:rotate(180deg)"') + 'You owe ' + money(owe, code) + '</span>' : '') + '</div>' : '') +
      (btns || '') + '</div>';
  }
  // a total across groups only adds up when they share a currency: the rest are listed apart
  function overall() {
    var by = {}; live().forEach(function (g) { var v = myBal(g), o = by[g.cur] = by[g.cur] || { bal: 0, owed: 0, owe: 0 }; o.bal = r2(o.bal + v); if (v > 0) o.owed = r2(o.owed + v); else o.owe = r2(o.owe - v); });
    var main = by[S.code] || { bal: 0, owed: 0, owe: 0 }, others = Object.keys(by).filter(function (c) { return c !== S.code && Math.abs(by[c].bal) > .005; });
    return { main: main, others: others.map(function (c) { return { c: c, v: by[c].bal }; }) };
  }
  function groupCard(g) {
    var v = myBal(g), lines = myLines(g), me = meOf(g), n = g.items.length;
    var last = g.items.reduce(function (a, x) { return x.date > a ? x.date : a; }, '');
    var sub = g.people.length + ' people' + (n ? ' · last cost ' + ago(last) : ' · nothing added yet');
    var ls = lines.slice(0, 2).map(function (t) { return t.to === me ? '<span>' + esc(pname(g, t.from)) + ' owes you <b class="pos">' + money(t.amt, g.cur) + '</b></span>' : '<span>You owe ' + esc(pname(g, t.to)) + ' <b class="neg">' + money(t.amt, g.cur) + '</b></span>'; }).join('') + (lines.length > 2 ? '<span>and ' + (lines.length - 2) + ' more</span>' : '');
    return '<button class="bl-grp" type="button" data-g="' + g.id + '" style="--c:' + GCOLS[g.col || 0] + '">' + gpic(g) + '<span class="m"><b>' + esc(g.name) + '</b><small>' + sub + '</small>' + (ls ? '<span class="bl-lines">' + ls + '</span>' : '') + '</span><span class="bl-amt">' + balText(v, g.cur) + '</span></button>';
  }
  function balText(v, code) { return v > .005 ? '<small class="pos">you’re owed</small><b class="pos">' + money(v, code) + '</b>' : v < -.005 ? '<small class="neg">you owe</small><b class="neg">' + money(v, code) + '</b>' : '<small class="zero">settled up</small>'; }
  function renderHome() {
    var gs = S.groups.filter(function (g) { return !g.solo; });
    if (!gs.length) {
      $('#h-body').innerHTML = '<div class="bl-first">' + ART_FIRST + '<b>Split costs, not friendships</b><p>Make a group for your flat, a trip or a night out. Add what each person paid and see who owes who.</p><button class="ui-btn block" type="button" id="h-first">' + icon('add') + ' Make a group</button></div>' +
        '<div class="bl-sec"><div class="bl-sh"><h2>Start one for</h2></div><div class="bl-starts">' + STARTS.map(function (st, i) { return '<button class="bl-start" type="button" data-st="' + i + '" style="--c:' + GCOLS[st[2]] + '"><span class="bl-pic" style="--c:' + GCOLS[st[2]] + '">' + GICONS[st[1]] + '</span>' + st[0] + '</button>'; }).join('') + '</div></div>' +
        '<div class="bl-how"><h2>How it works</h2>' +
        '<div class="row"><span class="ic" style="--c:#3b6fd8">' + icon('people') + '</span><span><b>Make a group</b><small>Your flat, a holiday, a night out. Add who’s in it.</small></span></div>' +
        '<div class="row"><span class="ic" style="--c:#e8590c">' + icon('receipt') + '</span><span><b>Add what people pay</b><small>Split equally or any way you like, in any currency.</small></span></div>' +
        '<div class="row"><span class="ic" style="--c:#12a37f">' + icon('swap') + '</span><span><b>Settle up</b><small>See who owes who, in as few payments as possible.</small></span></div></div>';
      $('#h-first').onclick = function () { openGrp(null); };
      $$('#h-body [data-st]').forEach(function (b) { b.onclick = function () { openGrp(null, STARTS[+b.getAttribute('data-st')]); }; });
      return;
    }
    var o = overall(), owing = [];
    live().forEach(function (g) { myLines(g).forEach(function (t) { owing.push(t); }); });
    var h = hero(o.main.bal, o.main.owed, o.main.owe, S.code, owing.length ? '<div class="btns"><button type="button" id="h-up">' + icon('swap') + 'Settle up</button><button type="button" class="ghost" id="h-nudge">' + icon('bell') + 'Remind</button></div>' : '');
    if (o.others.length) h += '<p class="bl-note">Plus ' + o.others.map(function (x) { return (x.v > 0 ? 'you’re owed ' : 'you owe ') + money(x.v, x.c); }).join(' and ') + ' in other currencies.</p>';
    var open = gs.filter(function (g) { return !g.arch; }), arch = gs.filter(function (g) { return g.arch; });
    var FILS = [['all', 'All'], ['owed', 'Owe you'], ['owe', 'You owe'], ['even', 'Settled']];
    var pick = open.filter(function (g) { var v = myBal(g); return FIL === 'all' || (FIL === 'owed' ? v > .005 : FIL === 'owe' ? v < -.005 : Math.abs(v) <= .005); });
    if (open.length > 2) h += '<div class="bl-fil" id="h-fil">' + FILS.map(function (f) { return '<button type="button" data-f="' + f[0] + '"' + (FIL === f[0] ? ' class="on"' : '') + ' aria-pressed="' + (FIL === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div>';
    h += '<div class="bl-sec" style="margin-top:14px">' + (pick.length ? '<div class="bl-list">' + pick.sort(function (a, b) { return Math.abs(myBal(b)) - Math.abs(myBal(a)); }).map(groupCard).join('') + '</div>' : '<p class="bl-note" style="padding-top:4px">No groups here.</p>') + '</div>';
    if (arch.length) h += '<button class="bl-fold' + (SHOWARCH ? ' open' : '') + '" type="button" id="h-arch" aria-expanded="' + SHOWARCH + '">' + icon('check') + (arch.length === 1 ? '1 settled group' : arch.length + ' settled groups') + icon('forward') + '</button>' + (SHOWARCH ? '<div class="bl-list" style="margin-top:10px">' + arch.map(groupCard).join('') + '</div>' : '');
    h += '<div style="padding:16px var(--side) 0"><button class="ui-btn gray block" type="button" id="h-new">' + icon('add') + ' Make a group</button></div><div style="height:48px"></div>';
    $('#h-body').innerHTML = h;
    $$('#h-body [data-g]').forEach(function (b) { b.onclick = function () { openGroup(b.getAttribute('data-g')); }; });
    $$('#h-fil [data-f]').forEach(function (b) { b.onclick = function () { FIL = b.getAttribute('data-f'); renderHome(); }; });
    if ($('#h-arch')) $('#h-arch').onclick = function () { SHOWARCH = !SHOWARCH; renderHome(); };
    $('#h-new').onclick = function () { openGrp(null); };
    if ($('#h-up')) $('#h-up').onclick = function () { openUp({ all: true }); };
    if ($('#h-nudge')) $('#h-nudge').onclick = function () { openUp({ all: true, nudge: true }); };
  }

  /* ---------- Friends ---------- */
  function renderFriends() {
    var fs = friends();
    if (!fs.length) { $('#f-body').innerHTML = '<div class="bl-first">' + ART_FIRST + '<b>Everyone you split with</b><p>Friends from your groups show here, with what you and each of them owe across every group.</p><button class="ui-btn block" type="button" id="f-first">' + icon('add') + ' Add a cost with a friend</button></div>'; $('#f-first').onclick = function () { openFriendNew(); }; return; }
    var o = overall(), h = hero(o.main.bal, o.main.owed, o.main.owe, S.code, '');
    var owed = fs.filter(function (f) { return f.bal > .005; }), owe = fs.filter(function (f) { return f.bal < -.005; }), even = fs.filter(function (f) { return Math.abs(f.bal) <= .005; });
    var row = function (f) { var gn = f.groups.filter(function (x) { return !x.g.solo; }).map(function (x) { return x.g.name; }), two = f.groups.some(function (x) { return x.g.solo && x.g.items.length; }); return '<button class="bl-fr" type="button" data-f="' + esc(f.k) + '">' + avName(f.name) + '<span class="m"><b>' + esc(f.name) + '</b><small>' + (gn.length ? 'In ' + gn.slice(0, 2).map(esc).join(' and ') + (gn.length > 2 ? ' and ' + (gn.length - 2) + ' more' : '') + (two ? ', and just you two' : '') : 'Just you two') + '</small></span><span class="bl-amt">' + (f.bal > .005 ? '<small class="pos">owes you</small><b class="pos">' + money(f.bal, S.code) + '</b>' : f.bal < -.005 ? '<small class="neg">you owe</small><b class="neg">' + money(f.bal, S.code) + '</b>' : '<small class="zero">settled up</small>') + '</span></button>'; };
    var sec = function (t, l) { return l.length ? '<div class="bl-sec"><div class="bl-sh"><h2>' + t + '</h2><span>' + l.length + '</span></div><div class="bl-box">' + l.map(row).join('') + '</div></div>' : ''; };
    h += sec('Owe you', owed) + sec('You owe', owe) + sec('Settled up', even);
    h += '<div style="padding:16px var(--side) 0"><button class="ui-btn gray block" type="button" id="f-new">' + icon('add') + ' Add a cost with a friend</button></div><div style="height:48px"></div>';
    $('#f-body').innerHTML = h;
    $$('#f-body [data-f]').forEach(function (b) { b.onclick = function () { openFriend(b.getAttribute('data-f')); }; });
    $('#f-new').onclick = function () { openFriendNew(); };
  }

  /* ---------- Activity: every cost and payment, newest first ---------- */
  var AQ = '', AK = 'all';
  function feed(gs) {
    var out = [];
    gs.forEach(function (g) { g.items.forEach(function (x) { out.push({ g: g, x: x, k: x.date, at: x.at || 0 }); }); g.pays.forEach(function (p) { out.push({ g: g, p: p, k: p.date, at: p.at || 0 }); }); });
    return out.sort(function (a, b) { return a.k < b.k ? 1 : a.k > b.k ? -1 : b.at - a.at; });
  }
  // one line for a cost or a payment
  function expRow(r, opts) {
    var g = r.g, me = meOf(g), o = opts || {};
    var place = o.place ? (g.solo ? 'With ' + esc(g.people.filter(function (p) { return !p.me; }).map(function (p) { return p.name; })[0] || '') : esc(g.name)) + ' · ' : '';
    var d = parse(r.k), day = o.day ? '<span class="day">' + d.toLocaleDateString('en-GB', { month: 'short' }) + '<b>' + d.getDate() + '</b></span>' : '';
    if (r.p) {
      var p = r.p, mine = p.from === me ? 'you paid' : p.to === me ? 'you got' : '';
      return '<button class="bl-exp" type="button" data-py="' + g.id + '|' + p.id + '">' + day + '<span class="bl-cat" style="--cc:var(--owed)">' + icon('swap') + '</span><span class="m"><b>' + esc(who(g, p.from, true)) + ' paid ' + esc(who(g, p.to)) + '</b><small>' + place + 'A payment' + (p.how === 'cash' ? ' in cash' : p.how === 'bank' ? ' by bank transfer' : '') + '</small></span><span class="bl-amt">' + (mine ? '<small class="' + (p.from === me ? 'neg' : 'pos') + '">' + mine + '</small>' : '') + '<b>' + money(p.amt, g.cur) + '</b></span></button>';
    }
    var x = r.x, c = catOf(x.cat), s = side(g, x), pd = payers(g, x), many = Object.keys(pd).length > 1;
    var paid = x.kind === 'in' ? esc(who(g, x.by, true)) + ' got ' + money(x.amt, g.cur) : (many ? Object.keys(pd).length + ' people paid ' : esc(who(g, x.by, true)) + ' paid ') + money(x.amt, g.cur);
    var orig = x.cur && x.cur !== g.cur && x.orig ? ' (' + money(x.orig, x.cur) + ')' : '';
    var me2 = Math.abs(s) < .005 ? '<small class="zero">' + ((shares(g, x)[me] || 0) || (pd[me] || 0) ? 'even' : 'not in it') + '</small>' : x.kind === 'in' ? (s > 0 ? '<small class="pos">you get back</small><b class="pos">' + money(s, g.cur) + '</b>' : '<small class="neg">you owe</small><b class="neg">' + money(s, g.cur) + '</b>') : (s > 0 ? '<small class="pos">you lent</small><b class="pos">' + money(s, g.cur) + '</b>' : '<small class="neg">you borrowed</small><b class="neg">' + money(s, g.cur) + '</b>');
    return '<button class="bl-exp" type="button" data-x="' + g.id + '|' + x.id + '">' + day + '<span class="bl-cat" style="--cc:' + (x.kind === 'in' ? 'var(--owed)' : c.c) + '">' + (x.ph ? '<img alt="" src="' + x.ph + '">' : x.kind === 'in' ? icon('import') : c.ic) + (x.rep ? '<span class="rp">' + icon('repeat') + '</span>' : '') + '</span><span class="m"><b>' + esc(x.t) + '</b><small>' + place + paid + orig + '</small></span><span class="bl-amt">' + me2 + '</span></button>';
  }
  function wireRows(el) {
    $$(el + ' [data-x]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-x').split('|'), g = groupOf(p[0]); if (!g) return; var x = g.items.filter(function (i) { return i.id === p[1]; })[0]; if (x) openDet(g, x); }; });
    $$(el + ' [data-py]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-py').split('|'), g = groupOf(p[0]); if (!g) return; var y = g.pays.filter(function (i) { return i.id === p[1]; })[0]; if (y) openPay(g, { edit: y }); }; });
  }
  function renderAct() {
    var all = feed(live());
    if (!all.length) { $('#a-body').innerHTML = '<div class="bl-first">' + ART_FIRST + '<b>Nothing yet</b><p>Every cost and payment in your groups shows here, newest first.</p></div>'; return; }
    $('#a-body').innerHTML = '<label class="ui-search" style="margin-top:14px">' + icon('search') + '<input enterkeyhint="search" type="search" id="a-q" placeholder="Search costs, people and groups" aria-label="Search"></label>' +
      '<div class="bl-fil" id="a-fil">' + [['all', 'All'], ['mine', 'Involving you'], ['cost', 'Costs'], ['pay', 'Payments']].map(function (f) { return '<button type="button" data-k="' + f[0] + '"' + (AK === f[0] ? ' class="on"' : '') + ' aria-pressed="' + (AK === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div><div id="a-list"></div>';
    var qi = $('#a-q'); qi.value = AQ; qi.oninput = function () { AQ = qi.value; actList(); };
    $$('#a-fil [data-k]').forEach(function (b) { b.onclick = function () { AK = b.getAttribute('data-k'); $$('#a-fil [data-k]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); actList(); }; });
    actList();
  }
  function actList() {
    var all = feed(live()), q = AQ.trim().toLowerCase();
    var list = all.filter(function (r) {
      if (AK === 'cost' && !r.x) return false; if (AK === 'pay' && !r.p) return false; if (AK === 'mine' && !(r.x ? Math.abs(side(r.g, r.x)) > .005 : r.p.from === meOf(r.g) || r.p.to === meOf(r.g))) return false;
      if (!q) return true;
      var words = (r.x ? r.x.t + ' ' + catOf(r.x.cat).t + ' ' + pname(r.g, r.x.by) + ' ' + (r.x.note || '') : pname(r.g, r.p.from) + ' ' + pname(r.g, r.p.to) + ' payment') + ' ' + r.g.name + ' ' + r.g.people.map(function (p) { return p.name; }).join(' ');
      return words.toLowerCase().indexOf(q) >= 0;
    });
    var h = '', lastD = '';
    list.slice(0, 120).forEach(function (r) { if (r.k !== lastD) { if (lastD) h += '</div>'; h += '<div class="bl-day">' + dayWord(r.k) + '</div><div class="bl-box bl-rows">'; lastD = r.k; } h += expRow(r, { place: true }); });
    if (lastD) h += '</div>';
    if (!list.length) h += '<p class="bl-note" style="padding-top:16px">Nothing matches.</p>';
    if (list.length > 120) h += '<p class="bl-note">Showing the latest 120. Search to find older ones.</p>';
    $('#a-list').innerHTML = h + '<div style="height:48px"></div>';
    wireRows('#a-list');
  }

  /* ---------- one group ---------- */
  var CG = null, VIEW = 'exp', GQ = '';
  function openGroup(id, view) { CG = groupOf(id); if (!CG) return; if (CG.solo) { openFriend(fkey(CG.people.filter(function (p) { return !p.me; })[0].name)); return; } VIEW = view || 'exp'; GQ = ''; renderGroup(); UI.push('grp'); }
  function band(g, top) { return '<div class="bl-gband' + (g.photo ? ' ph' : '') + '" style="--c:' + GCOLS[g.col || 0] + '">' + (g.photo ? '<img alt="" src="' + g.photo + '">' : pattern(g.id)) + '<div class="bl-gtop"><button class="bl-glass round" type="button" data-back aria-label="Back">' + icon('back') + '</button>' + (top || '') + '</div></div>'; }
  function renderGroup() {
    var g = CG; if (!g || S.groups.indexOf(g) < 0) return;
    var me = meOf(g), v = myBal(g), lines = myLines(g), plan = settle(g);
    $('#g-nt').textContent = g.name;
    var h = band(g, '<button class="bl-glass" type="button" data-gedit>Edit</button>') + '<div class="bl-ghead">' + gpic(g) + '<h1>' + esc(g.name) + '</h1>' +
      '<div class="who"><span class="bl-avs" style="--c2:var(--bg)">' + g.people.slice(0, 6).map(function (p) { return av(g, p.id, 'sm'); }).join('') + '</span><span>' + g.people.length + ' people' + (g.cur !== S.code ? ' · in ' + esc((CUR[g.cur] || [])[1] || g.cur) + 's' : '') + '</span></div>' +
      '<div class="bl-you">' + (v > .005 ? 'You’re owed <b class="pos">' + money(v, g.cur) + '</b> in all' : v < -.005 ? 'You owe <b class="neg">' + money(v, g.cur) + '</b> in all' : g.items.length ? 'You’re settled up' : 'Nothing added yet') +
      lines.slice(0, 3).map(function (t) { return '<span class="ln">' + (t.to === me ? esc(pname(g, t.from)) + ' owes you <b class="pos">' + money(t.amt, g.cur) + '</b>' : 'You owe ' + esc(pname(g, t.to)) + ' <b class="neg">' + money(t.amt, g.cur) + '</b>') + '</span>'; }).join('') + (lines.length > 3 ? '<span class="ln">and ' + (lines.length - 3) + ' more</span>' : '') + '</div></div>' +
      '<div class="bl-pills">' + (plan.length ? '<button type="button" class="main' + (v >= -.005 ? ' ok' : '') + '" id="g-up">' + icon('swap') + 'Settle up</button><button type="button" id="g-nudge">' + icon('bell') + 'Remind</button>' : '<button type="button" id="g-pay">' + icon('wallet') + 'Record a payment</button>') + '<button type="button" id="g-share">' + icon('share') + 'Share</button></div>';
    $('#g-head').innerHTML = h;
    $$('#g-view [data-v]').forEach(function (x) { var on = x.getAttribute('data-v') === VIEW; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    if (VIEW === 'tot' && !UI.on('tot')) VIEW = 'exp';
    if (VIEW === 'exp') renderSpend(g); else if (VIEW === 'bal') renderBal(g); else renderTot(g);
    wireBack('#g-head');
    $$('#g-head [data-gedit]').forEach(function (b) { b.onclick = function () { openGrp(g); }; });
    if ($('#g-up')) $('#g-up').onclick = function () { openUp({ g: g }); };
    if ($('#g-nudge')) $('#g-nudge').onclick = function () { openUp({ g: g, nudge: true }); };
    if ($('#g-pay')) $('#g-pay').onclick = function () { openPay(g, {}); };
    $('#g-share').onclick = function () { copy(summary(g), 'Copied. Paste it in your group chat'); };
  }
  function wireBack(el) { $$(el + ' [data-back]').forEach(function (b) { b.onclick = goBack; }); }

  function renderSpend(g) {
    var rows = feed([g]), q = GQ.trim().toLowerCase(), h = '';
    var reps = UI.on('repeat') ? (g.reps || []).filter(function (r) { return r.on !== false; }) : [];
    if (reps.length) h += '<div class="bl-reps">' + reps.map(function (r) { var c = catOf(r.x.cat); return '<div class="bl-rep"><span class="bl-cat" style="--cc:' + c.c + '">' + c.ic + '<span class="rp">' + icon('repeat') + '</span></span><span class="m"><b>' + esc(r.x.t) + '</b><small>' + money(r.x.amt, g.cur) + (r.every === 'week' ? ' every week' : ' every month') + ' · next ' + nice(r.next, { day: 'numeric', month: 'short' }) + '</small></span><button type="button" data-stop="' + r.id + '">Stop</button></div>'; }).join('') + '</div>';
    if (!rows.length) {
      h += '<div class="bl-first">' + ART_FIRST + '<b>Nothing added yet</b><p>Add the first cost: what it was, who paid and who it’s for.</p><button class="ui-btn block" type="button" id="g-first">' + icon('add') + ' Add a cost</button></div>';
      $('#g-body').innerHTML = h; $('#g-first').onclick = function () { openExp(g, null); }; wireStops(g); return;
    }
    if (rows.length > 8) h += '<label class="ui-search bl-find">' + icon('search') + '<input enterkeyhint="search" type="search" id="g-q" placeholder="Search this group" aria-label="Search this group"></label>';
    h += '<div id="g-list"></div>';
    $('#g-body').innerHTML = h;
    if ($('#g-q')) { $('#g-q').value = GQ; $('#g-q').oninput = function () { GQ = this.value; spendList(g); }; }
    wireStops(g); spendList(g);
  }
  function spendList(g) {
    var q = GQ.trim().toLowerCase(), rows = feed([g]).filter(function (r) { if (!q) return true; var w = r.x ? r.x.t + ' ' + catOf(r.x.cat).t + ' ' + pname(g, r.x.by) + ' ' + (r.x.note || '') : pname(g, r.p.from) + ' ' + pname(g, r.p.to) + ' payment'; return w.toLowerCase().indexOf(q) >= 0; });
    var h = '', lastM = '', months = {};
    rows.forEach(function (r) { if (r.x && r.x.kind !== 'in') { var m = r.k.slice(0, 7); months[m] = r2((months[m] || 0) + r.x.amt); } });
    rows.forEach(function (r) {
      var m = r.k.slice(0, 7);
      if (m !== lastM) { if (lastM) h += '</div>'; h += '<div class="bl-month"><span>' + parse(r.k).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) + '</span>' + (months[m] ? '<b>' + money(months[m], g.cur) + ' spent</b>' : '') + '</div><div class="bl-box bl-rows">'; lastM = m; }
      h += '<div class="ui-swipe" data-sw="' + (r.x ? 'x' : 'p') + '|' + (r.x || r.p).id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row">' + expRow(r, { day: true }) + '</div></div>';
    });
    if (lastM) h += '</div>';
    if (!rows.length) h = '<p class="bl-note" style="padding-top:16px">Nothing matches.</p>';
    $('#g-list').innerHTML = h;
    wireRows('#g-list');
    $$('#g-list [data-sw]').forEach(function (w) { UI.swipeRow(w, function () { var p = w.getAttribute('data-sw').split('|'); if (p[0] === 'x') delCost(g, p[1]); else delPay(g, p[1]); }); });
  }
  function wireStops(g) {
    $$('#g-body [data-stop]').forEach(function (b) { b.onclick = function () { var r = g.reps.filter(function (x) { return x.id === b.getAttribute('data-stop'); })[0]; if (!r) return; r.on = false; save(); renderGroup(); UI.toast(r.x.t + ' won’t be added again', { undo: function () { r.on = true; save(); renderGroup(); } }); }; });
  }
  function delCost(g, id) {
    var i = g.items.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var x = g.items.splice(i, 1)[0]; save(); refresh();
    UI.toast(x.t + ' deleted', { undo: function () { g.items.splice(i, 0, x); save(); refresh(); } });
  }
  function delPay(g, id) {
    var i = g.pays.findIndex(function (p) { return p.id === id; }); if (i < 0) return; var p = g.pays.splice(i, 1)[0]; save(); refresh();
    UI.toast('Payment deleted', { undo: function () { g.pays.splice(i, 0, p); save(); refresh(); } });
  }

  function renderBal(g) {
    var b = balances(g), plan = settle(g), h = '', me = meOf(g);
    if (!plan.length) h += '<div class="bl-even">' + ART_EVEN + '<b>' + (g.items.length ? 'Everyone’s settled up' : 'Nothing to settle yet') + '</b><p>' + (g.items.length ? money(spent(g), g.cur) + ' spent between ' + g.people.length + ' people, and nobody owes anything.' : 'Add a cost and who owes who shows here.') + '</p></div>';
    else h += '<div class="bl-sec" style="margin-top:18px"><div class="bl-sh"><h2>To settle up</h2><span>' + plan.length + (plan.length === 1 ? ' payment' : ' payments') + '</span></div><div class="bl-box bl-rows">' + plan.map(function (t, i) { return upRow(g, t, i); }).join('') + '</div></div>';
    if (g.people.length > 2 && g.items.length) h += '<div class="bl-simp"><span class="m"><b>Fewer payments</b><small>' + (g.simp === false ? 'Each person pays back exactly who they owe.' : 'Debts are combined, so it takes as few payments as possible.') + '</small></span><button class="ui-switch" type="button" role="switch" id="g-simp" aria-label="Fewer payments"></button></div>';
    var mx = Math.max.apply(null, g.people.map(function (p) { return Math.abs(b[p.id] || 0); }).concat([.01]));
    h += '<div class="bl-sec"><div class="bl-sh"><h2>Everyone</h2><span>' + money(spent(g), g.cur) + ' spent</span></div><div class="bl-box bl-rows">' + g.people.map(function (p) {
      var v = b[p.id] || 0, w = (Math.abs(v) / mx * 100).toFixed(1);
      return '<div class="bl-bal"><div class="who">' + av(g, p.id, 'sm') + '<span class="nm">' + esc(p.me ? S.me : p.name) + '</span><b class="' + (v > .005 ? 'pos' : v < -.005 ? 'neg' : 'zero') + '">' + (v > .005 ? 'gets back ' + money(v, g.cur) : v < -.005 ? 'owes ' + money(v, g.cur) : 'settled up') + '</b></div><div class="l">' + (v < -.005 ? '<i style="width:' + w + '%"></i>' : '') + '</div><div class="r">' + (v > .005 ? '<i style="width:' + w + '%"></i>' : '') + '</div></div>';
    }).join('') + '</div></div>';
    // who pays next: whoever has paid least for their share
    if (g.people.length > 2 && plan.length) { var low = g.people.slice().sort(function (a, c) { return (b[a.id] || 0) - (b[c.id] || 0); })[0]; if (low && (b[low.id] || 0) < -.005) h += '<div class="bl-next">' + av(g, low.id) + '<span class="m"><b>' + esc(low.me ? 'You' : low.name) + (low.me ? ' could pay next' : ' could pay next') + '</b>' + (low.me ? 'You’ve paid the least for your share, so the next round is yours.' : esc(low.name) + ' has paid the least for their share, so the next round is theirs.') + '</span></div>'; }
    h += '<div style="padding:16px var(--side) 0"><button class="ui-btn gray block" type="button" id="g-pay2">' + icon('wallet') + ' Record a payment</button></div>';
    $('#g-body').innerHTML = h;
    if ($('#g-simp')) { UI.sw($('#g-simp'), g.simp !== false); $('#g-simp').onclick = function () { g.simp = g.simp === false; save(); renderGroup(); renderHome(); }; }
    wireUp('#g-body', g, plan);
    $('#g-pay2').onclick = function () { openPay(g, {}); };
  }
  // one payment to settle up, with Paid and a nudge
  function upRow(g, t, i, place) {
    return '<div class="bl-up">' + av(g, t.from, 'sm') + '<span class="arrow">' + icon('forward') + '</span>' + av(g, t.to, 'sm') + '<span class="m"><b>' + money(t.amt, g.cur) + '</b>' + esc(who(g, t.from, true)) + ' ' + (isMe(g, t.from) ? 'pay ' : 'pays ') + esc(who(g, t.to)) + (place ? ' · ' + esc(g.solo ? 'just you two' : g.name) : '') + '</span><span class="acts">' + (isMe(g, t.from) ? '' : '<button type="button" class="nudge" data-nudge="' + i + '" aria-label="Remind ' + esc(pname(g, t.from)) + '">' + icon('bell') + '</button>') + '<button type="button" data-paid="' + i + '">Paid</button></span></div>';
  }
  function wireUp(el, g, plan, after) {
    $$(el + ' [data-paid]').forEach(function (b) { b.onclick = function () { var t = plan[+b.getAttribute('data-paid')]; if (t) openPay(g, { from: t.from, to: t.to, amt: t.amt, after: after }); }; });
    $$(el + ' [data-nudge]').forEach(function (b) { b.onclick = function () { var t = plan[+b.getAttribute('data-nudge')]; if (t) copy(nudge(g, t), 'Copied. Paste it to ' + pname(g, t.from)); }; });
  }

  function renderTot(g) {
    var tot = spent(g), me = meOf(g), costs = g.items.filter(function (x) { return x.kind !== 'in'; }), h = '';
    if (!tot) { $('#g-body').innerHTML = '<div class="bl-even">' + ART_EVEN + '<b>No totals yet</b><p>Once there are costs, what the group spends on what shows here.</p></div>'; return; }
    var mine = 0, paid = 0; costs.forEach(function (x) { mine += shares(g, x)[me] || 0; paid += payers(g, x)[me] || 0; });
    h += '<div class="bl-sec" style="margin-top:18px"><div class="bl-figs"><div><b>' + money(tot, g.cur) + '</b><small>spent in all</small></div><div><b>' + money(mine, g.cur) + '</b><small>your share</small></div><div><b>' + money(paid, g.cur) + '</b><small>you paid</small></div><div><b>' + costs.length + '</b><small>' + (costs.length === 1 ? 'cost' : 'costs') + ', ' + money(tot / Math.max(1, costs.length), g.cur) + ' on average</small></div></div></div>';
    var by = {}; costs.forEach(function (x) { by[x.cat || 'other'] = (by[x.cat || 'other'] || 0) + x.amt; });
    var cats = Object.keys(by).sort(function (a, c) { return by[c] - by[a]; }), R = 56, C = 2 * Math.PI * R, at = 0;
    var arcs = cats.map(function (k) { var f = by[k] / tot, l = Math.max(0, f * C - (cats.length > 1 ? 3 : 0)), o = '<circle cx="70" cy="70" r="' + R + '" fill="none" stroke="' + catOf(k).c + '" stroke-width="16" stroke-dasharray="' + l.toFixed(2) + ' ' + C.toFixed(2) + '" stroke-dashoffset="' + (-at).toFixed(2) + '" transform="rotate(-90 70 70)"/>'; at += f * C; return o; }).join('');
    h += '<div class="bl-sec"><div class="bl-sh"><h2>What it went on</h2></div><div class="bl-box"><div class="bl-donut"><div class="ring"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="16"/>' + arcs + '</svg><div><span><b>' + money(tot, g.cur) + '</b><small>spent</small></span></div></div><div class="bl-leg">' + cats.slice(0, 6).map(function (k) { return '<div><em style="background:' + catOf(k).c + '"></em><span>' + catOf(k).t + '</span><b>' + Math.round(by[k] / tot * 100) + '%</b></div>'; }).join('') + '</div></div></div></div>';
    // each month, in what it went on
    var months = {}; costs.forEach(function (x) { var m = x.date.slice(0, 7), o = months[m] = months[m] || {}; o[x.cat || 'other'] = (o[x.cat || 'other'] || 0) + x.amt; });
    var mk = Object.keys(months).sort().slice(-6);
    if (mk.length > 1) h += '<div class="bl-sec"><div class="bl-sh"><h2>Each month</h2></div><div class="bl-box bl-chart"><div id="g-bars"></div></div></div>';
    var pd = {}, sh = {}; g.people.forEach(function (p) { pd[p.id] = 0; sh[p.id] = 0; }); costs.forEach(function (x) { var a = payers(g, x), s = shares(g, x); Object.keys(a).forEach(function (id) { pd[id] = (pd[id] || 0) + a[id]; }); Object.keys(s).forEach(function (id) { sh[id] = (sh[id] || 0) + s[id]; }); });
    var mx = Math.max.apply(null, g.people.map(function (p) { return Math.max(pd[p.id], sh[p.id]); }).concat([1]));
    h += '<div class="bl-sec"><div class="bl-sh"><h2>Paid and share</h2></div><div class="bl-box"><div class="bl-bars">' + g.people.map(function (p) { var c = p.me ? 'var(--ink)' : pcol(p.name); return '<div class="bl-bar">' + av(g, p.id, 'sm') + '<span class="nm">' + esc(p.me ? S.me : p.name) + '</span><b>paid ' + money(pd[p.id], g.cur) + '<br>share ' + money(sh[p.id], g.cur) + '</b><i><em style="width:' + (pd[p.id] / mx * 100).toFixed(1) + '%;background:' + c + '"></em></i><i style="height:5px;margin-top:-2px"><em style="width:' + (sh[p.id] / mx * 100).toFixed(1) + '%;background:' + c + ';opacity:.35"></em></i></div>'; }).join('') + '</div></div><p class="bl-note">The thick bar is what each person paid; the thin one is their share.</p></div>';
    // good to know
    var big = costs.slice().sort(function (a, c) { return c.amt - a.amt; })[0], most = g.people.slice().sort(function (a, c) { return pd[c.id] - pd[a.id]; })[0];
    var n = {}; costs.forEach(function (x) { n[x.by] = (n[x.by] || 0) + 1; }); var often = Object.keys(n).sort(function (a, c) { return n[c] - n[a]; })[0];
    var days = {}; costs.forEach(function (x) { days[x.date] = (days[x.date] || 0) + x.amt; }); var bigDay = Object.keys(days).sort(function (a, c) { return days[c] - days[a]; })[0];
    h += '<div class="bl-sec"><div class="bl-sh"><h2>Good to know</h2></div><div class="bl-box bl-facts">' +
      '<div class="bl-fact">' + av(g, most.id, 'sm') + '<span class="m"><b>' + esc(who(g, most.id, true)) + (isMe(g, most.id) ? ' paid the most' : ' paid the most') + '</b>' + Math.round(pd[most.id] / tot * 100) + '% of everything</span><span class="v">' + money(pd[most.id], g.cur) + '</span></div>' +
      (often ? '<div class="bl-fact">' + av(g, often, 'sm') + '<span class="m"><b>' + esc(who(g, often, true)) + ' paid for the most things</b>' + n[often] + ' of ' + costs.length + ' costs</span><span class="v">' + n[often] + '</span></div>' : '') +
      '<div class="bl-fact"><span class="bl-cat" style="--cc:' + catOf(big.cat).c + '">' + catOf(big.cat).ic + '</span><span class="m"><b>' + esc(big.t) + '</b>The biggest cost, ' + nice(big.date, { day: 'numeric', month: 'short' }) + '</span><span class="v">' + money(big.amt, g.cur) + '</span></div>' +
      (bigDay ? '<div class="bl-fact"><span class="bl-cat" style="--cc:var(--accent)">' + icon('calendar') + '</span><span class="m"><b>' + nice(bigDay, { weekday: 'long', day: 'numeric', month: 'long' }) + '</b>The day the most was spent</span><span class="v">' + money(days[bigDay], g.cur) + '</span></div>' : '') +
      '</div></div>';
    $('#g-body').innerHTML = h;
    if ($('#g-bars')) UI.bars($('#g-bars'), { items: mk.map(function (m) { var o = months[m]; return { label: parse(m + '-01').toLocaleDateString('en-GB', { month: 'short' }), v: Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0), parts: CATS.filter(function (c) { return o[c.id]; }).map(function (c) { return { v: o[c.id], c: c.c }; }) }; }), height: 140, fmt: function (v) { return money(v, g.cur); } });
  }
  $$('#g-view [data-v]').forEach(function (b) { b.onclick = function () { VIEW = b.getAttribute('data-v'); renderGroup(); }; });

  /* ---------- words to paste ---------- */
  function copy(text, done) {
    try { navigator.clipboard.writeText(text).then(function () { UI.toast(done || 'Copied'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  }
  function nudge(g, t) {
    var place = g.solo ? '' : ' for ' + g.name;
    return isMe(g, t.to) ? 'Hi ' + pname(g, t.from) + ', a quick reminder' + place + ': you owe me ' + money(t.amt, g.cur) + '. No rush, thanks.' : 'Hi ' + pname(g, t.from) + ', a quick reminder' + place + ': you owe ' + pname(g, t.to) + ' ' + money(t.amt, g.cur) + '.';
  }
  function summary(g) {
    var plan = settle(g), lines = [g.name + ': ' + money(spent(g), g.cur) + ' spent between ' + g.people.length + ' people'];
    lines.push(''); if (plan.length) { lines.push('To settle up:'); plan.forEach(function (t) { lines.push('· ' + pname(g, t.from) + ' pays ' + pname(g, t.to) + ' ' + money(t.amt, g.cur)); }); } else lines.push('Everyone’s settled up.');
    return lines.join('\\n');
  }
  function csv(gs) {
    var q = function (v) { v = String(v == null ? '' : v); return /[",\\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var out = ['Group,Date,What,Category,Amount,Currency,Paid by,Split between,Notes'];
    gs.forEach(function (g) {
      g.items.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (x) { var sh = shares(g, x); out.push([g.solo ? 'With ' + g.name : g.name, x.date, (x.kind === 'in' ? 'Money in: ' : '') + x.t, catOf(x.cat).t, x.amt.toFixed(dec(g.cur)), g.cur, Object.keys(payers(g, x)).map(function (id) { return pname(g, id); }).join(' and '), Object.keys(sh).map(function (id) { return pname(g, id) + ' ' + sh[id].toFixed(dec(g.cur)); }).join('; '), x.note || ''].map(q).join(',')); });
      g.pays.forEach(function (p) { out.push([g.solo ? 'With ' + g.name : g.name, p.date, 'Payment: ' + pname(g, p.from) + ' to ' + pname(g, p.to), '', p.amt.toFixed(dec(g.cur)), g.cur, pname(g, p.from), pname(g, p.to), p.note || ''].map(q).join(',')); });
    });
    return out.join('\\n');
  }

  /* ---------- a cost ---------- */
  var XF = null;
  var rnd = function (v, d) { var u = Math.pow(10, d); return Math.round(v * u) / u; };
  function openExp(g, x, o) {
    if (!g) { openPick(); return; }
    o = o || {};
    var ids = g.people.map(function (p) { return p.id; });
    XF = { g: g, x: x || null, kind: x ? x.kind || 'cost' : 'cost', cur: x && x.cur ? x.cur : g.cur, rate: x && x.rate ? x.rate : null, rateOwn: !!(x && x.rateOwn), by: x ? x.by : (o.by || meOf(g)), multi: !!(x && x.byx), byx: x && x.byx ? JSON.parse(JSON.stringify(x.byx)) : {},
      split: x && x.split ? JSON.parse(JSON.stringify(x.split)) : { mode: 'eq', who: ids.slice() }, cat: x ? x.cat : null, catSet: !!x, date: x ? x.date : today(), rep: '', ph: x ? x.ph || null : null };
    if (!XF.split.who) XF.split.who = ids.slice();
    if (x && x.rep) { var r = (g.reps || []).filter(function (y) { return y.id === x.rep && y.on !== false; })[0]; if (r) XF.rep = r.every; }
    $('#x-t').textContent = x ? 'Change cost' : g.solo ? 'With ' + g.people.filter(function (p) { return !p.me; })[0].name : 'Add a cost'; $('#x-save').textContent = x ? 'Save' : 'Add'; $('#x-del').hidden = !x;
    $('#x-what').value = x ? x.t : (o.t || ''); $('#x-amt').value = x ? (x.orig || x.amt).toFixed(dec(XF.cur)) : ''; $('#x-note').value = x ? x.note || '' : '';
    if (o.dup) { XF.x = null; XF.date = today(); $('#x-t').textContent = 'Add a cost'; $('#x-save').textContent = 'Add'; $('#x-del').hidden = true; XF.rep = ''; }
    paintExp(); UI.sheet('sh-exp');
    if (XF.cur !== g.cur && !XF.rate) getRate();
  }
  var amtNow = function () { return readAmt($('#x-amt').value); };
  // the cost in the group's money
  function inGroup(v) { var g = XF.g; return XF.cur === g.cur ? rnd(v, dec(g.cur)) : XF.rate ? rnd(v * XF.rate, dec(g.cur)) : 0; }
  function paintExp() {
    var g = XF.g, sp = XF.split, ids = g.people.map(function (p) { return p.id; }), A = amtNow(), c = XF.cur;
    $$('#x-kind [data-k]').forEach(function (b) { var on = b.getAttribute('data-k') === XF.kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { XF.kind = b.getAttribute('data-k'); paintExp(); }; });
    $('#x-kindsay').textContent = XF.kind === 'in' ? 'Money the group got back, like a deposit or a refund. Whoever got it owes everyone their part.' : '';
    $('#x-kindsay').hidden = XF.kind !== 'in';
    $('#x-what').placeholder = XF.kind === 'in' ? 'What was it? Deposit back, a refund…' : 'What was it? Pizza, train tickets…';
    $('#x-sym').innerHTML = esc(sym(c)) + (c !== g.cur ? ' <small>' + c + '</small>' : '');
    var canFx = UI.on('fx'); $('#x-curb').disabled = !canFx; $('#x-curb').setAttribute('aria-label', canFx ? 'Currency: ' + ((CUR[c] || [])[1] || c) + '. Change it' : 'Currency');
    // the rate
    var fx = $('#x-fx');
    if (c === g.cur) fx.innerHTML = '';
    else if (XF.rate) fx.innerHTML = (A ? '= <b>' + money(inGroup(A), g.cur) + '</b> · ' : '') + '1 ' + c + ' = ' + XF.rate.toFixed(4) + ' ' + g.cur + (XF.rateOwn ? ', your rate' : XF.rateDay ? ', the European Central Bank\\'s rate on ' + nice(XF.rateDay, { day: 'numeric', month: 'short' }) : '') + ' · <button type="button" id="x-rate">Change</button>';
    else if (XF.rateWait) fx.innerHTML = 'Getting the day’s rate for ' + c + '…';
    else fx.innerHTML = (XF.rateNo ? 'Nothing was looked up. ' : 'Couldn’t get the rate just now. ') + '<button type="button" id="x-rate">Type it in</button>';
    if ($('#x-rate')) $('#x-rate').onclick = ownRate;
    // who paid
    $('#x-bylab').textContent = XF.kind === 'in' ? 'Who got it' : 'Paid by';
    var canMulti = UI.on('shares') && XF.kind !== 'in' && g.people.length > 1;
    $('#x-by').innerHTML = g.people.map(function (p) { var on = !XF.multi && XF.by === p.id; return '<button type="button" data-p="' + p.id + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + av(g, p.id) + esc(p.me ? S.me : p.name) + '</button>'; }).join('') + (canMulti ? '<button type="button" data-p="+"' + (XF.multi ? ' class="on"' : '') + ' aria-pressed="' + XF.multi + '">' + icon('people') + 'Several people</button>' : '');
    $$('#x-by [data-p]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-p'); if (id === '+') { XF.multi = !XF.multi; if (XF.multi && !Object.keys(XF.byx).length && XF.by) { XF.byx = {}; } } else { XF.multi = false; XF.by = id; } paintExp(); }; });
    if (!canMulti) XF.multi = false;
    var mh = '';
    if (XF.multi) {
      var paidSum = 0; ids.forEach(function (id) { paidSum += +XF.byx[id] || 0; });
      mh = '<div class="bl-split" style="margin-top:10px">' + g.people.map(function (p) { return '<div class="bl-sp">' + av(g, p.id, 'sm') + '<span class="n">' + esc(p.me ? S.me : p.name) + '</span><input enterkeyhint="done" type="text" inputmode="decimal" data-bx="' + p.id + '" value="' + (XF.byx[p.id] != null && XF.byx[p.id] !== '' ? XF.byx[p.id] : '') + '" placeholder="0.00" aria-label="What ' + esc(p.me ? S.me : p.name) + ' paid"></div>'; }).join('') + '</div><div class="bl-check" id="x-bxc"></div>';
    }
    $('#x-multi').innerHTML = mh;
    $$('#x-multi [data-bx]').forEach(function (i) { i.oninput = function () { XF.byx[i.getAttribute('data-bx')] = i.value; checkExp(); }; });
    // the split
    $('#x-splab').textContent = XF.kind === 'in' ? 'Shared between' : 'Split';
    var canSh = UI.on('shares');
    if (!canSh) sp.mode = 'eq';
    $$('#x-mode [data-m]').forEach(function (b) {
      var m = b.getAttribute('data-m'), on = m === sp.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.onclick = function () { if (m === sp.mode) return; sp.mode = m; if (m === 'ex' && !sp.ex) sp.ex = {}; if (m === 'sh' && !sp.sh) { sp.sh = {}; (sp.who || ids).forEach(function (id) { sp.sh[id] = 1; }); } if (m === 'pc' && !sp.pc) { sp.pc = {}; var on2 = (sp.who || ids).filter(function (id) { return ids.indexOf(id) >= 0; }), each = Math.floor(10000 / on2.length) / 100; on2.forEach(function (id, i) { sp.pc[id] = i === on2.length - 1 ? r2(100 - each * (on2.length - 1)) : each; }); } paintExp(); };
    });
    $('#x-mode').hidden = !canSh;
    paintSplit(); paintCats(); paintWhen(); paintRep(); paintPhoto(); checkExp();
  }
  function paintSplit() {
    var g = XF.g, sp = XF.split, ids = g.people.map(function (p) { return p.id; }), h = '';
    var A = amtNow(), x = { amt: inGroup(A) || 0, split: sp }, sh = A ? shares(g, x) : {};
    h = g.people.map(function (p) {
      var n = esc(p.me ? S.me : p.name), id = p.id, part = sh[id] ? money(sh[id], g.cur) : '';
      if (sp.mode === 'eq') { var on = sp.who.indexOf(id) >= 0; return '<button type="button" class="bl-sp' + (on ? '' : ' off') + '" data-w="' + id + '" aria-pressed="' + on + '" style="width:100%;text-align:left"><span class="tk' + (on ? ' on' : '') + '">' + icon('check') + '</span>' + av(g, id, 'sm') + '<span class="n">' + n + '</span><span class="v">' + (on ? part : 'not in it') + '</span></button>'; }
      if (sp.mode === 'ex') return '<div class="bl-sp">' + av(g, id, 'sm') + '<span class="n">' + n + '</span><input enterkeyhint="done" type="text" inputmode="decimal" data-s="' + id + '" value="' + (sp.ex[id] != null ? sp.ex[id] : '') + '" placeholder="0.00" aria-label="' + n + '’s part"></div>';
      if (sp.mode === 'pc') return '<div class="bl-sp">' + av(g, id, 'sm') + '<span class="n">' + n + '<br><small class="v" style="font-size:13px">' + (part || '') + '</small></span><input enterkeyhint="done" type="text" inputmode="decimal" data-s="' + id + '" value="' + (sp.pc[id] != null ? sp.pc[id] : '') + '" placeholder="0" aria-label="' + n + '’s percent" style="width:76px"><span class="v">%</span></div>';
      var k = +sp.sh[id] || 0; return '<div class="bl-sp">' + av(g, id, 'sm') + '<span class="n">' + n + '<br><small class="v" style="font-size:13px">' + (k ? part : 'not in it') + '</small></span><span class="bl-step"><button type="button" data-sh="' + id + '|-1" aria-label="One share fewer for ' + n + '">' + icon('minus') + '</button><b>' + k + '</b><button type="button" data-sh="' + id + '|1" aria-label="One share more for ' + n + '">' + icon('add') + '</button></span></div>';
    }).join('');
    $('#x-split').innerHTML = h;
    $$('#x-split [data-w]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-w'), i = sp.who.indexOf(id); if (i >= 0) { if (sp.who.length > 1) sp.who.splice(i, 1); else { UI.toast('Someone has to be in it'); return; } } else sp.who.push(id); paintSplit(); checkExp(); }; });
    $$('#x-split [data-s]').forEach(function (i) { i.oninput = function () { sp[sp.mode][i.getAttribute('data-s')] = i.value; checkExp(); if (sp.mode === 'pc') { var A2 = amtNow(), sh2 = A2 ? shares(XF.g, { amt: inGroup(A2), split: sp }) : {}; var sm = i.parentNode.querySelector('small'); if (sm) sm.textContent = sh2[i.getAttribute('data-s')] ? money(sh2[i.getAttribute('data-s')], XF.g.cur) : ''; } }; });
    $$('#x-split [data-sh]').forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-sh').split('|'); sp.sh[p[0]] = Math.max(0, Math.min(20, (+sp.sh[p[0]] || 0) + (+p[1]))); paintSplit(); checkExp(); }; });
  }
  // does it add up? says what's left, and whether it can be saved
  function checkExp() {
    var g = XF.g, sp = XF.split, A = amtNow(), c = XF.cur, el = $('#x-check'), ok = true, say = '';
    var sum = function (o) { var t = 0; g.people.forEach(function (p) { t += +readAmtSigned(o[p.id]) || 0; }); return t; };
    if (sp.mode === 'eq') { var n = sp.who.filter(function (id) { return personOf(g, id); }).length; say = A ? money(A, c) + ' split ' + (n === 1 ? 'to one person' : n + ' ways') + ', ' + money(A / n, c) + ' each' : (n === g.people.length ? 'Everyone' : n + ' of ' + g.people.length) + ' share it'; }
    else if (sp.mode === 'ex') { var t = rnd(sum(sp.ex), dec(c)), left = rnd(A - t, dec(c)); if (!A) say = 'Type the amount first'; else if (Math.abs(left) < 1 / Math.pow(10, dec(c)) / 2) say = 'All ' + money(A, c) + ' split'; else { ok = false; say = left > 0 ? money(left, c) + ' left to split' : money(-left, c) + ' too much'; } }
    else if (sp.mode === 'pc') { var p = r2(sum(sp.pc)); if (Math.abs(p - 100) < .005) say = '100% split'; else { ok = false; say = p < 100 ? r2(100 - p) + '% left to split' : r2(p - 100) + '% too much'; } }
    else { var k = 0; g.people.forEach(function (p) { k += +sp.sh[p.id] || 0; }); if (!k) { ok = false; say = 'Give someone a share'; } else say = k + (k === 1 ? ' share' : ' shares') + (A ? ', ' + money(A / k, c) + ' a share' : ''); }
    el.textContent = say; el.className = 'bl-check' + (ok ? (sp.mode === 'eq' ? '' : ' ok') : ' bad');
    if (XF.multi && $('#x-bxc')) { var pt = rnd(sum(XF.byx), dec(c)), pl = rnd(A - pt, dec(c)); var b2 = $('#x-bxc'); if (!A) { b2.textContent = 'Type the amount first'; b2.className = 'bl-check'; } else if (Math.abs(pl) < .005) { b2.textContent = 'All ' + money(A, c) + ' paid'; b2.className = 'bl-check ok'; } else { b2.textContent = pl > 0 ? money(pl, c) + ' still to say who paid' : money(-pl, c) + ' more than the cost'; b2.className = 'bl-check bad'; ok = false; } }
    return ok;
  }
  var readAmtSigned = function (s) { var v = parseFloat(String(s == null ? '' : s).replace(/[^0-9.,-]/g, '').replace(',', '.')); return isFinite(v) ? v : 0; };
  function paintCats() {
    var cur = XF.cat || guessCat($('#x-what').value) || 'other';
    $('#x-cat').innerHTML = CATS.map(function (c) { var on = c.id === cur; return '<button type="button" data-c="' + c.id + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '"><span class="bl-cat" style="--cc:' + c.c + '">' + c.ic + '</span>' + c.t + '</button>'; }).join('');
    $$('#x-cat [data-c]').forEach(function (b) { b.onclick = function () { XF.cat = b.getAttribute('data-c'); XF.catSet = true; paintCats(); }; });
  }
  function paintWhen() {
    var td = today(), yd = add(td, -1), k = XF.date, other = k !== td && k !== yd;
    $('#x-when').innerHTML = '<button type="button" data-d="' + td + '"' + (k === td ? ' class="on"' : '') + '>Today</button><button type="button" data-d="' + yd + '"' + (k === yd ? ' class="on"' : '') + '>Yesterday</button><button type="button" data-d="pick"' + (other ? ' class="on"' : '') + '>' + icon('calendar') + (other ? nice(k) : 'Another day') + '</button>';
    $('#x-date').hidden = !other; $('#x-date').value = k;
    $$('#x-when [data-d]').forEach(function (b) { b.onclick = function () { var d = b.getAttribute('data-d'); if (d === 'pick') { $('#x-date').hidden = false; try { $('#x-date').showPicker(); } catch (e) { $('#x-date').focus(); } return; } XF.date = d; paintWhen(); }; });
  }
  $('#x-date').onchange = function () { if (this.value) { XF.date = this.value > today() ? today() : this.value; paintWhen(); } };
  function paintRep() {
    $$('#x-rep [data-r]').forEach(function (b) { var on = b.getAttribute('data-r') === XF.rep; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { XF.rep = b.getAttribute('data-r'); paintRep(); }; });
  }
  function paintPhoto() {
    var can = host && typeof host.photo === 'function', el = $('#x-photo');
    if (XF.ph) el.innerHTML = '<img alt="The receipt" src="' + XF.ph + '"><button class="ui-btn gray sm" type="button" id="x-ph">Change</button><button class="ui-btn plain sm" type="button" id="x-phx" style="color:var(--bad)">Remove</button>';
    else el.innerHTML = can ? '<button class="ui-btn gray" type="button" id="x-ph">' + icon('camera') + ' Add a photo of the receipt</button>' : '<span class="bl-check" style="margin:0">Photos can be added in the app on your phone.</span>';
    if ($('#x-ph')) $('#x-ph').onclick = async function () { try { var p = await host.photo(); if (p && p.thumb) { if (photoBytes() + p.thumb.length > 1.8e6) { UI.toast('There’s no room for more photos. Remove some first'); return; } XF.ph = p.thumb; paintPhoto(); } } catch (e) { /* fine */ } };
    if ($('#x-phx')) $('#x-phx').onclick = function () { XF.ph = null; paintPhoto(); };
  }
  var photoBytes = function () { var n = 0; S.groups.forEach(function (g) { if (g.photo) n += g.photo.length; g.items.forEach(function (x) { if (x.ph) n += x.ph.length; }); }); return n; };
  $('#x-amt').oninput = function () { paintSplit(); checkExp(); if (XF.cur !== XF.g.cur) paintExp(); };
  $('#x-what').oninput = function () { if (!XF.catSet) paintCats(); };
  $('#x-curb').onclick = function () { if (!UI.on('fx')) return; openCur(XF.cur, function (code) { XF.cur = code; XF.rate = null; XF.rateOwn = false; XF.rateDay = null; paintExp(); if (code !== XF.g.cur) getRate(); }); };
  // the day's rate from the European Central Bank, through the phone
  async function getRate() {
    var g = XF.g, from = XF.cur; if (from === g.cur) return;
    XF.rateWait = true; paintExp();
    var r = null; try { if (host && typeof host.web === 'function') r = await host.web('fx', { from: from, to: g.cur, date: XF.date < today() ? XF.date : '' }); } catch (e) { r = null; }
    var no = !r && await saidNo();
    if (!XF || XF.cur !== from) return;
    XF.rateNo = no;
    XF.rateWait = false;
    if (r && r.rates && r.rates[g.cur] > 0) { XF.rate = r.rates[g.cur]; XF.rateDay = r.date || today(); XF.rateOwn = false; }
    paintExp();
  }
  function ownRate() {
    var g = XF.g, el = $('#x-fx');
    el.innerHTML = '1 ' + XF.cur + ' = <input enterkeyhint="done" class="ui-input" id="x-ownr" type="text" inputmode="decimal" value="' + (XF.rate ? XF.rate : '') + '" placeholder="0.00" style="display:inline-block;width:110px;height:38px;margin:0 6px" aria-label="Rate in ' + g.cur + '"> ' + g.cur + ' <button type="button" id="x-ownok">Use it</button>';
    var i = $('#x-ownr'); i.focus();
    $('#x-ownok').onclick = function () { var v = readAmt(i.value); if (!v) { UI.need('#x-ownr', 'Type the rate'); return; } XF.rate = v; XF.rateOwn = true; paintExp(); };
  }
  $('#x-cancel').onclick = function () { UI.close('sh-exp'); };
  $('#x-save').onclick = function () {
    var g = XF.g, t = $('#x-what').value.trim(), A = amtNow(), sp = XF.split, ids = g.people.map(function (p) { return p.id; });
    if (!t) { UI.need('#x-what', XF.kind === 'in' ? 'What was it?' : 'What was it for?'); return; }
    if (!A) { UI.need('#x-amt', 'How much?'); return; }
    if (XF.cur !== g.cur && !XF.rate) { UI.toast('Add the rate for ' + XF.cur + ' first'); ownRate(); return; }
    if (!checkExp()) { UI.toast($('#x-check').textContent && $('#x-check').classList.contains('bad') ? $('#x-check').textContent : ($('#x-bxc') ? $('#x-bxc').textContent : 'It doesn’t add up yet')); var sc = $('#sh-exp .ui-sheet-body'), tgt = $('#x-check'); if (sc && tgt) try { tgt.scrollIntoView({ block: 'center', behavior: still() ? 'auto' : 'smooth' }); } catch (e) { /* fine */ } return; }
    var x = XF.x || { id: uid(), at: Date.now() }, was = XF.x ? JSON.parse(JSON.stringify(XF.x)) : null;
    x.kind = XF.kind; x.t = t.slice(0, 40); x.amt = inGroup(A); x.date = XF.date; x.cat = XF.cat || guessCat(t) || 'other'; x.note = $('#x-note').value.trim().slice(0, 300) || undefined;
    if (XF.cur !== g.cur) { x.cur = XF.cur; x.orig = rnd(A, dec(XF.cur)); x.rate = XF.rate; x.rateOwn = XF.rateOwn || undefined; } else { delete x.cur; delete x.orig; delete x.rate; delete x.rateOwn; }
    if (XF.multi) { x.byx = {}; ids.forEach(function (id) { var v = readAmtSigned(XF.byx[id]); if (v > 0) x.byx[id] = v; }); x.by = Object.keys(x.byx).sort(function (a, b) { return x.byx[b] - x.byx[a]; })[0]; } else { x.by = XF.by; delete x.byx; }
    var s2 = { mode: sp.mode }; if (sp.mode === 'eq') s2.who = sp.who.filter(function (id) { return ids.indexOf(id) >= 0; }); else { s2[sp.mode] = {}; ids.forEach(function (id) { var v = readAmtSigned(sp[sp.mode][id]); if (v > 0) s2[sp.mode][id] = v; }); }
    x.split = s2; x.ph = XF.ph || undefined;
    // repeating
    if (UI.on('repeat')) {
      var r = x.rep && (g.reps || []).filter(function (y) { return y.id === x.rep; })[0];
      var tmpl = { kind: x.kind, t: x.t, amt: x.amt, cur: x.cur, orig: x.orig, rate: x.rate, by: x.by, byx: x.byx, cat: x.cat, split: JSON.parse(JSON.stringify(x.split)) };
      if (XF.rep) { if (r && r.on !== false) { r.every = XF.rep; r.x = tmpl; } else { r = { id: uid(), every: XF.rep, day: parse(x.date).getDate(), on: true, x: tmpl }; r.next = nextOf(r, x.date); (g.reps = g.reps || []).push(r); x.rep = r.id; } }
      else if (r) r.on = false;
    }
    if (!XF.x) g.items.push(x);
    save(); UI.close('sh-exp'); var catchUp = runReps(); refresh();
    UI.toast(was ? 'Saved' : (x.kind === 'in' ? 'Added money in: ' : 'Added ') + x.t + (catchUp ? ', and the repeats due' : ''), { undo: function () { if (was) { Object.keys(x).forEach(function (k) { delete x[k]; }); Object.keys(was).forEach(function (k) { x[k] = was[k]; }); } else { var i = g.items.indexOf(x); if (i >= 0) g.items.splice(i, 1); } save(); refresh(); } });
  };
  $('#x-del').onclick = function () { var g = XF.g, x = XF.x; if (!x) return; UI.close('sh-exp'); UI.close('sh-det'); delCost(g, x.id); };

  /* ---------- a cost's details ---------- */
  var DX = null;
  function openDet(g, x) {
    DX = { g: g, x: x };
    var c = catOf(x.cat), pd = payers(g, x), sh = shares(g, x), me = meOf(g), s = side(g, x);
    var rep = x.rep && (g.reps || []).filter(function (r) { return r.id === x.rep && r.on !== false; })[0];
    $('#d-t').textContent = x.kind === 'in' ? 'Money in' : 'Cost';
    var h = '<div class="bl-dhead"><span class="bl-cat" style="--cc:' + (x.kind === 'in' ? 'var(--owed)' : c.c) + '">' + (x.kind === 'in' ? icon('import') : c.ic) + '</span><div style="min-width:0"><b>' + esc(x.t) + '</b><big>' + money(x.amt, g.cur) + '</big></div></div>';
    h += '<p class="bl-dmeta">' + (x.kind === 'in' ? 'Money in' : c.t) + ' · ' + nice(x.date, { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + esc(g.solo ? 'just you two' : g.name) + (x.orig ? '<br>' + money(x.orig, x.cur) + ' at 1 ' + x.cur + ' = ' + (+x.rate).toFixed(4) + ' ' + g.cur + (x.rateOwn ? ' (your rate)' : '') : '') + (rep ? '<br>' + icon('repeat').replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-2px"') + ' Added ' + (rep.every === 'week' ? 'every week' : 'every month') + ', next on ' + nice(rep.next, { day: 'numeric', month: 'short' }) : '') + '</p>';
    if (Math.abs(s) > .005) h += '<p class="bl-check ' + (s > 0 ? 'ok' : 'bad') + '" style="font-weight:600;color:' + (s > 0 ? 'var(--owed)' : 'var(--owe)') + '">' + (x.kind === 'in' ? (s > 0 ? 'You get back ' : 'You owe ') : (s > 0 ? 'You lent ' : 'You borrowed ')) + money(s, g.cur) + '</p>';
    h += '<div class="bl-dwho">' + Object.keys(pd).map(function (id) { return '<div class="r pay">' + av(g, id, 'sm') + '<span class="m"><b>' + esc(who(g, id, true)) + '</b> ' + (x.kind === 'in' ? 'got ' : 'paid ') + money(pd[id], g.cur) + '</span></div>'; }).join('') +
      g.people.filter(function (p) { return sh[p.id] > 0; }).map(function (p) { return '<div class="r">' + av(g, p.id, 'sm') + '<span class="m"><b>' + esc(who(g, p.id, true)) + '</b> ' + (isMe(g, p.id) ? 'owe ' : 'owes ') + '</span><span class="v">' + money(sh[p.id], g.cur) + '</span></div>'; }).join('') + '</div>';
    var how = x.split && x.split.mode; h += '<p class="bl-note" style="padding:8px 2px 0">' + (how === 'ex' ? 'Split by amounts' : how === 'sh' ? 'Split by shares' : how === 'pc' ? 'Split by percent' : 'Split equally') + '</p>';
    if (x.note) h += '<div class="bl-dnote">' + esc(x.note) + '</div>';
    if (x.ph) h += '<img class="bl-dph" alt="The receipt" src="' + x.ph + '">';
    h += '<div class="bl-dbtns"><button type="button" id="d-dup">' + icon('copy') + 'Add again</button><button type="button" id="d-share">' + icon('share') + 'Copy</button><button type="button" class="bad" id="d-del">' + icon('delete') + 'Delete</button></div>';
    $('#d-body').innerHTML = h;
    $('#d-dup').onclick = function () { UI.close('sh-det'); setTimeout(function () { openExp(g, x, { dup: true }); }, 260); };
    $('#d-share').onclick = function () { copy(x.t + ': ' + money(x.amt, g.cur) + ', ' + Object.keys(pd).map(function (id) { return pname(g, id); }).join(' and ') + (x.kind === 'in' ? ' got it' : ' paid') + '\\n' + g.people.filter(function (p) { return sh[p.id] > 0; }).map(function (p) { return '· ' + pname(g, p.id) + ': ' + money(sh[p.id], g.cur); }).join('\\n'), 'Copied'); };
    $('#d-del').onclick = function () { UI.close('sh-det'); delCost(g, x.id); };
    UI.sheet('sh-det');
  }
  $('#d-edit').onclick = function () { var d = DX; UI.close('sh-det'); setTimeout(function () { openExp(d.g, d.x); }, 260); };

  /* ---------- a payment ---------- */
  var YF = null;
  function openPay(g, o) {
    o = o || {}; var me = meOf(g), plan = settle(g), p = o.edit;
    var first = plan.filter(function (t) { return t.from === me || t.to === me; })[0] || plan[0];
    YF = { g: g, p: p || null, from: p ? p.from : o.from || (first ? first.from : me), to: p ? p.to : o.to || (first ? first.to : (g.people.filter(function (x) { return !x.me; })[0] || {}).id), how: p ? p.how || 'bank' : 'bank', date: p ? p.date : today(), after: o.after };
    $('#y-t').textContent = p ? 'Payment' : 'Record a payment'; $('#y-del').hidden = !p;
    $('#y-amt').value = p ? p.amt.toFixed(dec(g.cur)) : o.amt ? o.amt.toFixed(dec(g.cur)) : (first && first.from === YF.from && first.to === YF.to ? first.amt.toFixed(dec(g.cur)) : '');
    $('#y-sym').textContent = sym(g.cur);
    paintPay(); UI.sheet('sh-pay');
  }
  function owedBetween(g, a, b) { var v = 0; settle(g).forEach(function (t) { if (t.from === a && t.to === b) v += t.amt; }); return r2(v); }
  function paintPay() {
    var g = YF.g;
    var chips = function (el, key) { $(el).innerHTML = g.people.map(function (p) { var on = YF[key] === p.id; return '<button type="button" data-p="' + p.id + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + av(g, p.id) + esc(p.me ? S.me : p.name) + '</button>'; }).join(''); $$(el + ' [data-p]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-p'); if (key === 'from' && id === YF.to) YF.to = YF.from; if (key === 'to' && id === YF.from) YF.from = YF.to; YF[key] = id; if (!YF.p) { var o = owedBetween(g, YF.from, YF.to); $('#y-amt').value = o ? o.toFixed(dec(g.cur)) : ''; } paintPay(); }; }); };
    chips('#y-from', 'from'); chips('#y-to', 'to');
    $('#y-flow').innerHTML = '<span class="side">' + av(g, YF.from, 'lg') + '<span>' + esc(who(g, YF.from, true)) + '</span></span>' + icon('forward') + '<span class="side">' + av(g, YF.to, 'lg') + '<span>' + esc(who(g, YF.to, true)) + '</span></span>';
    var o = owedBetween(g, YF.from, YF.to), A = readAmt($('#y-amt').value);
    $('#y-say').textContent = o ? who(g, YF.from, true) + (isMe(g, YF.from) ? ' owe ' : ' owes ') + who(g, YF.to) + ' ' + money(o, g.cur) + (A && A < o - .005 ? ', so ' + money(o - A, g.cur) + ' will still be owed' : A > o + .005 ? '. This is more than that' : '') : (YF.p ? '' : who(g, YF.from, true) + (isMe(g, YF.from) ? ' don’t' : ' doesn’t') + ' owe ' + who(g, YF.to) + ' anything right now');
    $('#y-how').innerHTML = [['bank', 'Bank transfer', 'swap'], ['cash', 'Cash', 'wallet'], ['other', 'Other', 'more']].map(function (x) { var on = YF.how === x[0]; return '<button type="button" data-h="' + x[0] + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + icon(x[2]) + x[1] + '</button>'; }).join('');
    $$('#y-how [data-h]').forEach(function (b) { b.onclick = function () { YF.how = b.getAttribute('data-h'); paintPay(); }; });
    var td = today(), yd = add(td, -1), k = YF.date, other = k !== td && k !== yd;
    $('#y-when').innerHTML = '<button type="button" data-d="' + td + '"' + (k === td ? ' class="on"' : '') + '>Today</button><button type="button" data-d="' + yd + '"' + (k === yd ? ' class="on"' : '') + '>Yesterday</button><button type="button" data-d="pick"' + (other ? ' class="on"' : '') + '>' + icon('calendar') + (other ? nice(k) : 'Another day') + '</button>';
    $('#y-date').hidden = !other; $('#y-date').value = k;
    $$('#y-when [data-d]').forEach(function (b) { b.onclick = function () { var d = b.getAttribute('data-d'); if (d === 'pick') { $('#y-date').hidden = false; try { $('#y-date').showPicker(); } catch (e) { $('#y-date').focus(); } return; } YF.date = d; paintPay(); }; });
  }
  $('#y-date').onchange = function () { if (this.value) { YF.date = this.value > today() ? today() : this.value; paintPay(); } };
  $('#y-amt').oninput = function () { var g = YF.g, o = owedBetween(g, YF.from, YF.to), A = readAmt(this.value); $('#y-say').textContent = o ? who(g, YF.from, true) + (isMe(g, YF.from) ? ' owe ' : ' owes ') + who(g, YF.to) + ' ' + money(o, g.cur) + (A && A < o - .005 ? ', so ' + money(o - A, g.cur) + ' will still be owed' : A > o + .005 ? '. This is more than that' : '') : ''; };
  $('#y-save').onclick = function () {
    var g = YF.g, A = readAmt($('#y-amt').value);
    if (!A) { UI.need('#y-amt', 'How much?'); return; }
    if (YF.from === YF.to) { UI.toast('Pick two different people'); return; }
    var was = YF.p ? JSON.parse(JSON.stringify(YF.p)) : null, p = YF.p || { id: uid(), at: Date.now() };
    p.from = YF.from; p.to = YF.to; p.amt = rnd(A, dec(g.cur)); p.how = YF.how; p.date = YF.date;
    if (!YF.p) g.pays.push(p);
    save(); UI.close('sh-pay'); refresh(); if (YF.after) YF.after();
    var done = !settle(g).length && g.items.length;
    if (done && !was) party();
    UI.toast(done && !was ? 'Everyone’s settled up in ' + (g.solo ? 'your costs with ' + g.name : g.name) : who(g, p.from, true) + ' paid ' + who(g, p.to) + ' ' + money(p.amt, g.cur), { undo: function () { if (was) { Object.keys(was).forEach(function (k) { p[k] = was[k]; }); } else { var i = g.pays.indexOf(p); if (i >= 0) g.pays.splice(i, 1); } save(); refresh(); if (YF && YF.after) YF.after(); } });
  };
  $('#y-del').onclick = function () { var g = YF.g, p = YF.p; if (!p) return; UI.close('sh-pay'); delPay(g, p.id); };

  /* ---------- settle up: across groups, in one group, or with one friend ---------- */
  var UO = null;
  function openUp(o) { UO = o; paintUp(); UI.sheet('sh-up'); }
  function paintUp() {
    var o = UO, rows = [], h = '';
    var gs = o.g ? [o.g] : live().filter(function (g) { return !o.f || g.people.some(function (p) { return !p.me && fkey(p.name) === o.f; }); });
    gs.forEach(function (g) {
      var me = meOf(g);
      settle(g).forEach(function (t) {
        if (o.g) { if (!o.nudge || !isMe(g, t.from)) rows.push({ g: g, t: t }); return; }
        if (t.from !== me && t.to !== me) return;
        var them = t.from === me ? t.to : t.from;
        if (o.f && fkey(pname(g, them)) !== o.f) return;
        if (o.nudge && t.to !== me) return;
        rows.push({ g: g, t: t });
      });
    });
    if (o.nudge) {
      h += '<p class="bl-check" style="margin-top:0">Copy a friendly reminder and paste it in your chat with them.</p>';
      h += rows.length ? '<div class="bl-split" style="margin-top:12px">' + rows.map(function (r, i) { return '<div class="bl-sp">' + av(r.g, r.t.from, 'sm') + '<span class="n">' + esc(pname(r.g, r.t.from)) + '<br><small class="v" style="font-size:13px">' + (isMe(r.g, r.t.to) ? 'owes you ' : 'owes ' + esc(pname(r.g, r.t.to)) + ' ') + money(r.t.amt, r.g.cur) + (o.g ? '' : ' · ' + esc(r.g.solo ? 'just you two' : r.g.name)) + '</small></span><button class="ui-btn sm" type="button" data-cp="' + i + '">' + icon('copy') + ' Copy</button></div>'; }).join('') + '</div>' : '<div class="bl-even" style="margin:12px 0 0">' + ART_EVEN + '<b>Nobody owes you</b><p>There’s no one to remind.</p></div>';
      $('#u-body').innerHTML = h + '<div style="height:76px"></div>';
      $$('#u-body [data-cp]').forEach(function (b) { b.onclick = function () { var r = rows[+b.getAttribute('data-cp')]; copy(nudge(r.g, r.t), 'Copied. Paste it to ' + pname(r.g, r.t.from)); }; });
      return;
    }
    if (!rows.length) { $('#u-body').innerHTML = '<div class="bl-even" style="margin:0">' + ART_EVEN + '<b>All settled up</b><p>Nobody owes anything' + (o.f ? ' between you two' : '') + '.</p></div><div style="height:76px"></div>'; return; }
    var owe = rows.filter(function (r) { return isMe(r.g, r.t.from); }), get = rows.filter(function (r) { return !isMe(r.g, r.t.from); });
    var list = function (l, t) { return l.length ? '<span class="bl-lab">' + t + '</span><div class="bl-box bl-rows" style="margin:0">' + l.map(function (r) { return upRow(r.g, r.t, rows.indexOf(r), !o.g); }).join('') + '</div>' : ''; };
    h += o.g ? list(rows, 'Payments to settle ' + esc(o.g.name)) : list(owe, 'You pay') + list(get, 'You get');
    h += '<p class="bl-note" style="padding:12px 2px 0">Pay each other however you usually do, then tap Paid to mark it here.</p>';
    $('#u-body').innerHTML = h + '<div style="height:76px"></div>';
    $$('#u-body [data-paid]').forEach(function (b) { b.onclick = function () { var r = rows[+b.getAttribute('data-paid')]; if (r) openPay(r.g, { from: r.t.from, to: r.t.to, amt: r.t.amt, after: paintUp }); }; });
    $$('#u-body [data-nudge]').forEach(function (b) { b.onclick = function () { var r = rows[+b.getAttribute('data-nudge')]; if (r) copy(nudge(r.g, r.t), 'Copied. Paste it to ' + pname(r.g, r.t.from)); }; });
  }
  // confetti when a group is all square
  function party() {
    if (still()) return; var box = document.createElement('div'), cols = ['#12a37f', '#f5c542', '#3b6fd8', '#e8590c', '#c2255c']; box.className = 'bl-conf';
    for (var i = 0; i < 40; i++) { var c = document.createElement('i'); c.style.left = (Math.random() * 100) + '%'; c.style.background = cols[i % cols.length]; box.appendChild(c); if (c.animate) c.animate([{ transform: 'translateY(0) rotate(0)', opacity: 1 }, { transform: 'translateY(' + (innerHeight * (.6 + Math.random() * .5)) + 'px) rotate(' + (Math.random() * 720 - 360) + 'deg)', opacity: 0 }], { duration: 1400 + Math.random() * 900, delay: Math.random() * 300, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' }); }
    document.body.appendChild(box); setTimeout(function () { box.remove(); }, 2800);
  }

  /* ---------- a group: its name, picture, colour and people ---------- */
  var NF = null;
  function openGrp(g, start) {
    NF = g ? { g: g, ic: g.ic, col: g.col || 0, photo: g.photo || null, cur: g.cur, simp: g.simp !== false, arch: !!g.arch, people: g.people.map(function (p) { return { id: p.id, name: p.name, me: !!p.me }; }) }
      : { g: null, ic: start ? start[1] : 'people', col: start ? start[2] : (S.groups.length % GCOLS.length), photo: null, cur: S.code, simp: S.simp !== false, arch: false, people: [{ id: uid(), name: 'You', me: true }, { id: uid(), name: '' }, { id: uid(), name: '' }] };
    $('#n-t').textContent = g ? 'Edit group' : 'New group'; $('#n-save').textContent = g ? 'Save' : 'Make';
    $('#n-name').value = g ? g.name : start ? start[0] : ''; $('#n-del').hidden = !g; $('#n-csv').hidden = !g; $('#n-archw').hidden = !g;
    paintGrp(); UI.sheet('sh-grp');
  }
  var inUse = function (g, id) { return g && (g.items.some(function (x) { return x.by === id || (x.byx && x.byx[id]) || (shares(g, x)[id] || 0) > 0; }) || g.pays.some(function (p) { return p.from === id || p.to === id; })); };
  function paintGrp() {
    var c = GCOLS[NF.col], can = host && typeof host.photo === 'function';
    $('#n-icons').style.setProperty('--c', c);
    $('#n-icons').innerHTML = Object.keys(GICONS).map(function (k) { var on = !NF.photo && NF.ic === k; return '<button type="button" data-i="' + k + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '" aria-label="' + k + '">' + GICONS[k] + '</button>'; }).join('') + (can || NF.photo ? '<button type="button" data-i="photo"' + (NF.photo ? ' class="on"' : '') + ' aria-pressed="' + !!NF.photo + '" aria-label="A photo">' + (NF.photo ? '<img alt="" src="' + NF.photo + '">' : icon('camera')) + '</button>' : '');
    $$('#n-icons [data-i]').forEach(function (b) { b.onclick = async function () { var k = b.getAttribute('data-i'); if (k !== 'photo') { NF.ic = k; NF.photo = null; paintGrp(); return; } if (!can) return; try { var p = await host.photo(); if (p && p.thumb) { NF.photo = p.thumb; paintGrp(); } } catch (e) { /* fine */ } }; });
    $('#n-cols').innerHTML = GCOLS.map(function (x, i) { var on = NF.col === i; return '<button type="button" data-c="' + i + '" aria-label="Colour ' + (i + 1) + '" aria-pressed="' + on + '" style="background:' + x + ';' + (on ? 'box-shadow:0 0 0 2px var(--surface),0 0 0 4px ' + x : '') + '"></button>'; }).join('');
    $$('#n-cols [data-c]').forEach(function (b) { b.onclick = function () { NF.col = +b.getAttribute('data-c'); paintGrp(); }; });
    $('#n-people').innerHTML = NF.people.map(function (p, i) {
      if (p.me) return '<div class="bl-prow"><span class="bl-av me">' + esc(S.me.charAt(0).toUpperCase()) + '</span><span class="you">' + esc(S.me) + ' <span style="color:var(--ink2);font-weight:500">(you)</span></span></div>';
      return '<div class="bl-prow">' + avName(p.name || '?') + '<input enterkeyhint="done" class="ui-input" type="text" maxlength="20" data-pn="' + i + '" value="' + esc(p.name) + '" placeholder="Their name" aria-label="Name"><button type="button" data-px="' + i + '" aria-label="Take ' + esc(p.name || 'them') + ' out">' + icon('close') + '</button></div>';
    }).join('');
    $$('#n-people [data-pn]').forEach(function (inp) { inp.oninput = function () { var p = NF.people[+inp.getAttribute('data-pn')]; p.name = inp.value; var a = inp.previousElementSibling; if (a) a.outerHTML = avName(p.name || '?'); }; });
    $$('#n-people [data-px]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-px'), p = NF.people[i]; if (NF.g && inUse(NF.g, p.id)) { UI.toast((p.name || 'They') + ' is in costs here, so they stay'); return; } NF.people.splice(i, 1); paintGrp(); }; });
    $('#n-addp').innerHTML = icon('add') + ' Add someone';
    $('#n-cur-v').textContent = NF.cur + ' ' + sym(NF.cur);
    UI.sw($('#n-simp'), NF.simp); UI.sw($('#n-arch'), NF.arch);
  }
  $('#n-addp').onclick = function () { NF.people.push({ id: uid(), name: '' }); paintGrp(); var l = $$('#n-people [data-pn]'); if (l.length) l[l.length - 1].focus(); };
  $('#n-cur').onclick = function () { if (NF.g && NF.g.items.length) { UI.toast('A group’s currency can be changed before anything is added to it'); return; } openCur(NF.cur, function (c) { NF.cur = c; paintGrp(); }); };
  $('#n-simp').onclick = function () { NF.simp = !NF.simp; paintGrp(); };
  $('#n-arch').onclick = function () { if (!NF.arch && NF.g && settle(NF.g).length) { UI.toast('Settle up first, then tuck it away'); return; } NF.arch = !NF.arch; paintGrp(); };
  $('#n-cancel').onclick = function () { UI.close('sh-grp'); };
  $('#n-csv').onclick = function () { if (NF.g) copy(csv([NF.g]), 'Copied. Paste it into a spreadsheet'); };
  $('#n-save').onclick = function () {
    var n = $('#n-name').value.trim(); if (!n) { UI.need('#n-name', 'Give it a name'); return; }
    var ps = NF.people.filter(function (p) { return p.me || p.name.trim(); });
    if (ps.length < 2) { var e = $('#n-people [data-pn]'); if (e) UI.need(e, 'Add at least one other person'); else UI.toast('Add at least one other person'); return; }
    var g = NF.g, isNew = !g;
    if (!g) g = { id: uid(), items: [], pays: [], reps: [], made: today() };
    g.name = n.slice(0, 30); g.ic = NF.ic; g.col = NF.col; g.photo = NF.photo || undefined; g.cur = NF.cur; g.simp = NF.simp; g.arch = NF.arch || undefined;
    g.people = ps.map(function (p) { return p.me ? (g.people || []).filter(function (x) { return x.me; })[0] || { id: p.id, name: 'You', me: true } : { id: p.id, name: p.name.trim().slice(0, 20) }; });
    if (isNew) S.groups.push(g);
    save(); UI.close('sh-grp');
    if (isNew) { setTimeout(function () { openGroup(g.id); }, 200); UI.toast(g.name + ' is ready. Add the first cost'); } else { refresh(); UI.toast('Saved'); }
  };
  $('#n-del').onclick = function () {
    var g = NF.g; if (!g) return; var i = S.groups.indexOf(g); if (i < 0) return;
    S.groups.splice(i, 1); save(); UI.close('sh-grp'); if (UI.top() === 'grp') UI.pop(); CG = null; refresh();
    UI.toast(g.name + ' deleted', { undo: function () { S.groups.splice(i, 0, g); save(); refresh(); } });
  };

  /* ---------- currencies ---------- */
  var CC = null;
  function openCur(cur, cb) { CC = { cur: cur, cb: cb }; $('#c-find').value = ''; paintCur(); UI.sheet('sh-cur'); }
  function paintCur() {
    var q = $('#c-find').value.trim().toLowerCase(), codes = COMMON.concat(Object.keys(CUR).filter(function (c) { return COMMON.indexOf(c) < 0; }).sort(function (a, b) { return CUR[a][1] < CUR[b][1] ? -1 : 1; }));
    codes = codes.filter(function (c) { return !q || (c + ' ' + CUR[c][1]).toLowerCase().indexOf(q) >= 0; });
    $('#c-list').innerHTML = codes.map(function (c) { return '<button type="button" data-c="' + c + '"><span class="sym">' + esc(sym(c)) + '</span><span class="m">' + esc(CUR[c][1]) + '<small>' + c + '</small></span>' + (c === CC.cur ? '<span class="tk">' + icon('check') + '</span>' : '') + '</button>'; }).join('') || '<p class="bl-note" style="padding:14px">No currency matches.</p>';
    $$('#c-list [data-c]').forEach(function (b) { b.onclick = function () { var c = b.getAttribute('data-c'); UI.close('sh-cur'); if (CC.cb) CC.cb(c); }; });
  }
  $('#c-find').oninput = paintCur;

  /* ---------- where a new cost goes ---------- */
  function openPick() {
    var gs = S.groups.filter(function (g) { return !g.solo && !g.arch; });
    if (!gs.length && !UI.on('friends')) { openGrp(null); return; }
    if (gs.length === 1 && !UI.on('friends')) { openExp(gs[0], null); return; }
    var fs = UI.on('friends') ? friends().slice(0, 6) : [];
    $('#k-body').innerHTML = (gs.length ? '<span class="bl-lab" style="margin-top:0">A group</span><div class="bl-list" style="padding:0">' + gs.map(function (g) { return '<button class="bl-grp" type="button" data-g="' + g.id + '" style="--c:' + GCOLS[g.col || 0] + ';align-items:center;padding:10px">' + gpic(g) + '<span class="m"><b>' + esc(g.name) + '</b><small>' + g.people.length + ' people</small></span></button>'; }).join('') + '</div>' : '') +
      (UI.on('friends') ? '<span class="bl-lab">Just you and a friend</span><div class="bl-chips">' + fs.map(function (f) { return '<button type="button" data-f="' + esc(f.name) + '">' + avName(f.name) + esc(f.name) + '</button>'; }).join('') + '<button type="button" data-f="">' + icon('add') + 'Someone else</button></div>' : '') +
      '<button class="ui-btn gray block" type="button" id="k-new" style="margin-top:18px">' + icon('add') + ' A new group</button><div style="height:18px"></div>';
    $$('#k-body [data-g]').forEach(function (b) { b.onclick = function () { var g = groupOf(b.getAttribute('data-g')); UI.close('sh-pick'); setTimeout(function () { openExp(g, null); }, 240); }; });
    $$('#k-body [data-f]').forEach(function (b) { b.onclick = function () { var n = b.getAttribute('data-f'); UI.close('sh-pick'); setTimeout(function () { if (n) openExp(soloWith(n, true), null); else openFriendNew(); }, 240); }; });
    $('#k-new').onclick = function () { UI.close('sh-pick'); setTimeout(function () { openGrp(null); }, 240); };
    UI.sheet('sh-pick');
  }
  function openFriendNew() {
    $('#w-name').value = '';
    var fs = friends().slice(0, 8);
    $('#w-known').innerHTML = fs.map(function (f) { return '<button type="button" data-f="' + esc(f.name) + '">' + avName(f.name) + esc(f.name) + '</button>'; }).join('');
    $$('#w-known [data-f]').forEach(function (b) { b.onclick = function () { $('#w-name').value = b.getAttribute('data-f'); $('#w-go').click(); }; });
    UI.sheet('sh-friend');
  }
  $('#w-go').onclick = function () { var n = $('#w-name').value.trim(); if (!n) { UI.need('#w-name', 'Type their name'); return; } if (fkey(n) === fkey(S.me) || fkey(n) === 'you') { UI.need('#w-name', 'Type their name, not yours'); return; } var g = soloWith(n, true); save(); UI.close('sh-friend'); setTimeout(function () { openExp(g, null); }, 240); };

  /* ---------- one friend: what you owe each other, everywhere ---------- */
  var CF = null;
  function openFriend(k) { CF = k; renderFP(); UI.push('fp'); }
  function renderFP() {
    var f = friends().filter(function (x) { return x.k === CF; })[0];
    if (!f) { var s0 = S.groups.filter(function (g) { return g.solo && g.people.some(function (p) { return !p.me && fkey(p.name) === CF; }); })[0]; f = { k: CF, name: s0 ? s0.people.filter(function (p) { return !p.me; })[0].name : CF, groups: [], bal: 0 }; }
    var solo = soloWith(f.name, false), c = pcol(f.name);
    $('#p-nt').textContent = f.name;
    var h = '<div class="bl-gband" style="--c:' + c + '">' + pattern('f' + f.k) + '<div class="bl-gtop"><button class="bl-glass round" type="button" data-back aria-label="Back">' + icon('back') + '</button></div></div>' +
      '<div class="bl-ghead">' + avName(f.name, 'lg') + '<h1>' + esc(f.name) + '</h1><div class="bl-you">' + (f.bal > .005 ? esc(f.name) + ' owes you <b class="pos">' + money(f.bal, S.code) + '</b>' : f.bal < -.005 ? 'You owe ' + esc(f.name) + ' <b class="neg">' + money(f.bal, S.code) + '</b>' : 'You’re settled up') + (f.groups.length > 1 ? '<span class="ln">Across ' + f.groups.length + ' places you split costs</span>' : '') + '</div></div>' +
      '<div class="bl-pills">' + (Math.abs(f.bal) > .005 ? '<button type="button" class="main' + (f.bal > 0 ? ' ok' : '') + '" id="p-up">' + icon('swap') + 'Settle up</button>' : '') + (f.bal > .005 ? '<button type="button" id="p-nudge">' + icon('bell') + 'Remind</button>' : '') + '<button type="button" id="p-new">' + icon('add') + 'Add a cost</button></div>';
    var gs = f.groups.filter(function (x) { return !x.g.solo; });
    if (gs.length) h += '<div class="bl-sec"><div class="bl-sh"><h2>In groups</h2></div><div class="bl-box bl-rows">' + gs.map(function (x) { return '<button class="bl-fr" type="button" data-g="' + x.g.id + '">' + gpic(x.g).replace('class="bl-pic"', 'class="bl-pic" style="width:40px;height:40px;border-radius:13px;--c:' + GCOLS[x.g.col || 0] + '"') + '<span class="m"><b>' + esc(x.g.name) + '</b><small>' + x.g.people.length + ' people</small></span><span class="bl-amt">' + (x.v > .005 ? '<small class="pos">owes you</small><b class="pos">' + money(x.v, x.g.cur) + '</b>' : x.v < -.005 ? '<small class="neg">you owe</small><b class="neg">' + money(x.v, x.g.cur) + '</b>' : '<small class="zero">settled up</small>') + '</span></button>'; }).join('') + '</div></div>';
    var rows = solo ? feed([solo]) : [];
    h += '<div class="bl-sec"><div class="bl-sh"><h2>Just you two</h2>' + (solo && rows.length ? '<span>' + rows.length + '</span>' : '') + '</div>' + (rows.length ? '<div class="bl-box bl-rows">' + rows.map(function (r) { return '<div class="ui-swipe" data-sw="' + (r.x ? 'x' : 'p') + '|' + (r.x || r.p).id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row">' + expRow(r, { day: true }) + '</div></div>'; }).join('') + '</div>' : '<p class="bl-note" style="padding-top:0">Costs between just you two, outside any group, show here.</p>') + '</div>';
    var shared = [];
    gs.forEach(function (x) { var me = meOf(x.g); x.g.items.forEach(function (c) { var sh = shares(x.g, c), pd = payers(x.g, c); var them = (sh[x.p.id] || pd[x.p.id]), mine = (sh[me] || pd[me]); if (them && mine) shared.push({ g: x.g, x: c, k: c.date, at: c.at || 0 }); }); });
    shared.sort(function (a, b) { return a.k < b.k ? 1 : a.k > b.k ? -1 : b.at - a.at; });
    if (shared.length) h += '<div class="bl-sec"><div class="bl-sh"><h2>Shared costs</h2><span>' + shared.length + '</span></div><div class="bl-box bl-rows">' + shared.slice(0, 10).map(function (r) { return expRow(r, { place: true, day: true }); }).join('') + '</div>' + (shared.length > 10 ? '<p class="bl-note">The latest 10. Open a group for the rest.</p>' : '') + '</div>';
    $('#p-head').innerHTML = h; $('#p-body').innerHTML = '';
    wireBack('#p-head'); wireRows('#p-head');
    $$('#p-head [data-g]').forEach(function (b) { b.onclick = function () { openGroup(b.getAttribute('data-g')); }; });
    if (solo) $$('#p-head [data-sw]').forEach(function (w) { UI.swipeRow(w, function () { var p = w.getAttribute('data-sw').split('|'); if (p[0] === 'x') delCost(solo, p[1]); else delPay(solo, p[1]); }); });
    if ($('#p-up')) $('#p-up').onclick = function () { openUp({ f: f.k }); };
    if ($('#p-nudge')) $('#p-nudge').onclick = function () { openUp({ f: f.k, nudge: true }); };
    $('#p-new').onclick = function () { openExp(soloWith(f.name, true), null); };
    $('#p-add').onclick = $('#p-new').onclick;
  }

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-me').value = S.me === 'You' ? '' : S.me; $('#st-cur-v').textContent = S.code + ' ' + sym(S.code); UI.sw($('#st-simp'), S.simp !== false);
  }
  $('#st-me').oninput = function () { S.me = this.value.trim().slice(0, 20) || 'You'; save(); };
  $('#st-cur').onclick = function () { openCur(S.code, function (c) { S.code = c; save(); renderSet(); refresh(); }); };
  $('#st-simp').onclick = function () { S.simp = S.simp === false; save(); renderSet(); };
  $('#st-copy').onclick = function () { var gs = live().filter(function (g) { return settle(g).length; }); copy(gs.length ? gs.map(summary).join('\\n\\n') : 'Everyone’s settled up.', 'Copied. Paste it in a chat'); };
  $('#st-csv').onclick = function () { copy(csv(live()), 'Copied. Paste it into a spreadsheet'); };
  $('#st-wipe').onclick = function () { var was = JSON.stringify(S.groups); S.groups = []; CG = null; CF = null; save(); refresh(); UI.toast('Everything deleted', { undo: function () { S.groups = JSON.parse(was); save(); refresh(); } }); };

  /* ---------- moving around ---------- */
  function refresh() {
    renderHome(); if (UI.on('friends')) renderFriends(); var t = UI.top();
    if (t === 'act') renderAct();
    if (t === 'grp' || t === 'fp' || t === 'set') { if (CG && S.groups.indexOf(CG) >= 0) renderGroup(); if (CF) renderFP(); }
  }
  function goBack() { UI.pop(); setTimeout(refresh, 0); }
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openPick(); }; });
  $('#g-add').innerHTML = icon('add'); $('#g-add').onclick = function () { if (CG) openExp(CG, null); };
  $('#p-add').innerHTML = icon('add');
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = goBack; });
  $$('.ui-nav [data-gedit]').forEach(function (b) { b.onclick = function () { if (CG) openGrp(CG); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'fr') renderFriends(); else if (to === 'act') renderAct(); else renderHome(); UI.show(to); }; });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && runReps()) refresh(); });
  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};