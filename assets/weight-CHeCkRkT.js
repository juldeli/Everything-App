var e=`<!doctype html>
<!-- NAME: Weight
IDEA: See the trend behind the daily ups and downs, and when you'll reach your goal.
SHORT: Your trend towards your goal
PALETTE: #f6f4ef, #0f8b7d, #ffffff, #1d1b16, #e8a33d
MODEL: Happy Scale, Monitor Your Weight, Weight Diary, yourWeight, Weigh In -->
<html lang="en" data-seed="#0f8b7d" data-mood="light" data-corners="soft" data-density="regular" data-setlook="mono" data-kit="1"
  data-pin="bg:#f6f4ef;surface:#ffffff;surface2:#ffffff;ink:#1d1b16;ink2:#6b665c;ink3:#a39d92;line:#e7e3da;fill:#efece5;fill2:#e3dfd5;accent:#0f8b7d;accent-soft:#dcf0ec;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f4ef">
<title>Weight</title>
<script type="application/json" id="ui-features">
[
{
"id": "trends",
"label": "Changes over time",
"say": "How much you've changed in a week, a month and three",
"icon": "trend",
"hide": ""
},
{
"id": "pred",
"label": "Predictions",
"say": "When you'll reach your goal and each milestone",
"icon": "flag",
"hide": ""
},
{
"id": "bmi",
"label": "BMI",
"say": "Your BMI and what each band means for your height",
"icon": "ruler",
"hide": ""
},
{
"id": "rp",
"label": "Reports",
"say": "Weeks and months of weigh-ins, averaged",
"icon": "chart",
"hide": "[data-tab=rp]"
},
{
"id": "photos",
"label": "Progress photos",
"say": "Photos side by side, to see what the scale misses",
"icon": "image",
"hide": "#ph-card, #lg-phrow"
},
{
"id": "body",
"label": "Waist and body fat",
"say": "Your waist against your height, and body fat",
"icon": "person",
"hide": "#bd-card, #lg-bdrow, #rp-bd"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --lift: 0 1px 2px rgba(29, 27, 22, .04), 0 8px 24px rgba(29, 27, 22, .06); --raw: #b9b3a8; --hi: #d9534f; --lo: #2f9e6b; --mid: #e8a33d; }
:root[data-dark] { --lift: none; --raw: #6f6a62; }
.wt-in { max-width: 720px; margin: 0 auto; }
.num { font-variant-numeric: tabular-nums; }
.wt-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 2px; }
.wt-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-top .acts { display: flex; gap: 8px; flex: none; }
.wt-top .ui-roundbtn { width: 36px; height: 36px; box-shadow: var(--lift); }
.wt-top .ui-roundbtn svg.ui-i { width: 20px; height: 20px; }
.wt-card { margin: 14px var(--side) 0; padding: 14px 16px 16px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); }
.wt-ch { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.wt-ch h2 { margin: 0; font: 700 17px/22px var(--ui-display); letter-spacing: -0.01em; }
.wt-ch button { font: 500 15px/20px var(--ui-font); color: var(--accent); }
.wt-ch span { font: 500 13px/17px var(--ui-font); color: var(--ink2); }

/* progress: an arc from where you started to your goal */
.wt-prog { position: relative; height: 210px; }
.wt-prog svg { position: absolute; left: 50%; top: 4px; width: 270px; height: 200px; transform: translateX(-50%); overflow: visible; }
.wt-prog .mid { position: absolute; left: 0; right: 0; top: 52px; text-align: center; }
.wt-prog .mid small { display: block; font: 600 13px/17px var(--ui-font); letter-spacing: .02em; color: var(--ink2); }
.wt-prog .mid b { display: block; margin-top: 2px; font: 800 60px/64px var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.wt-prog .mid b.st { font-size: 44px; line-height: 64px; letter-spacing: -0.03em; }
.wt-prog .mid b em { font-style: normal; font: 700 20px/1 var(--ui-display); letter-spacing: 0; color: var(--ink2); margin-left: 4px; }
.wt-prog .mid span { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.wt-trio { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-radius: 14px; background: var(--fill); }
.wt-trio div { padding: 10px 4px; text-align: center; }
.wt-trio div + div { box-shadow: inset .5px 0 0 var(--fill2); }
.wt-trio b { display: block; font: 700 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.wt-trio small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.wt-miles { position: relative; display: flex; justify-content: space-between; margin: 16px 6px 0; }
.wt-miles::before { content: ""; position: absolute; left: 6px; right: 6px; top: 50%; height: 2px; margin-top: -1px; background: var(--fill2); }
.wt-miles::after { content: ""; position: absolute; left: 6px; top: 50%; height: 2px; margin-top: -1px; width: var(--done, 0%); background: var(--accent); }
.wt-miles i { position: relative; z-index: 1; width: 12px; height: 12px; border-radius: 50%; background: var(--surface); box-shadow: inset 0 0 0 2px var(--fill2); }
.wt-miles i.on { background: var(--accent); box-shadow: none; }
.wt-mlab { margin-top: 10px; text-align: center; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.wt-nogoal { margin-top: 12px; text-align: center; }

/* changes over time */
.wt-chg { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.wt-chg div { padding: 10px 2px 8px; border-radius: 12px; background: var(--fill); text-align: center; }
.wt-chg div.good { background: var(--accent-soft); }
.wt-chg b { display: block; font: 700 18px/23px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.wt-chg div.good b { color: var(--accent); }
.wt-chg small { display: block; margin-top: 2px; font: 500 11px/14px var(--ui-font); color: var(--ink2); }

/* recent: the last two weeks, with what is high, latest, the trend and low */
.wt-recent { display: grid; grid-template-columns: minmax(0, 1fr) 92px; gap: 12px; align-items: stretch; }
.wt-recent svg { display: block; width: 100%; height: 190px; overflow: visible; }
.wt-stat { display: grid; gap: 6px; }
.wt-stat div { padding: 6px 8px; border-radius: 10px; background: var(--fill); }
.wt-stat small { display: block; font: 600 11px/14px var(--ui-font); color: var(--ink2); }
.wt-stat b { display: block; font: 700 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.wt-stat em { display: block; font-style: normal; font: 500 11px/14px var(--ui-font); color: var(--ink3); }
.wt-stat .hi small { color: var(--hi); } .wt-stat .tr small { color: var(--accent); } .wt-stat .lo small { color: var(--lo); }
.wt-ax { font: 500 10px/1 var(--ui-font); fill: var(--ink3); }

/* BMI: a gauge with its bands, and the weights each band means for your height */
.wt-bmi { position: relative; height: 150px; }
.wt-bmi svg { position: absolute; left: 50%; top: 0; width: 230px; height: 140px; transform: translateX(-50%); overflow: visible; }
.wt-bmi .mid { position: absolute; left: 0; right: 0; top: 70px; text-align: center; }
.wt-bmi .mid b { display: block; font: 800 34px/38px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.wt-bmi .mid span { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.wt-band { display: grid; grid-template-columns: 14px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 9px 0; font: 400 15px/20px var(--ui-font); }
.wt-band + .wt-band { box-shadow: inset 0 .5px 0 var(--line); }
.wt-band i { width: 14px; height: 14px; border-radius: 4px; }
.wt-band span:last-child { color: var(--ink2); font-variant-numeric: tabular-nums; }
.wt-band.me span:nth-child(2) { font-weight: 700; }
.wt-note { margin: 10px 0 0; font: 400 13px/18px var(--ui-font); color: var(--ink2); }

/* predictions */
.wt-fc { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 10px; align-items: baseline; padding: 10px 0; }
.wt-fc + .wt-fc { box-shadow: inset 0 .5px 0 var(--line); }
.wt-fc b { font: 600 16px/21px var(--ui-font); font-variant-numeric: tabular-nums; }
.wt-fc .r { text-align: right; font: 500 15px/20px var(--ui-font); }
.wt-fc small { font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.wt-fc small.r { font-size: 13px; }
.wt-fc.goal b { color: var(--accent); }
.wt-fc button { justify-self: start; }

/* the log sheet: the day, one big number, a nudge either way */
.wt-day { display: flex; align-items: center; justify-content: space-between; padding: 4px calc(var(--side) - 8px) 0; }
.wt-day b { font: 600 16px/21px var(--ui-font); }
.wt-big { display: flex; align-items: center; justify-content: center; gap: 14px; padding: 18px var(--side) 2px; }
.wt-big .val { display: flex; align-items: baseline; justify-content: center; gap: 4px; min-width: 0; }
.wt-big input { width: 4.4ch; min-width: 0; border: 0; outline: 0; background: none; text-align: center; padding: 0; color: var(--ink); font: 800 58px/1.05 var(--ui-display); letter-spacing: -0.035em; font-variant-numeric: tabular-nums; }
.wt-big input.st { width: 2.2ch; }
.wt-big .val span { font: 700 22px/1 var(--ui-display); color: var(--ink2); }
.wt-step { width: 48px; height: 48px; flex: none; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); transition: transform var(--t-tick) var(--ease); }
.wt-step:active { transform: scale(.92); transition-duration: 60ms; }
.wt-was { text-align: center; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.wt-sbody { padding: 0 var(--side); }
.wt-sbody label.lb { display: block; margin-top: 18px; font: 600 13px/17px var(--ui-font); color: var(--ink2); }
.wt-sbody .ui-input { margin-top: 6px; }
.wt-sbody textarea.ui-input { min-height: 84px; resize: none; }
/* on a shorter phone the weigh-in sheet fits without a little give */
@media (max-height: 700px) { .wt-sbody textarea.ui-input { min-height: 60px; } .wt-big { padding-top: 10px; } }

/* logbook */
.wt-mh { display: flex; align-items: baseline; justify-content: space-between; padding: 22px var(--side) 6px; }
.wt-mh h3 { margin: 0; font: 700 15px/20px var(--ui-font); }
.wt-mh span { font: 500 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wt-list { margin: 0 var(--side); border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); overflow: hidden; }
.wt-sw { position: relative; }
.wt-row { position: relative; display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; gap: 12px; align-items: center; min-height: 58px; padding: 8px 14px; background: var(--surface); text-align: left; width: 100%; }
.wt-sw + .wt-sw .wt-row::before { content: ""; position: absolute; top: 0; right: 0; left: 70px; height: .5px; background: var(--line); }
.wt-row .dt { text-align: center; }
.wt-row .dt b { display: block; font: 700 18px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.wt-row .dt small { display: block; font: 600 11px/14px var(--ui-font); color: var(--ink2); }
.wt-row .w b { font: 600 17px/22px var(--ui-font); font-variant-numeric: tabular-nums; }
.wt-row .w small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-row .d { font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; color: var(--ink2); white-space: nowrap; }
.wt-row .d.good { color: var(--accent); }

/* reports */
.wt-rng { margin: 10px var(--side) 0; }
.wt-chart svg { display: block; width: 100%; height: 230px; overflow: visible; }
.wt-figs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
.wt-figs small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.wt-figs b { display: block; font: 700 20px/26px var(--ui-display); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
.wt-figs b em { font-style: normal; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-left: 3px; }
.wt-key { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 8px; font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.wt-key span { display: inline-flex; align-items: center; gap: 6px; }
.wt-key i { width: 14px; height: 3px; border-radius: 2px; background: var(--accent); }
.wt-key i.dot { width: 7px; height: 7px; border-radius: 50%; background: var(--raw); }
.wt-key i.dash { background: repeating-linear-gradient(90deg, var(--mid) 0 4px, transparent 4px 7px); }

.wt-empty { text-align: center; padding: 30px 28px 0; }
.wt-empty svg.art { width: 170px; height: auto; display: block; margin: 0 auto 14px; }
.wt-empty h3 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.02em; }
.wt-empty p { margin: 6px auto 0; max-width: 300px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.wt-empty .ui-btn { margin-top: 18px; height: 50px; padding: 0 28px; }
.wt-warn { display: flex; gap: 10px; align-items: flex-start; margin-top: 12px; padding: 10px 12px; border-radius: 12px; background: var(--fill); font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.wt-warn svg.ui-i { width: 18px; height: 18px; flex: none; color: var(--mid); margin-top: 1px; }
@media (min-width: 640px) { .wt-chg b { font-size: 20px; } }

/* the next weigh-in (Weigh In's and the NHS plan's way) */
.wt-next { display: flex; align-items: center; gap: 12px; margin: 14px var(--side) 0; padding: 12px 14px; border-radius: var(--r-card); background: var(--surface); box-shadow: var(--lift); }
.wt-next .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.wt-next b { display: block; font: 600 16px/21px var(--ui-font); }
.wt-next small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.wt-next .ui-btn { margin-left: auto; height: 38px; padding: 0 16px; flex: none; }
.wt-rate { margin: 12px 0 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.wt-rate b { color: var(--ink); font-weight: 600; }
.wt-res { margin: 12px 0 0; padding: 12px; border-radius: 12px; background: var(--accent-soft); font: 400 14px/20px var(--ui-font); color: var(--ink); }
.wt-res:empty { display: none; }
.wt-res b { font-weight: 600; }
/* waist and body fat */
.wt-bd { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.wt-bd > div { padding: 12px; border-radius: 14px; background: var(--fill); min-width: 0; }
.wt-bd small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.wt-bd b { display: block; font: 700 22px/28px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.wt-bd em { display: block; font-style: normal; font: 500 13px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-bd em.good { color: var(--accent); }
.wt-whr { margin-top: 16px; }
.wt-whr .bar { position: relative; display: flex; gap: 3px; height: 10px; }
.wt-whr .bar i { display: block; height: 100%; border-radius: 3px; }
.wt-whr .pin { position: absolute; top: -5px; width: 6px; height: 20px; margin-left: -3px; border-radius: 3px; background: var(--ink); box-shadow: 0 0 0 2px var(--surface); }
.wt-whr .lbls { position: relative; height: 16px; margin-top: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.wt-whr .lbls span { position: absolute; transform: translateX(-50%); }
.wt-whr p { margin: 10px 0 0; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.wt-whr p b { color: var(--ink); font-weight: 600; }
.wt-bde, .wt-phe { text-align: center; padding: 4px 6px 2px; }
.wt-bde svg.art, .wt-phe svg.art { width: 150px; height: auto; display: block; margin: 0 auto 6px; }
.wt-bde p, .wt-phe p { margin: 0 auto; max-width: 290px; font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.wt-bde .ui-btn, .wt-phe .ui-btn { margin-top: 12px; height: 42px; padding: 0 18px; }
.wt-hnote { display: block; width: 100%; margin-top: 12px; padding: 10px 12px; border-radius: 12px; background: var(--fill); text-align: left; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.wt-hnote b { color: var(--accent); font-weight: 600; }
/* progress photos (yourWeight's way) */
.wt-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.wt-ph { position: relative; display: block; width: 100%; aspect-ratio: 3 / 4; border-radius: 14px; overflow: hidden; background: var(--fill); padding: 0; }
.wt-ph img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wt-ph .cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 22px 10px 8px; text-align: left; color: #fff; background: linear-gradient(rgba(0, 0, 0, 0), rgba(0, 0, 0, .55)); font: 600 13px/17px var(--ui-font); }
.wt-ph .cap small { display: block; font: 500 12px/15px var(--ui-font); opacity: .92; }
.wt-phnew { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 12px; border: 1.5px dashed var(--fill2); background: transparent; color: var(--accent); font: 600 14px/19px var(--ui-font); text-align: center; }
.wt-phnew svg.ui-i { width: 26px; height: 26px; }
.wt-phline { margin: 10px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.wt-phline b { color: var(--ink); font-weight: 600; }
.wt-phbtns { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 12px; }
.wt-phbtns .ui-btn { height: 42px; }
.wt-phgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 14px var(--side) 0; }
.wt-pnote { margin: 12px var(--side) 0; font: 400 13px/18px var(--ui-font); color: var(--ink2); text-align: center; }
.wt-pvimg { margin: 4px var(--side) 0; border-radius: 16px; overflow: hidden; background: var(--fill); aspect-ratio: 3 / 4; max-height: 52vh; display: flex; justify-content: center; }
.wt-pvimg img { height: 100%; width: auto; max-width: 100%; object-fit: contain; display: block; }
.wt-pvcap { margin: 10px var(--side) 0; text-align: center; font: 600 15px/20px var(--ui-font); }
.wt-cmp { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding: 8px var(--side) 0; }
.wt-cmp .wt-ph { aspect-ratio: 3 / 4; }
.wt-cmp .t { margin-top: 6px; text-align: center; }
.wt-cmp .t b { display: block; font: 600 15px/20px var(--ui-font); }
.wt-cmp .t small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.wt-cmpsum { margin: 14px var(--side) 0; padding: 12px; border-radius: 12px; background: var(--fill); text-align: center; font: 500 15px/20px var(--ui-font); }
.wt-cmpsum b { font-weight: 700; }
.wt-sbody .ui-chips.scroll { margin: 8px calc(-1 * var(--side)) 0; padding: 0 var(--side); }
/* the weigh-in sheet's extras */
.wt-lgx { margin: 14px var(--side) 0; border-radius: var(--r-card); background: var(--fill); overflow: hidden; }
.wt-lgb { display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; min-height: 54px; padding: 8px 12px 8px 14px; text-align: left; color: var(--ink); }
.wt-lgb + .wt-lgb { box-shadow: inset 0 .5px 0 var(--line); }
.wt-lgb > svg.ui-i:first-child { color: var(--accent); }
.wt-lgb b { display: block; font: 600 15px/20px var(--ui-font); }
.wt-lgb small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-lgb .ui-chev { color: var(--ink3); }
/* a milestone in the logbook, and the celebration */
.wt-mrow { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: var(--accent-soft); color: var(--accent); font: 600 14px/19px var(--ui-font); }
.wt-mrow svg.ui-i { width: 20px; height: 20px; }
.wt-cel { text-align: center; padding: 8px 28px 6px; }
.wt-cel svg.art { width: 120px; height: auto; display: block; margin: 0 auto 10px; }
.wt-cel h3 { margin: 0; font: 800 26px/32px var(--ui-display); letter-spacing: -0.02em; }
.wt-cel p { margin: 8px auto 0; max-width: 300px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.wt-cel .ui-btn { margin-top: 20px; height: 50px; width: 100%; }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Summary -->
  <section class="ui-screen has-tabbar" id="su">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title" data-appname>Weight</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wt-in">
        <div class="wt-top"><h1 class="ui-largetitle"><span data-appname>Weight</span></h1><div class="acts"></div></div>
        <div id="su-body"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="ui-tabadd" type="button" data-log aria-label="Log your weight"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab on" type="button" data-tab="su"><span data-ti="person"></span>Summary</button>
      <button class="ui-tab" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab" type="button" data-tab="lb"><span data-ti="book"></span>Logbook</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Reports -->
  <section class="ui-screen has-tabbar" id="rp" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Reports</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wt-in">
        <div class="wt-top"><h1 class="ui-largetitle">Reports</h1><div class="acts"></div></div>
        <div class="ui-seg wt-rng" id="rng"><button type="button" data-v="30" class="on">Month</button><button type="button" data-v="91">3 months</button><button type="button" data-v="182">6 months</button><button type="button" data-v="365">Year</button><button type="button" data-v="0">All</button></div>
        <div id="rp-body"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="ui-tabadd" type="button" data-log aria-label="Log your weight"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="su"><span data-ti="person"></span>Summary</button>
      <button class="ui-tab on" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab" type="button" data-tab="lb"><span data-ti="book"></span>Logbook</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Logbook -->
  <section class="ui-screen has-tabbar" id="lb" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Logbook</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wt-in">
        <div class="wt-top"><h1 class="ui-largetitle">Logbook</h1><div class="acts"></div></div>
        <div id="lb-body"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="ui-tabadd" type="button" data-log aria-label="Log your weight"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="su"><span data-ti="person"></span>Summary</button>
      <button class="ui-tab" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab on" type="button" data-tab="lb"><span data-ti="book"></span>Logbook</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Settings -->
  <section class="ui-screen has-tabbar" id="set" data-sub="Your weigh-ins stay on this phone" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="wt-in">
        <div class="wt-top"><h1 class="ui-largetitle">Settings</h1></div>
        <div id="set-body"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <button class="ui-tabadd" type="button" data-log aria-label="Log your weight"></button>
    <nav class="ui-tabbar float with-add">
      <button class="ui-tab" type="button" data-tab="su"><span data-ti="person"></span>Summary</button>
      <button class="ui-tab" type="button" data-tab="rp"><span data-ti="chart"></span>Reports</button>
      <button class="ui-tab" type="button" data-tab="lb"><span data-ti="book"></span>Logbook</button>
      <button class="ui-tab on" type="button" data-tab="set"><span data-ti="settings"></span>Settings</button>
    </nav>
  </section>

  <!-- Progress photos -->
  <section class="ui-screen" id="ph" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn" type="button" data-back></button></div><div class="ui-nav-title">Photos</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="ph-add" aria-label="Add a photo"></button></div></header>
    <div class="ui-scroll">
      <div class="wt-in">
        <div style="padding:2px var(--side) 0"><h1 style="margin:0;font:800 28px/34px var(--ui-display);letter-spacing:-0.02em">Photos</h1></div>
        <div class="ui-seg" id="ph-pose" style="margin:12px var(--side) 0"><button type="button" data-v="front" class="on">Front</button><button type="button" data-v="side">Side</button><button type="button" data-v="back">Back</button></div>
        <div id="ph-body"></div>
        <div style="height:28px"></div>
      </div>
    </div>
  </section>

</div>

<div class="ui-sheet" id="sh-body" hidden role="dialog" aria-labelledby="bd-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-body">Cancel</button><h2 id="bd-t">Waist and body fat</h2><button class="ui-navbtn" type="button" id="bd-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body" id="bd-body"></div>
</div>

<div class="ui-sheet" id="sh-phadd" hidden role="dialog" aria-labelledby="pa-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-phadd">Cancel</button><h2 id="pa-t">New photo</h2><button class="ui-navbtn" type="button" id="pa-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body" id="pa-body"></div>
</div>

<div class="ui-sheet full" id="sh-pv" hidden role="dialog" aria-labelledby="pv-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-pv">Done</button><h2 id="pv-t">Photo</h2><span></span></div>
  <div class="ui-sheet-body" id="pv-body"></div>
</div>

<div class="ui-sheet full" id="sh-cmp" hidden role="dialog" aria-labelledby="cm-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-cmp">Done</button><h2 id="cm-t">Compare</h2><span></span></div>
  <div class="ui-sheet-body" id="cm-body"></div>
</div>

<div class="ui-sheet" id="sh-cel" hidden role="dialog" aria-labelledby="cel-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body" id="cel-body"></div>
</div>

<div class="ui-sheet" id="sh-log" hidden role="dialog" aria-labelledby="lg-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-log">Cancel</button><h2 id="lg-t">Log weight</h2><button class="ui-navbtn" type="button" id="lg-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body" id="lg-body"></div>
</div>

<div class="ui-sheet full" id="sh-goal" hidden role="dialog" aria-labelledby="gl-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-goal">Cancel</button><h2 id="gl-t">Your goal</h2><button class="ui-navbtn" type="button" id="gl-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="wt-sbody" id="gl-body"></div></div>
</div>

<div class="ui-sheet" id="sh-event" hidden role="dialog" aria-labelledby="ev-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-event">Cancel</button><h2 id="ev-t">New event</h2><button class="ui-navbtn" type="button" id="ev-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div class="wt-sbody" id="ev-body"></div></div>
</div>

<div class="ui-sheet" id="sh-menu" hidden role="dialog" aria-labelledby="mn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mn-t"></h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-list" id="mn-list"></div></div>
</div>

<div class="ui-sheet" id="sh-ask" hidden role="dialog" aria-labelledby="ak-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-body">
    <div style="padding:6px var(--side) 0;text-align:center"><h3 id="ak-t" style="margin:6px 0 0;font:700 20px/25px var(--ui-display)"></h3><p id="ak-p" style="margin:8px auto 0;max-width:320px;font:400 15px/21px var(--ui-font);color:var(--ink2)"></p></div>
    <div style="display:grid;gap:10px;padding:22px var(--side) 6px"><button class="ui-btn block" type="button" id="ak-ok" style="height:50px"></button><button class="ui-btn gray block" type="button" id="ak-no" style="height:50px">Cancel</button></div>
  </div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy your log">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2>Your log</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 13px/18px ui-monospace,Menlo,monospace"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'weight:v1', DAY = 864e5, LB = 2.2046226218;
  var host = window.host || null;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var today = function () { return ymd(new Date()); };
  var addDays = function (d, n) { var x = parse(d); x.setDate(x.getDate() + n); return ymd(x); };
  var daysBetween = function (a, b) { return Math.round((parse(b) - parse(a)) / DAY); };
  var r1 = function (n) { return Math.round(n * 10) / 10; };
  var num = function (v) { if (v == null || v === '') return null; var n = parseFloat(String(v).replace(',', '.').replace(/[^0-9.\\-]/g, '')); return isFinite(n) ? n : null; };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var nice = function (d, o) { return parse(d).toLocaleDateString('en-GB', o || { day: 'numeric', month: 'short' }); };

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.log);
  if (fresh) S = {};
  S.log = Array.isArray(S.log) ? S.log.filter(function (e) { return e && /^\\d{4}-\\d{2}-\\d{2}$/.test(e.d) && e.kg > 20 && e.kg < 400; }) : [];
  S.events = Array.isArray(S.events) ? S.events : [];
  S.set = Object.assign({ unit: 'kg', hunit: 'cm', h: null, goal: null, start: null, pace: 0.5, mile: null, adult: null, rate: 'pace', wday: null, by: null }, S.set || {});
  S.body = Array.isArray(S.body) ? S.body.filter(function (e) { return e && /^\\d{4}-\\d{2}-\\d{2}$/.test(e.d) && (e.waist > 0 || e.fat > 0); }) : [];
  S.photos = Array.isArray(S.photos) ? S.photos.filter(function (x) { return x && x.id && x.img && /^\\d{4}-\\d{2}-\\d{2}$/.test(x.d); }) : [];
  var save = function () { UI.store.set(KEY, S); };

  /* ---------- units: kilos, stones and pounds, or pounds ---------- */
  var U = function () { return S.set.unit; };
  var stepKg = function () { return U() === 'kg' ? 0.1 : 0.2 / LB; };
  function parts(kg) { var lb = kg * LB; if (U() === 'st') { var st = Math.floor((lb + 0.05) / 14), rest = r1(lb - st * 14); if (rest >= 14) { st++; rest = r1(rest - 14); } return { st: st, lb: rest }; } return null; }
  // "79.4 kg", "12 st 6.2 lb", "175.2 lb"
  function show(kg) { if (kg == null || !isFinite(kg)) return '–'; if (U() === 'kg') return r1(kg).toFixed(1) + ' kg'; if (U() === 'lb') return r1(kg * LB).toFixed(1) + ' lb'; var p = parts(kg); return p.st + ' st ' + p.lb.toFixed(1) + ' lb'; }
  // a change: kilos, or pounds for both pounds and stones (stones are too coarse for a week's change)
  function delta(kg, o) { o = o || {}; var v = U() === 'kg' ? kg : kg * LB, s = Math.abs(r1(v)).toFixed(1); return (o.sign === false ? '' : r1(v) > 0 ? '+' : r1(v) < 0 ? '−' : '') + s + (o.unit === false ? '' : U() === 'kg' ? ' kg' : ' lb'); }
  function big(kg) { if (U() === 'kg') return r1(kg).toFixed(1) + '<em>kg</em>'; if (U() === 'lb') return r1(kg * LB).toFixed(1) + '<em>lb</em>'; var p = parts(kg); return p.st + '<em>st</em> ' + p.lb.toFixed(1) + '<em>lb</em>'; }
  var short = function (kg) { return U() === 'kg' ? r1(kg).toFixed(1) : U() === 'lb' ? r1(kg * LB).toFixed(1) : (function (p) { return p.st + 'st ' + Math.round(p.lb); })(parts(kg)); };
  var paceTxt = function (kgw) { return (U() === 'kg' ? String(Math.round(kgw * 100) / 100) + ' kg' : String(Math.round(kgw * LB * 10) / 10) + ' lb') + ' a week'; };
  var paceOpts = function (gain) { var o = U() === 'kg' ? [0.25, 0.5, 0.75, 1] : [0.5 / LB, 1 / LB, 1.5 / LB, 2 / LB]; return gain ? o.slice(0, 2) : o; };
  var mileKg = function () { return S.set.mile || (U() === 'kg' ? 2 : 5 / LB); };

  /* ---------- the trend: each weigh-in moves it a tenth of the way (more after a gap), so one salty dinner barely shows ---------- */
  function series() { return S.log.slice().sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; }); }
  function trendOf(list) {
    var out = [], t = null, prev = null;
    list.forEach(function (e) {
      if (t == null) t = e.kg; else { var gap = Math.max(1, daysBetween(prev, e.d)); t = t + (1 - Math.pow(0.9, gap)) * (e.kg - t); }
      prev = e.d; out.push({ d: e.d, kg: e.kg, t: t, note: e.note || '' });
    });
    return out;
  }
  var T = [];
  function refresh() { T = trendOf(series()); }
  // the trend on (or just before) a day
  function trendAt(d) { var v = null; for (var i = 0; i < T.length; i++) { if (T[i].d <= d) v = T[i].t; else break; } return v; }
  // how fast the trend moves, in kg a week, over the last so many days (a straight line through it)
  function rateOver(days) {
    if (T.length < 3) return null;
    var end = T[T.length - 1].d, pts = T.filter(function (p) { return daysBetween(p.d, end) <= days; });
    if (pts.length < 3) return null;
    var xs = pts.map(function (p) { return -daysBetween(p.d, end); }), ys = pts.map(function (p) { return p.t; });
    if (xs[xs.length - 1] - xs[0] < 5) return null;
    var n = xs.length, mx = 0, my = 0; xs.forEach(function (x, i) { mx += x; my += ys[i]; }); mx /= n; my /= n;
    var sxy = 0, sxx = 0; xs.forEach(function (x, i) { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) * (x - mx); });
    return sxx ? sxy / sxx * 7 : null;
  }
  function startOf() { var s = S.set.start; if (s && s.kg) return s; var f = series()[0]; return f ? { d: f.d, kg: f.kg } : null; }
  function bmiOf(kg) { var h = S.set.h; return h && kg ? kg / Math.pow(h / 100, 2) : null; }
  var canBmi = function () { return S.set.adult === true && S.set.h > 0; };
  // where things stand: trend, today's weight, progress to the goal
  function now() {
    var last = T[T.length - 1] || null, st = startOf(), goal = S.set.adult === false ? null : S.set.goal, o = { last: last, start: st, goal: goal };
    if (!last) return o;
    o.t = last.t;
    if (goal && st) {
      o.dir = goal < st.kg ? -1 : 1; o.total = Math.abs(st.kg - goal); o.prog = (o.t - st.kg) * o.dir; o.frac = o.total ? Math.max(0, Math.min(1, o.prog / o.total)) : 0;
      o.left = Math.max(0, (goal - o.t) * o.dir); o.done = o.left < 0.05;
      o.miles = Math.max(1, Math.ceil(o.total / mileKg() - 0.001)); o.mdone = Math.max(0, Math.min(o.miles, Math.floor(o.prog / mileKg() + 0.001)));
    }
    return o;
  }

  /* ---------- small helpers: a menu, a yes or no ---------- */
  function menu(title, items) {
    $('#mn-t').textContent = title || '';
    $('#mn-list').innerHTML = items.map(function (it, i) { return '<button type="button" class="ui-row" data-mi="' + i + '"><span class="ui-row-icon"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(it.i) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + esc(it.t) + '</span>' + (it.sub ? '<span class="ui-row-sub">' + esc(it.sub) + '</span>' : '') + '</span></button>'; }).join('');
    $$('#mn-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, 260); }; });
    UI.sheet('sh-menu');
  }
  function ask(o) {
    $('#ak-t').textContent = o.t; $('#ak-p').textContent = o.p || '';
    var ok = $('#ak-ok'); ok.textContent = o.ok; ok.className = 'ui-btn block' + (o.danger ? ' danger' : ''); ok.style.height = '50px';
    ok.onclick = function () { UI.close('sh-ask'); if (o.onOk) setTimeout(o.onOk, 240); };
    $('#ak-no').onclick = function () { UI.close('sh-ask'); };
    UI.sheet('sh-ask');
  }
  function rowB(ic, t, id, o) { o = o || {}; return '<button type="button" class="ui-row" id="' + id + '"><span class="ui-row-icon"' + (o.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(ic) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (o.danger ? ' style="color:var(--bad)"' : '') + '>' + esc(t) + '</span>' + (o.sub ? '<span class="ui-row-sub">' + esc(o.sub) + '</span>' : '') + '</span>' + (o.value ? '<span class="ui-row-value">' + esc(o.value) + '</span>' : '') + (o.danger ? '' : icon('forward', 'ui-chev')) + '</button>'; }

  /* ---------- drawings (our own) ---------- */
  var ART = '<svg class="art" viewBox="0 0 170 130" aria-hidden="true"><ellipse cx="85" cy="120" rx="62" ry="6" style="fill:var(--fill2)"/><rect x="25" y="34" width="120" height="82" rx="26" style="fill:var(--surface);stroke:var(--fill2)" stroke-width="3"/><rect x="47" y="48" width="76" height="34" rx="10" style="fill:var(--ink)"/><text x="85" y="71" text-anchor="middle" style="fill:var(--accent);font:800 17px var(--ui-display)">00.0</text><circle cx="62" cy="99" r="6" style="fill:var(--fill2)"/><circle cx="108" cy="99" r="6" style="fill:var(--fill2)"/><path d="M118 20c6 0 10 4 10 10" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round"/><path d="M124 10c10 1 16 8 17 18" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>';
  var pol = function (cx, cy, r, a) { var t = a * Math.PI / 180; return (cx + r * Math.cos(t)).toFixed(2) + ' ' + (cy + r * Math.sin(t)).toFixed(2); };
  var arc = function (cx, cy, r, a0, a1) { return 'M' + pol(cx, cy, r, a0) + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + pol(cx, cy, r, a1); };

  /* ---------- Summary ---------- */
  function renderSummary() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Weight'; });
    refresh();
    var o = now(), html = '';
    if (!o.last) {
      $('#su-body').innerHTML = '<div class="wt-empty">' + ART + '<h3>Step on, then tap here</h3><p>Weigh yourself at the same time each day, ideally in the morning. The trend line smooths out the daily ups and downs.</p><button class="ui-btn" type="button" data-log2>Log your first weight</button>' +
        (canImport() ? '<div><button class="ui-btn plain" type="button" data-import style="margin-top:2px;height:44px">Bring in your weights</button></div>' : '') + '</div>';
      wireCommon('#su-body'); return;
    }
    // progress towards the goal, as an arc
    html += '<div class="wt-card"><div class="wt-ch"><h2>' + (o.goal ? (o.dir < 0 ? 'Weight loss progress' : 'Weight gain progress') : 'Your trend') + '</h2><button type="button" id="go-goal">' + (o.goal ? 'Goal' : 'Set a goal') + '</button></div>';
    var a0 = 150, a1 = 390, f = o.goal ? o.frac : 0;
    var ticks = '';
    if (o.goal && o.miles > 1 && o.miles <= 20) for (var k = 1; k < o.miles; k++) { var a = a0 + (a1 - a0) * Math.min(1, k * mileKg() / o.total); ticks += '<path d="M' + pol(135, 128, 104, a) + ' L' + pol(135, 128, 112, a) + '" style="stroke:var(--surface)" stroke-width="3"/>'; }
    html += '<div class="wt-prog"><svg viewBox="0 0 270 200" aria-hidden="true"><path d="' + arc(135, 128, 108, a0, a1) + '" fill="none" style="stroke:var(--fill)" stroke-width="14" stroke-linecap="round"/>' +
      (f > 0.004 ? '<path id="pg-arc" d="' + arc(135, 128, 108, a0, a1) + '" fill="none" style="stroke:var(--accent)" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/>' : '') + ticks + '</svg>' +
      '<div class="mid"><small>' + (o.goal ? (o.done ? 'Goal reached' : 'Milestone ' + Math.min(o.miles, o.mdone + 1)) : 'Trend weight') + '</small><b>' + big(o.t) + '</b><span>' + esc(nice(o.last.d, { weekday: 'short', day: 'numeric', month: 'short' })) + '</span></div></div>';
    html += '<div class="wt-trio"><div><b>' + esc(short(o.last.kg)) + '</b><small>' + (o.last.d === today() ? 'Today' : 'Last weigh-in') + '</small></div>' +
      (o.goal ? '<div><b>' + Math.round(o.frac * 100) + '%</b><small>Complete</small></div><div><b>' + esc(delta(o.left, { sign: false, unit: false })) + '</b><small>To go</small></div>'
        : '<div><b>' + esc(o.start ? delta(o.t - o.start.kg, { unit: false }) : '–') + '</b><small>Since ' + esc(o.start ? nice(o.start.d) : 'the start') + '</small></div><div><b>' + T.length + '</b><small>Weigh-ins</small></div>') + '</div>';
    if (o.goal) {
      var dots = ''; for (var m = 1; m <= Math.min(o.miles, 12); m++) dots += '<i class="' + (m <= o.mdone ? 'on' : '') + '"></i>';
      if (o.miles <= 12) html += '<div class="wt-miles" style="--done:' + (o.miles > 1 ? Math.min(100, (o.mdone - 1) / (o.miles - 1) * 100) : 0) + '%">' + dots + '</div>';
      html += '<div class="wt-mlab">' + (o.done ? 'You reached your goal' : o.mdone + ' of ' + plural(o.miles, 'milestone') + ' done') + '</div>';
    }
    html += '</div>';
    html += nextHtml(o);
    // changes: the trend now against the trend so many days ago
    var lastD = o.last.d, chg = [[7, 'In 7 days'], [30, 'In 30 days'], [90, 'In 90 days'], [0, 'All time']].map(function (p) {
      var then = p[0] ? trendAt(addDays(lastD, -p[0])) : T[0].t; if (then == null) then = T[0].t;
      return { v: o.t - then, l: p[1] };
    });
    var want = o.goal ? o.dir : -1;
    if (UI.on('trends')) html += '<div class="wt-card"><div class="wt-ch"><h2>Weight trends</h2><span>' + (U() === 'kg' ? 'kg' : 'lb') + '</span></div><div class="wt-chg">' + chg.map(function (c) {
      var good = Math.abs(c.v) >= 0.05 && Math.sign(c.v) === want;
      return '<div class="' + (good ? 'good' : '') + '"><b>' + esc(delta(c.v, { unit: false })) + '</b><small>' + esc(c.l) + '</small></div>';
    }).join('') + '</div>' + rateHtml() + '</div>';
    // the last two weeks
    html += '<div class="wt-card"><div class="wt-ch"><h2>Recent</h2><span>Last 14 days</span></div><div class="wt-recent"><div id="rc-chart"></div><div class="wt-stat" id="rc-stat"></div></div></div>';
    // progress photos
    if (UI.on('photos')) html += photoCard();
    // predictions
    if (UI.on('pred')) html += predHtml(o);
    // BMI
    if (UI.on('bmi')) html += bmiHtml(o);
    // waist and body fat
    if (UI.on('body')) html += bodyHtml();
    $('#su-body').innerHTML = html;
    var pa = $('#pg-arc'); if (pa) requestAnimationFrame(function () { requestAnimationFrame(function () { pa.style.transition = 'stroke-dasharray 900ms var(--ease)'; pa.setAttribute('stroke-dasharray', Math.max(0.5, f * 100).toFixed(2) + ' 100'); }); });
    recent();
    wirePred(o);
    $('#go-goal').onclick = openGoal;
    var bh = $('#bmi-h'); if (bh) bh.onclick = openGoal;
    wireExtras('#su-body');
    wireCommon('#su-body');
  }
  function wireCommon(scope) {
    $$(scope + ' [data-log2]').forEach(function (b) { b.onclick = function () { openLog(today()); }; });
    $$(scope + ' [data-import]').forEach(function (b) { b.onclick = importWeights; });
  }

  /* ---------- the last two weeks: weights as dots, the trend as a line, high and low marked ---------- */
  function recent() {
    var el = $('#rc-chart'); if (!el) return;
    var W = Math.max(160, Math.round(el.clientWidth || 220)), H = 190, pl = 6, pr = 6, pt = 12, pb = 20;
    var end = T[T.length - 1].d, from = addDays(end, -13), pts = T.filter(function (p) { return p.d >= from; });
    if (pts.length < 3) { el.innerHTML = '<p class="wt-note" style="margin:6px 0 0">Weigh in on a few more days and your last two weeks show here, with the trend through them.</p>'; }
    var vals = []; pts.forEach(function (p) { vals.push(p.kg, p.t); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals); if (hi - lo < 0.8) { var mid = (hi + lo) / 2; lo = mid - 0.4; hi = mid + 0.4; }
    var x = function (d) { return pl + (W - pl - pr) * (daysBetween(from, d) / 13); }, y = function (v) { return pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)); };
    if (pts.length < 3) { statTiles(pts); return; }
    var raw = pts.map(function (p) { return x(p.d).toFixed(1) + ',' + y(p.kg).toFixed(1); }).join(' ');
    var tr = pts.map(function (p, i) { return (i ? 'L' : 'M') + x(p.d).toFixed(1) + ' ' + y(p.t).toFixed(1); }).join(' ');
    var area = pts.length > 1 ? tr + ' L' + x(pts[pts.length - 1].d).toFixed(1) + ' ' + (H - pb) + ' L' + x(pts[0].d).toFixed(1) + ' ' + (H - pb) + ' Z' : '';
    var maxP = pts.reduce(function (a, p) { return !a || p.kg > a.kg ? p : a; }, null), minP = pts.reduce(function (a, p) { return !a || p.kg < a.kg ? p : a; }, null);
    var labs = ''; for (var i = 0; i <= 13; i++) { var dd = addDays(from, i); labs += '<text class="wt-ax" x="' + x(dd).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + 'MTWTFSS'.charAt((parse(dd).getDay() + 6) % 7) + '</text>'; }
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-label="Weights over the last 14 days">' +
      '<line x1="0" x2="' + W + '" y1="' + y(maxP.kg).toFixed(1) + '" y2="' + y(maxP.kg).toFixed(1) + '" style="stroke:var(--hi)" stroke-width="1.5" opacity=".8"/>' +
      '<line x1="0" x2="' + W + '" y1="' + y(minP.kg).toFixed(1) + '" y2="' + y(minP.kg).toFixed(1) + '" style="stroke:var(--lo)" stroke-width="1.5" opacity=".8"/>' +
      (area ? '<path d="' + area + '" style="fill:var(--accent)" opacity=".1"/>' : '') +
      '<polyline points="' + raw + '" fill="none" style="stroke:var(--raw)" stroke-width="1.5" stroke-linejoin="round"/>' +
      pts.map(function (p) { return '<circle cx="' + x(p.d).toFixed(1) + '" cy="' + y(p.kg).toFixed(1) + '" r="2.6" style="fill:var(--surface);stroke:var(--raw)" stroke-width="1.5"/>'; }).join('') +
      '<path d="' + tr + '" fill="none" style="stroke:var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' + labs + '</svg>';
    statTiles(pts);
  }
  function statTiles(pts) {
    var ago = function (d) { var n = daysBetween(d, today()); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n + ' days ago'; };
    var last = pts[pts.length - 1], maxP = pts.reduce(function (a, p) { return !a || p.kg > a.kg ? p : a; }, null), minP = pts.reduce(function (a, p) { return !a || p.kg < a.kg ? p : a; }, null);
    $('#rc-stat').innerHTML = '<div class="hi"><small>High</small><b>' + esc(short(maxP.kg)) + '</b><em>' + esc(ago(maxP.d)) + '</em></div><div><small>Latest</small><b>' + esc(short(last.kg)) + '</b><em>' + esc(ago(last.d)) + '</em></div>' +
      '<div class="tr"><small>Trend</small><b>' + esc(short(last.t)) + '</b></div><div class="lo"><small>Low</small><b>' + esc(short(minP.kg)) + '</b><em>' + esc(ago(minP.d)) + '</em></div>';
  }

  /* ---------- predictions: when the goal, each milestone and your events come, at a pace you choose ---------- */
  function overallRate() { if (T.length < 3) return null; var n = daysBetween(T[0].d, T[T.length - 1].d); return n >= 7 ? (T[T.length - 1].t - T[0].t) / n * 7 : null; }
  function rateFor(o, kind) { if (kind === 'pace') return o.goal ? o.dir * S.set.pace : null; if (kind === 'overall') return overallRate(); return rateOver(30); }
  function rel(days) { if (days <= 1) return days <= 0 ? 'today' : 'tomorrow'; if (days < 14) return 'in ' + days + ' days'; if (days < 63) return 'in ' + Math.round(days / 7) + ' weeks'; return 'in ' + Math.round(days / 30.4) + ' months'; }
  function predHtml(o) {
    var kind = S.set.rate === 'pace' && !o.goal ? 'recent' : S.set.rate || 'recent', rate = rateFor(o, kind), rows = [], lastD = o.last.d, msg = '';
    var seg = '<div class="ui-seg" id="pr-k" style="margin-bottom:10px">' + (o.goal ? '<button type="button" data-v="pace"' + (kind === 'pace' ? ' class="on"' : '') + '>Your pace</button>' : '') + '<button type="button" data-v="recent"' + (kind === 'recent' ? ' class="on"' : '') + '>Last 30 days</button><button type="button" data-v="overall"' + (kind === 'overall' ? ' class="on"' : '') + '>Since the start</button></div>';
    var heading = rate == null ? null : Math.abs(rate) < 0.02 ? 'steady' : rate < 0 ? 'down' : 'up';
    var toward = !o.goal || (rate != null && Math.sign(rate) === o.dir && Math.abs(rate) >= 0.02);
    if (rate == null) msg = kind === 'pace' ? 'Set your pace in your goal.' : 'Keep logging. A prediction needs at least a week of weigh-ins.';
    else msg = 'At ' + (heading === 'steady' ? 'a steady weight' : paceTxt(Math.abs(rate)) + (heading === 'down' ? ' down' : ' up')) + (kind === 'pace' ? ', the pace you chose' : '') + ', here is what to expect.';
    var when = function (w) { var d = Math.ceil((w - o.t) / (rate / 7)); return d > 0 && d < 3650 ? d : null; };
    if (rate != null) {
      S.events.forEach(function (e) {
        var n = daysBetween(lastD, e.d); if (e.d < today()) return;
        var w = o.t + rate / 7 * n; if (o.goal && (w - o.goal) * o.dir > 0) w = o.goal;
        rows.push({ d: e.d, w: w, name: e.name, ev: e.id });
      });
      if (o.goal && toward && !o.done) {
        for (var k = o.mdone + 1; k < o.miles; k++) { var mw = o.start.kg + o.dir * k * mileKg(), md = when(mw); if (md) rows.push({ d: addDays(lastD, md), w: mw, name: 'Milestone ' + k }); }
        var gd = when(o.goal); if (gd) rows.push({ d: addDays(lastD, gd), w: o.goal, name: 'Your goal', goal: true });
      }
    }
    rows.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    var evOnly = rows.filter(function (r) { return r.ev; }), rest = rows.filter(function (r) { return !r.ev; }).slice(0, 6 - Math.min(3, evOnly.length));
    rows = evOnly.slice(0, 3).concat(rest).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    var warn = rate != null && rate < -1 ? '<div class="wt-warn">' + icon('heart') + '<span>That is faster than 1 kg a week. The NHS suggests 0.5 to 1 kg a week: slower is easier to keep up.</span></div>' : '';
    var off = o.goal && rate != null && !toward && !o.done ? '<p class="wt-note">At this rate the trend is not heading towards your goal yet.</p>' : '';
    return '<div class="wt-card"><div class="wt-ch"><h2>Predictions</h2><button type="button" id="ev-add">Add an event</button></div>' + seg +
      '<p class="wt-note" style="margin:0 0 4px">' + esc(msg) + '</p>' + off +
      rows.map(function (r) { var n = daysBetween(today(), r.d); return '<div class="wt-fc' + (r.goal ? ' goal' : '') + '"' + (r.ev ? ' data-ev="' + r.ev + '" role="button" tabindex="0"' : '') + '><b>' + esc(show(r.w)) + '</b><span class="r">' + esc(nice(r.d, { day: 'numeric', month: 'long' })) + '</span><small>' + esc(r.name) + '</small><small class="r">' + esc(rel(n)) + '</small></div>'; }).join('') +
      (!rows.length && rate != null && !S.events.length ? '<p class="wt-note">Add a date that matters, like a holiday or a wedding, to see what you are likely to weigh by then.</p>' : '') + warn + '</div>';
  }
  function wirePred(o) {
    $$('#pr-k button').forEach(function (b) { b.onclick = function () { S.set.rate = b.getAttribute('data-v'); save(); renderSummary(); }; });
    var ea = $('#ev-add'); if (ea) ea.onclick = function () { openEvent(null); };
    $$('#su-body [data-ev]').forEach(function (r) { r.onclick = function () { openEvent(S.events.filter(function (e) { return e.id === r.getAttribute('data-ev'); })[0]); }; });
  }

  /* ---------- BMI: a gauge, and what each band means in weight for your height ---------- */
  var BANDS = [{ n: 'Underweight', lo: 0, hi: 18.5, c: '#a39d92' }, { n: 'Healthy weight', lo: 18.5, hi: 25, c: '#1aa08f' }, { n: 'Overweight', lo: 25, hi: 30, c: '#f0b429' }, { n: 'Obese', lo: 30, hi: 40, c: '#f07e2c' }, { n: 'Severely obese', lo: 40, hi: 99, c: '#d6457d' }];
  function bmiHtml(o) {
    if (S.set.adult === false) return '';
    if (!canBmi()) return '<div class="wt-card"><div class="wt-ch"><h2>Body mass index</h2></div><p class="wt-note" style="margin:0 0 10px">Add your height to see your BMI and what a healthy weight is for you.</p><button class="ui-btn tinted" type="button" id="bmi-h">Add your height</button></div>';
    var b = bmiOf(o.t), lo = 15, hi = 45, ang = function (v) { return 180 + 180 * (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo); };
    var zones = BANDS.map(function (z) { var a = ang(Math.max(lo, z.lo)) + 1.2, e = ang(Math.min(hi, z.hi)) - 1.2; return e > a ? '<path d="' + arc(115, 112, 92, a, e) + '" fill="none" stroke="' + z.c + '" stroke-width="16"/>' : ''; }).join('');
    var me = BANDS.filter(function (z) { return b >= z.lo && b < z.hi; })[0] || BANDS[0], h2 = Math.pow(S.set.h / 100, 2), dot = pol(115, 112, 92, ang(b)).split(' ');
    var range = function (z) { return z.lo === 0 ? 'Below ' + show(z.hi * h2) : z.hi === 99 ? show(z.lo * h2) + ' and over' : show(z.lo * h2) + ' to ' + show(z.hi * h2 - 0.1); };
    return '<div class="wt-card"><div class="wt-ch"><h2>Body mass index</h2><span>' + esc(heightTxt()) + '</span></div>' +
      '<div class="wt-bmi"><svg viewBox="0 0 230 140" aria-hidden="true">' + zones + '<circle cx="' + dot[0] + '" cy="' + dot[1] + '" r="10" style="fill:var(--surface)" stroke="' + me.c + '" stroke-width="5"/></svg><div class="mid"><b>' + b.toFixed(1) + '</b><span>' + esc(me.n) + '</span></div></div>' +
      BANDS.map(function (z) { return '<div class="wt-band' + (z === me ? ' me' : '') + '"><i style="background:' + z.c + '"></i><span>' + esc(z.n) + '</span><span>' + esc(range(z)) + '</span></div>'; }).join('') +
      '<p class="wt-note">BMI is only a rough guide: it can’t tell muscle from fat, and the NHS uses lower bands for some ethnic backgrounds.</p></div>';
  }
  function heightTxt() { var h = S.set.h; if (!h) return ''; if (S.set.hunit === 'cm') return Math.round(h) + ' cm'; var inch = h / 2.54, ft = Math.floor(inch / 12), i = Math.round(inch - ft * 12); if (i === 12) { ft++; i = 0; } return ft + ' ft ' + i + ' in'; }

  /* ---------- logging a weight: the day, one big number, nudge it up or down ---------- */
  var LG = null;
  function openLog(d) {
    var e = S.log.filter(function (x) { return x.d === d; })[0], before = series().filter(function (x) { return x.d < d; }).pop() || series().pop();
    LG = { d: d, kg: e ? e.kg : before ? before.kg : null, had: !!e, note: e ? e.note || '' : '' };
    renderLog(); UI.sheet('sh-log');
  }
  function renderLog() {
    var before = series().filter(function (x) { return x.d < LG.d; }).pop();
    var p = LG.kg != null ? parts(LG.kg) : { st: '', lb: '' };
    $('#lg-t').textContent = LG.had ? 'Edit weight' : 'Log weight';
    $('#lg-body').innerHTML = '<div class="wt-day"><button class="ui-iconbtn bare" type="button" id="lg-prev" aria-label="Day before">' + icon('back') + '</button><b>' + esc(LG.d === today() ? 'Today' : nice(LG.d, { weekday: 'long', day: 'numeric', month: 'long' })) + '</b><button class="ui-iconbtn bare" type="button" id="lg-next" aria-label="Day after"' + (LG.d >= today() ? ' disabled style="opacity:.3"' : '') + '>' + icon('forward') + '</button></div>' +
      '<div class="wt-big"><button class="wt-step" type="button" id="lg-minus" aria-label="Less">' + icon('minus') + '</button><div class="val">' +
      (U() === 'st' ? '<input class="st" id="lg-st" inputmode="numeric" placeholder="0" value="' + p.st + '" aria-label="Stones"><span>st</span><input id="lg-lb" inputmode="decimal" placeholder="0.0" value="' + (p.lb === '' ? '' : p.lb.toFixed(1)) + '" aria-label="Pounds" style="width:3.2ch"><span>lb</span>'
        : '<input id="lg-w" inputmode="decimal" placeholder="0.0" value="' + (LG.kg == null ? '' : (U() === 'kg' ? r1(LG.kg) : r1(LG.kg * LB)).toFixed(1)) + '" aria-label="Weight"><span>' + (U() === 'kg' ? 'kg' : 'lb') + '</span>') +
      '</div><button class="wt-step" type="button" id="lg-plus" aria-label="More">' + icon('add') + '</button></div>' +
      '<p class="wt-was" id="lg-was"></p>' +
      '<div class="wt-sbody"><label class="lb" for="lg-note">Note</label><textarea class="ui-input" id="lg-note" maxlength="140" placeholder="Anything that might explain it, like a big dinner">' + esc(LG.note) + '</textarea></div>' +
      (UI.on('body') || (UI.on('photos') && hasPhoto()) ? '<div class="wt-lgx">' + (UI.on('body') ? '<button type="button" class="wt-lgb" id="lg-bdrow">' + icon('scale') + '<span><b>Waist and body fat</b><small>' + esc(bodyLine(LG.d)) + '</small></span>' + icon('forward', 'ui-chev') + '</button>' : '') +
        (UI.on('photos') && hasPhoto() ? '<button type="button" class="wt-lgb" id="lg-phrow">' + icon('camera') + '<span><b>Add a progress photo</b><small>' + esc(phLine(LG.d)) + '</small></span>' + icon('forward', 'ui-chev') + '</button>' : '') + '</div>' : '') +
      '<div style="padding:16px var(--side) 4px"><button class="ui-btn block" type="button" id="lg-go" style="height:50px">' + (LG.had ? 'Save' : 'Log ' + esc(LG.d === today() ? "today's weight" : 'this weight')) + '</button>' +
      (LG.had ? '<button class="ui-btn plain block" type="button" id="lg-del" style="margin-top:6px;color:var(--bad)">Delete this weight</button>' : '') + '</div><div style="height:12px"></div>';
    var was = function () { var el = $('#lg-was'); if (!el) return; el.textContent = LG.kg == null ? 'Type what the scale says' : before ? delta(LG.kg - before.kg) + ' since ' + (daysBetween(before.d, LG.d) === 1 ? 'the day before' : nice(before.d, { weekday: 'short', day: 'numeric', month: 'short' })) : 'Your first weigh-in'; };
    var read = function () {
      if (U() === 'st') { var st = num($('#lg-st').value), lb = num($('#lg-lb').value); if (st != null && lb != null) LG.kg = (st * 14 + lb) / LB; }
      else { var v = num($('#lg-w').value); if (v != null) LG.kg = U() === 'kg' ? v : v / LB; }
      was();
    };
    var put = function () { var q = parts(LG.kg); if (U() === 'st') { $('#lg-st').value = q.st; $('#lg-lb').value = q.lb.toFixed(1); } else $('#lg-w').value = (U() === 'kg' ? r1(LG.kg) : r1(LG.kg * LB)).toFixed(1); was(); };
    $$('#lg-body input').forEach(function (i) { i.addEventListener('input', read); i.addEventListener('focus', function () { setTimeout(function () { try { i.select(); } catch (e) { /* fine */ } }, 30); }); });
    $('#lg-minus').onclick = function () { read(); if (LG.kg == null) return; LG.kg = Math.max(20, LG.kg - stepKg()); put(); };
    $('#lg-plus').onclick = function () { read(); if (LG.kg == null) return; LG.kg = Math.min(400, LG.kg + stepKg()); put(); };
    var go = function (n) { read(); LG.note = $('#lg-note').value; var d = addDays(LG.d, n); if (d > today()) return; var e = S.log.filter(function (x) { return x.d === d; })[0]; LG.d = d; LG.had = !!e; if (e) { LG.kg = e.kg; LG.note = e.note || ''; } renderLog(); };
    $('#lg-prev').onclick = function () { go(-1); }; $('#lg-next').onclick = function () { go(1); };
    $('#lg-go').onclick = saveLog;
    var lbd = $('#lg-bdrow'); if (lbd) lbd.onclick = function () { openBody(LG.d); };
    var lph = $('#lg-phrow'); if (lph) lph.onclick = function () { addPhoto(null, LG.d); };
    var del = $('#lg-del'); if (del) del.onclick = function () { var d = LG.d; UI.close('sh-log'); setTimeout(function () { delDay(d); }, 200); };
    was();
  }
  function saveLog() {
    var inputs = $$('#lg-body .val input');
    if (U() === 'st') { var st = num($('#lg-st').value), lb = num($('#lg-lb').value); if (st == null || lb == null) { UI.need(inputs[0]); return; } LG.kg = (st * 14 + lb) / LB; }
    else { var v = num($('#lg-w').value); if (v == null) { UI.need(inputs[0]); return; } LG.kg = U() === 'kg' ? v : v / LB; }
    if (!(LG.kg >= 20 && LG.kg <= 400)) { var b = $('.wt-big'); b.classList.remove('ui-shake'); void b.offsetWidth; b.classList.add('ui-shake'); UI.toast('That weight looks wrong'); return; }
    var trendWas = T.length ? T[T.length - 1].t : null;
    S.log = S.log.filter(function (x) { return x.d !== LG.d; });
    S.log.push({ d: LG.d, kg: Math.round(LG.kg * 1000) / 1000, note: ($('#lg-note').value || '').trim().slice(0, 140) });
    save(); UI.close('sh-log'); renderAll();
    var t = T[T.length - 1].t;
    UI.toast('Logged ' + show(LG.kg) + (trendWas != null ? '. Trend ' + show(t) + (Math.abs(t - trendWas) >= 0.05 ? ', ' + (t < trendWas ? 'down ' : 'up ') + delta(Math.abs(t - trendWas), { sign: false }) : '') : ''));
    checkMile();
  }
  function delDay(d) {
    var i = -1; S.log.forEach(function (x, k) { if (x.d === d) i = k; }); if (i < 0) return;
    var gone = S.log.splice(i, 1)[0]; save(); renderAll();
    UI.toast('Weight deleted', { undo: function () { S.log.push(gone); save(); renderAll(); } });
  }

  /* ---------- your goal: checked against a healthy weight for your height, at a pace the NHS would agree with ---------- */
  var GL = null;
  function openGoal() {
    var st = startOf(), last = series().pop();
    GL = { adult: S.set.adult, h: S.set.h, hunit: S.set.hunit, goal: S.set.goal, start: st ? clone(st) : last ? { d: last.d, kg: last.kg } : null, pace: S.set.pace, mile: S.set.mile, by: S.set.by && S.set.by > today() ? S.set.by : null };
    renderGoal(); UI.sheet('sh-goal');
  }
  function wInputs(id, kg) {
    if (U() === 'st') { var p = kg ? parts(kg) : null; return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px"><input class="ui-input" id="' + id + '-st" inputmode="numeric" placeholder="Stones" value="' + (p ? p.st : '') + '"><input class="ui-input" id="' + id + '-lb" inputmode="decimal" placeholder="Pounds" value="' + (p ? p.lb.toFixed(1) : '') + '"></div>'; }
    return '<input class="ui-input" id="' + id + '" inputmode="decimal" placeholder="' + (U() === 'kg' ? 'Kilos' : 'Pounds') + '" value="' + (kg ? (U() === 'kg' ? r1(kg) : r1(kg * LB)).toFixed(1) : '') + '">';
  }
  function wRead(id) {
    if (U() === 'st') { var st = num($('#' + id + '-st').value), lb = num($('#' + id + '-lb').value) || 0; return st == null ? null : (st * 14 + lb) / LB; }
    var v = num($('#' + id).value); return v == null ? null : U() === 'kg' ? v : v / LB;
  }
  function renderGoal() {
    var losing = GL.goal && GL.start && GL.goal < GL.start.kg;
    var paces = paceOpts(!(losing || !GL.goal)), near = paces.reduce(function (a, v) { return Math.abs(v - GL.pace) < Math.abs(a - GL.pace) ? v : a; }, paces[0]); GL.pace = near;
    var miles = U() === 'kg' ? [1, 2, 5] : [2 / LB, 5 / LB, 10 / LB];
    var h = GL.h, inch = h ? h / 2.54 : 0, ft = h ? Math.floor(inch / 12) : '', ins = h ? Math.round(inch - ft * 12) : '';
    $('#gl-body').innerHTML =
      '<label class="lb">Are you 18 or over?</label><div class="ui-seg" id="gl-adult" style="margin-top:6px"><button type="button" data-v="y"' + (GL.adult === true ? ' class="on"' : '') + '>18 or over</button><button type="button" data-v="n"' + (GL.adult === false ? ' class="on"' : '') + '>Under 18</button></div>' +
      (GL.adult === false ? '<div class="wt-warn">' + icon('heart') + '<span>Bodies are still growing until about 18, so weight goals and BMI bands don’t fit. You can still log your weight. For advice, talk to your GP or school nurse.</span></div>' :
        '<label class="lb">Your height</label><div style="display:flex;gap:10px;margin-top:6px">' + (GL.hunit === 'cm' ? '<input class="ui-input" id="gl-cm" inputmode="numeric" placeholder="Centimetres" value="' + (h ? Math.round(h) : '') + '" style="flex:1">' : '<input class="ui-input" id="gl-ft" inputmode="numeric" placeholder="Feet" value="' + ft + '" style="flex:1"><input class="ui-input" id="gl-in" inputmode="numeric" placeholder="Inches" value="' + ins + '" style="flex:1">') +
        '<div class="ui-seg" id="gl-hu" style="width:120px;flex:none"><button type="button" data-v="cm"' + (GL.hunit === 'cm' ? ' class="on"' : '') + '>cm</button><button type="button" data-v="ft"' + (GL.hunit === 'ft' ? ' class="on"' : '') + '>ft</button></div></div>' +
        '<label class="lb">Starting weight</label>' + wInputs('gl-s', GL.start && GL.start.kg) + '<input class="ui-input" id="gl-sd" type="date" value="' + (GL.start ? GL.start.d : today()) + '" max="' + today() + '" style="margin-top:8px" aria-label="Starting date">' +
        '<label class="lb">Goal weight</label>' + wInputs('gl-g', GL.goal) +
        '<label class="lb">Your pace</label><div class="ui-chips" id="gl-p" style="margin-top:8px">' + paces.map(function (v) { return '<button type="button" class="ui-chip' + (v === near ? ' on' : '') + '" data-v="' + v + '">' + esc(paceTxt(v)) + '</button>'; }).join('') + '</div>' +
        '<p class="wt-note">The NHS suggests losing 0.5 to 1 kg a week. Your pace is used for predictions.</p>' +
        '<label class="lb" for="gl-by">Or reach it by a date</label><input class="ui-input" id="gl-by" type="date" min="' + addDays(today(), 7) + '" value="' + (GL.by || '') + '" style="margin-top:6px">' +
        '<p class="wt-res" id="gl-res"></p>' +
        '<label class="lb">A milestone every</label><div class="ui-chips" id="gl-m" style="margin-top:8px">' + miles.map(function (v) { return '<button type="button" class="ui-chip' + (Math.abs(mileOr(GL.mile) - v) < 0.01 ? ' on' : '') + '" data-v="' + v + '">' + esc(delta(v, { sign: false })) + '</button>'; }).join('') + '</div>' +
        (S.set.goal ? '<button class="ui-btn plain block" type="button" id="gl-del" style="margin-top:18px;color:var(--bad)">Remove goal</button>' : '')) + '<div style="height:20px"></div>';
    var keep = function () {
      if (GL.adult === false) return;
      if (GL.hunit === 'cm') { var c = num($('#gl-cm').value); GL.h = c > 50 && c < 260 ? c : null; } else { var f = num($('#gl-ft').value), i = num($('#gl-in').value) || 0; GL.h = f ? (f * 12 + i) * 2.54 : null; }
      var s = wRead('gl-s'); GL.start = s ? { kg: s, d: $('#gl-sd').value || today() } : null; GL.goal = wRead('gl-g');
      var by = $('#gl-by'); GL.by = by && by.value > today() ? by.value : null;
    };
    $$('#gl-adult button').forEach(function (b) { b.onclick = function () { if (GL.adult !== false) keep(); GL.adult = b.getAttribute('data-v') === 'y'; renderGoal(); }; });
    $$('#gl-hu button').forEach(function (b) { b.onclick = function () { keep(); GL.hunit = b.getAttribute('data-v'); renderGoal(); }; });
    $$('#gl-p [data-v]').forEach(function (b) { b.onclick = function () { GL.pace = +b.getAttribute('data-v'); GL.by = null; var by = $('#gl-by'); if (by) by.value = ''; $$('#gl-p [data-v]').forEach(function (z) { z.classList.toggle('on', z === b); }); goalRes(); }; });
    var gby = $('#gl-by'); if (gby) gby.addEventListener('change', function () { GL.by = gby.value > today() ? gby.value : null; if (GL.by) $$('#gl-p [data-v]').forEach(function (z) { z.classList.remove('on'); }); goalRes(); });
    $$('#gl-body input').forEach(function (i) { if (i.id !== 'gl-by') i.addEventListener('input', goalRes); });
    goalRes();
    $$('#gl-m [data-v]').forEach(function (b) { b.onclick = function () { GL.mile = +b.getAttribute('data-v'); $$('#gl-m [data-v]').forEach(function (z) { z.classList.toggle('on', z === b); }); }; });
    var del = $('#gl-del'); if (del) del.onclick = function () { var was = S.set.goal; S.set.goal = null; save(); UI.close('sh-goal'); renderAll(); UI.toast('Goal removed', { undo: function () { S.set.goal = was; save(); renderAll(); } }); };
    GL.keep = keep;
  }
  var mileOr = function (m) { return m || (U() === 'kg' ? 2 : 5 / LB); };
  $('#gl-save').onclick = function () {
    if (GL.adult == null) { var a = $('#gl-adult'); a.classList.remove('ui-shake'); void a.offsetWidth; a.classList.add('ui-shake'); UI.toast('Tell us if you are 18 or over'); return; }
    GL.keep();
    if (GL.adult === false) { S.set.adult = false; S.set.goal = null; save(); UI.close('sh-goal'); renderAll(); return; }
    if (GL.goal != null && !(GL.goal > 25 && GL.goal < 350)) { UI.toast('That goal looks wrong'); return; }
    if (GL.goal != null && GL.start && GL.goal < GL.start.kg) {
      if (!GL.h) { UI.toast('Add your height, so we can check the goal is a healthy weight'); return; }
      var floor = 18.5 * Math.pow(GL.h / 100, 2);
      if (GL.goal < floor - 0.05) { UI.toast('That is below a healthy weight for your height. The lowest healthy weight is ' + show(floor)); return; }
    }
    var losing = GL.goal != null && GL.start && GL.goal < GL.start.kg;
    S.set.adult = true; S.set.h = GL.h; S.set.hunit = GL.hunit; S.set.goal = GL.goal != null ? Math.round(GL.goal * 1000) / 1000 : null;
    S.set.start = GL.start; S.set.pace = losing ? Math.min(1, GL.pace) : Math.min(0.5, GL.pace); S.set.mile = GL.mile || null; S.set.by = GL.by || null;
    refresh(); var oo = now(); S.seenMile = oo.goal ? (oo.done ? oo.miles : oo.mdone) : 0;
    if (S.set.goal && S.set.rate !== 'recent' && S.set.rate !== 'overall') S.set.rate = 'pace';
    save(); UI.close('sh-goal'); renderAll(); UI.toast(S.set.goal ? 'Goal saved: ' + show(S.set.goal) : 'Saved');
  };

  /* ---------- events: a date that matters, and what you are likely to weigh by then ---------- */
  var EV = null;
  function openEvent(e) {
    EV = e || null;
    $('#ev-t').textContent = e ? 'Edit event' : 'New event';
    $('#ev-body').innerHTML = '<input class="ui-input" id="ev-n" maxlength="32" placeholder="Like Holiday, or Sam’s wedding" value="' + esc(e ? e.name : '') + '" style="height:50px;font:600 18px/24px var(--ui-font)" aria-label="Event name">' +
      '<input class="ui-input" id="ev-d" type="date" min="' + addDays(today(), 1) + '" value="' + (e ? e.d : addDays(today(), 42)) + '" style="margin-top:10px" aria-label="Date">' +
      (e ? '<button class="ui-btn plain block" type="button" id="ev-del" style="margin-top:14px;color:var(--bad)">Delete event</button>' : '') + '<div style="height:16px"></div>';
    var del = $('#ev-del'); if (del) del.onclick = function () { var i = S.events.indexOf(EV); if (i < 0) return; var gone = S.events.splice(i, 1)[0]; save(); UI.close('sh-event'); renderAll(); UI.toast(gone.name + ' deleted', { undo: function () { S.events.splice(i, 0, gone); save(); renderAll(); } }); };
    UI.sheet('sh-event');
    if (!e) setTimeout(function () { $('#ev-n').focus(); }, 380);
  }
  $('#ev-save').onclick = function () {
    var n = ($('#ev-n').value || '').trim().slice(0, 32), d = $('#ev-d').value;
    if (!n) { UI.need('#ev-n'); return; }
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(d) || d <= today()) { $('#ev-d').focus(); UI.toast('Pick a day after today'); return; }
    if (EV) { EV.name = n; EV.d = d; } else S.events.push({ id: uid(), name: n, d: d });
    save(); UI.close('sh-event'); renderAll(); UI.toast(n + ' saved');
  };

  /* ---------- Logbook: every weigh-in by month, with the change since the one before ---------- */
  var LV = { n: 120 };
  function renderBook() {
    refresh();
    if (!T.length) { $('#lb-body').innerHTML = '<div class="wt-empty">' + ART + '<h3>No weigh-ins yet</h3><p>Each one shows here, with the change since the last.</p><button class="ui-btn" type="button" data-log2>Log your weight</button>' + (canImport() ? '<div><button class="ui-btn plain" type="button" data-import style="margin-top:2px;height:44px">Bring in your weights</button></div>' : '') + '</div>'; wireCommon('#lb-body'); return; }
    var o = now(), want = o.goal ? o.dir : -1, rows = T.map(function (p, i) { return { d: p.d, kg: p.kg, t: p.t, note: p.note, ch: i ? p.kg - T[i - 1].kg : null }; }).reverse();
    var shown = rows.slice(0, LV.n), html = '', month = null, chunk = [], mds = mileDays(o);
    var flush = function () {
      if (!chunk.length) return;
      var all = rows.filter(function (r) { return r.d.slice(0, 7) === month; }), avg = all.reduce(function (s, r) { return s + r.kg; }, 0) / all.length;
      html += '<div class="wt-mh"><h3>' + esc(parse(month + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })) + '</h3><span>Average ' + esc(show(avg)) + '</span></div><div class="wt-list">' + chunk.map(function (r) {
        var good = r.ch != null && Math.abs(r.ch) >= 0.05 && Math.sign(r.ch) === want;
        return (mds[r.d] ? '<div class="wt-mrow">' + icon('medal') + '<span>' + (mds[r.d] >= o.miles ? 'Goal reached' : 'Milestone ' + mds[r.d] + ' reached') + '</span></div>' : '') + '<div class="ui-swipe wt-sw" data-day="' + r.d + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row wt-row" role="button" tabindex="0">' +
          '<span class="dt"><b>' + parse(r.d).getDate() + '</b><small>' + esc(parse(r.d).toLocaleDateString('en-GB', { weekday: 'short' })) + '</small></span>' +
          '<span class="w" style="min-width:0"><b>' + esc(show(r.kg)) + '</b><small>' + esc(r.note || 'Trend ' + show(r.t) + bodyBit(r.d)) + '</small></span>' +
          '<span class="d' + (good ? ' good' : '') + '">' + (r.ch == null ? 'First' : esc(delta(r.ch))) + '</span></div></div>';
      }).join('') + '</div>';
      chunk = [];
    };
    shown.forEach(function (r) { if (r.d.slice(0, 7) !== month) { flush(); month = r.d.slice(0, 7); } chunk.push(r); });
    flush();
    if (rows.length > shown.length) html += '<div style="padding:16px var(--side) 0"><button class="ui-btn gray block" type="button" id="lb-more">Show more</button></div>';
    $('#lb-body').innerHTML = html;
    $$('#lb-body [data-day]').forEach(function (w) {
      var d = w.getAttribute('data-day');
      UI.swipeRow(w, function () { delDay(d); });
      var row = w.querySelector('.wt-row'); row.onclick = function () { openLog(d); }; row.onkeydown = function (e) { if (e.key === 'Enter') row.click(); };
    });
    var more = $('#lb-more'); if (more) more.onclick = function () { LV.n += 120; renderBook(); };
  }

  /* ---------- Reports: the trend over a month, three, six, a year or everything ---------- */
  var RV = { days: 30 };
  function renderReports() {
    refresh();
    if (!T.length) { $('#rp-body').innerHTML = '<div class="wt-empty">' + ART + '<h3>Nothing to chart yet</h3><p>Log a few weigh-ins and your trend appears here.</p><button class="ui-btn" type="button" data-log2>Log your weight</button></div>'; wireCommon('#rp-body'); return; }
    var o = now(), end = T[T.length - 1].d, from = RV.days ? addDays(end, -RV.days) : T[0].d, pts = T.filter(function (p) { return p.d >= from; });
    if (!pts.length) pts = T.slice(-1);
    var html = '<div class="wt-card wt-chart"><div id="rp-chart"></div><div class="wt-key"><span><i></i>Trend</span><span><i class="dot"></i>Weigh-ins</span>' + (o.goal ? '<span><i class="dash"></i>Goal</span>' : '') + '</div></div>';
    var t0 = trendAt(from) != null ? trendAt(from) : pts[0].t, t1 = o.t, weeks = Math.max(1, daysBetween(pts[0].d, end) / 7);
    var minP = pts.reduce(function (a, p) { return !a || p.kg < a.kg ? p : a; }, null), maxP = pts.reduce(function (a, p) { return !a || p.kg > a.kg ? p : a; }, null);
    html += '<div class="wt-card"><div class="wt-figs"><div><small>Trend at the start</small><b>' + esc(short(t0)) + '<em>' + (U() === 'kg' ? 'kg' : U() === 'lb' ? 'lb' : '') + '</em></b></div><div><small>Trend now</small><b>' + esc(short(t1)) + '<em>' + (U() === 'kg' ? 'kg' : U() === 'lb' ? 'lb' : '') + '</em></b></div>' +
      '<div><small>Change</small><b>' + esc(delta(t1 - t0)) + '</b></div><div><small>Each week, on average</small><b>' + esc(delta((t1 - t0) / weeks)) + '</b></div>' +
      '<div><small>Lowest, ' + esc(nice(minP.d)) + '</small><b>' + esc(show(minP.kg)) + '</b></div><div><small>Highest, ' + esc(nice(maxP.d)) + '</small><b>' + esc(show(maxP.kg)) + '</b></div></div></div>';
    // averages by week (short ranges) or by month (long ones)
    var byMonth = !RV.days || RV.days > 91, groups = {}, order = [];
    pts.forEach(function (p) { var k = byMonth ? p.d.slice(0, 7) : weekOf(p.d); if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(p.kg); });
    var avgs = order.map(function (k) { var a = groups[k]; return { k: k, v: a.reduce(function (s, x) { return s + x; }, 0) / a.length, n: a.length }; });
    html += '<div class="wt-card"><div class="wt-ch"><h2>' + (byMonth ? 'Each month' : 'Each week') + '</h2><span>Average</span></div>' + avgs.slice().reverse().slice(0, 12).map(function (a, i, arr) {
      var prev = arr[i + 1], ch = prev ? a.v - prev.v : null, good = ch != null && Math.abs(ch) >= 0.05 && Math.sign(ch) === (o.goal ? o.dir : -1);
      var label = byMonth ? parse(a.k + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : 'Week of ' + nice(a.k);
      return '<div class="wt-fc"><b>' + esc(show(a.v)) + '</b><span class="r" style="color:' + (good ? 'var(--accent)' : 'var(--ink2)') + '">' + (ch == null ? '' : esc(delta(ch))) + '</span><small>' + esc(label) + '</small><small class="r">' + plural(a.n, 'weigh-in') + '</small></div>';
    }).join('') + '</div>';
    html += allTimeHtml(o);
    if (UI.on('body')) html += '<div id="rp-bd">' + bodyRep(from) + '</div>';
    $('#rp-body').innerHTML = html;
    chart($('#rp-chart'), pts, o);
    if (UI.on('body')) drawBodyRep(from);
  }
  function weekOf(d) { var x = parse(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return ymd(x); }
  function chart(el, pts, o) {
    var W = Math.max(240, Math.round(el.clientWidth || 320)), H = 230, pl = 38, pr = 8, pt = 10, pb = 22;
    var vals = []; pts.forEach(function (p) { vals.push(p.kg, p.t); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), showGoal = o.goal && Math.abs(o.goal - (o.goal < lo ? lo : hi)) <= Math.max(3, (hi - lo) * 0.8);
    if (showGoal) { lo = Math.min(lo, o.goal); hi = Math.max(hi, o.goal); }
    if (hi - lo < 1) { var m = (hi + lo) / 2; lo = m - 0.5; hi = m + 0.5; }
    var padv = (hi - lo) * 0.08; lo -= padv; hi += padv;
    var d0 = pts[0].d, span = Math.max(1, daysBetween(d0, pts[pts.length - 1].d));
    var x = function (d) { return pl + (W - pl - pr) * (daysBetween(d0, d) / span); }, y = function (v) { return pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)); };
    var conv = function (v) { return U() === 'kg' ? v : v * LB; }, step = niceStep((conv(hi) - conv(lo)) / 4), first = Math.ceil(conv(lo) / step) * step, grid = '';
    for (var g = first; g <= conv(hi) + 1e-9; g += step) { var yy = y(U() === 'kg' ? g : g / LB).toFixed(1); grid += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" style="stroke:var(--line)" stroke-width="1"/><text class="wt-ax" x="' + (pl - 6) + '" y="' + (+yy + 3) + '" text-anchor="end">' + (Math.round(g * 10) / 10) + '</text>'; }
    var labs = '', n = 4; for (var i = 0; i <= n; i++) { var dd = addDays(d0, Math.round(span * i / n)); labs += '<text class="wt-ax" x="' + x(dd).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="' + (i === 0 ? 'start' : i === n ? 'end' : 'middle') + '">' + esc(nice(dd, span > 200 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' })) + '</text>'; }
    var tr = pts.map(function (p, k) { return (k ? 'L' : 'M') + x(p.d).toFixed(1) + ' ' + y(p.t).toFixed(1); }).join(' ');
    var dots = pts.map(function (p) { return '<circle cx="' + x(p.d).toFixed(1) + '" cy="' + y(p.kg).toFixed(1) + '" r="' + (pts.length > 120 ? 1.6 : 2.4) + '" style="fill:var(--raw)"/>'; }).join('');
    var goal = showGoal ? '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(o.goal).toFixed(1) + '" y2="' + y(o.goal).toFixed(1) + '" style="stroke:var(--mid)" stroke-width="2" stroke-dasharray="5 4"/>' : '';
    el.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" aria-label="Your weight over time">' + grid + goal + dots + '<path d="' + tr + '" fill="none" style="stroke:var(--accent)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' + labs + '</svg>';
  }
  function niceStep(raw) { var p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-6)))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
  $$('#rng button').forEach(function (b) { b.onclick = function () { RV.days = +b.getAttribute('data-v'); $$('#rng button').forEach(function (z) { z.classList.toggle('on', z === b); }); renderReports(); }; });

  /* ---------- Settings ---------- */
  function renderSet() {
    var g = S.set.goal, html = '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Goal</h3></div><div class="ui-list">' +
      rowB('target', 'Goal weight', 's-goal', { value: S.set.adult === false ? 'Off' : g ? show(g) : 'Not set' }) +
      (S.set.adult === false ? '' : rowB('person', 'Height', 's-h', { value: S.set.h ? heightTxt() : 'Not set' })) +
      rowB('calendar', 'Events', 's-ev', { value: S.events.length ? String(S.events.length) : 'None' }) +
      rowB('clock', 'Weigh in', 's-wd', { value: S.set.wday == null ? 'Every day' : DAYS[S.set.wday] + 's' }) + '</div></div>' +
      '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Units</h3></div><div class="ui-list"><div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('scale') + '</span><span class="ui-row-main"><span class="ui-row-title">Weight in</span></span><span class="ui-seg" id="s-u" style="width:176px">' +
      [['kg', 'kg'], ['st', 'st & lb'], ['lb', 'lb']].map(function (u) { return '<button type="button" data-v="' + u[0] + '"' + (U() === u[0] ? ' class="on"' : '') + '>' + u[1] + '</button>'; }).join('') + '</span></div>' +
      '<div class="ui-row" style="cursor:default"><span class="ui-row-icon">' + icon('person') + '</span><span class="ui-row-main"><span class="ui-row-title">Height and waist</span></span><span class="ui-seg" id="s-hu" style="width:140px">' +
      [['cm', 'cm'], ['ft', 'ft & in']].map(function (u) { return '<button type="button" data-v="' + u[0] + '"' + (S.set.hunit === u[0] ? ' class="on"' : '') + '>' + u[1] + '</button>'; }).join('') + '</span></div></div></div>' +
      '<div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your weights</h3></div><div class="ui-list">' +
      (canImport() ? rowB('import', 'Bring in your weights', 's-imp', { sub: 'From another app or a spreadsheet' }) : '') + rowB('copy', 'Copy your log', 's-copy', { sub: 'As a spreadsheet, to paste anywhere' }) + rowB('delete', 'Delete everything', 's-wipe', { danger: true }) +
      '</div><p class="ui-section-foot ui-footnote">Everything stays on this phone.</p></div>';
    $('#set-body').innerHTML = html;
    $('#s-goal').onclick = openGoal; var sh = $('#s-h'); if (sh) sh.onclick = openGoal;
    $('#s-ev').onclick = function () { menu('Events', S.events.slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }).map(function (e) { return { i: 'calendar', t: e.name, sub: nice(e.d, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }), on: function () { openEvent(e); } }; }).concat([{ i: 'add', t: 'Add an event', on: function () { openEvent(null); } }])); };
    $$('#s-u button').forEach(function (b) { b.onclick = function () { S.set.unit = b.getAttribute('data-v'); S.set.mile = null; save(); renderSet(); }; });
    $$('#s-hu button').forEach(function (b) { b.onclick = function () { S.set.hunit = b.getAttribute('data-v'); save(); renderSet(); }; });
    $('#s-wd').onclick = function () { menu('When you weigh in', [{ i: 'repeat', t: 'Every day', sub: 'The smoothest trend' }].concat(DAYS.map(function (n, k) { return { i: 'calendar', t: 'Once a week, on ' + n, on: function () { S.set.wday = k; save(); renderSet(); renderSummary(); } }; })).map(function (it, k) { if (!k) it.on = function () { S.set.wday = null; save(); renderSet(); renderSummary(); }; return it; })); };
    var imp = $('#s-imp'); if (imp) imp.onclick = importWeights;
    $('#s-copy').onclick = function () {
      var lines = ['Date,Weight (kg),Trend (kg),Waist (cm),Body fat (%),Note'].concat(T.slice().reverse().map(function (p) { var n = p.note || '', b = bodyOn(p.d) || {}; return p.d + ',' + r1(p.kg).toFixed(1) + ',' + r1(p.t).toFixed(1) + ',' + (b.waist ? r1(b.waist) : '') + ',' + (b.fat ? r1(b.fat) : '') + ',' + (/[",\\n]/.test(n) ? '"' + n.replace(/"/g, '""') + '"' : n); }));
      $('#tx-text').value = lines.join('\\n'); UI.sheet('sh-text');
    };
    $('#s-wipe').onclick = function () {
      ask({ t: 'Delete everything?', p: 'Every weigh-in, measurement and photo, your goal and your events. You can undo it straight after.', ok: 'Delete everything', danger: true, onOk: function () {
        var keep = clone(S); S.log = []; S.events = []; S.body = []; S.photos = []; S.set.goal = null; S.set.start = null; S.set.by = null; save(); renderAll();
        UI.toast('Deleted', { undo: function () { S = keep; save(); renderAll(); }, ms: 6000 });
      } });
    };
  }
  $('#tx-copy').onclick = function () { var ta = $('#tx-text'); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(function () { UI.toast('Copied'); }, function () { if (!ok) UI.toast('Select it and copy'); }); else UI.toast(ok ? 'Copied' : 'Select it and copy'); };

  /* ---------- bringing weights in from another app or a spreadsheet ---------- */
  var canImport = function () { return !!(host && typeof host.importRows === 'function'); };
  var FIELDS = [
    { id: 'date', label: 'Date', type: 'date', need: true, hints: ['date', 'day', 'time', 'date time', 'timestamp', 'start date', '#date'] },
    { id: 'weight', label: 'Weight', type: 'number', need: true, hints: ['weight', 'weight (kg)', 'weight (lb)', 'weight (lbs)', 'body weight', 'kg', 'lbs', 'lb', 'mass'] },
    { id: 'note', label: 'Note', type: 'text', need: false, hints: ['note', 'notes', 'comment', 'comments', 'memo'] }
  ];
  function dayOf(v) {
    if (v == null || v === '') return null; var s = String(v).trim(), m;
    if ((m = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(s))) return m[1] + '-' + m[2] + '-' + m[3];
    if ((m = /^(\\d{1,2})[\\/.\\-](\\d{1,2})[\\/.\\-](\\d{2,4})/.exec(s))) { var y = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return ymd(new Date(y, +m[2] - 1, +m[1])); }
    var t = Date.parse(s); return isFinite(t) ? ymd(new Date(t)) : null;
  }
  function addRows(rows) {
    var have = {}, got = {}, n = 0; S.log.forEach(function (e) { have[e.d] = 1; });
    (rows || []).slice(0, 20000).forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var keys = Object.keys(r), find = function (re, not) { return keys.filter(function (k) { return re.test(k) && !(not && not.test(k)); })[0]; };
      var d = dayOf(r[find(/date|day|time|when/i)]); if (!d || d > today()) return;
      var wk = find(/weight|kg|lb|mass|body/i, /trend|fat|bmi|goal|note|water|muscle|bone/i), w = wk == null ? null : num(r[wk]); if (w == null) return;
      var lb = /lb|pound/i.test(wk) || (!/kg|kilo/i.test(wk) && U() !== 'kg' && w > 90), kg = lb ? w / LB : w;
      if (!(kg >= 20 && kg <= 400) || have[d]) return;
      var nk = find(/note|comment|memo/i);
      got[d] = { d: d, kg: Math.round(kg * 1000) / 1000, note: nk ? String(r[nk] || '').slice(0, 140) : '' };
    });
    Object.keys(got).forEach(function (d) { S.log.push(got[d]); n++; });
    return n;
  }
  async function importWeights() {
    if (!canImport()) return;
    var r = null;
    try { r = await host.importRows({ what: 'your weights', from: 'Export your weights from your scale app or a spreadsheet as a CSV, or copy the rows, with the date and the weight. Choose the file here, or paste them.', fields: FIELDS }); } catch (e) { r = null; }
    if (!r || !Array.isArray(r.rows)) return;
    var n = addRows(r.rows); save(); renderAll();
    UI.toast(n ? plural(n, 'weigh-in') + ' brought in' : 'Nothing new to bring in');
  }
  // weights brought in while the app was being made
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0;
    lists.forEach(function (l) { n += addRows(l && l.rows); });
    if (n) setTimeout(function () { UI.toast(plural(n, 'weigh-in') + ' brought in'); }, 600);
  }

  /* ---------- four months of example weigh-ins, only for a preview ---------- */
  function demo() {
    var seed = 5, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var start = addDays(today(), -118), kg = 86.4, notes = { 9: 'Big dinner out', 23: 'Started running', 47: 'Weekend away', 71: 'Ate late', 96: 'New personal best on my run' };
    for (var i = 0; i <= 118; i++) {
      var d = addDays(start, i), plateau = i > 52 && i < 66 ? 0.2 : 1, dow = parse(d).getDay();
      kg -= 0.062 * plateau;
      if (i > 0 && i < 118 && rnd() < 0.17) continue;
      var w = kg + (rnd() - 0.5) * 1.0 + (dow === 1 ? 0.35 : 0) + (notes[i] === 'Big dinner out' || notes[i] === 'Ate late' ? 0.6 : 0);
      S.log.push({ d: d, kg: Math.round(w * 10) / 10, note: notes[i] || '' });
    }
    S.set = Object.assign(S.set, { adult: true, h: 178, hunit: 'cm', goal: 75, start: { d: start, kg: 86.4 }, pace: 0.5, rate: 'recent' });
    S.events = [{ id: uid(), name: 'Sam’s wedding', d: addDays(today(), 40) }, { id: uid(), name: 'Holiday', d: addDays(today(), 75) }];
    S.body = []; for (var j = 0; j <= 118; j += 14) S.body.push({ d: addDays(start, j), waist: Math.round((97 - j * 0.052 + (rnd() - 0.5) * 0.8) * 10) / 10, fat: Math.round((27.4 - j * 0.024 + (rnd() - 0.5) * 0.5) * 10) / 10 });
  }


  /* ---------- the next weigh-in: every day, or once a week on a day (the NHS plan's way) ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function nextHtml(o) {
    var wd = S.set.wday, t = today(), logged = o.last && o.last.d === t;
    var card = function (title, sub, btn) { return '<div class="wt-next" id="nx-card"><span class="ic">' + icon('scale') + '</span><span style="min-width:0"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + (btn ? '<button class="ui-btn" type="button" id="nx-go">Weigh in</button>' : '') + '</div>'; };
    if (wd == null) {
      if (logged) return '';
      var n = o.last ? daysBetween(o.last.d, t) : 0;
      return card('Time to weigh in', n === 1 ? 'Last time was yesterday' : 'Last time was ' + n + ' days ago', true);
    }
    var until = (wd - parse(t).getDay() + 7) % 7;
    if (until === 0 && !logged) return card('It’s weigh-in day', 'Before breakfast is best', true);
    var next = until === 0 ? 7 : until;
    return card('Next weigh-in: ' + DAYS[wd], next === 1 ? 'Tomorrow' : 'In ' + next + ' days', false);
  }
  // how fast the trend is moving lately, and what that is in a day's food (about 7,700 kcal to a kilo)
  function rateHtml() {
    var r = rateOver(28); if (r == null) return '';
    if (Math.abs(r) < 0.05) return '<p class="wt-rate">Your trend has held steady over the last four weeks.</p>';
    var k = Math.round(Math.abs(r) * 1100 / 10) * 10;
    return '<p class="wt-rate">Over the last four weeks your trend has gone ' + (r < 0 ? 'down' : 'up') + ' about <b>' + esc(paceTxt(Math.abs(r))) + '</b>' + (S.set.adult === true ? ', roughly ' + k + ' kcal a day ' + (r < 0 ? 'less' : 'more') + ' than you use.' : '.') + '</p>';
  }
  // the goal sheet, in plain words: when, how fast, and what that is in a day
  function goalRes() {
    var el = $('#gl-res'); if (!el) return;
    var g = wRead('gl-g'), s = wRead('gl-s'), cur = T.length ? T[T.length - 1].t : s;
    if (g == null || cur == null || !(g > 25 && g < 350)) { el.innerHTML = ''; return; }
    var dir = g < cur ? -1 : 1, left = Math.abs(g - cur), maxP = dir < 0 ? 1 : 0.5, by = $('#gl-by') ? $('#gl-by').value : '', pace, txt;
    if (left < 0.05) { el.innerHTML = 'Your trend is at this weight now.'; return; }
    var when = function (d) { return nice(d, d.slice(0, 4) === today().slice(0, 4) ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' }); };
    if (by && by > today()) {
      var need = left / (daysBetween(today(), by) / 7);
      if (need > maxP + 1e-9) { pace = maxP; txt = 'By ' + when(by) + ' you would need to ' + (dir < 0 ? 'lose ' : 'gain ') + paceTxt(need) + ', faster than is safe. At ' + paceTxt(maxP) + ' the earliest date is ' + when(addDays(today(), Math.ceil(left / maxP * 7))) + '.'; }
      else { pace = Math.max(0.05, need); txt = 'To get there by ' + when(by) + ' you would ' + (dir < 0 ? 'lose ' : 'gain ') + paceTxt(pace) + '.'; }
      GL.pace = pace;
    } else {
      pace = GL.pace; var wk = left / pace;
      txt = 'At ' + paceTxt(pace) + ' your trend would reach ' + show(g) + ' around ' + when(addDays(today(), Math.round(wk * 7))) + ', in about ' + plural(Math.max(1, Math.round(wk)), 'week') + '.';
    }
    var kc = Math.round(pace * 1100 / 10) * 10;
    el.innerHTML = esc(txt) + ' <b>That’s roughly ' + kc + ' kcal a day ' + (dir < 0 ? 'less' : 'more') + ' than you use.</b>';
  }

  /* ---------- milestones: when each was passed, and a moment to mark it ---------- */
  function mileDays(o) {
    var out = {}; if (!o.goal || !o.start) return out;
    var m = mileKg(), k = 1;
    T.forEach(function (p) { while (k <= o.miles && (p.t - o.start.kg) * o.dir >= Math.min(k * m, o.total) - 0.0001) { out[p.d] = k; k++; } });
    return out;
  }
  function checkMile() {
    var o = now(); if (!o.goal || !o.last) return;
    var m = o.done ? o.miles : o.mdone;
    if (m > (S.seenMile || 0)) { S.seenMile = m; save(); setTimeout(function () { celebrate(o, m); }, 560); }
  }
  var MEDAL = '<svg class="art" viewBox="0 0 120 120" aria-hidden="true"><path d="M40 8h18l11 38H51z" style="fill:var(--accent)"/><path d="M80 8H62L51 46h18z" style="fill:var(--accent)" opacity=".7"/><circle cx="60" cy="76" r="33" style="fill:var(--mid)"/><circle cx="60" cy="76" r="25" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><path d="M60 61l4.6 9.3 10.3 1.5-7.4 7.2 1.7 10.2-9.2-4.8-9.2 4.8 1.7-10.2-7.4-7.2 10.3-1.5z" fill="#fff"/></svg>';
  function celebrate(o, m) {
    var left = o.miles - m, head = o.done ? 'You reached your goal' : 'Milestone ' + m + ' reached';
    var p = o.done ? 'Your trend is at ' + show(o.t) + '. Keep weighing in now and then to stay there.' : 'Your trend is ' + delta(Math.abs(o.t - o.start.kg), { sign: false }) + (o.dir < 0 ? ' down' : ' up') + ' from where you started. ' + (left === 1 ? 'One more to your goal.' : left + ' more to your goal.');
    $('#cel-body').innerHTML = '<div class="wt-cel">' + MEDAL + '<h3 id="cel-t">' + esc(head) + '</h3><p>' + esc(p) + '</p><button class="ui-btn" type="button" id="cel-ok">Keep going</button></div><div style="height:12px"></div>';
    $('#cel-ok').onclick = function () { UI.close('sh-cel'); };
    UI.sheet('sh-cel');
  }

  /* ---------- waist and body fat: measured now and then, against your height as the NHS does ---------- */
  var byD = function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; };
  var bodyOn = function (d) { return S.body.filter(function (e) { return e.d === d; })[0] || null; };
  var inch = function () { return S.set.hunit !== 'cm'; };
  var waistTxt = function (cm) { return inch() ? (cm / 2.54).toFixed(1) + ' in' : (Math.round(cm * 10) / 10) + ' cm'; };
  var pctTxt = function (v) { return (Math.round(v * 10) / 10) + '%'; };
  function bodyLine(d) { var e = bodyOn(d); if (!e) return 'Optional, every couple of weeks'; return [e.waist ? 'Waist ' + waistTxt(e.waist) : '', e.fat ? 'body fat ' + pctTxt(e.fat) : ''].filter(Boolean).join(', ').replace(/^b/, 'B'); }
  function bodyBit(d) { if (!UI.on('body')) return ''; var e = bodyOn(d); return e && e.waist ? ', waist ' + waistTxt(e.waist) : ''; }
  var TAPE = '<svg class="art" viewBox="0 0 170 104" aria-hidden="true"><path d="M58 44h100v24H58z" style="fill:var(--mid)"/><path d="M70 44v9M80 44v6M90 44v9M100 44v6M110 44v9M120 44v6M130 44v9M140 44v6M150 44v9" style="stroke:var(--ink)" stroke-width="2" stroke-linecap="round" opacity=".55"/><circle cx="52" cy="56" r="36" style="fill:var(--accent)"/><circle cx="52" cy="56" r="15" style="fill:var(--surface)"/><circle cx="52" cy="56" r="25" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></svg>';
  function bodyHtml() {
    var L = S.body.slice().sort(byD), w = L.filter(function (e) { return e.waist > 0; }), f = L.filter(function (e) { return e.fat > 0; });
    var h = '<div class="wt-card" id="bd-card"><div class="wt-ch"><h2>Waist and body fat</h2>' + (L.length ? '<button type="button" id="bd-add">Add</button>' : '') + '</div>';
    if (!L.length) return h + '<div class="wt-bde">' + TAPE + '<p>Your waist can shrink even when the scale stalls. Measure it every couple of weeks.</p><button class="ui-btn gray" type="button" id="bd-add2">Add a measurement</button></div></div>';
    var fig = function (title, list, key, fmt) {
      if (!list.length) return '<div><small>' + title + '</small><b>–</b><em>Not measured yet</em></div>';
      var a = list[0], b = list[list.length - 1], ch = b[key] - a[key], down = ch < -0.05;
      return '<div><small>' + title + '</small><b>' + esc(fmt(b[key])) + '</b><em' + (down ? ' class="good"' : '') + '>' + (list.length > 1 ? esc(Math.abs(ch) < 0.05 ? 'No change' : (ch > 0 ? '+' : '−') + fmt(Math.abs(ch))) + ' since ' + esc(nice(a.d)) : esc(nice(b.d))) + '</em></div>';
    };
    h += '<div class="wt-bd">' + fig('Waist', w, 'waist', waistTxt) + fig('Body fat', f, 'fat', pctTxt) + '</div>';
    if (w.length && canBmi()) h += whrHtml(w[w.length - 1].waist);
    else if (w.length && S.set.adult !== false) h += '<button type="button" class="wt-hnote" id="bd-h">Add your height to see what your waist means for your health. <b>Add height</b></button>';
    return h + '</div>';
  }
  // waist-to-height: under 0.5 is healthy, 0.5 to 0.59 a higher risk, 0.6 or more a high risk
  function whrHtml(cm) {
    var r = cm / S.set.h, lo = 0.35, hi = 0.7, x = function (v) { return (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * 100; };
    var bands = [[0.35, 0.4, 'var(--fill2)'], [0.4, 0.5, 'var(--lo)'], [0.5, 0.6, 'var(--mid)'], [0.6, 0.7, 'var(--hi)']];
    var bar = bands.map(function (z) { return '<i style="flex:' + Math.round((z[1] - z[0]) * 100) + ' 1 0;background:' + z[2] + '"></i>'; }).join('');
    var say = r < 0.4 ? 'Your waist is <b>' + r.toFixed(2) + '</b> of your height, below the usual healthy range. If you are losing weight without trying, talk to your GP.' :
      r < 0.5 ? 'Your waist is <b>' + r.toFixed(2) + '</b> of your height: in the healthy range, under half your height.' :
      'Your waist is <b>' + r.toFixed(2) + '</b> of your height. A ratio of 0.5 or more can mean a higher risk of heart disease, stroke and type 2 diabetes, so the NHS suggests keeping your waist to less than half your height' + (r >= 0.6 ? '. Your GP can help.' : '.');
    return '<div class="wt-whr"><div class="bar">' + bar + '<span class="pin" style="left:' + x(r).toFixed(1) + '%"></span></div><div class="lbls">' + [0.4, 0.5, 0.6].map(function (v) { return '<span style="left:' + x(v).toFixed(1) + '%">' + v.toFixed(1) + '</span>'; }).join('') + '</div><p>' + say + '</p></div>';
  }
  var BD = null;
  function openBody(d) { var e = bodyOn(d); BD = { d: d, waist: e ? e.waist : null, fat: e ? e.fat : null, had: !!e }; renderBody(); UI.sheet('sh-body'); }
  function renderBody() {
    var wv = BD.waist ? (inch() ? (BD.waist / 2.54).toFixed(1) : String(Math.round(BD.waist * 10) / 10)) : '';
    $('#bd-t').textContent = BD.had ? 'Edit measurements' : 'Waist and body fat';
    $('#bd-body').innerHTML = '<div class="wt-day"><button class="ui-iconbtn bare" type="button" id="bd-prev" aria-label="Day before">' + icon('back') + '</button><b>' + esc(BD.d === today() ? 'Today' : nice(BD.d, { weekday: 'long', day: 'numeric', month: 'long' })) + '</b><button class="ui-iconbtn bare" type="button" id="bd-next" aria-label="Day after"' + (BD.d >= today() ? ' disabled style="opacity:.3"' : '') + '>' + icon('forward') + '</button></div>' +
      '<div class="wt-sbody"><label class="lb" for="bd-w">Waist, in ' + (inch() ? 'inches' : 'cm') + '</label><input class="ui-input" id="bd-w" inputmode="decimal" autocomplete="off" placeholder="' + (inch() ? 'Like 34.5' : 'Like 88') + '" value="' + esc(wv) + '">' +
      '<p class="wt-note">Find the bottom of your ribs and the top of your hips. Measure around your middle halfway between them, after breathing out.</p>' +
      '<label class="lb" for="bd-f">Body fat, as a percentage</label><input class="ui-input" id="bd-f" inputmode="decimal" autocomplete="off" placeholder="Optional" value="' + (BD.fat ? esc(String(BD.fat)) : '') + '">' +
      '<p class="wt-note">From a body fat scale, if you have one. Use the same scale, at the same time of day.</p></div>' +
      '<div style="padding:16px var(--side) 4px"><button class="ui-btn block" type="button" id="bd-go" style="height:50px">Save</button>' + (BD.had ? '<button class="ui-btn plain block" type="button" id="bd-del" style="margin-top:6px;color:var(--bad)">Delete these measurements</button>' : '') + '</div><div style="height:12px"></div>';
    var keep = function () { var w = num($('#bd-w').value), f = num($('#bd-f').value); BD.waist = w ? (inch() ? w * 2.54 : w) : null; BD.fat = f || null; };
    var go = function (n) { keep(); var d = addDays(BD.d, n); if (d > today()) return; var e = bodyOn(d); BD = { d: d, waist: e ? e.waist : null, fat: e ? e.fat : null, had: !!e }; renderBody(); };
    $('#bd-prev').onclick = function () { go(-1); }; $('#bd-next').onclick = function () { go(1); };
    $('#bd-go').onclick = saveBody;
    var del = $('#bd-del'); if (del) del.onclick = function () { var d = BD.d, i = -1; S.body.forEach(function (e, k) { if (e.d === d) i = k; }); if (i < 0) return; var gone = S.body.splice(i, 1)[0]; save(); UI.close('sh-body'); afterBody(); UI.toast('Measurements deleted', { undo: function () { S.body.push(gone); save(); afterBody(); } }); };
  }
  function saveBody() {
    var w = num($('#bd-w').value), f = num($('#bd-f').value), cm = w ? (inch() ? w * 2.54 : w) : null;
    if (!cm && !f) { UI.need('#bd-w', 'Put in your waist, your body fat, or both.'); return; }
    if (cm && !(cm >= 40 && cm <= 200)) { UI.need('#bd-w', 'That waist looks wrong. Check it is in ' + (inch() ? 'inches.' : 'centimetres.')); return; }
    if (f && !(f >= 2 && f <= 75)) { UI.need('#bd-f', 'Body fat is a percentage, usually between 5 and 50.'); return; }
    S.body = S.body.filter(function (e) { return e.d !== BD.d; });
    S.body.push({ d: BD.d, waist: cm ? Math.round(cm * 10) / 10 : null, fat: f ? Math.round(f * 10) / 10 : null });
    save(); UI.close('sh-body'); afterBody();
    UI.toast(cm ? 'Waist ' + waistTxt(cm) + ' saved' : 'Body fat ' + pctTxt(f) + ' saved');
  }
  function afterBody() {
    renderSummary(); var t = UI.top(); if (t === 'rp') renderReports(); else if (t === 'lb') renderBook();
    var sm = $('#lg-bdrow small'); if (sm && LG) sm.textContent = bodyLine(LG.d);
  }
  function bodyRep(from) {
    if (!S.body.length) return '';
    var mk = function (key, title, fmt) {
      if (!S.body.some(function (e) { return e[key] > 0; })) return '';
      var pts = S.body.filter(function (e) { return e.d >= from && e[key] > 0; }).sort(byD);
      var head = '<div class="wt-card"><div class="wt-ch"><h2>' + title + '</h2><span>' + (pts.length ? esc(fmt(pts[pts.length - 1][key])) : '') + '</span></div>';
      if (pts.length < 2) return head + '<p class="wt-note" style="margin-top:0">Measure again to see a line here. Every couple of weeks is plenty.</p></div>';
      var ch = pts[pts.length - 1][key] - pts[0][key];
      return head + '<div id="rp-' + key + '"></div><p class="wt-note">' + esc((Math.abs(ch) < 0.05 ? 'No change' : (ch < 0 ? 'Down ' : 'Up ') + fmt(Math.abs(ch))) + ' since ' + nice(pts[0].d)) + '</p></div>';
    };
    return mk('waist', 'Waist', waistTxt) + mk('fat', 'Body fat', pctTxt);
  }
  function drawBodyRep(from) {
    ['waist', 'fat'].forEach(function (key) {
      var el = $('#rp-' + key); if (!el) return;
      var pts = S.body.filter(function (e) { return e.d >= from && e[key] > 0; }).sort(byD);
      UI.line(el, { points: pts.map(function (e) { return { t: parse(e.d).getTime(), v: key === 'waist' && inch() ? e.waist / 2.54 : e[key] }; }), fmt: function (v) { return key === 'fat' ? v.toFixed(1) + '%' : inch() ? v.toFixed(1) + ' in' : v.toFixed(1) + ' cm'; }, height: 120 });
    });
  }

  /* ---------- all-time numbers (Weight Diary's summary) ---------- */
  function allTimeHtml(o) {
    var L = series(); if (L.length < 2) return '';
    var st = startOf(), lo = L.reduce(function (a, e) { return !a || e.kg < a.kg ? e : a; }, null), hi = L.reduce(function (a, e) { return !a || e.kg > a.kg ? e : a; }, null);
    var want = o.goal ? o.dir : -1, run = 0, best = 0;
    for (var i = 1; i < T.length; i++) { var dv = (T[i].t - T[i - 1].t) * want; if (dv > 0.001) run += daysBetween(T[i - 1].d, T[i].d); else if (dv < -0.001) run = 0; if (run > best) best = run; }
    var word = want < 0 ? 'down' : 'up', fig = function (l, v) { return '<div><small>' + esc(l) + '</small><b>' + esc(v) + '</b></div>'; };
    return '<div class="wt-card"><div class="wt-ch"><h2>All time</h2><span>' + plural(L.length, 'weigh-in') + '</span></div><div class="wt-figs">' +
      fig('Starting, ' + nice(st.d), show(st.kg)) + fig('Change in your trend', delta(o.t - st.kg)) + fig('Lightest, ' + nice(lo.d), show(lo.kg)) + fig('Heaviest, ' + nice(hi.d), show(hi.kg)) +
      fig('Trend going ' + word + ' for', plural(run, 'day')) + fig('Longest run ' + word, plural(best, 'day')) + '</div></div>';
  }

  /* ---------- progress photos: front, side and back, side by side over time (yourWeight's way) ---------- */
  var POSES = [['front', 'Front'], ['side', 'Side'], ['back', 'Back']];
  var poseName = function (k) { return (POSES.filter(function (p) { return p[0] === k; })[0] || POSES[0])[1]; };
  var hasPhoto = function () { return !!(host && typeof host.photo === 'function'); };
  var phOf = function (id) { return S.photos.filter(function (x) { return x.id === id; })[0] || null; };
  var wOn = function (d) { var e = S.log.filter(function (x) { return x.d === d; })[0]; return e ? e.kg : trendAt(d); };
  var roomForPhoto = function () { var n = 0; S.photos.forEach(function (x) { n += (x.img || '').length; }); return n < 1600000; };
  var PH = { pose: 'front' };
  function bestPose() { var c = { front: 0, side: 0, back: 0 }; S.photos.forEach(function (x) { c[x.pose] = (c[x.pose] || 0) + 1; }); return c.front >= c.side && c.front >= c.back ? 'front' : c.side >= c.back ? 'side' : 'back'; }
  function phLine(d) { var n = S.photos.filter(function (x) { return x.d === d; }).length; return n ? plural(n, 'photo') + ' from this day' : 'Front, side or back'; }
  function phTile(x) { var w = wOn(x.d); return '<button type="button" class="wt-ph" data-ph="' + x.id + '"><img src="' + esc(x.img) + '" alt="' + esc(poseName(x.pose) + ' photo, ' + nice(x.d)) + '"><span class="cap">' + esc(nice(x.d)) + (w != null ? '<small>' + esc(show(w)) + '</small>' : '') + '</span></button>'; }
  var PHART = '<svg class="art" viewBox="0 0 170 120" aria-hidden="true"><rect x="47" y="8" width="76" height="102" rx="14" style="fill:var(--surface);stroke:var(--fill2)" stroke-width="3"/><circle cx="85" cy="44" r="13" style="fill:var(--accent-soft)"/><path d="M61 98c2-17 11-27 24-27s22 10 24 27z" style="fill:var(--accent-soft)"/><path d="M58 24v-6h6M112 24v-6h-6M58 94v6h6M112 94v6h-6" fill="none" style="stroke:var(--accent)" stroke-width="3" stroke-linecap="round"/><circle cx="126" cy="96" r="16" style="fill:var(--accent)"/><path d="M117.5 93.5h3.2l1.7-2.6h7.2l1.7 2.6h3.2v8.4h-17z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="126" cy="97.6" r="2.7" fill="none" stroke="#fff" stroke-width="2"/></svg>';
  function photoCard() {
    var h = '<div class="wt-card" id="ph-card"><div class="wt-ch"><h2>Progress photos</h2>' + (S.photos.length ? '<button type="button" id="ph-all">See all</button>' : '') + '</div>';
    if (!S.photos.length) return h + '<div class="wt-phe">' + PHART + '<p>Photos show changes the scale can miss. Take one now, then again every few weeks, in the same spot and light.</p>' + (hasPhoto() ? '<button class="ui-btn gray" type="button" id="ph-add1">' + icon('camera') + ' Add a photo</button>' : '') + '</div></div>';
    var pose = bestPose(), ps = S.photos.filter(function (x) { return x.pose === pose; }).sort(byD), a = ps[0], b = ps[ps.length - 1];
    if (ps.length === 1) return h + '<div class="wt-pair">' + phTile(a) + (hasPhoto() ? '<button type="button" class="wt-ph wt-phnew" id="ph-add1">' + icon('camera') + '<span>Add your next ' + esc(poseName(pose).toLowerCase()) + ' photo in a few weeks</span></button>' : '') + '</div></div>';
    var wa = wOn(a.d), wb = wOn(b.d), days = daysBetween(a.d, b.d);
    return h + '<div class="wt-pair">' + phTile(a) + phTile(b) + '</div><p class="wt-phline">' + (wa != null && wb != null ? '<b>' + esc(delta(wb - wa)) + '</b> in ' : '') + esc(days < 14 ? plural(days, 'day') : plural(Math.round(days / 7), 'week')) + ' between them</p>' +
      '<div class="wt-phbtns"><button class="ui-btn gray" type="button" id="ph-cmp">Compare</button>' + (hasPhoto() ? '<button class="ui-btn gray" type="button" id="ph-add1">' + icon('camera') + ' Add</button>' : '<button class="ui-btn gray" type="button" id="ph-all2">See all</button>') + '</div></div>';
  }
  function wirePhotos(scope) { $$(scope + ' [data-ph]').forEach(function (b) { b.onclick = function () { openPv(b.getAttribute('data-ph')); }; }); }
  function wireExtras(scope) {
    var nx = $('#nx-go'); if (nx) nx.onclick = function () { openLog(today()); };
    var all = function () { PH.pose = bestPose(); renderPhotos(); UI.push('ph'); };
    var pa = $('#ph-all'); if (pa) pa.onclick = all; var pa2 = $('#ph-all2'); if (pa2) pa2.onclick = all;
    var p1 = $('#ph-add1'); if (p1) p1.onclick = function () { addPhoto(S.photos.length ? bestPose() : 'front', today()); };
    var pc = $('#ph-cmp'); if (pc) pc.onclick = function () { openCmp(bestPose()); };
    var b1 = $('#bd-add'); if (b1) b1.onclick = function () { openBody(today()); };
    var b2 = $('#bd-add2'); if (b2) b2.onclick = function () { openBody(today()); };
    var bh = $('#bd-h'); if (bh) bh.onclick = openGoal;
    wirePhotos(scope);
  }
  function renderPhotos() {
    $$('#ph-pose button').forEach(function (b) { var on = b.getAttribute('data-v') === PH.pose; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    var ps = S.photos.filter(function (x) { return x.pose === PH.pose; }).sort(byD).reverse(), nm = poseName(PH.pose).toLowerCase(), h;
    if (!ps.length) h = '<div class="wt-empty">' + PHART + '<h3>No ' + nm + ' photos yet</h3><p>Stand in the same spot, in the same light, each time. They stay on this phone.</p>' + (hasPhoto() ? '<button class="ui-btn" type="button" id="ph-first">Take a ' + nm + ' photo</button>' : '') + '</div>';
    else h = (ps.length >= 2 ? '<div style="padding:14px var(--side) 0"><button class="ui-btn gray block" type="button" id="ph-cmp2">Compare the first and latest</button></div>' : '') + '<div class="wt-phgrid">' + ps.map(phTile).join('') + '</div><p class="wt-pnote">' + plural(ps.length, nm + ' photo') + '. They stay on this phone.</p>';
    $('#ph-body').innerHTML = h;
    wirePhotos('#ph-body');
    var f = $('#ph-first'); if (f) f.onclick = function () { addPhoto(PH.pose, today()); };
    var c = $('#ph-cmp2'); if (c) c.onclick = function () { openCmp(PH.pose); };
  }
  $$('#ph-pose button').forEach(function (b) { b.onclick = function () { PH.pose = b.getAttribute('data-v'); renderPhotos(); }; });
  var PA = null;
  async function addPhoto(pose, d) {
    if (!hasPhoto()) return;
    if (!roomForPhoto()) { UI.toast('No room for more photos. Delete a few first.'); return; }
    var r = null; try { r = await host.photo(); } catch (e) { r = null; }
    if (!r || !r.thumb) return;
    PA = { img: r.thumb, pose: pose || PH.pose || 'front', d: d && d <= today() ? d : today() };
    renderPa(); UI.sheet('sh-phadd');
  }
  function renderPa() {
    $('#pa-body').innerHTML = '<div class="wt-pvimg" style="max-height:38vh"><img src="' + esc(PA.img) + '" alt="The new photo"></div>' +
      '<div class="wt-sbody"><label class="lb">Which view</label><div class="ui-seg" id="pa-pose" style="margin-top:6px">' + POSES.map(function (p) { var on = PA.pose === p[0]; return '<button type="button" data-v="' + p[0] + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<label class="lb" for="pa-d">Taken on</label><input class="ui-input" id="pa-d" type="date" max="' + today() + '" value="' + PA.d + '"></div>' +
      '<div style="padding:16px var(--side) 4px"><button class="ui-btn block" type="button" id="pa-go" style="height:50px">Save photo</button></div><p class="wt-pnote" style="margin-top:4px">It stays on this phone.</p><div style="height:12px"></div>';
    $$('#pa-pose button').forEach(function (b) { b.onclick = function () { PA.d = $('#pa-d').value || PA.d; PA.pose = b.getAttribute('data-v'); renderPa(); }; });
    $('#pa-go').onclick = savePa;
  }
  function savePa() {
    var d = $('#pa-d').value; if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(d) || d > today()) d = today();
    S.photos.push({ id: uid(), d: d, pose: PA.pose, img: PA.img }); save(); UI.close('sh-phadd');
    PH.pose = PA.pose; renderSummary(); if (UI.top() === 'ph') renderPhotos();
    var sm = $('#lg-phrow small'); if (sm && LG) sm.textContent = phLine(LG.d);
    UI.toast(poseName(PA.pose) + ' photo saved');
  }
  $('#pa-save').onclick = function () { savePa(); };
  var PV = null;
  function openPv(id) { PV = id; renderPv(); UI.sheet('sh-pv'); }
  function renderPv() {
    var x = phOf(PV); if (!x) { UI.close('sh-pv'); return; }
    var w = wOn(x.d), same = S.photos.filter(function (y) { return y.pose === x.pose && y.id !== x.id; });
    $('#pv-t').textContent = poseName(x.pose) + ', ' + nice(x.d);
    $('#pv-body').innerHTML = '<div class="wt-pvimg"><img src="' + esc(x.img) + '" alt="' + esc(poseName(x.pose) + ' photo, ' + nice(x.d, { day: 'numeric', month: 'long' })) + '"></div>' +
      '<p class="wt-pvcap">' + esc(nice(x.d, { weekday: 'long', day: 'numeric', month: 'long' })) + (w != null ? ', ' + esc(show(w)) : '') + '</p>' +
      '<div class="wt-sbody"><label class="lb">Which view</label><div class="ui-seg" id="pv-pose" style="margin-top:6px">' + POSES.map(function (p) { var on = x.pose === p[0]; return '<button type="button" data-v="' + p[0] + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      '<label class="lb" for="pv-d">Taken on</label><input class="ui-input" id="pv-d" type="date" max="' + today() + '" value="' + x.d + '"></div>' +
      '<div style="padding:16px var(--side) 4px">' + (same.length ? '<button class="ui-btn gray block" type="button" id="pv-cmp">Compare with another photo</button>' : '') + '<button class="ui-btn plain block" type="button" id="pv-del" style="margin-top:6px;color:var(--bad)">Delete this photo</button></div><div style="height:12px"></div>';
    var redraw = function () { save(); renderPv(); renderSummary(); if (UI.top() === 'ph') renderPhotos(); };
    $$('#pv-pose button').forEach(function (b) { b.onclick = function () { x.pose = b.getAttribute('data-v'); redraw(); }; });
    $('#pv-d').addEventListener('change', function () { var d = $('#pv-d').value; if (/^\\d{4}-\\d{2}-\\d{2}$/.test(d) && d <= today()) { x.d = d; redraw(); } });
    var c = $('#pv-cmp'); if (c) c.onclick = function () { var first = same.slice().sort(byD)[0]; UI.close('sh-pv'); setTimeout(function () { openCmp(x.pose, first.d < x.d ? first.id : x.id, first.d < x.d ? x.id : first.id); }, 260); };
    $('#pv-del').onclick = function () { var i = S.photos.indexOf(x); if (i < 0) return; S.photos.splice(i, 1); save(); UI.close('sh-pv'); renderSummary(); if (UI.top() === 'ph') renderPhotos(); UI.toast('Photo deleted', { undo: function () { S.photos.splice(i, 0, x); save(); renderSummary(); if (UI.top() === 'ph') renderPhotos(); } }); };
  }
  var CM = null;
  function openCmp(pose, a, b) { CM = { pose: pose, a: a || null, b: b || null }; renderCmp(); UI.sheet('sh-cmp'); }
  function renderCmp() {
    var ps = S.photos.filter(function (x) { return x.pose === CM.pose; }).sort(byD), seg = '<div class="ui-seg" id="cm-pose" style="margin:4px var(--side) 0">' + POSES.map(function (p) { var on = CM.pose === p[0]; return '<button type="button" data-v="' + p[0] + '"' + (on ? ' class="on"' : '') + ' aria-pressed="' + on + '">' + p[1] + '</button>'; }).join('') + '</div>', h;
    if (ps.length < 2) h = seg + '<div class="wt-empty">' + PHART + '<h3>Not enough ' + esc(poseName(CM.pose).toLowerCase()) + ' photos</h3><p>Add another one in a few weeks to see them side by side.</p></div>';
    else {
      var A = phOf(CM.a), B = phOf(CM.b);
      if (!A || A.pose !== CM.pose) A = ps[0]; if (!B || B.pose !== CM.pose || B === A) B = ps[ps.length - 1] === A ? ps[0] : ps[ps.length - 1];
      if (A.d > B.d) { var t = A; A = B; B = t; } CM.a = A.id; CM.b = B.id;
      var wa = wOn(A.d), wb = wOn(B.d), days = daysBetween(A.d, B.d);
      var side = function (x, w, label) { return '<div><div class="wt-ph"><img src="' + esc(x.img) + '" alt="' + esc(label + ', ' + nice(x.d)) + '"></div><div class="t"><b>' + esc(label) + ', ' + esc(nice(x.d)) + '</b><small>' + (w != null ? esc(show(w)) : '') + '</small></div></div>'; };
      var chips = function (id, on) { return '<div class="ui-chips scroll" id="' + id + '">' + ps.map(function (x) { var o = x.id === on; return '<button type="button" class="ui-chip' + (o ? ' on' : '') + '" data-c="' + x.id + '" aria-pressed="' + o + '">' + esc(nice(x.d)) + '</button>'; }).join('') + '</div>'; };
      h = seg + '<div class="wt-cmp">' + side(A, wa, 'Before') + side(B, wb, 'After') + '</div>' +
        '<div class="wt-cmpsum">' + (wa != null && wb != null ? '<b>' + esc(delta(wb - wa)) + '</b> in ' : '') + esc(days < 14 ? plural(days, 'day') : plural(Math.round(days / 7), 'week')) + '</div>' +
        '<div class="wt-sbody"><label class="lb">Before</label>' + chips('cm-a', A.id) + '<label class="lb">After</label>' + chips('cm-b', B.id) + '</div><div style="height:16px"></div>';
    }
    $('#cm-body').innerHTML = h;
    $$('#cm-pose button').forEach(function (b) { b.onclick = function () { CM.pose = b.getAttribute('data-v'); CM.a = CM.b = null; renderCmp(); }; });
    $$('#cm-a [data-c]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-c'); if (id === CM.b) CM.b = CM.a; CM.a = id; renderCmp(); }; });
    $$('#cm-b [data-c]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-c'); if (id === CM.a) CM.a = CM.b; CM.b = id; renderCmp(); }; });
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.log.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  if (S.seenMile == null) { refresh(); var o0 = now(); S.seenMile = o0.goal && o0.last ? (o0.done ? o0.miles : o0.mdone) : 0; save(); }
  function renderAll() {
    renderSummary();
    var t = UI.top(); if (t === 'lb') renderBook(); else if (t === 'rp') renderReports(); else if (t === 'set') renderSet(); else if (t === 'ph') renderPhotos();
  }
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $$('[data-log]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openLog(today()); }; });
  $('#lg-save').onclick = saveLog;
  $('#bd-save').onclick = function () { saveBody(); };
  $$('[data-back]').forEach(function (b) { b.innerHTML = icon('back'); b.setAttribute('aria-label', 'Back'); b.onclick = function () { UI.pop(); }; });
  $('#ph-add').innerHTML = icon('add'); $('#ph-add').onclick = function () { addPhoto(PH.pose, today()); };
  $('#ph-add').hidden = !hasPhoto();
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      UI.show(to);
      if (to === 'lb') renderBook(); else if (to === 'rp') renderReports(); else if (to === 'set') renderSet(); else renderSummary();
    };
  });
  var lastDay = today();
  document.addEventListener('visibilitychange', function () { if (document.hidden) return; if (today() !== lastDay) { lastDay = today(); renderAll(); } });
  UI.show('su'); renderSummary();
})();
<\/script>
<!--IDEAS: Show the week's average next to each weigh-in | Add a waist measurement now and then | Mark the days you exercised on the chart-->
</body>
</html>
`;export{e as default};