var e=`<!doctype html>
<!-- NAME: Flashcards
IDEA: Your sets, each with Flashcards, Learn, Test and Match.
SHORT: Flip, learn, test and match
PALETTE: #f6f7fb, #4255ff, #ffffff, #282e3e, #ffcd1f
MODEL: Quizlet, Brainscape, Anki -->
<html lang="en" data-seed="#4255ff" data-mood="light" data-corners="round" data-density="regular" data-setlook="cards" data-kit="1"
  data-pin="bg:#f6f7fb;surface:#ffffff;surface2:#ffffff;ink:#282e3e;ink2:#586380;ink3:#939bb4;line:#e3e6ef;fill:#edeff5;fill2:#dfe3ee;accent:#4255ff;accent-soft:#e8ebff;good:#18ae79;good-soft:#e1f6ee;warn:#f2732b;warn-soft:#fff0e6;bad:#e0475b;bad-soft:#fde8eb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#4255ff">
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
"id": "star",
"label": "Stars",
"say": "Star the hard cards and study only those",
"icon": "star",
"hide": "#fl-star, [data-star], [data-sort=star], .ui-row:has(#op-starred)"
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
:root { --yellow: #ffcd1f; --on-yellow: #282e3e; --sky: color-mix(in srgb, var(--accent) 26%, var(--surface)); --tint: color-mix(in srgb, var(--accent) 78%, #ffffff); --wash: color-mix(in srgb, var(--accent) 9%, #ffffff); --on-band: var(--accent-ink); --r-card: 18px; --lift: 0 10px 30px rgba(40, 46, 62, .10); }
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
.fc-ybtn { height: 46px; padding: 0 22px; border-radius: 23px; background: var(--yellow); color: var(--on-yellow); font: 700 16px/1 var(--ui-font); display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 6px 16px color-mix(in srgb, var(--accent) 30%, rgba(0, 0, 0, .25)); transition: transform var(--t-tick) var(--ease); }
.fc-ybtn:active { transform: scale(.96); transition-duration: 60ms; }
.fc-wbtn { height: 46px; padding: 0 20px; border-radius: 23px; background: color-mix(in srgb, var(--on-band) 17%, transparent); color: var(--on-band); font: 700 16px/1 var(--ui-font); display: inline-flex; align-items: center; transition: transform var(--t-tick) var(--ease); }
.fc-wbtn:active { transform: scale(.96); transition-duration: 60ms; }
.fc-art { position: absolute; right: -30px; top: -2px; width: 214px; height: 188px; pointer-events: none; }
.fc-search { position: relative; z-index: 2; display: flex; align-items: center; gap: 10px; height: 52px; margin: -27px var(--side) 0; padding: 0 16px; border-radius: 16px; background: var(--surface); box-shadow: 0 8px 24px rgba(40, 46, 62, .10); color: var(--ink3); }
@media (min-width: 760px) { .fc-search { max-width: 680px; margin-left: auto; margin-right: auto; } }
.fc-search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; font: 400 16px/20px var(--ui-font); color: var(--ink); }
.fc-search input::placeholder { color: var(--ink3); }
.fc-search input::-webkit-search-cancel-button, .fc-search input::-webkit-search-decoration { -webkit-appearance: none; appearance: none; display: none; }
.fc-search .clr { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.fc-stats { display: grid; grid-template-columns: repeat(3, 1fr); margin: 16px var(--side) 0; padding: 14px 4px; background: var(--surface); border-radius: var(--r-card); box-shadow: var(--shadow); }
.fc-stat { text-align: center; } .fc-stat + .fc-stat { border-left: 1px solid var(--line); }
.fc-stat b { display: flex; align-items: center; justify-content: center; gap: 4px; font: 800 22px/26px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.fc-stat span { font: 500 12px/16px var(--ui-font); color: var(--ink2); }
.fc-stat.streak { cursor: pointer; } .fc-stat.streak b { color: var(--warn); } .fc-stat.streak svg.ui-i { width: 20px; height: 20px; }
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
.fc-badges { display: flex; gap: 12px; overflow-x: auto; padding: 0 var(--side) 8px; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding: 0 var(--side); }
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
.fc-carousel { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 0 var(--side); padding: 10px var(--side) 6px; scrollbar-width: none; }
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
.fc-intro { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 var(--side) calc(40px + var(--safe-bottom)); }
.fc-intro svg { width: 150px; height: 150px; }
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
.fc-fab { position: absolute; right: calc(var(--side) + 2px); bottom: calc(22px + var(--safe-bottom)); width: 58px; height: 58px; border-radius: 50%; background: var(--accent); color: var(--accent-ink); display: grid; place-items: center; box-shadow: 0 10px 24px color-mix(in srgb, var(--accent) 35%, transparent); z-index: 4; transition: transform var(--t-tick) var(--ease); }
.fc-fab:active { transform: scale(.9); transition-duration: 60ms; }
.fc-fab svg.ui-i { width: 26px; height: 26px; }
.fc-shimmer { height: 54px; border-radius: 14px; background: linear-gradient(90deg, var(--fill) 25%, var(--fill2) 50%, var(--fill) 75%); background-size: 200% 100%; animation: fc-sh 1.2s linear infinite; }
@keyframes fc-sh { to { background-position: -200% 0; } }
@media (prefers-reduced-motion: reduce) { .fc-shimmer { animation: none; } }
.fc-streakhead { text-align: center; padding: 4px var(--side) 18px; }
.fc-streakhead .flame { width: 76px; height: 76px; border-radius: 50%; margin: 0 auto; display: grid; place-items: center; background: var(--warn-soft); color: var(--warn); }
.fc-streakhead .flame svg.ui-i { width: 40px; height: 40px; }
.fc-streakhead b { display: block; font: 800 28px/34px var(--ui-display); margin-top: 10px; letter-spacing: -0.02em; }
.fc-streakhead p { font: 400 15px/21px var(--ui-font); color: var(--ink2); margin: 4px 0 0; }
.fc-nudge { animation: ui-shake 360ms var(--ease); }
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
      <label class="fc-search" id="search-wrap"><span id="search-ic"></span><input id="search" type="search" placeholder="Search your sets and cards" autocomplete="off"><button class="clr" type="button" id="search-clr" hidden aria-label="Clear"></button></label>
      <div class="fc-in" id="home-main">
        <div class="fc-stats" id="stats"></div>
        <div class="fc-sec" id="sets-sec">
          <div class="fc-sechead"><h2>Your sets</h2><button class="fc-link" type="button" id="home-import">Import</button></div>
          <div class="fc-sets" id="sets"></div>
          <div class="fc-empty" id="home-empty" hidden></div>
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
        <div class="fc-carousel" id="peek"></div>
        <div class="fc-dots" id="dots"></div>
        <div class="fc-sethead"><h1 class="fc-settitle ui-largetitle" id="set-title"></h1><div class="fc-setmeta" id="set-meta"></div></div>
        <div class="fc-modes" id="modes"></div>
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
        <div class="ui-face-wrap fc-cardwrap" id="fl-wrap">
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
          <div class="fc-field big"><input id="ed-name" type="text" maxlength="80" autocomplete="off" placeholder="Subject, chapter, unit"><label for="ed-name">Title</label></div>
          <div class="fc-field"><input id="ed-desc" type="text" maxlength="160" autocomplete="off" placeholder="Add a description"><label for="ed-desc">Description</label></div>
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
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Shuffle</span></span><button class="ui-switch" type="button" role="switch" id="op-shuffle" aria-label="Shuffle"></button></div>
      <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Starred cards only</span><span class="ui-row-sub" id="op-starred-sub"></span></span><button class="ui-switch" type="button" role="switch" id="op-starred" aria-label="Starred cards only"></button></div>
      <div class="ui-row" id="op-say-row"><span class="ui-row-main"><span class="ui-row-title">Read cards aloud</span></span><button class="ui-switch" type="button" role="switch" id="op-say" aria-label="Read cards aloud"></button></div>
    </div></div>
    <div class="ui-section" style="margin-top:22px" id="op-learn">
      <div class="ui-section-head"><h3 class="ui-headline">Question types</h3></div>
      <div class="ui-list">
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Pick the answer</span></span><button class="ui-switch" type="button" role="switch" id="op-mc" aria-label="Pick the answer"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Type the answer</span></span><button class="ui-switch" type="button" role="switch" id="op-written" aria-label="Type the answer"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Count small typos as right</span></span><button class="ui-switch" type="button" role="switch" id="op-smart" aria-label="Count small typos as right"></button></div>
        <div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Cards in a round</span></span><div class="ui-stepper"><button type="button" id="op-round-dn" aria-label="Fewer"></button><span id="op-round">7</span><button type="button" id="op-round-up" aria-label="More"></button></div></div>
      </div>
    </div>
    <div class="ui-section" style="margin-top:22px"><div class="ui-list"><button class="ui-row center" type="button" id="op-reset"><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Start this set again from scratch</span></span></button></div></div>
  </div>
</div>

<!-- Bring cards in -->
<div class="ui-sheet full" id="import" hidden role="dialog" aria-label="Import">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="im-cancel">Cancel</button><h2>Import</h2><button class="ui-navbtn strong" type="button" id="im-add" disabled>Add</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-subhead" style="margin:4px 0 14px">In Quizlet, open a set, tap the three dots, then Export, and copy. Paste it here: one card a line, with a tab between the term and its definition.</p>
    <input class="ui-input" id="im-title" type="text" placeholder="Title, like Spanish verbs" autocomplete="off" maxlength="80" style="margin-bottom:10px">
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
    <p class="ui-subhead" style="margin:4px 0 12px">One card a line, with a tab between the sides. Quizlet, Anki and most flashcard apps can import it.</p>
    <textarea class="ui-input" id="cp-text" rows="8" readonly></textarea>
    <button class="ui-btn block" type="button" id="cp-go" style="margin-top:14px">Copy</button>
  </div></div>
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
  var LANGS = [['', 'Not set'], ['en-GB', 'English'], ['es-ES', 'Spanish'], ['fr-FR', 'French'], ['de-DE', 'German'], ['it-IT', 'Italian'], ['pt-PT', 'Portuguese'], ['nl-NL', 'Dutch'], ['zh-CN', 'Chinese'], ['ja-JP', 'Japanese'], ['ko-KR', 'Korean'], ['ar-SA', 'Arabic'], ['ru-RU', 'Russian'], ['hi-IN', 'Hindi'], ['la', 'Latin']];
  var COVERS = ['#4255ff', '#f2732b', '#18ae79', '#7c5cff', '#e0a800', '#0fa3b1'];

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
    cover: function (c) { return '<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="7" y="5" width="18" height="22" rx="4" fill="' + c + '" opacity=".45" transform="rotate(12 16 16)"/><rect x="5" y="4" width="18" height="22" rx="4" fill="' + c + '"/><rect x="9" y="12" width="10" height="2.6" rx="1.3" fill="#fff"/><rect x="9" y="17" width="6" height="2.6" rx="1.3" fill="#fff" opacity=".75"/></svg>'; },
    mode: {
      flash: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="11" y="7" width="20" height="24" rx="5" style="fill:var(--sky)" transform="rotate(12 21 19)"/><rect x="6" y="6" width="20" height="25" rx="5" style="fill:var(--accent)"/><rect x="10" y="15" width="12" height="3" rx="1.5" fill="#fff"/><rect x="10" y="21" width="8" height="3" rx="1.5" fill="#fff" opacity=".7"/></svg>',
      learn: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><path d="M30 18a12 12 0 1 1-4.2-9.1" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round"/><path d="M27.5 3.5l-1.2 6.6-6.6-1" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="18" r="5" style="fill:var(--yellow)"/></svg>',
      test: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="7" y="4" width="22" height="28" rx="5" style="fill:var(--sky)"/><rect x="12" y="11" width="12" height="3.2" rx="1.6" style="fill:var(--accent)"/><rect x="12" y="17.5" width="12" height="3.2" rx="1.6" style="fill:var(--accent)"/><rect x="12" y="24" width="7" height="3.2" rx="1.6" style="fill:var(--accent)"/><circle cx="28" cy="27" r="6.5" fill="#18ae79"/><path d="M25.2 27.2l2 2 3.8-4" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      match: '<svg class="duo" viewBox="0 0 36 36" aria-hidden="true"><rect x="4" y="7" width="14" height="19" rx="4" style="fill:var(--accent)"/><rect x="18" y="11" width="14" height="19" rx="4" style="fill:var(--yellow)"/><path d="M14 17h8" stroke="#282e3e" stroke-width="3" stroke-linecap="round"/></svg>'
    },
    badge: {
      first: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 3l25 14.5v29L32 61 7 46.5v-29z" fill="#4255ff"/><path d="M32 9l20 11.6v22.8L32 55 12 43.4V20.6z" fill="#5868ff"/><rect x="23" y="20" width="18" height="23" rx="4" fill="#c9d2ff" transform="rotate(10 32 31)"/><rect x="21" y="19" width="18" height="23" rx="4" fill="#fff"/><rect x="25" y="27" width="10" height="3" rx="1.5" fill="#4255ff"/><rect x="25" y="33" width="7" height="3" rx="1.5" fill="#ffcd1f"/></svg>',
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
    ['learned', 'Learned a set', 'Get every card in a set right in Learn.'],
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
  }

  /* ---------- the sums ---------- */
  var setById = function (id) { return S.sets.find(function (s) { return s.id === id; }); };
  var prog = function (c) { return S.prog[c.id] || (S.prog[c.id] = {}); };
  var stateOf = function (c) { var p = S.prog[c.id] || {}; return p.m === 2 || (p.k === 1 && p.m !== 1) ? 'known' : (p.k === 0 || p.m === 1) ? 'learning' : 'new'; };
  var stats = function (set) { var o = { known: 0, learning: 0, new: 0, total: set.cards.length }; set.cards.forEach(function (c) { o[stateOf(c)]++; }); return o; };
  var studied = function () { S.days[ymd()] = 1; };
  var streakNow = function () { var n = 0, d = new Date(); if (!S.days[ymd(d)]) d = new Date(Date.now() - DAY); while (S.days[ymd(d)]) { n++; d = new Date(d.getTime() - DAY); } return n; };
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
    var known = S.sets.reduce(function (n, s) { return n + stats(s).known; }, 0), now = Date.now(), got1 = [];
    var got = { first: S.sets.length > 0, streak3: streakNow() >= 3, streak7: streakNow() >= 7, perfect: S.sets.some(function (s) { return s.test === 100; }), speedy: S.sets.some(function (s) { return s.best && s.best < 30000; }), learned: S.sets.some(function (s) { return s.cards.length && s.cards.every(function (c) { return (S.prog[c.id] || {}).m === 2; }); }), hundred: known >= 100 };
    AWARDS.forEach(function (a) { if (got[a[0]] && !S.ach[a[0]]) { S.ach[a[0]] = now; got1.push(a[1]); } });
    if (got1.length) { save(); UI.toast('New achievement: ' + got1[0]); }
  }

  $$('[data-appname]').forEach(function (e) { e.textContent = document.title || e.textContent; });

  /* ---------- icons into place ---------- */
  $$('[data-add]').forEach(function (b) { b.innerHTML = icon('add'); b.onclick = function () { openEdit(null); }; });
  $('#search-ic').innerHTML = icon('search', 'sm'); $('#search-clr').innerHTML = icon('close', 'sm');
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back')); b.onclick = function () { UI.pop(); renderHome(); }; });
  $$('[data-close]').forEach(function (b) { b.innerHTML = icon('close'); b.onclick = function () { stopPlay(); stopMatch(); UI.pop(); renderSet(); }; });
  $$('[data-opts]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { openOpts(b.getAttribute('data-opts')); }; });
  $('#set-share').innerHTML = icon('share'); $('#set-more').innerHTML = icon('more');
  $('#fl-undo').innerHTML = icon('undo'); $('#fl-say').innerHTML = icon('speaker'); $('#fl-play-btn').innerHTML = icon('play');
  $('#ts-again').innerHTML = icon('undo'); $('#ed-add').innerHTML = icon('add');
  $('#op-round-dn').innerHTML = '<svg class="ui-i sm" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>'; $('#op-round-up').innerHTML = icon('add', 'sm');
  if (!UI.canSay()) { $('#fl-say').hidden = true; $('#op-say-row').hidden = true; }

  /* ---------- home ---------- */
  function renderHome() {
    awards();
    var has = S.sets.length > 0, st = streakNow();
    var last = setById(S.last) || S.sets.slice().sort(function (a, b) { return (b.studied || b.made || 0) - (a.studied || a.made || 0); })[0];
    var hero = $('#hero');
    if (has && last) {
      var s = stats(last), pct = s.total ? Math.round(s.known / s.total * 100) : 0;
      var lm = last.lastMode && UI.on(last.lastMode) ? last.lastMode : UI.on('learn') ? 'learn' : 'flash';
      var mode = !last.studied ? (lm === 'flash' ? 'Start studying' : 'Start learning') : { flash: 'Keep studying', learn: 'Keep learning', test: 'Take a test', match: 'Play Match' }[lm] || 'Keep studying';
      hero.innerHTML = ART.hero() + '<div class="fc-hero-txt"><p class="fc-kicker">' + (last.studied ? 'Jump back in' : 'Ready when you are') + '</p><h2 class="fc-herotitle">' + esc(last.title) + '</h2><p class="fc-herometa">' + s.known + ' of ' + plural(s.total, 'card') + ' known</p><div class="fc-herobar"><i style="width:0"></i></div></div><div class="fc-herobtns"><button class="fc-ybtn" type="button" id="hero-go">' + mode + '</button></div>';
      requestAnimationFrame(function () { requestAnimationFrame(function () { var b = $('#hero .fc-herobar i'); if (b) b.style.width = pct + '%'; }); });
      $('#hero-go').onclick = function () { cur = last; startMode(lm); };
    } else {
      hero.innerHTML = ART.hero() + '<div class="fc-hero-txt"><h2 class="fc-herotitle">Make your first set</h2><p class="fc-herometa">Bring your sets over from Quizlet, or start a new one.</p></div><div class="fc-herobtns"><button class="fc-ybtn" type="button" id="hero-new">Create a set</button><button class="fc-wbtn" type="button" id="hero-imp">Import</button></div>';
      $('#hero-new').onclick = function () { openEdit(null); };
      $('#hero-imp').onclick = function () { importInto(null); };
    }
    var cards = S.sets.reduce(function (n, x) { return n + x.cards.length; }, 0);
    $('#stats').innerHTML = '<div class="fc-stat"><b>' + S.sets.length + '</b><span>' + (S.sets.length === 1 ? 'Set' : 'Sets') + '</span></div><div class="fc-stat"><b>' + cards + '</b><span>Cards</span></div><div class="fc-stat streak" id="stat-streak" role="button" tabindex="0"><b>' + icon('flame') + st + '</b><span>Day streak</span></div>';
    $('#stat-streak').onclick = openStreak;
    $('#sets').hidden = !has; $('#home-empty').hidden = has;
    if (!has) {
      $('#home-empty').innerHTML = ART.empty() + '<h3>No sets yet</h3><p>Create one, or bring your sets in from Quizlet in one go.</p>' + (host && host.ai ? '<p style="margin-top:14px"><button class="ui-btn tinted md" type="button" id="empty-notes">' + icon('pen', 'sm') + 'Make cards from my notes</button></p>' : '');
      var en = $('#empty-notes'); if (en) en.onclick = function () { openNotes(null); };
    }
    $('#sets').innerHTML = S.sets.slice().sort(function (a, b) { return (b.studied || b.made || 0) - (a.studied || a.made || 0); }).map(function (set) {
      var t = stats(set), col = COVERS[S.sets.indexOf(set) % COVERS.length];
      return '<button class="fc-setcard" type="button" data-set="' + set.id + '"><span class="fc-cover" style="background:' + col + '1f">' + ART.cover(col) + '</span><span style="flex:1;min-width:0"><span class="t">' + esc(set.title) + '</span><span class="m">' + esc(plural(t.total, 'card') + (t.known ? ', ' + t.known + ' known' : '')) + '</span></span><span class="ui-ring" data-ring="' + (t.total ? t.known / t.total : 0) + '"><div><b style="font:800 ' + (t.total && t.known === t.total ? 10 : 11) + 'px/1 var(--ui-font)">' + (t.total ? Math.round(t.known / t.total * 100) : 0) + '%</b></div></span></button>';
    }).join('');
    $$('#sets [data-ring]').forEach(function (r) { UI.ring(r, +r.getAttribute('data-ring'), 42, 4.5, 'var(--good)'); });
    $$('#sets [data-set]').forEach(function (b) { b.onclick = function () { openSet(b.getAttribute('data-set')); }; });
    $('#badges').innerHTML = AWARDS.map(function (a) { var on = S.ach[a[0]]; return '<div class="fc-badge' + (on ? '' : ' locked') + '">' + ART.badge[a[0]] + '<b>' + a[1] + '</b><span>' + (on ? 'Earned ' + nice(on) : 'Locked') + '</span></div>'; }).join('');
  }
  $('#home-import').onclick = function () { importInto(null); };
  $('#badges-all').onclick = function () { renderAwards(); UI.push('awards'); };
  function renderAwards() {
    var n = AWARDS.filter(function (a) { return S.ach[a[0]]; }).length;
    $('#aw-sub').textContent = n + ' of ' + AWARDS.length + ' earned';
    $('#aw-grid').innerHTML = AWARDS.map(function (a) { var on = S.ach[a[0]]; return '<div class="fc-badge' + (on ? '' : ' locked') + '">' + ART.badge[a[0]] + '<b>' + a[1] + '</b><p>' + a[2] + '</p><span>' + (on ? 'Earned ' + nice(on) : 'Not yet') + '</span></div>'; }).join('');
  }
  function openStreak() {
    var st = streakNow();
    $('#sk-head').innerHTML = '<div class="flame">' + icon('flame') + '</div><b>' + plural(st, 'day') + ' in a row</b><p>' + (S.days[ymd()] ? 'You have studied today. Come back tomorrow to keep it going.' : 'Study any set today to keep your streak going.') + '</p>';
    UI.calendar($('#sk-cal'), { month: new Date(), mark: function (k) { return S.days[k] ? 'on' : ''; } });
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
    $('#set-meta').innerHTML = '<span class="fc-avatar">Y</span><span>Made by you</span><span>' + plural(s.total, 'term') + '</span>';
    $('#peek').innerHTML = cur.cards.slice(0, 40).map(function (c) {
      var im = c.img ? '<img class="fc-img" src="' + esc(c.img) + '" alt="">' : '';
      return '<button class="fc-pk" type="button" aria-label="Flip"><div class="ui-face-card"><div class="ui-face front"><span class="side">Term</span>' + im + '<div class="say ' + sizeOf(c.t) + '">' + esc(c.t) + '</div></div><div class="ui-face back"><span class="side">Definition</span><div class="say ' + sizeOf(c.d) + '">' + esc(c.d) + '</div></div></div></button>';
    }).join('');
    var nDots = Math.min(cur.cards.length, 5);
    $('#dots').innerHTML = cur.cards.length > 1 ? Array.apply(null, Array(nDots)).map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') : '';
    $$('#peek .fc-pk').forEach(function (b) { b.onclick = function () { b.firstChild.classList.toggle('is-flipped'); }; });
    var pk = $('#peek'); pk.scrollLeft = 0;
    pk.onscroll = function () { var w = pk.firstChild ? pk.firstChild.offsetWidth + 12 : 1, i = Math.round(pk.scrollLeft / w), n = Math.min(cur.cards.length, 40), dot = n <= 5 ? i : Math.min(4, Math.round(i / Math.max(1, n - 1) * 4)); $$('#dots i').forEach(function (d, k) { d.classList.toggle('on', k === dot); }); };
    var testCap = cur.test != null ? 'Last score ' + cur.test + '%' : 'Take a practice test';
    $('#modes').innerHTML = [['flash', 'Flashcards', 'Review terms and definitions'], ['learn', 'Learn', 'Short rounds until you know them'], ['test', 'Test', testCap], ['match', 'Match', cur.best ? 'Your best time is ' + fmtTime(cur.best) : 'Match terms against the clock']].map(function (m) {
      return '<button class="fc-mode" type="button" data-mode="' + m[0] + '">' + ART.mode[m[0]] + '<span style="min-width:0"><b>' + m[1] + '</b><span>' + esc(m[2]) + '</span></span>' + icon('forward', 'ui-chev') + '</button>';
    }).join('');
    $$('#modes [data-mode]').forEach(function (b) { b.onclick = function () { startMode(b.getAttribute('data-mode')); }; });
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
    var rows = [['edit', 'edit', 'Edit set', ''], ['copy', 'copy', 'Copy as text', ''], ['notes', 'pen', 'Add cards from my notes', ''], ['reset', 'undo', 'Clear my progress', ''], ['del', 'delete', 'Delete set', 'var(--bad)']].filter(function (r) { return r[0] !== 'notes' || (host && host.ai); });
    $('#mo-list').innerHTML = rows.map(function (r) { return '<button class="ui-row" type="button" data-mo="' + r[0] + '"><span class="ui-row-icon" style="color:' + (r[3] || 'var(--accent)') + '">' + icon(r[1]) + '</span><span class="ui-row-main"><span class="ui-row-title"' + (r[3] ? ' style="color:' + r[3] + '"' : '') + '>' + r[2] + '</span></span></button>'; }).join('');
    $$('#mo-list [data-mo]').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-mo'); UI.close('more'); setTimeout(function () {
      if (k === 'edit') openEdit(cur); if (k === 'copy') openCopy(cur); if (k === 'notes') openNotes(cur);
      if (k === 'reset') { var before = cur.cards.map(function (c) { return [c.id, S.prog[c.id]]; }); cur.cards.forEach(function (c) { delete S.prog[c.id]; }); save(); renderSet(); UI.toast('Progress cleared', { undo: function () { before.forEach(function (p) { if (p[1]) S.prog[p[0]] = p[1]; }); save(); renderSet(); } }); }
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
    if (m === 'flash') startFlash(); else if (m === 'learn') startLearn(); else if (m === 'test') openTestSetup(); else openMatch();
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
    if (dir !== 'skip') { prog(c).k = dir === 'know' ? 1 : 0; F[dir]++; bump(dir); }
    F.i++; studied(); cur.studied = Date.now(); save(); showFlash();
  }
  function bump(dir) { var el = $(dir === 'know' ? '#fl-know' : '#fl-learn'); el.classList.add('bump'); setTimeout(function () { el.classList.remove('bump'); }, 260); }
  function startFlash(ids) {
    var cards = pool(); if (ids) cards = cards.filter(function (c) { return ids.indexOf(c.id) >= 0; });
    F = { cards: cards, i: 0, know: 0, learn: 0, hist: [] };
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
    L = { all: all, round: 0, tok: 0 };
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
      $('#ln-body').innerHTML = top + '<div class="fc-ans ui-rise"><p class="fc-anslabel" id="ln-label">Type the answer</p><input class="ui-input" id="ln-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" lang="' + esc(backLang() || 'en') + '"><p class="fc-hintline" id="ln-hint" hidden></p><div class="fc-wrrow" id="ln-row"><button class="ui-btn gray md" type="button" id="ln-hintbtn" style="flex:1">Hint</button><button class="ui-btn md" type="button" id="ln-check" style="flex:1">Answer</button></div><button class="fc-dk" type="button" id="ln-dk">Don’t know?</button></div>';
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
        : '<input class="ui-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" data-in>';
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
    $('#mt-intro').innerHTML = ART.clock() + '<h2>Ready to play?</h2><p>Match all the terms with their definitions as fast as you can. A wrong pair adds a second.</p>' + (cur.best ? '<p style="margin-top:12px"><span class="ui-tag">Your best: ' + fmtTime(cur.best) + '</span></p>' : '') + '<div style="margin-top:24px"><button class="fc-ybtn" type="button" id="mt-start">Start game</button></div>';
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
    else { a.classList.remove('on'); [a, b].forEach(function (x) { x.classList.remove('miss'); void x.offsetWidth; x.classList.add('miss'); setTimeout(function () { x.classList.remove('miss'); }, 380); }); M.pen += 1000; }
  }
  function matchDone() {
    var ms = Date.now() - M.t0 + M.pen; stopMatch();
    var best = !cur.best || ms < cur.best; if (best) cur.best = ms; studied(); cur.studied = Date.now(); save();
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
    $('#op-title').textContent = kind === 'learn' ? 'Learn options' : 'Flashcards options';
    $('#op-learn').hidden = kind !== 'learn';
    $$('#op-front button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === o.front); b.onclick = function () { o.front = b.getAttribute('data-v'); $$('#op-front button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
    var stars = cur.cards.filter(function (c) { return c.star; }).length;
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
    else if (optsFor === 'learn' && L && UI.top() === 'learn') { if (deal) { L = { all: pool(), round: 0, tok: 0 }; nextRound(); } else if (shown && L.queue && L.queue.length) askLearn(); }
  }
  $('#op-done').onclick = function () { UI.close('opts'); };
  $('#op-reset').onclick = function () {
    var before = cur.cards.map(function (c) { return [c.id, S.prog[c.id]]; });
    cur.cards.forEach(function (c) { delete S.prog[c.id]; }); save(); optsReset = true; UI.close('opts');
    UI.toast('Progress cleared', { undo: function () { before.forEach(function (p) { if (p[1]) S.prog[p[0]] = p[1]; }); save(); optsReset = true; applyOpts(); } });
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
      return '<div class="fc-ecard" data-c="' + c.id + '"><div class="top"><span>' + (i + 1) + '</span><div>' + (host && host.photo ? '<button class="fc-ibtn" type="button" data-img="' + c.id + '" aria-label="Add a picture">' + icon('copy') + '</button>' : '') + '<button class="fc-ibtn" type="button" data-del="' + c.id + '" aria-label="Delete card">' + icon('delete') + '</button></div></div>' +
        '<div class="fc-field"><input type="text" data-f="t" value="' + esc(c.t) + '" placeholder="Enter term" autocomplete="off" lang="' + esc($('#ed-tl').value || 'en') + '"><label>Term</label></div>' +
        '<div class="fc-field"><input type="text" data-f="d" value="' + esc(c.d) + '" placeholder="Enter definition" autocomplete="off" lang="' + esc($('#ed-dl').value || 'en') + '"><label>Definition</label></div>' + (c.img ? '<img src="' + esc(c.img) + '" alt="">' : '') + '</div>';
    }).join('');
    $$('#ed-cards input').forEach(function (inp) { inp.oninput = function () { var c = E.cards.find(function (x) { return x.id === inp.closest('[data-c]').getAttribute('data-c'); }); c[inp.getAttribute('data-f')] = inp.value; }; });
    $$('#ed-cards [data-del]').forEach(function (b) { b.onclick = function () { var i = E.cards.findIndex(function (x) { return x.id === b.getAttribute('data-del'); }); var gone = E.cards.splice(i, 1)[0]; renderEditCards(); UI.toast('Card deleted', { undo: function () { E.cards.splice(i, 0, gone); renderEditCards(); } }); }; });
    $$('#ed-cards [data-img]').forEach(function (b) { b.onclick = async function () { var c = E.cards.find(function (x) { return x.id === b.getAttribute('data-img'); }); var p = await host.photo(); if (p && p.thumb) { c.img = p.thumb; renderEditCards(); } }; });
  }
  $('#ed-add').onclick = function () { E.cards.push({ id: uid(), t: '', d: '' }); renderEditCards(); var all = $$('#ed-cards [data-f="t"]'); var last = all[all.length - 1]; if (last) { last.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { last.focus({ preventScroll: true }); }, 260); } };
  $('#ed-cancel').onclick = function () { E = null; UI.pop(); };
  $('#ed-done').onclick = function () {
    var cards = E.cards.filter(function (c) { return c.t.trim() && c.d.trim(); }).map(function (c) { return { id: c.id, t: c.t.trim(), d: c.d.trim(), star: !!c.star, img: c.img || undefined }; });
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
        var r = await host.importRows({ what: 'your Quizlet sets', from: 'In Quizlet, open a set, tap the three dots, then Export, and copy the text.', fields: [{ id: 'term', label: 'Term', type: 'text', need: true, hints: ['term', 'front', 'word'] }, { id: 'def', label: 'Definition', type: 'text', need: true, hints: ['definition', 'back', 'meaning'] }] });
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
      b.innerHTML = '<p class="ui-subhead" style="margin:4px 0 14px">' + plural(N.cards.length, 'card') + ' made. Check them, then tap Add. You can change any of them later.</p><div style="display:grid;gap:8px">' + N.cards.map(function (c) { return '<div class="fc-term" style="grid-template-columns:1fr"><div><div class="t">' + esc(c.t) + '</div><div class="d">' + esc(c.d) + '</div></div></div>'; }).join('') + '</div><button class="ui-btn block gray" type="button" id="nt-redo" style="margin-top:14px">Make them again</button>';
      $('#nt-redo').onclick = function () { N.cards = null; renderNotes(); };
      $('#nt-add').disabled = false; $('#nt-add').textContent = 'Add ' + N.cards.length; return;
    }
    $('#nt-add').disabled = true; $('#nt-add').textContent = 'Add';
    var sizes = [10, 20, 30, 50], own = sizes.indexOf(N.n) < 0;
    b.innerHTML = '<p class="ui-subhead" style="margin:4px 0 14px">Paste your notes and the AI turns them into cards. It can get things wrong, so check them before you study.</p><textarea class="ui-input" id="nt-text" rows="7" placeholder="Paste a page of notes here"></textarea>' + (host && host.photo ? '<button class="ui-btn block gray" type="button" id="nt-photo" style="margin-top:10px">' + (N.photo ? 'Photo added. Use another' : 'Use a photo of my notes') + '</button>' : '') +
      '<div class="ui-section-head" style="padding:0;margin-top:20px"><h3 class="ui-headline">How many cards</h3></div><div class="ui-chips" id="nt-n">' + sizes.map(function (x) { return '<button class="ui-chip' + (N.n === x ? ' on' : '') + '" type="button" data-n="' + x + '">' + x + '</button>'; }).join('') + '<button class="ui-chip' + (own ? ' on' : '') + '" type="button" data-n="own">' + (own ? N.n : 'Other') + '</button></div>' +
      '<div id="nt-own" hidden style="margin-top:10px"><input class="ui-input" id="nt-own-n" type="number" min="1" max="200" inputmode="numeric" placeholder="Number of cards"></div>' +
      '<button class="ui-btn block" type="button" id="nt-go" style="margin-top:20px">Make cards</button>';
    if (N.text) $('#nt-text').value = N.text;
    $('#nt-text').oninput = function () { N.text = this.value; };
    $$('#nt-n .ui-chip').forEach(function (c) { c.onclick = function () { var v = c.getAttribute('data-n'); if (v === 'own') { $('#nt-own').hidden = false; UI.need('#nt-own-n'); return; } N.n = +v; renderNotes(); }; });
    $('#nt-own-n').oninput = function () { var x = parseInt(this.value, 10); if (x > 0) N.n = Math.min(200, x); };
    var ph = $('#nt-photo'); if (ph) ph.onclick = async function () { var p = await host.photo(); if (p) N.photo = p; renderNotes(); };
    $('#nt-go').onclick = makeFromNotes;
  }
  async function makeFromNotes() {
    var text = (N.text || '').trim();
    if (!text && !N.photo) { UI.toast('Paste some notes, or add a photo of them.'); return; }
    N.busy = true; renderNotes();
    var ask = 'Make exactly ' + N.n + ' study flashcards from ' + (N.photo ? 'the notes in this photo' : 'these notes') + '. Each card has a short term and a clear definition, in the language of the notes. Answer only with JSON: {"cards":[{"term":"...","definition":"..."}]}.' + (text ? '\\n\\nNOTES:\\n' + text.slice(0, 12000) : '');
    var r = null;
    try { r = await host.ai(ask, { json: true, photo: N.photo || undefined, max: 4000 }); } catch (e) { r = null; }
    if (typeof r === 'string') { try { r = JSON.parse(r); } catch (e) { r = null; } }
    if (r && typeof r === 'object' && !Array.isArray(r) && typeof r.text === 'string') { try { r = JSON.parse(r.text); } catch (e) { r = null; } }
    var list = r && (Array.isArray(r) ? r : r.cards);
    N.busy = false;
    N.cards = Array.isArray(list) ? list.map(function (c) { return c && (c.term || c.t) && (c.definition || c.d) ? { id: uid(), t: String(c.term || c.t).slice(0, 400), d: String(c.definition || c.d).slice(0, 800), star: false } : null; }).filter(Boolean) : null;
    if (!N.cards || !N.cards.length) { N.cards = null; renderNotes(); UI.toast('That did not work this time. Try again in a moment.'); return; }
    renderNotes();
  }
  $('#nt-cancel').onclick = function () { UI.close('notes'); };
  $('#nt-add').onclick = function () { var cards = N && N.cards; if (!cards) return; UI.close('notes'); setTimeout(function () { addCards(cards, 'From my notes'); }, 250); };

  renderHome(); UI.show('home');
})();
<\/script>
<!--IDEAS: Show which cards I miss most | Make a test from my starred cards | Add an exam countdown to each set-->
</body>
</html>
`;export{e as default};