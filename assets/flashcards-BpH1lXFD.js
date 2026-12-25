var e=`<!doctype html>
<!-- NAME: Flashcards
IDEA: Your sets, each with Flashcards, spaced Review, Learn, Test and Match.
SHORT: Flip, learn, test and match
PALETTE: #f1f5f3, #2a6a4a, #ffffff, #1d2a24, #e2b77f
MODEL: Quizlet, Brainscape, Anki, Noji, AlgoApp -->
<html lang="en" data-seed="#2a6a4a" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-kit="1"
  data-pin="bg:#f1f5f3;surface:#ffffff;surface2:#ffffff;ink:#1d2a24;good:#2f8a5b;good-soft:#e0f2e8;warn:#b9641d;warn-soft:#f9ecdf">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f1f5f3">
<title>Flashcards</title>
<script type="application/json" id="ui-features">
[
{
"id": "learn",
"label": "Learn",
"say": "Short rounds that quiz you until you know every card",
"icon": "bulb",
"hide": "[data-mode=learn], #fd-learn"
},
{
"id": "test",
"label": "Practice tests",
"say": "A test with a score, and a retake of what you missed",
"icon": "check",
"hide": "[data-mode=test], #lf-test"
},
{
"id": "match",
"label": "Match game",
"say": "Pair terms with their meanings against the clock",
"icon": "timer",
"hide": "[data-mode=match]"
},
{
"id": "review",
"label": "Spaced review",
"say": "Rate each card, and it comes back just before you'd forget it",
"icon": "repeat",
"hide": "[data-mode=review], #hero-review, .fc-duepill, #exam-box, #pr-forecast-sec, #op-review"
},
{
"id": "speak",
"label": "Read aloud",
"say": "Hear each card said in its own language",
"icon": "speaker",
"hide": "#fl-say, [data-say], #op-say-row"
},
{
"id": "notes",
"label": "Cards from your notes",
"say": "Paste notes or snap a page and the AI makes the cards",
"icon": "sparkle",
"hide": "#empty-notes, [data-mo=notes], #ed-notes"
}
]
<\/script>
<!--KIT-->
<style>
/* What is this app's own. The kit does the rest. */
:root { --yellow: #e2b77f; --on-yellow: #1d2a24; --sky: color-mix(in srgb, var(--accent) 26%, var(--surface)); --tint: color-mix(in srgb, var(--accent) 78%, #ffffff); --wash: color-mix(in srgb, var(--accent) 9%, #ffffff); --on-band: var(--accent-ink); --r-card: 18px; --lift: 0 10px 30px rgba(40, 46, 62, .10); --dots: var(--warn); --dots-ink: #fff; }
.ui-largetitle, .ui-title1, .ui-title2, .ui-title3 { font-weight: 800; }
.fc-in { max-width: 720px; margin: 0 auto; }

/* home: the band, with the search lying across its edge */
.fc-band { position: relative; background: var(--accent); color: var(--on-band); border-radius: 0; padding: calc(var(--safe-top) + 10px) 0 58px; overflow: hidden; }
.fc-band-in { position: relative; z-index: 1; max-width: 720px; margin: 0 auto; padding: 0 var(--side); }
.fc-band-top { display: flex; align-items: center; justify-content: space-between; height: 48px; }
.fc-brand { font: 800 27px/1 var(--ui-display); letter-spacing: -0.03em; margin: 0; color: var(--on-band); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-bandbtns { display: flex; gap: 10px; }
.fc-bandbtn { width: 40px; height: 40px; border-radius: 50%; flex: none; display: grid; place-items: center; background: color-mix(in srgb, var(--on-band) 17%, transparent); color: var(--on-band); transition: transform var(--t-tick) var(--ease); }
.fc-bandbtn:active { transform: scale(.9); transition-duration: 60ms; }
.fc-bandbtn svg.ui-i { width: 22px; height: 22px; }
.fc-hero { position: relative; min-height: 176px; padding-top: 16px; }
.fc-hero-txt { position: relative; z-index: 1; max-width: 62%; }
.fc-hero > .fc-herobtns { position: relative; z-index: 1; }
.fc-kicker { font: 600 14px/18px var(--ui-font); color: color-mix(in srgb, var(--on-band) 80%, transparent); margin: 0; }
.fc-herotitle { font: 800 25px/30px var(--ui-display); letter-spacing: -0.02em; margin: 6px 0 0; color: var(--on-band); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-wrap: balance; }
.fc-herometa { margin: 10px 0 0; font: 500 14px/18px var(--ui-font); color: color-mix(in srgb, var(--on-band) 90%, transparent); font-variant-numeric: tabular-nums; }
.fc-herobar { height: 7px; border-radius: 4px; background: color-mix(in srgb, var(--on-band) 25%, transparent); margin-top: 8px; overflow: hidden; max-width: 220px; }
.fc-herobar i { display: block; height: 100%; background: var(--yellow); border-radius: 4px; transition: width 600ms var(--ease); }
.fc-herobtns { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
.fc-ybtn { height: 46px; padding: 0 22px; border-radius: 23px; background: var(--yellow); color: var(--on-yellow); font: 700 16px/1 var(--ui-font); display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(0, 0, 0, .2); transition: transform var(--t-tick) var(--ease); }
.fc-ybtn:active { transform: scale(.96); transition-duration: 60ms; }
.fc-wbtn { height: 46px; padding: 0 20px; border-radius: 23px; background: color-mix(in srgb, var(--on-band) 17%, transparent); color: var(--on-band); font: 700 16px/1 var(--ui-font); display: inline-flex; align-items: center; transition: transform var(--t-tick) var(--ease); }
.fc-wbtn:active { transform: scale(.96); transition-duration: 60ms; }
.fc-art { position: absolute; right: -30px; top: -2px; width: 214px; height: 188px; pointer-events: none; }
.fc-search { position: relative; z-index: 2; display: flex; align-items: center; gap: 10px; height: 52px; margin: -27px var(--side) 0; padding: 0 16px; border-radius: 16px; background: var(--surface); box-shadow: 0 8px 24px rgba(40, 46, 62, .10); color: var(--ink3); }
@media (min-width: 760px) { .fc-search { max-width: 680px; margin-left: auto; margin-right: auto; } }
.fc-search input { flex: 1; align-self: stretch; min-width: 0; border: 0; outline: 0; background: none; font: 400 16px/20px var(--ui-font); color: var(--ink); }
.fc-search input::placeholder { color: var(--ink3); }
.fc-search input::-webkit-search-cancel-button, .fc-search input::-webkit-search-decoration { -webkit-appearance: none; appearance: none; display: none; }
.fc-search .clr { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.fc-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: 16px var(--side) 0; padding: 14px 4px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-stat { text-align: center; } .fc-stat + .fc-stat { border-left: 1px solid var(--line); }
.fc-stat b { display: flex; align-items: center; justify-content: center; gap: 4px; font: 800 22px/26px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fc-stat span { font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.fc-stat.streak { cursor: pointer; } .fc-stat.streak b { color: var(--warn); } .fc-stat.streak svg.ui-i { width: 20px; height: 20px; }
/* days in a row: this week as dots under the figures, once there is a first day (pick B, 21 December 2026) */
.fc-stats.two { grid-template-columns: 1fr 1fr; }
.fc-run { grid-column: 1 / -1; display: block; margin: 14px 14px 0; padding: 14px 0 0; border-top: 1px solid var(--line); }
.fc-sec { margin-top: 30px; }
.fc-sechead { display: flex; align-items: baseline; justify-content: space-between; padding: 0 var(--side); margin-bottom: 12px; }
.fc-sechead h2 { font: 800 20px/25px var(--ui-display); letter-spacing: -0.015em; margin: 0; }
.fc-link { color: var(--accent); font: 600 15px/20px var(--ui-font); }
.fc-sets { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
@media (min-width: 760px) { .fc-sets { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.fc-setcard { display: flex; align-items: center; gap: 14px; width: 100%; padding: 14px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: left; transition: transform var(--t-tick) var(--ease); }
.fc-setcard:active { transform: scale(.985); transition-duration: 60ms; }
.fc-cover { width: 50px; height: 50px; border-radius: 15px; display: grid; place-items: center; flex: none; }
.fc-cover svg { width: 30px; height: 30px; }
.fc-setcard .ui-ring { flex: none; }
.fc-setcard .t { display: block; font: 700 17px/22px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-setcard .m { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); margin-top: 2px; font-variant-numeric: tabular-nums; }
.fc-badges { display: flex; gap: 12px; overflow-x: auto; padding: 10px var(--side) 24px; margin: -10px 0 -16px; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding: 0 var(--side); }
.fc-badges::-webkit-scrollbar { display: none; }
.fc-badge { flex: none; width: 116px; padding: 16px 8px 14px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: center; scroll-snap-align: start; }
.fc-badge svg { width: 64px; height: 64px; display: block; margin: 0 auto 10px; }
.fc-badge b { display: block; font: 700 13px/17px var(--ui-font); }
.fc-badge span { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); margin-top: 2px; }
.fc-badge.locked svg { filter: grayscale(1); opacity: .32; }
.fc-badgegrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; padding: 0 var(--side); }
.fc-badgegrid .fc-badge { width: auto; padding: 18px 12px 16px; }
.fc-badgegrid .fc-badge p { font: 400 13px/17px var(--ui-font); color: var(--ink2); margin: 6px 0 0; }
.fc-empty { text-align: center; padding: 26px var(--side) 6px; }
.fc-empty > svg { width: 190px; height: 144px; }
.fc-empty h3 { font: 800 20px/25px var(--ui-display); margin: 8px 0 0; letter-spacing: -0.015em; }
.fc-empty p { font: 400 15px/21px var(--ui-font); color: var(--ink2); margin: 6px auto 0; max-width: 300px; }
.fc-results .fc-rcard { display: block; width: 100%; text-align: left; padding: 12px 14px; background: var(--surface); border-radius: 14px; box-shadow: var(--shadow); }
.fc-results .fc-rcard b { font: 600 16px/21px var(--ui-font); display: block; }
.fc-results .fc-rcard span { font: 400 14px/19px var(--ui-font); color: var(--ink2); display: block; }
.fc-results .fc-rcard em { font: 500 12px/16px var(--ui-font); font-style: normal; color: var(--accent); display: block; margin-top: 4px; }
mark { background: #ffe68a; color: inherit; border-radius: 3px; padding: 0 1px; }

/* a set */
.fc-carousel { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); padding: 10px var(--side) 26px; margin-bottom: -20px; scrollbar-width: none; }
.fc-carousel::-webkit-scrollbar { display: none; }
.fc-pk { position: relative; flex: none; width: 86%; max-width: 560px; height: 214px; scroll-snap-align: start; perspective: 1200px; }
.fc-pk .ui-face { border-radius: 22px; box-shadow: var(--lift); padding: 26px; }
.fc-pk .ui-face .say { font-size: 27px; line-height: 33px; }
.fc-pk .ui-face .say.long { font-size: 19px; line-height: 26px; }
.fc-pk .ui-face .say.xlong { font-size: 16px; line-height: 22px; }
.fc-pk .ui-face .side { top: 16px; }
.fc-dots { display: flex; justify-content: center; gap: 6px; margin-top: 12px; height: 6px; }
.fc-dots i { width: 6px; height: 6px; border-radius: 3px; background: var(--fill2); transition: width 240ms var(--ease), background 240ms linear; }
.fc-dots i.on { width: 18px; background: var(--accent); }
.fc-sethead { padding: 22px var(--side) 0; }
.fc-settitle { font: 800 27px/32px var(--ui-display); letter-spacing: -0.025em; margin: 0; text-wrap: balance; }
.fc-setmeta { display: flex; align-items: center; gap: 8px; margin-top: 10px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.fc-avatar { width: 26px; height: 26px; border-radius: 50%; background: var(--yellow); color: var(--on-yellow); font: 800 12px/26px var(--ui-font); text-align: center; flex: none; }
.fc-modes { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); margin-top: 22px; }
@media (min-width: 760px) { .fc-modes { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.fc-mode { display: flex; align-items: center; gap: 14px; width: 100%; padding: 15px 16px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: left; transition: transform var(--t-tick) var(--ease); }
.fc-mode:active { transform: scale(.985); transition-duration: 60ms; }
.fc-mode svg.duo { width: 36px; height: 36px; flex: none; }
.fc-mode b { display: block; font: 700 17px/22px var(--ui-font); }
.fc-mode span { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.fc-mode .ui-chev { margin-left: auto; color: var(--ink3); }
.fc-prog { margin: 0 var(--side); padding: 6px 16px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-progrow { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 6px 12px; padding: 12px 0; }
.fc-progrow + .fc-progrow { border-top: 1px solid var(--line); }
.fc-progrow b { font: 600 16px/20px var(--ui-font); display: flex; align-items: center; gap: 8px; }
.fc-progrow em { font: 800 17px/20px var(--ui-display); font-style: normal; font-variant-numeric: tabular-nums; }
.fc-progrow .bar { grid-column: 1 / -1; height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.fc-progrow .bar i { display: block; height: 100%; border-radius: 3px; transition: width 600ms var(--ease); }
.fc-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.fc-terms { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 0 var(--side); }
.fc-term { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; padding: 10px 6px 14px 16px; background: var(--surface); border-radius: 16px; box-shadow: var(--shadow); }
.fc-term .t { font: 600 16px/21px var(--ui-font); padding-top: 6px; }
.fc-term .d { font: 400 15px/20px var(--ui-font); color: var(--ink2); margin-top: 4px; white-space: pre-wrap; }
.fc-term .acts { display: flex; gap: 0; align-self: start; }
.fc-term img { width: 64px; height: 64px; border-radius: 10px; object-fit: cover; margin-top: 8px; }
.fc-ibtn { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--ink3); transition: background var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.fc-ibtn:active { background: var(--fill); transform: scale(.9); }
.fc-ibtn.on { color: #f2b400; }
.fc-ibtn svg.ui-i { width: 22px; height: 22px; }
.fc-ecard .top .fc-ibtn { width: 44px; height: 44px; } /* two side by side need 44 each (21 Dec) */
.fc-sorts { display: flex; gap: 8px; padding: 0 var(--side); margin-bottom: 12px; overflow-x: auto; scrollbar-width: none; }
.fc-sorts::-webkit-scrollbar { display: none; }
.fc-sorts .ui-chip { flex: none; white-space: nowrap; }

/* studying */
.fc-study { background: var(--bg); }
.fc-line { height: 4px; background: var(--fill); flex: none; }
.fc-line i { display: block; height: 100%; width: 0; background: var(--accent); border-radius: 0 2px 2px 0; transition: width 320ms var(--ease); }
.fc-edge { display: flex; justify-content: space-between; padding: 14px 0 0; flex: none; }
.fc-edge b { height: 34px; min-width: 58px; display: inline-grid; place-items: center; font: 800 16px/1 var(--ui-font); font-variant-numeric: tabular-nums; background: var(--surface); transition: transform var(--t-tick) var(--ease), background var(--t-tick) linear, color var(--t-tick) linear; }
.fc-edge b.learn { border-radius: 0 17px 17px 0; padding: 0 14px 0 20px; color: var(--warn); box-shadow: inset 0 0 0 2px var(--warn); clip-path: inset(0 0 0 2px); }
.fc-edge b.know { border-radius: 17px 0 0 17px; padding: 0 20px 0 14px; color: var(--good); box-shadow: inset 0 0 0 2px var(--good); clip-path: inset(0 2px 0 0); }
.fc-edge b.bump.learn { background: var(--warn); color: #fff; transform: scale(1.08); }
.fc-edge b.bump.know { background: var(--good); color: #fff; transform: scale(1.08); }
.fc-cardwrap { max-width: 560px; max-height: 560px; }
.fc-cardwrap .ui-face { border-radius: 26px; box-shadow: var(--lift); padding: 28px; }
.fc-cardwrap .ui-face .say { font-size: 32px; line-height: 39px; }
.fc-cardwrap .ui-face .say.long { font-size: 23px; line-height: 31px; }
.fc-cardwrap .ui-face .say.xlong { font-size: 18px; line-height: 26px; }
.fc-cardwrap .tint { display: block; place-items: normal; justify-items: normal; background: transparent; }
.fc-cardwrap .tint span { display: block; width: 100%; height: 60px; font: 800 20px/60px var(--ui-display); color: #fff; text-align: center; letter-spacing: -0.01em; }
.fc-cardwrap .tint.know { box-shadow: inset 0 0 0 3px var(--good); } .fc-cardwrap .tint.know span { background: var(--good); }
.fc-cardwrap .tint.learn { box-shadow: inset 0 0 0 3px var(--warn); } .fc-cardwrap .tint.learn span { background: var(--warn); }
.fc-img { max-width: 72%; max-height: 42%; border-radius: 14px; object-fit: contain; margin-bottom: 14px; }
.fc-hint { text-align: center; font: 500 13px/18px var(--ui-font); color: var(--ink3); height: 18px; margin: 0 0 2px; transition: opacity 240ms linear; flex: none; }
.fc-cardbar { display: flex; align-items: center; justify-content: space-between; padding: 6px calc(var(--side) + 2px) calc(14px + var(--safe-bottom)); flex: none; max-width: 600px; width: 100%; margin: 0 auto; }
.fc-cardbar .r { display: flex; gap: 10px; }
.fc-cardbar .ui-iconbtn.on { color: #f2b400; }
.fc-cardbar .ui-iconbtn.playing { background: var(--accent); color: var(--accent-ink); }
.fc-done { flex: 1; overflow-y: auto; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 18px var(--side) calc(24px + var(--safe-bottom)); }
.fc-done .art { width: 220px; height: 160px; flex: none; }
.fc-done h2 { font: 800 27px/32px var(--ui-display); letter-spacing: -0.025em; margin: 6px 0 0; text-wrap: balance; }
.fc-done > p { font: 400 16px/22px var(--ui-font); color: var(--ink2); margin: 8px 0 0; max-width: 320px; }
.fc-sumrow { display: flex; align-items: center; gap: 22px; margin: 22px 0 0; padding: 16px 20px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: left; }
.fc-sumrow ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.fc-sumrow li { display: flex; align-items: center; gap: 8px; font: 500 15px/20px var(--ui-font); }
.fc-sumrow li b { font: 800 16px/20px var(--ui-display); margin-left: auto; padding-left: 12px; font-variant-numeric: tabular-nums; }
.fc-done .acts { display: grid; gap: 10px; width: 100%; max-width: 360px; margin-top: 24px; }
.fc-segbar { display: flex; height: 6px; margin: 12px var(--side) 0; border-radius: 3px; background: var(--fill); overflow: hidden; flex: none; }
.fc-segbar i { display: block; height: 100%; transition: width 420ms var(--ease); }
.fc-learnbody { flex: 1; display: flex; flex-direction: column; min-height: 0; overflow-y: auto; padding-bottom: calc(18px + var(--safe-bottom)); }
.fc-learnbody > * { width: 100%; max-width: 640px; margin-left: auto; margin-right: auto; }
.fc-learnbody.typed .fc-q { flex: none; min-height: 0; padding-top: 26px; }
.fc-q { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 18px var(--side) 6px; min-height: 150px; }
.fc-q .ui-tag { align-self: flex-start; margin-bottom: 14px; }
.fc-qlabel { font: 600 13px/18px var(--ui-font); color: var(--ink3); margin: 0; }
.fc-qtext { font: 800 32px/38px var(--ui-display); letter-spacing: -0.025em; margin: 6px 0 0; overflow-wrap: anywhere; text-wrap: balance; }
.fc-qtext.long { font: 600 22px/30px var(--ui-font); letter-spacing: -0.01em; }
.fc-ans { padding: 10px var(--side) 0; }
.fc-anslabel { font: 600 15px/20px var(--ui-font); color: var(--ink2); margin: 0 0 12px; }
.fc-anslabel.good { color: var(--good); } .fc-anslabel.bad { color: var(--warn); }
.fc-opts { display: grid; gap: 10px; }
.fc-opt { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 58px; padding: 14px 16px; border-radius: 16px; background: var(--surface); box-shadow: inset 0 0 0 2px var(--line); text-align: left; font: 500 16px/22px var(--ui-font); transition: transform var(--t-tick) var(--ease), box-shadow var(--t-tick) linear, background var(--t-tick) linear; }
.fc-opt:active { transform: scale(.985); transition-duration: 60ms; }
.fc-opt .n { width: 26px; height: 26px; border-radius: 50%; flex: none; display: grid; place-items: center; background: var(--fill); color: var(--ink2); font: 700 13px/1 var(--ui-font); }
.fc-opt.right { background: var(--good-soft); box-shadow: inset 0 0 0 2px var(--good); } .fc-opt.right .n { background: var(--good); color: #fff; }
.fc-opt.wrong { background: var(--bad-soft); box-shadow: inset 0 0 0 2px var(--bad); } .fc-opt.wrong .n { background: var(--bad); color: #fff; }
.fc-opt.dim { opacity: .45; }
.fc-dk { display: block; margin: 16px auto 0; color: var(--accent); font: 600 15px/20px var(--ui-font); padding: 8px 12px; }
.fc-wrrow { display: flex; gap: 10px; margin-top: 12px; }
.fc-box { border-radius: 16px; padding: 12px 14px; margin-top: 10px; box-shadow: inset 0 0 0 2px var(--line); background: var(--surface); }
.fc-box small { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink3); }
.fc-box div { font: 500 17px/23px var(--ui-font); margin-top: 2px; overflow-wrap: anywhere; }
.fc-box.good { box-shadow: inset 0 0 0 2px var(--good); background: var(--good-soft); } .fc-box.good small { color: var(--good); }
.fc-box.bad { box-shadow: inset 0 0 0 2px var(--bad); background: var(--bad-soft); } .fc-box.bad small { color: var(--bad); }
.fc-hintline { font: 500 15px/20px var(--ui-font); color: var(--accent); margin: 10px 0 0; letter-spacing: .12em; }
.fc-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px 16px; margin-top: 14px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.fc-legend span { display: inline-flex; align-items: center; gap: 6px; }
.fc-legend b { color: var(--ink); font-variant-numeric: tabular-nums; }
.fc-roundlist { width: 100%; max-width: 420px; margin-top: 20px; display: grid; gap: 8px; text-align: left; }
.fc-roundlist div { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: var(--surface); border-radius: 14px; box-shadow: var(--shadow); font: 500 15px/20px var(--ui-font); }
.fc-roundlist div span:last-child { margin-left: auto; font: 600 13px/18px var(--ui-font); }
.fc-qcard { margin: 0 var(--side) 14px; padding: 18px; background: var(--surface); border-radius: 20px; box-shadow: var(--shadow); }
.fc-qcard .top { display: flex; justify-content: space-between; font: 600 13px/18px var(--ui-font); color: var(--ink3); margin-bottom: 8px; }
.fc-qcard .qt { font: 700 20px/26px var(--ui-display); letter-spacing: -0.012em; margin: 0 0 14px; overflow-wrap: anywhere; }
.fc-qcard .pair { font: 400 16px/22px var(--ui-font); padding: 12px 14px; border-radius: 14px; background: var(--fill); margin: -4px 0 14px; }
.fc-qcard .tf { display: flex; gap: 10px; } .fc-qcard .tf .fc-opt { justify-content: center; }
.fc-qcard.is-right { box-shadow: var(--shadow), inset 0 0 0 2px var(--good); }
.fc-qcard.is-wrong { box-shadow: var(--shadow), inset 0 0 0 2px var(--bad); }
.fc-qcard .verdict { margin-top: 12px; font: 500 15px/20px var(--ui-font); }
.fc-opt.picked { box-shadow: inset 0 0 0 2px var(--accent); background: var(--accent-soft); }
.fc-result { display: flex; align-items: center; gap: 18px; margin: 18px var(--side) 0; padding: 18px; background: var(--surface); border-radius: 20px; box-shadow: var(--shadow); }
.fc-result h2 { font: 800 21px/26px var(--ui-display); letter-spacing: -0.015em; margin: 0; }
.fc-result p { font: 400 14px/19px var(--ui-font); color: var(--ink2); margin: 4px 0 0; }
.fc-pills { display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap; }
.fc-pills span { height: 28px; padding: 0 12px; border-radius: 14px; display: inline-flex; align-items: center; font: 700 13px/1 var(--ui-font); }
.fc-timer { font: 800 34px/40px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; text-align: center; flex: none; margin-top: 8px; }
.fc-matchhint { text-align: center; font: 500 13px/18px var(--ui-font); color: var(--ink3); margin: 2px 0 14px; flex: none; transition: opacity 240ms linear; }
.fc-intro { flex: 1; display: flex; flex-direction: column; align-items: center; text-align: center; padding: 0 var(--side) calc(24px + var(--safe-bottom)); }
/* the game's picture and words fill the middle; Start sits at the foot, where the thumb is */
.fc-intro-c { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; }
.fc-intro-go { width: 100%; max-width: 420px; padding-top: 16px; }
.fc-intro-go .fc-ybtn { width: 100%; justify-content: center; height: 52px; border-radius: 26px; }
.fc-intro svg { width: 232px; height: 232px; }
@media (max-height: 700px) { .fc-intro svg { width: 160px; height: 160px; } }
.fc-intro h2 { font: 800 27px/32px var(--ui-display); letter-spacing: -0.025em; margin: 10px 0 0; }
.fc-intro p { font: 400 16px/22px var(--ui-font); color: var(--ink2); margin: 8px 0 0; max-width: 300px; }
#match .ui-tile { box-shadow: var(--shadow); border-radius: 16px; font-weight: 500; }
#match .ui-tiles { max-width: 640px; width: 100%; margin: 0 auto; }

/* making and changing a set */
.fc-editmeta { padding: 8px var(--side) 0; display: grid; gap: 18px; }
.fc-field input, .fc-field select { width: 100%; border: 0; border-bottom: 2px solid var(--fill2); background: transparent; padding: 8px 0 7px; font: 500 17px/23px var(--ui-font); color: var(--ink); outline: 0; border-radius: 0; -webkit-appearance: none; appearance: none; transition: border-color var(--t-tick) linear; }
.fc-field input:focus, .fc-field select:focus { border-bottom-color: var(--yellow); }
.fc-field.big input { font: 700 22px/28px var(--ui-display); letter-spacing: -0.015em; }
.fc-field label { display: block; font: 600 12px/16px var(--ui-font); color: var(--ink3); margin-top: 6px; }
.fc-langs { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.fc-editacts { display: flex; gap: 8px; padding: 18px var(--side) 0; flex-wrap: wrap; }
.fc-ecards { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 18px var(--side) 110px; }
.fc-ecard { padding: 14px 16px 16px; background: var(--surface); border-radius: 18px; box-shadow: var(--shadow); display: grid; gap: 12px; }
.fc-ecard .top { display: flex; align-items: center; justify-content: space-between; font: 700 14px/18px var(--ui-font); color: var(--ink3); margin: -4px -8px -6px 0; }
.fc-ecard .top div { display: flex; }
.fc-ecard img { width: 72px; height: 72px; border-radius: 12px; object-fit: cover; }
.fc-fab { position: absolute; right: calc(var(--side) + 2px); bottom: calc(22px + var(--safe-bottom)); width: 58px; height: 58px; border-radius: 50%; background: var(--accent); color: var(--accent-ink); display: grid; place-items: center; box-shadow: 0 6px 16px rgba(0, 0, 0, .18), 0 1px 3px rgba(0, 0, 0, .1); z-index: 4; transition: transform var(--t-tick) var(--ease); }
.fc-fab:active { transform: scale(.9); transition-duration: 60ms; }
.fc-fab svg.ui-i { width: 26px; height: 26px; }
.fc-shimmer { height: 54px; border-radius: 14px; background: linear-gradient(90deg, var(--fill) 25%, var(--fill2) 50%, var(--fill) 75%); background-size: 200% 100%; animation: fc-sh 1.5s ease-in-out infinite; }
@keyframes fc-sh { from { background-position: 200% 0; } to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .fc-shimmer { animation: none; } }
.fc-streakhead { text-align: center; padding: 4px var(--side) 18px; }
.fc-streakhead .flame { width: 76px; height: 76px; border-radius: 50%; margin: 0 auto; display: grid; place-items: center; background: var(--warn-soft); color: var(--warn); }
.fc-streakhead .flame svg.ui-i { width: 40px; height: 40px; }
.fc-streakhead b { display: block; font: 800 28px/34px var(--ui-display); margin-top: 10px; letter-spacing: -0.02em; }
.fc-streakhead p { font: 400 15px/21px var(--ui-font); color: var(--ink2); margin: 4px auto 0; max-width: 310px; text-wrap: balance; }
.fc-nudge { animation: ui-shake 360ms var(--ease); }

/* spaced review */
.fc-duepill { display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 10px; background: var(--good-soft); color: color-mix(in oklab, var(--good) 72%, var(--ink)); font: 700 12px/1 var(--ui-font); margin-left: 6px; vertical-align: 1px; font-variant-numeric: tabular-nums; }
.fc-rvcounts { display: flex; justify-content: center; gap: 18px; padding: 12px var(--side) 0; flex: none; font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.fc-rvcounts span { display: inline-flex; align-items: baseline; gap: 5px; color: var(--ink3); padding-bottom: 3px; border-bottom: 2px solid transparent; transition: border-color 200ms linear; }
.fc-rvcounts b { font: 800 17px/18px var(--ui-display); }
.fc-rvcounts .n b { color: var(--accent); } .fc-rvcounts .l b { color: var(--warn); } .fc-rvcounts .r b { color: var(--good); }
.fc-rvcounts span.now { border-bottom-color: currentColor; color: var(--ink2); }
.fc-rvbody { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 14px var(--side) 0; width: 100%; max-width: 600px; margin: 0 auto; }
.fc-rvcard { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 26px 22px; background: var(--surface); border-radius: 26px; box-shadow: var(--lift); text-align: center; overflow-y: auto; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.fc-rvcard.is-shown { cursor: default; justify-content: flex-start; }
.fc-rvcard .side { font: 600 13px/18px var(--ui-font); color: var(--ink3); }
.fc-rvcard .q { font: 800 30px/37px var(--ui-display); letter-spacing: -0.02em; overflow-wrap: anywhere; text-wrap: balance; }
.fc-rvcard .q.long { font: 700 22px/30px var(--ui-display); }
.fc-rvcard .q.xlong { font: 600 18px/26px var(--ui-font); }
.fc-rvcard.is-shown .q { margin-top: 6px; }
.fc-rvcard .a { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 4px; animation: fc-up var(--m-smooth) both; }
.fc-rvcard .a > i { display: block; width: 100%; height: 1px; background: var(--line); margin: 18px 0 14px; }
.fc-rvcard .a .t { font: 600 22px/30px var(--ui-font); color: var(--ink); overflow-wrap: anywhere; text-wrap: balance; white-space: pre-wrap; }
.fc-rvcard .a .t.long { font: 500 18px/26px var(--ui-font); }
.fc-rvcard .a .t.xlong { font: 400 16px/23px var(--ui-font); }
.fc-rvcard .fc-img { max-height: 150px; margin: 8px 0; }
@keyframes fc-up { from { opacity: 0; transform: translateY(10px); } }
.fc-rvtools { display: flex; align-items: center; justify-content: space-between; padding: 10px 2px 0; flex: none; }
.fc-rvtools .r { display: flex; gap: 10px; }
.fc-rvtools .ui-iconbtn.on { color: #f2b400; }
.fc-rvtools .ui-iconbtn.speaking { color: var(--accent); background: var(--accent-soft); }
.fc-rvbar { flex: none; width: 100%; max-width: 600px; margin: 0 auto; padding: 12px var(--side) calc(14px + var(--safe-bottom)); }
.fc-rate { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.fc-rate button { height: 62px; border-radius: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font: 700 15px/18px var(--ui-font); color: #fff; transition: transform var(--t-tick) var(--ease); }
.fc-rate button:active { transform: scale(.95); transition-duration: 60ms; }
.fc-rate button span { font: 600 12px/14px var(--ui-font); opacity: .9; font-variant-numeric: tabular-nums; white-space: nowrap; }
.fc-rate .again { background: var(--bad); } .fc-rate .hard { background: var(--warn); } .fc-rate .good { background: var(--good); } .fc-rate .easy { background: var(--accent); color: var(--accent-ink); }
.fc-next { width: 100%; max-width: 420px; margin-top: 18px; padding: 16px 16px 10px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: left; }
.fc-next h3 { font: 700 16px/21px var(--ui-font); margin: 0; }
.fc-next p { font: 400 14px/19px var(--ui-font); color: var(--ink2); margin: 2px 0 10px; }

/* an exam date, and the plan for it */
.fc-exam { margin: 14px var(--side) 0; }
.fc-examrow { display: flex; align-items: center; gap: 14px; width: 100%; padding: 14px 16px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: left; transition: transform var(--t-tick) var(--ease); }
.fc-examrow:active { transform: scale(.985); transition-duration: 60ms; }
.fc-examrow .ic { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; background: var(--warn-soft); color: var(--warn); flex: none; }
.fc-examrow b { display: block; font: 700 16px/21px var(--ui-font); }
.fc-examrow span.s { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.fc-examrow .ui-chev { margin-left: auto; color: var(--ink3); flex: none; }
.fc-examcard { padding: 16px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-examtop { display: flex; align-items: center; gap: 16px; }
.fc-examtop .big { font: 800 40px/42px var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: var(--warn); }
.fc-examtop .lbl { font: 600 15px/20px var(--ui-font); }
.fc-examtop .lbl small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.fc-examtop .ui-ring { margin-left: auto; flex: none; }
.fc-examplan { margin: 14px 0 0; padding-top: 12px; border-top: 1px solid var(--line); font: 400 14px/20px var(--ui-font); color: var(--ink2); }
.fc-examplan b { color: var(--ink); font-weight: 600; }
.fc-examcard .fc-link { display: inline-block; margin-top: 8px; }

/* progress */
.fc-weekcard { display: block; width: calc(100% - 2 * var(--side)); margin: 0 var(--side); padding: 14px 16px 10px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); text-align: left; transition: transform var(--t-tick) var(--ease); }
.fc-weekcard:active { transform: scale(.985); transition-duration: 60ms; }
.fc-weekhead { display: flex; align-items: baseline; gap: 6px; font: 500 14px/18px var(--ui-font); color: var(--ink2); }
.fc-weekhead b { font: 800 24px/28px var(--ui-display); color: var(--ink); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fc-weekhead em { margin-left: auto; font-style: normal; font-weight: 600; font-variant-numeric: tabular-nums; }
.fc-weekcard .ui-bars { margin-top: 8px; }
.fc-today { display: flex; align-items: center; gap: 18px; margin: 16px var(--side) 0; padding: 16px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-today .ui-ring { flex: none; }
.fc-today h3 { font: 700 18px/23px var(--ui-font); margin: 0; }
.fc-today p { font: 400 14px/19px var(--ui-font); color: var(--ink2); margin: 3px 0 0; }
.fc-today .fc-link { margin-top: 6px; display: inline-block; }
.fc-figs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin: 16px var(--side) 0; }
.fc-fig { padding: 14px 14px 12px; background: var(--surface); border-radius: 18px; box-shadow: var(--shadow); }
.fc-fig b { display: block; font: 800 24px/28px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fc-fig span { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); margin-top: 2px; }
.fc-fig em { display: block; font: 600 12px/16px var(--ui-font); font-style: normal; margin-top: 4px; color: var(--ink3); }
.fc-fig em.up { color: var(--good); } .fc-fig em.down { color: var(--warn); }
.fc-chart { margin: 0 var(--side); padding: 14px 14px 8px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-chart > p { font: 400 13px/18px var(--ui-font); color: var(--ink2); margin: 0 0 6px; }
.fc-statebox { display: flex; align-items: center; gap: 20px; }
.fc-statebox ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; flex: 1; min-width: 0; }
.fc-statebox li { display: flex; align-items: center; gap: 8px; font: 500 15px/20px var(--ui-font); }
.fc-statebox li b { margin-left: auto; font: 800 16px/20px var(--ui-display); font-variant-numeric: tabular-nums; }
.fc-hardrow { display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; }
.fc-hardrow + .fc-hardrow { border-top: 1px solid var(--line); }
.fc-hardrow .m { flex: 1; min-width: 0; }
.fc-hardrow .m b { display: block; font: 600 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-hardrow .m span { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-hardrow .x { flex: none; height: 24px; padding: 0 9px; border-radius: 12px; background: var(--bad-soft); color: var(--bad); font: 700 12px/24px var(--ui-font); font-variant-numeric: tabular-nums; }
.fc-plist { margin: 0 var(--side); background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); overflow: hidden; }
.fc-psetrow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px 12px; width: 100%; padding: 12px 16px; text-align: left; }
.fc-psetrow + .fc-psetrow { border-top: 1px solid var(--line); }
.fc-psetrow b { font: 600 15px/20px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-psetrow em { font: 700 14px/20px var(--ui-font); font-style: normal; font-variant-numeric: tabular-nums; color: var(--ink2); }
.fc-psetrow .bar { grid-column: 1 / -1; display: flex; height: 6px; border-radius: 3px; background: var(--fill); overflow: hidden; }
.fc-psetrow .bar i { display: block; height: 100%; }

/* ready-made sets */
.fc-librow { display: flex; align-items: center; gap: 14px; width: calc(100% - 2 * var(--side)); margin: 10px var(--side) 0; padding: 13px 14px; border-radius: var(--r-card); background: var(--accent-soft); color: var(--ink); text-align: left; transition: transform var(--t-tick) var(--ease); }
.fc-librow:active { transform: scale(.985); transition-duration: 60ms; }
.fc-librow .ic { width: 42px; height: 42px; border-radius: 13px; background: var(--accent); color: var(--accent-ink); display: grid; place-items: center; flex: none; }
.fc-librow b { display: block; font: 700 16px/21px var(--ui-font); }
.fc-librow span.s { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; }
.fc-librow .ui-chev { margin-left: auto; color: var(--ink3); flex: none; }
.fc-libcard { display: flex; align-items: center; gap: 10px; padding: 8px 10px 8px 8px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-libmain { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; padding: 6px; text-align: left; border-radius: 14px; }
.fc-libmain .t { display: block; font: 700 16px/21px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-libmain .m { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fc-libadd { flex: none; height: 36px; padding: 0 14px; border-radius: 18px; background: var(--accent); color: var(--accent-ink); font: 700 14px/1 var(--ui-font); display: inline-flex; align-items: center; gap: 4px; transition: transform var(--t-tick) var(--ease); }
.fc-libadd:active { transform: scale(.94); transition-duration: 60ms; }
.fc-libadd.done { background: var(--good-soft); color: var(--good); }
.fc-libadd svg.ui-i { width: 18px; height: 18px; }
.fc-lsprev { display: grid; gap: 8px; }
.fc-lsprev div { padding: 10px 12px; border-radius: 12px; background: var(--fill); font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.fc-lsprev div b { display: block; font: 600 15px/20px var(--ui-font); color: var(--ink); }

/* a card explained, a card changed, a picture */
.fc-whycard { padding: 12px 14px; border-radius: 14px; background: var(--fill); font: 400 14px/19px var(--ui-font); color: var(--ink2); }
.fc-whycard b { display: block; font: 600 16px/21px var(--ui-font); color: var(--ink); }
.fc-whytext { font: 400 16px/24px var(--ui-font); margin: 16px 0 0; white-space: pre-wrap; }
.fc-field textarea { width: 100%; border: 0; border-bottom: 2px solid var(--fill2); background: transparent; padding: 8px 0 7px; font: 500 17px/23px var(--ui-font); color: var(--ink); outline: 0; border-radius: 0; resize: none; }
.fc-field textarea:focus { border-bottom-color: var(--yellow); }
.fc-picprev { display: block; max-width: 100%; max-height: 220px; margin: 0 auto 12px; border-radius: 16px; }
.fc-credit { font: 400 12px/16px var(--ui-font); color: var(--ink3); text-align: center; margin: 0 0 14px; overflow-wrap: anywhere; }
.fc-picbtns { display: grid; gap: 10px; }
.fc-dk svg.ui-i { width: 18px; height: 18px; vertical-align: -4px; margin-right: 6px; }

/* ---------- its drawn look (his yes to all nine, 24 December 2026) ---------- */
:root { --r-card: 16px; --string: #a48d70; --dots: var(--accent); --dots-ink: var(--accent-ink); }
:root[data-dark] { --string: #8b7a64; }
/* home: no band. The string, then what is waiting on it */
.fc-band { background: none; color: var(--ink); padding: calc(var(--safe-top) + 10px) 0 4px; --on-band: var(--ink); }
.fc-bandbtn { background: var(--surface); color: var(--ink); }
.fc-hero { padding-top: 0; min-height: 0; }
.fc-hero-txt { max-width: none; }
.fc-kicker { display: none; }
.fc-herotitle { margin: 0; font: 800 30px/35px var(--ui-display); letter-spacing: -0.03em; }
.fc-herometa { margin-top: 5px; font: 500 16px/21px var(--ui-font); color: var(--ink2); }
.fc-herobar { background: var(--fill2); max-width: none; }
.fc-herobar i { background: var(--accent); }
.fc-ybtn { height: 50px; padding: 0 26px; border-radius: 25px; background: var(--accent); color: var(--accent-ink); font-size: 17px; box-shadow: none; }
.fc-wbtn { height: 50px; border-radius: 25px; background: var(--fill); color: var(--ink); }
.fc-string { position: relative; height: 146px; margin: 0 calc(-1 * var(--side)) 14px; }
.fc-string > svg { position: absolute; inset: 0 0 auto; width: 100%; height: 60px; }
.fc-string > svg path { stroke: var(--string); stroke-width: 2; }
.fc-peg { position: absolute; left: 50%; top: -12px; z-index: 3; width: 13px; height: 32px; margin-left: -6.5px; pointer-events: none; }
.fc-hung { position: absolute; width: 112px; height: 88px; margin-left: -56px; transform: rotate(var(--t)); transform-origin: 50% 4px; }
.fc-hung .fc-peg { top: -9px; }
.fc-hung > span { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px 8px 6px; border-radius: 5px; overflow: hidden; background: color-mix(in srgb, var(--c) 17%, #fff); box-shadow: 0 1px 1px rgba(29, 42, 36, .08), 0 7px 14px rgba(29, 42, 36, .09); text-align: center; }
.fc-hung b { font: 700 19px/23px var(--ui-font); letter-spacing: -0.015em; color: color-mix(in srgb, var(--c) 62%, #101512); overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.fc-hung b.long { font-size: 15px; line-height: 19px; }
@media (prefers-reduced-motion: no-preference) { html:not(.ui-still) .fc-hung { animation: fc-sway 5.2s ease-in-out infinite alternate; } html:not(.ui-still) .fc-hung:nth-of-type(2) { animation-duration: 6.4s; animation-delay: -2s; } html:not(.ui-still) .fc-hung:nth-of-type(3) { animation-duration: 5.7s; animation-delay: -3.4s; } }
@keyframes fc-sway { from { transform: rotate(calc(var(--t) - 1.1deg)); } to { transform: rotate(calc(var(--t) + 1.1deg)); } }
.fc-search { margin-top: 22px; box-shadow: none; }
.fc-stats, .fc-setcard, .fc-weekcard, .fc-badge, .fc-mode, .fc-prog, .fc-term { box-shadow: none; }
.fc-stat.streak b { color: inherit; }
/* a set: a card on its own peg, and a line for what is known */
.fc-setcard { position: relative; padding: 14px 16px 20px; }
.fc-cover { width: 40px; height: 46px; border-radius: 0; background: none !important; }
.fc-cover svg.pegged { width: 40px; height: 46px; }
.fc-known { position: absolute; left: 70px; right: 16px; bottom: 10px; height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--c) var(--n), var(--fill) var(--n)); }
/* the page of a set */
.fc-sethead { padding-top: 8px; }
.fc-carousel { padding-top: 34px; background: linear-gradient(var(--string), var(--string)) 0 26px / 100% 2px no-repeat; margin-top: 14px; }
.fc-pk { width: 74%; height: 186px; }
.fc-pk .fc-peg { top: -22px; width: 15px; height: 37px; margin-left: -7.5px; }
.fc-pk .ui-face { border-radius: 7px; box-shadow: 0 1px 1px rgba(29, 42, 36, .07), 0 7px 16px rgba(29, 42, 36, .07); }
.fc-modes { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.fc-mode { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: 10px; padding: 16px; }
.fc-mode:first-child { grid-column: 1 / -1; flex-direction: row; align-items: center; background: var(--accent); color: var(--accent-ink); }
.fc-mode:first-child span { color: inherit; }
.fc-mode:first-child svg.duo { --accent: #fff; --sky: rgba(255, 255, 255, .45); display: none; }
.fc-mode:not(:first-child) .ui-chev { display: none; }
.fc-mode:first-child .ui-chev { color: inherit; }
/* going through the cards: they hang from the string too, and it says in words how it is going */
.fc-edge { justify-content: center; gap: 22px; padding-top: 16px; }
.fc-edge b, .fc-edge b.learn, .fc-edge b.know { display: inline-flex; align-items: baseline; gap: 5px; height: auto; min-width: 0; padding: 0; border-radius: 0; background: none; box-shadow: none; clip-path: none; font: 700 17px/22px var(--ui-font); }
.fc-edge b::after { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.fc-edge b.learn::after { content: "still learning"; }
.fc-edge b.know::after { content: "known"; }
.fc-edge b.bump.learn { background: none; color: var(--warn); transform: scale(1.12); }
.fc-edge b.bump.know { background: none; color: var(--good); transform: scale(1.12); }
#flash .ui-stage { padding-top: 40px; }
.fc-cardwrap { max-height: 480px; }
:root[data-dark] .fc-hung > span { filter: brightness(.88); }
.fc-line2 { position: absolute; left: -60px; right: -60px; top: -8px; height: 2px; background: var(--string); }
#fl-peg .fc-peg { top: -24px; width: 18px; height: 44px; margin-left: -9px; }
.fc-cardwrap .ui-face { border-radius: 9px; box-shadow: 0 1px 1px rgba(29, 42, 36, .07), 0 10px 24px rgba(29, 42, 36, .08); }
.fc-cardwrap .ui-face .side { top: 30px; }
.fc-cardwrap .tint { display: grid; place-items: center; }
.fc-cardwrap .tint span { width: auto; height: auto; background: none !important; font: 700 26px/32px var(--ui-display); color: inherit; }
.fc-cardwrap .tint.know { background: var(--good-soft); box-shadow: none; } .fc-cardwrap .tint.learn { background: var(--warn-soft); box-shadow: none; }
.fc-rvcard { border-radius: 9px; box-shadow: 0 1px 1px rgba(29, 42, 36, .07), 0 10px 24px rgba(29, 42, 36, .08); }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Home -->
  <section class="ui-screen" id="home">
    <header class="ui-nav float" id="home-nav">
      <div class="ui-nav-l"></div>
      <div class="ui-nav-title" data-appname>Flashcards</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-add aria-label="New set"></button></div>
    </header>
    <div class="ui-scroll">
      <div class="fc-band">
        <div class="fc-band-in">
          <div class="fc-band-top">
            <h1 class="fc-brand ui-largetitle" data-appname>Flashcards</h1>
            <div class="fc-bandbtns"><button class="fc-bandbtn" type="button" data-add aria-label="New set"></button></div>
          </div>
          <div class="fc-hero" id="hero"></div>
        </div>
      </div>
      <label class="fc-search" id="search-wrap"><span id="search-ic"></span><input enterkeyhint="search" id="search" type="search" placeholder="Search your sets and cards" autocomplete="off"><button class="clr" type="button" id="search-clr" hidden aria-label="Clear"></button></label>
      <div class="fc-in" id="home-main">
        <div class="fc-stats" id="stats"></div>
        <div class="fc-sec" id="sets-sec">
          <div class="fc-sechead"><h2>Your sets</h2><button class="fc-link" type="button" id="home-import">Import</button></div>
          <div class="fc-sets" id="sets"></div>
          <div class="fc-empty" id="home-empty" hidden></div>
          <button class="fc-librow" type="button" id="lib-row"><span class="ic" id="lib-ic"></span><span style="min-width:0"><b>Ready-made sets</b><span class="s">French, capitals, the Tudors and more</span></span><span id="lib-chev"></span></button>
        </div>
        <div class="fc-sec" id="week-sec">
          <div class="fc-sechead"><h2>This week</h2><button class="fc-link" type="button" id="week-all">See all</button></div>
          <button class="fc-weekcard" type="button" id="week-card"><div class="fc-weekhead" id="week-head"></div><div id="week-bars"></div></button>
        </div>
        <div class="fc-sec" id="badges-sec">
          <div class="fc-sechead"><h2>Achievements</h2><button class="fc-link" type="button" id="badges-all">View all</button></div>
          <div class="fc-badges" id="badges"></div>
        </div>
      </div>
      <div class="fc-in fc-results" id="results" hidden></div>
    </div>
  </section>

  <!-- A set -->
  <section class="ui-screen" id="set" data-sub="Your sets, on this phone" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title" id="set-nav"></div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" id="set-share" aria-label="Copy as text"></button><button class="ui-navbtn" type="button" id="set-more" aria-label="More"></button></div>
    </header>
    <div class="ui-scroll">
      <div class="fc-in">
        <div class="fc-sethead"><h1 class="fc-settitle ui-largetitle" id="set-title"></h1><div class="fc-setmeta" id="set-meta"></div></div>
        <div class="fc-carousel" id="peek"></div>
        <div class="fc-dots" id="dots"></div>
        <div class="fc-modes" id="modes"></div>
        <div class="fc-exam" id="exam-box"></div>
        <div class="fc-sec"><div class="fc-sechead"><h2>Your progress</h2></div><div class="fc-prog" id="prog"></div></div>
        <div class="fc-sec"><div class="fc-sechead"><h2 id="terms-head">Terms</h2><button class="fc-link" type="button" id="set-edit">Edit</button></div><div class="fc-sorts" id="sorts"></div><div class="fc-terms" id="terms"></div></div>
      </div>
    </div>
  </section>

  <!-- Flashcards -->
  <section class="ui-screen fc-study" id="flash" hidden>
    <header class="ui-nav show-title">
      <div class="ui-nav-l"><button class="ui-navbtn" type="button" data-close aria-label="Close"></button></div>
      <div class="ui-nav-title ui-num" id="fl-pos"></div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-opts="flash" aria-label="Options"></button></div>
    </header>
    <div class="fc-line"><i id="fl-line"></i></div>
    <div id="fl-play" style="flex:1;display:flex;flex-direction:column;min-height:0">
      <div class="fc-edge"><b class="learn" id="fl-learn" aria-label="Still learning">0</b><b class="know" id="fl-know" aria-label="Know">0</b></div>
      <div class="ui-stage">
        <div class="ui-face-wrap fc-cardwrap" id="fl-wrap"><i class="fc-line2" aria-hidden="true"></i><span id="fl-peg" aria-hidden="true"></span>
          <div class="ui-face-card" id="fl-card">
            <div class="ui-face front"><span class="side" id="fl-sf"></span><img class="fc-img" id="fl-imgf" alt="" hidden><div class="say" id="fl-front"></div><div class="tint know"><span>Know</span></div><div class="tint learn"><span>Still learning</span></div></div>
            <div class="ui-face back"><span class="side" id="fl-sb"></span><img class="fc-img" id="fl-imgb" alt="" hidden><div class="say" id="fl-back"></div><div class="tint know"><span>Know</span></div><div class="tint learn"><span>Still learning</span></div></div>
          </div>
        </div>
      </div>
      <p class="fc-hint" id="fl-hint">Tap the card to flip it. Swipe right if you know it, left if not.</p>
      <div class="fc-cardbar">
        <button class="ui-iconbtn" type="button" id="fl-undo" aria-label="Undo"></button>
        <div class="r">
          <button class="ui-iconbtn" type="button" id="fl-play-btn" aria-label="Play through the cards"></button>
          <button class="ui-iconbtn" type="button" id="fl-say" aria-label="Read aloud"></button>
          <button class="ui-iconbtn" type="button" id="fl-star" aria-label="Star"></button>
        </div>
      </div>
    </div>
    <div class="fc-done" id="fl-done" hidden></div>
  </section>

  <!-- Learn -->
  <section class="ui-screen fc-study" id="learn" hidden>
    <header class="ui-nav show-title">
      <div class="ui-nav-l"><button class="ui-navbtn" type="button" data-close aria-label="Close"></button></div>
      <div class="ui-nav-title" id="ln-title">Learn</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-opts="learn" aria-label="Options"></button></div>
    </header>
    <div class="fc-segbar" id="ln-bar"><i style="background:var(--good)"></i><i style="background:var(--accent)"></i></div>
    <div class="fc-learnbody" id="ln-body"></div>
    <div class="ui-bar clear" id="ln-cta" hidden><button class="ui-btn block" type="button" id="ln-next">Continue</button></div>
  </section>

  <!-- Test -->
  <section class="ui-screen fc-study" id="test" hidden>
    <header class="ui-nav show-title">
      <div class="ui-nav-l"><button class="ui-navbtn" type="button" data-close aria-label="Close"></button></div>
      <div class="ui-nav-title" id="ts-title">Practice test</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" id="ts-again" aria-label="New test"></button></div>
    </header>
    <div class="fc-line"><i id="ts-line"></i></div>
    <div class="ui-scroll" id="ts-body"></div>
  </section>

  <!-- Match -->
  <section class="ui-screen fc-study" id="match" hidden>
    <header class="ui-nav show-title">
      <div class="ui-nav-l"><button class="ui-navbtn" type="button" data-close aria-label="Close"></button></div>
      <div class="ui-nav-title">Match</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="fc-intro" id="mt-intro"></div>
    <div class="fc-timer" id="mt-time" hidden>0:00.0</div>
    <p class="fc-matchhint" id="mt-hint" hidden>Tap a term, then the definition that goes with it.</p>
    <div class="ui-tiles" id="mt-grid" hidden></div>
    <div class="fc-done" id="mt-done" hidden></div>
  </section>

  <!-- Make or change a set -->
  <section class="ui-screen" id="edit" hidden>
    <header class="ui-nav show-title">
      <div class="ui-nav-l"><button class="ui-navbtn" type="button" id="ed-cancel">Cancel</button></div>
      <div class="ui-nav-title" id="ed-title">Create a set</div>
      <div class="ui-nav-r"><button class="ui-navbtn strong" type="button" id="ed-done">Done</button></div>
    </header>
    <div class="ui-scroll" id="ed-scroll">
      <div class="fc-in">
        <div class="fc-editmeta">
          <div class="fc-field big"><input enterkeyhint="done" id="ed-name" type="text" maxlength="80" autocomplete="off" placeholder="Subject, chapter, unit"><label for="ed-name">Title</label></div>
          <div class="fc-field"><input enterkeyhint="done" id="ed-desc" type="text" maxlength="160" autocomplete="off" placeholder="Add a description"><label for="ed-desc">Description</label></div>
          <div class="fc-langs">
            <div class="fc-field"><select id="ed-tl"></select><label for="ed-tl">Term language</label></div>
            <div class="fc-field"><select id="ed-dl"></select><label for="ed-dl">Definition language</label></div>
          </div>
        </div>
        <div class="fc-editacts" id="ed-acts"></div>
        <div class="fc-ecards" id="ed-cards"></div>
      </div>
    </div>
    <button class="fc-fab" type="button" id="ed-add" aria-label="Add a card"></button>
  </section>


  <!-- Review: spaced, a day at a time -->
  <section class="ui-screen fc-study" id="review" hidden>
    <header class="ui-nav show-title">
      <div class="ui-nav-l"><button class="ui-navbtn" type="button" data-close aria-label="Close"></button></div>
      <div class="ui-nav-title" id="rv-title">Review</div>
      <div class="ui-nav-r"><button class="ui-navbtn" type="button" data-opts="review" aria-label="Options"></button></div>
    </header>
    <div id="rv-play" style="flex:1;display:flex;flex-direction:column;min-height:0">
      <div class="fc-rvcounts" id="rv-counts"></div>
      <div class="fc-rvbody">
        <div class="fc-rvcard" id="rv-card" role="button" tabindex="0" aria-label="Show the answer">
          <span class="side" id="rv-sf"></span>
          <img class="fc-img" id="rv-imgf" alt="" hidden>
          <div class="q" id="rv-front"></div>
          <div class="a" id="rv-ans" hidden><i></i><span class="side" id="rv-sb"></span><img class="fc-img" id="rv-imgb" alt="" hidden><div class="t" id="rv-back"></div></div>
        </div>
        <div class="fc-rvtools">
          <button class="ui-iconbtn" type="button" id="rv-undo" aria-label="Undo"></button>
          <div class="r">
            <button class="ui-iconbtn" type="button" id="rv-why" aria-label="Explain this card"></button>
            <button class="ui-iconbtn" type="button" id="rv-say" aria-label="Read aloud"></button>
            <button class="ui-iconbtn" type="button" id="rv-edit" aria-label="Edit card"></button>
            <button class="ui-iconbtn" type="button" id="rv-star" aria-label="Star"></button>
          </div>
        </div>
      </div>
      <div class="fc-rvbar">
        <button class="ui-btn block" type="button" id="rv-show">Show answer</button>
        <div class="fc-rate" id="rv-rate" hidden>
          <button class="again" type="button" data-b="1"><b>Again</b><span></span></button>
          <button class="hard" type="button" data-b="2"><b>Hard</b><span></span></button>
          <button class="good" type="button" data-b="3"><b>Good</b><span></span></button>
          <button class="easy" type="button" data-b="4"><b>Easy</b><span></span></button>
        </div>
      </div>
    </div>
    <div class="fc-done" id="rv-done" hidden></div>
  </section>

  <!-- Progress -->
  <section class="ui-screen" id="progress" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Progress</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll"><div class="fc-in">
      <div class="ui-head"><h1 class="ui-largetitle">Progress</h1></div>
      <div class="fc-today" id="pr-today"></div>
      <div class="ui-pad" style="margin-top:22px"><div class="ui-seg" id="pr-range"><button type="button" data-v="7">Week</button><button type="button" data-v="30">Month</button></div></div>
      <div class="fc-figs" id="pr-figs"></div>
      <div class="fc-sec"><div class="fc-sechead"><h2>Cards studied</h2></div><div class="fc-chart" id="pr-cards"></div></div>
      <div class="fc-sec"><div class="fc-sechead"><h2>Time studying</h2></div><div class="fc-chart" id="pr-time"></div></div>
      <div class="fc-sec" id="pr-forecast-sec"><div class="fc-sechead"><h2>Coming up for review</h2></div><div class="fc-chart" id="pr-forecast"></div></div>
      <div class="fc-sec"><div class="fc-sechead"><h2>Your cards</h2></div><div class="fc-chart" id="pr-state"></div></div>
      <div class="fc-sec" id="pr-hard-sec"><div class="fc-sechead"><h2>Cards you miss most</h2></div><div class="fc-plist" id="pr-hard"></div></div>
      <div class="fc-sec" id="pr-sets-sec"><div class="fc-sechead"><h2>Each set</h2></div><div class="fc-plist" id="pr-sets"></div></div>
      <div style="height:28px"></div>
    </div></div>
  </section>

  <!-- Ready-made sets -->
  <section class="ui-screen" id="library" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Ready-made sets</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll"><div class="fc-in">
      <div class="ui-head"><h1 class="ui-largetitle">Ready-made sets</h1><p class="ui-subhead">Checked sets to start from. Add one and it’s yours to change.</p></div>
      <div id="lib-list"></div>
      <div style="height:28px"></div>
    </div></div>
  </section>

  <!-- Achievements -->
  <section class="ui-screen" id="awards" hidden>
    <header class="ui-nav">
      <div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div>
      <div class="ui-nav-title">Achievements</div>
      <div class="ui-nav-r"></div>
    </header>
    <div class="ui-scroll"><div class="fc-in"><div class="ui-head"><h1 class="ui-largetitle">Achievements</h1><p class="ui-subhead" id="aw-sub"></p></div><div class="fc-badgegrid" id="aw-grid" style="margin-top:18px"></div></div></div>
  </section>
</div>

<!-- Options for each way of studying -->
<div class="ui-sheet" id="opts" hidden role="dialog" aria-label="Options">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="op-title">Options</h2><button class="ui-navbtn strong" type="button" id="op-done">Done</button></div>
  <div class="ui-sheet-body">
    <div class="ui-section" style="margin-top:8px"><div class="ui-section-head"><h3 class="ui-headline">Answer with</h3></div><div class="ui-pad"><div class="ui-seg" id="op-front"><button type="button" data-v="term">Definition</button><button type="button" data-v="def">Term</button></div></div></div>
    <div class="ui-section" style="margin-top:22px"><div class="ui-list">
      <div class="ui-row" id="op-shuffle-row"><span class="ui-row-main"><span class="ui-row-title">Shuffle</span></span><button class="ui-switch" type="button" role="switch" id="op-shuffle" aria-label="Shuffle"></button></div>
      <div class="ui-row" id="op-starred-row"><span class="ui-row-main"><span class="ui-row-title">Starred cards only</span><span class="ui-row-sub" id="op-starred-sub"></span></span><button class="ui-switch" type="button" role="switch" id="op-starred" aria-label="Starred cards only"></button></div>
      <div class="ui-row" id="op-say-row"><span class="ui-row-main"><span class="ui-row-title">Read cards aloud</span></span><button class="ui-switch" type="button" role="switch" id="op-say" aria-label="Read cards aloud"></button></div>
    </div></div>
    <div class="ui-section" style="margin-top:22px" id="op-review">
      <div class="ui-section-head"><h3 class="ui-headline">Review</h3></div>
      <div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">New cards a day</span><span class="ui-row-sub" id="op-new-sub">For each set</span></span><div class="ui-stepper"><button type="button" id="op-new-dn" aria-label="Fewer"></button><span id="op-new">20</span><button type="button" id="op-new-up" aria-label="More"></button></div></div>
      </div>
    </div>
    <div class="ui-section" style="margin-top:22px" id="op-learn">
      <div class="ui-section-head"><h3 class="ui-headline">Question types</h3></div>
      <div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Pick the answer</span></span><button class="ui-switch" type="button" role="switch" id="op-mc" aria-label="Pick the answer"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Type the answer</span></span><button class="ui-switch" type="button" role="switch" id="op-written" aria-label="Type the answer"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Count small typos as right</span></span><button class="ui-switch" type="button" role="switch" id="op-smart" aria-label="Count small typos as right"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Cards in a round</span></span><div class="ui-stepper"><button type="button" id="op-round-dn" aria-label="Fewer"></button><span id="op-round">7</span><button type="button" id="op-round-up" aria-label="More"></button></div></div>
      </div>
    </div>
    <div class="ui-section" style="margin-top:22px" id="op-reset-sec"><div class="ui-list"><button class="ui-row center" type="button" id="op-reset"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Start this set again from scratch</span></span></button></div></div>
  </div>
</div>

<!-- Bring cards in -->
<div class="ui-sheet full" id="import" hidden role="dialog" aria-label="Import">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="im-cancel">Cancel</button><h2>Import</h2><button class="ui-navbtn strong" type="button" id="im-add" disabled>Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-subhead" style="margin:4px 0 14px">In your other app, open a set and copy it as text. Paste it here: one card a line, with a tab between the term and its definition.</p>
    <input enterkeyhint="done" class="ui-input" id="im-title" type="text" placeholder="Title, like Spanish verbs" autocomplete="off" maxlength="80" style="margin-bottom:10px">
    <textarea class="ui-input" id="im-text" placeholder="hablar&#9;to speak&#10;comer&#9;to eat" rows="8"></textarea>
    <p class="ui-footnote" id="im-count" style="margin-top:10px"></p>
  </div></div>
</div>

<!-- Make cards from notes -->
<div class="ui-sheet full" id="notes" hidden role="dialog" aria-label="Make cards from notes">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="nt-cancel">Cancel</button><h2>From your notes</h2><button class="ui-navbtn strong" type="button" id="nt-add" disabled>Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="nt-body"></div></div>
</div>

<!-- Test set-up -->
<div class="ui-sheet" id="tsetup" hidden role="dialog" aria-label="Set up the test">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="tu-cancel">Cancel</button><h2>Practice test</h2><button class="ui-navbtn strong" type="button" id="tu-go">Start</button></div>
  <div class="ui-sheet-body">
    <div class="ui-section" style="margin-top:8px"><div class="ui-section-head"><h3 class="ui-headline">Questions</h3></div><div class="ui-pad"><div class="ui-chips" id="tu-count"></div></div></div>
    <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Answer with</h3></div><div class="ui-pad"><div class="ui-seg" id="tu-with"><button type="button" data-v="def">Definition</button><button type="button" data-v="term">Term</button></div></div></div>
    <div class="ui-section" style="margin-top:22px"><div class="ui-list">
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">True or false</span></span><button class="ui-switch" type="button" role="switch" data-k="tf" aria-label="True or false"></button></div>
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Pick the answer</span></span><button class="ui-switch" type="button" role="switch" data-k="mc" aria-label="Pick the answer"></button></div>
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Type the answer</span></span><button class="ui-switch" type="button" role="switch" data-k="wr" aria-label="Type the answer"></button></div>
    </div></div>
  </div>
</div>

<!-- A set's actions -->
<div class="ui-sheet" id="more" hidden role="dialog" aria-label="Set">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="mo-title">Set</h2><button class="ui-navbtn strong" type="button" id="mo-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-section" style="margin-top:8px"><div class="ui-list" id="mo-list"></div></div></div>
</div>

<!-- Copy a set out -->
<div class="ui-sheet" id="copy" hidden role="dialog" aria-label="Copy as text">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Copy as text</h2><button class="ui-navbtn strong" type="button" id="cp-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-subhead" style="margin:4px 0 12px">One card a line, with a tab between the sides. Most flashcard apps can bring that in.</p>
    <textarea class="ui-input" id="cp-text" rows="8" readonly></textarea>
    <button class="ui-btn block" type="button" id="cp-go" style="margin-top:14px">Copy</button>
  </div></div>
</div>


<!-- Why a card's answer is what it is, by the phone's AI -->
<div class="ui-sheet" id="why" hidden role="dialog" aria-label="Explain">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Explained</h2><button class="ui-navbtn strong" type="button" id="why-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="why-body"></div></div>
</div>

<!-- Change a card while studying -->
<div class="ui-sheet" id="cedit" hidden role="dialog" aria-label="Edit card">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="ce-cancel">Cancel</button><h2>Edit card</h2><button class="ui-navbtn strong" type="button" id="ce-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="fc-field"><textarea id="ce-t" rows="2" autocomplete="off"></textarea><label for="ce-t">Term</label></div>
    <div class="fc-field" style="margin-top:16px"><textarea id="ce-d" rows="3" autocomplete="off"></textarea><label for="ce-d">Definition</label></div>
  </div></div>
</div>

<!-- An exam date for a set -->
<div class="ui-sheet" id="exam" hidden role="dialog" aria-label="Exam date">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="ex-cancel">Cancel</button><h2>Exam date</h2><button class="ui-navbtn strong" type="button" id="ex-save">Save</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-subhead" style="margin:4px 0 14px">Review spreads the new cards over the days you have, and brings every card back before the day.</p>
    <div class="ui-chips" id="ex-quick"></div>
    <div class="fc-field" style="margin-top:18px"><input id="ex-date" type="date"><label for="ex-date">Or pick the day</label></div>
    <p class="ui-footnote" id="ex-plan" style="margin-top:14px"></p>
    <button class="ui-btn block danger" type="button" id="ex-del" style="margin-top:20px">Remove the date</button>
  </div></div>
</div>

<!-- How many cards a day -->
<div class="ui-sheet" id="goal" hidden role="dialog" aria-label="Daily goal">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Daily goal</h2><button class="ui-navbtn strong" type="button" id="gl-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><p class="ui-subhead" style="margin:4px 0 14px">How many cards would you like to study each day? Every way of studying counts.</p><div class="ui-chips" id="gl-n"></div><div style="height:12px"></div></div></div>
</div>

<!-- A ready-made set, before it is added -->
<div class="ui-sheet" id="libset" hidden role="dialog" aria-label="Ready-made set">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="ls-title">Set</h2><button class="ui-navbtn strong" type="button" id="ls-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad"><p class="ui-subhead" id="ls-sub" style="margin:4px 0 14px"></p><div class="fc-lsprev" id="ls-cards"></div><button class="ui-btn block" type="button" id="ls-add" style="margin-top:18px">Add to my sets</button><div style="height:8px"></div></div></div>
</div>

<!-- A picture on a card -->
<div class="ui-sheet" id="pic" hidden role="dialog" aria-label="Picture">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Picture</h2><button class="ui-navbtn strong" type="button" id="pc-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad" id="pc-body"></div></div>
</div>

<!-- Streak -->
<div class="ui-sheet" id="streak" hidden role="dialog" aria-label="Your streak">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Your streak</h2><button class="ui-navbtn strong" type="button" id="sk-done">Done</button></div>
  <div class="ui-sheet-body"><div class="fc-streakhead" id="sk-head"></div><div id="sk-cal"></div><div style="height:16px"></div></div>
</div>

<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'cards:v2', DAY = 864e5;
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var plural = function (n, w, ws) { return n + ' ' + (n === 1 ? w : (ws || w + 's')); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var host = window.host || null;
  // Nothing came back: was it a "Not now" of theirs? The phone says so (AppFrame.tsx, 22 December 2026), so nobody is told to check a good signal.
  async function saidNo() { try { return !!host && (await host.get('host:no')) === true; } catch (e) { return false; } }
  var LANGS = [['', 'Not set'], ['en-GB', 'English'], ['es-ES', 'Spanish'], ['fr-FR', 'French'], ['de-DE', 'German'], ['it-IT', 'Italian'], ['pt-PT', 'Portuguese'], ['nl-NL', 'Dutch'], ['zh-CN', 'Chinese'], ['ja-JP', 'Japanese'], ['ko-KR', 'Korean'], ['ar-SA', 'Arabic'], ['ru-RU', 'Russian'], ['hi-IN', 'Hindi'], ['la', 'Latin']];
  var COVERS = ['#2f6b4c', '#c2553a', '#3f6f9f', '#8a5a9c', '#a9781a', '#33808a'];
  // the string (22 December 2026): cards that are waiting hang from it by wooden pegs, as people hang them up in the room they learn in
  var PEG = '<svg class="fc-peg" viewBox="0 0 14 34" aria-hidden="true"><path d="M2.300 1.400c1.500-.7 3-.6 4.100.1l.2 31.300c-1.400.7-3 .5-4-.4C1.700 22 1.500 11 2.300 1.400z" fill="#e2b77f"/><path d="M7.500 1.600c1.200-.8 3-.9 4.300-.2.8 10 .7 20.600-.2 31-1.200.8-2.700.9-3.900.3z" fill="#c9975a"/><path d="M1.500 13.800c3.600-1 7.500-1.100 11.200-.1l-.1 3c-3.600-.8-7.400-.8-11 .1z" fill="#8d8f94"/></svg>';
  function hang(list) {
    var at = [[17.500, -4, 26], [50, 2.500, 36], [82.500, 5, 25]];
    return '<div class="fc-string" aria-hidden="true"><svg viewBox="0 0 402 60" preserveAspectRatio="none"><path d="M-4 16C90 47 300 52 406 12" fill="none" vector-effect="non-scaling-stroke"/></svg>' + list.map(function (c, i) {
      return '<div class="fc-hung" style="left:' + at[i][0] + '%;top:' + at[i][2] + 'px;--t:' + at[i][1] + 'deg;--c:' + c[1] + '">' + PEG + '<span><b class="' + (c[0].length > 9 ? 'long' : '') + '">' + esc(c[0]) + '</b></span></div>'; }).join('') + '</div>';
  }
  // up to three to hang up: those due first, then any, the short ones, each set in its own colour
  function waiting() {
    var end = endToday(), all = [];
    S.sets.forEach(function (st, n) { var cap = UI.on('review'); st.cards.forEach(function (c, i) { var p = S.srs[c.id], due = cap && p && p.q && p.due <= end; if (c.t && c.t.length <= 22) all.push({ c: [c.t, COVERS[n % COVERS.length]], k: (due ? 0 : 100) + i + n * .1 + (c.t.length > 14 ? 50 : 0) }); }); });
    all.sort(function (a, b) { return a.k - b.k; });
    return all.slice(0, 3).map(function (x) { return x.c; });
  }
  var FIRST = [['le chat', '#c2553a'], ['7 \\u00d7 8', '#2f6b4c'], ['H\\u2082O', '#3f6f9f']];


  /* ---------- drawings, all our own ---------- */
  var ART = {
    hero: function () {
      return '<svg class="fc-art" viewBox="0 0 214 188" aria-hidden="true"><circle cx="178" cy="34" r="58" style="fill:var(--tint)"/><circle cx="160" cy="186" r="76" style="fill:var(--yellow)"/>' +
        '<g class="ui-bob"><g transform="rotate(-12 108 78)"><rect x="50" y="40" width="122" height="80" rx="14" fill="#fff"/><path d="M64 40h94a14 14 0 0 1 14 14v6H50v-6a14 14 0 0 1 14-14z" style="fill:var(--yellow)"/><rect x="66" y="78" width="76" height="9" rx="4.5" style="fill:var(--accent)"/><rect x="66" y="95" width="50" height="9" rx="4.5" style="fill:var(--sky)"/></g></g>' +
        '<g class="ui-bob" style="animation-delay:-2.4s"><g transform="rotate(9 140 128)"><rect x="84" y="98" width="114" height="74" rx="14" style="fill:var(--wash)"/><rect x="104" y="126" width="66" height="10" rx="5" fill="#282e3e"/><rect x="104" y="144" width="42" height="8" rx="4" style="fill:var(--sky)"/></g></g></svg>';
    },
    empty: function () {
      return '<svg viewBox="0 0 190 144" aria-hidden="true"><circle cx="95" cy="76" r="62" style="fill:var(--accent-soft)"/><g transform="rotate(-11 95 70)"><rect x="46" y="40" width="102" height="66" rx="13" style="fill:var(--sky)"/></g>' +
        '<g transform="rotate(5 95 76)"><rect x="49" y="52" width="102" height="66" rx="13" fill="#282e3e" opacity=".07"/><rect x="48" y="46" width="102" height="66" rx="13" fill="#fff"/><path d="M61 46h76a13 13 0 0 1 13 13v4H48v-4a13 13 0 0 1 13-13z" style="fill:var(--yellow)"/><rect x="62" y="78" width="60" height="8" rx="4" style="fill:var(--accent)"/><rect x="62" y="93" width="40" height="8" rx="4" style="fill:var(--sky)"/></g>' +
        '<circle cx="146" cy="112" r="20" style="fill:var(--accent)"/><path d="M146 103v18M137 112h18" style="stroke:var(--accent-ink)" stroke-width="3.4" stroke-linecap="round"/></svg>';
    },
    cheer: function () {
      return '<svg class="art" viewBox="0 0 220 160" aria-hidden="true"><circle cx="110" cy="90" r="66" style="fill:var(--accent-soft)"/>' +
        '<rect x="36" y="30" width="12" height="6" rx="3" style="fill:var(--yellow)" transform="rotate(-24 42 33)"/><rect x="176" y="36" width="12" height="6" rx="3" fill="#18ae79" transform="rotate(30 182 39)"/><rect x="26" y="112" width="11" height="6" rx="3" fill="#f2732b" transform="rotate(18 31 115)"/><rect x="186" y="116" width="11" height="6" rx="3" style="fill:var(--accent)" transform="rotate(-36 191 119)"/><circle cx="66" cy="18" r="4" style="fill:var(--accent)"/><circle cx="156" cy="16" r="4" fill="#f2732b"/>' +
        '<g transform="rotate(-14 98 92)"><rect x="52" y="56" width="92" height="62" rx="12" style="fill:var(--sky)"/></g><g transform="rotate(-2 104 92)"><rect x="58" y="60" width="92" height="62" rx="12" fill="#fff"/><path d="M70 60h68a12 12 0 0 1 12 12v4H58v-4a12 12 0 0 1 12-12z" style="fill:var(--yellow)"/><rect x="72" y="90" width="54" height="8" rx="4" style="fill:var(--accent)"/><rect x="72" y="104" width="34" height="8" rx="4" style="fill:var(--sky)"/></g>' +
        '<circle cx="152" cy="118" r="25" fill="#18ae79"/><path d="M141 118.5l7.5 7.5 14-15" stroke="#fff" stroke-width="4.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    },
    clock: function () {
      return '<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="80" r="64" style="fill:var(--accent-soft)"/><rect x="64" y="14" width="22" height="12" rx="6" fill="#282e3e"/><rect x="71" y="22" width="8" height="12" fill="#282e3e"/><circle cx="75" cy="84" r="44" fill="#fff"/><circle cx="75" cy="84" r="44" fill="none" style="stroke:var(--accent)" stroke-width="8"/>' +
        '<path d="M75 84V56" stroke="#282e3e" stroke-width="6" stroke-linecap="round"/><path d="M75 84l18 12" style="stroke:var(--yellow)" stroke-width="6" stroke-linecap="round"/><circle cx="75" cy="84" r="6" fill="#282e3e"/><path d="M114 40l8-8" stroke="#282e3e" stroke-width="6" stroke-linecap="round"/></svg>';
    },
    cover: function (c) { return '<svg class="pegged" viewBox="0 0 44 50" aria-hidden="true"><path d="M5 12.500c11-.6 23-.7 34 .1.8 11 .8 22-.1 33-11 .8-23 .8-34-.1-.8-11-.8-22 .1-33z" fill="' + c + '"/><path d="M12 28.500h20M12 35h12" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".85"/><rect x="18.500" y="3" width="3.600" height="17" rx="1.300" fill="#e2b77f"/><rect x="22.500" y="3" width="3.600" height="17" rx="1.300" fill="#c9975a"/><rect x="18" y="9.500" width="8.600" height="1.900" rx=".6" fill="#8d8f94"/></svg>'; },
    lib: function (k, c) {
      var w = 'fill="#fff"';
      if (k === 'lang') return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M6 5h18a3.5 3.5 0 0 1 3.5 3.5v9A3.5 3.5 0 0 1 24 21H13l-5.5 4.5V21H6a3.5 3.5 0 0 1-3.5-3.5v-9A3.5 3.5 0 0 1 6 5z" fill="' + c + '"/><rect x="8" y="10" width="14" height="2.6" rx="1.3" ' + w + '/><rect x="8" y="14.6" width="9" height="2.6" rx="1.3" ' + w + ' opacity=".75"/></svg>';
      if (k === 'sci') return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M11.5 3.5h7M12.5 3.5v8.2L5.6 23.4A2.6 2.6 0 0 0 7.9 27.3h14.2a2.6 2.6 0 0 0 2.3-3.9l-6.9-11.7V3.5" fill="' + c + '" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/><path d="M8.6 21h12.8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="13" cy="17" r="1.6" ' + w + '/><circle cx="17.2" cy="18.6" r="1.1" ' + w + '/></svg>';
      if (k === 'maths') return '<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="3" y="3" width="24" height="24" rx="7" fill="' + c + '"/><path d="M9 9.5l5 5M14 9.5l-5 5M17.5 12h5M8.5 20.5h5M11 18v5M17.5 18.8h5M17.5 22.2h5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
      if (k === 'hist') return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4.5 22.5L3 9.5l6.8 5.2L15 6l5.2 8.7L27 9.5l-1.5 13z" fill="' + c + '" stroke="' + c + '" stroke-width="1.6" stroke-linejoin="round"/><rect x="5" y="24" width="20" height="3" rx="1.5" fill="' + c + '"/><circle cx="15" cy="17" r="2" ' + w + '/></svg>';
      if (k === 'geo') return '<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="12" fill="' + c + '"/><path d="M3.5 15h23M15 3c3.6 3.4 5.2 7.4 5.2 12S18.6 23.6 15 27c-3.6-3.4-5.2-7.4-5.2-12S11.4 6.4 15 3z" fill="none" stroke="#fff" stroke-width="2"/></svg>';
      return '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 7.5C12 5.4 8 5 3.5 5.8v17c4.5-.8 8.5-.4 11.5 1.7 3-2.1 7-2.5 11.5-1.7v-17C22 5 18 5.4 15 7.5z" fill="' + c + '"/><path d="M15 8v15.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
    },
    mode: {
      review: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="5" y="5" width="19" height="25" rx="5" style="fill:var(--sky)"/><rect x="9" y="11.5" width="11" height="3" rx="1.5" style="fill:var(--accent)"/><rect x="9" y="17.5" width="7" height="3" rx="1.5" style="fill:var(--accent)" opacity=".6"/><circle cx="25.5" cy="24" r="8.5" style="fill:var(--yellow)"/><path d="M25.5 19.3v5l3.2 2" fill="none" stroke="#282e3e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      flash: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="11" y="7" width="20" height="24" rx="5" style="fill:var(--sky)" transform="rotate(12 21 19)"/><rect x="6" y="6" width="20" height="25" rx="5" style="fill:var(--accent)"/><rect x="10" y="15" width="12" height="3" rx="1.5" fill="#fff"/><rect x="10" y="21" width="8" height="3" rx="1.5" fill="#fff" opacity=".7"/></svg>',
      learn: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><path d="M30 18a12 12 0 1 1-4.2-9.1" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round"/><path d="M27.5 3.5l-1.2 6.6-6.6-1" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="18" r="5" style="fill:var(--yellow)"/></svg>',
      test: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="4" width="22" height="28" rx="5" style="fill:var(--sky)"/><rect x="12" y="11" width="12" height="3.2" rx="1.6" style="fill:var(--accent)"/><rect x="12" y="17.5" width="12" height="3.2" rx="1.6" style="fill:var(--accent)"/><rect x="12" y="24" width="7" height="3.2" rx="1.6" style="fill:var(--accent)"/><circle cx="28" cy="27" r="6.5" fill="#18ae79"/><path d="M25.2 27.2l2 2 3.8-4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      match: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="4" y="7" width="14" height="19" rx="4" style="fill:var(--accent)"/><rect x="18" y="11" width="14" height="19" rx="4" style="fill:var(--yellow)"/><path d="M14 17h8" stroke="#282e3e" stroke-width="3" stroke-linecap="round"/></svg>'
    },
    badge: {
      first: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="#2a6a4a"/><path d="M32 9l20 11.6v22.8L32 55 12 43.4V20.6z" fill="#3c8560"/><rect x="23" y="20" width="18" height="23" rx="4" fill="#cfe5d8" transform="rotate(10 32 31)"/><rect x="21" y="19" width="18" height="23" rx="4" fill="#fff"/><rect x="25" y="27" width="10" height="3" rx="1.5" fill="#2a6a4a"/><rect x="25" y="33" width="7" height="3" rx="1.5" fill="#ffcd1f"/></svg>',
      streak3: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#ffe1cc"/><circle cx="32" cy="30" r="23" fill="#f2732b"/><path d="M32 14c4.5 6 10 9.5 10 17a10 10 0 0 1-20 0c0-4.5 2.4-7 4.6-9.2.2 3.4 1.4 5.6 3.4 6.8-1.2-6.2.8-10.6 2-14.6z" fill="#fff"/><rect x="21" y="47" width="22" height="14" rx="7" fill="#282e3e"/><text x="32" y="57.6" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="10" font-weight="800" fill="#fff">3</text></svg>',
      streak7: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#ffd7d7"/><circle cx="32" cy="30" r="23" fill="#e0475b"/><path d="M32 14c4.5 6 10 9.5 10 17a10 10 0 0 1-20 0c0-4.5 2.4-7 4.6-9.2.2 3.4 1.4 5.6 3.4 6.8-1.2-6.2.8-10.6 2-14.6z" fill="#fff"/><rect x="21" y="47" width="22" height="14" rx="7" fill="#282e3e"/><text x="32" y="57.6" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="10" font-weight="800" fill="#fff">7</text></svg>',
      perfect: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l24 9v17c0 16-10 27-24 33C18 56 8 45 8 29V12z" fill="#18ae79"/><path d="M32 9l18 6.8V29c0 12.4-7.6 21-18 26-10.4-5-18-13.6-18-26V15.8z" fill="#2fc48e"/><path d="M22 31.5l7 7 13.5-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      speedy: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#e6deff"/><circle cx="32" cy="32" r="23" fill="#7c5cff"/><path d="M35 13L21 35h10l-3 16 15-23H33z" fill="#ffcd1f"/></svg>',
      learned: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="3" width="58" height="58" rx="18" fill="#cdf3f0"/><rect x="9" y="9" width="46" height="46" rx="14" fill="#0fa3b1"/><path d="M32 18l17 8-17 8-17-8z" fill="#fff"/><path d="M22 31v8c3 3 6 4.5 10 4.5s7-1.5 10-4.5v-8" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M49 26v10" stroke="#ffcd1f" stroke-width="3.4" stroke-linecap="round"/></svg>',
      hundred: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 2l6.2 8.4 10.2-2.6 1.4 10.4 9.8 3.8-4.6 9.4 4.6 9.4-9.8 3.8-1.4 10.4-10.2-2.6L32 61l-6.2-8.4-10.2 2.6-1.4-10.4-9.8-3.8 4.6-9.4-4.6-9.4 9.8-3.8 1.4-10.4 10.2 2.6z" fill="#ffcd1f"/><circle cx="32" cy="32" r="18" fill="#fff3c4"/><text x="32" y="37.5" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="15" font-weight="800" fill="#282e3e">100</text></svg>'
    }
  };
  var AWARDS = [
    ['first', 'First set', 'Make or bring in your first set.'],
    ['streak3', '3-day streak', 'Study three days in a row.'],
    ['perfect', 'Perfect test', 'Score 100% on a practice test.'],
    ['speedy', 'Quick match', 'Finish Match in under 30 seconds.'],
    ['learned', 'Learned a set', 'Know every card in a set, in Learn or Review.'],
    ['streak7', '7-day streak', 'Study seven days in a row.'],
    ['hundred', '100 cards known', 'Know 100 cards across your sets.']
  ];
  function donut(parts, size, w, inner) {
    var r = (size - w) / 2, c = 2 * Math.PI * r, total = parts.reduce(function (n, p) { return n + p.v; }, 0) || 1, at = 0;
    var arcs = parts.map(function (p) { var len = c * p.v / total, s = '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + p.c + '" stroke-width="' + w + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (c - len).toFixed(2) + '" stroke-dashoffset="' + (-at).toFixed(2) + '"/>'; at += len; return p.v ? s : ''; }).join('');
    return '<div style="position:relative;width:' + size + 'px;height:' + size + 'px;flex:none"><svg width="' + size + '" height="' + size + '" style="transform:rotate(-90deg)"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--fill)" stroke-width="' + w + '"/>' + arcs + '</svg><div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center">' + (inner || '') + '</div></div>';
  }

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || !Array.isArray(S.sets);
  if (fresh) S = { sets: [], prog: {}, days: {}, ach: {}, last: '' };
  S.prog = S.prog || {}; S.days = S.days || {}; S.ach = S.ach || {};
  S.opt = Object.assign({ front: 'term', shuffle: false, starred: false, say: false, mc: true, written: true, smart: true, round: 7 }, S.opt || {});
  S.opt.test = Object.assign({ n: 20, with: 'def', tf: true, mc: true, wr: true }, S.opt.test || {});
  S.opt.newDay = S.opt.newDay || 20; S.opt.goal = S.opt.goal || 20;
  S.srs = S.srs || {}; S.log = S.log || {};
  if (!S.newOn || S.newOn.d !== ymd()) S.newOn = { d: ymd(), n: {}, x: {} };
  (function () { var keep = ymd(new Date(Date.now() - DAY * 400)); Object.keys(S.log).forEach(function (k) { if (k < keep) delete S.log[k]; }); })();
  var save = function () { UI.store.set(KEY, S); };
  if (fresh) {
    try { (host && Array.isArray(host.imported) ? host.imported : []).forEach(function (list) { var cards = rowsToCards(list.rows || []); if (cards.length) S.sets.push({ id: uid(), title: String(list.name || 'My set').slice(0, 80), cards: cards, made: Date.now() }); }); } catch (e) { /* nothing brought */ }
    if (!S.sets.length && root.getAttribute('data-demo') === '1') demo();
    if (S.sets.length) save();
  }
  function rowsToCards(rows) {
    return rows.map(function (r) {
      var vals = Object.keys(r).map(function (k) { return r[k]; }).filter(function (v) { return typeof v === 'string' && v.trim(); });
      var t = r.term || r.front || vals[0], d = r.def || r.definition || r.back || vals[1];
      return t && d ? { id: uid(), t: String(t).trim().slice(0, 400), d: String(d).trim().slice(0, 800), star: false } : null;
    }).filter(Boolean);
  }
  function demo() {
    var mk = function (title, tl, dl, pairs, studied, made) { return { id: uid(), title: title, tl: tl, dl: dl, made: made, studied: studied, cards: pairs.map(function (p) { return { id: uid(), t: p[0], d: p[1], star: !!p[2] }; }) }; };
    var a = mk('Spanish verbs for the A-level', 'es-ES', 'en-GB', [['hablar', 'to speak'], ['comer', 'to eat'], ['vivir', 'to live'], ['tener', 'to have', 1], ['hacer', 'to do, to make'], ['poder', 'to be able to', 1], ['decir', 'to say, to tell'], ['ir', 'to go'], ['ver', 'to see'], ['dar', 'to give'], ['saber', 'to know (a fact)', 1], ['conocer', 'to know (a person or place)', 1], ['querer', 'to want, to love'], ['llegar', 'to arrive'], ['pasar', 'to pass, to spend (time)'], ['deber', 'to owe, must'], ['poner', 'to put'], ['parecer', 'to seem'], ['quedar', 'to stay, to remain'], ['creer', 'to believe']], Date.now() - 36e5 * 5, Date.now() - DAY * 9);
    var b = mk('Cell biology', 'en-GB', 'en-GB', [['Mitochondria', 'Where aerobic respiration releases energy as ATP'], ['Ribosome', 'Makes proteins by joining amino acids'], ['Nucleus', 'Holds the DNA and controls the cell'], ['Cell membrane', 'Controls what enters and leaves the cell'], ['Chloroplast', 'Where photosynthesis happens'], ['Cell wall', 'Cellulose layer that strengthens plant cells'], ['Vacuole', 'Stores cell sap and keeps the cell firm'], ['Osmosis', 'Water moving across a partially permeable membrane from dilute to concentrated']], Date.now() - DAY * 2, Date.now() - DAY * 6);
    var c = mk('French irregular verbs', 'fr-FR', 'en-GB', [['être', 'to be'], ['avoir', 'to have'], ['aller', 'to go'], ['faire', 'to do, to make'], ['venir', 'to come'], ['prendre', 'to take'], ['voir', 'to see'], ['vouloir', 'to want'], ['pouvoir', 'to be able to'], ['devoir', 'to have to']], 0, Date.now() - DAY * 3);
    S.sets.push(a, b, c);
    a.cards.forEach(function (x, i) { S.prog[x.id] = i < 9 ? { k: 1, m: 2 } : i < 13 ? { k: 0, m: 1 } : {}; });
    b.cards.forEach(function (x, i) { S.prog[x.id] = i < 2 ? { k: 1, m: 2 } : i < 4 ? { k: 0, m: 1 } : {}; });
    a.best = 31400; a.test = 85; a.lastMode = 'learn'; S.last = a.id;
    for (var i = 1; i <= 4; i++) S.days[ymd(new Date(Date.now() - DAY * i))] = 1;
    S.days[ymd(new Date(Date.now() - DAY * 7))] = 1; S.days[ymd(new Date(Date.now() - DAY * 8))] = 1;
    S.ach.first = Date.now() - DAY * 9; S.ach.streak3 = Date.now() - DAY * 2;
    var now = Date.now(), at = function (n) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d.getTime(); };
    a.cards.forEach(function (x, i) {
      if (i < 9) S.srs[x.id] = { q: 2, ivl: [1, 2, 3, 3, 6, 6, 8, 12, 15][i], ease: 2.5, reps: 3 + (i % 3), lapses: i === 4 ? 1 : 0, step: 0, due: at([0, 0, 0, 0, 1, 2, 3, 5, 9][i]) };
      else if (i < 13) S.srs[x.id] = { q: 1, ivl: 0, ease: 2.5, reps: 1, lapses: 0, step: 1, due: now - 60e3 * (i - 8) };
    });
    b.cards.forEach(function (x, i) { if (i < 2) S.srs[x.id] = { q: 2, ivl: 4, ease: 2.5, reps: 3, lapses: 0, step: 0, due: at(i) }; else if (i < 4) S.srs[x.id] = { q: 1, ivl: 0, ease: 2.5, reps: 1, lapses: 0, step: 0, due: now - 120e3 }; });
    [[a, 11, 4], [a, 12, 3], [a, 10, 2], [b, 3, 2], [a, 4, 1]].forEach(function (m) { var id = m[0].cards[m[1]].id; (S.prog[id] || (S.prog[id] = {})).x = m[2]; });
    [[1, 34, 410], [2, 22, 260], [3, 41, 520], [4, 18, 230], [7, 26, 300], [8, 12, 150]].forEach(function (d) { var r = Math.round(d[1] * 0.8); S.log[ymd(new Date(Date.now() - DAY * d[0]))] = { n: d[1], t: d[2], r: r, w: d[1] - r }; });
    a.exam = ymd(new Date(Date.now() + DAY * 24));
  }

  /* ---------- the sums ---------- */
  var setById = function (id) { return S.sets.find(function (s) { return s.id === id; }); };
  var prog = function (c) { return S.prog[c.id] || (S.prog[c.id] = {}); };
  var stateOf = function (c) { var p = S.prog[c.id] || {}; return p.m === 2 || (p.k === 1 && p.m !== 1) ? 'known' : (p.k === 0 || p.m === 1) ? 'learning' : 'new'; };
  var stats = function (set) { var o = { known: 0, learning: 0, new: 0, total: set.cards.length }; set.cards.forEach(function (c) { o[stateOf(c)]++; }); return o; };
  var studied = function () { S.days[ymd()] = 1; };
  // days in a row you studied; the kit gives one missed day a week a freeze (22 December 2026). A run that this makes longer
  // than it was has its badge from the start: nothing pops up when the app opens, and nothing is saved until you do something.
  var run = function () { return UI.streak(S.days); };
  (function () { var b = run().best; if (b >= 3 && !S.ach.streak3) S.ach.streak3 = Date.now(); if (b >= 7 && !S.ach.streak7) S.ach.streak7 = Date.now(); })();
  var sizeOf = function (s) { s = String(s || ''); return s.length > 140 ? 'xlong' : s.length > 40 ? 'long' : ''; };
  var norm = function (s) { return String(s || '').toLowerCase().replace(/\\([^)]*\\)/g, ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim(); };
  var answersOf = function (s) { return String(s).split(/[,;/]| or /).map(norm).filter(Boolean); };
  // edits between two answers, a swap of two letters next to each other counting as one
  var dist = function (a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  };
  // 'right', 'close' (counted, with a note) or false
  var marks = function (typed, right) {
    var a = norm(typed); if (!a) return false;
    var all = [norm(right)].concat(answersOf(right));
    if (all.indexOf(a) >= 0) return 'right';
    if (S.opt.smart && all.some(function (x) { return x.length >= 5 && dist(a, x) <= (x.length >= 10 ? 2 : 1); })) return 'close';
    return false;
  };
  var hintOf = function (s) { return String(s).split(' ').map(function (w) { return w.length ? w[0] + w.slice(1).replace(/[\\p{L}\\p{N}]/gu, '_') : w; }).join(' '); };
  var fmtTime = function (ms) { var s = ms / 1000, m = Math.floor(s / 60); return m + ':' + ('0' + (s - m * 60).toFixed(1)).slice(-4); };
  var nice = function (t) { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); };
  var cur = null;
  var front = function (c) { return S.opt.front === 'def' ? c.d : c.t; }, back = function (c) { return S.opt.front === 'def' ? c.t : c.d; };
  var frontLang = function () { return cur ? (S.opt.front === 'def' ? cur.dl : cur.tl) : ''; }, backLang = function () { return cur ? (S.opt.front === 'def' ? cur.tl : cur.dl) : ''; };
  var pool = function () { var c = cur.cards; if (S.opt.starred) { var st = c.filter(function (x) { return x.star; }); if (st.length) c = st; } return S.opt.shuffle ? shuffle(c) : c.slice(); };
  function awards() {
    var known = S.sets.reduce(function (n, s) { return n + stats(s).known; }, 0), now = Date.now(), got1 = [], best = run().best;
    var got = { first: S.sets.length > 0, streak3: best >= 3, streak7: best >= 7, perfect: S.sets.some(function (s) { return s.test === 100; }), speedy: S.sets.some(function (s) { return s.best && s.best < 30000; }), learned: S.sets.some(function (s) { return s.cards.length && s.cards.every(function (c) { return (S.prog[c.id] || {}).m === 2; }); }), hundred: known >= 100 };
    AWARDS.forEach(function (a) { if (got[a[0]] && !S.ach[a[0]]) { S.ach[a[0]] = now; got1.push(a[1]); } });
    if (got1.length) { save(); UI.toast('New achievement: ' + got1[0]); }
  }

  /* ---------- spaced review, kept simple ---------- */
  // a card is new until rated; then learning (1 and 10 minutes), then on review days apart, each good answer
  // spacing it further by its ease; a miss sends it back to relearning. An exam date caps how far a card is put off.
  var MIN = 60e3, STEPS = [1, 10], RELEARN = 10;
  var dayStart = function (t) { var d = new Date(t == null ? Date.now() : t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  var dayAt = function (n) { var d = new Date(dayStart()); d.setDate(d.getDate() + n); return d.getTime(); };
  var endToday = function () { return dayAt(1) - 1; };
  var keyDate = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var daysTo = function (k) { return Math.round((keyDate(k).getTime() - dayStart()) / DAY); };
  var dayName = function (k) { return keyDate(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); };
  var isNewCard = function (c) { var x = S.srs[c.id]; return !x || x.q === 0; };
  function newToday() { if (!S.newOn || S.newOn.d !== ymd()) S.newOn = { d: ymd(), n: {}, x: {} }; return S.newOn; }
  function examDays(set) { return set && set.exam ? daysTo(set.exam) : null; }
  function newNeed(set) { var d = examDays(set); if (d == null || d < 1) return 0; var left = set.cards.filter(isNewCard).length + (newToday().n[set.id] || 0); return Math.ceil(left / Math.max(1, d - 1)); }
  function newLimit(set) { return Math.min(200, Math.max(S.opt.newDay, newNeed(set))) + (newToday().x[set.id] || 0); }
  function newLeft(set) { return Math.max(0, newLimit(set) - (newToday().n[set.id] || 0)); }
  function dueOf(set) {
    var end = endToday(), o = { nw: 0, lrn: 0, rev: 0 }, lim = newLeft(set);
    set.cards.forEach(function (c) { var x = S.srs[c.id]; if (!x || x.q === 0) { if (lim > 0) { o.nw++; lim--; } } else if (x.due <= end) { if (x.q === 2) o.rev++; else o.lrn++; } });
    return o;
  }
  function dueAll() { var o = { nw: 0, lrn: 0, rev: 0 }; S.sets.forEach(function (st) { var d = dueOf(st); o.nw += d.nw; o.lrn += d.lrn; o.rev += d.rev; }); return o; }
  function forecast(sets, days) {
    var out = [], t0 = dayStart(), i; for (i = 0; i < days; i++) out.push(0);
    sets.forEach(function (st) { st.cards.forEach(function (c) { var x = S.srs[c.id]; if (!x || x.q === 0) return; var k = Math.max(0, Math.floor((x.due - t0) / DAY)); if (k < days) out[k]++; }); });
    return out;
  }
  function examCap(set) { var d = examDays(set); return d != null && d >= 2 ? d - 1 : 0; }
  function outcomes(x, set) {
    var now = Date.now(), base = x ? Object.assign({}, x) : { q: 0, ease: 2.5, ivl: 0, reps: 0, lapses: 0, step: 0 }, out;
    var mk = function (o) { var r = Object.assign({}, base, o); r.reps = (base.reps || 0) + 1; return r; };
    if (base.q === 0 || base.q === 1) {
      var st = base.q === 0 ? -1 : (base.step || 0), up = st + 1;
      out = [
        mk({ q: 1, step: 0, due: now + STEPS[0] * MIN }),
        mk({ q: 1, step: Math.max(0, st), due: now + (st <= 0 ? (STEPS[0] + STEPS[1]) / 2 : STEPS[st]) * MIN }),
        up >= STEPS.length ? mk({ q: 2, step: 0, ivl: 1, due: dayAt(1) }) : mk({ q: 1, step: up, due: now + STEPS[up] * MIN }),
        mk({ q: 2, step: 0, ivl: 4, due: dayAt(4) })
      ];
    } else if (base.q === 2) {
      var late = Math.max(0, Math.round((dayStart() - dayStart(base.due)) / DAY)), iv = base.ivl || 1, ease = base.ease || 2.5;
      var hard = Math.max(iv + 1, Math.round((iv + late / 4) * 1.2)), good = Math.max(hard + 1, Math.round((iv + late / 2) * ease)), easy = Math.max(good + 1, Math.round((iv + late) * ease * 1.3));
      out = [
        mk({ q: 3, step: 0, ivl: 1, ease: Math.max(1.3, ease - 0.2), lapses: (base.lapses || 0) + 1, due: now + RELEARN * MIN }),
        mk({ q: 2, ivl: hard, ease: Math.max(1.3, ease - 0.15), due: dayAt(hard) }),
        mk({ q: 2, ivl: good, due: dayAt(good) }),
        mk({ q: 2, ivl: easy, ease: ease + 0.15, due: dayAt(easy) })
      ];
    } else {
      var iv2 = Math.max(1, base.ivl || 1);
      out = [mk({ q: 3, step: 0, due: now + RELEARN * MIN }), mk({ q: 3, step: 0, due: now + RELEARN * 1.5 * MIN }), mk({ q: 2, ivl: iv2, due: dayAt(iv2) }), mk({ q: 2, ivl: iv2 + 1, due: dayAt(iv2 + 1) })];
    }
    var cap = examCap(set);
    if (cap) out.forEach(function (r) { if (r.q === 2 && r.ivl > cap) { r.ivl = cap; r.due = dayAt(cap); } });
    return out;
  }
  function ivlText(r) {
    if (r.q !== 2) { var m = Math.max(1, Math.round((r.due - Date.now()) / MIN)); return m < 60 ? m + ' min' : Math.round(m / 60) + ' h'; }
    var d = r.ivl; return d === 1 ? '1 day' : d < 31 ? d + ' days' : d < 365 ? Math.round(d / 30.4) + ' mo' : (d / 365).toFixed(1).replace(/\\.0$/, '') + ' yr';
  }
  function nextDueText(set) {
    var first = null; set.cards.forEach(function (c) { var x = S.srs[c.id]; if (x && x.q !== 0 && (first == null || x.due < first)) first = x.due; });
    if (first == null) return 'Rate each card, and it comes back just before you’d forget it';
    var d = Math.max(0, Math.round((dayStart(first) - dayStart()) / DAY));
    return d <= 0 ? 'More due later today' : d === 1 ? 'All done for today. Next tomorrow' : 'All done. Next in ' + d + ' days';
  }

  /* ---------- what was studied each day ---------- */
  var lastAct = 0;
  function logStudy(n, right, wrong, secs) {
    var k = ymd(), d = S.log[k] || (S.log[k] = { n: 0, t: 0, r: 0, w: 0 }), now = Date.now();
    d.n += n; d.r += right || 0; d.w += wrong || 0;
    d.t += secs != null ? Math.round(secs) : Math.round(Math.min(60, Math.max(0, (now - (lastAct || now)) / 1000)));
    lastAct = now;
  }
  var missOne = function (c) { var pr = prog(c); pr.x = (pr.x || 0) + 1; };
  var fmtMins = function (secs) { var m = Math.round((secs || 0) / 60); return m < 60 ? m + ' min' : (Math.floor(m / 60) + ' h ' + (m % 60 ? (m % 60) + ' min' : '')).trim(); };

  $$('[data-appname]').forEach(function (e) { e.textContent = document.title || e.textContent; });

  /* ---------- icons into place ---------- */
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openEdit(null); }; });
  $('#search-ic').innerHTML = icon('search', 'sm'); $('#search-clr').innerHTML = icon('close', 'sm');
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back')); b.onclick = function () { UI.pop(); renderHome(); }; });
  $$('[data-close]').forEach(function (b) { b.innerHTML = icon('close'); b.onclick = function () { stopPlay(); stopMatch(); UI.pop(); renderSet(); }; });
  $$('[data-opts]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { openOpts(b.getAttribute('data-opts')); }; });
  $('#set-share').innerHTML = icon('share'); $('#set-more').innerHTML = icon('more');
  $('#fl-undo').innerHTML = icon('undo'); $('#fl-say').innerHTML = icon('speaker'); $('#fl-play-btn').innerHTML = icon('play');
  $('#fl-peg').innerHTML = PEG; $('#ts-again').innerHTML = icon('undo'); $('#ed-add').innerHTML = icon('add');
  $('#op-round-dn').innerHTML = '<svg class="ui-i sm" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>'; $('#op-round-up').innerHTML = icon('add', 'sm');
  if (!UI.canSay()) { $('#fl-say').hidden = true; $('#op-say-row').hidden = true; }
  $('#rv-undo').innerHTML = icon('undo'); $('#rv-why').innerHTML = icon('chat'); $('#rv-say').innerHTML = icon('speaker'); $('#rv-edit').innerHTML = icon('edit'); $('#rv-star').innerHTML = icon('star');
  if (!UI.canSay()) $('#rv-say').hidden = true;
  if (!host || typeof host.ai !== 'function') $('#rv-why').hidden = true;
  $('#lib-row').innerHTML = '<span class="ic">' + icon('book') + '</span><span style="min-width:0"><b>Ready-made sets</b><span class="s">French, capitals, the Tudors and more</span></span>' + icon('forward', 'ui-chev');
  $('#op-new-dn').innerHTML = '<svg class="ui-i sm" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>'; $('#op-new-up').innerHTML = icon('add', 'sm');

  /* ---------- home ---------- */
  function renderHome() {
    awards();
    var has = S.sets.length > 0, r = run();
    var last = setById(S.last) || S.sets.slice().sort(function (a, b) { return (b.studied || b.made || 0) - (a.studied || a.made || 0); })[0];
    var hero = $('#hero'), due = has && UI.on('review') ? dueAll() : { nw: 0, lrn: 0, rev: 0 }, dn = due.lrn + due.rev;
    if (has && dn) {
      var mins = Math.max(1, Math.round((dn + due.nw) * 8 / 60));
      hero.innerHTML = hang(waiting()) + '<div class="fc-hero-txt"><p class="fc-kicker">Due today</p><h2 class="fc-herotitle">' + plural(dn, 'card') + ' to review</h2><p class="fc-herometa">' + (due.nw ? 'Plus ' + plural(due.nw, 'new card') + ', ' : '') + 'about ' + mins + ' min</p></div><div class="fc-herobtns"><button class="fc-ybtn" type="button" id="hero-review">Review now</button></div>';
      $('#hero-review').onclick = function () { startReview(null); };
    } else if (has && last) {
      var s = stats(last), pct = s.total ? Math.round(s.known / s.total * 100) : 0;
      var lm = last.lastMode && UI.on(last.lastMode) ? last.lastMode : UI.on('learn') ? 'learn' : 'flash';
      var mode = !last.studied ? (lm === 'flash' ? 'Start studying' : 'Start learning') : { flash: 'Keep studying', learn: 'Keep learning', test: 'Take a test', match: 'Play Match' }[lm] || 'Keep studying';
      hero.innerHTML = hang(waiting()) + '<div class="fc-hero-txt"><p class="fc-kicker">' + (last.studied ? 'Jump back in' : 'Ready when you are') + '</p><h2 class="fc-herotitle">' + esc(last.title) + '</h2><p class="fc-herometa">' + s.known + ' of ' + plural(s.total, 'card') + ' known</p><div class="fc-herobar"><i style="width:0"></i></div></div><div class="fc-herobtns"><button class="fc-ybtn" type="button" id="hero-go">' + mode + '</button></div>';
      requestAnimationFrame(function () { requestAnimationFrame(function () { var b = $('#hero .fc-herobar i'); if (b) b.style.width = pct + '%'; }); });
      $('#hero-go').onclick = function () { cur = last; startMode(lm); };
    } else {
      hero.innerHTML = hang(FIRST) + '<div class="fc-hero-txt"><h2 class="fc-herotitle">Make your first set</h2><p class="fc-herometa">Bring your sets over from another app, or start a new one.</p></div><div class="fc-herobtns"><button class="fc-ybtn" type="button" id="hero-new">Create a set</button><button class="fc-wbtn" type="button" id="hero-imp">Import</button></div>';
      $('#hero-new').onclick = function () { openEdit(null); };
      $('#hero-imp').onclick = function () { importInto(null); };
    }
    var cards = S.sets.reduce(function (n, x) { return n + x.cards.length; }, 0);
    $('#stats').innerHTML = '<div class="fc-stat"><b>' + S.sets.length + '</b><span>' + (S.sets.length === 1 ? 'Set' : 'Sets') + '</span></div><div class="fc-stat"><b>' + cards + '</b><span>Cards</span></div>' + (r.total ? '<div class="fc-stat streak" id="stat-streak" role="button" tabindex="0"><b>' + (r.n || r.best) + '</b><span>' + (!r.n ? 'Best run' : r.n === 1 ? 'Day in a row' : 'Days in a row') + '</span></div><button class="fc-run" type="button" id="stat-week"><span class="wide" id="run-dots"></span></button>' : '');
    $('#stats').hidden = !has; $('#stats').classList.toggle('two', !r.total); // no row of zeros before there is a set (pick A)
    if (r.total) { UI.dots($('#run-dots'), r); $('#stat-streak').onclick = $('#stat-week').onclick = openStreak; }
    $('#sets').hidden = !has; $('#home-empty').hidden = has;
    if (!has) {
      $('#home-empty').innerHTML = ART.empty() + '<h3>No sets yet</h3><p>Create one, or bring your sets in from another app in one go.</p><p style="margin-top:14px"><button class="ui-btn tinted md" type="button" id="empty-lib">' + icon('book', 'sm') + 'Find a ready-made set</button></p>' + (host && host.ai ? '<p style="margin-top:14px"><button class="ui-btn tinted md" type="button" id="empty-notes">' + icon('pen', 'sm') + 'Make cards from my notes</button></p>' : '');
      var en = $('#empty-notes'); if (en) en.onclick = function () { openNotes(null); };
      $('#empty-lib').onclick = openLibrary;
    }
    $('#sets').innerHTML = S.sets.slice().sort(function (a, b) { return (b.studied || b.made || 0) - (a.studied || a.made || 0); }).map(function (set) {
      var t = stats(set), col = COVERS[S.sets.indexOf(set) % COVERS.length];
      return '<button class="fc-setcard" type="button" data-set="' + set.id + '"><span class="fc-cover" style="background:' + col + '1f">' + ART.cover(col) + '</span><span style="flex:1;min-width:0"><span class="t">' + esc(set.title) + '</span><span class="m">' + esc(plural(t.total, 'card') + (t.known ? ', ' + t.known + ' known' : '')) + (function () { if (!UI.on('review')) return ''; var d = dueOf(set), n = d.lrn + d.rev; return n ? '<span class="fc-duepill">' + n + ' due</span>' : ''; })() + '</span></span><i class="fc-known" style="--n:' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%;--c:' + col + '"></i></button>';
    }).join('');
    $$('#sets [data-set]').forEach(function (b) { b.onclick = function () { openSet(b.getAttribute('data-set')); }; });
    $('#badges').innerHTML = AWARDS.map(function (a) { var on = S.ach[a[0]]; return '<div class="fc-badge' + (on ? '' : ' locked') + '">' + ART.badge[a[0]] + '<b>' + a[1] + '</b><span>' + (on ? 'Earned ' + nice(on) : 'Locked') + '</span></div>'; }).join('');
    $('#lib-row').hidden = !has;
    renderWeek();
  }
  $('#home-import').onclick = function () { importInto(null); };
  $('#lib-row').onclick = function () { openLibrary(); };
  $('#week-card').onclick = function () { openProgress(); };
  $('#week-all').onclick = function () { openProgress(); };
  function renderWeek() {
    var sec = $('#week-sec'); sec.hidden = !S.sets.length || !Object.keys(S.log).length; if (sec.hidden) return;
    var items = [], n = 0, t = 0;
    for (var i = 6; i >= 0; i--) { var d = new Date(Date.now() - DAY * i), v = S.log[ymd(d)] || {}; n += v.n || 0; t += v.t || 0; items.push({ label: i ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today', v: v.n || 0 }); }
    $('#week-head').innerHTML = '<b>' + n + '</b>' + (n === 1 ? 'card' : 'cards') + ' studied<em>' + fmtMins(t) + '</em>';
    UI.bars($('#week-bars'), { items: items, goal: S.opt.goal, goalLabel: 'Goal ' + S.opt.goal, height: 84 });
  }
  $('#badges-all').onclick = function () { renderAwards(); UI.push('awards'); };
  function renderAwards() {
    var n = AWARDS.filter(function (a) { return S.ach[a[0]]; }).length;
    $('#aw-sub').textContent = n + ' of ' + AWARDS.length + ' earned';
    $('#aw-grid').innerHTML = AWARDS.map(function (a) { var on = S.ach[a[0]]; return '<div class="fc-badge' + (on ? '' : ' locked') + '">' + ART.badge[a[0]] + '<b>' + a[1] + '</b><p>' + a[2] + '</p><span>' + (on ? 'Earned ' + nice(on) : 'Not yet') + '</span></div>'; }).join('');
  }
  function openStreak() {
    var r = run();
    $('#sk-head').innerHTML = '<div class="flame">' + icon('flame') + '</div><b>' + (r.n ? plural(r.n, 'day') + ' in a row' : 'Best run: ' + plural(r.best, 'day')) + '</b><p>' + (r.today ? 'You have studied today.' : r.n ? 'Study any set today to make it ' + (r.n + 1) + '.' : 'Study any set today to start a new one.') + (r.n ? ' ' + r.note + '.' : '') + '</p>';
    UI.calendar($('#sk-cal'), { month: new Date(), mark: function (k) { return S.days[k] ? 'on' : r.state(k) === 'freeze' ? 'frz' : ''; } });
    UI.sheet('streak');
  }
  $('#sk-done').onclick = function () { UI.close('streak'); };

  /* ---------- search ---------- */
  var sIn = $('#search');
  sIn.oninput = function () {
    var q = norm(sIn.value), on = !!q;
    $('#search-clr').hidden = !sIn.value; $('#home-main').hidden = on; $('#results').hidden = !on;
    if (!on) return;
    var hit = function (s) { return norm(s).indexOf(q) >= 0; };
    var sets = S.sets.filter(function (s) { return hit(s.title); });
    var cards = []; S.sets.forEach(function (s) { s.cards.forEach(function (c) { if (hit(c.t) || hit(c.d)) cards.push([s, c]); }); });
    $('#results').innerHTML = (sets.length ? '<div class="fc-sec" style="margin-top:22px"><div class="fc-sechead"><h2>Sets</h2></div><div class="fc-sets">' + sets.map(function (s) { return '<button class="fc-rcard" type="button" data-set="' + s.id + '"><b>' + esc(s.title) + '</b><span>' + plural(s.cards.length, 'card') + '</span></button>'; }).join('') + '</div></div>' : '') +
      (cards.length ? '<div class="fc-sec" style="margin-top:22px"><div class="fc-sechead"><h2>Cards</h2></div><div class="fc-sets">' + cards.slice(0, 60).map(function (p) { return '<button class="fc-rcard" type="button" data-set="' + p[0].id + '"><b>' + esc(p[1].t) + '</b><span>' + esc(p[1].d) + '</span><em>' + esc(p[0].title) + '</em></button>'; }).join('') + '</div></div>' : '') +
      (!sets.length && !cards.length ? '<div class="fc-empty"><h3>Nothing found</h3><p>No set or card has “' + esc(sIn.value.trim()) + '” in it.</p></div>' : '');
    $$('#results [data-set]').forEach(function (b) { b.onclick = function () { openSet(b.getAttribute('data-set')); }; });
  };
  $('#search-clr').onclick = function () { sIn.value = ''; sIn.oninput(); sIn.focus(); };

  /* ---------- a set ---------- */
  var sortBy = 'orig';
  function openSet(id) { cur = setById(id); if (!cur) return; sortBy = 'orig'; renderSet(); UI.push('set'); }
  function renderSet() {
    if (!cur || !setById(cur.id)) return renderHome();
    renderHome();
    var s = stats(cur), stars = cur.cards.filter(function (c) { return c.star; }).length;
    $('#set-title').textContent = cur.title; $('#set-nav').textContent = cur.title;
    $('#set-meta').innerHTML = '<span>Made by you</span><span>' + plural(s.total, 'term') + '</span>';
    $('#peek').innerHTML = cur.cards.slice(0, 40).map(function (c) {
      var im = c.img ? '<img class="fc-img" src="' + esc(c.img) + '" alt="">' : '';
      return '<button class="fc-pk" type="button" aria-label="Flip">' + PEG + '<div class="ui-face-card"><div class="ui-face front"><span class="side">Term</span>' + im + '<div class="say ' + sizeOf(c.t) + '">' + esc(c.t) + '</div></div><div class="ui-face back"><span class="side">Definition</span><div class="say ' + sizeOf(c.d) + '">' + esc(c.d) + '</div></div></div></button>';
    }).join('');
    var nDots = Math.min(cur.cards.length, 5);
    $('#dots').innerHTML = cur.cards.length > 1 ? Array.apply(null, Array(nDots)).map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') : '';
    $$('#peek .fc-pk').forEach(function (b) { b.onclick = function () { b.querySelector('.ui-face-card').classList.toggle('is-flipped'); }; });
    var pk = $('#peek'); pk.scrollLeft = 0;
    pk.onscroll = function () { var w = pk.firstChild ? pk.firstChild.offsetWidth + 12 : 1, i = Math.round(pk.scrollLeft / w), n = Math.min(cur.cards.length, 40), dot = n <= 5 ? i : Math.min(4, Math.round(i / Math.max(1, n - 1) * 4)); $$('#dots i').forEach(function (d, k) { d.classList.toggle('on', k === dot); }); };
    var testCap = cur.test != null ? 'Last score ' + cur.test + '%' : 'Take a practice test';
    var dd = dueOf(cur), ddn = dd.lrn + dd.rev, rvCap = ddn ? plural(ddn, 'card') + ' to review today' + (dd.nw ? ', ' + dd.nw + ' new' : '') : dd.nw ? plural(dd.nw, 'new card') + ' to start today' : nextDueText(cur);
    $('#modes').innerHTML = [['flash', 'Flashcards', 'Review terms and definitions'], ['review', 'Review', rvCap], ['learn', 'Learn', 'Short rounds until you know them'], ['test', 'Test', testCap], ['match', 'Match', cur.best ? 'Your best time is ' + fmtTime(cur.best) : 'Match terms against the clock']].map(function (m) {
      return '<button class="fc-mode" type="button" data-mode="' + m[0] + '">' + ART.mode[m[0]] + '<span style="min-width:0"><b>' + m[1] + '</b><span>' + esc(m[2]) + '</span></span>' + icon('forward', 'ui-chev') + '</button>';
    }).join('');
    $$('#modes [data-mode]').forEach(function (b) { b.onclick = function () { startMode(b.getAttribute('data-mode')); }; });
    renderExam();
    var row = function (label, n, col) { return '<div class="fc-progrow"><b><span class="fc-dot" style="background:' + col + '"></span>' + label + '</b><em>' + n + '</em><div class="bar"><i style="width:' + (s.total ? n / s.total * 100 : 0) + '%;background:' + col + '"></i></div></div>'; };
    $('#prog').innerHTML = row('Know', s.known, 'var(--good)') + row('Still learning', s.learning, 'var(--warn)') + row('Not studied', s.new, 'var(--fill2)');
    $('#terms-head').textContent = 'Terms in this set (' + s.total + ')';
    $('#sorts').innerHTML = [['orig', 'Original order'], ['az', 'A to Z'], ['star', stars ? 'Starred (' + stars + ')' : 'Starred'], ['learning', 'Still learning']].map(function (o) { return '<button class="ui-chip' + (sortBy === o[0] ? ' on' : '') + '" type="button" data-sort="' + o[0] + '">' + o[1] + '</button>'; }).join('');
    $$('#sorts [data-sort]').forEach(function (b) { b.onclick = function () { sortBy = b.getAttribute('data-sort'); renderSet(); }; });
    var list = cur.cards.slice();
    if (sortBy === 'az') list.sort(function (a, b) { return a.t.localeCompare(b.t); });
    if (sortBy === 'star') list = list.filter(function (c) { return c.star; });
    if (sortBy === 'learning') list = list.filter(function (c) { return stateOf(c) === 'learning'; });
    $('#terms').innerHTML = list.length ? list.map(function (c) {
      return '<div class="fc-term"><div style="min-width:0"><div class="t">' + esc(c.t) + '</div><div class="d">' + esc(c.d) + '</div>' + (c.img ? '<img src="' + esc(c.img) + '" alt="">' : '') + '</div><div class="acts"><button class="fc-ibtn' + (c.star ? ' on' : '') + '" type="button" data-star="' + c.id + '" aria-label="Star">' + icon(c.star ? 'starfill' : 'star') + '</button>' + (UI.canSay() ? '<button class="fc-ibtn" type="button" data-say="' + c.id + '" aria-label="Read aloud">' + icon('speaker') + '</button>' : '') + '</div></div>';
    }).join('') : '<div class="fc-empty" style="padding-top:6px"><p>' + (sortBy === 'star' ? 'Star a card here or while you study, and it shows up in this list.' : 'Nothing here yet.') + '</p></div>';
    $$('#terms [data-star]').forEach(function (b) { b.onclick = function () { var c = cur.cards.find(function (x) { return x.id === b.getAttribute('data-star'); }); c.star = !c.star; save(); b.classList.toggle('on', c.star); b.innerHTML = icon(c.star ? 'starfill' : 'star'); }; });
    $$('#terms [data-say]').forEach(function (b) { b.onclick = function () { var c = cur.cards.find(function (x) { return x.id === b.getAttribute('data-say'); }); UI.say(c.t, cur.tl); }; });
  }
  $('#set-edit').onclick = function () { openEdit(cur); };
  $('#set-share').onclick = function () { openCopy(cur); };
  $('#set-more').onclick = function () {
    $('#mo-title').textContent = cur.title;
    var rows = [['edit', 'edit', 'Edit set', ''], ['exam', 'calendar', cur.exam ? 'Change the exam date' : 'Set an exam date', ''], ['copy', 'copy', 'Copy as text', ''], ['notes', 'pen', 'Add cards from my notes', ''], ['reset', 'undo', 'Clear my progress', ''], ['del', 'delete', 'Delete set', 'var(--bad)']].filter(function (r) { return (r[0] !== 'notes' || (host && host.ai)) && (r[0] !== 'exam' || UI.on('review')); });
    $('#mo-list').innerHTML = rows.map(function (r) { return '<button class="ui-row" type="button" data-mo="' + r[0] + '"><span class="ui-row-icon" style="color:' + (r[3] || 'var(--accent)') + '">' + icon(r[1]) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (r[3] ? ' style="color:' + r[3] + '"' : '') + '>' + r[2] + '</span></span></button>'; }).join('');
    $$('#mo-list [data-mo]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-mo'); UI.close('more'); setTimeout(function () {
      if (k === 'edit') openEdit(cur); if (k === 'copy') openCopy(cur); if (k === 'notes') openNotes(cur); if (k === 'exam') openExam();
      if (k === 'reset') { var before = cur.cards.map(function (c) { return [c.id, S.prog[c.id], S.srs[c.id]]; }); cur.cards.forEach(function (c) { delete S.prog[c.id]; delete S.srs[c.id]; }); save(); renderSet(); UI.toast('Progress cleared', { undo: function () { before.forEach(function (p) { if (p[1]) S.prog[p[0]] = p[1]; if (p[2]) S.srs[p[0]] = p[2]; }); save(); renderSet(); } }); }
      if (k === 'del') { var set = cur, i = S.sets.indexOf(set); S.sets.splice(i, 1); if (S.last === set.id) S.last = ''; save(); UI.pop(); renderHome(); UI.toast('Deleted ' + set.title, { undo: function () { S.sets.splice(i, 0, set); save(); renderHome(); } }); }
    }, 260); }; });
    UI.sheet('more');
  };
  $('#mo-done').onclick = function () { UI.close('more'); };
  function startMode(m) {
    if (!cur || !cur.cards.length) { UI.toast('Add a few cards to this set first.'); return; }
    if (UI.on && !UI.on(m === 'flash' ? 'flash' : m)) m = 'flash';
    if (UI.stack().indexOf('set') < 0) { renderSet(); UI.push('set', { quiet: true }); }
    cur.lastMode = m; S.last = cur.id; save();
    if (m === 'flash') startFlash(); else if (m === 'review') startReview([cur]); else if (m === 'learn') startLearn(); else if (m === 'test') openTestSetup(); else openMatch();
  }

  /* ---------- copy a set out ---------- */
  function openCopy(set) { $('#cp-text').value = set.cards.map(function (c) { return c.t.replace(/\\s+/g, ' ') + '\\t' + c.d.replace(/\\s+/g, ' '); }).join('\\n'); UI.sheet('copy'); }
  $('#cp-go').onclick = async function () {
    var t = $('#cp-text'), ok = false;
    try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { try { t.removeAttribute('readonly'); t.select(); ok = document.execCommand('copy'); t.setAttribute('readonly', ''); } catch (x) { ok = false; } }
    UI.toast(ok ? 'Copied' : 'Press and hold the text to copy it');
  };
  $('#cp-done').onclick = function () { UI.close('copy'); };

  /* ---------- Flashcards ---------- */
  var F = null, playT = 0;
  var deck = UI.deck($('#fl-wrap'), {
    onTap: function () { if (!F || F.i >= F.cards.length) return; stopPlay(); deck.flip(); $('#fl-hint').style.opacity = 0; if (S.opt.say && deck.flipped()) UI.say(back(F.cards[F.i]), backLang()); },
    onSwipe: function (dir) { if (!F) return; stopPlay(); sortCard(dir); }
  });
  function sortCard(dir) {
    var c = F.cards[F.i]; F.hist.push({ c: c, dir: dir, p: Object.assign({}, prog(c)) });
    if (dir !== 'skip') { prog(c).k = dir === 'know' ? 1 : 0; F[dir]++; bump(dir); if (dir === 'learn') missOne(c); }
    logStudy(1, dir === 'know' ? 1 : 0, dir === 'learn' ? 1 : 0);
    F.i++; studied(); cur.studied = Date.now(); save(); showFlash();
  }
  function bump(dir) { var el = $(dir === 'know' ? '#fl-know' : '#fl-learn'); el.classList.add('bump'); setTimeout(function () { el.classList.remove('bump'); }, 260); }
  function startFlash(ids) {
    var cards = pool(); if (ids) cards = cards.filter(function (c) { return ids.indexOf(c.id) >= 0; });
    F = { cards: cards, i: 0, know: 0, learn: 0, hist: [] }; lastAct = Date.now();
    $('#fl-hint').style.opacity = 1; showFlash(); if (UI.top() !== 'flash') UI.push('flash');
  }
  function showFlash() {
    var n = F.cards.length, done = F.i >= n;
    $('#fl-play').hidden = done; $('#fl-done').hidden = !done;
    $('#fl-pos').textContent = done ? '' : (F.i + 1) + ' / ' + n;
    $('#fl-line').style.width = (Math.min(F.i, n) / n * 100) + '%';
    $('#fl-learn').textContent = F.learn; $('#fl-know').textContent = F.know;
    var u = $('#fl-undo'); u.disabled = !F.hist.length; u.style.opacity = F.hist.length ? 1 : .35;
    if (done) { stopPlay(); return flashDone(); }
    var c = F.cards[F.i];
    deck.reset();
    $('#fl-sf').textContent = S.opt.front === 'def' ? 'Definition' : 'Term'; $('#fl-sb').textContent = S.opt.front === 'def' ? 'Term' : 'Definition';
    var f = $('#fl-front'), b = $('#fl-back');
    f.textContent = front(c); f.className = 'say ' + sizeOf(front(c)); b.textContent = back(c); b.className = 'say ' + sizeOf(back(c));
    var imf = $('#fl-imgf'); imf.hidden = !c.img || S.opt.front === 'def'; if (c.img) imf.src = c.img;
    var imb = $('#fl-imgb'); imb.hidden = !c.img || S.opt.front !== 'def'; if (c.img) imb.src = c.img;
    var st = $('#fl-star'); st.classList.toggle('on', !!c.star); st.innerHTML = icon(c.star ? 'starfill' : 'star');
    if (S.opt.say) UI.say(front(c), frontLang());
  }
  function flashDone() {
    var n = F.cards.length, left = F.cards.filter(function (c) { return prog(c).k === 0; }), seen = F.know + F.learn;
    $('#fl-line').style.width = '100%';
    $('#fl-done').innerHTML = ART.cheer() + '<h2>' + (seen && F.know === seen ? 'You know every card' : 'Nice work, keep going') + '</h2><p>' + (left.length ? 'Go through the ' + plural(left.length, 'card') + ' you are still learning while they are fresh.' : 'Learn will keep them there, or try a practice test.') + '</p>' +
      '<div class="fc-sumrow">' + donut([{ v: F.know, c: 'var(--good)' }, { v: F.learn, c: 'var(--warn)' }, { v: Math.max(0, n - seen), c: 'var(--fill2)' }], 96, 12, '<b style="font:800 20px/1 var(--ui-display)">' + (seen ? Math.round(F.know / seen * 100) : 0) + '%</b>') +
      '<ul><li><span class="fc-dot" style="background:var(--good)"></span>Know<b>' + F.know + '</b></li><li><span class="fc-dot" style="background:var(--warn)"></span>Still learning<b>' + F.learn + '</b></li>' + (n - seen ? '<li><span class="fc-dot" style="background:var(--fill2)"></span>Played through<b>' + (n - seen) + '</b></li>' : '') + '</ul></div>' +
      '<div class="acts">' + (left.length ? '<button class="ui-btn block" type="button" id="fd-left">Keep reviewing ' + plural(left.length, 'card') + '</button>' : '') + '<button class="ui-btn block ' + (left.length ? 'tinted' : '') + '" type="button" id="fd-learn">Practise with questions</button><button class="ui-btn block gray" type="button" id="fd-again">Restart Flashcards</button></div>';
    var l = $('#fd-left'); if (l) l.onclick = function () { startFlash(left.map(function (c) { return c.id; })); };
    $('#fd-learn').onclick = function () { cur.lastMode = 'learn'; save(); UI.pop(); setTimeout(startLearn, 40); };
    $('#fd-again').onclick = function () { startFlash(); };
  }
  $('#fl-undo').onclick = function () { if (!F || !F.hist.length) return; stopPlay(); var h = F.hist.pop(); S.prog[h.c.id] = h.p; if (h.dir !== 'skip') F[h.dir]--; F.i--; save(); showFlash(); };
  $('#fl-say').onclick = function () { if (!F || F.i >= F.cards.length) return; var c = F.cards[F.i]; if (deck.flipped()) UI.say(back(c), backLang()); else UI.say(front(c), frontLang()); };
  $('#fl-star').onclick = function () { if (!F || F.i >= F.cards.length) return; var c = F.cards[F.i]; c.star = !c.star; save(); var st = $('#fl-star'); st.classList.toggle('on', c.star); st.innerHTML = icon(c.star ? 'starfill' : 'star'); };
  // play: each card shows, turns over, then the next one comes, until a tap stops it
  function stopPlay() { clearTimeout(playT); playT = 0; var b = $('#fl-play-btn'); b.classList.remove('playing'); b.innerHTML = icon('play'); }
  $('#fl-play-btn').onclick = function () {
    if (playT) return stopPlay();
    var b = $('#fl-play-btn'); b.classList.add('playing'); b.innerHTML = '<svg class="ui-i" viewBox="0 0 24 24"><path d="M8 5.5v13M16 5.5v13"/></svg>';
    $('#fl-hint').style.opacity = 0;
    var step = function () {
      if (!F || F.i >= F.cards.length || UI.top() !== 'flash') return stopPlay();
      if (!deck.flipped()) { deck.flip(true); if (S.opt.say) UI.say(back(F.cards[F.i]), backLang()); playT = setTimeout(step, 2600); }
      else { sortCard('skip'); playT = setTimeout(step, 2200); }
    };
    playT = setTimeout(step, 1400);
  };

  /* ---------- Learn ---------- */
  var L = null;
  function startLearn() {
    var all = pool();
    L = { all: all, round: 0, tok: 0 }; lastAct = Date.now();
    if (UI.top() !== 'learn') UI.push('learn');
    if (!all.filter(function (c) { return (prog(c).m || 0) < 2; }).length) return learnFinished();
    nextRound();
  }
  function learnBar() {
    var all = L.all, n = all.length || 1, m = all.filter(function (c) { return prog(c).m === 2; }).length, f = all.filter(function (c) { return prog(c).m === 1; }).length;
    var bars = $$('#ln-bar i'); bars[0].style.width = (m / n * 100) + '%'; bars[1].style.width = (f / n * 100) + '%';
  }
  function nextRound() {
    var left = L.all.filter(function (c) { return (prog(c).m || 0) < 2; });
    if (!left.length) return learnFinished();
    left.sort(function (a, b) { return (prog(b).m || 0) - (prog(a).m || 0); });
    L.round++; L.items = left.slice(0, Math.max(3, Math.min(40, S.opt.round))); L.queue = L.items.slice(); L.done = 0; L.missed = {};
    $('#ln-title').textContent = 'Round ' + L.round;
    $('#ln-next').textContent = 'Continue'; $('#ln-next').onclick = function () { askLearn(); };
    askLearn();
  }
  var kindFor = function (c) { var m = prog(c).m || 0; if (!S.opt.written) return 'mc'; if (!S.opt.mc) return 'wr'; return m >= 1 ? 'wr' : 'mc'; };
  function askLearn() {
    L.tok++; $('#ln-cta').hidden = true; learnBar();
    if (!L.queue.length) return roundDone();
    var c = L.queue[0], kind = kindFor(c), p = prog(c), q = front(c);
    var tag = L.missed[c.id] ? '<span class="ui-tag warn">Let’s try again</span>' : p.m === 1 ? '<span class="ui-tag good">You’ve seen this one</span>' : p.k == null && !p.m ? '<span class="ui-tag">New card</span>' : '';
    $('#ln-body').classList.toggle('typed', kind === 'wr');
    var top = '<div class="fc-q ui-rise">' + tag + '<p class="fc-qlabel">' + (S.opt.front === 'def' ? 'Definition' : 'Term') + '</p><h2 class="fc-qtext' + (q.length > 40 ? ' long' : '') + '">' + esc(q) + '</h2>' + (c.img && S.opt.front !== 'def' ? '<img class="fc-img" src="' + esc(c.img) + '" alt="" style="margin-top:12px;max-height:140px">' : '') + '</div>';
    if (kind === 'mc') {
      var others = shuffle(cur.cards.filter(function (x) { return x.id !== c.id && back(x) !== back(c); })).slice(0, 3);
      var opts = shuffle([c].concat(others));
      $('#ln-body').innerHTML = top + '<div class="fc-ans ui-rise"><p class="fc-anslabel" id="ln-label">Choose the answer</p><div class="fc-opts">' + opts.map(function (o, i) { return '<button class="fc-opt" type="button" data-id="' + o.id + '"><span class="n">' + (i + 1) + '</span><span>' + esc(back(o)) + '</span></button>'; }).join('') + '</div><button class="fc-dk" type="button" id="ln-dk">Don’t know?</button></div>';
      var pick = function (b) {
        if (L.locked) return; L.locked = true;
        var right = !!b && b.getAttribute('data-id') === c.id;
        $$('#ln-body .fc-opt').forEach(function (x) { var isC = x.getAttribute('data-id') === c.id; x.classList.add(isC ? 'right' : x === b ? 'wrong' : 'dim'); if (isC) x.querySelector('.n').innerHTML = icon('check', 'sm'); if (x === b && !right) x.querySelector('.n').innerHTML = icon('x', 'sm'); });
        $('#ln-dk').hidden = true;
        answered(c, right, 'mc');
      };
      $$('#ln-body .fc-opt').forEach(function (b) { b.onclick = function () { pick(b); }; });
      $('#ln-dk').onclick = function () { pick(null); };
    } else {
      $('#ln-body').innerHTML = top + '<div class="fc-ans ui-rise"><p class="fc-anslabel" id="ln-label">Type the answer</p><input enterkeyhint="done" class="ui-input" id="ln-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" lang="' + esc(backLang() || 'en') + '"><p class="fc-hintline" id="ln-hint" hidden></p><div class="fc-wrrow" id="ln-row"><button class="ui-btn gray md" type="button" id="ln-hintbtn" style="flex:1">Hint</button><button class="ui-btn md" type="button" id="ln-check" style="flex:1">Answer</button></div><button class="fc-dk" type="button" id="ln-dk">Don’t know?</button></div>';
      var inp = $('#ln-in'); setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 360);
      var check = function (give) { if (L.locked) return; var v = inp.value; if (!give && !v.trim()) { inp.placeholder = 'Type an answer, or tap Don’t know'; inp.classList.remove('fc-nudge'); void inp.offsetWidth; inp.classList.add('fc-nudge'); inp.focus(); return; } L.locked = true; inp.disabled = true; var m = give ? false : marks(v, back(c)); answered(c, !!m, 'wr', v, m === 'close'); };
      $('#ln-check').onclick = function () { check(false); }; $('#ln-dk').onclick = function () { check(true); };
      $('#ln-hintbtn').onclick = function () { var h = $('#ln-hint'); h.hidden = false; h.textContent = hintOf(back(c)); inp.focus(); };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(false); });
    }
    L.locked = false;
  }
  function answered(c, right, kind, typed, close) {
    var p = prog(c);
    if (right) { p.m = kind === 'wr' ? 2 : Math.max(p.m || 0, 1); L.queue.shift(); L.done++; }
    else { p.m = Math.min(p.m || 0, kind === 'wr' ? 1 : 0); L.missed[c.id] = 1; var it = L.queue.shift(); L.queue.splice(Math.min(2, L.queue.length), 0, it); }
    if (!right) missOne(c);
    logStudy(1, right ? 1 : 0, right ? 0 : 1);
    studied(); cur.studied = Date.now(); save(); learnBar();
    var label = $('#ln-label');
    label.className = 'fc-anslabel ' + (right ? 'good' : 'bad');
    label.textContent = right ? (close ? 'Close enough. Watch the spelling' : ['Nice work', 'You’ve got this', 'Exactly right', 'Brilliant'][Math.floor(Math.random() * 4)]) : 'Not quite, you’re still learning';
    if (kind === 'wr') {
      var said = typed && typed.trim();
      var box = (!right && said ? '<div class="fc-box bad"><small>Your answer</small><div>' + esc(said) + '</div></div>' : '') + '<div class="fc-box good"><small>' + (right ? 'Answer' : 'Correct answer') + '</small><div>' + esc(back(c)) + '</div></div>' + (!right && said ? '<button class="fc-dk" type="button" id="ln-over">Override: I was right</button>' : '');
      $('#ln-in').insertAdjacentHTML('afterend', box); $('#ln-in').hidden = true;
      $('#ln-row').hidden = true; $('#ln-dk').hidden = true; $('#ln-hint').hidden = true;
      var ov = $('#ln-over'); if (ov) ov.onclick = function () { var i = L.queue.indexOf(c); if (i >= 0) L.queue.splice(i, 1); p.m = 2; delete L.missed[c.id]; L.done++; save(); askLearn(); };
    }
    if (!right && host && typeof host.ai === 'function') { var ansEl = $('#ln-body .fc-ans'); if (ansEl) { ansEl.insertAdjacentHTML('beforeend', '<button class="fc-dk" type="button" id="ln-why">' + icon('chat', 'sm') + 'Explain this</button>'); $('#ln-why').onclick = function () { openWhy(c); }; } }
    if (right && kind === 'mc') { var tok = L.tok; setTimeout(function () { if (L && L.tok === tok && UI.top() === 'learn') askLearn(); }, 900); }
    else { $('#ln-cta').hidden = false; }
  }
  function roundDone() {
    var all = L.all, mastered = all.filter(function (c) { return prog(c).m === 2; }).length, fam = all.filter(function (c) { return prog(c).m === 1; }).length;
    if (mastered === all.length) return learnFinished();
    $('#ln-body').classList.remove('typed');
    $('#ln-body').innerHTML = '<div class="fc-done ui-rise" style="flex:none">' + ART.cheer() + '<h2>Round ' + L.round + ' done</h2><p>You’re making progress: ' + mastered + ' of ' + all.length + ' learned so far.</p>' +
      '<div class="fc-legend"><span><i class="fc-dot" style="background:var(--good)"></i>Learned <b>' + mastered + '</b></span><span><i class="fc-dot" style="background:var(--accent)"></i>Seen <b>' + fam + '</b></span><span><i class="fc-dot" style="background:var(--fill2)"></i>To go <b>' + (all.length - mastered - fam) + '</b></span></div>' +
      '<div class="fc-roundlist">' + L.items.map(function (c) { var m = prog(c).m || 0; return '<div><span>' + esc(front(c)) + '</span><span style="color:' + (m === 2 ? 'var(--good)' : L.missed[c.id] ? 'var(--warn)' : 'var(--accent)') + '">' + (m === 2 ? 'Learned' : L.missed[c.id] ? 'Coming back' : 'Typing next') + '</span></div>'; }).join('') + '</div></div>';
    $('#ln-next').textContent = 'Continue to round ' + (L.round + 1); $('#ln-cta').hidden = false;
    $('#ln-next').onclick = function () { nextRound(); };
  }
  function learnFinished() {
    $('#ln-title').textContent = 'Learn'; learnBar(); $('#ln-cta').hidden = true; $('#ln-body').classList.remove('typed');
    $('#ln-body').innerHTML = '<div class="fc-done ui-rise">' + ART.cheer() + '<h2>You’ve learned all ' + plural(L.all.length, 'card') + '!</h2><p>Test yourself to see what has stuck, or go through Learn again from the start.</p><div class="acts"><button class="ui-btn block" type="button" id="lf-test">Take a practice test</button><button class="ui-btn block gray" type="button" id="lf-again">Learn it all again</button></div></div>';
    $('#lf-test').onclick = function () { UI.pop(); setTimeout(openTestSetup, 40); };
    $('#lf-again').onclick = function () { L.all.forEach(function (c) { prog(c).m = 0; }); save(); L.round = 0; nextRound(); };
    awards();
  }

  /* ---------- Test ---------- */
  function openTestSetup() {
    var n = cur.cards.length, t = S.opt.test, counts = [10, 20, 40].filter(function (x) { return x < n; }).concat([n]);
    if (counts.indexOf(t.n) < 0) t.n = Math.min(20, n);
    $('#tu-count').innerHTML = counts.map(function (x) { return '<button class="ui-chip' + (x === t.n ? ' on' : '') + '" type="button" data-n="' + x + '">' + (x === n ? 'All ' + n : x) + '</button>'; }).join('');
    $$('#tu-count .ui-chip').forEach(function (b) { b.onclick = function () { t.n = +b.getAttribute('data-n'); $$('#tu-count .ui-chip').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $$('#tu-with button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === t.with); b.onclick = function () { t.with = b.getAttribute('data-v'); $$('#tu-with button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    $$('#tsetup .ui-switch').forEach(function (b) { var k = b.getAttribute('data-k'); UI.sw(b, t[k]); b.onclick = function () { t[k] = !t[k]; if (!t.tf && !t.mc && !t.wr) t[k] = true; UI.sw(b, t[k]); }; });
    UI.sheet('tsetup');
  }
  $('#tu-cancel').onclick = function () { UI.close('tsetup'); };
  $('#tu-go').onclick = function () { save(); UI.close('tsetup'); buildTest(); };
  $('#ts-again').onclick = function () { openTestSetup(); };
  var T = null;
  function buildTest(retake) {
    var t = S.opt.test, kinds = ['tf', 'mc', 'wr'].filter(function (k) { return t[k]; });
    var ask = function (c) { return t.with === 'def' ? c.t : c.d; }, ans = function (c) { return t.with === 'def' ? c.d : c.t; };
    var qs = retake || shuffle(cur.cards).slice(0, t.n).map(function (c, i) {
      var k = kinds[i % kinds.length], q = { c: c, k: k, ask: ask(c), right: ans(c) };
      if (k === 'tf') { var other = shuffle(cur.cards.filter(function (x) { return x.id !== c.id; }))[0]; q.truth = !other || Math.random() < 0.5; q.shown = q.truth ? ans(c) : ans(other); }
      if (k === 'mc') q.opts = shuffle([c].concat(shuffle(cur.cards.filter(function (x) { return x.id !== c.id && ans(x) !== ans(c); })).slice(0, 3))).map(ans);
      return q;
    });
    if (!retake) qs.sort(function (a, b) { return ['tf', 'mc', 'wr'].indexOf(a.k) - ['tf', 'mc', 'wr'].indexOf(b.k); });
    T = { t0: Date.now(), done: false, qs: qs };
    renderTest(); if (UI.top() !== 'test') UI.push('test');
  }
  function testLine() { var n = T.qs.filter(function (q) { return q.pick != null && String(q.pick).trim() !== ''; }).length; $('#ts-line').style.width = (T.done ? 100 : n / T.qs.length * 100) + '%'; }
  function renderTest() {
    var sec = { tf: 'True or false', mc: 'Pick the answer', wr: 'Type the answer' }, last = '';
    $('#ts-body').innerHTML = '<div class="fc-in"><div class="ui-head" style="padding-top:14px"><h1 class="ui-title1">' + esc(cur.title) + '</h1><p class="ui-subhead">' + plural(T.qs.length, 'question') + '</p></div><div id="ts-score"></div>' + T.qs.map(function (q, i) {
      var h = q.k !== last ? '<div class="fc-sechead" style="margin-top:24px"><h2>' + sec[q.k] + '</h2></div>' : ''; last = q.k;
      var inner = q.k === 'tf' ? '<div class="pair">' + esc(q.shown) + '</div><div class="tf"><button class="fc-opt" type="button" data-v="1">True</button><button class="fc-opt" type="button" data-v="0">False</button></div>'
        : q.k === 'mc' ? '<div class="fc-opts">' + q.opts.map(function (o, j) { return '<button class="fc-opt" type="button" data-v="' + j + '"><span class="n">' + (j + 1) + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div>'
        : '<input enterkeyhint="done" class="ui-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" data-in>';
      return h + '<div class="fc-qcard" data-q="' + i + '"><div class="top"><span>' + (S.opt.test.with === 'def' ? 'Term' : 'Definition') + '</span><span>' + (i + 1) + ' of ' + T.qs.length + '</span></div><div class="qt">' + esc(q.ask) + '</div>' + inner + '<div class="verdict" hidden></div></div>';
    }).join('') + '<div class="ui-pad" style="margin-top:22px"><button class="ui-btn block" type="button" id="ts-submit">Submit test</button></div></div>';
    $$('#ts-body .fc-qcard').forEach(function (el) {
      var q = T.qs[+el.getAttribute('data-q')];
      el.querySelectorAll('.fc-opt').forEach(function (b) { b.onclick = function () { if (T.done) return; q.pick = b.getAttribute('data-v'); el.querySelectorAll('.fc-opt').forEach(function (x) { x.classList.toggle('picked', x === b); }); testLine(); }; });
      var inp = el.querySelector('[data-in]'); if (inp) inp.oninput = function () { q.pick = inp.value; testLine(); };
    });
    $('#ts-submit').onclick = gradeTest; testLine();
  }
  function gradeTest() {
    if (T.done) return; T.done = true; var right = 0;
    T.qs.forEach(function (q, i) {
      var ok = q.k === 'tf' ? (q.pick != null && (q.pick === '1') === q.truth) : q.k === 'mc' ? (q.pick != null && q.opts[+q.pick] === q.right) : !!marks(q.pick, q.right);
      if (ok) right++; q.ok = ok;
      var el = $('#ts-body [data-q="' + i + '"]'); el.classList.add(ok ? 'is-right' : 'is-wrong');
      el.querySelectorAll('.fc-opt').forEach(function (x) { var v = x.getAttribute('data-v'); var isRight = q.k === 'tf' ? (v === '1') === q.truth : q.k === 'mc' && q.opts[+v] === q.right; if (isRight) x.classList.add('right'); else if (x.classList.contains('picked')) x.classList.add('wrong'); x.classList.remove('picked'); });
      var v = el.querySelector('.verdict'); v.hidden = false;
      v.innerHTML = ok ? '<span style="color:var(--good);font-weight:600">Right</span>' : '<span style="color:var(--bad);font-weight:600">Not quite.</span> The answer is <b>' + esc(q.k === 'tf' ? (q.truth ? 'True' : 'False: it’s ' + q.right) : q.right) + '</b>';
      el.querySelectorAll('button, input').forEach(function (x) { x.disabled = true; });
    });
    var pct = Math.round(right / T.qs.length * 100), secs = Math.round((Date.now() - T.t0) / 1000), missed = T.qs.length - right;
    T.qs.forEach(function (q) { if (!q.ok) missOne(q.c); });
    logStudy(T.qs.length, right, missed, Math.min(secs, T.qs.length * 60));
    cur.test = pct; studied(); cur.studied = Date.now(); save(); testLine();
    $('#ts-score').innerHTML = '<div class="fc-result ui-rise">' + donut([{ v: right, c: 'var(--good)' }, { v: missed, c: 'var(--bad)' }], 92, 11, '<b style="font:800 21px/1 var(--ui-display)">' + pct + '%</b>') + '<div style="min-width:0"><h2>' + (pct === 100 ? 'Perfect score' : pct >= 80 ? 'You’re doing great' : pct >= 50 ? 'Good effort, keep going' : 'Keep practising, you’ll get there') + '</h2><p>Finished in ' + Math.floor(secs / 60) + ' min ' + (secs % 60) + ' s</p><div class="fc-pills"><span style="background:var(--good-soft);color:var(--good)">Correct ' + right + '</span><span style="background:var(--bad-soft);color:var(--bad)">Incorrect ' + missed + '</span></div></div></div>' +
      '<div class="ui-pad" style="display:flex;gap:10px;margin-top:12px">' + (missed ? '<button class="ui-btn md" type="button" id="ts-retake" style="flex:1">Retake the ' + missed + ' missed</button>' : '') + '<button class="ui-btn md gray" type="button" id="ts-new" style="flex:1">New test</button></div>';
    $('#ts-body').scrollTo({ top: 0, behavior: 'smooth' });
    var rt = $('#ts-retake'); if (rt) rt.onclick = function () { buildTest(T.qs.filter(function (q) { return !q.ok; }).map(function (q) { return Object.assign({}, q, { pick: null, ok: null }); })); $('#ts-body').scrollTop = 0; };
    $('#ts-new').onclick = function () { openTestSetup(); };
    awards();
  }

  /* ---------- Match ---------- */
  var M = null, mTimer = 0;
  function openMatch() {
    stopMatch();
    $('#mt-intro').hidden = false; $('#mt-grid').hidden = true; $('#mt-time').hidden = true; $('#mt-hint').hidden = true; $('#mt-done').hidden = true;
    $('#mt-intro').innerHTML = '<div class="fc-intro-c">' + ART.clock() + '<h2>Ready to play?</h2><p>Match all the terms with their definitions as fast as you can. A wrong pair adds a second.</p>' + (cur.best ? '<p style="margin-top:12px"><span class="ui-tag">Your best: ' + fmtTime(cur.best) + '</span></p>' : '') + '</div><div class="fc-intro-go"><button class="fc-ybtn" type="button" id="mt-start">Start game</button></div>';
    $('#mt-start').onclick = startMatch;
    if (UI.top() !== 'match') UI.push('match');
  }
  function startMatch() {
    var cards = shuffle(cur.cards).slice(0, 6), tiles = [];
    cards.forEach(function (c) { tiles.push({ id: c.id, s: c.t }, { id: c.id, s: c.d }); });
    M = { tiles: shuffle(tiles), sel: null, left: cards.length, t0: Date.now(), pen: 0 };
    $('#mt-intro').hidden = true; $('#mt-done').hidden = true; $('#mt-grid').hidden = false; $('#mt-time').hidden = false; $('#mt-hint').hidden = false;
    $('#mt-grid').innerHTML = M.tiles.map(function (t, i) { return '<button class="ui-tile' + (t.s.length > 34 ? ' long' : '') + '" type="button" data-i="' + i + '"><span>' + esc(t.s) + '</span></button>'; }).join('');
    $$('#mt-grid .ui-tile').forEach(function (b) { b.onclick = function () { tapTile(b); }; });
    tick();
  }
  function tick() { if (!M || !M.t0) return; $('#mt-time').textContent = fmtTime(Date.now() - M.t0 + M.pen); mTimer = requestAnimationFrame(tick); }
  function stopMatch() { cancelAnimationFrame(mTimer); if (M) M.t0 = 0; }
  function tapTile(b) {
    var t = M.tiles[+b.getAttribute('data-i')];
    if (!M.sel) { M.sel = b; b.classList.add('on'); return; }
    if (M.sel === b) { b.classList.remove('on'); M.sel = null; return; }
    var a = M.sel, ta = M.tiles[+a.getAttribute('data-i')]; M.sel = null;
    if (ta.id === t.id) { a.classList.remove('on'); a.classList.add('gone'); b.classList.add('gone'); if (--M.left === 0) matchDone(); }
    else { a.classList.remove('on'); [a, b].forEach(function (x) { x.classList.remove('miss'); void x.offsetWidth; x.classList.add('miss'); setTimeout(function () { x.classList.remove('miss'); }, 520); }); M.pen += 1000; }
  }
  function matchDone() {
    var ms = Date.now() - M.t0 + M.pen; stopMatch();
    var best = !cur.best || ms < cur.best; if (best) cur.best = ms; logStudy(M.tiles.length / 2, M.tiles.length / 2, 0, ms / 1000); studied(); cur.studied = Date.now(); save();
    $('#mt-time').textContent = fmtTime(ms);
    setTimeout(function () {
      $('#mt-grid').hidden = true; $('#mt-hint').hidden = true; $('#mt-time').hidden = true; $('#mt-done').hidden = false;
      $('#mt-done').innerHTML = ART.cheer() + (best ? '<span class="ui-tag good" style="margin-top:6px">New best time</span>' : '') + '<h2 style="font-size:44px;line-height:50px;font-variant-numeric:tabular-nums">' + fmtTime(ms) + '</h2><p>' + (best ? 'Your fastest yet. Can you beat it?' : 'Your best is ' + fmtTime(cur.best) + '. So close.') + '</p><div class="acts"><button class="fc-ybtn" type="button" id="md-again" style="justify-content:center">Play again</button></div>';
      $('#md-again').onclick = startMatch;
      awards();
    }, 280);
  }

  /* ---------- options, inside each way of studying ---------- */
  var optsFor = 'flash', optsWas = '', optsReset = false;
  function openOpts(kind) {
    optsFor = kind; var o = S.opt; optsWas = JSON.stringify(o); optsReset = false;
    $('#op-title').textContent = kind === 'learn' ? 'Learn options' : kind === 'review' ? 'Review options' : 'Flashcards options';
    $('#op-learn').hidden = kind !== 'learn'; $('#op-review').hidden = kind !== 'review';
    $('#op-shuffle-row').hidden = $('#op-starred-row').hidden = kind === 'review';
    $('#op-reset-sec').hidden = !cur || (kind === 'review' && R && R.all);
    $('#op-new').textContent = o.newDay;
    var stepNew = function (by) { o.newDay = Math.max(5, Math.min(200, o.newDay + by)); $('#op-new').textContent = o.newDay; $('#op-new-dn').disabled = o.newDay <= 5; $('#op-new-up').disabled = o.newDay >= 200; };
    $('#op-new-dn').onclick = function () { stepNew(-5); }; $('#op-new-up').onclick = function () { stepNew(5); }; stepNew(0);
    $$('#op-front button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === o.front); b.onclick = function () { o.front = b.getAttribute('data-v'); $$('#op-front button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    var stars = cur ? cur.cards.filter(function (c) { return c.star; }).length : 0;
    $('#op-starred-sub').textContent = stars ? stars + ' starred in this set' : 'Star cards while you study';
    [['#op-shuffle', 'shuffle'], ['#op-starred', 'starred'], ['#op-say', 'say'], ['#op-mc', 'mc'], ['#op-written', 'written'], ['#op-smart', 'smart']].forEach(function (p) {
      var b = $(p[0]); UI.sw(b, o[p[1]]);
      b.onclick = function () { o[p[1]] = !o[p[1]]; if (!o.mc && !o.written) { o[p[1] === 'mc' ? 'written' : 'mc'] = true; UI.sw($(p[1] === 'mc' ? '#op-written' : '#op-mc'), true); } UI.sw(b, o[p[1]]); };
    });
    $('#op-round').textContent = o.round;
    $('#op-round-dn').onclick = function () { o.round = Math.max(3, o.round - 1); $('#op-round').textContent = o.round; };
    $('#op-round-up').onclick = function () { o.round = Math.min(40, o.round + 1); $('#op-round').textContent = o.round; };
    UI.sheet('opts', { onClose: applyOpts });
  }
  function applyOpts() {
    save();
    var was = JSON.parse(optsWas || '{}'), o = S.opt, deal = optsReset || was.shuffle !== o.shuffle || was.starred !== o.starred;
    var shown = was.front !== o.front || was.mc !== o.mc || was.written !== o.written || was.round !== o.round;
    if (optsFor === 'flash' && F && UI.top() === 'flash') { if (deal) F = { cards: pool(), i: 0, know: 0, learn: 0, hist: [] }; if (deal || shown) showFlash(); }
    else if (optsFor === 'review' && R && UI.top() === 'review') { if (optsReset || was.newDay !== o.newDay) { buildReview(R.all ? null : R.sets); nextReview(); } else if (was.front !== o.front && R.item && !$('#rv-play').hidden) { R.shown = false; paintCard(); } }
    else if (optsFor === 'learn' && L && UI.top() === 'learn') { if (deal) { L = { all: pool(), round: 0, tok: 0 }; nextRound(); } else if (shown && L.queue && L.queue.length) askLearn(); }
  }
  $('#op-done').onclick = function () { UI.close('opts'); };
  $('#op-reset').onclick = function () {
    var before = cur.cards.map(function (c) { return [c.id, S.prog[c.id], S.srs[c.id]]; });
    cur.cards.forEach(function (c) { delete S.prog[c.id]; delete S.srs[c.id]; }); save(); optsReset = true; UI.close('opts');
    UI.toast('Progress cleared', { undo: function () { before.forEach(function (p) { if (p[1]) S.prog[p[0]] = p[1]; if (p[2]) S.srs[p[0]] = p[2]; }); save(); optsReset = true; applyOpts(); } });
  };

  /* ---------- making and changing a set ---------- */
  var E = null;
  $('#ed-tl').innerHTML = $('#ed-dl').innerHTML = LANGS.map(function (l) { return '<option value="' + l[0] + '">' + l[1] + '</option>'; }).join('');
  function openEdit(set) {
    E = { set: set, cards: set ? set.cards.map(function (c) { return Object.assign({}, c); }) : [{ id: uid(), t: '', d: '' }, { id: uid(), t: '', d: '' }, { id: uid(), t: '', d: '' }] };
    $('#ed-title').textContent = set ? 'Edit set' : 'Create a set';
    $('#ed-name').value = set ? set.title : ''; $('#ed-desc').value = set ? set.desc || '' : '';
    $('#ed-tl').value = set ? set.tl || '' : ''; $('#ed-dl').value = set ? set.dl || '' : '';
    $('#ed-acts').innerHTML = '<button class="ui-chip" type="button" id="ed-imp">' + icon('import', 'sm') + 'Import</button>' + (host && host.ai ? '<button class="ui-chip" type="button" id="ed-notes">' + icon('pen', 'sm') + 'From my notes</button>' : '');
    $('#ed-imp').onclick = function () { importInto('edit'); };
    var en = $('#ed-notes'); if (en) en.onclick = function () { openNotes('edit'); };
    renderEditCards(); UI.push('edit');
    if (!set) setTimeout(function () { try { $('#ed-name').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 450);
  }
  function renderEditCards() {
    $('#ed-cards').innerHTML = E.cards.map(function (c, i) {
      return '<div class="fc-ecard" data-c="' + c.id + '"><div class="top"><span>' + (i + 1) + '</span><div>' + (host && (host.photo || host.web) ? '<button class="fc-ibtn" type="button" data-img="' + c.id + '" aria-label="' + (c.img ? 'Change the picture' : 'Add a picture') + '">' + icon('camera') + '</button>' : '') + '<button class="fc-ibtn" type="button" data-del="' + c.id + '" aria-label="Delete card">' + icon('delete') + '</button></div></div>' +
        '<div class="fc-field"><input enterkeyhint="done" type="text" data-f="t" value="' + esc(c.t) + '" placeholder="Enter term" autocomplete="off" lang="' + esc($('#ed-tl').value || 'en') + '"><label>Term</label></div>' +
        '<div class="fc-field"><input enterkeyhint="done" type="text" data-f="d" value="' + esc(c.d) + '" placeholder="Enter definition" autocomplete="off" lang="' + esc($('#ed-dl').value || 'en') + '"><label>Definition</label></div>' + (c.img ? '<img src="' + esc(c.img) + '" alt="">' : '') + '</div>';
    }).join('');
    $$('#ed-cards input').forEach(function (inp) { inp.oninput = function () { var c = E.cards.find(function (x) { return x.id === inp.closest('[data-c]').getAttribute('data-c'); }); c[inp.getAttribute('data-f')] = inp.value; }; });
    $$('#ed-cards [data-del]').forEach(function (b) { b.onclick = function () { var i = E.cards.findIndex(function (x) { return x.id === b.getAttribute('data-del'); }); var gone = E.cards.splice(i, 1)[0]; renderEditCards(); UI.toast('Card deleted', { undo: function () { E.cards.splice(i, 0, gone); renderEditCards(); } }); }; });
    $$('#ed-cards [data-img]').forEach(function (b) { b.onclick = function () { openPic(E.cards.find(function (x) { return x.id === b.getAttribute('data-img'); })); }; });
  }
  $('#ed-add').onclick = function () { E.cards.push({ id: uid(), t: '', d: '' }); renderEditCards(); var all = $$('#ed-cards [data-f="t"]'); var last = all[all.length - 1]; if (last) { last.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { last.focus({ preventScroll: true }); }, 260); } };
  $('#ed-cancel').onclick = function () { UI.pop(); };
  $('#ed-done').onclick = function () {
    var cards = E.cards.filter(function (c) { return c.t.trim() && c.d.trim(); }).map(function (c) { return { id: c.id, t: c.t.trim(), d: c.d.trim(), star: !!c.star, img: c.img || undefined, cr: c.img && c.cr ? c.cr : undefined }; });
    if (!cards.length) { UI.toast('Add at least one card with a term and a definition.'); return; }
    var meta = { title: $('#ed-name').value.trim() || 'Untitled set', desc: $('#ed-desc').value.trim(), tl: $('#ed-tl').value, dl: $('#ed-dl').value };
    if (E.set) { Object.assign(E.set, meta, { cards: cards }); cur = E.set; save(); E = null; UI.pop(); renderSet(); return; }
    var set = Object.assign({ id: uid(), cards: cards, made: Date.now() }, meta); S.sets.push(set); S.last = set.id; save(); E = null; cur = set;
    UI.pop(); setTimeout(function () { renderSet(); UI.push('set'); }, 60);
  };

  /* ---------- bringing cards in ---------- */
  var impTarget = null;
  function parse(text) {
    return String(text || '').split(/\\r?\\n/).map(function (line) {
      var l = line.trim(), p; if (!l) return null;
      if (line.indexOf('\\t') >= 0) p = line.split('\\t'); else if (/ [-=–] /.test(l)) p = l.split(/ [-=–] /); else if (l.indexOf(':') > 0) p = l.split(':'); else return null;
      var t = p[0].trim(), d = p.slice(1).join(' ').trim(); return t && d ? { id: uid(), t: t, d: d, star: false } : null;
    }).filter(Boolean);
  }
  async function importInto(target) {
    impTarget = target;
    if (host && typeof host.importRows === 'function') {
      try {
        var r = await host.importRows({ what: 'your flashcard sets', from: 'In your other app, open a set and copy it as text, or save it as a spreadsheet file. Choose the file here, or paste the text.', fields: [{ id: 'term', label: 'Term', type: 'text', need: true, hints: ['term', 'front', 'word'] }, { id: 'def', label: 'Definition', type: 'text', need: true, hints: ['definition', 'back', 'meaning'] }] });
        if (r && r.rows && r.rows.length) addCards(rowsToCards(r.rows), r.name);
        return;
      } catch (e) { /* the paste sheet below */ }
    }
    $('#im-text').value = ''; $('#im-title').value = ''; $('#im-title').hidden = target === 'edit'; $('#im-count').textContent = ''; $('#im-add').disabled = true; $('#im-add').textContent = 'Add';
    UI.sheet('import'); setTimeout(function () { try { $(target === 'edit' ? '#im-text' : '#im-title').focus({ preventScroll: true }); } catch (e) { /* fine */ } }, 450);
  }
  function addCards(cards, name) {
    if (!cards.length) return;
    if (impTarget === 'edit' && E) { E.cards = E.cards.filter(function (c) { return c.t.trim() || c.d.trim(); }).concat(cards); renderEditCards(); UI.toast('Added ' + plural(cards.length, 'card')); return; }
    if (impTarget && impTarget.id) { impTarget.cards = impTarget.cards.concat(cards); save(); renderSet(); UI.toast('Added ' + plural(cards.length, 'card')); return; }
    var set = { id: uid(), title: String(name || 'Imported set').replace(/\\.(csv|txt|tsv)$/i, '').slice(0, 80), cards: cards, made: Date.now() };
    S.sets.push(set); S.last = set.id; save(); cur = set; renderHome();
    UI.toast('Added ' + plural(cards.length, 'card')); setTimeout(function () { renderSet(); UI.push('set'); }, 60);
  }
  $('#im-text').oninput = function () { var n = parse(this.value).length; $('#im-count').textContent = this.value.trim() ? (n ? plural(n, 'card') + ' found' : 'No cards found yet. Put a tab, or " - ", between each term and its definition.') : ''; $('#im-add').disabled = !n; $('#im-add').textContent = n ? 'Add ' + n : 'Add'; };
  $('#im-cancel').onclick = function () { UI.close('import'); };
  $('#im-add').onclick = function () { var cards = parse($('#im-text').value), title = $('#im-title').value.trim(); UI.close('import'); setTimeout(function () { addCards(cards, impTarget === 'edit' ? null : (title || 'Imported set')); }, 250); };

  /* ---------- cards from notes, by the phone's AI ---------- */
  var N = null;
  function openNotes(target) { impTarget = target; N = { n: 20, cards: null, photo: null }; renderNotes(); UI.sheet('notes'); }
  function renderNotes() {
    var b = $('#nt-body');
    if (N.busy) { b.innerHTML = '<p class="ui-subhead" style="margin:4px 0 16px">Making your cards…</p><div style="display:grid;gap:10px"><div class="fc-shimmer"></div><div class="fc-shimmer"></div><div class="fc-shimmer"></div><div class="fc-shimmer"></div></div>'; return; }
    if (N.cards) {
      b.innerHTML = '<p class="ui-subhead" style="margin:4px 0 14px">' + plural(N.cards.length, 'card') + '. Written by AI, so it can be wrong: check them, then tap Add. You can change any of them later.</p><div style="display:grid;gap:8px">' + N.cards.map(function (c) { return '<div class="fc-term" style="grid-template-columns:1fr"><div><div class="t">' + esc(c.t) + '</div><div class="d">' + esc(c.d) + '</div></div></div>'; }).join('') + '</div><button class="ui-btn block gray" type="button" id="nt-redo" style="margin-top:14px">Make them again</button>';
      $('#nt-redo').onclick = function () { N.cards = null; renderNotes(); };
      $('#nt-add').disabled = false; $('#nt-add').textContent = 'Add ' + N.cards.length; return;
    }
    $('#nt-add').disabled = true; $('#nt-add').textContent = 'Add';
    var sizes = [10, 20, 30, 50], own = sizes.indexOf(N.n) < 0;
    b.innerHTML = '<p class="ui-subhead" style="margin:4px 0 14px">Paste your notes and Claude, an AI, turns them into cards. It can get things wrong, so check them before you study.</p><textarea class="ui-input" id="nt-text" rows="7" placeholder="Paste a page of notes here"></textarea><p class="ui-footnote" id="nt-long" style="margin:6px 0 0" hidden>That\\'s a lot: only the first 6,000 letters are read. Do the rest in a second go.</p>' + (host && host.photo ? '<button class="ui-btn block gray" type="button" id="nt-photo" style="margin-top:10px">' + (N.photo ? 'Photo added. Use another' : 'Use a photo of my notes') + '</button>' : '') +
      '<div class="ui-section-head" style="padding:0;margin-top:20px"><h3 class="ui-headline">How many cards</h3></div><div class="ui-chips" id="nt-n">' + sizes.map(function (x) { return '<button class="ui-chip' + (N.n === x ? ' on' : '') + '" type="button" data-n="' + x + '">' + x + '</button>'; }).join('') + '<button class="ui-chip' + (own ? ' on' : '') + '" type="button" data-n="own">' + (own ? N.n : 'Other') + '</button></div>' +
      '<div id="nt-own" hidden style="margin-top:10px"><input enterkeyhint="done" class="ui-input" id="nt-own-n" type="number" min="1" max="60" inputmode="numeric" placeholder="Number of cards, up to 60"></div>' +
      '<button class="ui-btn block" type="button" id="nt-go" style="margin-top:20px">Make cards</button>';
    var long = function () { $('#nt-long').hidden = (N.text || '').trim().length <= 6000; };
    if (N.text) $('#nt-text').value = N.text;
    long(); $('#nt-text').oninput = function () { N.text = this.value; long(); };
    $$('#nt-n .ui-chip').forEach(function (c) { c.onclick = function () { var v = c.getAttribute('data-n'); if (v === 'own') { $('#nt-own').hidden = false; UI.need('#nt-own-n'); return; } N.n = +v; renderNotes(); }; });
    $('#nt-own-n').oninput = function () { var x = parseInt(this.value, 10); if (x > 0) N.n = Math.min(60, x); };
    var ph = $('#nt-photo'); if (ph) ph.onclick = async function () { var p = await host.photo(); if (p) N.photo = p; renderNotes(); };
    $('#nt-go').onclick = makeFromNotes;
  }
  async function makeFromNotes() {
    var text = (N.text || '').trim();
    if (!text && !N.photo) { UI.toast('Paste some notes, or add a photo of them.'); return; }
    N.busy = true; renderNotes();
    // One of the phone's own jobs (22 December 2026): the notes they pasted, or their photo, and how many cards.
    var r = null;
    try { r = await host.ai(text.slice(0, 6000), { job: 'cards', n: N.n, photo: N.photo || undefined }); } catch (e) { r = null; }
    var list = r && (Array.isArray(r) ? r : r.cards);
    N.busy = false;
    if (r && r.no) { N.cards = null; renderNotes(); var said = $('#nt-body .ui-subhead'); if (said) said.textContent = r.no; return; }
    N.cards = Array.isArray(list) ? list.map(function (c) { return c && (c.term || c.t) && (c.definition || c.d) ? { id: uid(), t: String(c.term || c.t).slice(0, 400), d: String(c.definition || c.d).slice(0, 800), star: false } : null; }).filter(Boolean) : null;
    if (!N.cards || !N.cards.length) { N.cards = null; renderNotes(); UI.toast(!r && await saidNo() ? 'Nothing was made. Tap to try again.' : 'That did not work this time. Try again in a moment.'); return; }
    renderNotes();
  }
  $('#nt-cancel').onclick = function () { UI.close('notes'); };
  $('#nt-add').onclick = function () { var cards = N && N.cards; if (!cards) return; UI.close('notes'); setTimeout(function () { addCards(cards, 'From my notes'); }, 250); };


  /* ---------- Review: the cards due today, rated Again, Hard, Good or Easy ---------- */
  var R = null;
  var byDue = function (a, b) { return S.srs[a.c.id].due - S.srs[b.c.id].due; };
  function buildReview(sets) {
    var all = !sets, end = endToday(), rev = [], lrn = [], nw = [];
    sets = sets || S.sets.slice();
    sets.forEach(function (set) {
      var lim = newLeft(set);
      set.cards.forEach(function (c) { var x = S.srs[c.id]; if (!x || x.q === 0) { if (lim > 0) { nw.push({ c: c, set: set }); lim--; } } else if (x.due <= end) (x.q === 2 ? rev : lrn).push({ c: c, set: set }); });
    });
    rev.sort(byDue); lrn.sort(byDue);
    R = { all: all, sets: sets, rev: rev, lrn: lrn, nw: nw, since: 0, done: 0, again: 0, secs: 0, hist: [], item: null, shown: false };
    lastAct = Date.now();
  }
  function startReview(sets) { buildReview(sets); nextReview(); if (UI.top() !== 'review') UI.push('review'); }
  function takeNext() {
    var now = Date.now(); R.lrn.sort(byDue);
    if (R.lrn.length && S.srs[R.lrn[0].c.id].due <= now) return R.lrn.shift();
    if (R.rev.length && (!R.nw.length || R.since < 3)) { R.since++; return R.rev.shift(); }
    if (R.nw.length) { R.since = 0; return R.nw.shift(); }
    if (R.lrn.length && S.srs[R.lrn[0].c.id].due <= now + 20 * MIN) return R.lrn.shift();
    return null;
  }
  function nextReview() {
    R.item = takeNext(); R.shown = false;
    if (!R.item) return reviewDone();
    $('#rv-play').hidden = false; $('#rv-done').hidden = true; paintCard();
  }
  var kindOf = function (it) { var x = S.srs[it.c.id]; return !x || x.q === 0 ? 'n' : x.q === 2 ? 'r' : 'l'; };
  var rvFront = function (c) { return S.opt.front === 'def' ? c.d : c.t; }, rvBack = function (c) { return S.opt.front === 'def' ? c.t : c.d; };
  var rvLang = function (it, isBack) { var def = S.opt.front === 'def'; return (isBack ? !def : def) ? it.set.dl : it.set.tl; };
  function paintCounts() {
    var k = R.item ? kindOf(R.item) : '', n = R.nw.length + (k === 'n' ? 1 : 0), l = R.lrn.length + (k === 'l' ? 1 : 0), r = R.rev.length + (k === 'r' ? 1 : 0);
    $('#rv-counts').innerHTML = '<span class="n' + (k === 'n' ? ' now' : '') + '"><b>' + n + '</b>new</span><span class="l' + (k === 'l' ? ' now' : '') + '"><b>' + l + '</b>learning</span><span class="r' + (k === 'r' ? ' now' : '') + '"><b>' + r + '</b>to review</span>';
  }
  function paintCard() {
    var it = R.item, c = it.c, f = rvFront(c), b = rvBack(c), termFirst = S.opt.front !== 'def', card = $('#rv-card');
    paintCounts();
    card.classList.remove('is-shown'); card.setAttribute('aria-label', 'Show the answer');
    $('#rv-sf').textContent = termFirst ? 'Term' : 'Definition'; $('#rv-sb').textContent = termFirst ? 'Definition' : 'Term';
    var fe = $('#rv-front'); fe.textContent = f; fe.className = 'q ' + sizeOf(f);
    var be = $('#rv-back'); be.textContent = b; be.className = 't ' + sizeOf(b);
    var imf = $('#rv-imgf'), imb = $('#rv-imgb'); imf.hidden = !(c.img && termFirst); imb.hidden = !(c.img && !termFirst); if (c.img) { imf.src = c.img; imb.src = c.img; }
    $('#rv-ans').hidden = true; $('#rv-show').hidden = false; $('#rv-rate').hidden = true;
    var st = $('#rv-star'); st.classList.toggle('on', !!c.star); st.innerHTML = icon(c.star ? 'starfill' : 'star');
    var u = $('#rv-undo'); u.disabled = !R.hist.length; u.style.opacity = R.hist.length ? 1 : .35;
    card.classList.remove('ui-rise'); void card.offsetWidth; card.classList.add('ui-rise'); card.scrollTop = 0;
    if (S.opt.say) UI.say(f, rvLang(it, false));
  }
  function revealCard() {
    if (!R || !R.item || R.shown) return; R.shown = true;
    var it = R.item, o = outcomes(S.srs[it.c.id] || null, it.set), card = $('#rv-card');
    $('#rv-ans').hidden = false; card.classList.add('is-shown'); card.setAttribute('aria-label', 'The answer');
    $('#rv-show').hidden = true; $('#rv-rate').hidden = false;
    $$('#rv-rate [data-b]').forEach(function (b) { b.querySelector('span').textContent = ivlText(o[+b.getAttribute('data-b') - 1]); });
    if (S.opt.say) UI.say(rvBack(it.c), rvLang(it, true));
  }
  $('#rv-card').onclick = revealCard; $('#rv-show').onclick = revealCard;
  $('#rv-card').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); revealCard(); } });
  $$('#rv-rate [data-b]').forEach(function (b) { b.onclick = function () { rateCard(+b.getAttribute('data-b')); }; });
  function rateCard(n) {
    if (!R || !R.item || !R.shown) return;
    var it = R.item, c = it.c, before = S.srs[c.id] ? Object.assign({}, S.srs[c.id]) : null, wasNew = !before || before.q === 0;
    var res = outcomes(before, it.set)[n - 1], pr = prog(c), pb = Object.assign({}, pr), now = Date.now(), gap = Math.min(60, Math.max(0, (now - (lastAct || now)) / 1000));
    S.srs[c.id] = res;
    if (wasNew) { var nt = newToday(); nt.n[it.set.id] = (nt.n[it.set.id] || 0) + 1; }
    if (n === 1) { pr.k = 0; pr.m = Math.min(pr.m || 0, 1); pr.x = (pr.x || 0) + 1; R.again++; }
    else if (res.q === 2) { pr.k = 1; pr.m = 2; }
    var back = res.q !== 2; if (back) R.lrn.push(it);
    R.hist.push({ it: it, s: before, p: pb, wasNew: wasNew, back: back, n: n, gap: gap });
    R.done++; R.secs += gap;
    logStudy(1, n > 1 ? 1 : 0, n === 1 ? 1 : 0);
    studied(); it.set.studied = Date.now(); save();
    nextReview();
  }
  $('#rv-undo').onclick = function () {
    if (!R || !R.hist.length) return;
    var h = R.hist.pop(), c = h.it.c;
    if (h.s) S.srs[c.id] = h.s; else delete S.srs[c.id];
    S.prog[c.id] = h.p;
    if (h.wasNew) { var nt = newToday(); nt.n[h.it.set.id] = Math.max(0, (nt.n[h.it.set.id] || 0) - 1); }
    if (h.back) { var i = R.lrn.indexOf(h.it); if (i >= 0) R.lrn.splice(i, 1); }
    if (R.item) { var k = kindOf(R.item); (k === 'n' ? R.nw : k === 'r' ? R.rev : R.lrn).unshift(R.item); }
    R.done--; if (h.n === 1) R.again--; R.secs = Math.max(0, R.secs - h.gap);
    var d = S.log[ymd()]; if (d) { d.n = Math.max(0, d.n - 1); if (h.n === 1) d.w = Math.max(0, d.w - 1); else d.r = Math.max(0, d.r - 1); }
    save(); R.item = h.it; R.shown = false; $('#rv-play').hidden = false; $('#rv-done').hidden = true; paintCard();
  };
  $('#rv-say').onclick = function () { if (!R || !R.item) return; var it = R.item, b = this; if (R.shown) UI.say(rvBack(it.c), rvLang(it, true)); else UI.say(rvFront(it.c), rvLang(it, false)); b.classList.add('speaking'); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('speaking'); }, 1800); };
  $('#rv-star').onclick = function () { if (!R || !R.item) return; var c = R.item.c; c.star = !c.star; save(); var st = $('#rv-star'); st.classList.toggle('on', c.star); st.innerHTML = icon(c.star ? 'starfill' : 'star'); };
  $('#rv-why').onclick = function () { if (R && R.item) openWhy(R.item.c); };
  $('#rv-edit').onclick = function () { if (!R || !R.item) return; var shown = R.shown; openCardEdit(R.item.c, function () { R.shown = false; paintCard(); if (shown) revealCard(); }); };
  document.addEventListener('keydown', function (e) {
    if (UI.top() !== 'review' || !R || !R.item || $('#rv-play').hidden || document.querySelector('.ui-sheet.is-open')) return;
    var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA') return;
    if (!R.shown && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); revealCard(); }
    else if (R.shown && /^[1-4]$/.test(e.key)) { e.preventDefault(); rateCard(+e.key); }
  });
  function reviewDone() {
    $('#rv-play').hidden = true; var el = $('#rv-done'); el.hidden = false; $('#rv-counts').innerHTML = '';
    var sets = R.sets, fc = forecast(sets, 7), later = R.lrn.length, moreNew = sets.reduce(function (n, st) { return n + st.cards.filter(isNewCard).length; }, 0), mins = Math.max(1, Math.round(R.secs / 60));
    var nextK = 0; for (var i = 1; i < 7; i++) if (fc[i]) { nextK = i; break; }
    var title = R.done ? (later ? 'Nearly done' : 'Done for today') : later ? 'Nearly done' : 'All caught up';
    var line = R.done ? 'You reviewed ' + plural(R.done, 'card') + ' in about ' + plural(mins, 'minute') + (R.again ? ', and ' + R.again + ' needed another go.' : ', all right first time.') : 'Nothing is due right now.';
    var nextLine = later ? plural(later, 'card') + (later === 1 ? ' comes' : ' come') + ' back in a few minutes.' : fc[1] ? plural(fc[1], 'card') + ' due tomorrow.' : nextK ? 'Next review in ' + nextK + ' days.' : moreNew ? 'Start some new cards whenever you’re ready.' : 'Nothing else is due this week.';
    el.innerHTML = ART.cheer() + '<h2>' + title + '</h2><p>' + line + ' ' + nextLine + '</p>' +
      '<div class="fc-next"><h3>Coming up</h3><p>Cards due each day this week</p><div id="rv-fc"></div></div>' +
      '<div class="acts">' + (later ? '<button class="ui-btn block" type="button" id="rd-wait">Keep going</button>' : '') + (moreNew ? '<button class="ui-btn block' + (later ? ' tinted' : '') + '" type="button" id="rd-more">Learn ' + Math.min(10, moreNew) + ' more new ' + (Math.min(10, moreNew) === 1 ? 'card' : 'cards') + '</button>' : '') + '<button class="ui-btn block gray" type="button" id="rd-close">' + (R.all ? 'Back to your sets' : 'Back to the set') + '</button></div>';
    UI.bars($('#rv-fc'), { items: fc.map(function (v, k) { var d = new Date(Date.now() + DAY * k); return { label: k ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today', v: v }; }), height: 90 });
    var w = $('#rd-wait'); if (w) w.onclick = function () { R.lrn.sort(byDue); R.item = R.lrn.shift() || null; if (!R.item) return reviewDone(); R.shown = false; el.hidden = true; $('#rv-play').hidden = false; paintCard(); };
    var m = $('#rd-more'); if (m) m.onclick = function () { var add = 10, nt = newToday(); R.sets.forEach(function (st) { if (!add) return; var rest = st.cards.filter(isNewCard).length; if (!rest) return; var k = Math.min(add, rest); nt.x[st.id] = (nt.x[st.id] || 0) + k; add -= k; }); save(); buildReview(R.all ? null : R.sets); nextReview(); };
    $('#rd-close').onclick = function () { UI.pop(); renderSet(); };
    awards();
  }

  /* ---------- an exam date: the plan for the days left ---------- */
  function renderExam() {
    var box = $('#exam-box'); if (!UI.on('review')) { box.innerHTML = ''; return; }
    var d = examDays(cur), row = function (b, sub) { return '<button class="fc-examrow" type="button" id="exam-open"><span class="ic">' + icon('calendar') + '</span><span style="min-width:0"><b>' + b + '</b><span class="s">' + sub + '</span></span>' + icon('forward', 'ui-chev') + '</button>'; };
    if (d == null) box.innerHTML = row('Got an exam?', 'Set the date, and Review plans your days for it');
    else if (d < 0) box.innerHTML = row('Your exam was on ' + dayName(cur.exam), 'Set a new date, or remove it');
    else {
      var st = stats(cur), left = cur.cards.filter(isNewCard).length, seen = st.total - left, lim = newLimit(cur), when = left ? Math.ceil(left / Math.max(1, lim)) : 0;
      var plan = !left ? 'You’ve seen every card. Review keeps them fresh and brings each one back before the day.' : newNeed(cur) > S.opt.newDay ? 'To see every card in time, Review shows you <b>' + plural(lim, 'new card') + ' a day</b>.' : 'At <b>' + plural(lim, 'new card') + ' a day</b>, you’ll have seen every card ' + (when <= 1 ? 'today' : 'by ' + dayName(ymd(new Date(Date.now() + DAY * (when - 1))))) + '.';
      box.innerHTML = '<div class="fc-examcard"><div class="fc-examtop"><div class="big">' + (d === 0 ? 'Today' : d) + '</div><div class="lbl">' + (d === 0 ? 'is your exam' : d === 1 ? 'day to your exam' : 'days to your exam') + '<small>' + dayName(cur.exam) + '</small></div><span class="ui-ring" id="exam-ring"><div><b style="font:800 11px/1 var(--ui-font)">' + (st.total ? Math.round(seen / st.total * 100) : 0) + '%</b></div></span></div><p class="fc-examplan">' + plan + '</p><button class="fc-link" type="button" id="exam-open">Change the date</button></div>';
      UI.ring($('#exam-ring'), st.total ? seen / st.total : 0, 46, 5, 'var(--warn)');
    }
    $('#exam-open').onclick = openExam;
  }
  var EX = null;
  function openExam() { EX = { d: cur.exam || '' }; $('#ex-date').min = ymd(new Date(Date.now() + DAY)); $('#ex-date').value = EX.d; $('#ex-del').hidden = !cur.exam; paintExam(); UI.sheet('exam'); }
  function paintExam() {
    var q = [[7, 'In a week'], [14, 'In 2 weeks'], [30, 'In a month'], [61, 'In 2 months']];
    $('#ex-quick').innerHTML = q.map(function (x) { var k = ymd(new Date(Date.now() + DAY * x[0])), on = EX.d === k; return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" data-ex="' + k + '" aria-pressed="' + on + '">' + x[1] + '</button>'; }).join('');
    $$('#ex-quick [data-ex]').forEach(function (b) { b.onclick = function () { EX.d = b.getAttribute('data-ex'); $('#ex-date').value = EX.d; paintExam(); }; });
    var d = EX.d ? daysTo(EX.d) : null, left = cur.cards.filter(isNewCard).length, need = d && d >= 1 ? Math.ceil(left / Math.max(1, d - 1)) : 0, per = Math.max(S.opt.newDay, need);
    $('#ex-plan').textContent = d == null ? '' : d < 1 ? 'Pick a day after today.' : dayName(EX.d) + ', ' + plural(d, 'day') + ' away. ' + (!left ? 'You’ve seen every card, so Review keeps them fresh until then.' : 'Review will show you ' + plural(per, 'new card') + ' a day' + (need > S.opt.newDay ? ' to see all ' + left + ' in time.' : '.'));
  }
  $('#ex-date').onchange = function () { EX.d = this.value; paintExam(); };
  $('#ex-cancel').onclick = function () { UI.close('exam'); };
  $('#ex-save').onclick = function () { if (!EX.d || daysTo(EX.d) < 1) { UI.need('#ex-date', 'Pick the day of your exam.'); return; } cur.exam = EX.d; save(); UI.close('exam'); renderSet(); UI.toast('Exam on ' + dayName(cur.exam)); };
  $('#ex-del').onclick = function () { var was = cur.exam; delete cur.exam; save(); UI.close('exam'); renderSet(); UI.toast('Exam date removed', { undo: function () { cur.exam = was; save(); renderSet(); } }); };

  /* ---------- a card explained, by the phone's AI ---------- */
  var WHY = {}, NOW = false; // NOW: the last one ended in a "Not now"
  function openWhy(c) {
    var body = $('#why-body');
    var paint = function () {
      var w = WHY[c.id];
      body.innerHTML = '<div class="fc-whycard"><b>' + esc(c.t) + '</b>' + esc(c.d) + '</div>' + (w === 'ask' ? '<button class="ui-btn block" type="button" id="why-go" style="margin-top:14px">Explain it</button><p class="ui-footnote" style="margin-top:8px">This sends the card, front and back, to Claude, an AI made by Anthropic.</p>' : w == null ? '<div style="display:grid;gap:10px;margin-top:16px"><div class="fc-shimmer"></div><div class="fc-shimmer" style="width:70%"></div></div>' : w === false ? '<p class="fc-whytext">' + (NOW ? 'Nothing was asked.' : 'Nothing came back this time.') + '</p><button class="ui-btn block gray" type="button" id="why-again" style="margin-top:14px">Try again</button>' : '<p class="fc-whytext">' + esc(w.no || w) + '</p>' + (w.no ? '' : '<p class="ui-footnote" style="margin-top:14px">Written by AI, so it can be wrong. Check anything that matters.</p>')) + '<div style="height:10px"></div>';
      var a = $('#why-again') || $('#why-go'); if (a) a.onclick = function () { delete WHY[c.id]; go(); };
    };
    var go = async function () {
      paint(); var r = null;
      try { r = await host.ai('Front: ' + c.t + '\\nBack: ' + c.d, { job: 'explain' }); } catch (e) { r = null; }
      NOW = !r && await saidNo();
      var t = typeof r === 'string' ? r : r && typeof r.text === 'string' ? r.text : '';
      WHY[c.id] = r && r.no ? { no: String(r.no) } : t.trim() ? t.trim() : false; paint();
    };
    UI.sheet('why');
    // In the App Store version the button that sends the card says so beside it (22 December 2026); until then opening this sent it.
    if (WHY[c.id] == null && document.documentElement.getAttribute('data-store')) WHY[c.id] = 'ask';
    if (WHY[c.id] == null) go(); else paint();
  }
  $('#why-done').onclick = function () { UI.close('why'); };

  /* ---------- changing a card while studying ---------- */
  var CE = null;
  function openCardEdit(c, done) { CE = { c: c, done: done }; $('#ce-t').value = c.t; $('#ce-d').value = c.d; UI.sheet('cedit'); }
  $('#ce-cancel').onclick = function () { UI.close('cedit'); };
  $('#ce-save').onclick = function () {
    var t = $('#ce-t').value.trim(), d = $('#ce-d').value.trim();
    if (!t) { UI.need('#ce-t', 'Add the term.'); return; } if (!d) { UI.need('#ce-d', 'Add the definition.'); return; }
    CE.c.t = t.slice(0, 400); CE.c.d = d.slice(0, 800); delete WHY[CE.c.id]; save(); UI.close('cedit'); if (CE.done) CE.done();
  };

  /* ---------- a picture for a card: one found for it, or their own photo ---------- */
  function shrink(src, max) {
    return new Promise(function (res) {
      try {
        var im = new Image(); im.onload = function () { try { var k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL('image/jpeg', 0.78)); } catch (e) { res(src); } };
        im.onerror = function () { res(''); }; im.src = src;
      } catch (e) { res(src); }
    });
  }
  var PC = null;
  function roomForPics() { var n = 0; S.sets.forEach(function (st) { st.cards.forEach(function (c) { if (c.img) n += c.img.length; }); }); if (E) E.cards.forEach(function (c) { if (c.img) n += c.img.length; }); return n < 1600000; }
  function openPic(c) { if (!c) return; PC = { c: c, found: null, busy: false, none: false }; paintPic(); UI.sheet('pic'); }
  function paintPic() {
    var c = PC.c, q = String(c.t || c.d || '').trim(), h = '';
    if (c.img) h += '<img class="fc-picprev" src="' + esc(c.img) + '" alt="">' + (c.cr ? '<p class="fc-credit">' + esc(c.cr) + '</p>' : '');
    if (PC.busy) h += '<div class="fc-shimmer" style="height:160px;margin-bottom:12px"></div>';
    else if (PC.found) h += '<p class="ui-subhead" style="margin:0 0 10px">Found this one. Use it?</p><img class="fc-picprev" src="' + esc(PC.found.image) + '" alt="">' + (PC.found.credit ? '<p class="fc-credit">' + esc(PC.found.credit) + '</p>' : '');
    else if (PC.none) h += '<p class="ui-subhead" style="margin:0 0 12px">' + (PC.none === 'not' ? 'Nothing was looked up. Tap Look again, or use a photo of your own.' : 'No picture found for that. Try a photo of your own.') + '</p>';
    else if (!c.img) h += '<p class="ui-subhead" style="margin:0 0 12px">A picture shows on the term side of the card.</p>';
    h += '<div class="fc-picbtns">' +
      (PC.found ? '<button class="ui-btn block" type="button" id="pc-use">Use this picture</button>' : '') +
      (host && typeof host.web === 'function' && q && !PC.busy ? '<button class="ui-btn block ' + (PC.found ? 'gray' : 'tinted') + '" type="button" id="pc-find">' + icon('search', 'sm') + (PC.found || PC.none ? 'Look again' : 'Find a picture of “' + esc(q.slice(0, 22)) + '”') + '</button>' : '') +
      (host && typeof host.photo === 'function' ? '<button class="ui-btn block gray" type="button" id="pc-photo">' + icon('camera', 'sm') + 'Take or choose a photo</button>' : '') +
      (c.img ? '<button class="ui-btn block danger" type="button" id="pc-del">Remove the picture</button>' : '') + '</div><div style="height:10px"></div>';
    $('#pc-body').innerHTML = h;
    var f = $('#pc-find'); if (f) f.onclick = async function () { PC.busy = true; PC.found = null; PC.none = false; paintPic(); var r = null; try { r = await host.web('image', { q: q }); } catch (e) { r = null; } if (r && r.found && r.image) { var sm = await shrink(r.image, 420); PC.found = { image: sm || r.image, credit: r.credit || '' }; } else PC.none = r ? true : 'not'; PC.busy = false; paintPic(); }; // no answer at all ("Not now", no signal) is not "none found"
    var u = $('#pc-use'); if (u) u.onclick = function () { if (!roomForPics()) { UI.toast('No room for more pictures. Remove some first.'); return; } c.img = PC.found.image; c.cr = PC.found.credit || ''; PC.found = null; renderEditCards(); paintPic(); };
    var ph = $('#pc-photo'); if (ph) ph.onclick = async function () { var r = null; try { r = await host.photo(); } catch (e) { r = null; } if (r && r.thumb) { if (!roomForPics()) { UI.toast('No room for more pictures. Remove some first.'); return; } c.img = r.thumb; c.cr = ''; renderEditCards(); paintPic(); } };
    var dl = $('#pc-del'); if (dl) dl.onclick = function () { delete c.img; delete c.cr; renderEditCards(); paintPic(); };
  }
  $('#pc-done').onclick = function () { UI.close('pic'); };

  /* ---------- Progress: what was studied, what is coming up, what is missed ---------- */
  var PR = { days: 7 };
  function openProgress() { renderProgress(); UI.push('progress'); }
  function renderProgress() {
    var today = S.log[ymd()] || { n: 0, t: 0 }, g = S.opt.goal, r = run();
    $('#pr-today').innerHTML = '<span class="ui-ring" id="pr-ring"><div><b style="font:800 17px/1 var(--ui-display)">' + today.n + '</b><small style="display:block;font:600 10px/13px var(--ui-font);color:var(--ink3)">of ' + g + '</small></div></span><div style="min-width:0"><h3>' + (today.n >= g ? 'Daily goal done' : today.n ? (g - today.n) + ' more to your goal' : 'Study ' + g + ' cards today') + '</h3><p>' + (r.n ? plural(r.n, 'day') + ' in a row' : 'Start a streak today') + (today.t >= 30 ? ', ' + fmtMins(today.t) + ' today' : '') + '</p><button class="fc-link" type="button" id="pr-goal">Change the goal</button></div>';
    UI.ring($('#pr-ring'), Math.min(1, today.n / g), 76, 8, today.n >= g ? 'var(--good)' : 'var(--accent)');
    $('#pr-goal').onclick = openGoal;
    $$('#pr-range button').forEach(function (b) { var on = +b.getAttribute('data-v') === PR.days; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.onclick = function () { PR.days = +b.getAttribute('data-v'); renderProgress(); }; });
    var sum = function (from, n) { var o = { n: 0, t: 0, r: 0, w: 0, d: 0 }; for (var i = from; i < from + n; i++) { var v = S.log[ymd(new Date(Date.now() - DAY * i))]; if (v && v.n) { o.n += v.n; o.t += v.t || 0; o.r += v.r || 0; o.w += v.w || 0; o.d++; } } return o; };
    var a = sum(0, PR.days), b = sum(PR.days, PR.days), acc = a.r + a.w ? Math.round(a.r / (a.r + a.w) * 100) : null, per = PR.days === 7 ? 'last week' : 'the month before';
    var chg = function (x, y) { if (!y) return '<em' + (x ? ' class="up">More than ' + per : '>Nothing yet') + '</em>'; var pc = Math.round((x - y) / y * 100); return '<em class="' + (pc > 0 ? 'up' : pc < 0 ? 'down' : '') + '">' + (pc > 0 ? 'Up ' + pc + '% on ' + per : pc < 0 ? 'Down ' + (-pc) + '% on ' + per : 'Same as ' + per) + '</em>'; };
    var fig = function (v, l, e) { return '<div class="fc-fig"><b>' + v + '</b><span>' + l + '</span>' + (e || '') + '</div>'; };
    $('#pr-figs').innerHTML = fig(a.n, 'Cards studied', chg(a.n, b.n)) + fig(fmtMins(a.t), 'Time studying', chg(a.t, b.t)) + fig(a.d + '<small style="font:600 14px/1 var(--ui-font);color:var(--ink3)"> of ' + PR.days + '</small>', 'Days you studied', '') + fig(r.n || r.best, !r.n && r.best ? 'Best run, in days' : r.n === 1 ? 'Day in a row' : 'Days in a row', '');
    var items = [], tItems = [];
    for (var i = PR.days - 1; i >= 0; i--) {
      var d = new Date(Date.now() - DAY * i), v = S.log[ymd(d)] || {}, lab = PR.days === 7 ? (i ? d.toLocaleDateString('en-GB', { weekday: 'short' }) : 'Today') : String(d.getDate());
      items.push({ label: lab, v: v.n || 0, parts: v.n ? [{ v: Math.max(0, v.n - (v.r || 0) - (v.w || 0)), color: 'var(--accent)' }, { v: v.w || 0, color: 'var(--warn)' }, { v: v.r || 0, color: 'var(--good)' }] : null });
      tItems.push({ label: lab, v: Math.round((v.t || 0) / 60) });
    }
    $('#pr-cards').innerHTML = '<p>' + (acc == null ? 'Cards you went through each day.' : 'You got ' + acc + '% right. Green was right, orange was still learning.') + '</p><div id="pr-cards-b"></div>';
    UI.bars($('#pr-cards-b'), { items: items, goal: g, goalLabel: 'Goal ' + g, height: 130 });
    $('#pr-time').innerHTML = '<p>Minutes each day.</p><div id="pr-time-b"></div>';
    UI.bars($('#pr-time-b'), { items: tItems, height: 110, fmt: function (x) { return x + ' min'; } });
    var fsec = $('#pr-forecast-sec'); fsec.hidden = !UI.on('review') || !Object.keys(S.srs).length;
    if (!fsec.hidden) {
      var fc = forecast(S.sets, 14), week = fc.slice(1, 8).reduce(function (x, y) { return x + y; }, 0);
      $('#pr-forecast').innerHTML = '<p>' + (fc[0] ? plural(fc[0], 'card') + ' due today, and ' : '') + plural(week, 'card') + ' in the next 7 days.</p><div id="pr-fc-b"></div>';
      UI.bars($('#pr-fc-b'), { items: fc.map(function (x, k) { return { label: String(new Date(Date.now() + DAY * k).getDate()), v: x }; }), height: 110 });
    }
    var tot = { known: 0, learning: 0, new: 0 }; S.sets.forEach(function (x) { var y = stats(x); tot.known += y.known; tot.learning += y.learning; tot.new += y.new; });
    var all = tot.known + tot.learning + tot.new;
    $('#pr-state').innerHTML = '<div class="fc-statebox">' + donut([{ v: tot.known, c: 'var(--good)' }, { v: tot.learning, c: 'var(--warn)' }, { v: tot.new, c: 'var(--fill2)' }], 96, 12, '<b style="font:800 20px/1 var(--ui-display)">' + (all ? Math.round(tot.known / all * 100) : 0) + '%</b>') + '<ul><li><span class="fc-dot" style="background:var(--good)"></span>Know<b>' + tot.known + '</b></li><li><span class="fc-dot" style="background:var(--warn)"></span>Still learning<b>' + tot.learning + '</b></li><li><span class="fc-dot" style="background:var(--fill2)"></span>Not studied<b>' + tot.new + '</b></li></ul></div>';
    var hard = []; S.sets.forEach(function (x) { x.cards.forEach(function (c) { var m = (S.prog[c.id] || {}).x || 0; if (m) hard.push({ c: c, s: x, m: m }); }); });
    hard.sort(function (p, q) { return q.m - p.m; }); hard = hard.slice(0, 5);
    $('#pr-hard-sec').hidden = !hard.length;
    $('#pr-hard').innerHTML = hard.map(function (h) { return '<button class="fc-hardrow" type="button" data-hset="' + h.s.id + '"><span class="m"><b>' + esc(h.c.t) + '</b><span>' + esc(h.c.d) + '</span></span><span class="x">' + plural(h.m, 'miss', 'misses') + '</span></button>'; }).join('');
    $$('#pr-hard [data-hset]').forEach(function (bt) { bt.onclick = function () { openSet(bt.getAttribute('data-hset')); }; });
    $('#pr-sets-sec').hidden = !S.sets.length;
    $('#pr-sets').innerHTML = S.sets.map(function (x) { var y = stats(x); return '<button class="fc-psetrow" type="button" data-pset="' + x.id + '"><b>' + esc(x.title) + '</b><em>' + (y.total ? Math.round(y.known / y.total * 100) : 0) + '% known</em><span class="bar"><i style="width:' + (y.total ? y.known / y.total * 100 : 0) + '%;background:var(--good)"></i><i style="width:' + (y.total ? y.learning / y.total * 100 : 0) + '%;background:var(--warn)"></i></span></button>'; }).join('');
    $$('#pr-sets [data-pset]').forEach(function (bt) { bt.onclick = function () { openSet(bt.getAttribute('data-pset')); }; });
  }
  function openGoal() { paintGoal(); UI.sheet('goal'); }
  function paintGoal() {
    var opts = [10, 20, 30, 50, 100], own = opts.indexOf(S.opt.goal) < 0;
    $('#gl-n').innerHTML = opts.map(function (n) { var on = S.opt.goal === n; return '<button class="ui-chip' + (on ? ' on' : '') + '" type="button" data-g="' + n + '" aria-pressed="' + on + '">' + n + ' cards</button>'; }).join('') + '<input enterkeyhint="done" class="ui-input" id="gl-own" type="number" min="1" max="1000" inputmode="numeric" placeholder="Or type your own number" value="' + (own ? S.opt.goal : '') + '" style="margin-top:12px">';
    $$('#gl-n [data-g]').forEach(function (b) { b.onclick = function () { S.opt.goal = +b.getAttribute('data-g'); save(); paintGoal(); }; });
    $('#gl-own').oninput = function () { var x = parseInt(this.value, 10); if (x > 0) { S.opt.goal = Math.min(1000, x); save(); $$('#gl-n [data-g]').forEach(function (b) { var on = +b.getAttribute('data-g') === S.opt.goal; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); } };
  }
  $('#gl-done').onclick = function () { UI.close('goal'); renderHome(); if (UI.top() === 'progress') renderProgress(); };

  /* ---------- ready-made sets, checked, to start from ---------- */
  var LIB = [
    { id: 'fr30', g: 'lang', k: 'lang', col: '#3f6f9f', title: 'French basics', sub: 'Everyday words', about: 'Greetings, the home, food and time words.', tl: 'fr-FR', dl: 'en-GB', cards: [['bonjour', 'hello'], ['merci', 'thank you'], ['s’il vous plaît', 'please'], ['oui', 'yes'], ['au revoir', 'goodbye'], ['l’eau', 'water'], ['le pain', 'bread'], ['la maison', 'house'], ['la voiture', 'car'], ['le chien', 'dog'], ['le chat', 'cat'], ['l’école', 'school'], ['le livre', 'book'], ['l’ami', 'friend'], ['la ville', 'town'], ['le jour', 'day'], ['la nuit', 'night'], ['manger', 'to eat'], ['boire', 'to drink'], ['parler', 'to speak'], ['aller', 'to go'], ['aimer', 'to like, to love'], ['grand', 'big, tall'], ['petit', 'small'], ['heureux', 'happy'], ['aujourd’hui', 'today'], ['demain', 'tomorrow'], ['hier', 'yesterday'], ['toujours', 'always'], ['souvent', 'often']] },
    { id: 'es30', g: 'lang', k: 'lang', col: '#e0475b', title: 'Spanish basics', sub: 'Everyday words', about: 'Greetings, the home, food and time words.', tl: 'es-ES', dl: 'en-GB', cards: [['hola', 'hello'], ['gracias', 'thank you'], ['por favor', 'please'], ['sí', 'yes'], ['adiós', 'goodbye'], ['el agua', 'water'], ['el pan', 'bread'], ['la casa', 'house'], ['el coche', 'car'], ['el perro', 'dog'], ['el gato', 'cat'], ['la escuela', 'school'], ['el libro', 'book'], ['el amigo', 'friend'], ['la ciudad', 'city'], ['el día', 'day'], ['la noche', 'night'], ['comer', 'to eat'], ['beber', 'to drink'], ['hablar', 'to speak'], ['ir', 'to go'], ['querer', 'to want, to love'], ['grande', 'big'], ['pequeño', 'small'], ['feliz', 'happy'], ['hoy', 'today'], ['mañana', 'tomorrow'], ['ayer', 'yesterday'], ['siempre', 'always'], ['a menudo', 'often']] },
    { id: 'de30', g: 'lang', k: 'lang', col: '#e0a800', title: 'German basics', sub: 'Everyday words', about: 'Greetings, the home, food and time words.', tl: 'de-DE', dl: 'en-GB', cards: [['hallo', 'hello'], ['danke', 'thank you'], ['bitte', 'please'], ['ja', 'yes'], ['tschüss', 'bye'], ['das Wasser', 'water'], ['das Brot', 'bread'], ['das Haus', 'house'], ['das Auto', 'car'], ['der Hund', 'dog'], ['die Katze', 'cat'], ['die Schule', 'school'], ['das Buch', 'book'], ['der Freund', 'friend'], ['die Stadt', 'town'], ['der Tag', 'day'], ['die Nacht', 'night'], ['essen', 'to eat'], ['trinken', 'to drink'], ['sprechen', 'to speak'], ['gehen', 'to go'], ['mögen', 'to like'], ['groß', 'big, tall'], ['klein', 'small'], ['glücklich', 'happy'], ['heute', 'today'], ['morgen', 'tomorrow'], ['gestern', 'yesterday'], ['immer', 'always'], ['oft', 'often']] },
    { id: 'elem20', g: 'sci', k: 'sci', col: '#18ae79', title: 'The first 20 elements', sub: 'Chemistry', about: 'Each element’s symbol and atomic number.', tl: 'en-GB', dl: 'en-GB', cards: [['Hydrogen', 'H, atomic number 1'], ['Helium', 'He, atomic number 2'], ['Lithium', 'Li, atomic number 3'], ['Beryllium', 'Be, atomic number 4'], ['Boron', 'B, atomic number 5'], ['Carbon', 'C, atomic number 6'], ['Nitrogen', 'N, atomic number 7'], ['Oxygen', 'O, atomic number 8'], ['Fluorine', 'F, atomic number 9'], ['Neon', 'Ne, atomic number 10'], ['Sodium', 'Na, atomic number 11'], ['Magnesium', 'Mg, atomic number 12'], ['Aluminium', 'Al, atomic number 13'], ['Silicon', 'Si, atomic number 14'], ['Phosphorus', 'P, atomic number 15'], ['Sulfur', 'S, atomic number 16'], ['Chlorine', 'Cl, atomic number 17'], ['Argon', 'Ar, atomic number 18'], ['Potassium', 'K, atomic number 19'], ['Calcium', 'Ca, atomic number 20']] },
    { id: 'cells', g: 'sci', k: 'sci', col: '#0fa3b1', title: 'Cells and transport', sub: 'Biology', about: 'The parts of a cell, and how things move in and out.', tl: 'en-GB', dl: 'en-GB', cards: [['Nucleus', 'Holds the genetic material and controls what the cell does'], ['Cytoplasm', 'Jelly-like liquid where most of the cell’s chemical reactions happen'], ['Cell membrane', 'Controls what goes into and out of the cell'], ['Mitochondria', 'Where aerobic respiration releases energy'], ['Ribosomes', 'Where proteins are made'], ['Cell wall', 'Made of cellulose; strengthens and supports plant cells'], ['Chloroplasts', 'Absorb light for photosynthesis'], ['Permanent vacuole', 'Full of cell sap; keeps a plant cell firm'], ['Plasmids', 'Small rings of DNA found in bacteria'], ['Diffusion', 'Particles spreading out from where there are more of them to where there are fewer'], ['Osmosis', 'Water moving across a partially permeable membrane from a dilute solution to a more concentrated one'], ['Active transport', 'Moving substances against a concentration gradient, using energy from respiration']] },
    { id: 'phys17', g: 'sci', k: 'sci', col: '#7c5cff', title: 'Physics equations', sub: 'GCSE physics', about: 'The equations you need to know, in words.', tl: 'en-GB', dl: 'en-GB', cards: [['Speed', 'distance ÷ time'], ['Acceleration', 'change in velocity ÷ time taken'], ['Resultant force', 'mass × acceleration'], ['Weight', 'mass × gravitational field strength'], ['Momentum', 'mass × velocity'], ['Work done', 'force × distance moved along the line of the force'], ['Kinetic energy', '½ × mass × speed²'], ['Gravitational potential energy', 'mass × gravitational field strength × height'], ['Power', 'energy transferred ÷ time'], ['Efficiency', 'useful output energy ÷ total input energy'], ['Density', 'mass ÷ volume'], ['Charge flow', 'current × time'], ['Potential difference', 'current × resistance'], ['Electrical power', 'potential difference × current'], ['Energy transferred by electricity', 'power × time'], ['Pressure', 'force ÷ area'], ['Wave speed', 'frequency × wavelength']] },
    { id: 'times', g: 'maths', k: 'maths', col: '#f2732b', title: 'Tricky times tables', sub: 'Maths', about: 'The twenty facts people mix up most.', tl: 'en-GB', dl: 'en-GB', cards: [['6 × 6', '36'], ['6 × 7', '42'], ['6 × 8', '48'], ['6 × 9', '54'], ['6 × 12', '72'], ['7 × 7', '49'], ['7 × 8', '56'], ['7 × 9', '63'], ['7 × 11', '77'], ['7 × 12', '84'], ['8 × 8', '64'], ['8 × 9', '72'], ['8 × 11', '88'], ['8 × 12', '96'], ['9 × 9', '81'], ['9 × 11', '99'], ['9 × 12', '108'], ['11 × 11', '121'], ['11 × 12', '132'], ['12 × 12', '144']] },
    { id: 'roman', g: 'maths', k: 'maths', col: '#586380', title: 'Roman numerals', sub: 'Maths', about: 'The letters, and how they combine.', tl: 'en-GB', dl: 'en-GB', cards: [['I', '1'], ['V', '5'], ['X', '10'], ['L', '50'], ['C', '100'], ['D', '500'], ['M', '1000'], ['IV', '4'], ['IX', '9'], ['XL', '40'], ['XC', '90'], ['CD', '400'], ['CM', '900'], ['MMXXVI', '2026']] },
    { id: 'devices', g: 'hum', k: 'book', col: '#e0475b', title: 'Literary devices', sub: 'English', about: 'The techniques to spot and name in a text.', tl: 'en-GB', dl: 'en-GB', cards: [['Metaphor', 'Saying one thing is another: “the classroom was a zoo”'], ['Simile', 'A comparison using like or as'], ['Personification', 'Giving human qualities to something that is not human'], ['Alliteration', 'Words close together that start with the same sound'], ['Onomatopoeia', 'A word that sounds like what it describes, like buzz or crash'], ['Hyperbole', 'Deliberate exaggeration for effect'], ['Oxymoron', 'Two opposite ideas side by side, like “deafening silence”'], ['Juxtaposition', 'Two contrasting things placed close together'], ['Pathetic fallacy', 'Weather or surroundings that reflect a mood'], ['Sibilance', 'Repeated s sounds'], ['Rhetorical question', 'A question asked for effect, not for an answer'], ['Imagery', 'Language that appeals to the senses']] },
    { id: 'tudors', g: 'hum', k: 'hist', col: '#e0a800', title: 'The Tudors', sub: 'History', about: 'The monarchs, their reigns, and Henry VIII’s six wives.', tl: 'en-GB', dl: 'en-GB', cards: [['Henry VII', 'Reigned 1485 to 1509; the first Tudor king, after winning the Battle of Bosworth'], ['Henry VIII', 'Reigned 1509 to 1547; broke with the Church in Rome and married six times'], ['Edward VI', 'Reigned 1547 to 1553; Henry VIII’s son, king at nine'], ['Lady Jane Grey', 'Queen for nine days in July 1553'], ['Mary I', 'Reigned 1553 to 1558; brought back the Catholic Church'], ['Elizabeth I', 'Reigned 1558 to 1603; the last Tudor monarch'], ['Catherine of Aragon', 'Henry VIII’s first wife: divorced'], ['Anne Boleyn', 'Second wife: beheaded'], ['Jane Seymour', 'Third wife: died soon after giving birth to Edward'], ['Anne of Cleves', 'Fourth wife: divorced'], ['Catherine Howard', 'Fifth wife: beheaded'], ['Catherine Parr', 'Sixth wife: outlived him']] },
    { id: 'capitals', g: 'geo', k: 'geo', col: '#0fa3b1', title: 'Capitals of Europe', sub: 'Geography', about: 'Thirty countries and their capital cities.', tl: 'en-GB', dl: 'en-GB', cards: [['France', 'Paris'], ['Germany', 'Berlin'], ['Spain', 'Madrid'], ['Italy', 'Rome'], ['Portugal', 'Lisbon'], ['Netherlands', 'Amsterdam'], ['Belgium', 'Brussels'], ['Switzerland', 'Bern'], ['Austria', 'Vienna'], ['Ireland', 'Dublin'], ['Denmark', 'Copenhagen'], ['Norway', 'Oslo'], ['Sweden', 'Stockholm'], ['Finland', 'Helsinki'], ['Iceland', 'Reykjavík'], ['Poland', 'Warsaw'], ['Czechia', 'Prague'], ['Hungary', 'Budapest'], ['Greece', 'Athens'], ['Croatia', 'Zagreb'], ['Romania', 'Bucharest'], ['Bulgaria', 'Sofia'], ['Ukraine', 'Kyiv'], ['Estonia', 'Tallinn'], ['Latvia', 'Riga'], ['Lithuania', 'Vilnius'], ['Slovakia', 'Bratislava'], ['Slovenia', 'Ljubljana'], ['Serbia', 'Belgrade'], ['Luxembourg', 'Luxembourg']] }
  ];
  var LIB_GROUPS = [['lang', 'Languages'], ['sci', 'Science'], ['maths', 'Maths'], ['hum', 'English and history'], ['geo', 'Geography']];
  var libAdded = function (l) { return S.sets.find(function (x) { return x.lib === l.id; }); };
  function openLibrary() { renderLibrary(); UI.push('library'); }
  function renderLibrary() {
    $('#lib-list').innerHTML = LIB_GROUPS.map(function (g) {
      return '<div class="fc-sec"><div class="fc-sechead"><h2>' + g[1] + '</h2></div><div class="fc-sets">' + LIB.filter(function (l) { return l.g === g[0]; }).map(function (l) {
        var a = libAdded(l);
        return '<div class="fc-libcard"><button class="fc-libmain" type="button" data-lib="' + l.id + '"><span class="fc-cover" style="background:' + l.col + '1f">' + ART.lib(l.k, l.col) + '</span><span style="min-width:0"><span class="t">' + esc(l.title) + '</span><span class="m">' + esc(l.sub + ', ' + plural(l.cards.length, 'card')) + '</span></span></button><button class="fc-libadd' + (a ? ' done' : '') + '" type="button" data-libadd="' + l.id + '" aria-label="' + (a ? 'Open ' : 'Add ') + esc(l.title) + '">' + (a ? icon('check', 'sm') + 'Open' : icon('add', 'sm') + 'Add') + '</button></div>';
      }).join('') + '</div></div>';
    }).join('');
    $$('#lib-list [data-lib]').forEach(function (b) { b.onclick = function () { openLibSet(b.getAttribute('data-lib')); }; });
    $$('#lib-list [data-libadd]').forEach(function (b) { b.onclick = function () { addLib(b.getAttribute('data-libadd')); }; });
  }
  function addLib(id) {
    var l = LIB.find(function (x) { return x.id === id; }), had = libAdded(l);
    if (had) { openSet(had.id); return; }
    var set = { id: uid(), lib: l.id, title: l.title, tl: l.tl, dl: l.dl, made: Date.now(), cards: l.cards.map(function (pr) { return { id: uid(), t: pr[0], d: pr[1], star: false }; }) };
    S.sets.push(set); S.last = set.id; save(); renderLibrary(); renderHome();
    UI.toast('Added ' + l.title, { undo: function () { var i = S.sets.indexOf(set); if (i >= 0) S.sets.splice(i, 1); if (S.last === set.id) S.last = ''; save(); renderLibrary(); renderHome(); } });
  }
  var LS = null;
  function openLibSet(id) { LS = LIB.find(function (x) { return x.id === id; }); paintLibSet(); UI.sheet('libset'); }
  function paintLibSet() {
    var a = libAdded(LS);
    $('#ls-title').textContent = LS.title; $('#ls-sub').textContent = plural(LS.cards.length, 'card') + '. ' + LS.about;
    $('#ls-cards').innerHTML = LS.cards.slice(0, 8).map(function (pr) { return '<div><b>' + esc(pr[0]) + '</b>' + esc(pr[1]) + '</div>'; }).join('') + (LS.cards.length > 8 ? '<div style="text-align:center">And ' + (LS.cards.length - 8) + ' more</div>' : '');
    $('#ls-add').textContent = a ? 'Open the set' : 'Add to my sets';
  }
  $('#ls-add').onclick = function () { var a = libAdded(LS); UI.close('libset'); if (a) { setTimeout(function () { openSet(a.id); }, 260); return; } addLib(LS.id); };
  $('#ls-done').onclick = function () { UI.close('libset'); };

  renderHome(); UI.show('home');
})();
<\/script>
<!--IDEAS: Make a test from my starred cards | Swap the term and definition on every card | Show a card's history when I tap it-->
</body>
</html>
`;export{e as default};