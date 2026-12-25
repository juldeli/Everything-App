var e=`<!doctype html>
<!-- NAME: Journal
IDEA: How you feel and what you did in a few taps, a question a day to write about, and what lifts your mood.
SHORT: How you feel, in a few taps
PALETTE: #f4f6f5, #1f9e6e, #ffffff, #15211c, #f2933a
MODEL: Daylio, DailyBean, Five Minute Journal, Day One -->
<html lang="en" data-seed="#1f9e6e" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1"
  data-pin="bg:#f4f6f5;surface:#ffffff;surface2:#ffffff;ink:#15211c;ink2:#5f6b66;ink3:#9aa5a0;line:#e2e7e4;fill:#ebefed;fill2:#dde3e0;accent:#1f9e6e;accent-soft:#e1f3ea;accent-ink:#ffffff">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4f6f5">
<title>Journal</title>
<script type="application/json" id="ui-features">
[
{
"id": "guide",
"label": "Morning and evening pages",
"say": "A few lines each morning and night: grateful for, good things",
"icon": "sun",
"hide": "#guide"
},
{
"id": "photo",
"label": "Photos",
"say": "Up to four photos on any entry",
"icon": "camera",
"hide": ".jn-photobar, .jn-photo, .jn-photos, .jn-wphotos, .jn-wphotobar"
},
{
"id": "cal",
"label": "Calendar",
"say": "A face on every day of the month",
"icon": "calendar",
"hide": "[data-tab=cal]"
},
{
"id": "stats",
"label": "Mood stats",
"say": "What lifts your mood, goals, and a year in pixels",
"icon": "chart",
"hide": "[data-tab=st]"
},
{
"id": "write",
"label": "A question a day",
"say": "A question to write about each day, with a title and photos",
"icon": "pencil",
"hide": "#prompt, #s-prompt-row"
},
{
"id": "lock",
"label": "PIN lock",
"say": "Keep your journal private with a 4-digit PIN",
"icon": "lock",
"hide": "#s-lock-sec"
}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --m5: #17b2a2; --m4: #84c23d; --m3: #4f9ae2; --m2: #f2933a; --m1: #e9505e; --face-ink: #1c2622; --lift: 0 1px 2px rgba(21, 33, 28, .04), 0 8px 22px rgba(21, 33, 28, .06); }
:root[data-dark] { --lift: none; --face-ink: #10201a; }
.jn-in { max-width: 720px; margin: 0 auto; }
.ui-largetitle, .ui-title1, .ui-title2 { font-weight: 800; }
.jn-card { background: var(--surface); border-radius: var(--r-card); box-shadow: var(--lift); }
.jn-pnote { margin: 10px var(--side) 0; font: 400 14px/19px var(--ui-font); color: var(--ink2); }

/* the top row */
.jn-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: calc(var(--safe-top) + 12px) var(--side) 6px; }
.jn-top h1 { margin: 0; min-width: 0; font: 800 30px/36px var(--ui-display); letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.jn-top .acts { display: flex; align-items: center; gap: 8px; flex: none; }
.jn-top .ui-roundbtn { width: 36px; height: 36px; box-shadow: var(--lift); }
.jn-top .ui-roundbtn svg.ui-i { width: 20px; height: 20px; }
.jn-h { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 26px var(--side) 10px; }
.jn-h h2 { margin: 0; font: 700 20px/25px var(--ui-display); letter-spacing: -0.01em; }
.jn-h > span { font: 500 15px/20px var(--ui-font); color: var(--ink2); }
.jn-h > button { font: 500 16px/20px var(--ui-font); color: var(--accent); }

/* the faces (our own drawing) */
.jn-face { display: block; width: 100%; height: 100%; }
.jn-ask { margin: 10px var(--side) 0; padding: 20px 14px 18px; text-align: center; }
.jn-ask h2 { margin: 0; font: 800 24px/30px var(--ui-display); letter-spacing: -0.02em; }
.jn-ask p { margin: 4px 0 0; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.jn-faces { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; margin-top: 16px; }
.jn-fbtn { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 4px 0; border-radius: 14px; transition: transform var(--t-tick) var(--ease); }
.jn-fbtn span.f { width: 52px; height: 52px; transition: transform 220ms cubic-bezier(.2, .9, .3, 1.25); }
.jn-fbtn b { font: 600 13px/16px var(--ui-font); color: var(--ink2); }
.jn-fbtn:active span.f { transform: scale(.88); transition-duration: 60ms; }
.jn-fbtn.on span.f { transform: scale(1.14); }
.jn-fbtn.on b { color: var(--ink); }
.jn-big .jn-fbtn span.f { width: 58px; height: 58px; }
/* days in a row: this week as dots under the faces, and how many (pick B, 21 December 2026) */
:root { --dots: var(--m2); --dots-ink: #fff; }
.jn-run { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; width: 100%; margin-top: 16px; padding: 14px 4px 0; border-top: .5px solid var(--line); text-align: left; color: var(--ink); }
.jn-run .n { display: inline-flex; align-items: center; gap: 5px; height: 24px; font: 600 14px/1 var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.jn-run .n svg.ui-i { width: 17px; height: 17px; color: var(--dots); }

/* morning and evening pages */
.jn-guide { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 12px var(--side) 0; }
.jn-gcard { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; min-height: 104px; padding: 14px; border-radius: var(--r-card); text-align: left; color: #fff; transition: transform var(--t-tick) var(--ease); }
.jn-gcard:active { transform: scale(.97); transition-duration: 60ms; }
.jn-gcard.am { --pill: #8f3f0a; background: linear-gradient(160deg, #f2943a 0%, #dc6420 100%); }
.jn-gcard.pm { --pill: #2b3270; background: linear-gradient(160deg, #4d5ccf 0%, #2b3270 100%); }
.jn-gcard svg.art { position: absolute; right: -10px; bottom: -12px; width: 78px; height: 78px; opacity: .95; }
.jn-gcard small { font: 600 12px/16px var(--ui-font); }
.jn-gcard b { font: 700 18px/23px var(--ui-display); }
.jn-gcard span.st { margin-top: auto; display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 10px; border-radius: 13px; background: rgba(255, 255, 255, .92); color: var(--pill); font: 600 13px/1 var(--ui-font); position: relative; }
.jn-gcard span.st svg.ui-i { width: 15px; height: 15px; stroke-width: 2.6; }

/* entries */
.jn-day { display: flex; align-items: baseline; justify-content: space-between; padding: 22px var(--side) 8px; }
.jn-day:has(button) { align-items: center; }
.jn-day h3 { margin: 0; font: 700 16px/21px var(--ui-font); }
.jn-day span { font: 500 13px/18px var(--ui-font); color: var(--ink3); }
.jn-list { display: grid; gap: 10px; padding: 0 var(--side); }
.jn-entry { position: relative; display: grid; grid-template-columns: 46px minmax(0, 1fr); gap: 12px; padding: 14px 14px 14px 12px; text-align: left; width: 100%; }
.jn-entry .f { width: 46px; height: 46px; }
.jn-noface { display: grid; place-items: center; border-radius: 50%; background: var(--fill); color: var(--ink2); }
.jn-noface svg.ui-i { width: 22px; height: 22px; }
.jn-entry .hd { display: flex; align-items: baseline; gap: 8px; padding-right: 30px; }
.jn-entry .hd b { font: 700 18px/23px var(--ui-display); text-transform: capitalize; }
.jn-entry .hd time { font: 500 13px/17px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.jn-entry .more { position: absolute; top: 8px; right: 6px; width: 34px; height: 30px; border-radius: 10px; display: grid; place-items: center; color: var(--ink3); }
.jn-entry .more:active { background: var(--fill); }
.jn-tags { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 4px; }
.jn-tags span { display: inline-flex; align-items: center; gap: 4px; font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.jn-tags svg.ui-i { width: 15px; height: 15px; color: var(--ink3); }
.jn-feels { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.jn-feels span { height: 26px; padding: 0 10px; border-radius: 13px; display: inline-flex; align-items: center; font: 600 13px/1 var(--ui-font); background: var(--fill); color: var(--ink); }
.jn-note { margin: 8px 0 0; font: 400 15px/21px var(--ui-font); white-space: pre-wrap; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
.jn-photo { display: block; width: 100%; max-width: 260px; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 12px; margin-top: 10px; background: var(--fill); }
.jn-gentry { padding: 14px 16px 12px; }
.jn-gentry .hd { display: flex; align-items: center; gap: 10px; }
.jn-gentry .hd .ic { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; color: #fff; flex: none; }
.jn-gentry .hd .ic.am { background: linear-gradient(160deg, #ffb547, #f2853a); }
.jn-gentry .hd .ic.pm { background: linear-gradient(160deg, #4d5ccf, #2b3270); }
.jn-gentry .hd .ic svg.ui-i { width: 18px; height: 18px; }
.jn-gentry .hd b { flex: 1; font: 700 17px/22px var(--ui-font); }
.jn-gentry .hd time { font: 500 13px/17px var(--ui-font); color: var(--ink3); }
.jn-gentry .hd .more { width: 34px; height: 30px; border-radius: 10px; display: grid; place-items: center; color: var(--ink3); }
.jn-qa { margin-top: 10px; }
.jn-qa small { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.jn-qa ol, .jn-qa p { margin: 3px 0 0; padding-left: 0; list-style: none; font: 400 15px/21px var(--ui-font); }
.jn-qa ol li { position: relative; padding-left: 18px; }
.jn-qa ol li::before { content: ""; position: absolute; left: 3px; top: 8px; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
.jn-empty { text-align: center; padding: 30px 30px 0; }
.jn-empty svg.art { width: 132px; height: auto; display: block; margin: 0 auto 12px; }
.jn-empty h3 { margin: 0; font: 700 20px/25px var(--ui-display); }
.jn-empty p { margin: 6px auto 0; max-width: 290px; font: 400 15px/20px var(--ui-font); color: var(--ink2); }
.jn-moreb { display: block; margin: 14px auto 0; }
/* a question a day, and on this day */
.jn-prompt { margin: 12px var(--side) 0; padding: 16px; position: relative; overflow: hidden; }
.jn-prompt small { display: flex; align-items: center; gap: 6px; font: 600 13px/18px var(--ui-font); color: var(--accent); }
.jn-prompt small svg.ui-i { width: 16px; height: 16px; }
.jn-prompt p { margin: 6px 0 0; font: 700 19px/25px var(--ui-display); letter-spacing: -0.01em; padding-right: 8px; }
.jn-prompt .bt { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 8px; margin-top: 14px; }
.jn-prompt .bt .ui-btn { flex: none; padding: 0 12px; }
.jn-prompt .bt .ui-btn.plain { padding: 0 4px; }
.jn-otd { display: block; width: calc(100% - 2 * var(--side)); margin: 12px var(--side) 0; padding: 14px 16px; text-align: left; color: var(--ink); }
.jn-otd .lbl { display: flex; align-items: center; gap: 6px; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.jn-otd .lbl svg.ui-i { width: 16px; height: 16px; }
.jn-otd .row { display: grid; grid-template-columns: 40px minmax(0, 1fr); gap: 12px; align-items: center; margin-top: 10px; }
.jn-otd .row .f { width: 40px; height: 40px; }
.jn-otd .row .pn { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); }
.jn-otd .row b { display: block; font: 700 16px/21px var(--ui-font); text-transform: capitalize; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jn-otd .row small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jn-otd p { margin: 10px 0 0; font: 400 15px/21px var(--ui-font); color: var(--ink); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.jn-gcard.wk { --pill: #14694a; grid-column: 1 / -1; min-height: 78px; background: linear-gradient(160deg, #31b886 0%, #1b8a62 100%); }
.jn-gentry .hd .ic.wk { background: linear-gradient(160deg, #31b886, #1b8a62); }
/* longer writing: a title, the words, photos */
.jn-wentry { position: relative; display: block; padding: 14px 16px 12px; text-align: left; width: 100%; }
.jn-wentry .hd { display: flex; align-items: center; gap: 10px; padding-right: 30px; }
.jn-wentry .hd .ic { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.jn-wentry .hd .ic svg.ui-i { width: 17px; height: 17px; }
.jn-wentry .hd b { flex: 1; min-width: 0; font: 700 17px/22px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.jn-wentry .hd time { font: 500 13px/17px var(--ui-font); color: var(--ink3); font-variant-numeric: tabular-nums; }
.jn-wentry .more { position: absolute; top: 10px; right: 8px; width: 34px; height: 30px; border-radius: 10px; display: grid; place-items: center; color: var(--ink3); }
.jn-wentry .pr { display: block; margin-top: 10px; font: 600 13px/18px var(--ui-font); color: var(--accent); }
.jn-wtext { margin: 6px 0 0; font: 400 15px/22px var(--ui-font); white-space: pre-wrap; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.jn-wentry .ft { display: flex; align-items: center; gap: 6px; margin-top: 10px; font: 500 13px/18px var(--ui-font); color: var(--ink3); text-transform: capitalize; }
.jn-wentry .ft .fm { width: 20px; height: 20px; }
.jn-photos, .jn-wphotos { display: grid; gap: 4px; margin-top: 10px; border-radius: 12px; overflow: hidden; max-width: 320px; }
.jn-photos img, .jn-wphotos img { display: block; width: 100%; height: 100%; object-fit: cover; background: var(--fill); }
.jn-photos.n1, .jn-wphotos.n1 { aspect-ratio: 4 / 3; }
.jn-photos.n2, .jn-wphotos.n2 { grid-template-columns: 1fr 1fr; aspect-ratio: 2 / 1; }
.jn-photos.n3, .jn-wphotos.n3 { grid-template-columns: 2fr 1fr; grid-template-rows: 1fr 1fr; aspect-ratio: 3 / 2; }
.jn-photos.n3 img:first-child, .jn-wphotos.n3 img:first-child { grid-row: 1 / 3; }
.jn-photos.n4, .jn-wphotos.n4 { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; aspect-ratio: 1; }
.jn-wbody { padding: 0 var(--side); }
.jn-wmeta { display: flex; justify-content: center; }
.jn-wprompt { margin-top: 14px; padding: 14px 16px; border-radius: 16px; background: var(--accent-soft); }
.jn-wprompt small { font: 600 13px/18px var(--ui-font); color: var(--accent); }
.jn-wprompt p { margin: 4px 0 0; font: 700 18px/24px var(--ui-display); }
.jn-wprompt .ui-btn { margin-top: 10px; }
.jn-wtitle { display: block; width: 100%; margin-top: 16px; padding: 0; border: 0; outline: 0; background: none; color: var(--ink); font: 800 26px/32px var(--ui-display); letter-spacing: -0.02em; }
.jn-wtitle::placeholder, .jn-wtextarea::placeholder { color: var(--ink3); }
.jn-wtextarea { display: block; width: 100%; min-height: 180px; margin-top: 8px; padding: 0; border: 0; outline: 0; resize: none; background: none; color: var(--ink); font: 400 17px/26px var(--ui-font); }
.jn-wcount { margin-top: 6px; font: 500 13px/18px var(--ui-font); color: var(--ink3); text-align: right; font-variant-numeric: tabular-nums; }
.jn-wphotobar { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.jn-wphotobar .th, .jn-wphotobar .add { position: relative; width: 72px; height: 72px; border-radius: 14px; overflow: hidden; flex: none; }
.jn-wphotobar .th img { width: 100%; height: 100%; object-fit: cover; display: block; }
.jn-wphotobar .th button { position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; border-radius: 50%; display: grid; place-items: center; background: rgba(0, 0, 0, .55); color: #fff; }
.jn-wphotobar .th button svg.ui-i { width: 14px; height: 14px; }
.jn-wphotobar .add { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; background: var(--fill); color: var(--ink2); font: 600 12px/16px var(--ui-font); }
.jn-wphotobar .add svg.ui-i { width: 22px; height: 22px; }
.jn-wmood { margin-top: 20px; padding-top: 16px; border-top: .5px solid var(--line); }
.jn-wmood small { font: 600 14px/19px var(--ui-font); color: var(--ink2); }
.jn-wmood small em { font-style: normal; font-weight: 500; color: var(--ink3); }
.jn-wmood .jn-faces { margin-top: 10px; }
/* search */
.jn-search { display: flex; align-items: center; gap: 8px; height: 44px; margin: 8px var(--side) 0; padding: 0 12px; border-radius: 12px; background: var(--fill); color: var(--ink3); }
.jn-search svg.ui-i { width: 18px; height: 18px; flex: none; }
.jn-search input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: none; color: var(--ink); font: 400 17px/22px var(--ui-font); }
.jn-fmoods { display: flex; align-items: center; gap: 8px; padding: 12px var(--side) 0; }
.jn-fmood { width: 38px; height: 38px; border-radius: 50%; padding: 3px; flex: none; opacity: .85; filter: saturate(.6); transition: opacity var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.jn-fmood.on { opacity: 1; filter: none; transform: scale(1.08); box-shadow: 0 0 0 2px var(--accent); }
.jn-fcount { padding: 16px var(--side) 8px; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.jn-fsugg { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px var(--side) 0; }
/* stats: goals, and what an activity does */
.jn-goals { display: grid; gap: 10px; padding: 0 var(--side); }
.jn-goal { display: grid; grid-template-columns: 48px minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; padding: 12px 14px; text-align: left; color: var(--ink); }
.jn-goal svg.rg { width: 48px; height: 48px; display: block; }
.jn-goal .rgw { position: relative; width: 48px; height: 48px; display: block; }
.jn-goal .rgw .ri { position: absolute; inset: 0; display: grid; place-items: center; color: var(--ink2); }
.jn-goal .rgw .ri svg.ui-i { width: 20px; height: 20px; }
.jn-goal .m b { display: block; font: 600 16px/21px var(--ui-font); }
.jn-goal .m small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.jn-goal .ok { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; background: var(--good); color: #fff; }
.jn-goal .ok svg.ui-i { width: 16px; height: 16px; stroke-width: 2.6; }
.jn-goalempty { margin: 0 var(--side); padding: 16px; }
.jn-goalempty b { display: block; font: 700 17px/22px var(--ui-font); }
.jn-goalempty p { margin: 4px 0 12px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
button.jn-lift { width: 100%; text-align: left; color: var(--ink); }
.jn-acth { display: flex; align-items: center; gap: 14px; padding: 4px var(--side) 0; }
.jn-acth .ic { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); flex: none; }
.jn-acth .ic svg.ui-i { width: 26px; height: 26px; }
.jn-acth b { display: block; font: 700 20px/25px var(--ui-display); }
.jn-acth small { display: block; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.jn-inf { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; margin: 16px var(--side) 0; padding: 16px 14px; }
.jn-inf > div { display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center; }
.jn-inf .f { width: 44px; height: 44px; }
.jn-inf b { font: 800 24px/28px var(--ui-display); font-variant-numeric: tabular-nums; }
.jn-inf small { font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.jn-inf em { font-style: normal; font: 700 14px/18px var(--ui-font); color: var(--ink3); }
.jn-infp { margin: 10px var(--side) 0; font: 500 15px/21px var(--ui-font); color: var(--ink); }
.jn-strip { display: grid; grid-template-columns: repeat(30, minmax(0, 1fr)); gap: 2px; margin: 0 var(--side); }
.jn-strip i { display: block; aspect-ratio: 1 / 2.4; border-radius: 3px; background: var(--fill); }
.jn-strip i.on { background: var(--accent); }
.jn-with { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 var(--side); }
.jn-with span { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--surface); box-shadow: var(--lift); font: 600 14px/1 var(--ui-font); }
.jn-with span svg.ui-i { width: 16px; height: 16px; color: var(--ink3); }
.jn-with span em { font-style: normal; color: var(--ink3); }
.jn-gpick { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 var(--side); }
.jn-gpick .ui-chip svg.ui-i { width: 16px; height: 16px; }
.jn-gper { display: flex; align-items: center; justify-content: space-between; margin: 0 var(--side); padding: 12px 14px; border-radius: 14px; background: var(--surface); box-shadow: var(--lift); font: 600 16px/21px var(--ui-font); }
/* the PIN pad, and the lock */
.jn-pin { padding: 4px var(--side) 24px; text-align: center; }
.jn-pin .dots { display: flex; justify-content: center; gap: 16px; margin-top: 8px; }
.jn-pin .dots i { width: 14px; height: 14px; border-radius: 50%; border: 2px solid var(--ink3); transition: background var(--t-tick) linear, border-color var(--t-tick) linear; }
.jn-pin .dots i.on { background: var(--accent); border-color: var(--accent); }
.jn-pin .msg { margin: 14px 0 0; min-height: 21px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.jn-pin .msg.bad { color: var(--bad); }
.jn-pin .keys { display: grid; grid-template-columns: repeat(3, 72px); justify-content: center; gap: 14px 22px; margin-top: 18px; }
.jn-pin .keys button { width: 72px; height: 72px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); font: 500 28px/1 var(--ui-font); font-variant-numeric: tabular-nums; transition: background var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.jn-pin .keys button:active { background: var(--fill2); transform: scale(.94); transition-duration: 60ms; }
.jn-pin .keys button[data-k="del"] { background: none; color: var(--ink2); }
.jn-pin .keys button svg.ui-i { width: 24px; height: 24px; }
.jn-pin.shake .dots { animation: jn-shake 1s ease-in-out; }
@keyframes jn-shake { 0% { transform: translateX(0); } 6.5% { transform: translateX(-6px) rotateY(-9deg); } 18.5% { transform: translateX(5px) rotateY(7deg); } 31.5% { transform: translateX(-3px) rotateY(-5deg); } 43.5% { transform: translateX(2px) rotateY(3deg); } 50% { transform: translateX(0); } }
.jn-lock { position: fixed; inset: 0; z-index: 2000; display: flex; align-items: center; justify-content: center; background: var(--bg); transition: opacity 240ms ease; }
.jn-lock.out { opacity: 0; pointer-events: none; }
.jn-lock .in { width: 100%; max-width: 420px; }
.jn-lock .hd { text-align: center; }
.jn-lock .hd .lk { width: 56px; height: 56px; margin: 0 auto; border-radius: 50%; display: grid; place-items: center; background: var(--accent-soft); color: var(--accent); }
.jn-lock .hd .lk svg.ui-i { width: 26px; height: 26px; }
.jn-lock .hd h2 { margin: 12px 0 0; font: 800 24px/30px var(--ui-display); }
.jn-lock .forgot { display: block; margin: 18px auto 0; font: 500 15px/20px var(--ui-font); color: var(--accent); }
.jn-lock .wipe { padding: 0 var(--side); text-align: center; }
.jn-lock .wipe h2 { margin: 0; font: 800 22px/28px var(--ui-display); }
.jn-lock .wipe p { margin: 8px 0 18px; font: 400 15px/21px var(--ui-font); color: var(--ink2); }
.jn-lock .wipe .ui-btn { margin-top: 10px; }

/* the centre button in the tab bar */
.jn-tabbar .ui-tab.plus span.pl { width: 48px; height: 48px; margin-top: -14px; border-radius: 50%; display: grid; place-items: center; background: var(--accent); color: var(--accent-ink); box-shadow: 0 4px 12px rgba(0, 0, 0, .18), 0 1px 3px rgba(0, 0, 0, .1); transition: transform var(--t-tick) var(--ease); }
.jn-tabbar .ui-tab.plus span.pl svg.ui-i { width: 26px; height: 26px; stroke-width: 2.4; }
.jn-tabbar .ui-tab.plus:active span.pl { transform: scale(.9); transition-duration: 60ms; }

/* calendar */
.jn-mhead { display: flex; align-items: center; justify-content: space-between; padding: 6px var(--side) 0; }
.jn-mhead b { font: 700 18px/23px var(--ui-display); }
.jn-cal { margin: 10px var(--side) 0; padding: 12px 8px 10px; }
.jn-cal .wk { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); text-align: center; font: 600 12px/16px var(--ui-font); color: var(--ink3); padding-bottom: 6px; }
.jn-cal .gr { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 6px; }
.jn-cd { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 2px 0; border-radius: 12px; }
.jn-cd .f { width: 34px; height: 34px; }
.jn-cd .e { width: 34px; height: 34px; border-radius: 50%; background: var(--fill); }
.jn-cd b { font: 500 12px/14px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; }
.jn-cd.today b { color: var(--accent); font-weight: 700; }
.jn-cd.sel { background: var(--accent-soft); }
.jn-cd.fut .e { background: radial-gradient(circle, color-mix(in srgb, var(--ink3) 45%, transparent) 3px, transparent 3.5px); }
.jn-cd.fut b { color: var(--ink3); }
.jn-cd:disabled { cursor: default; }
.jn-msum { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; margin: 14px var(--side) 0; }
.jn-msum div { display: flex; flex-direction: column; align-items: center; gap: 4px; font: 700 15px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.jn-msum .f { width: 30px; height: 30px; }

/* stats */
.jn-figs { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; padding: 14px var(--side) 0; }
.jn-fig small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.jn-fig b { display: flex; align-items: center; gap: 6px; font: 700 22px/28px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; text-transform: capitalize; }
.jn-fig b em { font-style: normal; font: 600 14px/18px var(--ui-font); color: var(--ink2); letter-spacing: 0; text-transform: none; }
.jn-fig .f { width: 26px; height: 26px; flex: none; }
.jn-figs p { grid-column: 1 / -1; margin: 0; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.jn-chart { margin: 0 var(--side); padding: 14px 12px 10px; }
.jn-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
.jn-donut { display: grid; place-items: center; position: relative; margin: 4px auto 0; width: 220px; }
.jn-donut svg { width: 220px; height: 120px; }
.jn-donut div { position: absolute; bottom: 4px; text-align: center; }
.jn-donut div b { display: block; font: 800 34px/36px var(--ui-display); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
.jn-donut div small { font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.jn-pixels { margin: 0 var(--side); padding: 14px 12px 12px; }
.jn-pixels .px { display: grid; grid-template-columns: 18px repeat(12, minmax(0, 1fr)); gap: 3px 2px; align-items: center; }
.jn-pixels .px i { display: block; width: 11px; height: 11px; margin: 0 auto; border-radius: 50%; background: var(--fill); }
.jn-pixels .px i.x { visibility: hidden; }
.jn-pixels .px span { font: 500 10px/11px var(--ui-font); color: var(--ink3); text-align: center; }
.jn-pixels .px span.r { text-align: right; padding-right: 2px; }
.jn-lifts { display: grid; gap: 0; margin: 0 var(--side); padding: 4px 0; }
.jn-lift { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 12px; min-height: 52px; padding: 6px 14px; }
.jn-lift + .jn-lift { border-top: .5px solid var(--line); }
.jn-lift .ic { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.jn-lift .ic svg.ui-i { width: 19px; height: 19px; }
.jn-lift b { display: block; font: 600 15px/20px var(--ui-font); }
.jn-lift small { display: block; font: 400 13px/18px var(--ui-font); color: var(--ink2); }
.jn-lift em { font-style: normal; font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.jn-lift em.up { color: var(--good); }
.jn-lift em.dn { color: var(--m1); }
.jn-feelcloud { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 var(--side); }
.jn-feelcloud span { display: inline-flex; align-items: center; gap: 6px; height: 34px; padding: 0 12px; border-radius: 17px; background: var(--surface); box-shadow: var(--lift); font: 600 14px/1 var(--ui-font); }
.jn-feelcloud span em { font-style: normal; color: var(--ink3); font-variant-numeric: tabular-nums; }

/* writing an entry */
.jn-steps { position: relative; flex: 1; min-height: 0; display: flex; overflow: hidden; }
.jn-step { flex: none; width: 100%; height: 100%; overflow-y: auto; overscroll-behavior: contain; transition: transform var(--t-screen) var(--ease-sheet); padding-bottom: calc(30px + var(--safe-bottom)); scrollbar-width: none; }
.jn-step::-webkit-scrollbar { display: none; }
.jn-steps.two .jn-step { transform: translateX(-100%); }
/* step one is one question and five faces, so its sheet is only that tall; it grows for the rest (22 December 2026) */
#sh-new { transition: transform var(--t-screen) var(--ease-sheet), height var(--t-screen) var(--ease-sheet); }
#sh-new.is-drag { transition: none; }
#sh-new:has(.jn-steps:not(.two)) { height: calc(372px + var(--safe-bottom)); }
.jn-moodstep { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 var(--side); min-height: 100%; }
.jn-moodstep h2 { margin: 0; font: 800 28px/34px var(--ui-display); letter-spacing: -0.02em; }
.jn-when { display: inline-flex; align-items: center; gap: 6px; height: 34px; margin-top: 10px; padding: 0 12px; border-radius: 17px; background: var(--fill); font: 500 15px/1 var(--ui-font); color: var(--accent); }
.jn-when svg.ui-i { width: 17px; height: 17px; }
.jn-moodstep .jn-faces { width: 100%; max-width: 420px; margin-top: 28px; }
.jn-whenbox { display: flex; gap: 8px; justify-content: center; margin-top: 12px; }
.jn-whenbox input { height: 40px; padding: 0 10px; border: 0; border-radius: 10px; background: var(--fill); color: var(--ink); font: 500 16px/20px var(--ui-font); }
.jn-acthead { display: flex; align-items: center; gap: 12px; padding: 4px var(--side) 4px; }
.jn-acthead .f { width: 40px; height: 40px; flex: none; }
.jn-acthead b { font: 700 17px/22px var(--ui-font); text-transform: capitalize; }
.jn-acthead small { display: block; font: 400 13px/17px var(--ui-font); color: var(--ink2); }
.jn-acthead button { margin-left: auto; }
.jn-group { margin: 12px var(--side) 0; padding: 12px 10px 10px; }
.jn-group h4 { display: flex; align-items: center; justify-content: space-between; margin: 0 4px 8px; font: 700 15px/20px var(--ui-font); }
.jn-group h4 span { font: 500 13px/18px var(--ui-font); color: var(--ink3); }
.jn-acts { display: grid; grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 8px 6px; }
.jn-act { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 2px 0; }
.jn-act span.ic { width: 46px; height: 46px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink2); transition: background var(--t-tick) linear, color var(--t-tick) linear, transform 200ms cubic-bezier(.2, .9, .3, 1.3); }
.jn-act span.ic svg.ui-i { width: 22px; height: 22px; }
.jn-act b { font: 500 12px/15px var(--ui-font); color: var(--ink2); text-align: center; text-wrap: balance; }
.jn-act.on span.ic { background: var(--accent); color: var(--accent-ink); transform: scale(1.06); }
.jn-act.on b { color: var(--ink); font-weight: 600; }
.jn-act:active span.ic { transform: scale(.9); transition-duration: 60ms; }
.jn-group .ui-chips { gap: 6px; }
.jn-group .ui-chip { height: 32px; padding: 0 12px; font-size: 14px; }
.jn-notebox { margin: 12px var(--side) 0; padding: 12px 14px; }
.jn-notebox small { display: block; font: 600 13px/18px var(--ui-font); color: var(--ink2); }
.jn-notebox textarea { display: block; width: 100%; min-height: 96px; margin-top: 6px; padding: 0; border: 0; outline: 0; resize: none; background: transparent; color: var(--ink); font: 400 16px/22px var(--ui-font); }
.jn-notebox textarea::placeholder { color: var(--ink3); }
.jn-photobar { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
.jn-photobar img { width: 64px; height: 64px; object-fit: cover; border-radius: 10px; }
.jn-savebar { padding: 18px var(--side) 0; }
.jn-savebar .ui-btn { width: 100%; height: 50px; font-size: 17px; }

/* morning and evening pages */
.jn-gbody { padding: 4px var(--side) 0; }
.jn-quote { margin: 6px 0 0; padding: 16px 18px; border-radius: 16px; background: var(--fill); font: 500 17px/24px var(--ui-display); }
.jn-quote small { display: block; margin-bottom: 6px; font: 600 12px/16px var(--ui-font); color: var(--ink2); }
.jn-gq { margin-top: 22px; }
.jn-gq h3 { margin: 0 0 8px; font: 700 17px/22px var(--ui-font); }
.jn-gq input { display: block; width: 100%; height: 46px; margin-top: 6px; padding: 0 14px 0 34px; border: 0; outline: 0; border-radius: 12px; background: var(--surface); color: var(--ink); font: 400 16px/20px var(--ui-font); box-shadow: var(--lift); }
:root[data-dark] .jn-gq input { background: var(--fill); }
.jn-gq .ln { position: relative; }
.jn-gq .ln span { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); font: 700 14px/1 var(--ui-font); color: var(--accent); pointer-events: none; }
.jn-gq input:focus { box-shadow: 0 0 0 2px var(--accent); }
.jn-gq input::placeholder { color: var(--ink3); }
.jn-gface .jn-faces { margin-top: 4px; }
.jn-gface .jn-fbtn span.f { width: 44px; height: 44px; }

@media (prefers-reduced-motion: reduce) { .jn-step, .jn-fbtn span.f, .jn-act span.ic { transition-duration: 1ms; } }
</style>
</head>
<body>
<div class="ui-app" id="app">

  <!-- Entries -->
  <section class="ui-screen has-tabbar" id="en">
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title" data-appname>Journal</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="jn-in">
        <div class="jn-top"><h1 class="ui-largetitle"><span data-appname>Journal</span></h1><div class="acts"><button class="ui-roundbtn" type="button" id="open-find" aria-label="Search"></button><button class="ui-roundbtn" type="button" id="open-set" aria-label="Settings"></button></div></div>
        <div class="jn-card jn-ask" id="ask"></div>
        <div class="jn-guide" id="guide"></div>
        <div id="prompt"></div>
        <div id="otd"></div>
        <div id="entries"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar jn-tabbar">
      <button class="ui-tab on" type="button" data-tab="en"><span data-ti="book"></span>Entries</button>
      <button class="ui-tab" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab plus" type="button" data-new aria-label="New entry"><span class="pl" data-plus></span></button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>More</button>
    </nav>
  </section>

  <!-- Calendar -->
  <section class="ui-screen has-tabbar" id="cal" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Calendar</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="jn-in">
        <div class="jn-top"><h1 class="ui-largetitle">Calendar</h1></div>
        <div class="jn-mhead"><button class="ui-iconbtn bare" type="button" id="cal-prev" aria-label="Previous month"></button><b id="cal-m"></b><button class="ui-iconbtn bare" type="button" id="cal-next" aria-label="Next month"></button></div>
        <div class="jn-card jn-cal" id="cal-grid"></div>
        <div class="jn-msum" id="cal-sum"></div>
        <div id="cal-day"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar jn-tabbar">
      <button class="ui-tab" type="button" data-tab="en"><span data-ti="book"></span>Entries</button>
      <button class="ui-tab on" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab plus" type="button" data-new aria-label="New entry"><span class="pl" data-plus></span></button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>More</button>
    </nav>
  </section>

  <!-- Stats -->
  <section class="ui-screen has-tabbar" id="st" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">Stats</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="jn-in">
        <div class="jn-top"><h1 class="ui-largetitle">Stats</h1></div>
        <div class="jn-mhead"><button class="ui-iconbtn bare" type="button" id="st-prev" aria-label="Previous month"></button><b id="st-m"></b><button class="ui-iconbtn bare" type="button" id="st-next" aria-label="Next month"></button></div>
        <div class="jn-figs" id="st-figs"></div>
        <div id="st-goals-sec"><div class="jn-h"><h2>Goals</h2><button type="button" id="st-goal-add">New goal</button></div><div id="st-goals"></div></div>
        <div class="jn-h"><h2>Mood chart</h2><span id="st-avg"></span></div>
        <div class="jn-card jn-chart" id="st-chart"></div>
        <div class="jn-h"><h2>Mood count</h2></div>
        <div class="jn-card jn-chart" id="st-count"></div>
        <div class="jn-h"><h2>What lifts your mood</h2><span>Compared with your average</span></div>
        <div class="jn-card jn-lifts" id="st-lifts"></div>
        <div class="jn-h"><h2>How you felt</h2></div>
        <div class="jn-feelcloud" id="st-feels"></div>
        <div class="jn-h"><h2>Year in pixels</h2><span id="st-year"></span></div>
        <div class="jn-card jn-pixels" id="st-pixels"></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar jn-tabbar">
      <button class="ui-tab" type="button" data-tab="en"><span data-ti="book"></span>Entries</button>
      <button class="ui-tab" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab plus" type="button" data-new aria-label="New entry"><span class="pl" data-plus></span></button>
      <button class="ui-tab on" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab" type="button" data-tab="set"><span data-ti="settings"></span>More</button>
    </nav>
  </section>

  <!-- More -->
  <section class="ui-screen has-tabbar" id="set" data-sub="Private to you, on this phone" hidden>
    <header class="ui-nav float"><div class="ui-nav-l"></div><div class="ui-nav-title">More</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll">
      <div class="jn-in">
        <div class="jn-top"><h1 class="ui-largetitle">More</h1></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your journal</h3></div><div class="ui-list" id="s-sum"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Writing</h3></div><div class="ui-list" id="s-write"></div><p class="ui-section-foot ui-footnote">Morning and evening pages are short guided entries: what you're grateful for, and what went well.</p></div>
        <div class="ui-section" id="s-lock-sec"><div class="ui-section-head"><h3 class="ui-footnote">Privacy</h3></div><div class="ui-list" id="s-lock"></div><p class="ui-section-foot ui-footnote">A PIN keeps your journal private when someone else picks up your phone. If you forget it, the only way back in is to delete everything.</p></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your activities</h3></div><div class="ui-list" id="s-acts"></div></div>
        <div class="ui-section"><div class="ui-section-head"><h3 class="ui-footnote">Your entries</h3></div><div class="ui-list" id="s-data"></div><p class="ui-section-foot ui-footnote">Everything stays on this phone.</p></div>
        <div style="height:28px"></div>
      </div>
    </div>
    <nav class="ui-tabbar jn-tabbar">
      <button class="ui-tab" type="button" data-tab="en"><span data-ti="book"></span>Entries</button>
      <button class="ui-tab" type="button" data-tab="cal"><span data-ti="calendar"></span>Calendar</button>
      <button class="ui-tab plus" type="button" data-new aria-label="New entry"><span class="pl" data-plus></span></button>
      <button class="ui-tab" type="button" data-tab="st"><span data-ti="chart"></span>Stats</button>
      <button class="ui-tab on" type="button" data-tab="set"><span data-ti="settings"></span>More</button>
    </nav>
  </section>

</div>

<section class="ui-screen" id="find" hidden>
  <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Search</div><div class="ui-nav-r"></div></header>
  <div class="ui-scroll">
    <div class="jn-in">
      <div class="jn-search"><span data-ti="search"></span><input type="search" id="fd-q" placeholder="Words, activities, feelings" autocomplete="off" enterkeyhint="search" aria-label="Search your journal"></div>
      <div class="jn-fmoods" id="fd-moods"></div>
      <div id="fd-res"></div>
      <div style="height:28px"></div>
    </div>
  </div>
</section>

<div class="ui-sheet full" id="sh-write" hidden role="dialog" aria-labelledby="wr-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-write">Cancel</button><h2 id="wr-t">New entry</h2><button class="ui-navbtn" type="button" id="wr-save" style="font-weight:600">Done</button></div>
  <div class="ui-sheet-body"><div class="jn-wbody" id="wr-body"></div></div>
</div>

<div class="ui-sheet" id="sh-act" hidden role="dialog" aria-labelledby="ac-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span style="width:60px"></span><h2 id="ac-t"></h2><button class="ui-navbtn" type="button" data-close="sh-act" style="font-weight:600">Done</button></div>
  <div class="ui-sheet-body"><div id="ac-body"></div></div>
</div>

<div class="ui-sheet" id="sh-goal" hidden role="dialog" aria-labelledby="gl-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-goal">Cancel</button><h2 id="gl-t">New goal</h2><button class="ui-navbtn" type="button" id="gl-save" style="font-weight:600">Save</button></div>
  <div class="ui-sheet-body"><div id="gl-body"></div></div>
</div>

<div class="ui-sheet" id="sh-pin" hidden role="dialog" aria-labelledby="pn-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-pin">Cancel</button><h2 id="pn-t">Choose a PIN</h2><span style="width:60px"></span></div>
  <div class="ui-sheet-body"><div class="jn-pin" id="pn-body"></div></div>
</div>

<div class="jn-lock" id="lock" hidden role="dialog" aria-label="Journal locked"><div class="in" id="lk-body"></div></div>

<div class="ui-sheet full" id="sh-new" hidden role="dialog" aria-label="New entry">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" id="nw-back">Cancel</button><h2 id="nw-t">New entry</h2><button class="ui-navbtn" type="button" id="nw-save" style="font-weight:600">Save</button></div>
  <div class="jn-steps" id="nw-steps">
    <div class="jn-step" id="nw-1"></div>
    <div class="jn-step" id="nw-2"></div>
  </div>
</div>

<div class="ui-sheet full" id="sh-guide" hidden role="dialog" aria-labelledby="gd-t">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-guide">Cancel</button><h2 id="gd-t">Morning pages</h2><button class="ui-navbtn" type="button" id="gd-save" style="font-weight:600">Done</button></div>
  <div class="ui-sheet-body"><div class="jn-gbody" id="gd-body"></div></div>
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

<div class="ui-sheet" id="sh-name" hidden role="dialog" aria-label="New activity">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-name">Cancel</button><h2>New activity</h2><button class="ui-navbtn" type="button" id="nm-save" style="font-weight:600">Add</button></div>
  <div class="ui-sheet-body"><div style="padding:6px var(--side) 0"><input class="ui-input" id="nm-in" maxlength="24" placeholder="Like guitar, or seeing Gran" autocomplete="off" enterkeyhint="done"></div></div>
</div>

<div class="ui-sheet full" id="sh-text" hidden role="dialog" aria-label="Copy your entries">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-text">Done</button><h2>Your entries</h2><span></span></div>
  <div class="ui-sheet-body"><div style="padding:0 var(--side)"><textarea class="ui-input" id="tx-text" rows="12" readonly style="min-height:320px;font:400 14px/20px var(--ui-font)"></textarea><button class="ui-btn block" type="button" id="tx-copy" style="height:50px;margin-top:14px">Copy</button></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'journal:v1', DAY = 864e5;
  var host = window.host || null;
  var can = function (fn) { return !!(host && typeof host[fn] === 'function'); };
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var parse = function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var today = function () { return ymd(new Date()); };
  var dayOf = function (t) { return ymd(new Date(t)); };
  var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };
  var clock = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); };
  var nice = function (t, o) { return new Date(t).toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' }); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  /* ---------- moods: 5 great, 4 good, 3 okay, 2 low, 1 rough ---------- */
  var MOODS = { 5: 'great', 4: 'good', 3: 'okay', 2: 'low', 1: 'rough' };
  var mcol = function (m) { return 'var(--m' + m + ')'; };
  var mtxt = function (m) { return 'color-mix(in oklab, var(--m' + m + ') 68%, var(--ink))'; };
  // our own faces: a round face in the mood's colour, eyes and mouth in a dark ink
  function face(m, live) {
    var ink = 'style="stroke:var(--face-ink)" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"';
    var dot = function (x) { return '<circle cx="' + x + '" cy="18" r="2.4" style="fill:var(--face-ink)"/>'; };
    var eyes = m === 5 ? '<path d="M12.5 18.6c1-1.9 3.6-1.9 4.6 0M22.9 18.6c1-1.9 3.6-1.9 4.6 0" ' + ink + '/>' : m === 1 ? '<path d="M11.6 14.8l4.8-2.2M28.4 14.8l-4.8-2.2" ' + ink + '/>' + dot(14.8).replace('cy="18"', 'cy="19"') + dot(25.2).replace('cy="18"', 'cy="19"') : dot(14.8) + dot(25.2);
    var mouth = m === 5 ? '<path d="M12.6 23.6h14.8c-.6 4.6-3.6 7.4-7.4 7.4s-6.8-2.8-7.4-7.4z" style="fill:var(--face-ink)"/><path d="M15.6 28.2c1.2 1 2.6 1.5 4.4 1.5s3.2-.5 4.4-1.5" fill="none" style="stroke:#ff8a8a" stroke-width="2" stroke-linecap="round" opacity=".9"/>'
      : m === 4 ? '<path d="M13.6 24.4c3.4 4 9.4 4 12.8 0" ' + ink + '/>'
      : m === 3 ? '<path d="M14.4 26h11.2" ' + ink + '/>'
      : m === 2 ? '<path d="M14.2 27.6c3.2-2.8 8.4-2.8 11.6 0" ' + ink + '/>'
      : '<path d="M13.4 28.4c3.6-4 9.6-4 13.2 0" ' + ink + '/><path d="M28.6 21.4c1.4 2.2 1.6 3.6.6 4.4-.9.6-2-.2-1.9-1.4.1-1 .6-2 1.3-3z" style="fill:#7fc3ff"/>';
    return '<svg class="jn-face" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" style="fill:' + mcol(m) + '"/><circle cx="14" cy="11" r="7" fill="#fff" opacity=".13"/>' + (live ? '<g class="ui-blink" style="animation-delay:-' + (m * 1.3).toFixed(1) + 's">' + eyes + '</g>' : eyes) + mouth + '</svg>';
  }
  function faceRow(sel, attr, big, live) {
    return '<div class="jn-faces' + (big ? ' jn-big' : '') + '">' + [5, 4, 3, 2, 1].map(function (m) { return '<button type="button" class="jn-fbtn' + (sel === m ? ' on' : '') + '" ' + attr + '="' + m + '" aria-label="' + MOODS[m] + '"><span class="f">' + face(m, big || live) + '</span><b>' + MOODS[m] + '</b></button>'; }).join('') + '</div>';
  }

  /* ---------- activities, in groups ---------- */
  var GROUPS = [
    ['social', 'Social', [['family', 'Family', 'people'], ['friends', 'Friends', 'chat'], ['date', 'Date', 'heart'], ['party', 'Party', 'glass']]],
    ['health', 'Health', [['exercise', 'Exercise', 'dumbbell'], ['walk', 'Walk', 'walk'], ['ate_well', 'Ate well', 'leaf'], ['water', 'Water', 'drop']]],
    ['sleep', 'Sleep', [['slept_well', 'Slept well', 'moon'], ['slept_badly', 'Slept badly', 'bed'], ['nap', 'Nap', 'clock']]],
    ['hobbies', 'Hobbies', [['reading', 'Reading', 'book'], ['gaming', 'Gaming', 'game'], ['tv', 'Films and TV', 'tv'], ['music', 'Music', 'music'], ['creative', 'Creative', 'pen']]],
    ['work', 'Work and study', [['work', 'Work', 'briefcase'], ['study', 'Study', 'learn'], ['done', 'Got things done', 'check'], ['chores', 'Chores', 'home']]],
    ['out', 'Out and about', [['travel', 'Travel', 'luggage'], ['shopping', 'Shopping', 'cart'], ['nature', 'Nature', 'tree'], ['coffee', 'Coffee', 'cup']]],
    ['weather', 'Weather', [['sunny', 'Sunny', 'sun'], ['cloudy', 'Cloudy', 'cloud'], ['rainy', 'Rainy', 'umbrella'], ['cold', 'Cold', 'snow']]]
  ];
  var FEELS = [['happy', 'Happy'], ['calm', 'Calm'], ['grateful', 'Grateful'], ['excited', 'Excited'], ['proud', 'Proud'], ['loved', 'Loved'], ['hopeful', 'Hopeful'], ['content', 'Content'], ['relieved', 'Relieved'], ['inspired', 'Inspired'], ['tired', 'Tired'], ['bored', 'Bored'], ['anxious', 'Anxious'], ['nervous', 'Nervous'], ['stressed', 'Stressed'], ['overwhelmed', 'Overwhelmed'], ['frustrated', 'Frustrated'], ['sad', 'Sad'], ['angry', 'Angry'], ['lonely', 'Lonely']];
  var ACT = {}; GROUPS.forEach(function (g) { g[2].forEach(function (a) { ACT[a[0]] = { id: a[0], name: a[1], ic: a[2], g: g[0] }; }); });
  var FEEL = {}; FEELS.forEach(function (f) { FEEL[f[0]] = f[1]; });

  /* ---------- what is kept ---------- */
  var S = null;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  var fresh = !S || typeof S !== 'object' || !Array.isArray(S.entries);
  if (fresh) S = {};
  S.entries = Array.isArray(S.entries) ? S.entries.filter(function (e) { return e && e.at; }) : [];
  S.mine = Array.isArray(S.mine) ? S.mine : [];
  S.hidden = Array.isArray(S.hidden) ? S.hidden : [];
  S.opt = Object.assign({ guide: true, prompt: true }, S.opt || {});
  S.goals = Array.isArray(S.goals) ? S.goals : []; S.lock = typeof S.lock === 'string' ? S.lock : '';
  // With a PIN on, the phone may put a plain cover over this app among the open ones (22 December 2026): it takes its picture as the app
  // is left, before a page can draw its lock. Said as the app opens and when the PIN goes on or off, where the phone can hear it.
  var covered = false;
  function tellCover() { var on = !!S.lock && UI.on('lock'); if (on === covered || !window.host || typeof window.host.cover !== 'function') return; covered = on; window.host.cover(on); }
  var save = function () { UI.store.set(KEY, S); tellCover(); };
  var actOf = function (id) { return ACT[id] || S.mine.filter(function (a) { return a.id === id; })[0] || { id: id, name: String(id).replace(/_/g, ' '), ic: 'star', g: 'mine' }; };
  var sorted = function () { return S.entries.slice().sort(function (a, b) { return b.at - a.at; }); };
  var moodEntries = function () { return S.entries.filter(function (e) { return e.mood >= 1 && e.mood <= 5; }); };

  /* ---------- days, and how many in a row ---------- */
  function byDay() { var o = {}; S.entries.forEach(function (e) { var k = dayOf(e.at); (o[k] = o[k] || []).push(e); }); return o; }
  function dayMood(list) { var m = list.filter(function (e) { return e.mood; }); if (!m.length) return 0; return m.reduce(function (a, e) { return a + e.mood; }, 0) / m.length; }
  // days in a row with anything written; the kit gives one missed day a week a freeze (22 December 2026)
  function run() { return UI.streak(Object.keys(byDay())); }

  /* ---------- drawings (our own) ---------- */
  var ART = {
    sun: '<svg class="art" viewBox="0 0 86 86" aria-hidden="true"><circle cx="56" cy="56" r="19" fill="#fff" opacity=".9"/><g stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M56 29v-5M29 56h-5M36.9 36.9l-3.5-3.5M75.1 36.9l3.5-3.5M36.9 75.1l-3.5 3.5"/></g></svg>',
    moon: '<svg class="art" viewBox="0 0 86 86" aria-hidden="true"><path d="M60 26a24 24 0 1 0 14 40 26 26 0 0 1-14-40z" fill="#fff" opacity=".92"/><g fill="#fff"><circle cx="24" cy="30" r="2" opacity=".7"/><circle cx="36" cy="18" r="1.5" opacity=".6"/><circle cx="18" cy="52" r="1.6" opacity=".5"/></g></svg>',
    week: '<svg class="art" viewBox="0 0 86 86" aria-hidden="true"><rect x="24" y="22" width="50" height="48" rx="9" fill="#fff" opacity=".92"/><rect x="24" y="22" width="50" height="13" rx="6.5" fill="#fff"/><g fill="#1b8a62" opacity=".28"><rect x="31" y="41" width="9" height="8" rx="2"/><rect x="44.5" y="41" width="9" height="8" rx="2"/><rect x="58" y="41" width="9" height="8" rx="2"/><rect x="31" y="53" width="9" height="8" rx="2"/><rect x="44.5" y="53" width="9" height="8" rx="2"/></g><path d="M58.5 57l3.4 3.4 6.4-7.4" fill="none" stroke="#1b8a62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    book: '<svg class="art" viewBox="0 0 132 104" aria-hidden="true"><path d="M14 22c16-6 34-6 50 4v68c-16-10-34-10-50-4z" style="fill:var(--fill)"/><path d="M118 22c-16-6-34-6-50 4v68c16-10 34-10 50-4z" style="fill:var(--fill2)"/><g style="stroke:var(--surface)" stroke-width="3" stroke-linecap="round"><path d="M24 38c10-3 20-3 30 2M24 50c10-3 20-3 30 2M24 62c10-3 20-3 30 2M78 40c10-5 20-5 30-2M78 52c10-5 20-5 30-2"/></g><g transform="translate(88 56)"><circle r="16" style="fill:var(--m4)"/><circle cx="-5" cy="-3" r="2" style="fill:var(--face-ink)"/><circle cx="5" cy="-3" r="2" style="fill:var(--face-ink)"/><path d="M-6 4c3.4 4 8.6 4 12 0" fill="none" style="stroke:var(--face-ink)" stroke-width="2.4" stroke-linecap="round"/></g></svg>'
  };

  /* ---------- morning and evening pages, and a line for each day ---------- */
  var GUIDE = {
    am: { t: 'Morning pages', q: [['grat', 'I\\'m grateful for', 3, 'A person, a thing, a small moment'], ['great', 'What would make today great?', 3, 'Something you can actually do today'], ['aff', 'Today I am', 1, 'Patient, brave, ready…']] },
    pm: { t: 'Evening pages', q: [['good', 'Good things that happened today', 3, 'However small'], ['better', 'What would have made today better?', 1, ''], ['learn', 'Something I learned', 1, '']] },
    wk: { t: 'Weekly review', q: [['best', 'The best moment of my week', 1, 'A time you felt good'], ['proud', 'Something I\\'m proud of', 1, 'However small'], ['hard', 'What was hard', 1, ''], ['next', 'Next week I want to', 2, 'One thing at a time']] }
  };
  var LINES = ['Small steps still move you forward.', 'You don\\'t have to feel ready to start.', 'Notice one good thing, then another.', 'Rest is part of the work.', 'Be as kind to yourself as you are to your friends.', 'A slow day is still a day lived.', 'What you do every day matters more than what you do once.', 'You can begin again at any moment.', 'Hard days end. So do good ones: enjoy them.', 'Say thank you for something today.', 'Done is better than perfect.', 'Look after the next hour, not the whole week.', 'Your feelings are information, not instructions.', 'Some days you just get through. That counts.'];
  var lineOf = function (k) { var n = 0; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) >>> 0; return LINES[n % LINES.length]; };
  var guidedOn = function (k, part) { return S.entries.some(function (e) { return e.kind === 'guided' && e.part === part && dayOf(e.at) === k; }); };
  var weekStart = function (k) { var d = parse(k || today()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return ymd(d); };
  var weekDone = function () { var w = weekStart(); return S.entries.filter(function (e) { return e.kind === 'guided' && e.part === 'wk' && dayOf(e.at) >= w; })[0] || null; };
  // a question a day to write about (our own words)
  var PROMPTS = ['What made you smile today?', 'What are you looking forward to?', 'Who made your week better, and how?', 'What would you tell yourself a year ago?', 'What is something small you\\'re grateful for right now?', 'What gave you energy today, and what drained it?', 'Describe a place where you feel calm.', 'What is a worry you could put down for now?', 'What did you learn about yourself this week?', 'What are three things you did well today?',
    'What do you want to remember about today?', 'When did you last feel proud of yourself?', 'What would make tomorrow a little easier?', 'What habit would you like to build, and why?', 'Which song matches your mood today, and why?', 'What are you putting off, and what is one small step towards it?', 'What does a good day look like for you?', 'Who could you thank this week?', 'What surprised you recently?', 'What would you like to say no to?',
    'What helps you when you feel low?', 'Write about a happy memory from when you were younger.', 'What are you curious about at the moment?', 'What made today different from yesterday?', 'What would you do with a free afternoon?', 'What have you changed your mind about?', 'What do you need more of right now?', 'What kind thing did you do for someone lately?', 'What kind thing did someone do for you?', 'What did your body need today?',
    'What made you laugh recently?', 'Describe your perfect weekend.', 'What goal excites you right now?', 'What are you proud of finishing?', 'Where did you notice something beautiful today?', 'What would you like to get better at?', 'What does rest look like for you?', 'What do you love about where you live?', 'Write a letter to yourself to read in a year.', 'What is one thing you would do if you weren\\'t afraid?'];
  var PQ = 0;
  var promptOf = function (k, n) { var h = 0; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return PROMPTS[(h + n) % PROMPTS.length]; };
  var wordCount = function (t) { t = String(t || '').trim(); return t ? t.split(/\\s+/).length : 0; };
  function wordsOf(e) { if (e.kind === 'write') return wordCount(e.title) + wordCount(e.text); if (e.kind === 'guided') { var a = e.a || {}, n = 0; Object.keys(a).forEach(function (k) { (a[k] || []).forEach(function (x) { n += wordCount(x); }); }); return n; } return wordCount(e.note); }
  var photosOf = function (e) { return Array.isArray(e.photos) ? e.photos.filter(Boolean) : e.photo ? [e.photo] : []; };
  function photoGrid(list, cls) { if (!list.length) return ''; var l = list.slice(0, 4); return '<div class="' + cls + ' n' + l.length + '">' + l.map(function (p) { return '<img src="' + esc(p) + '" alt="" loading="lazy">'; }).join('') + '</div>'; }
  var whenOf = function (t) { var k = dayOf(t), d = Math.round((parse(today()) - parse(k)) / DAY); return (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : nice(t, { weekday: 'short', day: 'numeric', month: 'short' })) + ', ' + clock(t); };
  var firstLine = function (t) { var l = String(t || '').trim().split('\\n')[0]; return l.length > 60 ? l.slice(0, 57).trim() + '\\u2026' : l; };
  var restOf = function (t) { t = String(t || '').trim(); var l = t.split('\\n')[0], i = t.indexOf('\\n'); if (l.length > 60) return t; return i > 0 ? t.slice(i + 1).trim() : ''; };
  function flatGuided(e) { var a = e.a || {}, out = []; Object.keys(a).forEach(function (k) { (a[k] || []).forEach(function (x) { if (x) out.push(x); }); }); return out.join(', '); }
  var LOCK = '<svg class="ui-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.5"/></svg>';

  /* ---------- Entries ---------- */
  var shownN = 40;
  function renderEntries() {
    $$('[data-appname]').forEach(function (el) { el.textContent = document.title || 'Journal'; });
    var t = today(), r = run(), todays = S.entries.filter(function (e) { return dayOf(e.at) === t && e.mood; });
    $('#ask').innerHTML = '<h2>' + (todays.length ? 'How are you now?' : 'How are you?') + '</h2><p>' + esc(nice(Date.now())) + '</p>' + faceRow(0, 'data-quick', false, true) + (r.total ? '<button type="button" class="jn-run" id="streak"><span id="run-dots"></span>' + (r.n ? '<span class="n">' + icon('flame') + plural(r.n, 'day') + '</span>' : '') + '</button>' : '');
    if (r.total) { UI.dots($('#run-dots'), r, { icon: 'flame' }); $('#streak').onclick = function () { renderStats(); UI.show('st'); }; }
    $$('#ask [data-quick]').forEach(function (b) { b.onclick = function () { openEntry(null, +b.getAttribute('data-quick')); }; });
    if (S.opt.guide) {
      var amDone = guidedOn(t, 'am'), pmDone = guidedOn(t, 'pm'), wd = weekDone(), wday = new Date().getDay(), showWk = !!wd || wday === 0 || wday === 6;
      $('#guide').hidden = false;
      $('#guide').innerHTML = '<button type="button" class="jn-gcard am" data-guide="am">' + ART.sun + '<small>Start your day</small><b>Morning pages</b><span class="st">' + (amDone ? icon('done') + 'Done' : '3 prompts') + '</span></button>' +
        '<button type="button" class="jn-gcard pm" data-guide="pm">' + ART.moon + '<small>End your day</small><b>Evening pages</b><span class="st">' + (pmDone ? icon('done') + 'Done' : '3 prompts') + '</span></button>' +
        (showWk ? '<button type="button" class="jn-gcard wk" data-guide="wk">' + ART.week + '<small>Look back on your week</small><b>Weekly review</b><span class="st">' + (wd ? icon('done') + 'Done' : '4 prompts') + '</span></button>' : '');
      $$('#guide [data-guide]').forEach(function (b) { b.onclick = function () { var part = b.getAttribute('data-guide'), e = part === 'wk' ? weekDone() : S.entries.filter(function (x) { return x.kind === 'guided' && x.part === part && dayOf(x.at) === t; })[0]; openGuide(part, e || null); }; });
    } else { $('#guide').hidden = true; $('#guide').innerHTML = ''; }
    renderPrompt(); renderOTD();
    var L = sorted();
    if (!L.length) { $('#entries').innerHTML = '<div class="jn-empty">' + ART.book + '<h3>Your first entry</h3><p>Tap how you feel above. It takes five seconds, and over time you\\'ll see what makes your good days good.</p></div>'; return; }
    var h = '', last = '';
    L.slice(0, shownN).forEach(function (e) {
      var k = dayOf(e.at);
      if (k !== last) {
        if (last) h += '</div>';
        last = k;
        var d = Math.round((parse(t) - parse(k)) / DAY), lbl = d === 0 ? 'Today' : d === 1 ? 'Yesterday' : nice(e.at, { weekday: 'long', day: 'numeric', month: 'long' });
        h += '<div class="jn-day"><h3>' + esc(lbl) + '</h3>' + (d <= 1 ? '<span>' + esc(nice(e.at, { day: 'numeric', month: 'long' })) + '</span>' : '') + '</div><div class="jn-list">';
      }
      h += entryCard(e);
    });
    h += '</div>';
    if (L.length > shownN) h += '<button class="ui-btn gray jn-moreb" type="button" id="more-en">Show older entries</button>';
    $('#entries').innerHTML = h;
    wireCards($('#entries'));
    var mb = $('#more-en'); if (mb) mb.onclick = function () { shownN += 40; renderEntries(); };
  }
  function renderPrompt() {
    var el = $('#prompt'); if (!S.opt.prompt) { el.innerHTML = ''; return; }
    var q = promptOf(today(), PQ);
    el.innerHTML = '<div class="jn-card jn-prompt"><small>' + icon('pen') + 'Today\\'s question</small><p>' + esc(q) + '</p><div class="bt"><button class="ui-btn sm" type="button" id="pr-write">Answer it</button><button class="ui-btn gray sm" type="button" id="pr-other">' + icon('shuffle', 'sm') + ' Another</button><button class="ui-btn plain sm" type="button" id="pr-free">Write freely</button></div></div>';
    $('#pr-write').onclick = function () { openWrite(null, q); };
    $('#pr-other').onclick = function () { PQ++; renderPrompt(); };
    $('#pr-free').onclick = function () { openWrite(null, ''); };
  }
  // on this day: an entry from a year, a month or a week ago
  function renderOTD() {
    var el = $('#otd'), t = parse(today()), D = byDay();
    var mk = function (y, m, d) { var x = new Date(y, m, d); return x.getDate() === d ? ymd(x) : ''; };
    var tries = [[mk(t.getFullYear() - 1, t.getMonth(), t.getDate()), 'A year ago today'], [mk(t.getFullYear(), t.getMonth() - 1, t.getDate()), 'A month ago today'], [ymd(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 7)), 'A week ago today']];
    var hit = null;
    tries.forEach(function (x) { if (hit || !x[0]) return; var l = (D[x[0]] || []).slice().sort(function (a, b) { return (wordsOf(b) - wordsOf(a)) || (b.at - a.at); }); if (l.length) hit = { e: l[0], lbl: x[1] }; });
    if (!hit) { el.innerHTML = ''; return; }
    var e = hit.e, txt = e.kind === 'write' ? (e.title ? e.title + '. ' : '') + (e.text || '') : e.kind === 'guided' ? flatGuided(e) : e.note || '';
    var sub = nice(e.at, { day: 'numeric', month: 'long' }) + ((e.acts || []).length ? ' \\u00b7 ' + e.acts.slice(0, 3).map(function (id) { return actOf(id).name.toLowerCase(); }).join(', ') : '');
    var head = e.mood ? '<span class="f">' + face(e.mood) + '</span><span><b style="color:' + mtxt(e.mood) + '">' + MOODS[e.mood] + '</b><small>' + esc(sub) + '</small></span>'
      : '<span class="pn">' + icon(e.kind === 'guided' ? (e.part === 'pm' ? 'moon' : e.part === 'wk' ? 'calendar' : 'sun') : 'pen') + '</span><span><b>' + esc(e.kind === 'guided' ? (GUIDE[e.part] || GUIDE.am).t : e.title || 'An entry') + '</b><small>' + esc(sub) + '</small></span>';
    el.innerHTML = '<button type="button" class="jn-card jn-otd" id="otd-open"><span class="lbl">' + icon('history') + esc(hit.lbl) + '</span><span class="row">' + head + '</span>' + (txt ? '<p>' + esc(txt) + '</p>' : '') + '</button>';
    $('#otd-open').onclick = function () { openAny(e); };
  }
  function openAny(e) { if (e.kind === 'guided') openGuide(e.part, e); else if (e.kind === 'write') openWrite(e); else openEntry(e); }
  function writeCard(e) {
    var n = wordsOf(e), body = e.title ? e.text : restOf(e.text);
    return '<div class="jn-card jn-wentry" role="button" tabindex="0" data-wedit="' + e.id + '"><div class="hd"><span class="ic">' + icon('pen') + '</span><b>' + esc(e.title || firstLine(e.text) || 'Photos') + '</b><time>' + clock(e.at) + '</time></div><button type="button" class="more" data-emore="' + e.id + '" aria-label="More">' + icon('more') + '</button>' +
      (e.prompt ? '<small class="pr">' + esc(e.prompt) + '</small>' : '') + (body ? '<p class="jn-wtext">' + esc(body) + '</p>' : '') + photoGrid(photosOf(e), 'jn-wphotos') +
      '<div class="ft">' + (e.mood ? '<span class="fm">' + face(e.mood) + '</span><span style="color:' + mtxt(e.mood) + ';font-weight:600">' + MOODS[e.mood] + '</span><span>\\u00b7</span>' : '') + '<span style="text-transform:none">' + plural(n, 'word') + '</span></div></div>';
  }
  function entryCard(e) {
    if (e.kind === 'write') return writeCard(e);
    if (e.kind === 'guided') {
      var G = GUIDE[e.part] || GUIDE.am, a = e.a || {};
      var body = G.q.map(function (q) { var v = (a[q[0]] || []).filter(function (x) { return x && x.trim(); }); if (!v.length) return ''; return '<div class="jn-qa"><small>' + esc(q[1]) + '</small>' + (q[2] > 1 ? '<ol>' + v.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '<p>' + esc(v[0]) + '</p>') + '</div>'; }).join('');
      return '<div class="jn-card jn-gentry"><div class="hd"><span class="ic ' + e.part + '">' + icon(e.part === 'am' ? 'sun' : e.part === 'wk' ? 'calendar' : 'moon') + '</span><b>' + esc(G.t) + '</b><time>' + clock(e.at) + '</time><button type="button" class="more" data-emore="' + e.id + '" aria-label="More">' + icon('more') + '</button></div>' + (e.mood ? '<div class="jn-tags" style="margin-top:8px"><span style="color:' + mcol(e.mood) + ';font-weight:700;text-transform:capitalize">' + MOODS[e.mood] + ' day</span></div>' : '') + (body || '<p class="jn-note" style="color:var(--ink3)">Nothing written</p>') + '</div>';
    }
    var acts = (e.acts || []).map(function (id) { var a = actOf(id); return '<span>' + icon(a.ic) + esc(a.name.toLowerCase()) + '</span>'; }).join('');
    var feels = (e.feels || []).map(function (f) { return '<span>' + esc(FEEL[f] || f) + '</span>'; }).join('');
    return '<div class="jn-card jn-entry" role="button" tabindex="0" data-edit="' + e.id + '">' + (e.mood ? '<span class="f">' + face(e.mood) + '</span>' : '<span class="f jn-noface">' + icon('pen') + '</span>') + '<div><div class="hd"><b style="color:' + (e.mood ? mtxt(e.mood) : 'var(--ink)') + '">' + (e.mood ? MOODS[e.mood] : 'Note') + '</b><time>' + clock(e.at) + '</time></div>' +
      (acts ? '<div class="jn-tags">' + acts + '</div>' : '') + (feels ? '<div class="jn-feels">' + feels + '</div>' : '') +
      (e.note ? '<p class="jn-note">' + esc(e.note) + '</p>' : '') + photoGrid(photosOf(e), 'jn-photos') +
      '</div><button type="button" class="more" data-emore="' + e.id + '" aria-label="More">' + icon('more') + '</button></div>';
  }
  function wireCards(box) {
    box.querySelectorAll('[data-edit]').forEach(function (c) { c.onclick = function (ev) { if (ev.target.closest('[data-emore]')) return; var e = S.entries.filter(function (x) { return x.id === c.getAttribute('data-edit'); })[0]; if (e) openEntry(e); }; });
    box.querySelectorAll('[data-wedit]').forEach(function (c) { c.onclick = function (ev) { if (ev.target.closest('[data-emore]')) return; var e = S.entries.filter(function (x) { return x.id === c.getAttribute('data-wedit'); })[0]; if (e) openWrite(e); }; });
    box.querySelectorAll('[data-emore]').forEach(function (b) { b.onclick = function (ev) { ev.stopPropagation(); entryMenu(b.getAttribute('data-emore')); }; });
  }
  function entryMenu(id) {
    var e = S.entries.filter(function (x) { return x.id === id; })[0]; if (!e) return;
    menu(e.kind === 'guided' ? (GUIDE[e.part] || GUIDE.am).t : nice(e.at, { weekday: 'long', day: 'numeric', month: 'long' }), [
      { i: 'edit', t: 'Edit entry', on: function () { openAny(e); }, later: true },
      { i: 'delete', t: 'Delete entry', danger: true, on: function () { var at = S.entries.indexOf(e); S.entries.splice(at, 1); save(); renderAll(); UI.toast('Entry deleted', { undo: function () { S.entries.splice(at, 0, e); save(); renderAll(); } }); } }
    ]);
  }

  /* ---------- a small menu, and a yes-or-no ---------- */
  function menu(title, items) {
    $('#mn-t').textContent = title || '';
    $('#mn-list').innerHTML = items.map(function (it, i) { return '<button type="button" class="ui-row' + (it.danger ? ' danger' : '') + '" data-mi="' + i + '"><span class="ui-row-icon"' + (it.danger ? ' style="color:var(--bad)"' : '') + '>' + icon(it.i) + '</span><span class="ui-row-main"><span class="ui-row-title">' + esc(it.t) + '</span></span></button>'; }).join('');
    $$('#mn-list [data-mi]').forEach(function (b) { b.onclick = function () { var it = items[+b.getAttribute('data-mi')]; UI.close('sh-menu'); if (it.on) setTimeout(it.on, it.later ? 260 : 0); }; });
    UI.sheet('sh-menu');
  }
  function ask(o) {
    $('#ak-t').textContent = o.t; $('#ak-p').textContent = o.p || '';
    var ok = $('#ak-ok'); ok.textContent = o.ok; ok.className = 'ui-btn block' + (o.danger ? ' danger' : ''); ok.style.height = '50px';
    ok.onclick = function () { UI.close('sh-ask'); if (o.onOk) setTimeout(o.onOk, 240); };
    $('#ak-no').onclick = function () { UI.close('sh-ask'); };
    UI.sheet('sh-ask');
  }

  /* ---------- writing an entry: the mood first, then what you did ---------- */
  var NW = null;
  function openEntry(e, mood) {
    NW = e ? clone(e) : { id: uid(), at: Date.now(), mood: mood || 0, acts: [], feels: [], note: '', photos: [] };
    NW.photos = photosOf(NW); delete NW.photo;
    NW._edit = !!e; NW._open = {};
    $('#nw-t').textContent = e ? 'Edit entry' : 'New entry';
    renderMood(); renderActs();
    var steps = $('#nw-steps'); steps.style.transition = 'none'; steps.classList.toggle('two', !!NW.mood);
    $$('#nw-steps .jn-step').forEach(function (s) { s.style.transition = 'none'; });
    void steps.offsetWidth; $$('#nw-steps .jn-step').forEach(function (s) { s.style.transition = ''; s.scrollTop = 0; });
    stepBtns();
    UI.sheet('sh-new');
  }
  function stepBtns() { var two = $('#nw-steps').classList.contains('two'); $('#nw-back').textContent = two && !NW._edit ? 'Back' : 'Cancel'; $('#nw-save').hidden = !two; }
  function whenText() { var k = dayOf(NW.at), d = Math.round((parse(today()) - parse(k)) / DAY); return (d === 0 ? 'Today' : d === 1 ? 'Yesterday' : nice(NW.at, { weekday: 'short', day: 'numeric', month: 'short' })) + ', ' + clock(NW.at); }
  function renderMood() {
    $('#nw-1').innerHTML = '<div class="jn-moodstep"><h2>How are you?</h2><button type="button" class="jn-when" id="nw-when">' + icon('calendar') + '<span>' + esc(whenText()) + '</span></button><div id="nw-whenbox"></div>' + faceRow(NW.mood, 'data-mood', true) + '</div>';
    $$('#nw-1 [data-mood]').forEach(function (b) { b.onclick = function () { NW.mood = +b.getAttribute('data-mood'); $$('#nw-1 [data-mood]').forEach(function (c) { c.classList.toggle('on', c === b); }); renderActs(); setTimeout(function () { $('#nw-steps').classList.add('two'); stepBtns(); }, 160); }; });
    $('#nw-when').onclick = function () {
      var box = $('#nw-whenbox'); if (box.innerHTML) { box.innerHTML = ''; return; }
      var d = new Date(NW.at);
      box.innerHTML = '<div class="jn-whenbox"><input type="date" id="nw-d" max="' + today() + '" value="' + dayOf(NW.at) + '" aria-label="Day"><input type="time" id="nw-tm" value="' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '" aria-label="Time"></div>';
      var set = function () { var dv = $('#nw-d').value, tv = $('#nw-tm').value; if (!dv) return; var p = dv.split('-'), q = (tv || '12:00').split(':'); var t = new Date(+p[0], +p[1] - 1, +p[2], +q[0] || 0, +q[1] || 0).getTime(); if (t > Date.now() + 60e3) t = Date.now(); NW.at = t; $('#nw-when span').textContent = whenText(); };
      $('#nw-d').onchange = set; $('#nw-tm').onchange = set;
    };
  }
  function renderActs() {
    if (!NW) return;
    var hide = S.hidden, h = '<div class="jn-acthead">' + (NW.mood ? '<span class="f">' + face(NW.mood) + '</span><span><b style="color:' + mtxt(NW.mood) + '">' + MOODS[NW.mood] + '</b><small>' + esc(whenText()) + '</small></span><button type="button" class="ui-btn gray sm" id="nw-mood">Change</button>' : '') + '</div>';
    h += '<div class="jn-card jn-group"><h4>Feelings<span>' + (NW.feels.length ? NW.feels.length + ' chosen' : 'Tap all that fit') + '</span></h4><div class="ui-chips">' + FEELS.map(function (f) { return '<button type="button" class="ui-chip' + (NW.feels.indexOf(f[0]) >= 0 ? ' on' : '') + '" data-feel="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div></div>';
    var groups = GROUPS.map(function (g) { return [g[0], g[1], g[2].map(function (a) { return a[0]; })]; });
    if (S.mine.length) groups.unshift(['mine', 'Yours', S.mine.map(function (a) { return a.id; })]);
    groups.forEach(function (g) {
      var ids = g[2].filter(function (id) { return hide.indexOf(id) < 0; }); if (!ids.length && g[0] !== 'mine') return;
      h += '<div class="jn-card jn-group"><h4>' + esc(g[1]) + '</h4><div class="jn-acts">' + ids.map(function (id) { var a = actOf(id); return '<button type="button" class="jn-act' + (NW.acts.indexOf(id) >= 0 ? ' on' : '') + '" data-act="' + esc(id) + '" aria-pressed="' + (NW.acts.indexOf(id) >= 0) + '"><span class="ic">' + icon(a.ic) + '</span><b>' + esc(a.name) + '</b></button>'; }).join('') + '</div></div>';
    });
    h += '<div style="padding:8px var(--side) 0"><button type="button" class="ui-btn tinted sm" id="nw-addact">' + icon('add', 'sm') + ' Add an activity</button></div>';
    h += '<div class="jn-card jn-notebox"><small>' + esc(lineOf(dayOf(NW.at) + 'q')) + '</small><textarea id="nw-note" rows="4" maxlength="5000" placeholder="Write about your day…">' + esc(NW.note || '') + '</textarea>' +
      (can('photo') ? '<div class="jn-wphotobar">' + NW.photos.map(function (p, i) { return '<span class="th"><img src="' + esc(p) + '" alt="Photo ' + (i + 1) + '"><button type="button" data-nwx="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + icon('close') + '</button></span>'; }).join('') + (NW.photos.length < 4 ? '<button type="button" class="add" id="nw-photo">' + icon('camera') + '<span>Photo</span></button>' : '') + '</div>' : '') + '</div>';
    h += '<div class="jn-savebar"><button class="ui-btn" type="button" id="nw-save2">Save</button></div>';
    $('#nw-2').innerHTML = h;
    var mb = $('#nw-mood'); if (mb) mb.onclick = function () { $('#nw-steps').classList.remove('two'); stepBtns(); };
    $$('#nw-2 [data-feel]').forEach(function (b) { b.onclick = function () { var f = b.getAttribute('data-feel'), k = NW.feels.indexOf(f); if (k >= 0) NW.feels.splice(k, 1); else NW.feels.push(f); b.classList.toggle('on', k < 0); b.closest('.jn-group').querySelector('h4 span').textContent = NW.feels.length ? NW.feels.length + ' chosen' : 'Tap all that fit'; }; });
    $$('#nw-2 [data-act]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-act'), k = NW.acts.indexOf(id); if (k >= 0) NW.acts.splice(k, 1); else NW.acts.push(id); b.classList.toggle('on', k < 0); b.setAttribute('aria-pressed', String(k < 0)); }; });
    $('#nw-note').oninput = function () { NW.note = this.value; };
    $('#nw-addact').onclick = function () { newActivity(function (id) { NW.acts.push(id); renderActs(); }); };
    var ph = $('#nw-photo'); if (ph) ph.onclick = async function () { try { var p = await host.photo(); if (p && p.thumb) { NW.photos.push(p.thumb); renderActs(); } } catch (e) { UI.toast('That photo didn\\'t work'); } };
    $$('#nw-2 [data-nwx]').forEach(function (b) { b.onclick = function () { NW.photos.splice(+b.getAttribute('data-nwx'), 1); renderActs(); }; });
    $('#nw-save2').onclick = saveEntry;
  }
  $('#nw-back').onclick = function () {
    if ($('#nw-steps').classList.contains('two') && !NW._edit) { $('#nw-steps').classList.remove('two'); stepBtns(); return; }
    UI.close('sh-new');
  };
  $('#nw-save').onclick = saveEntry;
  function saveEntry() {
    if (!NW || !NW.mood) return;
    var e = { id: NW.id, at: NW.at, mood: NW.mood, acts: NW.acts.slice(), feels: NW.feels.slice(), note: (NW.note || '').trim(), photos: (NW.photos || []).slice(0, 4) };
    var at = -1; S.entries.forEach(function (x, i) { if (x.id === e.id) at = i; });
    var first = !S.entries.length, was = run();
    if (at >= 0) S.entries[at] = e; else S.entries.push(e);
    save(); UI.close('sh-new'); renderAll();
    var r = run();
    UI.toast(at >= 0 ? 'Entry updated' : first ? 'Your first entry. See you tomorrow.' : r.n > 1 ? 'Saved. ' + r.n + ' days in a row.' : 'Saved');
    if (at < 0) UI.milestone(was, r, { icon: 'flame' });
  }
  var NA = null;
  function newActivity(done) { NA = done; $('#nm-in').value = ''; UI.sheet('sh-name'); setTimeout(function () { $('#nm-in').focus(); }, 380); }
  $('#nm-save').onclick = function () {
    var name = ($('#nm-in').value || '').trim().slice(0, 24); if (!name) { UI.need('#nm-in'); return; }
    var hit = S.mine.concat(Object.keys(ACT).map(function (k) { return ACT[k]; })).filter(function (a) { return a.name.toLowerCase() === name.toLowerCase(); })[0];
    var id = hit ? hit.id : 'my_' + uid();
    if (!hit) { S.mine.push({ id: id, name: name, ic: 'star', g: 'mine' }); save(); }
    UI.close('sh-name'); if (NA) setTimeout(function () { NA(id); }, 200);
  };
  $('#nm-in').onkeydown = function (ev) { if (ev.key === 'Enter') $('#nm-save').click(); };


  /* ---------- longer writing: a title, the words, photos ---------- */
  var WR = null;
  function openWrite(e, prompt) {
    WR = e ? clone(e) : { id: uid(), at: Date.now(), kind: 'write', title: '', text: '', photos: [], mood: 0, prompt: prompt || '' };
    WR._edit = !!e; WR.photos = photosOf(WR);
    $('#wr-t').textContent = e ? 'Edit entry' : 'New entry';
    paintWrite(); UI.sheet('sh-write');
  }
  function paintWrite() {
    var h = '<div class="jn-wmeta"><button type="button" class="jn-when" id="wr-when">' + icon('calendar') + '<span>' + esc(whenOf(WR.at)) + '</span></button></div><div id="wr-whenbox"></div>';
    if (WR.prompt) h += '<div class="jn-wprompt"><small>Today\\'s question</small><p>' + esc(WR.prompt) + '</p>' + (WR._edit ? '' : '<button type="button" class="ui-btn gray sm" id="wr-other">' + icon('shuffle', 'sm') + ' Another question</button>') + '</div>';
    h += '<input class="jn-wtitle" id="wr-title" type="text" maxlength="120" placeholder="Title" value="' + esc(WR.title || '') + '" autocomplete="off" enterkeyhint="next">';
    h += '<textarea class="jn-wtextarea" id="wr-text" maxlength="20000" placeholder="' + (WR.prompt ? 'Start writing' : 'What\\'s on your mind?') + '">' + esc(WR.text || '') + '</textarea><div class="jn-wcount" id="wr-count">' + plural(wordCount(WR.text), 'word') + '</div>';
    if (can('photo')) h += '<div class="jn-wphotobar">' + WR.photos.map(function (p, i) { return '<span class="th"><img src="' + esc(p) + '" alt="Photo ' + (i + 1) + '"><button type="button" data-wrx="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + icon('close') + '</button></span>'; }).join('') + (WR.photos.length < 4 ? '<button type="button" class="add" id="wr-photo">' + icon('camera') + '<span>Photo</span></button>' : '') + '</div>';
    h += '<div class="jn-wmood"><small>How do you feel? <em>Optional</em></small>' + faceRow(WR.mood, 'data-wmood', false) + '</div><div style="height:30px"></div>';
    $('#wr-body').innerHTML = h;
    var ta = $('#wr-text'), grow = function () { ta.style.height = 'auto'; ta.style.height = Math.max(180, ta.scrollHeight) + 'px'; };
    grow();
    ta.oninput = function () { WR.text = ta.value; $('#wr-count').textContent = plural(wordCount(WR.text), 'word'); grow(); };
    $('#wr-title').oninput = function () { WR.title = this.value; };
    $('#wr-title').onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); ta.focus(); } };
    var ot = $('#wr-other'); if (ot) ot.onclick = function () { PQ++; WR.prompt = promptOf(today(), PQ); paintWrite(); };
    var ph = $('#wr-photo'); if (ph) ph.onclick = async function () { try { var p = await host.photo(); if (p && p.thumb) { WR.photos.push(p.thumb); paintWrite(); } } catch (x) { UI.toast('That photo didn\\'t work'); } };
    $$('#wr-body [data-wrx]').forEach(function (b) { b.onclick = function () { WR.photos.splice(+b.getAttribute('data-wrx'), 1); paintWrite(); }; });
    $$('#wr-body [data-wmood]').forEach(function (b) { b.onclick = function () { var m = +b.getAttribute('data-wmood'); WR.mood = WR.mood === m ? 0 : m; $$('#wr-body [data-wmood]').forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-wmood') === WR.mood); }); }; });
    $('#wr-when').onclick = function () {
      var box = $('#wr-whenbox'); if (box.innerHTML) { box.innerHTML = ''; return; }
      var d = new Date(WR.at);
      box.innerHTML = '<div class="jn-whenbox"><input type="date" id="wr-d" max="' + today() + '" value="' + dayOf(WR.at) + '" aria-label="Day"><input type="time" id="wr-tm" value="' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '" aria-label="Time"></div>';
      var set = function () { var dv = $('#wr-d').value, tv = $('#wr-tm').value; if (!dv) return; var p = dv.split('-'), q = (tv || '12:00').split(':'); var t = new Date(+p[0], +p[1] - 1, +p[2], +q[0] || 0, +q[1] || 0).getTime(); if (t > Date.now() + 60e3) t = Date.now(); WR.at = t; $('#wr-when span').textContent = whenOf(WR.at); };
      $('#wr-d').onchange = set; $('#wr-tm').onchange = set;
    };
  }
  $('#wr-save').onclick = function () {
    if (!WR) return;
    var e = { id: WR.id, at: WR.at, kind: 'write', title: (WR.title || '').trim().slice(0, 120), text: (WR.text || '').trim(), photos: WR.photos.slice(0, 4), mood: WR.mood || 0, prompt: WR.prompt || '' };
    var at = -1; S.entries.forEach(function (x, i) { if (x.id === e.id) at = i; });
    if (!e.title && !e.text && !e.photos.length) { if (at >= 0) { S.entries.splice(at, 1); save(); renderAll(); } UI.close('sh-write'); return; }
    var was = run();
    if (at >= 0) S.entries[at] = e; else S.entries.push(e);
    save(); UI.close('sh-write'); renderAll();
    var r = run(); UI.toast(at >= 0 ? 'Entry updated' : 'Saved, ' + plural(wordsOf(e), 'word') + (r.n > 1 ? '. ' + r.n + ' days in a row.' : '.'));
    if (at < 0) UI.milestone(was, r, { icon: 'flame' });
  };

  /* ---------- search every entry ---------- */
  var FD = { q: '', m: 0 };
  function haystack(e) {
    var t = [e.note, e.title, e.text, e.prompt].concat((e.acts || []).map(function (id) { return actOf(id).name; }), (e.feels || []).map(function (f) { return FEEL[f] || f; }));
    if (e.kind === 'guided') t.push((GUIDE[e.part] || GUIDE.am).t, flatGuided(e));
    if (e.mood) t.push(MOODS[e.mood]);
    return t.filter(Boolean).join(' \\n ').toLowerCase();
  }
  function renderFind() {
    $('#fd-moods').innerHTML = '<button type="button" class="ui-chip' + (!FD.m ? ' on' : '') + '" data-fm="0" aria-pressed="' + !FD.m + '">Any mood</button>' + [5, 4, 3, 2, 1].map(function (m) { return '<button type="button" class="jn-fmood' + (FD.m === m ? ' on' : '') + '" data-fm="' + m + '" aria-pressed="' + (FD.m === m) + '" aria-label="' + MOODS[m] + '">' + face(m) + '</button>'; }).join('');
    $$('#fd-moods [data-fm]').forEach(function (b) { b.onclick = function () { FD.m = +b.getAttribute('data-fm'); renderFind(); }; });
    var q = FD.q.trim().toLowerCase(), res = $('#fd-res');
    if (!q && !FD.m) {
      var cnt = {}; S.entries.forEach(function (e) { (e.acts || []).forEach(function (id) { cnt[id] = (cnt[id] || 0) + 1; }); });
      var top = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 8);
      var recent = sorted().slice(0, 6);
      res.innerHTML = '<p class="jn-pnote">Search everything you\\'ve written, what you did and how you felt.</p>' + (top.length ? '<div class="jn-fsugg">' + top.map(function (id) { var a = actOf(id); return '<button type="button" class="ui-chip" data-fs="' + esc(a.name) + '">' + icon(a.ic, 'sm') + esc(a.name) + '</button>'; }).join('') + '</div>' : '') +
        (recent.length ? '<div class="jn-h"><h2>Latest entries</h2></div><div class="jn-list">' + recent.map(entryCard).join('') + '</div>' : '');
      $$('#fd-res [data-fs]').forEach(function (b) { b.onclick = function () { FD.q = b.getAttribute('data-fs'); $('#fd-q').value = FD.q; renderFind(); }; });
      wireCards(res);
      return;
    }
    var list = sorted().filter(function (e) { return (!FD.m || e.mood === FD.m) && (!q || haystack(e).indexOf(q) >= 0); });
    res.innerHTML = list.length ? '<div class="jn-fcount">' + plural(list.length, 'entry', 'entries') + '</div><div class="jn-list">' + list.slice(0, 60).map(entryCard).join('') + '</div>' + (list.length > 60 ? '<p class="jn-pnote">The latest 60 of ' + list.length + '.</p>' : '') : '<p class="jn-pnote">Nothing found' + (q ? ' for \\u201c' + esc(FD.q.trim()) + '\\u201d' : '') + '.</p>';
    wireCards(res);
  }
  $('#fd-q').oninput = function () { FD.q = this.value; renderFind(); };
  $('#open-find').onclick = function () { renderFind(); UI.push('find'); };

  /* ---------- goals: an activity, so many times a week ---------- */
  var weekKeys = function (back) { var w = parse(weekStart()); w.setDate(w.getDate() - 7 * (back || 0)); var out = []; for (var i = 0; i < 7; i++) { var d = new Date(w); d.setDate(w.getDate() + i); out.push(ymd(d)); } return out; };
  function timesIn(act, keys) { var D = byDay(); return keys.filter(function (k) { return (D[k] || []).some(function (e) { return (e.acts || []).indexOf(act) >= 0; }); }).length; }
  function goalRun(g) { var n = 0, w = timesIn(g.act, weekKeys(0)) >= g.per ? 0 : 1; while (n < 104 && timesIn(g.act, weekKeys(w)) >= g.per) { n++; w++; } return n; }
  function ring(n, per) { var C = 2 * Math.PI * 20, f = Math.min(1, n / per); return '<svg class="rg" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="none" style="stroke:var(--fill)" stroke-width="5"/>' + (f ? '<circle cx="24" cy="24" r="20" fill="none" style="stroke:' + (f >= 1 ? 'var(--good)' : 'var(--accent)') + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 24 24)"/>' : '') + '</svg>'; }
  function renderGoals() {
    var el = $('#st-goals'), wk = weekKeys(0);
    $('#st-goal-add').hidden = !S.goals.length || S.goals.length >= 6;
    if (!S.goals.length) { el.innerHTML = '<div class="jn-card jn-goalempty"><b>Set a goal</b><p>Pick something you want to do more, like walking or reading, and how many times a week. Each day you log it counts.</p><button class="ui-btn sm" type="button" id="st-goal-first">' + icon('target', 'sm') + ' New goal</button></div>'; $('#st-goal-first').onclick = function () { openGoal(null); }; return; }
    el.innerHTML = '<div class="jn-goals">' + S.goals.map(function (g) { var a = actOf(g.act), n = timesIn(g.act, wk), done = n >= g.per, run = goalRun(g); return '<button type="button" class="jn-card jn-goal' + (done ? ' done' : '') + '" data-goal="' + g.id + '"><span class="rgw">' + ring(n, g.per) + '<span class="ri">' + icon(a.ic) + '</span></span><span class="m"><b>' + esc(a.name) + ', ' + g.per + (g.per === 1 ? ' time' : ' times') + ' a week</b><small>' + Math.min(n, g.per) + ' of ' + g.per + ' this week' + (run > 1 ? ' \\u00b7 ' + run + ' weeks in a row' : '') + '</small></span>' + (done ? '<span class="ok">' + icon('check') + '</span>' : '<span></span>') + '</button>'; }).join('') + '</div>';
    $$('#st-goals [data-goal]').forEach(function (b) { b.onclick = function () { openGoal(S.goals.filter(function (g) { return g.id === b.getAttribute('data-goal'); })[0]); }; });
  }
  $('#st-goal-add').onclick = function () { openGoal(null); };
  var GL = null;
  function openGoal(g, act) { GL = g ? { g: g, act: g.act, per: g.per } : { g: null, act: act || '', per: 3 }; $('#gl-t').textContent = g ? 'Goal' : 'New goal'; paintGoal(); UI.sheet('sh-goal'); }
  function paintGoal() {
    var ids = [];
    GROUPS.forEach(function (gr) { if (gr[0] === 'weather') return; gr[2].forEach(function (x) { if (S.hidden.indexOf(x[0]) < 0) ids.push(x[0]); }); });
    S.mine.forEach(function (x) { ids.push(x.id); });
    $('#gl-body').innerHTML = '<div class="jn-h" style="padding-top:6px"><h2>What do you want to do more?</h2></div><div class="jn-gpick" id="gl-pick">' + ids.map(function (id) { var a = actOf(id), on = GL.act === id; return '<button type="button" class="ui-chip' + (on ? ' on' : '') + '" data-gact="' + esc(id) + '" aria-pressed="' + on + '">' + icon(a.ic, 'sm') + esc(a.name) + '</button>'; }).join('') + '</div>' +
      '<div class="jn-h"><h2>How often?</h2></div><div class="jn-gper"><span>Times a week</span><div class="ui-stepper"><button type="button" id="gl-less" aria-label="Fewer">&minus;</button><b>' + GL.per + '</b><button type="button" id="gl-more" aria-label="More">+</button></div></div>' +
      (GL.g ? '<div class="ui-pad" style="margin-top:22px"><button type="button" class="ui-btn danger block" id="gl-del">Delete goal</button></div>' : '') + '<div style="height:24px"></div>';
    $$('#gl-body [data-gact]').forEach(function (b) { b.onclick = function () { GL.act = b.getAttribute('data-gact'); paintGoal(); }; });
    $('#gl-less').disabled = GL.per <= 1; $('#gl-more').disabled = GL.per >= 7;
    $('#gl-less').onclick = function () { GL.per = Math.max(1, GL.per - 1); paintGoal(); };
    $('#gl-more').onclick = function () { GL.per = Math.min(7, GL.per + 1); paintGoal(); };
    var d = $('#gl-del'); if (d) d.onclick = function () { var g = GL.g, i = S.goals.indexOf(g); S.goals.splice(i, 1); save(); UI.close('sh-goal'); renderStats(); UI.toast('Goal deleted', { undo: function () { S.goals.splice(i, 0, g); save(); renderStats(); } }); };
  }
  $('#gl-save').onclick = function () {
    if (!GL.act) { UI.need('#gl-pick', 'Pick something to do more of.'); return; }
    if (GL.g) { GL.g.act = GL.act; GL.g.per = GL.per; }
    else { if (S.goals.length >= 6) { UI.toast('That\\'s six goals. Delete one first.'); return; } S.goals.push({ id: uid(), act: GL.act, per: GL.per, at: Date.now() }); }
    save(); UI.close('sh-goal'); renderStats();
  };

  /* ---------- what one activity does to your mood ---------- */
  function openAct(id) {
    var a = actOf(id), all = moodEntries(), withA = all.filter(function (e) { return (e.acts || []).indexOf(id) >= 0; }), without = all.filter(function (e) { return (e.acts || []).indexOf(id) < 0; });
    var avg = function (l) { return l.length ? l.reduce(function (x, e) { return x + e.mood; }, 0) / l.length : 0; }, aw = avg(withA), ao = avg(without);
    var m = new Date(SV.m.getFullYear(), SV.m.getMonth(), 1), m2 = new Date(m.getFullYear(), m.getMonth() + 1, 1), m0 = new Date(m.getFullYear(), m.getMonth() - 1, 1);
    var daysIn = function (from, to) { var d = {}; S.entries.forEach(function (e) { if (e.at >= from.getTime() && e.at < to.getTime() && (e.acts || []).indexOf(id) >= 0) d[dayOf(e.at)] = 1; }); return Object.keys(d).length; };
    var nNow = daysIn(m, m2), nBefore = daysIn(m0, m), D = byDay(), nextM = [];
    Object.keys(D).forEach(function (k) { if (D[k].some(function (e) { return (e.acts || []).indexOf(id) >= 0; })) { var v = dayMood(D[ymd(new Date(parse(k).getTime() + DAY + 7200e3))] || []); if (v) nextM.push(v); } });
    var nextAvg = nextM.length ? nextM.reduce(function (x, y) { return x + y; }, 0) / nextM.length : 0;
    var co = {}; withA.forEach(function (e) { (e.acts || []).forEach(function (x) { if (x !== id) co[x] = (co[x] || 0) + 1; }); });
    var coTop = Object.keys(co).sort(function (x, y) { return co[y] - co[x]; }).slice(0, 4), strip = '', on30 = 0;
    for (var i = 29; i >= 0; i--) { var k = ymd(new Date(Date.now() - i * DAY)), hit = (D[k] || []).some(function (e) { return (e.acts || []).indexOf(id) >= 0; }); if (hit) on30++; strip += '<i' + (hit ? ' class="on"' : '') + '></i>'; }
    var r1 = function (v) { return Math.round(v * 10) / 10; }, low = a.name.toLowerCase();
    $('#ac-t').textContent = a.name;
    var h = '<div class="jn-acth"><span class="ic">' + icon(a.ic) + '</span><span><b>' + esc(a.name) + '</b><small>' + plural(nNow, 'day') + ' in ' + m.toLocaleDateString('en-GB', { month: 'long' }) + ', ' + nBefore + ' in ' + m0.toLocaleDateString('en-GB', { month: 'long' }) + '</small></span></div>';
    if (withA.length >= 3 && without.length >= 3) {
      var dl = aw - ao, rw = Math.max(1, Math.min(5, Math.round(aw))), ro = Math.max(1, Math.min(5, Math.round(ao)));
      h += '<div class="jn-h"><h2>Your mood</h2></div><div class="jn-card jn-inf"><div><span class="f">' + face(rw) + '</span><b>' + r1(aw) + '</b><small>With ' + esc(low) + '</small></div><em>vs</em><div><span class="f">' + face(ro) + '</span><b>' + r1(ao) + '</b><small>Without</small></div></div>' +
        '<p class="jn-infp">' + (Math.abs(dl) < .15 ? 'Your mood is about the same either way.' : 'Your mood is ' + r1(Math.abs(dl)) + (dl > 0 ? ' higher' : ' lower') + ' on days with ' + esc(low) + '.') + (nextM.length >= 3 ? ' The day after, it averages ' + r1(nextAvg) + ' out of 5.' : '') + '</p>';
    } else h += '<p class="jn-infp" style="color:var(--ink2)">After a few more days with and without ' + esc(low) + ', you\\'ll see what it does to your mood.</p>';
    h += '<div class="jn-h"><h2>Last 30 days</h2><span>' + plural(on30, 'day') + '</span></div><div class="jn-strip">' + strip + '</div>';
    if (coTop.length) h += '<div class="jn-h"><h2>Often with</h2></div><div class="jn-with">' + coTop.map(function (x) { return '<span>' + icon(actOf(x).ic) + esc(actOf(x).name) + '<em>' + co[x] + '</em></span>'; }).join('') + '</div>';
    if (!S.goals.some(function (g) { return g.act === id; }) && S.goals.length < 6) h += '<div class="ui-pad" style="margin-top:22px"><button type="button" class="ui-btn block" id="ac-goal">' + icon('target', 'sm') + ' Make it a goal</button></div>';
    $('#ac-body').innerHTML = h + '<div style="height:24px"></div>';
    var gb = $('#ac-goal'); if (gb) gb.onclick = function () { UI.close('sh-act'); setTimeout(function () { openGoal(null, id); }, 280); };
    UI.sheet('sh-act');
  }

  /* ---------- a PIN lock ---------- */
  var hashPin = function (v) { var n = 5381; for (var i = 0; i < v.length; i++) n = ((n * 33) ^ v.charCodeAt(i)) >>> 0; return 'p' + n.toString(36) + v.length; };
  function padHtml(n, msg, bad) { return '<div class="dots">' + [0, 1, 2, 3].map(function (i) { return '<i' + (i < n ? ' class="on"' : '') + '></i>'; }).join('') + '</div><p class="msg' + (bad ? ' bad' : '') + '">' + esc(msg || '') + '</p><div class="keys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join('') + '<span></span><button type="button" data-k="0">0</button><button type="button" data-k="del" aria-label="Delete">' + icon('back') + '</button></div>'; }
  function wirePad(box, onKey) { box.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { onKey(b.getAttribute('data-k')); }; }); }
  var PN = null;
  function openPin() { PN = { step: 1, v: '', first: '' }; paintPin('Four numbers you\\'ll remember'); UI.sheet('sh-pin'); }
  function paintPin(msg, bad) {
    $('#pn-t').textContent = PN.step === 1 ? 'Choose a PIN' : 'Type it again';
    var box = $('#pn-body'); box.innerHTML = padHtml(PN.v.length, msg, bad); box.classList.toggle('shake', !!bad);
    wirePad(box, function (k) {
      if (k === 'del') PN.v = PN.v.slice(0, -1); else if (PN.v.length < 4) PN.v += k;
      if (PN.v.length < 4) { paintPin(PN.step === 1 ? 'Four numbers you\\'ll remember' : 'The same four numbers'); return; }
      if (PN.step === 1) { PN.first = PN.v; PN.v = ''; PN.step = 2; paintPin('The same four numbers'); return; }
      if (PN.v === PN.first) { S.lock = hashPin(PN.v); save(); UI.close('sh-pin'); renderSet(); UI.toast('Your journal now asks for your PIN'); return; }
      PN = { step: 1, v: '', first: '' }; paintPin('Those didn\\'t match. Choose one again.', true);
    });
  }
  var LK = { v: '', miss: 0 };
  function showLock() { if (!S.lock || !UI.on('lock')) return; LK = { v: '', miss: 0 }; var el = $('#lock'); el.hidden = false; el.classList.remove('out'); paintLock('Enter your PIN'); }
  function hideLock() { var el = $('#lock'); el.classList.add('out'); setTimeout(function () { el.hidden = true; }, 260); }
  function paintLock(msg, bad) {
    var box = $('#lk-body');
    box.innerHTML = '<div class="hd"><span class="lk">' + LOCK + '</span><h2>' + esc(document.title || 'Journal') + '</h2></div><div class="jn-pin' + (bad ? ' shake' : '') + '" id="lk-pad">' + padHtml(LK.v.length, msg, bad) + '</div>' + (LK.miss >= 2 ? '<button type="button" class="forgot" id="lk-forgot">Forgot your PIN?</button>' : '');
    wirePad($('#lk-pad'), function (k) {
      if (k === 'del') LK.v = LK.v.slice(0, -1); else if (LK.v.length < 4) LK.v += k;
      if (LK.v.length < 4) { paintLock('Enter your PIN'); return; }
      if (hashPin(LK.v) === S.lock) { hideLock(); return; }
      LK.v = ''; LK.miss++; paintLock('That\\'s not it. Try again.', true);
    });
    var fg = $('#lk-forgot'); if (fg) fg.onclick = function () {
      box.innerHTML = '<div class="wipe"><h2>Forgot your PIN?</h2><p>The only way back in is to delete everything in this journal and start again. This can\\'t be undone.</p><button type="button" class="ui-btn danger block" id="lk-wipe">Delete everything</button><button type="button" class="ui-btn gray block" id="lk-back">Back</button></div>';
      $('#lk-back').onclick = function () { paintLock('Enter your PIN'); };
      $('#lk-wipe').onclick = function () { S.entries = []; S.mine = []; S.hidden = []; S.goals = []; S.lock = ''; save(); hideLock(); renderAll(); };
    };
  }

  /* ---------- morning and evening pages ---------- */
  var GD = null;
  function openGuide(part, e) {
    var G = GUIDE[part];
    GD = e ? clone(e) : { id: uid(), at: Date.now(), kind: 'guided', part: part, a: {}, mood: 0 };
    GD._edit = !!e;
    $('#gd-t').textContent = G.t;
    var h = '<div class="jn-quote"><small>' + (part === 'am' ? 'For today' : part === 'wk' ? 'For the week ahead' : 'Before you sleep') + '</small>' + esc(lineOf(dayOf(GD.at) + part)) + '</div>';
    G.q.forEach(function (q) {
      var vals = GD.a[q[0]] || [];
      h += '<div class="jn-gq"><h3>' + esc(q[1]) + '</h3>' + Array.apply(null, Array(q[2])).map(function (_, i) { return '<div class="ln"><span>' + (q[2] > 1 ? i + 1 : '·') + '</span><input type="text" maxlength="200" data-q="' + q[0] + '" data-i="' + i + '" value="' + esc(vals[i] || '') + '" placeholder="' + esc(i === 0 ? q[3] : '') + '" enterkeyhint="next" autocomplete="off"></div>'; }).join('') + '</div>';
    });
    if (part === 'pm') h += '<div class="jn-gq jn-gface"><h3>How was your day?</h3>' + faceRow(GD.mood, 'data-gmood', false) + '</div>';
    h += '<div style="height:24px"></div>';
    $('#gd-body').innerHTML = h;
    $$('#gd-body input[data-q]').forEach(function (inp) {
      inp.oninput = function () { var k = inp.getAttribute('data-q'), i = +inp.getAttribute('data-i'); (GD.a[k] = GD.a[k] || [])[i] = inp.value; };
      inp.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); var all = $$('#gd-body input[data-q]'), n = all.indexOf(inp); if (all[n + 1]) all[n + 1].focus(); else inp.blur(); } };
    });
    $$('#gd-body [data-gmood]').forEach(function (b) { b.onclick = function () { var m = +b.getAttribute('data-gmood'); GD.mood = GD.mood === m ? 0 : m; $$('#gd-body [data-gmood]').forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-gmood') === GD.mood); }); }; });
    UI.sheet('sh-guide');
  }
  $('#gd-save').onclick = function () {
    if (!GD) return;
    var a = {}, any = false;
    Object.keys(GD.a).forEach(function (k) { var v = (GD.a[k] || []).map(function (x) { return (x || '').trim(); }); if (v.some(Boolean)) { a[k] = v; any = true; } });
    var at = -1; S.entries.forEach(function (x, i) { if (x.id === GD.id) at = i; });
    if (!any && !GD.mood) { if (at >= 0) { S.entries.splice(at, 1); save(); renderAll(); } UI.close('sh-guide'); return; }
    var e = { id: GD.id, at: GD.at, kind: 'guided', part: GD.part, a: a, mood: GD.mood || 0 }, was = run();
    if (at >= 0) S.entries[at] = e; else S.entries.push(e);
    save(); UI.close('sh-guide'); renderAll();
    UI.toast(GD.part === 'am' ? 'Have a good day' : GD.part === 'wk' ? 'Have a good week' : 'Sleep well');
    if (at < 0) UI.milestone(was, run(), { icon: 'flame' });
  };

  /* ---------- Calendar: a face on every day ---------- */
  var CV = { m: new Date(), sel: today() };
  function renderCal() {
    var m = new Date(CV.m.getFullYear(), CV.m.getMonth(), 1), D = byDay(), t = today();
    $('#cal-m').textContent = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var lead = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), cells = '';
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    var counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (var d = 1; d <= n; d++) {
      var k = ymd(new Date(m.getFullYear(), m.getMonth(), d)), list = D[k] || [], dm = dayMood(list), r = Math.round(dm), fut = k > t;
      if (r) counts[r]++;
      cells += '<button type="button" class="jn-cd' + (k === t ? ' today' : '') + (k === CV.sel ? ' sel' : '') + (fut ? ' fut' : '') + '" data-cd="' + k + '"' + (fut ? ' disabled' : '') + ' aria-label="' + esc(nice(parse(k).getTime())) + (r ? ', ' + MOODS[r] : '') + '">' + (r ? '<span class="f">' + face(r) + '</span>' : '<span class="e"' + (list.length ? ' style="background:var(--accent-soft)"' : '') + '></span>') + '<b>' + d + '</b></button>';
    }
    $('#cal-grid').innerHTML = '<div class="wk">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (w) { return '<span>' + w + '</span>'; }).join('') + '</div><div class="gr">' + cells + '</div>';
    $('#cal-next').disabled = m.getFullYear() === new Date().getFullYear() && m.getMonth() === new Date().getMonth();
    $('#cal-next').style.opacity = $('#cal-next').disabled ? '.3' : '';
    $('#cal-sum').innerHTML = [5, 4, 3, 2, 1].map(function (k) { return '<div><span class="f">' + face(k) + '</span>' + counts[k] + '</div>'; }).join('');
    $$('#cal-grid [data-cd]').forEach(function (b) { b.onclick = function () { CV.sel = b.getAttribute('data-cd'); renderCal(); }; });
    var sel = (D[CV.sel] || []).slice().sort(function (a, b) { return b.at - a.at; });
    var st = parse(CV.sel), lbl = nice(st.getTime(), { weekday: 'long', day: 'numeric', month: 'long' });
    $('#cal-day').innerHTML = '<div class="jn-day"><h3>' + esc(lbl) + '</h3>' + (CV.sel <= t ? '<button class="ui-btn tinted sm" type="button" id="cal-add">' + icon('add', 'sm') + ' Add</button>' : '') + '</div>' + (sel.length ? '<div class="jn-list">' + sel.map(entryCard).join('') + '</div>' : '<p class="jn-pnote">Nothing written this day.</p>');
    wireCards($('#cal-day'));
    var ad = $('#cal-add'); if (ad) ad.onclick = function () { openEntry(null, 0); if (CV.sel !== t) { var p = parse(CV.sel); p.setHours(20, 0, 0, 0); NW.at = p.getTime(); renderMood(); renderActs(); } };
  }
  $('#cal-prev').onclick = function () { CV.m = new Date(CV.m.getFullYear(), CV.m.getMonth() - 1, 1); renderCal(); };
  $('#cal-next').onclick = function () { CV.m = new Date(CV.m.getFullYear(), CV.m.getMonth() + 1, 1); renderCal(); };

  /* ---------- Stats ---------- */
  var SV = { m: new Date() };
  function renderStats() {
    var m = new Date(SV.m.getFullYear(), SV.m.getMonth(), 1), end = new Date(m.getFullYear(), m.getMonth() + 1, 1), now = new Date();
    $('#st-m').textContent = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    $('#st-next').disabled = m.getFullYear() === now.getFullYear() && m.getMonth() === now.getMonth(); $('#st-next').style.opacity = $('#st-next').disabled ? '.3' : '';
    var inM = moodEntries().filter(function (e) { return e.at >= m.getTime() && e.at < end.getTime(); });
    var avg = inM.length ? inM.reduce(function (a, e) { return a + e.mood; }, 0) / inM.length : 0, ra = Math.round(avg);
    var days = Object.keys(byDay()).filter(function (k) { var d = parse(k); return d >= m && d < end; }).length;
    var allM = S.entries.filter(function (e) { return e.at >= m.getTime() && e.at < end.getTime(); }), words = allM.reduce(function (a, e) { return a + wordsOf(e); }, 0);
    // the month's own four figures first; the last two are about every day you have written, and their words say so (22 December 2026)
    var r = run(), fig = function (l, v) { return '<div class="jn-fig"><small>' + l + '</small><b>' + v + '</b></div>'; };
    $('#st-figs').innerHTML = fig('Average mood', ra ? '<span class="f">' + face(ra) + '</span>' + MOODS[ra] : '–') + fig('Days written', days) + fig('Entries', allM.length) +
      fig('Words written', words >= 10000 ? Math.round(words / 1000) + 'k' : words.toLocaleString('en-GB')) + fig('In a row now', r.n + '<em>' + (r.n === 1 ? 'day' : 'days') + '</em>') + fig('Best run ever', r.best + '<em>' + (r.best === 1 ? 'day' : 'days') + '</em>') + (r.frozen ? '<p>' + r.note + '</p>' : '');
    renderGoals();
    $('#st-avg').textContent = inM.length ? (Math.round(avg * 10) / 10) + ' out of 5' : '';
    // the mood chart: each day's average, on a scale of faces
    var n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), D = byDay(), pts = [];
    for (var d = 1; d <= n; d++) { var k = ymd(new Date(m.getFullYear(), m.getMonth(), d)), v = dayMood((D[k] || []).filter(function (e) { return e.mood; })); if (v) pts.push([d, v]); }
    var W = 330, H = 170, L = 34, T = 10, B = 24, xs = function (d) { return L + (d - 1) / Math.max(1, n - 1) * (W - L - 8); }, ys = function (v) { return T + (5 - v) / 4 * (H - T - B); };
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mood each day this month">';
    [5, 4, 3, 2, 1].forEach(function (v) { svg += '<line x1="' + L + '" x2="' + (W - 6) + '" y1="' + ys(v) + '" y2="' + ys(v) + '" style="stroke:var(--line)" stroke-dasharray="2 4"/><g transform="translate(' + (L - 30) + ' ' + (ys(v) - 11) + ') scale(.55)">' + face(v).replace('<svg class="jn-face" viewBox="0 0 40 40" aria-hidden="true">', '').replace('</svg>', '') + '</g>'; });
    [1, 8, 15, 22, n].forEach(function (d) { svg += '<text x="' + xs(d) + '" y="' + (H - 6) + '" text-anchor="middle" style="fill:var(--ink3);font:500 10px var(--ui-font)">' + d + '</text>'; });
    if (pts.length > 1) { var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + xs(p[0]).toFixed(1) + ' ' + ys(p[1]).toFixed(1); }).join(' '); svg += '<path d="' + path + ' L' + xs(pts[pts.length - 1][0]).toFixed(1) + ' ' + (H - B) + ' L' + xs(pts[0][0]).toFixed(1) + ' ' + (H - B) + ' Z" style="fill:var(--accent)" opacity=".07"/><path d="' + path + '" fill="none" style="stroke:var(--ink3)" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>'; }
    pts.forEach(function (p) { svg += '<circle cx="' + xs(p[0]).toFixed(1) + '" cy="' + ys(p[1]).toFixed(1) + '" r="4.6" style="fill:' + mcol(Math.round(p[1])) + ';stroke:var(--surface)" stroke-width="2"/>'; });
    $('#st-chart').innerHTML = pts.length ? svg + '</svg>' : '<p class="jn-pnote" style="margin:4px 2px">Your mood each day shows here as you write.</p>';
    // mood count: half a ring, in the moods' colours
    var c = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; inM.forEach(function (e) { c[e.mood]++; });
    var tot = inM.length, R = 92, cx = 110, cy = 108, a0 = Math.PI, arcs = '';
    var pt = function (a, r) { return (cx + r * Math.cos(a)).toFixed(2) + ' ' + (cy - r * Math.sin(a)).toFixed(2); };
    if (tot) [5, 4, 3, 2, 1].forEach(function (k) { if (!c[k]) return; var a1 = a0 - Math.PI * c[k] / tot, gap = tot > c[k] ? 0.025 : 0; arcs += '<path d="M' + pt(a0 - gap, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(a1 + gap, R) + '" fill="none" style="stroke:' + mcol(k) + '" stroke-width="20" stroke-linecap="butt"/>'; a0 = a1; });
    else arcs = '<path d="M' + pt(Math.PI, R) + ' A' + R + ' ' + R + ' 0 0 1 ' + pt(0, R) + '" fill="none" style="stroke:var(--fill)" stroke-width="20"/>';
    $('#st-count').innerHTML = '<div class="jn-donut"><svg viewBox="0 0 220 120" aria-hidden="true">' + arcs + '</svg><div><b>' + tot + '</b><small>' + (tot === 1 ? 'entry' : 'entries') + '</small></div></div><div class="jn-msum" style="margin:12px 0 0">' + [5, 4, 3, 2, 1].map(function (k) { return '<div><span class="f">' + face(k) + '</span>' + c[k] + '</div>'; }).join('') + '</div>';
    // what lifts your mood: average mood with each activity, against the overall average (all time, at least three times)
    var all = moodEntries(), overall = all.length ? all.reduce(function (a, e) { return a + e.mood; }, 0) / all.length : 0, per = {};
    all.forEach(function (e) { (e.acts || []).forEach(function (id) { (per[id] = per[id] || []).push(e.mood); }); });
    var rows = Object.keys(per).filter(function (id) { return per[id].length >= 3; }).map(function (id) { var a = per[id].reduce(function (x, y) { return x + y; }, 0) / per[id].length; return { id: id, avg: a, d: a - overall, n: per[id].length }; });
    var ups = rows.filter(function (r) { return r.d > 0.15; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 4), dns = rows.filter(function (r) { return r.d < -0.15; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 2);
    var line = function (r) { var a = actOf(r.id); return '<button type="button" class="jn-lift" data-aopen="' + esc(r.id) + '"><span class="ic">' + icon(a.ic) + '</span><span><b>' + esc(a.name) + '</b><small>' + plural(r.n, 'time') + ' · mostly ' + MOODS[Math.round(r.avg)] + '</small></span><em class="' + (r.d > 0 ? 'up' : 'dn') + '">' + (r.d > 0 ? '+' : '−') + Math.abs(Math.round(r.d * 10) / 10) + '</em></button>'; };
    $('#st-lifts').innerHTML = ups.length || dns.length ? ups.map(line).join('') + dns.map(line).join('') : '<p class="jn-pnote" style="margin:8px 14px">Tap what you did when you write. After a few weeks this shows what goes with your good days.</p>';
    $$('#st-lifts [data-aopen]').forEach(function (b) { b.onclick = function () { openAct(b.getAttribute('data-aopen')); }; });
    // feelings, this month
    var fc = {}; inM.forEach(function (e) { (e.feels || []).forEach(function (f) { fc[f] = (fc[f] || 0) + 1; }); });
    var fk = Object.keys(fc).sort(function (a, b) { return fc[b] - fc[a]; }).slice(0, 10);
    $('#st-feels').innerHTML = fk.length ? fk.map(function (f) { return '<span>' + esc(FEEL[f] || f) + '<em>' + fc[f] + '</em></span>'; }).join('') : '<p class="jn-pnote" style="margin:0">Pick a feeling or two when you write, and they gather here.</p>';
    // year in pixels: every day of the year, in the colour of its mood
    var y = m.getFullYear(), px = '<div class="px"><span></span>' + ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'].map(function (x) { return '<span>' + x + '</span>'; }).join('');
    for (var dd = 1; dd <= 31; dd++) {
      px += '<span class="r">' + (dd === 1 || dd % 5 === 0 ? dd : '') + '</span>';
      for (var mo = 0; mo < 12; mo++) {
        var dt = new Date(y, mo, dd);
        if (dt.getMonth() !== mo) { px += '<i class="x"></i>'; continue; }
        var kk = ymd(dt), mv = Math.round(dayMood(D[kk] || []));
        px += '<i' + (mv ? ' style="background:' + mcol(mv) + '"' : '') + '></i>';
      }
    }
    $('#st-year').textContent = String(y);
    $('#st-pixels').innerHTML = px + '</div>';
  }
  $('#st-prev').onclick = function () { SV.m = new Date(SV.m.getFullYear(), SV.m.getMonth() - 1, 1); renderStats(); };
  $('#st-next').onclick = function () { SV.m = new Date(SV.m.getFullYear(), SV.m.getMonth() + 1, 1); renderStats(); };

  /* ---------- More ---------- */
  function renderSet() {
    var all = S.entries.length, md = moodEntries(), first = sorted().slice(-1)[0], r = run();
    $('#s-sum').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Entries</span></span><span class="ui-row-value">' + all + '</span></div><div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Days in a row</span></span><span class="ui-row-value">' + r.n + (r.best > r.n ? ' (best ' + r.best + ')' : '') + '</span></div>' + (first ? '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Writing since</span></span><span class="ui-row-value">' + esc(nice(first.at, { day: 'numeric', month: 'short', year: 'numeric' })) + '</span></div>' : '');
    $('#s-write').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Morning and evening pages</span></span><button class="ui-switch" type="button" role="switch" id="s-guide" aria-label="Morning and evening pages"></button></div><div class="ui-row" id="s-prompt-row"><span class="ui-row-main"><span class="ui-row-title">A question each day</span></span><button class="ui-switch" type="button" role="switch" id="s-prompt" aria-label="A question each day"></button></div>';
    UI.sw($('#s-guide'), !!S.opt.guide); UI.sw($('#s-prompt'), !!S.opt.prompt);
    $('#s-guide').onclick = function () { S.opt.guide = !S.opt.guide; UI.sw(this, S.opt.guide); save(); renderEntries(); };
    $('#s-prompt').onclick = function () { S.opt.prompt = !S.opt.prompt; UI.sw(this, S.opt.prompt); save(); renderEntries(); };
    $('#s-lock').innerHTML = '<div class="ui-row"><span class="ui-row-main"><span class="ui-row-title">Lock with a PIN</span></span><button class="ui-switch" type="button" role="switch" id="s-lockon" aria-label="Lock with a PIN"></button></div>' + (S.lock ? '<button class="ui-row" type="button" id="s-lockchg"><span class="ui-row-main"><span class="ui-row-title">Change your PIN</span></span>' + icon('forward', 'ui-chev') + '</button>' : '');
    UI.sw($('#s-lockon'), !!S.lock);
    $('#s-lockon').onclick = function () { if (S.lock) { var was = S.lock; S.lock = ''; save(); renderSet(); UI.toast('Your journal no longer asks for a PIN', { undo: function () { S.lock = was; save(); renderSet(); } }); } else openPin(); };
    var lc = $('#s-lockchg'); if (lc) lc.onclick = openPin;
    var groups = GROUPS.map(function (g) { return g[2].map(function (a) { return a[0]; }); }).reduce(function (a, b) { return a.concat(b); }, []);
    $('#s-acts').innerHTML = '<div class="ui-row" style="display:block;padding-top:12px;padding-bottom:14px"><span class="ui-row-sub" style="margin:0 0 10px">Tap to hide one you never use.</span><div class="ui-chips">' + groups.concat(S.mine.map(function (a) { return a.id; })).map(function (id) { var a = actOf(id); return '<button type="button" class="ui-chip' + (S.hidden.indexOf(id) < 0 ? ' on' : '') + '" data-hide="' + esc(id) + '">' + esc(a.name) + '</button>'; }).join('') + '</div></div><button class="ui-row" type="button" id="s-addact"><span class="ui-row-icon">' + icon('add') + '</span><span class="ui-row-main"><span class="ui-row-title" style="color:var(--accent)">Add an activity</span></span></button>';
    $$('#s-acts [data-hide]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-hide'), k = S.hidden.indexOf(id); if (k >= 0) S.hidden.splice(k, 1); else S.hidden.push(id); b.classList.toggle('on', k >= 0); save(); }; });
    $('#s-addact').onclick = function () { newActivity(function () { renderSet(); }); };
    $('#s-data').innerHTML = '<button class="ui-row" type="button" id="s-copy"><span class="ui-row-main"><span class="ui-row-title">Copy all your entries</span><span class="ui-row-sub">As plain text, newest first</span></span>' + icon('forward', 'ui-chev') + '</button><button class="ui-row danger" type="button" id="s-wipe"><span class="ui-row-main"><span class="ui-row-title">Delete everything</span></span></button>';
    $('#s-copy').onclick = function () {
      $('#tx-text').value = sorted().map(function (e) {
        var h = nice(e.at, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + clock(e.at);
        if (e.kind === 'write') return h + ' · ' + (e.title || 'Entry') + (e.prompt ? '\\n' + e.prompt : '') + (e.text ? '\\n' + e.text : '');
        if (e.kind === 'guided') { var G = GUIDE[e.part] || GUIDE.am; return h + ' · ' + G.t + '\\n' + G.q.map(function (q) { var v = (e.a && e.a[q[0]] || []).filter(Boolean); return v.length ? q[1] + ': ' + v.join('; ') : ''; }).filter(Boolean).join('\\n'); }
        return h + ' · ' + (MOODS[e.mood] || 'Note') + ((e.acts || []).length ? '\\n' + e.acts.map(function (id) { return actOf(id).name; }).join(', ') : '') + ((e.feels || []).length ? '\\nFelt: ' + e.feels.map(function (f) { return FEEL[f] || f; }).join(', ') : '') + (e.note ? '\\n' + e.note : '');
      }).join('\\n\\n');
      UI.sheet('sh-text');
    };
    $('#s-wipe').onclick = function () { ask({ t: 'Delete everything?', p: 'Every entry and page you\\'ve written. You can undo it straight after.', ok: 'Delete everything', danger: true, onOk: function () { var keep = clone(S); S.entries = []; S.mine = []; S.hidden = []; S.goals = []; save(); renderAll(); UI.toast('Everything deleted', { undo: function () { Object.keys(keep).forEach(function (k) { S[k] = keep[k]; }); save(); renderAll(); }, ms: 6000 }); } }); };
  }
  $('#tx-copy').onclick = async function () { var t = $('#tx-text'), ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) { try { t.focus(); t.select(); ok = document.execCommand('copy'); } catch (x) { ok = false; } } UI.toast(ok ? 'Copied' : 'Select the text and copy it'); };

  /* ---------- entries brought in ---------- */
  // a day and maybe a time, read as local time; a day with no time is taken as midday
  function stamp(when, time) {
    var s = String(when == null ? '' : when).trim(), m = s.match(/^(\\d{4})-(\\d{1,2})-(\\d{1,2})(?:[T ](\\d{1,2}):(\\d{2}))?/);
    var tm = String(time == null ? '' : time).match(/(\\d{1,2}):(\\d{2})\\s*([ap]\\.?m)?/i);
    if (m) {
      var h = 12, mi = 0;
      if (m[4] != null) { h = +m[4]; mi = +m[5]; }
      else if (tm) { h = tm[3] ? +tm[1] % 12 + (/p/i.test(tm[3]) ? 12 : 0) : +tm[1]; mi = +tm[2]; }
      return new Date(+m[1], +m[2] - 1, +m[3], h, mi).getTime();
    }
    var t = Date.parse(s); return isFinite(t) ? t : NaN;
  }
  function bringIn() {
    var lists = host && Array.isArray(host.imported) ? host.imported : [], n = 0;
    var words = { 5: /rad|great|amazing|awesome|excellent|fantastic/i, 4: /good|happy|nice/i, 3: /meh|okay|ok|fine|neutral|alright|average/i, 2: /bad|sad|down|low|poor/i, 1: /rough|awful|terrible|horrible|worst|very bad/i };
    var nameMap = {}; Object.keys(ACT).forEach(function (k) { nameMap[ACT[k].name.toLowerCase()] = k; nameMap[k.replace(/_/g, ' ')] = k; });
    lists.forEach(function (list) {
      (list.rows || []).slice(0, 20000).forEach(function (r) {
        var keys = Object.keys(r), pick = function (re) { var k = keys.filter(function (x) { return re.test(x); })[0]; return k == null ? null : r[k]; };
        var t = stamp(pick(/date|day|when/i), pick(/time/i)); if (!isFinite(t)) return;
        var mv = pick(/mood|feel|rating|score/i), mood = 0, nm = parseFloat(mv);
        if (isFinite(nm) && nm >= 1 && nm <= 5) mood = Math.round(nm); else if (mv) [1, 2, 3, 4, 5].forEach(function (k) { if (!mood && words[k].test(String(mv))) mood = k; });
        var note = [pick(/title/i), pick(/note|text|entry|journal/i)].filter(Boolean).join('\\n').trim().slice(0, 5000);
        if (!mood && !note) return;
        var acts = String(pick(/activit|tag/i) || '').split(/[|,;]/).map(function (x) { return x.trim(); }).filter(Boolean).map(function (name) {
          var id = nameMap[name.toLowerCase()]; if (id) return id;
          var mine = S.mine.filter(function (a) { return a.name.toLowerCase() === name.toLowerCase(); })[0];
          if (!mine) { mine = { id: 'my_' + uid(), name: name.slice(0, 24), ic: 'star', g: 'mine' }; S.mine.push(mine); nameMap[name.toLowerCase()] = mine.id; }
          return mine.id;
        });
        S.entries.push({ id: uid(), at: t, mood: mood, acts: acts.slice(0, 30), feels: [], note: note, photos: [] }); n++;
      });
    });
    if (n) { save(); setTimeout(function () { UI.toast(plural(n, 'entry', 'entries') + ' brought in'); }, 600); }
  }

  /* ---------- example entries, only for a preview ---------- */
  function demo() {
    var seed = 5, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var notes = ['Long walk by the river after work. Felt clear-headed.', 'Dinner with Sam and Priya. Laughed a lot.', 'Busy day, but got the report finished.', 'Didn\\'t sleep well. Slow morning, better by the afternoon.', 'Rainy, stayed in and read most of the day.', 'Gym before work, then a good team meeting.', 'Tired. Early night.', 'Cooked something new and it actually worked.', ''];
    for (var d = 75; d >= 0; d--) {
      if (rnd() < 0.12 && d > 1) continue;
      var day = new Date(); day.setDate(day.getDate() - d); day.setHours(19 + Math.floor(rnd() * 3), Math.floor(rnd() * 60), 0, 0);
      if (day.getTime() > Date.now()) day = new Date(Date.now() - 20 * 60e3);
      var acts = [], score = 3.2 + (rnd() - 0.5) * 1.2;
      var add = function (id, p, eff) { if (rnd() < p) { acts.push(id); score += eff; } };
      add('walk', .45, .45); add('friends', .3, .6); add('family', .25, .3); add('exercise', .35, .45); add('work', .65, -.15); add('slept_badly', .18, -.9); add('slept_well', .35, .35); add('reading', .3, .2); add('tv', .4, 0); add('ate_well', .4, .2); add('chores', .2, -.1);
      add(['sunny', 'cloudy', 'rainy', 'cold'][Math.floor(rnd() * 4)], 1, 0);
      var mood = Math.max(1, Math.min(5, Math.round(score)));
      var feels = mood >= 4 ? (rnd() < .5 ? ['happy'] : ['calm', 'grateful']) : mood === 3 ? (rnd() < .5 ? ['tired'] : []) : ['stressed'];
      S.entries.push({ id: uid(), at: day.getTime(), mood: mood, acts: acts, feels: feels, note: rnd() < .45 ? notes[Math.floor(rnd() * notes.length)] : '', photo: null });
    }
    var am = new Date(); am.setHours(7, 42, 0, 0);
    if (am.getTime() < Date.now()) S.entries.push({ id: uid(), at: am.getTime(), kind: 'guided', part: 'am', mood: 0, a: { grat: ['A slow coffee before anyone else was up', 'My sister calling for no reason', 'The heating working again'], great: ['Finishing the draft by lunch', 'A walk at lunchtime'], aff: ['Patient with myself'] } });
    var y1 = new Date(); y1.setDate(y1.getDate() - 1); y1.setHours(21, 40, 0, 0);
    S.entries.push({ id: uid(), at: y1.getTime(), kind: 'write', title: 'A quiet evening', prompt: 'What made you smile today?', mood: 4, photos: [], text: 'Got home early and made soup with whatever was left in the fridge. It was better than it had any right to be. Called Mum while it simmered and she told me all about her plans for the garden, which is mostly tomatoes.\\n\\nThe neighbour\\'s cat sat on the wall and watched me through the window the whole time. Small things, but it was a good day.' });
    var w2 = new Date(); w2.setDate(w2.getDate() - 9); w2.setHours(22, 5, 0, 0);
    S.entries.push({ id: uid(), at: w2.getTime(), kind: 'write', title: 'Thinking about the move', prompt: '', mood: 3, photos: [], text: 'Still not sure about moving in the spring. The new place is closer to work, but I\\'d miss the river walks and being ten minutes from Priya.\\n\\nWrote down what matters most: space, light, and being able to walk places. Going to see two more flats before I decide anything.' });
    var sun = parse(weekStart()); sun.setDate(sun.getDate() - 1); sun.setHours(18, 30, 0, 0);
    S.entries.push({ id: uid(), at: sun.getTime(), kind: 'guided', part: 'wk', mood: 0, a: { best: ['Dinner with Sam and Priya on Thursday'], proud: ['Finished the report a day early'], hard: ['Sleeping badly in the middle of the week'], next: ['Walk at lunch three times', 'Phone Mum on Sunday'] } });
    S.goals = [{ id: 'gl1', act: 'walk', per: 4, at: Date.now() - 30 * DAY }, { id: 'gl2', act: 'reading', per: 3, at: Date.now() - 20 * DAY }, { id: 'gl3', act: 'exercise', per: 2, at: Date.now() - 10 * DAY }];
  }

  /* ---------- start ---------- */
  if (fresh) { bringIn(); if (!S.entries.length && root.getAttribute('data-demo') === '1') demo(); save(); }
  function renderAll() { renderEntries(); if (UI.top() === 'cal') renderCal(); if (UI.top() === 'st') renderStats(); if (UI.top() === 'set') renderSet(); if (UI.top() === 'find') renderFind(); }
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); renderEntries(); }; });
  $$('[data-ti]').forEach(function (s) { s.outerHTML = icon(s.getAttribute('data-ti')); });
  $$('[data-plus]').forEach(function (s) { s.innerHTML = icon('add'); });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  $('#open-set').innerHTML = icon('settings'); $('#open-find').innerHTML = icon('search');
  $('#open-set').onclick = function () { renderSet(); UI.show('set'); };
  $('#cal-prev').innerHTML = icon('back'); $('#cal-next').innerHTML = icon('forward'); $('#st-prev').innerHTML = icon('back'); $('#st-next').innerHTML = icon('forward');
  $$('[data-new]').forEach(function (b) { b.onclick = function () { openEntry(null, 0); }; });
  $$('[data-tab]').forEach(function (b) {
    b.onclick = function () {
      var to = b.getAttribute('data-tab');
      if (UI.top() === to) { var sc = $('#' + to + ' .ui-scroll'); if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (to === 'en') renderEntries(); else if (to === 'cal') renderCal(); else if (to === 'st') renderStats(); else renderSet();
      UI.show(to);
    };
  });
  var lastDay = today();
  var hidAt = 0;
  document.addEventListener('visibilitychange', function () { if (document.hidden) { hidAt = Date.now(); return; } if (hidAt && Date.now() - hidAt > 60e3) showLock(); hidAt = 0; if (today() !== lastDay) { lastDay = today(); CV.sel = today(); renderAll(); } });
  renderEntries(); UI.show('en'); showLock(); tellCover();
})();
<\/script>
<!--IDEAS: Show the same day last year at the top | Add a short note to each feeling | Count how many days you wrote this year-->
</body>
</html>
`;export{e as default};