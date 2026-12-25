var e=`<!doctype html>
<!-- NAME: Pregnancy
IDEA: Your pregnancy week by week: how big your baby is, what is coming up, movements, contractions, bump photos and the hospital bag.
SHORT: Week by week to your due date
PALETTE: #fff6f3, #d9587a, #ffffff, #2d1b26, #ffb48a
MODEL: Pregnancy+, BabyCentre, Emma's Diary, What to Expect, Sprout -->
<html lang="en" data-seed="#d9587a" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#fff6f3">
<title>Pregnancy</title>
<script type="application/json" id="ui-features">
[
{
"id": "mov",
"label": "Movements",
"say": "Get to know your baby's usual pattern",
"icon": "heart",
"hide": "[data-tool=mov]"
},
{
"id": "con",
"label": "Contraction timer",
"say": "How long they last, and how far apart",
"icon": "timer",
"hide": "[data-tool=con]"
},
{
"id": "bump",
"label": "Bump photos",
"say": "One a week, to watch it grow",
"icon": "camera",
"hide": "[data-tool=bump]"
},
{
"id": "appt",
"label": "Appointments",
"say": "Scans, checks and classes",
"icon": "calendar",
"hide": "[data-tool=appt]"
},
{
"id": "bag",
"label": "Getting ready",
"say": "Your hospital bag and birth plan",
"icon": "list",
"hide": "[data-tool=bag], [data-tool=plan]"
},
{
"id": "names",
"label": "Baby names",
"say": "Your shortlist",
"icon": "star",
"hide": "[data-tool=names]"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --peach: #ffb48a; --lift: 0 1px 2px rgba(45, 27, 38, .05), 0 10px 26px rgba(45, 27, 38, .08); }
:root:not([data-dark]) { --bg: #fff6f3; }
.pg-in { max-width: 720px; margin: 0 auto; }
.pg-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.pg-top h1 { margin: 0; }
.pg-top p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.pg-top .acts { display: flex; gap: 10px; margin-bottom: 2px; }

/* the week: the main thing */
.pg-hero { position: relative; margin: 16px var(--side) 0; padding: 18px 18px 20px; border-radius: 28px; overflow: hidden; color: var(--ink);
  background: radial-gradient(120% 80% at 85% 0%, color-mix(in srgb, var(--peach) 55%, transparent) 0%, transparent 60%), linear-gradient(165deg, color-mix(in srgb, var(--accent) 16%, var(--surface)) 0%, color-mix(in srgb, var(--accent) 7%, var(--surface)) 100%); box-shadow: var(--lift); }
.pg-hero-art { width: 150px; height: 150px; margin: -4px auto 4px; display: block; }
.pg-hero-art svg { width: 100%; height: 100%; display: block; overflow: visible; }
@media (prefers-reduced-motion: no-preference) { .pg-hero-art svg { animation: pg-float 5s ease-in-out infinite; } }
@keyframes pg-float { 50% { transform: translateY(-5px) rotate(-1.5deg); } }
.pg-wk { text-align: center; }
.pg-wk b { display: block; font: 800 40px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.pg-wk span { display: block; margin-top: 6px; font: 600 17px/22px var(--ui-font); }
.pg-wk small { display: block; margin-top: 4px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pg-tri { position: absolute; top: 14px; left: 14px; height: 28px; padding: 0 11px; border-radius: 14px; display: inline-flex; align-items: center; background: color-mix(in srgb, var(--surface) 78%, transparent); font: 700 13px/1 var(--ui-font); color: var(--accent); }
.pg-sizes { display: flex; justify-content: center; gap: 22px; margin-top: 14px; }
.pg-sizes div { text-align: center; }
.pg-sizes b { display: block; font: 800 22px/1 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.pg-sizes span { display: block; margin-top: 4px; font: 500 13px/16px var(--ui-font); color: var(--ink2); }

/* forty weeks as a track */
.pg-track { margin: 18px var(--side) 0; }
.pg-track-bar { position: relative; height: 10px; border-radius: 5px; background: var(--fill); overflow: hidden; }
.pg-track-bar i { position: absolute; inset: 0 auto 0 0; border-radius: 5px; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 55%, var(--peach)), var(--accent)); transition: width 700ms cubic-bezier(.32, .72, 0, 1); }
.pg-track-bar em { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--bg); }
.pg-track-lab { display: flex; justify-content: space-between; margin-top: 8px; font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.pg-track-lab b { color: var(--ink); font-weight: 700; }

/* sections */
.pg-sec { margin-top: 30px; }
.pg-sh { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 10px; }
.pg-sh h2 { margin: 0; font: 800 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.pg-sh span, .pg-sh button { font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.pg-sh button { color: var(--accent); }
.pg-say { padding: 0 var(--side); display: grid; gap: 14px; }
.pg-say div { display: grid; grid-template-columns: 34px 1fr; gap: 12px; align-items: start; }
.pg-say .ic { width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center; background: color-mix(in srgb, var(--dc) 16%, transparent); color: var(--dc); }
.pg-say .ic svg { width: 20px; height: 20px; }
.pg-say b { display: block; font: 700 13px/16px var(--ui-font); color: var(--ink2); text-transform: none; }
.pg-say p { margin: 2px 0 0; font: 500 16px/22px var(--ui-font); color: var(--ink); }

/* tools in one tap */
.pg-tools { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; padding: 0 var(--side); }
.pg-tool { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 12px 2px 10px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); color: var(--ink); font: 600 12.5px/15px var(--ui-font); text-align: center; }
.pg-tool:active { transform: scale(.95); transition-duration: 60ms; }
.pg-tool .ic { width: 40px; height: 40px; border-radius: 13px; display: grid; place-items: center; background: color-mix(in srgb, var(--dc) 16%, transparent); color: var(--dc); }
.pg-tool .ic svg { width: 22px; height: 22px; }

/* rows of things */
.pg-list { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.pg-row { display: flex; align-items: center; gap: 12px; padding: 12px 14px; width: 100%; text-align: left; color: var(--ink); background: var(--surface); }
.pg-row + .pg-row, .pg-sw + .pg-sw .pg-row, .pg-sw + .pg-row, .pg-row + .pg-sw .pg-row { box-shadow: inset 0 .5px 0 var(--line); }
.pg-row .ic { width: 36px; height: 36px; border-radius: 11px; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--dc, var(--accent)) 16%, transparent); color: var(--dc, var(--accent)); }
a.pg-row { text-decoration: none; }
/* No longer pregnant: what they saved stays to be read; nothing invites more of it. */
.pg-ended :is(#mov-call, #mov .pg-big, #mov-live, #mov-acts, #mov .pg-sh, #bump .add, #bump .pg-more, #ask-ideas, #nm-ideas, #health .pg-call, #health .pg-sec:not(.pg-past)) { display: none; }
.pg-row .ic svg { width: 20px; height: 20px; }
.pg-row .m { flex: 1; min-width: 0; }
.pg-row .m b { display: block; font: 600 16px/21px var(--ui-font); }
.pg-row .m small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.pg-idea .pg-plus { width: 30px; height: 30px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.pg-idea .pg-plus svg { width: 18px; height: 18px; }
.pg-idea:active { background: var(--fill); }
.pg-row .v { font: 600 14px/18px var(--ui-font); color: var(--ink2); text-align: right; flex: none; font-variant-numeric: tabular-nums; }
.pg-row .v.soon { color: var(--accent); }
.pg-row .chev { color: var(--ink3); flex: none; }
.pg-row .chev svg { width: 18px; height: 18px; }
.pg-none { padding: 16px var(--side); color: var(--ink2); font: 500 15px/20px var(--ui-font); }

/* the weeks */
.pg-trihead { position: sticky; top: 0; z-index: 2; padding: 14px var(--side) 8px; background: var(--bg); font: 800 15px/20px var(--ui-font); color: var(--ink2); }
.pg-wrow { display: flex; align-items: center; gap: 14px; width: 100%; padding: 8px var(--side); text-align: left; color: var(--ink); }
.pg-wrow .a { width: 52px; height: 52px; flex: none; border-radius: 16px; background: var(--surface); box-shadow: var(--lift); display: grid; place-items: center; }
.pg-wrow .a svg { width: 42px; height: 42px; }
.pg-wrow .m { flex: 1; min-width: 0; }
.pg-wrow .m b { display: block; font: 700 17px/22px var(--ui-font); }
.pg-wrow .m small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pg-wrow .tag { flex: none; height: 26px; padding: 0 10px; border-radius: 13px; display: inline-flex; align-items: center; background: var(--accent); color: var(--accent-ink); font: 700 12px/1 var(--ui-font); }
.pg-wrow .dots { display: flex; gap: 4px; margin-top: 5px; }
.pg-wrow .dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--peach); }
.pg-wrow.now { background: color-mix(in srgb, var(--accent) 9%, transparent); }
.pg-wrow.past { opacity: .62; }

/* a week opened */
.pg-wart { width: 170px; height: 170px; margin: 0 auto; display: block; }
.pg-wart svg { width: 100%; height: 100%; }
.pg-wtitle { text-align: center; margin-top: 6px; }
.pg-wtitle b { display: block; font: 800 28px/1.1 var(--ui-display); letter-spacing: -0.02em; }
.pg-wtitle span { display: block; margin-top: 4px; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.pg-todo { display: grid; gap: 10px; margin-top: 8px; }
.pg-todo div { padding: 12px 14px; border-radius: 16px; background: var(--fill); }
.pg-todo b { display: block; font: 700 15px/20px var(--ui-font); }
.pg-todo p { margin: 3px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }

/* the tools screens */
.pg-call { margin: 14px var(--side) 0; padding: 14px 16px; border-radius: 18px; background: color-mix(in srgb, var(--bad) 10%, var(--surface)); color: var(--ink); font: 500 15px/21px var(--ui-font); }
.pg-call b { display: block; font: 700 15px/20px var(--ui-font); color: var(--bad); margin-bottom: 2px; }
.pg-call ul { margin: 6px 0 0; padding-left: 18px; }
.pg-call li { margin: 2px 0; }
.pg-big { display: grid; place-items: center; margin: 26px 0 6px; }
.pg-bigbtn { width: 200px; height: 200px; border-radius: 50%; display: grid; place-items: center; text-align: center; color: #fff; background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--accent) 70%, #fff), var(--accent)); box-shadow: 0 14px 30px -14px rgba(0, 0, 0, .35), inset 0 -6px 0 rgba(0, 0, 0, .08); font: 700 17px/22px var(--ui-font); }
.pg-bigbtn b { display: block; font: 800 54px/1 var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.pg-bigbtn:active { transform: scale(.95); transition-duration: 60ms; }
.pg-bigbtn.on { background: radial-gradient(circle at 35% 30%, #ff9a7a, #e0445a); }
.pg-bigbtn.pop { animation: pg-pop var(--m-bouncy); }
@keyframes pg-pop { from { transform: scale(.9); } }
@media (prefers-reduced-motion: no-preference) { .pg-bigbtn.on { animation: pg-breathe 2.4s ease-in-out infinite; } }
@keyframes pg-breathe { 50% { box-shadow: 0 18px 36px -14px rgba(0, 0, 0, .4), inset 0 -6px 0 rgba(0, 0, 0, .08); } }
.pg-live { text-align: center; font: 600 15px/20px var(--ui-font); color: var(--ink2); min-height: 20px; }
.pg-live b { color: var(--ink); font-variant-numeric: tabular-nums; }
.pg-acts { display: flex; justify-content: center; gap: 10px; margin-top: 14px; }
.pg-figs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; padding: 0 var(--side); margin-top: 22px; }
.pg-fig b { display: block; font: 800 24px/1.05 var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.pg-fig span { display: block; margin-top: 3px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.pg-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 0 var(--side); }
.pg-ph { position: relative; aspect-ratio: 3 / 4; border-radius: 18px; overflow: hidden; background: var(--fill) center / cover no-repeat; box-shadow: var(--lift); }
.pg-ph span { position: absolute; left: 8px; bottom: 8px; height: 24px; padding: 0 9px; border-radius: 12px; display: inline-flex; align-items: center; background: rgba(0, 0, 0, .5); color: #fff; font: 700 12px/1 var(--ui-font); }
.pg-ph.add { display: grid; place-items: center; align-content: center; gap: 6px; background: color-mix(in srgb, var(--accent) 10%, var(--surface)); color: var(--accent); font: 700 13px/16px var(--ui-font); text-align: center; padding: 8px; }
.pg-ph.add svg { width: 28px; height: 28px; }
.pg-photo { width: 100%; border-radius: 20px; display: block; }
.pg-check { width: 26px; height: 26px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--line2, var(--ink3)); display: grid; place-items: center; color: #fff; transition: background var(--t-tick) linear, box-shadow var(--t-tick) linear; }
.pg-check svg { width: 16px; height: 16px; opacity: 0; }
.pg-check.on { background: var(--accent); box-shadow: none; }
.pg-check.on svg { opacity: 1; }
.pg-row.done .m b { color: var(--ink2); text-decoration: line-through; text-decoration-color: var(--ink3); }
.pg-bagbar { margin: 12px var(--side) 0; }
.pg-add { display: flex; gap: 10px; margin: 0 var(--side) 12px; }
.pg-add .ui-input { flex: 1; }
.pg-star { width: 36px; height: 36px; display: grid; place-items: center; flex: none; color: var(--ink3); }
.pg-star.on { color: #f5a623; }
.pg-star svg { width: 22px; height: 22px; }
.pg-gtag { height: 22px; padding: 0 8px; border-radius: 11px; display: inline-flex; align-items: center; font: 700 11.5px/1 var(--ui-font); background: var(--fill); color: var(--ink2); margin-left: 6px; vertical-align: 2px; }
.pg-lab { display: block; margin: 16px 0 6px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.pg-calc { margin-top: 12px; padding: 12px 14px; border-radius: 16px; background: var(--fill); font: 500 15px/20px var(--ui-font); }
.pg-calc b { font-weight: 700; }
.pg-first { margin: 16px var(--side) 0; padding: 20px 18px; border-radius: 28px; background: linear-gradient(165deg, color-mix(in srgb, var(--accent) 16%, var(--surface)), color-mix(in srgb, var(--peach) 22%, var(--surface))); box-shadow: var(--lift); }
.pg-first h2 { margin: 6px 0 4px; font: 800 26px/1.15 var(--ui-display); letter-spacing: -0.02em; text-align: center; }
.pg-first > p { margin: 0 0 14px; text-align: center; font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.pg-first .art { width: 120px; height: 120px; margin: 0 auto; }
.pg-first .art svg { width: 100%; height: 100%; }
@media (max-height: 760px) { .pg-first { padding-top: 12px; } .pg-first .art { width: 84px; height: 84px; } .pg-first > p { margin-bottom: 10px; } } /* fits a phone 720 high without a small scroll (21 Dec) */
@media (max-height: 700px) { .pg-first { margin-top: 8px; padding-top: 10px; } .pg-first .art { width: 40px; height: 40px; } .pg-first > p { margin-bottom: 8px; } } /* and 667 high */

/* today's tip */
.pg-tip { margin: 0 var(--side); padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 12px; align-items: start; }
.pg-tip .ic { width: 36px; height: 36px; border-radius: 11px; display: grid; place-items: center; background: color-mix(in srgb, #f5a623 18%, transparent); color: #d98a12; }
.pg-tip .ic svg { width: 20px; height: 20px; }
.pg-tip p { margin: 0; font: 500 16px/22px var(--ui-font); }
.pg-tip small { display: block; margin-top: 4px; font: 500 13px/17px var(--ui-font); color: var(--ink2); }

/* how you feel */
.pg-chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 var(--side); }
.pg-hcard { margin: 0 var(--side); padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.pg-hcard .pg-chips { padding: 0; }
.pg-lab { display: block; margin: 14px 0 8px; font: 600 14px/18px var(--ui-font); color: var(--ink2); }
.pg-lab:first-child { margin-top: 0; }
.pg-adv { margin: 12px 0 0; padding: 12px 14px; border-radius: 16px; background: color-mix(in srgb, var(--bad) 10%, var(--surface)); font: 500 14px/19px var(--ui-font); }
.pg-adv b { color: var(--bad); }
.pg-adv.calm { background: var(--fill); }
.pg-adv.calm b { color: var(--ink); }
.pg-adv + .pg-adv { margin-top: 8px; }
.pg-hist { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 10px; align-items: baseline; padding: 11px 14px; background: var(--surface); }
.pg-hist + .pg-hist { box-shadow: inset 0 .5px 0 var(--line); }
.pg-hist b { font: 600 14px/18px var(--ui-font); }
.pg-hist span { font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pg-bp { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 10px; align-items: end; }
.pg-bp .ui-btn { height: 46px; }
.pg-vit { display: grid; gap: 8px; }
.pg-vit button { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 12px; border-radius: 14px; background: var(--fill); text-align: left; color: var(--ink); }
.pg-vit button .bx { width: 26px; height: 26px; border-radius: 8px; display: grid; place-items: center; box-shadow: inset 0 0 0 2px var(--ink3); color: transparent; }
.pg-vit button.on .bx { background: var(--accent); box-shadow: none; color: var(--accent-ink); }
.pg-vit button .bx svg { width: 18px; height: 18px; }
.pg-vit button b { display: block; font: 600 15px/20px var(--ui-font); }
.pg-vit button small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.pg-vit button em { font: 600 13px/17px var(--ui-font); font-style: normal; color: var(--ink2); }

/* birth plan */
.pg-plan { margin: 0 var(--side); padding: 14px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--lift); }
.pg-plan + .pg-plan { margin-top: 12px; }
.pg-plan h3 { margin: 0 0 4px; font: 700 17px/22px var(--ui-font); }
.pg-plan p { margin: 0 0 10px; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.pg-plan .pg-chips { padding: 0; }
.pg-plan textarea.ui-input, .pg-plan input.ui-input { margin-top: 10px; }
.pg-plan textarea.ui-input { min-height: 64px; resize: none; }
.pg-planbar { margin: 14px var(--side) 0; }

/* a bump photo's note */
.pg-ph i.nt { position: absolute; top: 8px; right: 8px; width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; background: rgba(0, 0, 0, .45); color: #fff; }
.pg-ph i.nt svg { width: 13px; height: 13px; }

/* bump photos */
.pg-cmp { margin: 0 var(--side); display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.pg-cmp figure { margin: 0; position: relative; aspect-ratio: 3 / 4; border-radius: 20px; overflow: hidden; background: var(--fill) center / cover no-repeat; box-shadow: var(--lift); }
.pg-cmp figcaption { position: absolute; left: 10px; bottom: 10px; height: 26px; padding: 0 10px; border-radius: 13px; display: inline-flex; align-items: center; background: rgba(0, 0, 0, .5); color: #fff; font: 700 13px/1 var(--ui-font); }
.pg-bempty { margin: 6px var(--side) 0; padding: 20px 18px; border-radius: 24px; background: var(--surface); box-shadow: var(--lift); display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 16px; align-items: center; }
.pg-bempty img { width: 96px; height: 128px; border-radius: 16px; display: block; }
.pg-bempty b { display: block; font: 800 20px/25px var(--ui-display); letter-spacing: -.01em; }
.pg-bempty small { display: block; margin-top: 4px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.pg-bempty .ui-btn { margin-top: 12px; height: 40px; padding: 0 16px; }
.pg-btips { margin: 0 var(--side); border-radius: 20px; overflow: hidden; background: var(--surface); box-shadow: var(--lift); }
.pg-btip { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; align-items: start; padding: 12px 14px; }
.pg-btip + .pg-btip { box-shadow: inset 0 .5px 0 var(--line); }
.pg-btip .ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; background: color-mix(in srgb, #7d6bd6 16%, transparent); color: #7d6bd6; }
.pg-btip .ic svg { width: 19px; height: 19px; }
.pg-btip b { display: block; font: 600 15px/20px var(--ui-font); }
.pg-btip small { display: block; font: 400 14px/19px var(--ui-font); color: var(--ink2); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Today -->
  <section class="ui-screen has-tabbar" id="home">
    <div class="ui-scroll">
      <div class="pg-in">
        <div class="pg-top"><div><h1 class="ui-largetitle">Today</h1><p id="home-date"></p></div><div class="acts"><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div></div>
        <div id="home-body"></div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab on" type="button" data-tab="home"><span data-ti="heart"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="weeks"><span data-ti="calendar"></span>Weeks</button>
      <button class="ui-tab" type="button" data-tab="tools"><span data-ti="list"></span>Tools</button>
    </nav>
  </section>

  <!-- Weeks -->
  <section class="ui-screen has-tabbar" id="weeks" hidden>
    <div class="ui-scroll" id="weeks-scroll">
      <div class="pg-in">
        <div class="pg-top"><div><h1 class="ui-largetitle">Weeks</h1><p id="weeks-sub"></p></div></div>
        <div id="weeks-list" style="margin-top:6px"></div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="heart"></span>Today</button>
      <button class="ui-tab on" type="button" data-tab="weeks"><span data-ti="calendar"></span>Weeks</button>
      <button class="ui-tab" type="button" data-tab="tools"><span data-ti="list"></span>Tools</button>
    </nav>
  </section>

  <!-- Tools -->
  <section class="ui-screen has-tabbar" id="tools" hidden>
    <div class="ui-scroll">
      <div class="pg-in">
        <div class="pg-top"><div><h1 class="ui-largetitle">Tools</h1><p>For now and for the big day</p></div></div>
        <div class="pg-sec" style="margin-top:18px"><div class="pg-list" id="tools-list"></div></div>
        <div class="pg-call" id="tools-call"></div>
        
      </div>
    </div>
    <nav class="ui-tabbar float">
      <button class="ui-tab" type="button" data-tab="home"><span data-ti="heart"></span>Today</button>
      <button class="ui-tab" type="button" data-tab="weeks"><span data-ti="calendar"></span>Weeks</button>
      <button class="ui-tab on" type="button" data-tab="tools"><span data-ti="list"></span>Tools</button>
    </nav>
  </section>

  <!-- Movements -->
  <section class="ui-screen" id="mov" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Movements</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div class="pg-call" id="mov-call"></div>
      <div class="pg-big"><button class="pg-bigbtn" type="button" id="mov-btn"></button></div>
      <div class="pg-live" id="mov-live"></div>
      <div class="pg-acts" id="mov-acts"></div>
      <div class="pg-sec"><div class="pg-sh"><h2>Your baby’s pattern</h2><span id="mov-s"></span></div><div id="mov-list"></div></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Contractions -->
  <section class="ui-screen" id="con" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Contractions</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div class="pg-big"><button class="pg-bigbtn" type="button" id="con-btn"></button></div>
      <div class="pg-live" id="con-live"></div>
      <div class="pg-figs" id="con-figs"></div>
      <div class="pg-sec"><div class="pg-sh"><h2>Timed</h2><button type="button" id="con-clear">Clear</button></div><div id="con-list"></div></div>
      <div class="pg-call" id="con-call"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Bump photos -->
  <section class="ui-screen" id="bump" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Bump photos</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div id="bump-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Appointments -->
  <section class="ui-screen" id="appt" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Appointments</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="appt-add" aria-label="Add an appointment"></button></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div class="pg-sec" style="margin-top:14px"><div class="pg-sh"><h2>Coming up</h2></div><div id="appt-next"></div></div>
      <div class="pg-sec"><div class="pg-sh"><h2>Been</h2></div><div id="appt-past"></div></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Hospital bag -->
  <section class="ui-screen" id="bag" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Hospital bag</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div class="pg-bagbar"><div class="pg-track-bar"><i id="bag-bar"></i></div><div class="pg-track-lab"><b id="bag-n"></b><span>Ready by about 36 weeks</span></div></div>
      <div id="bag-list"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Questions for the midwife -->
  <section class="ui-screen" id="ask" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">For my midwife</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <p class="ui-footnote" style="padding:14px var(--side) 12px;margin:0">Write questions down as you think of them, and tick them off at your appointment.</p>
      <div class="pg-add"><input enterkeyhint="done" class="ui-input" id="ask-in" type="text" maxlength="200" placeholder="A question to ask" autocomplete="off"><button class="ui-btn md" type="button" id="ask-go">Add</button></div>
      <div id="ask-list"></div>
      <div id="ask-ideas"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Names -->
  <section class="ui-screen" id="names" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Baby names</div><div class="ui-nav-r"><button class="ui-navbtn" type="button" id="nm-add" aria-label="Add a name"></button></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div class="ui-pad" style="padding-top:14px"><div class="ui-seg" id="nm-filter"><button type="button" data-v="all" class="on">All</button><button type="button" data-v="girl">Girls</button><button type="button" data-v="boy">Boys</button><button type="button" data-v="fav">Favourites</button></div></div>
      <div class="pg-sec" style="margin-top:14px"><div id="nm-list"></div></div>
      <div id="nm-ideas"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- How you feel -->
  <section class="ui-screen" id="health" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">How you feel</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div id="health-body"></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Birth plan -->
  <section class="ui-screen" id="plan" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Birth plan</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <p class="ui-footnote" style="padding:14px var(--side) 0;margin:0">What you would like on the day. Plans can change, and your midwife will talk it through with you.</p>
      <div class="pg-planbar"><div class="pg-track-bar"><i id="plan-bar"></i></div><div class="pg-track-lab"><b id="plan-n"></b><span>Share it at about 36 weeks</span></div></div>
      <div id="plan-body" style="margin-top:16px"></div>
      <div style="padding:16px var(--side) 0"><button class="ui-btn block" type="button" id="plan-copy" style="height:50px">Copy it for my midwife</button></div>
      <div style="height:40px"></div>
    </div></div>
  </section>

  <!-- Settings -->
  <section class="ui-screen" id="set" data-sub="Kept on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="pg-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-list">
        <button class="ui-row" type="button" id="s-due"><span class="ui-row-main"><span class="ui-row-title">Due date</span></span><span class="ui-row-value" id="s-due-v"></span></button>
        <button class="ui-row" type="button" id="s-nick"><span class="ui-row-main"><span class="ui-row-title">Baby’s nickname</span></span><span class="ui-row-value" id="s-nick-v"></span></button>
      </div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-section-head"><h3 class="ui-headline">Sizes in</h3></div><div class="ui-pad"><div class="ui-seg" id="s-unit"><button type="button" data-v="metric">cm</button><button type="button" data-v="imperial">inches</button></div></div></div>
      <div class="ui-section" style="margin-top:24px"><div class="ui-list">
        <button class="ui-row" type="button" id="s-src"><span class="ui-row-main"><span class="ui-row-title">Sources</span><span class="ui-row-sub">Where the health facts here come from</span></span></button>
        <button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy everything</span><span class="ui-row-sub">Appointments, movements and notes, as text</span></span></button>
        <button class="ui-row" type="button" id="s-over"><span class="ui-row-main"><span class="ui-row-title">I’m no longer pregnant</span><span class="ui-row-sub">Stops the weeks and the reminder, keeps what you saved</span></span></button>
        <button class="ui-row" type="button" id="s-wipe" data-confirm="Your due date, photos, appointments and everything you logged. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
      <p class="ui-footnote" style="padding:14px var(--side) 0">General information from the NHS’s pages on pregnancy, for the UK, and not medical advice. Every pregnancy is different, and your midwife knows you and your baby: ask them about anything that worries you. What you save stays on this phone.</p>
      <div style="height:40px"></div>
    </div></div>
  </section>
</div>

<!-- a week -->
<div class="ui-sheet" id="sh-week" hidden role="dialog" aria-label="A week">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="wk-t"></h2><button class="ui-navbtn strong" type="button" id="wk-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="wk-body"></div></div>
</div>

<!-- no longer pregnant: said once, calmly, and nothing they saved goes -->
<div class="ui-sheet" id="sh-over" hidden role="dialog" aria-label="No longer pregnant">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="ov-cancel">Cancel</button><h2>No longer pregnant</h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p style="margin:4px 0 0;font:500 16px/23px var(--ui-font)">The weeks, the sizes and the daily reminder stop now. Your photos, notes and appointments stay here, and you can change this in Settings.</p>
    <button class="ui-btn block" type="button" id="ov-go" style="margin-top:20px">Stop the weeks</button>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- the due date -->
<div class="ui-sheet" id="sh-due" hidden role="dialog" aria-label="Due date">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="du-cancel">Cancel</button><h2>Due date</h2><button class="ui-navbtn strong" type="button" id="du-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="du-body"></div></div>
</div>

<!-- an appointment -->
<div class="ui-sheet" id="sh-appt" hidden role="dialog" aria-label="Appointment">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="ap-cancel">Cancel</button><h2 id="ap-t">Appointment</h2><button class="ui-navbtn strong" type="button" id="ap-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <span class="pg-lab" style="margin-top:4px">What</span>
    <div class="ui-chips" id="ap-pre"></div>
    <input enterkeyhint="done" class="ui-input" id="ap-what" type="text" maxlength="60" placeholder="Or type what it is" style="margin-top:10px">
    <span class="pg-lab">When</span>
    <div style="display:flex;gap:10px"><input class="ui-input" id="ap-date" type="date" style="flex:1.3"><input class="ui-input" id="ap-time" type="time" style="flex:1"></div>
    <span class="pg-lab">Where</span>
    <input enterkeyhint="done" class="ui-input" id="ap-where" type="text" maxlength="60" placeholder="Hospital, GP surgery, children’s centre">
    <span class="pg-lab">Note</span>
    <input enterkeyhint="done" class="ui-input" id="ap-note" type="text" maxlength="160" placeholder="Bring your notes, a full bladder…">
    <div id="ap-del-w" hidden><button class="ui-btn gray block" type="button" id="ap-del" style="margin-top:18px;color:var(--bad)">Delete</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a name -->
<div class="ui-sheet" id="sh-name" hidden role="dialog" aria-label="A name">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="nm-cancel">Cancel</button><h2>Add a name</h2><button class="ui-navbtn strong" type="button" id="nm-save">Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <input enterkeyhint="done" class="ui-input" id="nm-in" type="text" maxlength="40" placeholder="A name you like" autocomplete="off" style="margin-top:4px">
    <span class="pg-lab">For a</span>
    <div class="ui-seg" id="nm-g"><button type="button" data-v="girl">Girl</button><button type="button" data-v="boy">Boy</button><button type="button" data-v="either" class="on">Either</button></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- the nickname -->
<div class="ui-sheet" id="sh-nick" hidden role="dialog" aria-label="Nickname">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="nk-cancel">Cancel</button><h2>Baby’s nickname</h2><button class="ui-navbtn strong" type="button" id="nk-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-footnote" style="margin:4px 0 12px">What you call your baby for now, like Bean or Peanut. Leave it empty for “your baby”.</p>
    <input enterkeyhint="done" class="ui-input" id="nk-in" type="text" maxlength="20" placeholder="Bean" autocomplete="off">
    <div class="ui-chips" id="nk-pre" style="margin-top:12px"></div>
    <div style="height:18px"></div>
  </div></div>
</div>

<!-- a bump photo -->
<div class="ui-sheet" id="sh-photo" hidden role="dialog" aria-label="Bump photo">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="bp-t"></h2><button class="ui-navbtn strong" type="button" id="bp-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><img class="pg-photo" id="bp-img" alt=""><span class="pg-lab" style="margin-top:14px">How you’re feeling this week</span><textarea class="ui-input" id="bp-note" maxlength="200" rows="3" placeholder="I’m feeling… I’m loving…" style="min-height:76px;resize:none"></textarea><button class="ui-btn gray block" type="button" id="bp-del" style="margin-top:16px;color:var(--bad)">Delete photo</button><div style="height:18px"></div></div></div>
</div>

<!-- where the health facts here come from (22 December 2026). The pages are named in the list below it, and our own page opens them:
     their addresses are in src/lib/sources.ts, never in here -->
<div class="ui-sheet" id="sh-src" hidden role="dialog" aria-label="Sources">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Sources</h2><button class="ui-navbtn strong" type="button" id="src-done">Done</button></div>
  <div class="ui-sheet-body"><p class="ui-footnote ui-pad" id="src-say" style="margin:0 0 12px"></p><div class="ui-list" id="src-list"></div><div style="height:20px"></div></div>
</div>
<script type="application/json" id="ui-sources">
[
{"id":"nhs-pregnancy-weeks","by":"NHS Best Start in Life","title":"Week-by-week guide to pregnancy","for":"How long your baby is, and what happens each week"},
{"id":"nhs-pregnancy-due","by":"NHS","title":"Pregnancy due date calculator","for":"Working out your due date"},
{"id":"nhs-pregnancy-care","by":"NHS","title":"Antenatal (pregnancy) care and appointments","for":"Your appointments and checks"},
{"id":"nhs-pregnancy-scans","by":"NHS","title":"Ultrasound scans in pregnancy","for":"The dating scan and the 20-week scan"},
{"id":"nhs-pregnancy-vitamins","by":"NHS","title":"Pregnancy vitamins and supplements","for":"Folic acid, vitamin D and vitamin A"},
{"id":"nhs-pregnancy-foods","by":"NHS","title":"Foods to avoid in pregnancy","for":"Meat, liver, fish, cheese and caffeine"},
{"id":"nhs-pregnancy-alcohol","by":"NHS","title":"Drinking alcohol while pregnant","for":"Why not to drink"},
{"id":"nhs-pregnancy-exercise","by":"NHS","title":"Exercise in pregnancy","for":"Keeping active"},
{"id":"nhs-pregnancy-sleep","by":"NHS","title":"Tiredness and sleep problems","for":"Going to sleep on your side from 28 weeks"},
{"id":"nhs-pregnancy-sickness","by":"NHS","title":"Vomiting and morning sickness","for":"When it clears up, and what may ease it"},
{"id":"nhs-pregnancy-severe-sickness","by":"NHS","title":"Severe vomiting in pregnancy","for":"When you can’t keep food or drink down"},
{"id":"nhs-pregnancy-vaccines","by":"NHS","title":"Vaccinations in pregnancy","for":"Whooping cough, flu and RSV"},
{"id":"nhs-gestational-diabetes","by":"NHS","title":"Gestational diabetes","for":"The test at 24 to 28 weeks"},
{"id":"nhs-movements","by":"NHS","title":"Your baby’s movements","for":"What to feel, and when to call"},
{"id":"nhs-labour","by":"NHS","title":"Signs that labour has begun","for":"When to call about contractions"},
{"id":"nhs-bleeding","by":"NHS","title":"Vaginal bleeding in pregnancy","for":"When to call"},
{"id":"nhs-pregnancy-stomach","by":"NHS","title":"Stomach pain in pregnancy","for":"When to call"},
{"id":"nhs-pre-eclampsia","by":"NHS","title":"Pre-eclampsia","for":"Headaches, sight and swelling"},
{"id":"nhs-pregnancy-bp","by":"NHS","title":"High blood pressure (hypertension) and pregnancy","for":"140/90 and 160/110"},
{"id":"nhs-pregnancy-itching","by":"NHS","title":"Itching in pregnancy","for":"Itchy palms and soles"},
{"id":"nhs-pregnancy-mental","by":"NHS","title":"Mental health in pregnancy","for":"Feeling low"},
{"id":"nhs-hospital-bag","by":"NHS Best Start in Life","title":"Hospital bag checklist","for":"When to pack it"},
{"id":"nhs-induction","by":"NHS","title":"Inducing labour","for":"After 41 weeks"},
{"id":"nhs-after-birth","by":"NHS","title":"What happens straight after the birth?","for":"Vitamin K"},
{"id":"gov-maternity","by":"GOV.UK","title":"Pregnant employees’ rights","for":"Telling your employer"}
]
<\/script>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'pregnancy:v1', DAY = 864e5, MIN = 6e4;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var pad = function (n) { return ('0' + n).slice(-2); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +(p[2] || 1)); };
  var hm = function (t) { var d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var dayName = function (t) { return new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var longDay = function (k) { return parse(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); };
  var midnight = function (t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  var mmss = function (ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + pad(s % 60); };

  /* ---------- sizes, week by week: the lengths are the NHS's, from its page for each week (head to bottom until 19 weeks, head to
     heel from 20, and none given after 40), checked on 22 December 2026. What each is about the size of is ours. ---------- */
  var SIZE = {
    4: [0.2, 'poppy', 'a poppy seed'], 5: [0.2, 'sesame', 'a sesame seed'], 6: [0.6, 'lentil', 'a lentil'], 7: [1, 'blueberry', 'a blueberry'],
    8: [1.6, 'raspberry', 'a raspberry'], 9: [2.2, 'cherry', 'a cherry'], 10: [3, 'strawberry', 'a strawberry'], 11: [4.1, 'fig', 'a fig'],
    12: [5.4, 'lime', 'a lime'], 13: [7.4, 'lemon', 'a lemon'], 14: [8.5, 'peach', 'a peach'], 15: [10.1, 'apple', 'an apple'],
    16: [11.6, 'avocado', 'an avocado'], 17: [12, 'pear', 'a pear'], 18: [14.2, 'pepper', 'a pepper'], 19: [15.3, 'mango', 'a mango'],
    20: [25.6, 'banana', 'a banana'], 21: [26.7, 'carrot', 'a carrot'], 22: [27.8, 'papaya', 'a papaya'], 23: [28.9, 'grapefruit', 'a grapefruit'],
    24: [30, 'corn', 'a corn on the cob'], 25: [34.6, 'cauliflower', 'a cauliflower'], 26: [35.6, 'lettuce', 'an iceberg lettuce'], 27: [36.6, 'cabbage', 'a cabbage'],
    28: [37.6, 'aubergine', 'an aubergine'], 29: [38.6, 'squash', 'a butternut squash'], 30: [39.9, 'cucumber', 'a cucumber'], 31: [41.1, 'coconut', 'a coconut'],
    32: [42.4, 'pineapple', 'a pineapple'], 33: [43.7, 'melon', 'a cantaloupe melon'], 34: [45, 'honeydew', 'a honeydew melon'], 35: [46.2, 'romaine', 'a romaine lettuce'],
    36: [47.4, 'chard', 'a bunch of chard'], 37: [48.6, 'leek', 'a leek'], 38: [49.8, 'rhubarb', 'a bunch of rhubarb'], 39: [50.7, 'watermelon', 'a small watermelon'],
    40: [51.2, 'pumpkin', 'a pumpkin'], 41: [0, 'pumpkin', 'a big pumpkin'], 42: [0, 'watermelon', 'a big watermelon']
  };
  // what is happening, in our own shorter words, from the NHS's page for that week
  var BABY = {
    4: 'A tiny ball of cells has settled into the lining of your womb.', 5: 'The brain and spinal cord are forming, and a face is starting to take shape.',
    6: 'Arms and legs begin as small buds, and there are dents where the ears will be.', 7: 'The brain grows faster than the rest of the body, so the forehead is large.',
    8: 'The arms are getting longer, and the head is starting to uncurl.', 9: 'There is a little mouth with a tongue, and the bones are starting to form.',
    10: 'The baby makes small, jerky movements, which a scan can pick up.', 11: 'The fingers and toes are separating, with tiny fingernails.',
    12: 'The skeleton is slowly turning from soft tissue to bone.', 13: 'Movements start out random and get more deliberate. Some babies suck their thumb.',
    14: 'The baby swallows a little of the fluid around it, and passes it out again as wee.', 15: 'A soft layer of hair is growing, and the eyes can sense light.',
    16: 'The hands can make fists, and the face pulls expressions, all by chance.', 17: 'Fingernails are growing, and fingerprints with them.',
    18: 'Hearing, swallowing and sucking are all developing, with plenty of wriggling.', 19: 'Adult teeth are starting to grow, lined up behind the first set.',
    20: 'Halfway. From now on the length is from head to heel, so it jumps. A white, creamy layer covers the skin.', 21: 'The baby can hear voices from outside the womb.',
    22: 'Taste buds are developing, and the lungs get some breathing practice.', 23: 'The arms and legs are in proportion with the body now.',
    24: 'Everything is in proportion, only small.', 25: 'A loud noise may make the baby jump, and you might feel it hiccup.',
    26: 'Around now the eyes open for the first time.', 27: 'There is fat under the skin now, so it is less wrinkled.',
    28: 'The heart has slowed to around 140 beats a minute, still much faster than yours.', 29: 'Everything has formed. The next weeks are for growing.',
    30: 'The eyes can focus now.', 31: 'A busy time: turning over, sucking fingers, and getting to know voices.',
    32: 'From here it is mostly about putting on weight.', 33: 'The bones are hardening, but the skull stays soft for the birth.',
    34: 'The baby is curled up, with its legs bent towards its chest.', 35: 'It is a tight fit now, but movements should be as strong and regular as before.',
    36: 'By now the baby could suck, and digest milk.', 37: 'From now on your baby is full term.',
    38: 'Most of the soft hair has gone by now.', 39: 'A tougher layer of skin is growing.',
    40: 'Your due date. It is a squeeze in there, but your baby should still move as it usually does.', 41: 'Your midwife or doctor will check on you both and talk about what comes next.',
    42: 'If labour has not started, you can have extra checks, and talk about being induced.'
  };
  function youLine(w) {
    if (w < 9) return 'You might feel tired, sick or have sore breasts. Keep taking folic acid.';
    if (w < 13) return 'Morning sickness usually clears up by weeks 16 to 20. Rest when you can.';
    if (w < 17) return 'You may have more energy now, and sickness may be easing.';
    if (w < 23) return 'You may feel the first movements, like flutters or bubbles.';
    if (w < 28) return 'Your bump is growing fast. Backache and heartburn are common.';
    if (w < 33) return 'You may feel more tired again, and practice tightenings can start.';
    if (w < 37) return 'Your baby is taking up more room, so you might feel breathless.';
    return 'Watch for the signs of labour, and keep your hospital bag by the door.';
  }
  // What usually happens when, from the NHS's pages (UK), checked on 22 December 2026
  var MILES = [
    { w: 4, to: 12, t: 'Take folic acid', d: 'The NHS says to take 400 micrograms a day until 12 weeks, and 10 micrograms of vitamin D a day from early October to late March. Some people need more folic acid, or vitamin D all year: ask your midwife or GP.', ic: 'pill', c: '#7d6bd6' },
    { w: 6, to: 12, t: 'Your first midwife appointment', d: 'It is usually at 8 to 12 weeks. Contact a midwife or your GP surgery as soon as you know you’re pregnant.', ic: 'calendar', c: '#d9587a' },
    { w: 11, to: 14, t: 'Your dating scan', d: 'Your first scan, between 11 and 14 weeks, works out your due date. Screening tests are usually offered then too: it’s your choice.', ic: 'scan', c: '#2b8fd6' },
    { w: 16, t: 'Midwife appointment', d: 'To talk about any test results and check your blood pressure and pee.', ic: 'heart', c: '#d9587a' },
    { w: 16, to: 32, t: 'Whooping cough vaccine', d: 'Usually at around 20 weeks, and you can have it from 16. The NHS says before 32 weeks protects your baby best.', ic: 'check', c: '#2fae7a' },
    { w: 18, to: 21, t: 'Your 20-week scan', d: 'A detailed scan between 18 and 21 weeks. It checks for 11 physical conditions, and you can choose whether to have it.', ic: 'scan', c: '#2b8fd6' },
    { w: 20, t: 'Ask for your MATB1 form', d: 'From 20 weeks your midwife or GP can give you a MATB1 form, which you need for maternity pay.', ic: 'receipt', c: '#e08a2f' },
    { w: 24, to: 28, t: 'Diabetes test, if offered', d: 'If you have a higher chance of diabetes in pregnancy, you’ll be offered a test between 24 and 28 weeks.', ic: 'drop', c: '#2b8fd6' },
    { w: 25, t: 'Tell your employer', d: 'By 15 weeks before the week your baby is due, tell your employer you’re pregnant and when you’d like your maternity leave to start.', ic: 'briefcase', c: '#e08a2f' },
    { w: 28, t: 'Blood test, and anti-D if you need it', d: 'Your midwife will offer another blood test, and an injection if your baby could be at risk of rhesus disease.', ic: 'drop', c: '#d9587a' },
    { w: 28, t: 'RSV vaccine', d: 'Offered from 28 weeks. It helps protect your baby from a lung infection called bronchiolitis.', ic: 'check', c: '#2fae7a' },
    { w: 32, t: 'Think about your birth plan', d: 'Where you’d like to give birth, pain relief, and who you’d like with you. Talk it through with your midwife.', ic: 'pen', c: '#7d6bd6' },
    { w: 35, to: 37, t: 'Pack your hospital bag', d: 'The NHS suggests having it packed at least 3 weeks before your due date.', ic: 'luggage', c: '#e08a2f' },
    { w: 36, t: 'Midwife check', d: 'Your midwife will check which way your baby is lying.', ic: 'heart', c: '#d9587a' },
    { w: 37, t: 'Full term', d: 'From 37 weeks your baby is full term.', ic: 'star', c: '#f5a623' },
    { w: 40, t: 'Your due date', d: 'Pregnancy normally lasts from 37 to 42 weeks.', ic: 'gift', c: '#d9587a' },
    { w: 41, t: 'Membrane sweep and induction', d: 'If labour hasn’t started by 41 weeks, you’ll be offered induction, and a membrane sweep first. It’s your choice.', ic: 'heart', c: '#d9587a' }
  ];
  // when to call, as the NHS has it on its pages about each of these (Sources)
  var CALL = '<b>Call your midwife or maternity unit straight away if</b>you’re bleeding, your waters break, your baby is moving less than usual, you have a very bad headache, trouble with your sight or sudden swelling, tummy pain that is severe or doesn’t go away, or very itchy palms or soles. The NHS says not to wait until the next day. If you can’t reach them, call 111. In an emergency, call 999. Outside the UK, call your local emergency number.';

  /* ---------- our own drawings of fruit and veg ---------- */
  var gid = 0;
  function art(key, live) {
    var n = ++gid, g = function (id, a, b) { return '<radialGradient id="' + id + n + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>'; };
    var L = function (id) { return 'url(#' + id + n + ')'; };
    var shadow = '<ellipse cx="60" cy="108" rx="34" ry="5" fill="#2d1b26" opacity=".08"/>';
    var hi = function (x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity=".45" transform="rotate(-25 ' + x + ' ' + y + ')"/>'; };
    var leaf = function (x, y, r, c) { return '<path d="M' + x + ' ' + y + 'c8-12 22-14 30-10-6 10-18 16-30 10z" fill="' + (c || '#4caf50') + '" transform="rotate(' + r + ' ' + x + ' ' + y + ')"/>'; };
    var stem = function (x, y, h, c) { return '<path d="M' + x + ' ' + y + 'c1-' + h / 2 + ' 3-' + h + ' 6-' + h + '" stroke="' + (c || '#6b4a2b') + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>'; };
    var lens = function (inner) { return '<circle cx="54" cy="54" r="34" fill="#fff" stroke="color-mix(in srgb, var(--accent) 40%, #ccc)" stroke-width="4"/><path d="M78 78l20 20" stroke="color-mix(in srgb, var(--accent) 55%, #999)" stroke-width="8" stroke-linecap="round"/>' + inner + '<ellipse cx="44" cy="40" rx="10" ry="5" fill="#fff" opacity=".7" transform="rotate(-35 44 40)"/>'; };
    var d = '', defs = '';
    switch (key) {
      case 'poppy': d = lens('<circle cx="54" cy="54" r="2.6" fill="#2d2533"/>'); break;
      case 'sesame': d = lens('<ellipse cx="54" cy="54" rx="2.6" ry="4" fill="#e6cf9c" stroke="#b9975a" stroke-width="1"/>'); break;
      case 'lentil': d = lens('<ellipse cx="54" cy="54" rx="6" ry="5" fill="#e88b43"/><ellipse cx="52.5" cy="52.5" rx="2" ry="1.4" fill="#fff" opacity=".5"/>'); break;
      case 'blueberry': defs = g('a', '#8fa0f0', '#3b4a9e'); d = shadow + '<circle cx="60" cy="64" r="28" fill="' + L('a') + '"/><path d="M52 40l8-6 8 6-3 7h-10z" fill="#2a3470"/>' + hi(50, 56, 8, 4); break;
      case 'raspberry': defs = g('a', '#ff7a95', '#b81d44'); d = shadow; [[48, 50], [60, 47], [72, 50], [43, 62], [55, 60], [67, 60], [78, 62], [48, 73], [60, 72], [72, 73], [54, 84], [66, 84], [60, 94]].forEach(function (p) { d += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8.5" fill="' + L('a') + '"/><circle cx="' + (p[0] - 2.5) + '" cy="' + (p[1] - 2.5) + '" r="2" fill="#fff" opacity=".45"/>'; }); d += '<path d="M46 40c6 6 22 6 28 0-4-8-24-8-28 0z" fill="#4caf50"/>'; break;
      case 'cherry': defs = g('a', '#ff6b7d', '#9e1028'); d = shadow + stem(58, 44, 30, '#5a7a2f') + leaf(62, 18, 20, '#6abf4b') + '<circle cx="58" cy="70" r="26" fill="' + L('a') + '"/>' + hi(48, 62, 8, 4); break;
      case 'strawberry': defs = g('a', '#ff6b6b', '#c81d3a'); d = shadow + '<path d="M60 102C36 88 28 66 34 52c6-12 46-12 52 0 6 14-2 36-26 50z" fill="' + L('a') + '"/>'; [[46, 62], [60, 58], [74, 62], [52, 74], [68, 74], [60, 86], [44, 76], [76, 76]].forEach(function (p) { d += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.6" ry="2.4" fill="#ffe07a"/>'; }); d += '<path d="M40 50c8 0 12-6 20-12 8 6 12 12 20 12-6 6-14 6-20 2-6 4-14 4-20-2z" fill="#3fa34d"/>'; break;
      case 'fig': defs = g('a', '#b77fbd', '#5a2a5e'); d = shadow + '<path d="M60 30c6 0 6 8 10 14 14 18 20 34 10 48-8 12-32 12-40 0-10-14-4-30 10-48 4-6 4-14 10-14z" fill="' + L('a') + '"/>' + stem(60, 30, 10, '#6b4a2b') + hi(50, 64, 7, 4); break;
      case 'lime': defs = g('a', '#b9ef7a', '#4f9a2c'); d = shadow + '<ellipse cx="60" cy="66" rx="34" ry="28" fill="' + L('a') + '"/><circle cx="95" cy="66" r="3" fill="#4f9a2c"/>' + hi(48, 56, 10, 5); break;
      case 'lemon': defs = g('a', '#fff08a', '#f2b705'); d = shadow + '<ellipse cx="60" cy="66" rx="38" ry="28" fill="' + L('a') + '" transform="rotate(-12 60 66)"/><path d="M95 56l6-3-2 7z" fill="#e0a800"/>' + hi(46, 56, 11, 5) + leaf(28, 50, -150, '#5cae3e'); break;
      case 'peach': defs = g('a', '#ffd3a1', '#f2785c'); d = shadow + '<circle cx="60" cy="68" r="32" fill="' + L('a') + '"/><path d="M60 38c-6 12-6 40 0 62" stroke="#e3634a" stroke-width="2.5" fill="none" opacity=".5"/>' + leaf(60, 38, -30, '#5cae3e') + hi(46, 58, 9, 5); break;
      case 'apple': defs = g('a', '#ff8a7a', '#c8233a'); d = shadow + '<path d="M60 44c-10-8-34-6-36 18-2 22 14 40 26 40 4 0 6-2 10-2s6 2 10 2c12 0 28-18 26-40-2-24-26-26-36-18z" fill="' + L('a') + '"/>' + stem(59, 46, 16) + leaf(62, 32, -10, '#5cae3e') + hi(42, 62, 8, 5); break;
      case 'avocado': defs = g('a', '#5f8a3a', '#2f4f1c') + g('b', '#f0f4a0', '#b9d36a'); d = shadow + '<path d="M60 22c14 0 18 18 24 34 8 20 6 46-24 46S28 76 36 56c6-16 10-34 24-34z" fill="' + L('a') + '"/><path d="M60 30c10 0 13 14 18 28 6 16 4 36-18 36S36 74 42 58c5-14 8-28 18-28z" fill="' + L('b') + '"/><circle cx="60" cy="72" r="13" fill="#8a5a33"/><circle cx="56" cy="68" r="3.5" fill="#fff" opacity=".35"/>'; break;
      case 'pear': defs = g('a', '#e6f08a', '#9bb73a'); d = shadow + '<path d="M60 30c8 0 10 10 12 18 2 10 16 18 16 34 0 14-12 22-28 22s-28-8-28-22c0-16 14-24 16-34 2-8 4-18 12-18z" fill="' + L('a') + '"/>' + stem(60, 32, 12) + leaf(63, 22, -20, '#5cae3e') + hi(48, 76, 7, 5); break;
      case 'pepper': defs = g('a', '#ff7a5c', '#c8231f'); d = shadow + '<path d="M60 40c-10-4-30-2-30 20 0 20 10 40 20 42 6 1 8-4 10-4s4 5 10 4c10-2 20-22 20-42 0-22-20-24-30-20z" fill="' + L('a') + '"/><path d="M54 40c0-8 6-10 8-16" stroke="#3f8a2e" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M48 42c8-4 16-4 24 0" stroke="#3f8a2e" stroke-width="5" fill="none" stroke-linecap="round"/>' + hi(44, 60, 6, 9); break;
      case 'mango': defs = g('a', '#ffe07a', '#f2603d'); d = shadow + '<path d="M38 46c14-18 50-14 52 12 2 26-18 44-36 42-18-2-30-30-16-54z" fill="' + L('a') + '"/>' + leaf(62, 34, -40, '#4caf50') + hi(50, 58, 9, 5); break;
      case 'banana': defs = g('a', '#fff08a', '#f5b82e'); d = shadow + '<path d="M24 40c4 30 24 52 58 50 10 0 16-4 16-8-26 4-50-12-60-46-2-6-14-4-14 4z" fill="' + L('a') + '"/><path d="M22 40c0-4 4-6 8-5" stroke="#6b4a2b" stroke-width="5" stroke-linecap="round"/><circle cx="97" cy="83" r="3" fill="#6b4a2b"/>'; break;
      case 'carrot': defs = g('a', '#ffb05c', '#e8641c'); d = shadow + '<path d="M44 34c10-4 26 0 28 8L64 100c-2 4-6 4-7 0L42 44c-1-4 0-8 2-10z" fill="' + L('a') + '" transform="rotate(14 60 66)"/><path d="M52 34c-6-12-14-14-18-10M58 32c0-14 4-20 10-20M62 34c6-10 14-12 20-8" stroke="#3fa34d" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(14 60 66)"/>'; break;
      case 'papaya': defs = g('a', '#ffd27a', '#e87b2a'); d = shadow + '<ellipse cx="60" cy="66" rx="24" ry="38" fill="' + L('a') + '" transform="rotate(-30 60 66)"/><path d="M40 52c10-10 30-14 40-8" stroke="#8fbf4a" stroke-width="4" fill="none" opacity=".5"/>' + hi(48, 56, 7, 12); break;
      case 'grapefruit': defs = g('a', '#ffc59e', '#f26d5b'); d = shadow + '<circle cx="60" cy="66" r="36" fill="' + L('a') + '"/>' + hi(46, 52, 11, 6); break;
      case 'corn': defs = g('a', '#ffe27a', '#f0b429'); d = shadow + '<g transform="rotate(-28 60 64)"><path d="M44 34c-6 18-6 44 16 60 22-16 22-42 16-60-6-10-26-10-32 0z" fill="' + L('a') + '"/>'; for (var r = 0; r < 6; r++) for (var c = 0; c < 4; c++) d += '<circle cx="' + (50 + c * 7) + '" cy="' + (38 + r * 9) + '" r="2.4" fill="#fff" opacity=".35"/>'; d += '<path d="M60 98C40 86 34 66 38 50c8 16 14 30 22 48zM60 98c20-12 26-32 22-48-8 16-14 30-22 48z" fill="#5cae3e"/></g>'; break;
      case 'cauliflower': d = shadow + '<path d="M22 74c4-16 20-20 38-20s34 4 38 20c-8 18-28 24-38 24S30 92 22 74z" fill="#5cae3e"/>'; [[44, 56], [60, 50], [76, 56], [50, 66], [70, 66], [60, 60], [40, 66], [80, 66]].forEach(function (p) { d += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="#fbf6e4" stroke="#e8dfc0" stroke-width="1.5"/>'; }); break;
      case 'lettuce': defs = g('a', '#c9ef8a', '#5cae3e'); d = shadow + '<circle cx="60" cy="66" r="36" fill="' + L('a') + '"/><path d="M30 60c10-14 50-14 60 0M34 74c10-10 42-10 52 0M60 34c-6 20-6 44 0 66" stroke="#fff" stroke-width="2.5" fill="none" opacity=".45"/>'; break;
      case 'cabbage': defs = g('a', '#d9f2b0', '#7dbb52'); d = shadow + '<circle cx="60" cy="66" r="36" fill="' + L('a') + '"/><path d="M60 32c-14 16-14 52 0 68M60 32c14 16 14 52 0 68M28 64c16 6 48 6 64 0" stroke="#5f9e3a" stroke-width="2" fill="none" opacity=".55"/>' + hi(46, 50, 10, 5); break;
      case 'aubergine': defs = g('a', '#9a6ad6', '#3d1f5e'); d = shadow + '<path d="M78 34c10 6 14 20 6 34-10 20-30 36-46 30-10-4-10-18 2-28 12-10 18-20 22-30 4-8 10-10 16-6z" fill="' + L('a') + '"/><path d="M72 30c4-6 12-8 16-4-2 8-8 10-14 10z" fill="#3fa34d"/><path d="M82 30c2-6 6-10 10-10" stroke="#3fa34d" stroke-width="4" stroke-linecap="round"/>' + hi(56, 70, 10, 4); break;
      case 'squash': defs = g('a', '#ffe0a3', '#e8a44c'); d = shadow + '<path d="M54 30c8-2 14 2 14 12 0 12 22 20 22 40 0 16-14 22-30 22s-30-6-30-22c0-18 20-26 20-40 0-8 0-10 4-12z" fill="' + L('a') + '"/>' + stem(60, 32, 10, '#8a6a3a') + hi(46, 80, 8, 6); break;
      case 'cucumber': defs = g('a', '#7fc96a', '#2f6e2a'); d = shadow + '<rect x="22" y="54" width="76" height="26" rx="13" fill="' + L('a') + '" transform="rotate(-24 60 66)"/>'; [[38, 74], [52, 66], [66, 60], [80, 54], [46, 80], [72, 66]].forEach(function (p) { d += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#d9f2b0"/>'; }); break;
      case 'coconut': defs = g('a', '#a5774f', '#5a3a22'); d = shadow + '<circle cx="60" cy="66" r="34" fill="' + L('a') + '"/><path d="M34 52c10-4 20 4 30 0M40 80c12 2 24-6 38-2M30 66c14 4 30-4 58 2" stroke="#3d2716" stroke-width="2" fill="none" opacity=".45"/><circle cx="54" cy="48" r="3" fill="#2e1d10"/><circle cx="64" cy="48" r="3" fill="#2e1d10"/><circle cx="59" cy="56" r="3" fill="#2e1d10"/>'; break;
      case 'pineapple': defs = g('a', '#ffd25c', '#e0902a'); d = shadow + '<ellipse cx="60" cy="74" rx="26" ry="30" fill="' + L('a') + '"/><path d="M38 60l44 30M38 76l38 26M46 50l38 26M82 60L38 90M82 76L44 102M74 50L36 76" stroke="#b86a14" stroke-width="1.6" opacity=".45"/><path d="M60 46c-8-8-14-20-10-30 6 6 8 14 10 22 2-10 4-18 10-22 2 10-2 22-10 30zM60 46c-12-4-20-10-22-18 8 2 16 6 22 14 6-8 14-12 22-14-2 8-10 14-22 18z" fill="#3fa34d"/>'; break;
      case 'melon': defs = g('a', '#ffd9a8', '#d9a066'); d = shadow + '<circle cx="60" cy="66" r="36" fill="' + L('a') + '"/><path d="M30 50l60 32M28 70l50 26M40 36l52 30M90 50L30 82M92 70L44 96M80 36L28 66" stroke="#fff6e3" stroke-width="2" opacity=".6"/>'; break;
      case 'honeydew': defs = g('a', '#eaf7c4', '#a8d67a'); d = shadow + '<ellipse cx="60" cy="66" rx="38" ry="34" fill="' + L('a') + '"/>' + hi(46, 52, 12, 6); break;
      case 'romaine': d = shadow + '<g transform="rotate(-18 60 64)"><path d="M48 104c-14-20-16-60 0-80 6 20 8 56 0 80z" fill="#7dc35a"/><path d="M60 104c-10-26-10-64 0-86 10 22 10 60 0 86z" fill="#9bd86f"/><path d="M72 104c14-20 16-60 0-80-6 20-8 56 0 80z" fill="#6ab44a"/><path d="M60 100V30" stroke="#e8f5c8" stroke-width="3"/></g>'; break;
      case 'chard': d = shadow + '<g transform="rotate(-10 60 64)"><path d="M48 104L50 60M60 104V54M72 104l-2-44" stroke-width="6" stroke-linecap="round" stroke="#e8455a"/><path d="M60 104V54" stroke="#f5b82e" stroke-width="6" stroke-linecap="round"/><ellipse cx="46" cy="46" rx="14" ry="22" fill="#3f8a3a" transform="rotate(-20 46 46)"/><ellipse cx="60" cy="38" rx="14" ry="24" fill="#4fa24a"/><ellipse cx="74" cy="46" rx="14" ry="22" fill="#3f8a3a" transform="rotate(20 74 46)"/></g>'; break;
      case 'leek': d = shadow + '<g transform="rotate(-30 60 64)"><rect x="52" y="54" width="16" height="50" rx="8" fill="#f3f7e6"/><rect x="52" y="54" width="16" height="16" fill="#c9e59a"/><path d="M52 58c-10-16-8-30-2-44 4 14 6 30 6 44zM68 58c10-16 8-30 2-44-4 14-6 30-6 44zM58 58c-2-18 0-32 4-46 4 14 4 30 2 46z" fill="#3f8a3a"/><path d="M54 104h12" stroke="#d9cfb0" stroke-width="3" stroke-linecap="round"/></g>'; break;
      case 'rhubarb': d = shadow + '<g transform="rotate(-12 60 64)"><path d="M46 104l4-48M58 104V52M70 104l-2-48" stroke="#e0445a" stroke-width="7" stroke-linecap="round"/><path d="M50 56c-16-6-22-22-14-32 10 4 16 18 14 32zM58 52c-6-14 0-30 12-32 4 12-2 26-12 32zM68 56c10-12 24-14 30-6-8 8-20 10-30 6z" fill="#4fa24a"/></g>'; break;
      case 'watermelon': defs = g('a', '#7fd06a', '#2f7a2a'); d = shadow + '<ellipse cx="60" cy="66" rx="42" ry="34" fill="' + L('a') + '"/><path d="M26 56c12 4 18 20 14 32M44 36c10 10 12 36 4 62M64 32c8 12 8 46 0 68M84 38c6 12 4 40-6 58M96 54c4 10 2 24-8 32" stroke="#1f5a1c" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/>' + hi(42, 48, 12, 5); break;
      case 'pumpkin': defs = g('a', '#ffb35c', '#e0661c'); d = shadow + '<ellipse cx="40" cy="70" rx="20" ry="30" fill="' + L('a') + '"/><ellipse cx="80" cy="70" rx="20" ry="30" fill="' + L('a') + '"/><ellipse cx="60" cy="70" rx="22" ry="32" fill="' + L('a') + '"/><path d="M60 40c0-8 2-12 8-16" stroke="#5a7a2f" stroke-width="6" fill="none" stroke-linecap="round"/>' + hi(54, 56, 6, 10); break;
      default: d = '<circle cx="60" cy="64" r="30" fill="var(--accent)"/>';
    }
    if (live && d.indexOf(shadow) === 0) d = shadow + '<g class="ui-bob">' + d.slice(shadow.length) + '</g>';
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><defs>' + defs + '</defs>' + d + '</svg>';
  }

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S;
  if (!S || typeof S !== 'object') S = {};
  S.due = typeof S.due === 'string' ? S.due : null; S.nick = S.nick || ''; S.units = S.units || 'metric';
  ['mov', 'con', 'bumps', 'appts', 'own', 'ask', 'names'].forEach(function (k) { if (!Array.isArray(S[k])) S[k] = []; });
  S.bag = S.bag && typeof S.bag === 'object' ? S.bag : {};
  S.feel = S.feel && typeof S.feel === 'object' ? S.feel : {}; S.bp = Array.isArray(S.bp) ? S.bp : []; S.vit = S.vit && typeof S.vit === 'object' ? S.vit : {}; S.plan = S.plan && typeof S.plan === 'object' ? S.plan : {}; S.tipN = S.tipN || 0;
  S.over = typeof S.over === 'string' ? S.over : null; // the day they said they are no longer pregnant (our own page stops the daily reminder when it sees this: src/lib/alerts.ts)
  var save = function () { UI.store.set(KEY, S); };
  if (fresh && root.getAttribute('data-demo') === '1') { demo(); save(); }
  function demo() {
    var now = Date.now(), today = midnight(now);
    S.due = ymd(new Date(today + 109 * DAY)); S.nick = 'Bean';
    for (var d = 6; d >= 1; d--) { var s = today - d * DAY + (19 + (d % 3)) * 36e5 + d * 7 * MIN, n = 10 + (d * 3) % 5; S.mov.push({ id: uid(), s: s, e: s + (22 + d * 4) * MIN, n: n }); }
    S.appts.push({ id: uid(), t: today - 30 * DAY + 10.5 * 36e5, what: '20-week scan', where: 'St Mary’s Hospital', note: '' });
    S.appts.push({ id: uid(), t: today + 9 * DAY + 14 * 36e5, what: 'Midwife check', where: 'Elm Road Surgery', note: 'Bring your notes' });
    S.appts.push({ id: uid(), t: today + 23 * DAY + 9.75 * 36e5, what: 'Antenatal class', where: 'Children’s centre', note: '' });
    ['plan', 'gown', 'snacks', 'charger', 'pads', 'vests', 'hat', 'carseat'].forEach(function (k) { S.bag[k] = true; });
    S.ask.push({ id: uid(), text: 'Is it normal to feel so out of breath on the stairs?', done: false }, { id: uid(), text: 'Can I still swim at the leisure centre?', done: true }, { id: uid(), text: 'When should I start my maternity leave?', done: false });
    [[1, ['tired', 'back'], 'Slept badly'], [2, ['heartburn'], ''], [4, ['tired', 'swelling'], 'Ankles puffy by the evening'], [6, ['back'], '']].forEach(function (f) { S.feel[ymd(new Date(today - f[0] * DAY))] = { s: f[1], note: f[2] }; });
    S.bp.push({ id: uid(), t: today - 30 * DAY + 10.6 * 36e5, s: 112, d: 70 }, { id: uid(), t: today - 9 * DAY + 9 * 36e5, s: 118, d: 74 });
    for (var v = 1; v <= 9; v++) S.vit[ymd(new Date(today - v * DAY))] = ['vitd'];
    S.plan = { where: ['mlu'], relax: ['move', 'music', 'ball'], pain: ['gas', 'water', 'see'], partner: 'Sam' };
    [[16, .12, 59, ''], [20, .42, 31, 'A stranger asked when I was due'], [23, .68, 10, '']].forEach(function (x) { S.bumps.push({ id: uid(), t: today - x[2] * DAY + 9 * 36e5, wk: x[0], img: bumpUrl(x[1]), note: x[3] }); });
    S.names.push({ id: uid(), name: 'Isla', g: 'girl', fav: true }, { id: uid(), name: 'Arlo', g: 'boy', fav: false }, { id: uid(), name: 'Rowan', g: 'either', fav: true }, { id: uid(), name: 'Maeve', g: 'girl', fav: false });
  }

  /* ---------- reading the dates ---------- */
  function info() {
    if (!S.due || S.over) return null;
    var due = parse(S.due).getTime(), start = due - 280 * DAY, days = Math.floor((midnight(Date.now()) - start) / DAY);
    var w = Math.floor(days / 7), d = days - w * 7, left = Math.round((due - midnight(Date.now())) / DAY);
    return { days: days, w: w, d: d, left: left, due: due, cw: Math.max(4, Math.min(42, w)), tri: w < 13 ? 1 : w < 27 ? 2 : 3 };
  }
  var name = function () { return S.nick ? S.nick : 'your baby'; };
  var Name = function () { return S.nick ? S.nick : 'Your baby'; };
  function len(cm) { if (S.units === 'imperial') { var i = cm / 2.54; return (i < 10 ? Math.round(i * 10) / 10 : Math.round(i)) + ' in'; } return (cm < 10 ? Math.round(cm * 10) / 10 : Math.round(cm)) + ' cm'; }
  var weekText = function (I) { return I.w + (I.w === 1 ? ' week' : ' weeks') + (I.d ? ', ' + I.d + (I.d === 1 ? ' day' : ' days') : ''); };
  function milesAt(w) { return MILES.filter(function (m) { return w >= m.w && w <= (m.to || m.w); }); }
  function nextMiles(w) { return MILES.filter(function (m) { return (m.to || m.w) >= w; }).sort(function (a, b) { return a.w - b.w; }); }

  /* ---------- today ---------- */
  var timer = null;
  function renderHome() {
    $('#home-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var I = info(), b = $('#home-body');
    $$('.ui-tabbar').forEach(function (n) { n.hidden = !!S.over; }); $('#home').classList.toggle('has-tabbar', !S.over); $('#app').classList.toggle('pg-ended', !!S.over); $('#home .ui-largetitle').textContent = S.over ? 'Your diary' : 'Today';
    if (S.over) { overHome(b); return; }
    if (!I) { b.innerHTML = firstHtml(); wireFirst(); return; }
    var sz = SIZE[I.cw], prog = Math.max(0, Math.min(1, I.days / 280));
    var h = '<div class="pg-hero"><span class="pg-tri">' + ['1st', '2nd', '3rd'][I.tri - 1] + ' trimester</span>' +
      '<div class="pg-hero-art">' + art(sz[1], true) + '</div>' +
      '<div class="pg-wk"><b>' + (I.w < 4 ? 'Early days' : I.w > 42 ? '42 weeks +' : 'Week ' + I.w) + '</b><span>' + esc(Name()) + ' is about the size of ' + sz[2] + '</span><small>' + (I.w >= 0 ? weekText(I) + ' pregnant' : '') + '</small></div>' +
      (sz[0] ? '<div class="pg-sizes"><div><b>' + len(sz[0]) + '</b><span>' + (I.cw < 20 ? 'head to bottom' : 'head to heel') + ', on average</span></div></div>' : '') + '</div>';
    h += '<div class="pg-track"><div class="pg-track-bar"><i style="width:' + (prog * 100).toFixed(1) + '%"></i><em style="left:' + (13 / 40 * 100) + '%"></em><em style="left:' + (27 / 40 * 100) + '%"></em></div>' +
      '<div class="pg-track-lab"><span>' + (I.left > 0 ? '<b>' + I.left + '</b> ' + (I.left === 1 ? 'day' : 'days') + ' to go' : I.left === 0 ? '<b>Today’s the day</b>' : '<b>' + (-I.left) + '</b> days past your due date') + '</span><span>Due ' + longDay(S.due) + '</span></div></div>';
    h += '<div class="pg-sec"><div class="pg-sh"><h2>This week</h2><button type="button" id="home-wk">Week ' + I.cw + '</button></div><div class="pg-say">' +
      '<div><span class="ic" style="--dc:var(--accent)">' + icon('heart') + '</span><span><b>' + esc(Name()) + '</b><p>' + esc(BABY[I.cw]) + '</p></span></div>' +
      '<div><span class="ic" style="--dc:#e08a2f">' + icon('person') + '</span><span><b>You</b><p>' + esc(youLine(I.cw)) + '</p></span></div></div></div>';
    var up = nextMiles(I.w).slice(0, 3), appts = S.appts.filter(function (a) { return a.t >= Date.now() - 2 * 36e5; }).sort(function (a, b) { return a.t - b.t; }).slice(0, 2);
    h += '<div class="pg-sec"><div class="pg-sh"><h2>Coming up</h2></div><div class="pg-list">';
    appts.forEach(function (a) { h += '<button class="pg-row" type="button" data-appt="' + a.id + '"><span class="ic" style="--dc:#2b8fd6">' + icon('calendar') + '</span><span class="m"><b>' + esc(a.what) + '</b><small>' + esc(dayName(a.t) + ', ' + hm(a.t) + (a.where ? ' · ' + a.where : '')) + '</small></span><span class="v soon">' + inDays(a.t) + '</span></button>'; });
    up.forEach(function (m) { h += '<button class="pg-row" type="button" data-wk="' + Math.max(4, m.w) + '"><span class="ic" style="--dc:' + m.c + '">' + icon(m.ic) + '</span><span class="m"><b>' + esc(m.t) + '</b><small>' + (m.to ? 'Weeks ' + m.w + ' to ' + m.to : 'Week ' + m.w) + '</small></span><span class="v' + (m.w <= I.w ? ' soon' : '') + '">' + (m.w <= I.w ? 'Now' : 'In ' + (m.w - I.w) + (m.w - I.w === 1 ? ' week' : ' weeks')) + '</span></button>'; });
    if (!appts.length && !up.length) h += '<div class="pg-none">Nothing more planned. Your midwife will guide you from here.</div>';
    h += '</div></div>';
    h += tipHtml(I);
    h += '<div class="pg-sec"><div class="pg-sh"><h2>Tools</h2></div><div class="pg-tools">' + TOOLS.filter(function (t) { return UI.on(t.part || t.id); }).slice(0, 4).map(function (t) { return '<button class="pg-tool" type="button" data-tool="' + t.id + '"><span class="ic" style="--dc:' + t.c + '">' + icon(t.ic) + '</span>' + esc(t.short) + '</button>'; }).join('') + '</div></div>';
    b.innerHTML = h;
    $('#home-wk').onclick = function () { openWeek(I.cw); };
    var tn = $('#tip-next'); if (tn) tn.onclick = function () { S.tipN = (S.tipN || 0) + 1; save(); var t = tipFor(I); $('#tip-txt').textContent = t; };
    $$('#home-body [data-wk]').forEach(function (x) { x.onclick = function () { openWeek(+x.getAttribute('data-wk')); }; });
    $$('#home-body [data-appt]').forEach(function (x) { x.onclick = function () { openAppt(S.appts.filter(function (a) { return a.id === x.getAttribute('data-appt'); })[0]); }; });
    $$('#home-body [data-tool]').forEach(function (x) { x.onclick = function () { openTool(x.getAttribute('data-tool')); }; });
  }
  /* No longer pregnant: no weeks, no sizes, nothing coming up. What they saved, somebody to talk to, and a way back in Settings. */
  function overHome(b) {
    var has = { bump: S.bumps.length, appt: S.appts.length, health: Object.keys(S.feel).some(function (k) { return k < ymd() && S.feel[k] && S.feel[k].s && S.feel[k].s.length; }), ask: S.ask.length, names: S.names.length, mov: S.mov.length }, kept = TOOLS.filter(function (t) { return has[t.id]; });
    var call = function (link, no, who, when) { return '<a class="pg-row" ' + link + '><span class="m"><b>' + who + '</b><small>' + when + '</small></span><span class="v" style="color:var(--accent)">' + no + '</span></a>'; };
    b.innerHTML = '<div class="pg-sec"><p style="margin:0;padding:0 var(--side);font:500 17px/25px var(--ui-font)">The weeks have stopped, and so has the daily reminder. If you have lost your baby, we are so sorry. Many people find it helps to talk to somebody, whenever that is right for them.</p></div>' +
      '<div class="pg-sec"><div class="pg-sh"><h2>Someone to talk to</h2></div><div class="pg-list">' + call('href="tel:03030036464"', '0303 003 6464', 'Miscarriage Association', 'Weekdays from 9am') + call('href="tel:08000147800"', '0800 0147 800', 'Tommy’s midwives', 'Weekdays, 9am to 5pm') + '</div></div>' +
      (kept.length ? '<div class="pg-sec"><div class="pg-sh"><h2>What you saved</h2></div><div class="pg-list">' + kept.map(function (t) { return '<button class="pg-row" type="button" data-tool="' + t.id + '"><span class="ic" style="--dc:' + t.c + '">' + icon(t.ic) + '</span><span class="m"><b>' + esc(t.name) + '</b></span><span class="chev">' + icon('forward') + '</span></button>'; }).join('') + '</div></div>' : '');
    $$('#home-body [data-tool]').forEach(function (x) { x.onclick = function () { openTool(x.getAttribute('data-tool')); }; });
  }
  function inDays(t) { var n = Math.round((midnight(t) - midnight(Date.now())) / DAY); return n <= 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; }

  /* ---------- the first open: when is the baby due? ---------- */
  var DU = { how: 'due', v: '' };
  function dueForm(pre) {
    return '<div class="ui-seg" id="' + pre + '-how"><button type="button" data-v="due"' + (DU.how === 'due' ? ' class="on"' : '') + '>I know my due date</button><button type="button" data-v="lmp"' + (DU.how === 'lmp' ? ' class="on"' : '') + '>My last period</button></div>' +
      '<span class="pg-lab" id="' + pre + '-lab">' + (DU.how === 'due' ? 'Your due date' : 'The first day of your last period') + '</span><input class="ui-input" id="' + pre + '-date" type="date" value="' + esc(DU.v) + '"><div class="pg-calc" id="' + pre + '-calc" hidden></div>';
  }
  function dueFrom() {
    if (!DU.v) return null;
    var t = parse(DU.v).getTime(); if (!isFinite(t)) return null;
    var due = DU.how === 'due' ? t : t + 280 * DAY, now = midnight(Date.now());
    if (due < now - 21 * DAY || due > now + 300 * DAY) return { bad: DU.how === 'due' ? 'That date is too far away for a due date.' : 'That doesn’t look right for a last period. Check the date, or use your due date.' };
    return { due: ymd(new Date(due)) };
  }
  function paintCalc(pre) {
    var c = $('#' + pre + '-calc'), r = dueFrom(); if (!c) return;
    if (!r) { c.hidden = true; return; }
    c.hidden = false;
    if (r.bad) { c.innerHTML = esc(r.bad); return; }
    var start = parse(r.due).getTime() - 280 * DAY, days = Math.floor((midnight(Date.now()) - start) / DAY), w = Math.floor(days / 7), d = days - w * 7;
    c.innerHTML = (days >= 0 ? 'You’re <b>' + w + (w === 1 ? ' week' : ' weeks') + (d ? ', ' + d + (d === 1 ? ' day' : ' days') : '') + '</b> pregnant today, ' : '') + 'due <b>' + longDay(r.due) + '</b>.' + (DU.how === 'lmp' ? ' An estimate: 40 weeks from that day. Your dating scan may change it.' : '');
  }
  function wireForm(pre) {
    $$('#' + pre + '-how [data-v]').forEach(function (bt) { bt.onclick = function () { DU.how = bt.getAttribute('data-v'); $$('#' + pre + '-how [data-v]').forEach(function (x) { x.classList.toggle('on', x === bt); }); $('#' + pre + '-lab').textContent = DU.how === 'due' ? 'Your due date' : 'The first day of your last period'; paintCalc(pre); }; });
    $('#' + pre + '-date').addEventListener('input', function () { DU.v = this.value; paintCalc(pre); });
    paintCalc(pre);
  }
  function firstHtml() {
    return '<div class="pg-first"><div class="art">' + art('peach', true) + '</div><h2>When is your baby due?</h2><p>Then you’ll see your baby grow, week by week.</p>' + dueForm('f') + '<button class="ui-btn block" type="button" id="f-go" style="margin-top:16px">Start</button></div>' +
      '<div class="pg-sec"><div class="pg-sh"><h2>Tools you can use now</h2></div><div class="pg-tools">' + TOOLS.filter(function (t) { return UI.on(t.id); }).slice(0, 4).map(function (t) { return '<button class="pg-tool" type="button" data-tool="' + t.id + '"><span class="ic" style="--dc:' + t.c + '">' + icon(t.ic) + '</span>' + esc(t.short) + '</button>'; }).join('') + '</div></div>';
  }
  function wireFirst() {
    wireForm('f');
    $('#f-go').onclick = function () { var r = dueFrom(); if (!r) { UI.need('#f-date', 'Pick a date'); return; } if (r.bad) { UI.need('#f-date', r.bad); return; } S.due = r.due; save(); renderHome(); UI.toast('Due ' + longDay(S.due)); };
    $$('#home-body [data-tool]').forEach(function (x) { x.onclick = function () { openTool(x.getAttribute('data-tool')); }; });
  }

  /* ---------- the weeks ---------- */
  function renderWeeks() {
    var I = info(), html = '', tri = 0;
    $('#weeks-sub').textContent = I ? 'You’re in week ' + I.cw + ' of 40' : 'From week 4 to your due date';
    for (var w = 4; w <= 42; w++) {
      var t = w < 13 ? 1 : w < 27 ? 2 : 3;
      if (t !== tri) { tri = t; html += '<div class="pg-trihead">' + ['First', 'Second', 'Third'][t - 1] + ' trimester</div>'; }
      var sz = SIZE[w], ms = milesAt(w), now = I && I.cw === w, past = I && w < I.cw;
      html += '<button class="pg-wrow' + (now ? ' now' : past ? ' past' : '') + '" type="button" data-w="' + w + '"><span class="a">' + art(sz[1]) + '</span><span class="m"><b>Week ' + w + '</b><small>About the size of ' + sz[2] + '</small>' + (ms.length ? '<span class="dots">' + ms.map(function (m) { return '<i style="background:' + m.c + '"></i>'; }).join('') + '</span>' : '') + '</span>' + (now ? '<span class="tag">This week</span>' : '') + '</button>';
    }
    $('#weeks-list').innerHTML = html;
    $$('#weeks-list [data-w]').forEach(function (x) { x.onclick = function () { openWeek(+x.getAttribute('data-w')); }; });
  }
  function scrollToNow() { var n = $('#weeks-list .now'), sc = $('#weeks-scroll'); if (n && sc) sc.scrollTop = Math.max(0, n.offsetTop - 140); }
  function openWeek(w) {
    var sz = SIZE[w], ms = milesAt(w);
    $('#wk-t').textContent = 'Week ' + w;
    $('#wk-body').innerHTML = '<div class="pg-wart">' + art(sz[1]) + '</div><div class="pg-wtitle"><b>About the size of ' + sz[2] + '</b><span>' + (sz[0] ? len(sz[0]) + ' · ' : '') + ['first', 'second', 'third'][(w < 13 ? 1 : w < 27 ? 2 : 3) - 1] + ' trimester</span></div>' +
      '<span class="pg-lab" style="margin-top:20px">' + esc(Name()) + '</span><p style="margin:0;font:500 16px/22px var(--ui-font)">' + esc(BABY[w]) + '</p>' +
      '<span class="pg-lab">You</span><p style="margin:0;font:500 16px/22px var(--ui-font)">' + esc(youLine(w)) + '</p>' +
      (ms.length ? '<span class="pg-lab">Around now</span><div class="pg-todo">' + ms.map(function (m) { return '<div><b>' + esc(m.t) + '</b><p>' + esc(m.d) + '</p></div>'; }).join('') + '</div>' : '') +
      '<div class="ui-footnote" style="margin-top:16px">From the NHS’s week by week guide. Sizes are averages, and every baby grows at their own pace. <button type="button" data-srcs style="color:var(--accent);font-weight:600">Sources</button></div><div style="height:18px"></div>';
    $('#wk-body [data-srcs]').onclick = function () { UI.close('sh-week'); setTimeout(openSources, 240); };
    UI.sheet('sh-week');
  }
  $('#wk-done').onclick = function () { UI.close('sh-week'); };

  /* ---------- Sources: the pages the health facts here come from, each opened by our own page (host.open) ---------- */
  function openSources() {
    var H = window.host, go = !!(H && typeof H.open === 'function'), list = JSON.parse($('#ui-sources').textContent);
    $('#src-say').textContent = "The health facts here come from these pages, in our own shorter words. The rest is counted from what you log. Checked in December 2026.";
    $('#src-list').innerHTML = list.map(function (s) {
      var row = '<span class="ui-row-main"><span class="ui-row-title">' + esc(s.title) + '</span><span class="ui-row-sub">' + esc(s.by + '. ' + s.for) + '</span></span>';
      return go ? '<button class="ui-row" type="button" data-src="' + esc(s.id) + '">' + row + icon('forward', 'ui-chev') + '</button>' : '<div class="ui-row">' + row + '</div>';
    }).join('');
    $$('#src-list [data-src]').forEach(function (b) { b.onclick = function () { H.open(b.getAttribute('data-src')); }; });
    UI.sheet('sh-src');
  }
  $('#src-done').onclick = function () { UI.close('sh-src'); }; $('#s-src').onclick = openSources;

  /* ---------- tools ---------- */
  var TOOLS = [
    { id: 'mov', name: 'Movements', short: 'Kicks', sub: 'Get to know your baby’s usual pattern', ic: 'heart', c: '#d9587a' },
    { id: 'con', name: 'Contractions', short: 'Labour', sub: 'How long, and how far apart', ic: 'timer', c: '#e08a2f' },
    { id: 'bump', name: 'Bump photos', short: 'Bump', sub: 'One a week, watch it grow', ic: 'camera', c: '#7d6bd6' },
    { id: 'appt', name: 'Appointments', short: 'Visits', sub: 'Scans, checks and classes', ic: 'calendar', c: '#2b8fd6' },
    { id: 'health', name: 'How you feel', short: 'Health', sub: 'Symptoms, blood pressure and vitamins', ic: 'pill', c: '#2a9aa6' },
    { id: 'bag', name: 'Hospital bag', short: 'Bag', sub: 'What to pack, ticked off', ic: 'luggage', c: '#2fae7a' },
    { id: 'plan', part: 'bag', name: 'Birth plan', short: 'Plan', sub: 'What you would like, for your midwife', ic: 'pen', c: '#c0567f' },
    { id: 'ask', name: 'For my midwife', short: 'Questions', sub: 'Questions to ask next time', ic: 'chat', c: '#e0445a' },
    { id: 'names', name: 'Baby names', short: 'Names', sub: 'Your shortlist', ic: 'star', c: '#f5a623' }
  ];
  function renderTools() {
    $('#tools-list').innerHTML = TOOLS.map(function (t) {
      var v = t.id === 'bag' ? soFar(bagCount().n, bagCount().all, '', ' things') : t.id === 'appt' ? (S.appts.filter(function (a) { return a.t >= Date.now(); }).length || '') : t.id === 'bump' ? (S.bumps.length || '') : t.id === 'ask' ? (S.ask.filter(function (a) { return !a.done; }).length || '') : t.id === 'names' ? (S.names.length || '') : t.id === 'plan' ? soFar(planCount(), PLAN.length, '', ' parts') : t.id === 'health' ? (S.feel[ymd()] && S.feel[ymd()].s.length ? 'Today' : '') : '';
      return !UI.on(t.part || t.id) ? '' : '<button class="pg-row" type="button" data-tool="' + t.id + '"><span class="ic" style="--dc:' + t.c + '">' + icon(t.ic) + '</span><span class="m"><b>' + esc(t.name) + '</b><small>' + esc(t.sub) + '</small></span><span class="v">' + v + '</span><span class="chev">' + icon('forward') + '</span></button>';
    }).join('');
    $$('#tools-list [data-tool]').forEach(function (x) { x.onclick = function () { openTool(x.getAttribute('data-tool')); }; });
    $('#tools-call').innerHTML = CALL;
  }
  function openTool(id) {
    if (id === 'mov') renderMov(); else if (id === 'con') renderCon(); else if (id === 'bump') renderBump(); else if (id === 'appt') renderAppt(); else if (id === 'bag') renderBag(); else if (id === 'ask') renderAsk(); else if (id === 'names') renderNames(); else if (id === 'health') renderHealth(); else if (id === 'plan') renderPlan();
    UI.push(id);
  }

  /* movements */
  var MV = null;
  function renderMov() {
    $('#mov-call').innerHTML = '<b>What the NHS says</b>There’s no set number of movements to feel each day, and you don’t need to count them: every baby is different. Get to know your baby’s usual pattern. Call your midwife or maternity unit straight away if your baby is moving less than usual, if you can’t feel them moving, or if the pattern changes. Don’t wait until the next day, even in the middle of the night. If you haven’t felt your baby move by 24 weeks, tell your midwife. <button type="button" data-srcs style="font-weight:600;text-decoration:underline">Sources</button>'; $('#mov-call [data-srcs]').onclick = openSources;
    paintMov();
    var days = {}; S.mov.forEach(function (m) { var k = ymd(new Date(m.s)); (days[k] = days[k] || []).push(m); });
    var keys = Object.keys(days).sort().reverse();
    $('#mov-s').textContent = S.mov.length ? S.mov.length + (S.mov.length === 1 ? ' time counted' : ' times counted') : '';
    $('#mov-list').innerHTML = keys.length ? '<div class="pg-list">' + keys.slice(0, 14).map(function (k) { return days[k].sort(function (a, b) { return b.s - a.s; }).map(function (m) { return '<div class="ui-swipe pg-sw" data-id="' + m.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row pg-row"><span class="ic">' + icon('heart') + '</span><span class="m"><b>' + m.n + (m.n === 1 ? ' movement' : ' movements') + '</b><small>' + esc(dayName(m.s)) + ', ' + hm(m.s) + '</small></span><span class="v">' + (m.e ? Math.max(1, Math.round((m.e - m.s) / MIN)) + ' min' : '') + '</span></div></div>'; }).join(''); }).join('') + '</div>' : '<div class="pg-none">If you’d like to note when ' + esc(name()) + ' is active, tap Start and then tap for each kick, roll or flutter. It only counts: it can’t tell you if all is well.</div>';
    $$('#mov-list .pg-sw').forEach(function (w) { UI.swipeRow(w, function () { var i = S.mov.findIndex(function (x) { return x.id === w.getAttribute('data-id'); }); if (i < 0) return; var m = S.mov.splice(i, 1)[0]; save(); renderMov(); UI.toast('Deleted', { undo: function () { S.mov.push(m); save(); renderMov(); } }); }); });
  }
  function paintMov() {
    var b = $('#mov-btn');
    if (!MV) { b.classList.remove('on'); b.innerHTML = '<span>' + icon('heart') + '<br>Start counting</span>'; $('#mov-live').textContent = 'Tap when your baby is usually active'; $('#mov-acts').innerHTML = ''; return; }
    b.classList.add('on'); b.innerHTML = '<span><b>' + MV.n + '</b>' + (MV.n === 1 ? 'movement' : 'movements') + '<br><small style="font-weight:600;opacity:.85">Tap for each one</small></span>';
    $('#mov-live').innerHTML = 'Counting for <b>' + mmss(Date.now() - MV.s) + '</b>';
    $('#mov-acts').innerHTML = '<button class="ui-btn md" type="button" id="mov-done">Done</button><button class="ui-btn md gray" type="button" id="mov-x">Cancel</button>';
    $('#mov-done').onclick = function () { var m = { id: uid(), s: MV.s, e: Date.now(), n: MV.n }; MV = null; if (m.n) { S.mov.push(m); save(); UI.toast(m.n + (m.n === 1 ? ' movement' : ' movements') + ' in ' + Math.max(1, Math.round((m.e - m.s) / MIN)) + ' min'); } renderMov(); };
    $('#mov-x').onclick = function () { MV = null; renderMov(); };
  }
  $('#mov-btn').onclick = function () { var b = this; if (!MV) MV = { s: Date.now(), n: 0 }; else { MV.n++; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { } } paintMov(); };

  /* contractions */
  var CN = null;
  function renderCon() {
    paintCon();
    var list = S.con.slice().sort(function (a, b) { return b.s - a.s; });
    $('#con-clear').hidden = !list.length;
    $('#con-list').innerHTML = list.length ? '<div class="pg-list">' + list.slice(0, 40).map(function (c, i) { var prev = list[i + 1], gap = prev ? c.s - prev.s : 0; return '<div class="ui-swipe pg-sw" data-id="' + c.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row pg-row"><span class="ic" style="--dc:#e08a2f">' + icon('timer') + '</span><span class="m"><b>' + mmss(c.e - c.s) + ' long</b><small>' + hm(c.s) + (gap && gap < 2 * 36e5 ? ' · ' + mmss(gap) + ' after the last one started' : '') + '</small></span></div></div>'; }).join('') + '</div>' : '<div class="pg-none">Tap the button when a contraction starts, and again when it stops.</div>';
    $$('#con-list .pg-sw').forEach(function (w) { UI.swipeRow(w, function () { var i = S.con.findIndex(function (x) { return x.id === w.getAttribute('data-id'); }); if (i < 0) return; var c = S.con.splice(i, 1)[0]; save(); renderCon(); UI.toast('Deleted', { undo: function () { S.con.push(c); save(); renderCon(); } }); }); });
    var hour = S.con.filter(function (c) { return c.s > Date.now() - 36e5; }).sort(function (a, b) { return a.s - b.s; });
    var avgLen = hour.length ? hour.reduce(function (s, c) { return s + (c.e - c.s); }, 0) / hour.length : 0;
    var gaps = []; for (var i = 1; i < hour.length; i++) gaps.push(hour[i].s - hour[i - 1].s);
    var avgGap = gaps.length ? gaps.reduce(function (s, x) { return s + x; }, 0) / gaps.length : 0;
    $('#con-figs').innerHTML = '<div class="pg-fig"><b>' + hour.length + '</b><span>in the last hour</span></div><div class="pg-fig"><b>' + (avgLen ? mmss(avgLen) : '–') + '</b><span>long, on average</span></div><div class="pg-fig"><b>' + (avgGap ? mmss(avgGap) : '–') + '</b><span>apart, on average</span></div>';
    $('#con-call').innerHTML = '<b>When to call, says the NHS</b>Call your midwife or maternity unit when contractions are regular and come every 5 minutes or more often. Call them urgently if your waters break, you’re bleeding, your baby is moving less than usual, you’re less than 37 weeks and think you’re in labour, a contraction lasts longer than 2 minutes, or you have 6 or more in 10 minutes. If you can’t reach them, call 111. If you think the baby is coming now, call 999. This timer only counts: go by how you feel. <button type="button" data-srcs style="font-weight:600;text-decoration:underline">Sources</button>'; $('#con-call [data-srcs]').onclick = openSources;
  }
  function paintCon() {
    var b = $('#con-btn');
    if (!CN) { b.classList.remove('on'); b.innerHTML = '<span>' + icon('play') + '<br>Contraction started</span>'; var last = S.con.slice().sort(function (a, b) { return b.s - a.s; })[0]; $('#con-live').innerHTML = last && Date.now() - last.e < 2 * 36e5 ? (Date.now() - last.e < MIN ? 'Last one ended <b>just now</b>' : 'Last one ended <b>' + mmss(Date.now() - last.e) + '</b> ago') : ''; return; }
    b.classList.add('on'); b.innerHTML = '<span><b>' + mmss(Date.now() - CN.s) + '</b>Tap when it stops</span>'; $('#con-live').textContent = 'Breathe slowly, in through your nose and out through your mouth.';
  }
  $('#con-btn').onclick = function () {
    if (!CN) { CN = { s: Date.now() }; paintCon(); return; }
    var c = { id: uid(), s: CN.s, e: Date.now() }; CN = null;
    if (c.e - c.s >= 5000) { S.con.push(c); save(); UI.toast(mmss(c.e - c.s) + ' long', { undo: function () { S.con = S.con.filter(function (x) { return x !== c; }); save(); renderCon(); } }); }
    renderCon();
  };
  $('#con-clear').onclick = function () { var was = S.con.slice(); S.con = []; save(); renderCon(); UI.toast('Cleared', { undo: function () { S.con = was; save(); renderCon(); } }); };

  /* bump photos */
  function bumpSvg(b) {
    var bx = 72 + 16 * b, f = function (n) { return String(Math.round(n * 10) / 10); };
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160"><defs><linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4e8de"/><stop offset="1" stop-color="#e8d4c5"/></linearGradient></defs>' +
      '<rect width="120" height="160" fill="url(#w)"/><rect x="86" y="12" width="24" height="40" rx="3" fill="#fbf4ee" opacity=".85"/><rect y="138" width="120" height="22" fill="#dcc3b1"/><ellipse cx="58" cy="151" rx="16" ry="2.5" fill="#000" opacity=".08"/>' +
      '<path d="M57 35C53 37 51 44 51 52C50 62 50 74 52 84C53 90 48 94 49 102C50 112 53 120 52 132L52 150L64 151L63 148L61 132C61 122 62 112 63 104C' + f(bx) + ' 102 ' + f(bx + 3) + ' 80 ' + f(bx - 5) + ' 70C' + f(bx - 9) + ' 66 68 66 68 62C69 56 66 52 64 48C63 44 62 40 61 35Z" fill="#c77d68"/>' +
      '<path d="M56 43C55 52 56 60 58 66C' + f(bx - 12) + ' 72 ' + f(bx - 7) + ' 78 ' + f(bx - 6) + ' 84" stroke="#a9604e" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="60" cy="25" r="10" fill="#6f4f48"/><circle cx="50" cy="21" r="5" fill="#4a3330"/><path d="M51 21c2-8 14-10 18-2 1 3 0 5-2 6-3-4-9-5-16-4z" fill="#4a3330"/></svg>';
  }
  function bumpUrl(b) { return 'data:image/svg+xml;base64,' + btoa(bumpSvg(b)); }
  var BTIPS = [['sun', 'Same spot, same light', 'Near a window in daylight works well.'], ['person', 'Stand side on', 'Arms down or a hand under the bump, so its shape shows.'], ['shirt', 'Same top each time', 'Something fitted shows the shape best.'], ['calendar', 'Same day each week', 'So the weeks line up when you look back.']];
  function renderBump() {
    var I = info(), wk = I ? Math.max(4, I.w) : null, has = !!(window.host && host.photo), list = S.bumps.slice().sort(function (a, b) { return b.t - a.t; });
    var thisWeek = wk && S.bumps.some(function (b) { return b.wk === wk; }), lab = function (b) { return b.wk ? 'Week ' + b.wk : dayName(b.t); };
    var h = '';
    if (!list.length) {
      h += '<div class="pg-bempty"><img src="' + bumpUrl(.55) + '" alt=""><div><b>Watch your bump grow</b><small>One photo a week, kept on this phone. Side by side, the change is amazing.</small>' + (has ? '<button class="ui-btn" type="button" id="bump-add">' + icon('camera') + (wk ? 'Week ' + wk + '’s photo' : 'Take the first one') + '</button>' : '<small style="margin-top:10px">Photos work inside Everything.</small>') + '</div></div>';
    } else {
      if (list.length > 1) {
        var first = list[list.length - 1], last = list[0], gap = first.wk && last.wk ? last.wk - first.wk : Math.round((last.t - first.t) / (7 * DAY));
        h += '<div class="pg-sec" style="margin-top:14px"><div class="pg-sh"><h2>Then and now</h2><span>' + (gap > 0 ? gap + (gap === 1 ? ' week' : ' weeks') + ' apart' : '') + '</span></div><div class="pg-cmp"><figure style="background-image:url(' + esc(first.img) + ')"><figcaption>' + esc(lab(first)) + '</figcaption></figure><figure style="background-image:url(' + esc(last.img) + ')"><figcaption>' + esc(lab(last)) + '</figcaption></figure></div></div>';
      }
      var grid = has ? '<button class="pg-ph add" type="button" id="bump-add">' + icon('camera') + (wk && !thisWeek ? 'Week ' + wk + '’s photo' : 'Add a photo') + '</button>' : '<div class="pg-ph add" style="opacity:.6">' + icon('camera') + 'Photos work inside Everything</div>';
      grid += list.map(function (b) { return '<button class="pg-ph" type="button" data-b="' + b.id + '" style="background-image:url(' + esc(b.img) + ')"' + (b.note ? ' aria-label="' + esc(lab(b) + ': ' + b.note) + '"' : '') + '>' + (b.note ? '<i class="nt">' + icon('edit') + '</i>' : '') + '<span>' + esc(lab(b)) + '</span></button>'; }).join('');
      h += '<div class="pg-sec" style="margin-top:' + (list.length > 1 ? 30 : 14) + 'px"><div class="pg-sh"><h2>Week by week</h2><span>' + list.length + (list.length === 1 ? ' photo' : ' photos') + '</span></div><div class="pg-grid" id="bump-grid">' + grid + '</div></div>';
    }
    h += '<div class="pg-sec pg-more"><div class="pg-sh"><h2>For photos you can compare</h2></div><div class="pg-btips">' + BTIPS.map(function (t) { return '<div class="pg-btip"><span class="ic">' + icon(t[0]) + '</span><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span></div>'; }).join('') + '</div></div>';
    $('#bump-body').innerHTML = h;
    if ($('#bump-add')) $('#bump-add').onclick = async function () {
      var p = null; try { p = await host.photo(); } catch (e) { p = null; }
      if (!p || !p.thumb) return;
      var b = { id: uid(), t: Date.now(), wk: wk, img: p.thumb };
      var was = S.bumps.filter(function (x) { return wk && x.wk === wk; })[0];
      S.bumps = S.bumps.filter(function (x) { return !(wk && x.wk === wk); }); S.bumps.push(b); if (S.bumps.length > 45) S.bumps.shift(); save(); renderBump();
      UI.toast(was ? 'Week ' + wk + '’s photo replaced' : wk ? 'Week ' + wk + ' saved' : 'Saved', was ? { undo: function () { S.bumps = S.bumps.filter(function (x) { return x !== b; }); S.bumps.push(was); save(); renderBump(); } } : undefined);
    };
    $$('#bump-grid [data-b]').forEach(function (x) { x.onclick = function () { var b = S.bumps.filter(function (y) { return y.id === x.getAttribute('data-b'); })[0]; if (!b) return; $('#bp-t').textContent = b.wk ? 'Week ' + b.wk : dayName(b.t); $('#bp-img').src = b.img; BPN = b; $('#bp-note').value = b.note || ''; $('#bp-del').onclick = function () { S.bumps = S.bumps.filter(function (y) { return y !== b; }); save(); UI.close('sh-photo'); renderBump(); UI.toast('Photo deleted', { undo: function () { S.bumps.push(b); save(); renderBump(); } }); }; UI.sheet('sh-photo'); }; });
  }
  $('#bp-done').onclick = function () { UI.close('sh-photo'); };

  /* appointments */
  var PRE = ['Midwife check', 'Dating scan', '20-week scan', 'Blood test', 'GP', 'Antenatal class', 'Glucose test', 'Vaccine'];
  var AP = null;
  function renderAppt() {
    var now = Date.now(), up = S.appts.filter(function (a) { return a.t >= now - 2 * 36e5; }).sort(function (a, b) { return a.t - b.t; }), past = S.appts.filter(function (a) { return a.t < now - 2 * 36e5; }).sort(function (a, b) { return b.t - a.t; });
    var row = function (a, soon) { return '<div class="ui-swipe pg-sw" data-id="' + a.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row pg-row" type="button" data-a="' + a.id + '"><span class="ic" style="--dc:#2b8fd6">' + icon('calendar') + '</span><span class="m"><b>' + esc(a.what) + '</b><small>' + esc(dayName(a.t) + ', ' + hm(a.t) + (a.where ? ' · ' + a.where : '') + (a.note ? ' · ' + a.note : '')) + '</small></span>' + (soon ? '<span class="v soon">' + inDays(a.t) + '</span>' : '') + '</button></div>'; };
    $('#appt-next').innerHTML = up.length ? '<div class="pg-list">' + up.map(function (a) { return row(a, true); }).join('') + '</div>' : '<div class="pg-none">Nothing booked. Tap + to add a scan, a check or a class.</div>';
    $('#appt-past').innerHTML = past.length ? '<div class="pg-list">' + past.map(function (a) { return row(a, false); }).join('') + '</div>' : '<div class="pg-none">Appointments you’ve been to show here.</div>';
    $$('#appt [data-a]').forEach(function (x) { x.onclick = function () { openAppt(S.appts.filter(function (a) { return a.id === x.getAttribute('data-a'); })[0]); }; });
    $$('#appt .pg-sw').forEach(function (w) { UI.swipeRow(w, function () { delAppt(w.getAttribute('data-id')); }); });
  }
  function delAppt(id) { var i = S.appts.findIndex(function (x) { return x.id === id; }); if (i < 0) return; var a = S.appts.splice(i, 1)[0]; save(); renderAppt(); if (UI.top() === 'home') renderHome(); UI.toast('Deleted', { undo: function () { S.appts.push(a); save(); renderAppt(); renderHome(); } }); }
  function openAppt(a) {
    AP = a || null;
    var t = a ? new Date(a.t) : new Date(Date.now() + DAY);
    if (!a) t.setHours(10, 0, 0, 0);
    $('#ap-t').textContent = a ? 'Appointment' : 'New appointment';
    $('#ap-what').value = a ? a.what : ''; $('#ap-where').value = a ? a.where || '' : ''; $('#ap-note').value = a ? a.note || '' : '';
    $('#ap-date').value = ymd(t); $('#ap-time').value = pad(t.getHours()) + ':' + pad(t.getMinutes());
    $('#ap-del-w').hidden = !a; paintPre(); UI.sheet('sh-appt');
  }
  function paintPre() { var v = $('#ap-what').value; $('#ap-pre').innerHTML = PRE.map(function (p) { return '<button class="ui-chip' + (v === p ? ' on' : '') + '" type="button" data-p="' + esc(p) + '">' + esc(p) + '</button>'; }).join(''); $$('#ap-pre [data-p]').forEach(function (b) { b.onclick = function () { $('#ap-what').value = b.getAttribute('data-p'); paintPre(); }; }); }
  $('#ap-what').addEventListener('input', paintPre);
  $('#appt-add').onclick = function () { openAppt(null); };
  $('#ap-cancel').onclick = function () { UI.close('sh-appt'); };
  $('#ap-save').onclick = function () {
    var what = $('#ap-what').value.trim(); if (!what) { UI.need('#ap-what', 'Say what it is'); return; }
    var d = $('#ap-date').value, tm = $('#ap-time').value || '09:00'; if (!d) { UI.need('#ap-date', 'Pick a day'); return; }
    var p = tm.split(':'), t = parse(d); t.setHours(+p[0], +p[1], 0, 0);
    var o = { what: what.slice(0, 60), where: $('#ap-where').value.trim().slice(0, 60), note: $('#ap-note').value.trim().slice(0, 160), t: t.getTime() };
    if (AP) Object.assign(AP, o); else S.appts.push(Object.assign({ id: uid() }, o));
    save(); UI.close('sh-appt'); renderAppt(); renderHome(); UI.toast(AP ? 'Saved' : 'Added for ' + dayName(o.t));
  };
  $('#ap-del').onclick = function () { var id = AP && AP.id; UI.close('sh-appt'); if (id) delAppt(id); };

  /* hospital bag (from the NHS's list) */
  var BAG = [
    { g: 'For labour', items: [['plan', 'Your birth plan and maternity notes'], ['clothes', 'Something comfy to give birth in'], ['gown', 'Dressing gown and slippers'], ['snacks', 'Snacks and drinks'], ['charger', 'Phone charger with a long lead'], ['lips', 'Lip balm'], ['hair', 'Hair ties'], ['pass', 'Something to pass the time']] },
    { g: 'For you, after', items: [['night', 'Nighties or front-opening tops'], ['pads', 'Maternity pads'], ['pants', 'Big comfy knickers'], ['bras', 'Nursing bras and breast pads'], ['wash', 'Toiletries and a towel'], ['home', 'Clothes to go home in']] },
    { g: 'For your baby', items: [['vests', 'Vests and sleepsuits'], ['hat', 'A hat and socks'], ['nappies', 'Nappies and cotton wool'], ['blanket', 'A blanket'], ['carseat', 'A car seat for the journey home']] },
    { g: 'For your birth partner', items: [['pfood', 'Snacks and drinks'], ['pclothes', 'A change of clothes'], ['park', 'Change or a card for parking']] }
  ];
  // a list that is not begun says how long it is, never 0 of 22 (22 December 2026)
  function soFar(n, all, one, many) { return n ? n + ' of ' + all + one : all + many; }
  function bagCount() { var all = 0, n = 0; BAG.forEach(function (g) { g.items.forEach(function (it) { all++; if (S.bag[it[0]]) n++; }); }); S.own.forEach(function (o) { all++; if (o.done) n++; }); return { n: n, all: all }; }
  function renderBag() {
    var c = bagCount(); $('#bag-bar').style.width = (c.all ? c.n / c.all * 100 : 0) + '%'; $('#bag-n').textContent = soFar(c.n, c.all, ' packed', ' things to pack');
    var html = BAG.map(function (g) { return '<div class="pg-sec" style="margin-top:22px"><div class="pg-sh"><h2 style="font-size:20px">' + g.g + '</h2></div><div class="pg-list">' + g.items.map(function (it) { var on = !!S.bag[it[0]]; return '<button class="pg-row' + (on ? ' done' : '') + '" type="button" data-k="' + it[0] + '"><span class="pg-check' + (on ? ' on' : '') + '">' + icon('check') + '</span><span class="m"><b>' + esc(it[1]) + '</b></span></button>'; }).join('') + '</div></div>'; }).join('');
    html += '<div class="pg-sec" style="margin-top:22px"><div class="pg-sh"><h2 style="font-size:20px">Your own</h2></div><div class="pg-add"><input enterkeyhint="done" class="ui-input" id="bag-in" type="text" maxlength="60" placeholder="Something else to pack" autocomplete="off"><button class="ui-btn md" type="button" id="bag-go">Add</button></div>' +
      (S.own.length ? '<div class="pg-list">' + S.own.map(function (o) { return '<div class="ui-swipe pg-sw" data-id="' + o.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row pg-row' + (o.done ? ' done' : '') + '" type="button" data-o="' + o.id + '"><span class="pg-check' + (o.done ? ' on' : '') + '">' + icon('check') + '</span><span class="m"><b>' + esc(o.name) + '</b></span></button></div>'; }).join('') + '</div>' : '') + '</div>';
    $('#bag-list').innerHTML = html;
    $$('#bag-list [data-k]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); S.bag[k] = !S.bag[k]; save(); renderBag(); }; });
    $$('#bag-list [data-o]').forEach(function (b) { b.onclick = function () { var o = S.own.filter(function (x) { return x.id === b.getAttribute('data-o'); })[0]; if (o) { o.done = !o.done; save(); renderBag(); } }; });
    $$('#bag-list .pg-sw').forEach(function (w) { UI.swipeRow(w, function () { var i = S.own.findIndex(function (x) { return x.id === w.getAttribute('data-id'); }); if (i < 0) return; var o = S.own.splice(i, 1)[0]; save(); renderBag(); UI.toast('Deleted', { undo: function () { S.own.splice(i, 0, o); save(); renderBag(); } }); }); });
    var add = function () { var v = $('#bag-in').value.trim(); if (!v) { UI.need('#bag-in', 'Type something to pack'); return; } S.own.push({ id: uid(), name: v.slice(0, 60), done: false }); save(); renderBag(); var i = $('#bag-in'); if (i) i.focus(); };
    $('#bag-go').onclick = add; $('#bag-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') add(); });
  }

  /* questions for the midwife */
  function renderAsk() {
    var list = S.ask.slice().sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0); });
    $('#ask-list').innerHTML = list.length ? '<div class="pg-list">' + list.map(function (q) { return '<div class="ui-swipe pg-sw" data-id="' + q.id + '"><button class="ui-swipe-act" type="button">Delete</button><button class="ui-swipe-row pg-row' + (q.done ? ' done' : '') + '" type="button" data-q="' + q.id + '"><span class="pg-check' + (q.done ? ' on' : '') + '">' + icon('check') + '</span><span class="m"><b>' + esc(q.text) + '</b></span></button></div>'; }).join('') + '</div>' : '<div class="pg-none">No questions yet.</div>';
    $$('#ask-list [data-q]').forEach(function (b) { b.onclick = function () { var q = S.ask.filter(function (x) { return x.id === b.getAttribute('data-q'); })[0]; if (q) { q.done = !q.done; save(); renderAsk(); } }; });
    $$('#ask-list .pg-sw').forEach(function (w) { UI.swipeRow(w, function () { var i = S.ask.findIndex(function (x) { return x.id === w.getAttribute('data-id'); }); if (i < 0) return; var q = S.ask.splice(i, 1)[0]; save(); renderAsk(); UI.toast('Deleted', { undo: function () { S.ask.splice(i, 0, q); save(); renderAsk(); } }); }); });
    // questions people often take to their midwife, one tap to add (the screen never ends on a short list and a blank)
    var have = S.ask.map(function (q) { return q.text.toLowerCase(); }), ideas = ASK_IDEAS.filter(function (t) { return have.indexOf(t.toLowerCase()) < 0; }).slice(0, 6);
    $('#ask-ideas').innerHTML = ideas.length ? '<div class="ui-section-head" style="padding:22px var(--side) 8px"><h3 class="ui-headline">Often asked</h3></div><div class="pg-list">' + ideas.map(function (t, i) { return '<button class="pg-row pg-idea" type="button" data-idea="' + i + '"><span class="m"><b>' + esc(t) + '</b></span><span class="pg-plus">' + icon('add') + '</span></button>'; }).join('') + '</div>' : '';
    $$('#ask-ideas [data-idea]').forEach(function (b) { b.onclick = function () { var t = ideas[+b.getAttribute('data-idea')]; S.ask.unshift({ id: uid(), text: t, done: false }); save(); renderAsk(); UI.toast('Added to your questions'); }; });
  }
  var ASK_IDEAS = ['Which scans and checks are coming up next?', 'Which vaccines are offered, and when?', 'What should I do if my baby moves less than usual?', 'Who do I call if I am worried, day or night?', 'What are the signs that labour has started?', 'Is it safe to keep exercising, and how much?', 'What help is there with feeding after the birth?', 'Where will I give birth, and can I look round first?'];
  var addAsk = function () { var v = $('#ask-in').value.trim(); if (!v) { UI.need('#ask-in', 'Type a question'); return; } S.ask.unshift({ id: uid(), text: v.slice(0, 200), done: false }); $('#ask-in').value = ''; save(); renderAsk(); };
  $('#ask-go').onclick = addAsk; $('#ask-in').addEventListener('keydown', function (e) { if (e.key === 'Enter') addAsk(); });

  /* names */
  var NF = 'all', NG = 'either';
  function renderNames() {
    $$('#nm-filter [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === NF); b.onclick = function () { NF = b.getAttribute('data-v'); renderNames(); }; });
    var list = S.names.filter(function (n) { return NF === 'all' || (NF === 'fav' ? n.fav : n.g === NF || n.g === 'either'); }).sort(function (a, b) { return (b.fav ? 1 : 0) - (a.fav ? 1 : 0) || a.name.localeCompare(b.name); });
    $('#nm-list').innerHTML = list.length ? '<div class="pg-list">' + list.map(function (n) { return '<div class="ui-swipe pg-sw" data-id="' + n.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row pg-row"><span class="m"><b>' + esc(n.name) + '<span class="pg-gtag">' + (n.g === 'girl' ? 'Girl' : n.g === 'boy' ? 'Boy' : 'Either') + '</span></b></span><button class="pg-star' + (n.fav ? ' on' : '') + '" type="button" data-f="' + n.id + '" aria-label="' + (n.fav ? 'Unfavourite ' : 'Favourite ') + esc(n.name) + '">' + icon(n.fav ? 'starfill' : 'star') + '</button></div></div>'; }).join('') + '</div>' : '<div class="pg-none">' + (S.names.length ? 'None here yet.' : 'Names you both like go here. Tap + to add one.') + '</div>';
    $$('#nm-list [data-f]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var n = S.names.filter(function (x) { return x.id === b.getAttribute('data-f'); })[0]; if (n) { n.fav = !n.fav; save(); renderNames(); } }; });
    $$('#nm-list .pg-sw').forEach(function (w) { UI.swipeRow(w, function () { var i = S.names.findIndex(function (x) { return x.id === w.getAttribute('data-id'); }); if (i < 0) return; var n = S.names.splice(i, 1)[0]; save(); renderNames(); UI.toast(n.name + ' deleted', { undo: function () { S.names.push(n); save(); renderNames(); } }); }); });
    // names to try, for the filter chosen, one tap to add
    var mine = S.names.map(function (n) { return n.name.toLowerCase(); }), ni = NAME_IDEAS.filter(function (x) { return mine.indexOf(x[0].toLowerCase()) < 0 && (NF === 'all' || NF === 'fav' || x[1] === NF || x[1] === 'either'); }).slice(0, 6);
    $('#nm-ideas').innerHTML = ni.length && NF !== 'fav' ? '<div class="ui-section-head" style="padding:22px var(--side) 8px"><h3 class="ui-headline">Names to try</h3></div><div class="pg-list">' + ni.map(function (x, i) { return '<button class="pg-row pg-idea" type="button" data-ni="' + i + '"><span class="m"><b>' + esc(x[0]) + '<span class="pg-gtag">' + (x[1] === 'girl' ? 'Girl' : x[1] === 'boy' ? 'Boy' : 'Either') + '</span></b></span><span class="pg-plus">' + icon('add') + '</span></button>'; }).join('') + '</div>' : '';
    $$('#nm-ideas [data-ni]').forEach(function (b) { b.onclick = function () { var x = ni[+b.getAttribute('data-ni')]; S.names.push({ id: uid(), name: x[0], g: x[1], fav: false }); save(); renderNames(); UI.toast(x[0] + ' added'); }; });
  }
  var NAME_IDEAS = [['Olivia', 'girl'], ['Noah', 'boy'], ['Charlie', 'either'], ['Amelia', 'girl'], ['Oliver', 'boy'], ['Rowan', 'either'], ['Isla', 'girl'], ['George', 'boy'], ['Frankie', 'either'], ['Ivy', 'girl'], ['Leo', 'boy'], ['Ellis', 'either'], ['Florence', 'girl'], ['Arthur', 'boy'], ['Robin', 'either'], ['Willow', 'girl'], ['Theo', 'boy'], ['Alex', 'either']];
  $('#nm-add').onclick = function () { $('#nm-in').value = ''; NG = 'either'; $$('#nm-g [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === NG); }); UI.sheet('sh-name'); };
  $$('#nm-g [data-v]').forEach(function (b) { b.onclick = function () { NG = b.getAttribute('data-v'); $$('#nm-g [data-v]').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
  $('#nm-cancel').onclick = function () { UI.close('sh-name'); };
  $('#nm-save').onclick = function () { var v = $('#nm-in').value.trim(); if (!v) { UI.need('#nm-in', 'Type a name'); return; } v = v.charAt(0).toUpperCase() + v.slice(1); if (S.names.some(function (n) { return n.name.toLowerCase() === v.toLowerCase(); })) { UI.need('#nm-in', 'Already on your list'); return; } S.names.push({ id: uid(), name: v.slice(0, 40), g: NG, fav: false }); save(); UI.close('sh-name'); renderNames(); UI.toast(v + ' added'); };


  /* ---------- today's tip: the NHS's advice, a little at a time ---------- */
  var TIPS = [
    ['Take 400 micrograms of folic acid every day until you are 12 weeks pregnant.', 'Take 10 micrograms of vitamin D a day from early October to late March, or all year if you get little sun.', 'Book your first appointment with a midwife as soon as you can. It is usually at 8 to 12 weeks.', 'Small, plain meals often may ease morning sickness, and so may ginger.', 'It is best not to drink alcohol at all while you are pregnant.', 'Have no more than 200 mg of caffeine a day: about two cups of instant coffee.', 'Prescriptions and NHS dental care are free while you are pregnant. Ask your midwife about the certificate.', 'Don’t eat raw or undercooked meat.', 'Avoid liver, and supplements with vitamin A in them.', 'Your dating scan is usually between 11 and 14 weeks.'],
    ['The whooping cough vaccine is usually given at around 20 weeks, and you can have it from 16.', 'The flu vaccine is safe at any stage of pregnancy.', 'Pelvic floor exercises can help stop leaks when you laugh, sneeze or cough.', 'Your 20-week scan is usually between 18 and 21 weeks.', 'Walking, swimming and yoga can all count as keeping active.', 'You should start to feel your baby move between 16 and 24 weeks.', 'Eat no more than 2 portions of oily fish a week, and avoid shark, swordfish and marlin.', 'Soft cheeses like brie are fine once they are cooked until steaming hot.', 'Very itchy palms or soles, or itching that keeps you awake? Call your maternity unit.', 'Think about where you would like to give birth, and talk it through with your midwife.'],
    ['From 28 weeks, go to sleep on your side: it is the safest position.', 'The RSV vaccine is offered from 28 weeks to protect your baby after birth.', 'Pack your hospital bag at least 3 weeks before your due date.', 'If your baby moves less than usual, call your midwife or maternity unit straight away.', 'Write a birth plan and share it with your midwife.', 'Learn the signs of labour: regular contractions, your waters breaking and a show.', 'Fit the car seat before your due date, and check it is the right way round.', 'Put your maternity unit’s number in your phone, and your birth partner’s.', 'Rest when you can.', 'Practise slow breathing, in through your nose and out through your mouth.']
  ];
  function tipFor(I) { var t = TIPS[Math.max(0, Math.min(2, (I.tri || 1) - 1))], n = (Math.max(0, I.days || 0) + (S.tipN || 0)) % t.length; return t[n]; }
  function tipHtml(I) { return '<div class="pg-sec"><div class="pg-sh"><h2>Today’s tip</h2><button type="button" id="tip-next">Another</button></div><div class="pg-tip"><span class="ic">' + icon('bolt') + '</span><div><p id="tip-txt">' + esc(tipFor(I)) + '</p><small>From the NHS’s advice for pregnancy</small></div></div></div>'; }

  /* ---------- how you feel: symptoms, blood pressure, vitamins, and when to call ---------- */
  var SYM = [['sick', 'Feeling sick'], ['vomit', 'Being sick'], ['tired', 'Tired'], ['heartburn', 'Heartburn'], ['back', 'Back pain'], ['headache', 'Headache'], ['swelling', 'Swelling'], ['cramp', 'Cramps'], ['constip', 'Constipation'], ['sleep', 'Can’t sleep'], ['low', 'Feeling low'], ['itch', 'Itching'], ['vision', 'Blurred vision'], ['bleed', 'Bleeding'], ['pain', 'Tummy pain']];
  var symName = function (k) { return (SYM.filter(function (x) { return x[0] === k; })[0] || ['', k])[1]; };
  var VIT = [['folic', 'Folic acid', 'The NHS says 400 micrograms a day, until 12 weeks'], ['vitd', 'Vitamin D', 'The NHS says 10 micrograms a day, October to March']];
  function advice(sel) {
    var a = [], has = function (k) { return sel.indexOf(k) >= 0; };
    if (has('bleed') || has('pain')) a.push(['', '<b>Bleeding, or tummy pain that is severe or doesn’t go away:</b> the NHS says to call your maternity unit now, day or night, or 111 if you can’t reach them. In an emergency, call 999.']);
    if (has('headache') || has('swelling') || has('vision')) a.push(['', '<b>A bad headache, problems with your sight, or sudden swelling of your face, hands or feet</b> can be signs of pre-eclampsia. The NHS says to call your maternity unit now, or 111 if you can’t reach them.']);
    if (has('itch')) a.push(['', '<b>Very itchy skin, or itchy palms or soles,</b> can be a sign of a liver condition that needs treatment. The NHS says to call your maternity unit, or 111 if you can’t reach them.']);
    if (has('vomit')) a.push(['', '<b>If you can’t keep food or drink down,</b> the NHS says to tell your midwife or doctor as soon as you can.']);
    if (has('low')) a.push(['calm', '<b>Feeling low?</b> If you’re worried about how you feel, talk to your midwife or GP. There is help.']);
    if (!a.length && sel.length) a.push(['calm', '<b>Noted.</b> If anything worries you, ask your midwife.']);
    return a.map(function (x) { return '<div class="pg-adv ' + x[0] + '">' + x[1] + '</div>'; }).join('');
  }
  // the NHS's two lines for pregnancy, said as theirs, and nothing said about a reading under them: a log can't tell anyone they are fine
  function bpSay(sv, dv) { return sv >= 160 || dv >= 110 ? ['', '<b>The NHS counts 160/110 or more as severe high blood pressure in pregnancy, which needs treatment.</b> Call your maternity unit now, or 111 if you can’t reach them.'] : sv >= 140 || dv >= 90 ? ['', '<b>The NHS counts 140/90 or more as high blood pressure in pregnancy.</b> Tell your midwife or maternity unit today.'] : null; }
  function renderHealth() {
    var day = ymd(), f = S.feel[day] || { s: [], note: '' }, I = info(), wk = I ? I.w : 0, vt = S.vit[day] || [];
    var h = '<div class="pg-top" style="padding-top:4px"><div><h1 class="ui-largetitle">How you feel</h1><p>' + esc(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })) + '</p></div></div>';
    h += '<div class="pg-sec" style="margin-top:18px"><div class="pg-sh"><h2>Today</h2><span>' + (f.s.length ? f.s.length + ' noted' : 'Tap what you have') + '</span></div><div class="pg-hcard"><div class="pg-chips" id="hl-sym">' + SYM.map(function (x) { var on = f.s.indexOf(x[0]) >= 0; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-s="' + x[0] + '" aria-pressed="' + on + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>' +
      '<div id="hl-adv">' + advice(f.s) + '</div><span class="pg-lab">A note</span><input enterkeyhint="done" class="ui-input" id="hl-note" type="text" maxlength="120" autocomplete="off" placeholder="Anything else about today" value="' + esc(f.note || '') + '"></div></div>';
    h += '<div class="pg-sec"><div class="pg-sh"><h2>Vitamins</h2><span>' + vitWeek() + '</span></div><div class="pg-hcard"><div class="pg-vit" id="hl-vit">' + VIT.filter(function (v) { return v[0] !== 'folic' || wk < 13 || vt.indexOf('folic') >= 0; }).map(function (v) { var on = vt.indexOf(v[0]) >= 0; return '<button type="button" data-v="' + v[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"><span class="bx">' + icon('check') + '</span><span><b>' + v[1] + '</b><small>' + v[2] + '</small></span><em>' + (on ? 'Taken today' : '') + '</em></button>'; }).join('') + '</div></div></div>';
    var bps = S.bp.slice().sort(function (a, b) { return b.t - a.t; });
    h += '<div class="pg-sec"><div class="pg-sh"><h2>Blood pressure</h2><span>' + (bps.length ? 'Last ' + bps[0].s + '/' + bps[0].d : 'From a home monitor') + '</span></div><div class="pg-hcard"><div class="pg-bp"><div><span class="pg-lab" style="margin-top:0">Top number</span><input enterkeyhint="done" class="ui-input" id="bp-s" inputmode="numeric" placeholder="120" autocomplete="off"></div><div><span class="pg-lab" style="margin-top:0">Bottom number</span><input enterkeyhint="done" class="ui-input" id="bp-d" inputmode="numeric" placeholder="80" autocomplete="off"></div><button class="ui-btn" type="button" id="bp-go">Add</button></div><div id="bp-adv"></div>' +
      (bps.length ? '<div class="pg-list" style="margin:12px 0 0;box-shadow:none;background:var(--fill)">' + bps.slice(0, 6).map(function (r) { var w = bpSay(r.s, r.d); return '<div class="ui-swipe pg-sw" data-bp="' + r.id + '"><button class="ui-swipe-act" type="button">Delete</button><div class="ui-swipe-row pg-row" style="background:var(--fill)"><span class="m"><b>' + r.s + '/' + r.d + '</b><small>' + esc(dayName(r.t) + ', ' + hm(r.t)) + '</small></span>' + (w ? '<span class="v" style="color:var(--bad)">140/90 or more</span>' : '') + '</div></div>'; }).join('') + '</div>' : '') + '</div></div>';
    var past = Object.keys(S.feel).filter(function (k) { return k < day && S.feel[k] && S.feel[k].s && S.feel[k].s.length; }).sort().reverse().slice(0, 14);
    if (past.length) {
      var cnt = {}; Object.keys(S.feel).forEach(function (k) { (S.feel[k].s || []).forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); });
      var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 3);
      h += '<div class="pg-sec pg-past"><div class="pg-sh"><h2>Lately</h2><span>Most often: ' + esc(top.map(symName).join(', ').toLowerCase()) + '</span></div><div class="pg-list">' + past.map(function (k) { var x = S.feel[k]; return '<div class="pg-hist"><b>' + esc(parse(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })) + '</b><span>' + esc(x.s.map(symName).join(', ') + (x.note ? '. ' + x.note : '')) + '</span></div>'; }).join('') + '</div></div>';
    }
    h += '<div class="pg-call">' + CALL + ' <button type="button" data-srcs style="font-weight:600;text-decoration:underline">Sources</button></div>';
    $('#health-body').innerHTML = h; $('#health-body [data-srcs]').onclick = openSources;
    var keepNote = function () { var n = $('#hl-note'); var cur = S.feel[day] || { s: [], note: '' }; cur.note = n.value.trim().slice(0, 120); if (cur.s.length || cur.note) S.feel[day] = cur; else delete S.feel[day]; save(); };
    $$('#hl-sym [data-s]').forEach(function (b) { b.onclick = function () { var cur = S.feel[day] || { s: [], note: '' }, k = b.getAttribute('data-s'), i = cur.s.indexOf(k); if (i >= 0) cur.s.splice(i, 1); else cur.s.push(k); cur.note = $('#hl-note').value.trim().slice(0, 120); if (cur.s.length || cur.note) S.feel[day] = cur; else delete S.feel[day]; save(); var on = i < 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); $('#hl-adv').innerHTML = advice(cur.s); }; });
    $('#hl-note').addEventListener('change', keepNote);
    $$('#hl-vit [data-v]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-v'), cur = S.vit[day] || [], i = cur.indexOf(k); if (i >= 0) cur.splice(i, 1); else cur.push(k); if (cur.length) S.vit[day] = cur; else delete S.vit[day]; save(); renderHealth(); if (i < 0) UI.toast(symVit(k) + ' ticked off for today'); }; });
    $('#bp-go').onclick = function () {
      var sv = parseInt($('#bp-s').value, 10), dv = parseInt($('#bp-d').value, 10);
      if (!(sv >= 60 && sv <= 250)) { UI.need('#bp-s', 'Put in the top number, like 120.'); return; }
      if (!(dv >= 30 && dv <= 160) || dv >= sv) { UI.need('#bp-d', 'Put in the bottom number, like 80.'); return; }
      S.bp.push({ id: uid(), t: Date.now(), s: sv, d: dv }); save(); renderHealth();
      var w = bpSay(sv, dv); if (w) { $('#bp-adv').innerHTML = '<div class="pg-adv">' + w[1] + '</div>'; UI.toast(sv + '/' + dv + ': call your midwife or maternity unit', { ms: 9000 }); } else UI.toast(sv + '/' + dv + ' saved');
    };
    $$('#health-body [data-bp]').forEach(function (w) { UI.swipeRow(w, function () { var i = S.bp.findIndex(function (x) { return x.id === w.getAttribute('data-bp'); }); if (i < 0) return; var r = S.bp.splice(i, 1)[0]; save(); renderHealth(); UI.toast('Reading deleted', { undo: function () { S.bp.splice(i, 0, r); save(); renderHealth(); } }); }); });
  }
  var symVit = function (k) { return (VIT.filter(function (v) { return v[0] === k; })[0] || ['', k])[1]; };
  function vitWeek() { var n = 0; for (var i = 0; i < 7; i++) { var d = ymd(new Date(midnight(Date.now()) - i * DAY + 2 * 36e5)); if (S.vit[d] && S.vit[d].length) n++; } return n ? 'Taken on ' + n + ' of the last 7 days' : 'Tick them off each day'; }

  /* ---------- birth plan: the choices the NHS suggests thinking about ---------- */
  var PLAN = [
    { k: 'where', t: 'Where you would like to give birth', p: 'Your midwife will talk through what is right for you.', o: [['ward', 'Labour ward'], ['mlu', 'Midwife-led unit'], ['home', 'At home'], ['unsure', 'Not sure yet']], one: true },
    { k: 'partner', t: 'Your birth partner', p: 'Who you would like with you.', text: 'Their name' },
    { k: 'relax', t: 'To help you relax', p: 'Pick as many as you like.', o: [['move', 'Moving around'], ['music', 'Music'], ['lights', 'Low lights'], ['ball', 'A birthing ball'], ['pool', 'A birth pool'], ['massage', 'Massage']] },
    { k: 'pain', t: 'Pain relief', p: 'You can change your mind on the day.', o: [['gas', 'Gas and air'], ['tens', 'A TENS machine'], ['water', 'Water'], ['inject', 'An injection'], ['epi', 'An epidural'], ['see', 'See how I feel']] },
    { k: 'pos', t: 'Positions', p: 'For labour and the birth.', o: [['up', 'Upright'], ['knees', 'Kneeling'], ['fours', 'On all fours'], ['side', 'On my side'], ['any', 'Whatever feels right']] },
    { k: 'after', t: 'Straight after the birth', p: 'What you would like for you and your baby.', o: [['skin', 'Skin to skin'], ['cord', 'Wait to cut the cord'], ['cut', 'Partner cuts the cord'], ['third', 'Placenta out naturally'], ['jab', 'An injection for the placenta']] },
    { k: 'feed', t: 'Feeding', p: 'Your midwife can help with either.', o: [['breast', 'Breastfeeding'], ['formula', 'Formula'], ['both', 'Some of each'], ['unsure', 'Not sure yet']], one: true },
    { k: 'vitk', t: 'Vitamin K for your baby', p: 'Offered for every baby. It helps prevent a rare bleeding disorder.', o: [['jab', 'An injection'], ['drops', 'Drops by mouth'], ['ask', 'I’d like to talk about it']], one: true },
    { k: 'else', t: 'Anything else', p: 'Like a fear of needles, an allergy, or what you would like if plans change.', area: 'Write it here' }
  ];
  function planVal(x) { var v = S.plan[x.k]; return x.o ? (Array.isArray(v) ? v : []) : (typeof v === 'string' ? v : ''); }
  function planCount() { return PLAN.filter(function (x) { var v = planVal(x); return x.o ? v.length : v.trim(); }).length; }
  function renderPlan() {
    var n = planCount(); $('#plan-bar').style.width = (n / PLAN.length * 100) + '%'; $('#plan-n').textContent = soFar(n, PLAN.length, ' done', ' parts to fill in');
    $('#plan-body').innerHTML = PLAN.map(function (x) {
      var v = planVal(x), body = x.o ? '<div class="pg-chips" data-pk="' + x.k + '">' + x.o.map(function (o) { var on = v.indexOf(o[0]) >= 0; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-o="' + o[0] + '" aria-pressed="' + on + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'
        : x.area ? '<textarea class="ui-input" data-tk="' + x.k + '" maxlength="300" placeholder="' + esc(x.area) + '">' + esc(v) + '</textarea>' : '<input enterkeyhint="done" class="ui-input" data-tk="' + x.k + '" type="text" maxlength="60" autocomplete="off" placeholder="' + esc(x.text) + '" value="' + esc(v) + '">';
      return '<div class="pg-plan"><h3>' + esc(x.t) + '</h3><p>' + esc(x.p) + '</p>' + body + '</div>';
    }).join('');
    $$('#plan-body [data-pk]').forEach(function (g) {
      var x = PLAN.filter(function (y) { return y.k === g.getAttribute('data-pk'); })[0];
      $$('#plan-body [data-pk="' + x.k + '"] [data-o]').forEach(function (b) { b.onclick = function () { var v = planVal(x).slice(), o = b.getAttribute('data-o'), i = v.indexOf(o); if (x.one) v = i >= 0 ? [] : [o]; else if (i >= 0) v.splice(i, 1); else v.push(o); S.plan[x.k] = v; save(); renderPlan(); }; });
    });
    $$('#plan-body [data-tk]').forEach(function (i) { i.addEventListener('change', function () { S.plan[i.getAttribute('data-tk')] = i.value.trim(); save(); var m = planCount(); $('#plan-bar').style.width = (m / PLAN.length * 100) + '%'; $('#plan-n').textContent = soFar(m, PLAN.length, ' done', ' parts to fill in'); }); });
  }
  $('#plan-copy').onclick = function () {
    $$('#plan-body [data-tk]').forEach(function (i) { S.plan[i.getAttribute('data-tk')] = i.value.trim(); }); save();
    var lines = ['My birth plan' + (S.due ? ' (due ' + longDay(S.due) + ')' : '')];
    PLAN.forEach(function (x) { var v = planVal(x); if (x.o && v.length) lines.push(x.t + ': ' + v.map(function (k) { return (x.o.filter(function (o) { return o[0] === k; })[0] || ['', k])[1]; }).join(', ')); else if (!x.o && v.trim()) lines.push(x.t + ': ' + v.trim()); });
    if (lines.length < 2) { UI.toast('Pick a few things first'); return; }
    try { navigator.clipboard.writeText(lines.join('\\n')).then(function () { UI.toast('Copied. Paste it into a message or your notes'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  };

  /* a bump photo's note */
  var BPN = null;
  $('#bp-note').addEventListener('change', function () { if (!BPN) return; BPN.note = $('#bp-note').value.trim().slice(0, 200); save(); renderBump(); });

  /* ---------- settings ---------- */
  function renderSet() {
    $('#s-over').hidden = !!S.over || !S.due; $('#s-nick').hidden = !!S.over;
    $('#s-due .ui-row-title').textContent = S.over ? 'Set a due date' : 'Due date'; $('#s-due-v').textContent = S.over ? '' : S.due ? longDay(S.due) : 'Not set'; $('#s-nick-v').textContent = S.nick || 'None';
    $$('#s-unit [data-v]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === S.units); b.onclick = function () { S.units = b.getAttribute('data-v'); save(); renderSet(); renderHome(); }; });
  }
  $('#s-over').onclick = function () { UI.sheet('sh-over'); };
  $('#ov-cancel').onclick = function () { UI.close('sh-over'); };
  $('#ov-go').onclick = function () { S.over = ymd(); save(); UI.close('sh-over'); renderHome(); UI.show('home'); };
  $('#s-due').onclick = function () { DU = { how: 'due', v: S.over ? '' : S.due || '' }; $('#du-body').innerHTML = dueForm('d') + '<div style="height:18px"></div>'; wireForm('d'); UI.sheet('sh-due'); };
  $('#du-cancel').onclick = function () { UI.close('sh-due'); };
  $('#du-save').onclick = function () { var r = dueFrom(); if (!r) { UI.need('#d-date', 'Pick a date'); return; } if (r.bad) { UI.need('#d-date', r.bad); return; } S.due = r.due; S.over = null; save(); UI.close('sh-due'); renderSet(); renderHome(); UI.toast('Due ' + longDay(S.due)); };
  $('#s-nick').onclick = function () { $('#nk-in').value = S.nick; $('#nk-pre').innerHTML = ['Bean', 'Peanut', 'Bump', 'Little one', 'Sprout'].map(function (p) { return '<button class="ui-chip" type="button" data-n="' + p + '">' + p + '</button>'; }).join(''); $$('#nk-pre [data-n]').forEach(function (b) { b.onclick = function () { $('#nk-in').value = b.getAttribute('data-n'); }; }); UI.sheet('sh-nick'); };
  $('#nk-cancel').onclick = function () { UI.close('sh-nick'); };
  $('#nk-save').onclick = function () { S.nick = $('#nk-in').value.trim().slice(0, 20); save(); UI.close('sh-nick'); renderSet(); renderHome(); UI.toast(S.nick ? 'Hello, ' + S.nick : 'Saved'); };
  $('#s-copy').onclick = function () {
    var I = info(), out = ['Pregnancy' + (S.due ? ', due ' + longDay(S.due) : '') + (I ? ' (' + weekText(I) + ' today)' : ''), ''];
    if (S.appts.length) { out.push('Appointments'); S.appts.slice().sort(function (a, b) { return a.t - b.t; }).forEach(function (a) { out.push(dayName(a.t) + ' ' + hm(a.t) + '  ' + a.what + (a.where ? ', ' + a.where : '') + (a.note ? ' (' + a.note + ')' : '')); }); out.push(''); }
    if (S.mov.length) { out.push('Movements'); S.mov.slice().sort(function (a, b) { return a.s - b.s; }).forEach(function (m) { out.push(dayName(m.s) + ' ' + hm(m.s) + '  ' + m.n + ' in ' + Math.max(1, Math.round((m.e - m.s) / MIN)) + ' min'); }); out.push(''); }
    if (S.ask.length) { out.push('Questions for my midwife'); S.ask.forEach(function (q) { out.push((q.done ? '[x] ' : '[ ] ') + q.text); }); out.push(''); }
    if (S.names.length) { out.push('Names'); out.push(S.names.map(function (n) { return n.name + (n.fav ? ' *' : ''); }).join(', ')); }
    var text = out.join('\\n');
    try { navigator.clipboard.writeText(text).then(function () { UI.toast('Copied'); }, function () { UI.toast('Couldn’t copy here'); }); } catch (e) { UI.toast('Couldn’t copy here'); }
  };
  $('#s-wipe').onclick = function () { var was = JSON.parse(JSON.stringify(S)); S = { due: null, nick: '', units: S.units, mov: [], con: [], bumps: [], appts: [], own: [], ask: [], names: [], bag: {}, feel: {}, bp: [], vit: {}, plan: {}, tipN: 0, over: null }; save(); renderSet(); renderHome(); UI.toast('Everything deleted', { undo: function () { S = was; save(); renderSet(); renderHome(); } }); };

  /* ---------- moving around ---------- */
  $$('[data-ti]').forEach(function (s) { s.innerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); var t = UI.top(); if (t === 'home') renderHome(); else if (t === 'tools') renderTools(); }; });
  $('#appt-add').innerHTML = icon('add'); $('#nm-add').innerHTML = icon('add');
  $$('[data-tab]').forEach(function (b) { b.onclick = function () { var to = b.getAttribute('data-tab'); if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; } if (to === 'weeks') { renderWeeks(); UI.show(to); scrollToNow(); } else if (to === 'tools') { renderTools(); UI.show(to); } else { renderHome(); UI.show(to); } }; });
  // the live counters tick while their screen is open
  setInterval(function () { var t = UI.top(); if (t === 'mov' && MV) paintMov(); else if (t === 'con') paintCon(); }, 1000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && UI.top() === 'home') renderHome(); });

  try { renderHome(); } catch (e) { console.error(e); }
  UI.show('home');
})();
<\/script>
</body>
</html>
`;export{e as default};