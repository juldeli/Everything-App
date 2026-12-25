var e=`<!doctype html>
<!-- NAME: Morning Brief
IDEA: Your morning on one page: the weather where you are, hour by hour and fourteen days ahead, the few things to do today, the top stories, the picture of the day, this day in history, your team, money and a word to learn, read aloud if you like.
SHORT: Your morning on one page
PALETTE: #f6f4ef, #2f6fd6, #ffffff, #17181c, #f2a93b
MODEL: BBC Weather, Met Office Weather, Apple Weather, Google News, BBC News, The Week, The Knowledge, Vocabulary -->
<html lang="en" data-seed="#2f6fd6" data-mood="light" data-corners="round" data-density="regular" data-setlook="soft" data-kit="1" data-pin="bg:#f6f4ef">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f6f4ef">
<title>Morning Brief</title>
<script type="application/json" id="ui-features">
[
{"id":"news","label":"Top stories","say":"The day's top stories with their background, what people are reading and tech","icon":"note","hide":"[data-f~=news]"},
{"id":"pic","label":"Picture of the day","say":"A striking photo each morning, and something good to read","icon":"camera","hide":"[data-f~=pic]"},
{"id":"otd","label":"On this day","say":"What happened on this date in history","icon":"clock","hide":"[data-f~=otd]"},
{"id":"sport","label":"Your team","say":"Your football team's next game or result, and where they are in the league","icon":"trophy","hide":"[data-f~=sport], .ui-section:has(#st-team)"},
{"id":"money","label":"Money","say":"The pound against the dollar and euro, Bitcoin and Ethereum, and a converter","icon":"coin","hide":"[data-f~=money], .ui-section:has(#st-cur)"},
{"id":"word","label":"Word of the day","say":"A new word each morning, saved to learn, with a quick test","icon":"book","hide":"[data-f~=word]"}
]
<\/script>
<!--KIT-->
<style>
/* Only what is this app's own; everything else is the kit. */
:root { --sun: #f2a93b; --rain: #3a87d6; --temp: #e8892b; }
.mb-in { max-width: 720px; margin: 0 auto; }
.mb-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; padding: calc(var(--safe-top) + 12px) var(--side) 0; }
.mb-top p { margin: 0 0 2px; font: 600 15px/20px var(--ui-font); color: var(--ink2); }
.mb-top h1 { margin: 0; }
.mb-top .acts { display: flex; gap: 10px; flex: none; margin-bottom: 2px; }
.mb-sec { margin-top: 30px; }
.mb-sh { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 0 var(--side); margin-bottom: 10px; }
.mb-sh h2 { margin: 0; font: 800 21px/26px var(--ui-display); letter-spacing: -0.015em; }
.mb-sh span, .mb-sh button.lnk { font: 500 14px/18px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.mb-sh button.lnk { color: var(--accent); font-weight: 600; display: inline-flex; align-items: center; gap: 2px; }
.mb-sh button.lnk svg { width: 15px; height: 15px; }

/* the weather, in the colour of the sky */
.mb-wx { --sky1: #4f8fe6; --sky2: #8fc1f5; margin: 16px var(--side) 0; padding: 16px 16px 14px; border-radius: 26px; color: #fff; background: linear-gradient(165deg, var(--sky1), var(--sky2)); position: relative; overflow: hidden; display: block; width: calc(100% - 2 * var(--side)); text-align: left; box-shadow: 0 12px 28px -18px rgba(0, 0, 0, .35); }
.mb-wx[data-k=cloud], .mb-wx[data-k=fog], .mb-band[data-k=cloud], .mb-band[data-k=fog] { --sky1: #6e7f96; --sky2: #a9b6c7; }
.mb-wx[data-k=rain], .mb-wx[data-k=drizzle], .mb-band[data-k=rain], .mb-band[data-k=drizzle] { --sky1: #4b6585; --sky2: #8098b6; }
.mb-wx[data-k=snow], .mb-band[data-k=snow] { --sky1: #7f9cc0; --sky2: #c3d3e6; }
.mb-wx[data-k=storm], .mb-band[data-k=storm] { --sky1: #3d4660; --sky2: #6c7591; }
.mb-wx[data-night], .mb-band[data-night] { --sky1: #1d2a54; --sky2: #3b4f86; }
.mb-wx-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font: 600 15px/20px var(--ui-font); }
.mb-wx-head .pl { display: inline-flex; align-items: center; gap: 4px; min-width: 0; height: 44px; margin: -12px 0 -12px -8px; padding: 0 10px 0 8px; border-radius: 15px; color: #fff; font: 600 15px/1 var(--ui-font); }
.mb-wx-head .pl:active { background: rgba(255, 255, 255, .16); }
.mb-wx-head .pl span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mb-wx-head .pl svg { width: 16px; height: 16px; flex: none; }
.mb-wx-head small { font: 500 13px/18px var(--ui-font); opacity: .85; flex: none; }
.mb-wx-main { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 6px; }
.mb-wx-t { font: 300 76px/1 var(--ui-display); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
.mb-wx-art { width: 104px; height: 104px; flex: none; }
.mb-wx-art svg { width: 100%; height: 100%; display: block; overflow: visible; }
.mb-wx-line { margin-top: 4px; font: 700 18px/23px var(--ui-font); }
.mb-wx-line small { display: block; font: 500 14px/19px var(--ui-font); opacity: .9; margin-top: 2px; }
.mb-heads { display: flex; align-items: flex-start; gap: 8px; margin-top: 12px; padding: 9px 12px; border-radius: 14px; background: rgba(255, 255, 255, .18); font: 600 14px/19px var(--ui-font); }
.mb-heads svg { width: 18px; height: 18px; flex: none; margin-top: 1px; }
.mb-hours { display: flex; gap: 2px; margin: 12px -6px 0; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, .25); overflow-x: auto; scrollbar-width: none; }
.mb-hours::-webkit-scrollbar { display: none; }
.mb-hour { flex: 0 0 50px; display: flex; flex-direction: column; align-items: center; gap: 3px; font: 600 14px/18px var(--ui-font); font-variant-numeric: tabular-nums; }
.mb-hour small { font: 500 12px/16px var(--ui-font); opacity: .85; }
.mb-hour svg { width: 28px; height: 28px; overflow: visible; }
.mb-hour em { font-style: normal; font: 700 11px/14px var(--ui-font); color: #d6ecff; min-height: 14px; }
.mb-wx-foot { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin-top: 12px; font: 500 12px/16px var(--ui-font); }
.mb-wx-foot span { opacity: .92; min-width: 0; }
.mb-wx-foot b { display: flex; align-items: center; gap: 3px; font: 700 15px/20px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-wx-foot b svg { width: 14px; height: 14px; flex: none; }
.mb-where { margin: 16px var(--side) 0; padding: 18px; border-radius: 26px; background: var(--surface); box-shadow: var(--shadow); }
.mb-where h3 { margin: 10px 0 4px; font: 800 20px/25px var(--ui-display); }
.mb-where p { margin: 0 0 12px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
.mb-where svg.art { width: 84px; height: 64px; display: block; overflow: visible; }

/* your day: a few things, ticked off */
.mb-day { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); padding: 4px 0; }
.mb-task { display: flex; align-items: center; gap: 12px; padding: 10px 14px; min-height: 52px; }
.mb-task + .mb-task { border-top: 1px solid var(--line); }
.mb-tick { width: 26px; height: 26px; flex: none; border-radius: 50%; border: 2px solid var(--ink3); display: grid; place-items: center; color: #fff; transition: background var(--t-tick) linear, border-color var(--t-tick) linear, transform var(--t-tick) var(--ease); }
.mb-tick svg { width: 16px; height: 16px; opacity: 0; }
.mb-task.done .mb-tick { background: var(--good); border-color: var(--good); transform: scale(1.04); }
.mb-task.done .mb-tick svg { opacity: 1; }
.mb-task b { flex: 1; min-width: 0; font: 500 16px/21px var(--ui-font); overflow-wrap: anywhere; }
.mb-task.done b { color: var(--ink3); text-decoration: line-through; }
.mb-task small { display: block; font: 500 12px/16px var(--ui-font); color: var(--warn); margin-top: 1px; text-decoration: none; }
.mb-task .x { width: 32px; height: 32px; flex: none; display: grid; place-items: center; color: var(--ink3); border-radius: 10px; }
.mb-task .x svg { width: 16px; height: 16px; }
.mb-task.gone { justify-content: space-between; color: var(--ink2); font: 500 15px/20px var(--ui-font); }
.mb-task.gone button { height: 34px; padding: 0 14px; border-radius: 17px; background: var(--accent-soft); color: var(--accent); font: 600 15px/1 var(--ui-font); }
.mb-add { display: flex; align-items: center; gap: 10px; padding: 6px 8px 6px 14px; }
.mb-add + .mb-task, .mb-task + .mb-add { border-top: 1px solid var(--line); }
.mb-add svg { width: 20px; height: 20px; color: var(--accent); flex: none; }
.mb-add input { flex: 1; min-width: 0; height: 40px; border: 0; background: transparent; font: 400 16px/21px var(--ui-font); color: var(--ink); outline: none; }

/* top stories */
.mb-seg { padding: 0 var(--side); margin-bottom: 12px; }
.mb-lead { display: block; width: calc(100% - 2 * var(--side)); margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; text-align: left; color: var(--ink); }
.mb-lead:active { opacity: .9; }
.mb-lead .ph { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: var(--fill); }
.mb-lead .art { display: block; width: 100%; aspect-ratio: 16 / 7; }
.mb-lead .art svg { width: 100%; height: 100%; display: block; }
.mb-lead .bd { display: block; padding: 14px 16px 16px; }
.mb-lead .k { display: flex; align-items: center; gap: 6px; font: 700 12px/16px var(--ui-font); color: var(--accent); margin-bottom: 6px; }
.mb-lead .k i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
.mb-lead .t { display: block; font: 700 19px/25px var(--ui-display); letter-spacing: -0.01em; }
.mb-lead .ab { display: block; margin-top: 8px; font: 500 13px/18px var(--ui-font); color: var(--ink3); }
.mb-list { margin: 12px var(--side) 0; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.mb-story { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: start; padding: 13px 14px; text-align: left; color: var(--ink); width: 100%; }
.mb-story + .mb-story { border-top: 1px solid var(--line); }
.mb-story i { font-style: normal; font: 800 17px/22px var(--ui-display); color: var(--accent); font-variant-numeric: tabular-nums; }
.mb-story span { font: 500 15.5px/21px var(--ui-font); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.mb-story img, .mb-story .thumb { width: 64px; height: 64px; border-radius: 12px; object-fit: cover; display: block; background: var(--fill); }
.mb-story:active { background: var(--fill); }
.mb-read-row { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 12px 14px; text-align: left; color: var(--ink); width: 100%; }
.mb-read-row + .mb-read-row { border-top: 1px solid var(--line); }
.mb-read-row i { font-style: normal; font: 800 17px/22px var(--ui-display); color: var(--accent); }
.mb-read-row b { display: block; font: 600 15.5px/20px var(--ui-font); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mb-read-row small { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mb-read-row em { font-style: normal; font: 600 12px/16px var(--ui-font); color: var(--ink3); white-space: nowrap; }
.mb-read-row:active { background: var(--fill); }
.mb-ti { display: flex; gap: 12px; padding: 13px 14px; align-items: flex-start; }
.mb-ti + .mb-ti { border-top: 1px solid var(--line); }
.mb-ti i { font-style: normal; font: 800 17px/22px var(--ui-display); color: var(--accent); width: 18px; flex: none; }
.mb-ti b { flex: 1; min-width: 0; font: 600 15px/20px var(--ui-font); }
.mb-ti b small { display: block; margin-top: 3px; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.mb-ti em { flex: none; font-style: normal; font: 600 12px/18px var(--ui-font); color: var(--ink3); white-space: nowrap; display: flex; align-items: center; gap: 3px; }
.mb-ti em svg { width: 13px; height: 13px; }

/* the picture of the day and something to read */
.mb-pic { display: block; width: calc(100% - 2 * var(--side)); margin: 0 var(--side); border-radius: 22px; overflow: hidden; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); }
.mb-pic img { display: block; width: 100%; max-height: 300px; object-fit: cover; background: var(--fill); }
.mb-pic .cap { display: block; padding: 12px 16px 14px; }
.mb-pic .cap b { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font: 600 15px/21px var(--ui-font); }
.mb-pic .cap small { display: block; margin-top: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.mb-long { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 14px; width: calc(100% - 2 * var(--side)); margin: 12px var(--side) 0; padding: 16px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); text-align: left; color: var(--ink); }
.mb-long .kk { display: block; font: 700 12px/16px var(--ui-font); color: var(--sun); color: color-mix(in srgb, var(--sun) 70%, #6b4300); }
.mb-long b { display: block; margin-top: 4px; font: 700 19px/24px Georgia, 'Times New Roman', serif; }
.mb-long small { display: block; margin-top: 2px; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.mb-long span.tx { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; margin-top: 8px; font: 500 14.5px/20px var(--ui-font); color: var(--ink2); }
.mb-long img, .mb-long .bk { width: 76px; height: 100px; border-radius: 12px; object-fit: cover; display: block; background: var(--fill); }
.mb-long .bk svg { width: 100%; height: 100%; display: block; }

/* on this day */
.mb-otd { margin: 0 var(--side); padding: 16px; border-radius: 20px; background: color-mix(in srgb, var(--sun) 14%, var(--surface)); box-shadow: var(--shadow); }
.mb-otd b { display: block; font: 800 30px/1 var(--ui-display); letter-spacing: -0.02em; color: color-mix(in srgb, var(--sun) 70%, #5a3a00); }
.mb-otd p { margin: 8px 0 0; font: 500 16px/22px var(--ui-font); }
.mb-otd .more { margin-top: 12px; padding-top: 12px; border-top: 1px solid color-mix(in srgb, var(--sun) 30%, transparent); font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.mb-otd .more div + div { margin-top: 8px; }
.mb-otd .more em { font-style: normal; font-weight: 700; color: var(--ink); margin-right: 6px; }
.mb-otd .all { margin-top: 12px; height: 34px; padding: 0 14px; border-radius: 17px; background: color-mix(in srgb, var(--sun) 22%, var(--surface)); color: color-mix(in srgb, var(--sun) 60%, #4a2f00); font: 600 14px/1 var(--ui-font); }

/*lines>*/
/* your team */
.mb-team { margin: 0 var(--side); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.mb-team-top { display: flex; align-items: center; gap: 14px; padding: 16px; }
.mb-crest { width: 52px; height: 58px; flex: none; }
.mb-crest svg { width: 100%; height: 100%; display: block; }
.mb-team-top b { display: block; font: 800 19px/24px var(--ui-display); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-team-top > span { min-width: 0; }
.mb-team-top small { display: block; margin-top: 2px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.mb-game { margin: 0 16px; padding: 12px 14px; border-radius: 16px; background: var(--fill); display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 10px; text-align: center; }
.mb-game .side b { display: block; font: 700 15px/20px var(--ui-font); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-game .side small { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.mb-game .mid { font: 800 22px/26px var(--ui-display); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mb-game .mid small { display: block; font: 600 12px/16px var(--ui-font); color: var(--accent); }
.mb-game.none { display: block; text-align: left; font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.mb-mini { margin: 12px 16px 14px; font: 500 14px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.mb-mini div { display: grid; grid-template-columns: 26px minmax(0, 1fr) 34px 34px; gap: 8px; padding: 6px 8px; border-radius: 10px; }
.mb-mini div.me { background: var(--accent-soft); color: var(--accent); font-weight: 700; }
.mb-mini div span:nth-child(2) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mb-mini div span:nth-child(n+3) { text-align: right; }
.mb-mini .hd { color: var(--ink3); font: 600 12px/16px var(--ui-font); }
.mb-follow { margin: 0 var(--side); padding: 18px; border-radius: 22px; background: var(--surface); box-shadow: var(--shadow); display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 14px; align-items: center; }
.mb-follow svg { width: 64px; height: 64px; display: block; overflow: visible; }
.mb-follow b { display: block; font: 700 17px/22px var(--ui-font); }
.mb-follow p { margin: 2px 0 10px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
/*<lines*/

/* money */
.mb-money { margin: 0 var(--side); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.mb-rate { padding: 12px 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--shadow); min-width: 0; }
.mb-rate small { display: block; font: 600 13px/17px var(--ui-font); color: var(--ink2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-rate b { display: block; margin-top: 4px; font: 800 20px/25px var(--ui-display); letter-spacing: -0.01em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mb-rate em { display: inline-flex; align-items: center; gap: 2px; font-style: normal; font: 700 12px/16px var(--ui-font); color: var(--ink3); margin-top: 2px; }
.mb-rate em.up { color: var(--good); } .mb-rate em.dn { color: var(--bad); }
.mb-rate em svg { width: 14px; height: 14px; }
.mb-rate .w { display: block; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.mb-conv { margin: 8px var(--side) 0; padding: 12px 14px; border-radius: 18px; background: var(--surface); box-shadow: var(--shadow); display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; }
.mb-conv label { display: flex; align-items: center; gap: 6px; height: 44px; padding: 0 12px; border-radius: 12px; background: var(--fill); font: 700 18px/1 var(--ui-display); }
.mb-conv input { flex: 1; min-width: 0; border: 0; background: transparent; font: 700 18px/1 var(--ui-display); color: var(--ink); outline: none; font-variant-numeric: tabular-nums; }
.mb-conv .out { text-align: right; font: 600 14px/20px var(--ui-font); color: var(--ink2); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mb-conv .out b { color: var(--ink); font-weight: 700; }

/* word of the day */
.mb-word { margin: 0 var(--side); padding: 18px; border-radius: 22px; background: var(--ink); color: var(--bg); }
.mb-word h3 { margin: 0; font: 700 32px/1.1 Georgia, 'Times New Roman', serif; letter-spacing: -0.01em; overflow-wrap: anywhere; }
.mb-word .ph { margin-top: 4px; font: 500 14px/18px var(--ui-font); opacity: .7; }
.mb-word .pt { margin-top: 12px; font: 700 12px/16px var(--ui-font); opacity: .6; }
.mb-word p { margin: 4px 0 0; font: 500 16px/22px var(--ui-font); }
.mb-word .eg { margin-top: 8px; font: italic 500 15px/21px var(--ui-font); opacity: .75; }
.mb-word .acts { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
.mb-word .acts button { display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border-radius: 18px; background: color-mix(in srgb, var(--bg) 16%, transparent); color: var(--bg); font: 600 14px/1 var(--ui-font); }
.mb-word .acts button.on { background: var(--bg); color: var(--ink); }
.mb-word .acts svg { width: 16px; height: 16px; }

/* the end of the brief */
.mb-end { margin: 30px var(--side) 0; padding: 22px 18px 18px; border-radius: 24px; background: var(--surface); box-shadow: var(--shadow); text-align: center; }
.mb-end svg.art { width: 92px; height: 70px; display: block; margin: 0 auto; overflow: visible; }
.mb-end h3 { margin: 10px 0 2px; font: 800 21px/26px var(--ui-display); }
.mb-end p { margin: 0; font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.mb-end .ui-btn { margin-top: 14px; }
.mb-end .mb-src { margin-top: 14px; }
.mb-src { margin: 14px 4px 0; font: 500 12px/17px var(--ui-font); color: var(--ink3); }
.mb-skel { height: 64px; margin: 0 var(--side); border-radius: 20px; background: linear-gradient(90deg, var(--fill) 0%, var(--fill2) 50%, var(--fill) 100%); background-size: 200% 100%; animation: mb-shim 1.5s ease-in-out infinite; }
@keyframes mb-shim { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.mb-wait { display: none; }
.mb-off { margin: 0 var(--side); padding: 14px 16px; border-radius: 18px; background: var(--fill); font: 500 14px/20px var(--ui-font); color: var(--ink2); }
button.mb-off { display: block; width: calc(100% - 2 * var(--side)); text-align: left; }
button.mb-off:active { background: var(--fill2); }
.mb-panel button.mb-off, .mb-word button.mb-off, .ui-sheet button.mb-off { width: 100%; margin: 0; }
.mb-panel button.mb-off { padding: 14px 0; background: none; }
.mb-word .mb-off, .mb-word .mb-skel { margin: 12px 0 0; background-color: color-mix(in srgb, var(--bg) 16%, transparent); color: var(--bg); }
.mb-word button.mb-off { margin-top: 12px; }
.mb-word .mb-skel { background-image: linear-gradient(90deg, transparent 0%, color-mix(in srgb, var(--bg) 14%, transparent) 50%, transparent 100%); }

/* the weather, in full */
.mb-band { --sky1: #4f8fe6; --sky2: #8fc1f5; color: #fff; background: linear-gradient(180deg, var(--sky1), var(--sky2)); padding: calc(var(--safe-top) + 8px) var(--side) 20px; position: relative; overflow: hidden; }
.mb-band .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.mb-band .back { height: 36px; padding: 0 12px 0 6px; border-radius: 18px; display: inline-flex; align-items: center; gap: 2px; color: #fff; font: 600 16px/1 var(--ui-font); background: rgba(255, 255, 255, .16); }
.mb-band .back svg { width: 20px; height: 20px; }
.mb-band .pls { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; margin: 14px calc(-1 * var(--side)) 0; padding: 0 var(--side); }
.mb-band .pls::-webkit-scrollbar { display: none; }
.mb-band .pls button { flex: none; height: 32px; padding: 0 12px; border-radius: 16px; background: rgba(255, 255, 255, .18); color: #fff; font: 600 14px/1 var(--ui-font); display: inline-flex; align-items: center; gap: 4px; }
.mb-band .pls button.on { background: #fff; color: var(--sky1); }
.mb-band .pls button svg { width: 15px; height: 15px; }
.mb-band .big { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; }
.mb-band .big .t { font: 200 88px/1 var(--ui-display); letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
.mb-band .big .a { width: 120px; height: 120px; flex: none; }
.mb-band .big .a svg { width: 100%; height: 100%; display: block; overflow: visible; }
.mb-band h2 { margin: 4px 0 0; font: 700 20px/25px var(--ui-font); }
.mb-band p { margin: 2px 0 0; font: 500 15px/20px var(--ui-font); opacity: .92; }
.mb-panel { margin: 0 var(--side); padding: 4px 16px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); }
.mb-part { display: grid; grid-template-columns: 112px 34px minmax(0, 1fr) auto; gap: 8px; align-items: center; padding: 11px 0; font: 500 15px/20px var(--ui-font); }
.mb-part + .mb-part { border-top: 1px solid var(--line); }
.mb-part b { font: 700 15px/20px var(--ui-font); }
.mb-part svg { width: 32px; height: 32px; display: block; overflow: visible; }
.mb-part span { color: var(--ink2); min-width: 0; }
.mb-part em { font-style: normal; font: 700 15px/20px var(--ui-font); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mb-part em small { display: block; font: 700 11px/14px var(--ui-font); color: var(--rain); text-align: right; }
.mb-chart { margin: 0 var(--side); padding: 14px 10px 10px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); }
.mb-chart svg { width: 100%; height: auto; display: block; overflow: visible; }
.mb-chart .key { display: flex; gap: 14px; justify-content: center; margin-top: 4px; font: 600 12px/16px var(--ui-font); color: var(--ink2); }
.mb-chart .key i { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 5px; vertical-align: -1px; }
.mb-days14 { margin: 0 var(--side); padding: 2px 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); }
.mb-d14 { display: block; width: 100%; text-align: left; color: var(--ink); }
.mb-d14 + .mb-d14 { border-top: 1px solid var(--line); }
.mb-d14 .r { display: grid; grid-template-columns: 54px 38px 38px minmax(0, 1fr) 38px; align-items: center; gap: 8px; padding: 10px 0; font: 600 16px/20px var(--ui-font); font-variant-numeric: tabular-nums; }
.mb-d14 .r .ic { display: flex; flex-direction: column; align-items: center; }
.mb-d14 .r svg { width: 30px; height: 30px; display: block; overflow: visible; }
.mb-d14 .r .lo { color: var(--ink3); text-align: right; }
.mb-d14 .r .hi { text-align: right; }
.mb-d14 .r .bar { height: 6px; border-radius: 3px; background: var(--fill2); position: relative; }
.mb-d14 .r .bar i { position: absolute; top: 0; bottom: 0; border-radius: 3px; background: var(--accent); }
.mb-d14 .r .rain { display: block; font: 700 11px/14px var(--ui-font); color: var(--rain); }
.mb-d14 .more { display: none; padding: 0 0 12px 54px; font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.mb-d14.open .more { display: block; }
.mb-d14 .more b { color: var(--ink); font-weight: 700; }
.mb-tiles { margin: 0 var(--side); display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.mb-tile { padding: 14px; border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); min-width: 0; display: flex; flex-direction: column; }
.mb-tile.wide { grid-column: 1 / -1; }
.mb-tile h4 { margin: 0; display: flex; align-items: center; gap: 5px; font: 700 12px/16px var(--ui-font); color: var(--ink3); }
.mb-tile h4 svg { width: 15px; height: 15px; }
.mb-tile .v { margin-top: 8px; font: 700 28px/32px var(--ui-display); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
.mb-tile .v small { font: 600 15px/20px var(--ui-font); letter-spacing: 0; color: var(--ink2); margin-left: 3px; }
.mb-tile .l { margin-top: 2px; font: 700 15px/20px var(--ui-font); }
.mb-tile p { margin: 6px 0 0; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.mb-scale { position: relative; height: 6px; border-radius: 3px; margin: 10px 0 2px; }
.mb-scale i { position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--surface); box-shadow: 0 0 0 2.5px var(--ink); }
.mb-scale.uv { background: linear-gradient(90deg, #5bbf5a, #f4d23b 30%, #f39a2b 55%, #e2463a 80%, #9c4dcc); }
.mb-scale.aq { background: linear-gradient(90deg, #4ab0e3, #5bbf5a 20%, #f4d23b 40%, #f39a2b 60%, #e2463a 80%, #8b3fa8); }
.mb-scale.bf { background: linear-gradient(90deg, #b5d9f2, #6fb6f2 25%, #f4d23b 55%, #f39a2b 70%, #e2463a 85%, #8b3fa8); }
.mb-wind { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 14px; align-items: center; margin-top: 8px; }
.mb-wind svg { width: 96px; height: 96px; display: block; overflow: visible; }
.mb-wind b { display: block; font: 700 28px/32px var(--ui-display); font-variant-numeric: tabular-nums; }
.mb-wind b small { font: 600 15px/20px var(--ui-font); color: var(--ink2); margin-left: 3px; }
.mb-wind span { display: block; font: 500 14px/20px var(--ui-font); color: var(--ink2); }
.mb-sunarc svg, .mb-moon svg { width: 100%; height: auto; display: block; overflow: visible; margin-top: 6px; }
.mb-moon { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; align-items: center; margin-top: 8px; }
.mb-moon svg { width: 64px; height: 64px; margin: 0; }
.mb-moon b { display: block; font: 700 17px/22px var(--ui-font); }
.mb-moon span { display: block; font: 500 13px/18px var(--ui-font); color: var(--ink2); }
.mb-pollen div { display: flex; justify-content: space-between; gap: 8px; padding: 4px 0; font: 500 14px/20px var(--ui-font); }
.mb-pollen div b { font-weight: 700; }

/* places, a story, the player, words */
.mb-places { margin-top: 10px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 6px; }
.mb-place { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: var(--fill); text-align: left; color: var(--ink); width: 100%; }
.mb-place svg { width: 18px; height: 18px; color: var(--accent); flex: none; }
.mb-place b { display: block; font: 600 16px/20px var(--ui-font); }
.mb-place small { display: block; font: 500 13px/17px var(--ui-font); color: var(--ink2); }
.mb-place > span { flex: 1; min-width: 0; }
.mb-place .rm { width: 34px; height: 34px; border-radius: 17px; display: grid; place-items: center; color: var(--ink3); flex: none; }
.mb-place .rm svg { width: 16px; height: 16px; color: var(--ink3); }
.mb-place.on { box-shadow: inset 0 0 0 2px var(--accent); }
.mb-read h3 { margin: 4px 0 0; font: 700 22px/28px var(--ui-display); letter-spacing: -0.01em; }
.mb-read p { font: 500 17px/25px var(--ui-font); margin: 8px 0 0; }
.mb-read img { display: block; width: 100%; border-radius: 16px; margin-top: 4px; background: var(--fill); }
.mb-read .cr { display: block; margin-top: 6px; font: 500 12px/16px var(--ui-font); color: var(--ink3); }
.mb-read h4 { margin: 20px 0 0; font: 700 13px/18px var(--ui-font); color: var(--ink3); }
.mb-read .bg { margin-top: 10px; padding: 12px 14px; border-radius: 14px; background: var(--fill); }
.mb-read .bg b { display: block; font: 700 15px/20px var(--ui-font); }
.mb-read .bg span { display: block; margin-top: 4px; font: 500 15px/22px var(--ui-font); color: var(--ink2); }
.mb-read small.src { display: block; margin-top: 16px; font: 500 12px/17px var(--ui-font); color: var(--ink3); }
.mb-player { text-align: center; padding-top: 8px; }
.mb-player .disc { width: 150px; height: 150px; margin: 6px auto 0; }
.mb-player .disc svg { width: 100%; height: 100%; display: block; overflow: visible; }
.mb-player h3 { margin: 10px 0 0; font: 700 20px/25px var(--ui-display); }
.mb-player p { margin: 4px 0 0; font: 500 14px/20px var(--ui-font); color: var(--ink2); min-height: 40px; }
.mb-ctl { display: flex; align-items: center; justify-content: center; gap: 22px; margin: 16px 0 6px; }
.mb-ctl button { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: var(--fill); color: var(--ink); }
.mb-ctl button svg { width: 24px; height: 24px; }
.mb-ctl button.main { width: 72px; height: 72px; background: var(--accent); color: var(--accent-ink); }
.mb-ctl button.main svg { width: 30px; height: 30px; }
.mb-ctl button:disabled { opacity: .4; }
.mb-chap { margin-top: 12px; text-align: left; }
.mb-chap button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 12px; border-radius: 12px; text-align: left; color: var(--ink); font: 500 15px/20px var(--ui-font); }
.mb-chap button.on { background: var(--accent-soft); color: var(--accent); font-weight: 700; }
.mb-chap button i { width: 8px; height: 8px; border-radius: 50%; background: var(--line); flex: none; }
.mb-chap button.on i { background: var(--accent); }
.mb-chap button.done { color: var(--ink3); }
.mb-words { margin: 0 var(--side); border-radius: 20px; background: var(--surface); box-shadow: var(--shadow); overflow: hidden; }
.mb-wrow { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 12px 14px; }
.mb-wrow + .mb-wrow { border-top: 1px solid var(--line); }
.mb-wrow b { display: block; font: 700 17px/22px Georgia, 'Times New Roman', serif; }
.mb-wrow small { display: block; margin-top: 2px; font: 500 14px/19px var(--ui-font); color: var(--ink2); }
.mb-wrow button { width: 38px; height: 38px; border-radius: 19px; display: grid; place-items: center; color: var(--ink3); }
.mb-wrow button.on { color: #e5484d; }
.mb-wrow button svg { width: 20px; height: 20px; }
.mb-quiz { padding-top: 6px; }
.mb-quiz .q { margin: 4px 0 0; padding: 16px; border-radius: 16px; background: var(--fill); font: 500 17px/24px var(--ui-font); }
.mb-quiz .q small { display: block; margin-bottom: 6px; font: 700 12px/16px var(--ui-font); color: var(--ink3); }
.mb-quiz .opts { display: grid; gap: 8px; margin-top: 12px; }
.mb-quiz .opts button { height: 52px; border-radius: 14px; background: var(--surface); box-shadow: inset 0 0 0 1.5px var(--line); font: 700 18px/1 Georgia, 'Times New Roman', serif; color: var(--ink); }
.mb-quiz .opts button.right { background: color-mix(in srgb, var(--good) 16%, var(--surface)); box-shadow: inset 0 0 0 2px var(--good); }
.mb-quiz .opts button.wrong { background: color-mix(in srgb, var(--bad) 12%, var(--surface)); box-shadow: inset 0 0 0 2px var(--bad); }
.mb-quiz .bar { height: 6px; border-radius: 3px; background: var(--fill2); overflow: hidden; }
.mb-quiz .bar i { display: block; height: 100%; background: var(--accent); transition: width var(--t-row) var(--ease); }
.mb-quiz .res { text-align: center; padding: 10px 0 4px; }
.mb-quiz .res b { display: block; font: 800 44px/1 var(--ui-display); }
.mb-quiz .res span { display: block; margin-top: 6px; font: 500 15px/21px var(--ui-font); color: var(--ink2); }
/*lines>*/
.mb-leagues { display: flex; gap: 6px; flex-wrap: wrap; }
.mb-teams { margin-top: 12px; display: grid; gap: 6px; }
/*<lines*/
.mb-place .pm { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; text-align: left; color: var(--ink); }
.mb-place .pm > span { flex: 1; min-width: 0; }
.mb-place:has(.pm) { padding: 4px 6px 4px 14px; }
.mb-place:has(.pm) .pm { padding: 8px 0; }
/*lines>*/
.mb-teams .mb-crest { width: 30px; height: 34px; flex: none; }
.mb-teams .mb-crest svg { width: 100%; height: 100%; color: inherit; }
/*<lines*/
.mb-d14 .r .bar b { position: absolute; top: 50%; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; background: var(--surface); box-shadow: 0 0 0 2px var(--ink); }
.mb-wrow button.on svg, .mb-word .acts button.on svg { fill: currentColor; }
.mb-wx-body:active, .mb-wx-foot:active { opacity: .9; }
.mb-read .sk { height: 14px; border-radius: 7px; margin-top: 12px; background: var(--fill); }
.mb-read .sk:first-of-type { margin-top: 16px; }
@media (prefers-reduced-motion: reduce) { .mb-skel { animation: none; } }
@keyframes mb-fall { 0% { transform: translateY(-3px); opacity: 0; } 30% { opacity: 1; } 100% { transform: translateY(6px); opacity: 0; } }
.mb-drop { animation: mb-fall 1.3s linear infinite; }
html.ui-still .mb-drop { animation: none; }
@media (prefers-reduced-motion: reduce) { .mb-drop { animation: none; } }
</style>
</head>
<body>
<div class="ui-app" id="app">
  <section class="ui-screen" id="home">
    <div class="ui-scroll" id="home-scroll"><div class="mb-in">
      <div class="mb-top"><div style="min-width:0"><p id="h-date"></p><h1 class="ui-largetitle" id="h-hello">Good morning</h1></div><div class="acts"><button class="ui-roundbtn" type="button" id="h-listen" aria-label="Listen to your brief"></button><button class="ui-roundbtn" type="button" data-settings aria-label="Settings"></button></div></div>
      <div id="wx"></div>
      <div class="mb-sec"><div class="mb-sh"><h2>Your day</h2><span id="d-s"></span></div><div class="mb-day" id="day"></div></div>
      <div class="mb-sec" data-f="news"><div class="mb-sh"><h2>Top stories</h2><span id="n-s"></span></div>
        <div class="mb-seg"><div class="ui-seg" id="n-seg" data-panes="n-panes"><button type="button" class="on" aria-selected="true">Top stories</button><button type="button" aria-selected="false">Most read</button><button type="button" aria-selected="false">Tech</button></div></div>
        <div id="n-panes"><div class="ui-pane"><div id="news"></div></div><div class="ui-pane" hidden><div id="reads"></div></div><div class="ui-pane" hidden><div id="tech"></div></div></div>
      </div>
      <div class="mb-sec" data-f="pic"><div class="mb-sh"><h2>Picture of the day</h2><span id="p-s"></span></div><div id="pic"></div><div id="long"></div></div>
      <div class="mb-sec" data-f="otd"><div class="mb-sh"><h2>On this day</h2><span id="o-s"></span></div><div id="otd"></div></div>
      <!--lines>--><div class="mb-sec" data-f="sport"><div class="mb-sh"><h2>Your team</h2><span id="s-s"></span></div><div id="sport"></div></div><!--<lines-->
      <div class="mb-sec" data-f="money"><div class="mb-sh"><h2>Money</h2><span id="m-s"></span></div><div id="money"></div></div>
      <div class="mb-sec" data-f="word"><div class="mb-sh"><h2>Word of the day</h2><button class="lnk" type="button" id="w-all"></button></div><div id="word"></div></div>
      <div id="end"></div>
      <div style="height:28px"></div>
    </div></div>
  </section>

  <!-- the weather, in full -->
  <section class="ui-screen" id="wxs" hidden>
    <div class="ui-scroll" id="wxs-scroll"><div class="mb-in">
      <div class="mb-band" id="b-band"></div>
      <div class="mb-sec" style="margin-top:22px"><div class="mb-sh"><h2>Today</h2><span id="b-tday"></span></div><div class="mb-panel" id="b-parts"></div></div>
      <div class="mb-sec"><div class="mb-sh"><h2>Next 24 hours</h2></div><div class="mb-chart" id="b-chart"></div></div>
      <div class="mb-sec"><div class="mb-sh"><h2 id="b-dt">14 days</h2></div><div class="mb-days14" id="b-days"></div></div>
      <div class="mb-sec"><div class="mb-sh"><h2>Right now</h2></div><div class="mb-tiles" id="b-tiles"></div></div>
      <p class="mb-src" style="text-align:center;margin:22px var(--side) 0" id="b-src">Weather and air quality from Open-Meteo</p>
      <div style="height:30px"></div>
    </div></div>
  </section>

  <!-- your words -->
  <section class="ui-screen" id="words" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Your words</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="mb-in">
      <div class="ui-head"><h1 class="ui-largetitle">Your words</h1></div>
      <div id="wl"></div>
      <div style="height:24px"></div>
    </div></div>
  </section>

  <section class="ui-screen" id="set" data-sub="Your morning, on this phone" hidden>
    <header class="ui-nav"><div class="ui-nav-l"><button class="ui-navbtn back" type="button" data-back></button></div><div class="ui-nav-title">Settings</div><div class="ui-nav-r"></div></header>
    <div class="ui-scroll"><div class="mb-in">
      <div class="ui-head"><h1 class="ui-largetitle">Settings</h1></div>
      <div class="ui-section" style="margin-top:14px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-place"><span class="ui-row-icon"><svg class="ui-i" viewBox="0 0 24 24" aria-hidden="true"><use href="#ui-pin"/></svg></span><span class="ui-row-main"><span class="ui-row-title">Your places</span><span class="ui-row-sub" id="st-place-s"></span></span></button>
      </div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Temperature</h3></div><div class="ui-pad"><div class="ui-seg" id="st-temp"><button type="button" data-v="c">°C</button><button type="button" data-v="f">°F</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Wind</h3></div><div class="ui-pad"><div class="ui-seg" id="st-wind"><button type="button" data-v="mph">mph</button><button type="button" data-v="kmh">km/h</button></div></div></div>
      <div class="ui-section" style="margin-top:22px"><div class="ui-section-head"><h3 class="ui-headline">Your money</h3></div><div class="ui-pad"><div class="ui-seg" id="st-cur"><button type="button" data-v="GBP">£ Pounds</button><button type="button" data-v="USD">$ Dollars</button><button type="button" data-v="EUR">€ Euros</button></div></div></div>
      <!--lines>--><div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <button class="ui-row" type="button" id="st-team"><span class="ui-row-icon"><svg class="ui-i" viewBox="0 0 24 24" aria-hidden="true"><use href="#ui-trophy"/></svg></span><span class="ui-row-main"><span class="ui-row-title">Your team</span><span class="ui-row-sub" id="st-team-s"></span></span></button>
      </div></div><!--<lines-->
      <div class="ui-section" style="margin-top:22px"><div class="ui-list">
        <div class="ui-row"><span class="ui-row-icon"><svg class="ui-i" viewBox="0 0 24 24" aria-hidden="true"><use href="#ui-repeat"/></svg></span><span class="ui-row-main"><span class="ui-row-title">Carry over what's left</span><span class="ui-row-sub">Things not done yesterday come back today</span></span><button class="ui-switch" type="button" role="switch" id="st-carry" aria-label="Carry over what's left"></button></div>
        <button class="ui-row" type="button" id="st-copy"><span class="ui-row-main"><span class="ui-row-title">Copy today's brief</span><span class="ui-row-sub">As text, to send to someone</span></span></button>
        <button class="ui-row" type="button" id="st-wipe" data-confirm="Your places, your list, your team, your words and everything kept in this app. You can undo it straight after."><span class="ui-row-main"><span class="ui-row-title" style="color:var(--bad)">Delete everything</span></span></button>
      </div></div>
    </div></div>
  </section>
</div>

<!-- your places -->
<div class="ui-sheet" id="sh-place" hidden role="dialog" aria-label="Your places">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Your places</h2><button class="ui-navbtn" type="button" data-close="sh-place">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <div class="mb-places" id="pl-mine"></div>
    <input enterkeyhint="search" class="ui-input" id="pl-q" type="search" autocomplete="off" placeholder="Add a town or city, like Leeds" style="margin-top:12px">
    <div class="mb-places" id="pl-list"></div>
    <div style="height:12px"></div>
  </div></div>
</div>

<!-- one story, one page, the picture -->
<div class="ui-sheet" id="sh-read" hidden role="dialog" aria-label="The story">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2 id="rd-t">Story</h2><button class="ui-navbtn" type="button" data-close="sh-read">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad mb-read" id="rd-body"></div></div>
</div>

<!-- listen to the brief -->
<div class="ui-sheet" id="sh-listen" hidden role="dialog" aria-label="Listen">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Listen</h2><button class="ui-navbtn" type="button" id="ls-done">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad mb-player">
    <div class="disc" id="ls-disc"></div>
    <h3 id="ls-t">Your brief</h3>
    <p id="ls-now"></p>
    <div class="mb-ctl"><button type="button" id="ls-prev" aria-label="Back a part"></button><button class="main" type="button" id="ls-play" aria-label="Play"></button><button type="button" id="ls-next" aria-label="Next part"></button></div>
    <div class="ui-seg" id="ls-rate" style="max-width:260px;margin:12px auto 0"><button type="button" data-v="0.9">Slower</button><button type="button" data-v="1">Normal</button><button type="button" data-v="1.15">Faster</button></div>
    <div class="mb-chap" id="ls-chap"></div>
  </div></div>
</div>

<!--lines>--><!-- your team -->
<div class="ui-sheet" id="sh-team" hidden role="dialog" aria-label="Your team">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><button class="ui-navbtn" type="button" data-close="sh-team">Cancel</button><h2>Your team</h2><span></span></div>
  <div class="ui-sheet-body"><div class="ui-pad">
    <p class="ui-sub" style="margin:0 0 10px">Pick the league, then the team.</p>
    <div class="mb-leagues" id="tm-lg"></div>
    <div class="mb-teams" id="tm-list"></div>
    <button class="ui-btn gray block" type="button" id="tm-off" style="margin-top:14px">Stop following a team</button>
    <div style="height:12px"></div>
  </div></div>
</div><!--<lines-->

<!-- test yourself -->
<div class="ui-sheet" id="sh-quiz" hidden role="dialog" aria-label="Test yourself">
  <div class="ui-sheet-grab"></div>
  <div class="ui-sheet-head"><span></span><h2>Test yourself</h2><button class="ui-navbtn" type="button" data-close="sh-quiz">Done</button></div>
  <div class="ui-sheet-body"><div class="ui-pad mb-quiz" id="qz"></div></div>
</div>
<script>
(async function () {
  'use strict';
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = UI.esc, icon = UI.icon, ymd = UI.ymd, KEY = 'brief:v1', IKEY = 'brief:img', host = window.host || null;
  var can = function () { return !!(host && typeof host.web === 'function'); };
  var uid = function () { return Math.random().toString(36).slice(2, 10); };
  var DEMO = root.getAttribute('data-demo') === '1';
  var HR = 36e5, DAY = 864e5;

  // the app's own drawings for what the kit has no icon for, in the kit's line style
  var OWN = {
    wind: 'M3 9h10.5a3 3 0 1 0-3-3M3 15h14.5a3 3 0 1 1-3 3M3 12h7',
    phones: 'M4 15v-2a8 8 0 0 1 16 0v2M4 15h3v5H6a2 2 0 0 1-2-2zM20 15h-3v5h1a2 2 0 0 0 2-2z',
    thermo: 'M10 4.5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7',
    eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z',
    gauge: 'M4.5 17a8 8 0 1 1 15 0M12 13l3.5-4M10.5 17h3',
    rise: 'M4 18h16M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.5 12 4l2.5 2.5M4.6 11.6 6 13M19.4 11.6 18 13',
    up2: 'M12 18.5V6M6.5 11.5 12 6l5.5 5.5',
    down2: 'M12 5.5V18M6.5 12.5 12 18l5.5-5.5',
    pin: 'M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11zM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    air: 'M3.5 8.5c1.9-1.4 3.8-1.4 5.7 0s3.8 1.4 5.7 0 3.8-1.4 5.6 0M3.5 12.5c1.9-1.4 3.8-1.4 5.7 0s3.8 1.4 5.7 0 3.8-1.4 5.6 0M3.5 16.5c1.9-1.4 3.8-1.4 5.7 0s3.8 1.4 5.7 0 3.8-1.4 5.6 0',
    flower: 'M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM12 10c-1.7-2.3-1.7-4.3 0-6.2 1.7 1.9 1.7 3.9 0 6.2zM14 12c2.3-1.7 4.3-1.7 6.2 0-1.9 1.7-3.9 1.7-6.2 0zM12 14c1.7 2.3 1.7 4.3 0 6.2-1.7-1.9-1.7-3.9 0-6.2zM10 12c-2.3 1.7-4.3 1.7-6.2 0 1.9-1.7 3.9-1.7 6.2 0z',
    ball: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8.2l3 2.2-1.1 3.5h-3.8L9 10.4zM12 8.2V3.6M15 10.4l4.2-1.4M13.9 13.9l2.6 3.5M10.1 13.9l-2.6 3.5M9 10.4 4.8 9'
  };
  function ownIcons() {
    var d = document.querySelector('#ui-sprite defs'); if (!d) return;
    Object.keys(OWN).forEach(function (k) { if (document.getElementById('ui-' + k)) return; var y = document.createElementNS('http://www.w3.org/2000/svg', 'symbol'); y.setAttribute('id', 'ui-' + k); y.setAttribute('viewBox', '0 0 24 24'); var pa = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pa.setAttribute('d', OWN[k]); y.appendChild(pa); d.appendChild(y); });
  }
  ownIcons(); document.addEventListener('DOMContentLoaded', ownIcons);

  /* ---------- what is kept ---------- */
  var S;
  try { S = await UI.store.get(KEY); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.set = Object.assign({ temp: 'c', wind: 'mph', cur: 'GBP', carry: true, rate: 1 }, S.set || {});
  // one place became several (the first is home)
  if (!Array.isArray(S.places)) S.places = S.place && typeof S.place === 'object' ? [S.place] : [];
  delete S.place;
  S.places = S.places.filter(function (p) { return p && typeof p.lat === 'number' && typeof p.lon === 'number'; }).slice(0, 5);
  S.pi = Math.max(0, Math.min(S.places.length - 1, S.pi | 0));
  S.day = S.day && typeof S.day === 'object' ? S.day : { date: '', items: [] };
  S.day.items = Array.isArray(S.day.items) ? S.day.items : [];
  S.cache = S.cache && typeof S.cache === 'object' ? S.cache : {};
  S.team = S.team && S.team.lg && S.team.name ? S.team : null;
  S.words = S.words && typeof S.words === 'object' ? S.words : {};
  S.words.seen = Array.isArray(S.words.seen) ? S.words.seen : [];
  S.words.saved = Array.isArray(S.words.saved) ? S.words.saved : [];
  S.reads = Array.isArray(S.reads) ? S.reads : [];
  S.qbest = S.qbest | 0;
  var save = function () { UI.store.set(KEY, S); };
  // pictures are kept apart from everything else, so ticking off a task never rewrites them
  var IMG;
  try { IMG = await UI.store.get(IKEY); } catch (e) { IMG = null; }
  if (!IMG || typeof IMG !== 'object') IMG = {};
  var saveImg = function () { UI.store.set(IKEY, IMG); };
  var place = function () { return S.places[S.pi] || null; };
  var pkey = function (p) { return p ? p.lat.toFixed(2) + ',' + p.lon.toFixed(2) : ''; };
  // weather kept before places became several belongs to the first place
  if (S.cache.wx && !S.cache.wx.k && S.places[0]) S.cache.wx.k = pkey(S.places[0]);

  /* ---------- small sums ---------- */
  var tC = function (c) { return c == null || isNaN(c) ? '–' : S.set.temp === 'f' ? Math.round(c * 9 / 5 + 32) : Math.round(c); };
  var wsp = function (k) { return k == null ? null : S.set.wind === 'kmh' ? Math.round(k) : Math.round(k * 0.621371); };
  var wu = function () { return S.set.wind === 'kmh' ? 'km/h' : 'mph'; };
  var ago = function (at) { var m = Math.round((Date.now() - at) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : 'yesterday'; };
  var pct = function (n) { return (n > 0 ? '+' : '') + n.toFixed(Math.abs(n) < 0.1 && n !== 0 ? 2 : 1) + '%'; };
  var KIND_TEXT = { clear: 'Clear', partly: 'Partly cloudy', cloud: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', storm: 'Thunder' };
  var BF_KMH = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
  var BF_NAME = ['Calm', 'Light air', 'Light breeze', 'Gentle breeze', 'Moderate breeze', 'Fresh breeze', 'Strong breeze', 'Near gale', 'Gale', 'Strong gale', 'Storm', 'Violent storm', 'Hurricane force'];
  var force = function (k) { var f = 0; while (f < 12 && (k || 0) >= BF_KMH[f]) f++; return f; };
  function windPhrase(k) { var f = force(k); return f <= 2 ? 'light winds' : f === 3 ? 'a gentle breeze' : f === 4 ? 'a moderate breeze' : f === 5 ? 'a fresh breeze' : f <= 7 ? 'strong winds' : f <= 9 ? 'gales' : 'storm-force winds'; }
  var PT16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  var PT8 = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  var dir16 = function (d) { return d == null ? '' : PT16[Math.round(((d % 360) + 360) % 360 / 22.5) % 16]; };
  var dir8 = function (d) { return d == null ? '' : PT8[Math.round(((d % 360) + 360) % 360 / 45) % 8]; };
  function uvLevel(u) { u = u || 0; return u < 3 ? 'Low' : u < 6 ? 'Moderate' : u < 8 ? 'High' : u < 11 ? 'Very high' : 'Extreme'; }
  var UV_SAY = { Low: 'No sun protection needed today.', Moderate: 'Wear sunscreen if you are out for a long time.', High: 'Sunscreen and shade around the middle of the day.', 'Very high': 'Avoid being out in the midday sun.', Extreme: 'Stay out of the sun at midday if you can.' };
  function aqLevel(a) { return a == null ? '' : a < 20 ? 'Good' : a < 40 ? 'Fair' : a < 60 ? 'Moderate' : a < 80 ? 'Poor' : a < 100 ? 'Very poor' : 'Extremely poor'; }
  var AQ_SAY = { Good: 'The air is clean. Enjoy your usual time outdoors.', Fair: 'Enjoy your usual time outdoors.', Moderate: 'Fine for most people. If you have heart or lung problems, take it easier outdoors if you feel unwell.', Poor: 'Think about cutting down hard exercise outdoors, especially if you have symptoms.', 'Very poor': 'Cut down hard exercise outdoors. People with heart or lung problems should avoid it.', 'Extremely poor': 'Avoid hard exercise outdoors today.' };
  function pollenLevel(n) { return n == null ? null : n <= 0 ? 'None' : n < 30 ? 'Low' : n < 50 ? 'Moderate' : n < 150 ? 'High' : 'Very high'; }
  function visLevel(m) { if (m == null) return ''; var k = m / 1000; return k > 40 ? 'Excellent' : k > 20 ? 'Very good' : k > 10 ? 'Good' : k > 4 ? 'Moderate' : k > 1 ? 'Poor' : 'Very poor'; }
  var hm = function (sec) { if (sec == null) return '–'; var m = Math.round(sec / 60); return Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; };
  var dayName = function (d, i) { return i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' }); };
  // the moon, worked out on the phone (an average month from a known new moon)
  var SYN = 29.530588853, NEW0 = Date.UTC(2000, 0, 6, 18, 14);
  function moonAge(t) { var a = ((t - NEW0) / DAY) % SYN; return a < 0 ? a + SYN : a; }
  // a quarter or a full or new moon is named within a day of its exact time, as the almanacs do
  function moonName(a) { return a < 1 ? 'New moon' : a < 6.38 ? 'Waxing crescent' : a < 8.38 ? 'First quarter' : a < 13.77 ? 'Waxing gibbous' : a < 15.77 ? 'Full moon' : a < 21.15 ? 'Waning gibbous' : a < 23.15 ? 'Last quarter' : a < 28.53 ? 'Waning crescent' : 'New moon'; }

  /* ---------- weather drawings ---------- */
  // live: the big picture moves gently (a cloud drifts, rain falls, the sun glows); still under Reduce Motion
  function wxArt(kind, day, light, live) {
    var L = live ? ' ' : '';
    var sun = '<g' + (live ? ' class="ui-breathe"' : '') + '><circle cx="30" cy="26" r="15" fill="#ffd15c" opacity=".28"/></g><circle cx="30" cy="26" r="11" fill="#ffd15c"/><g stroke="#ffd15c" stroke-width="3.2" stroke-linecap="round"><path d="M30 6v5M30 41v5M10 26h5M45 26h5M15.9 11.9l3.5 3.5M40.6 36.6l3.5 3.5M15.9 40.1l3.5-3.5M40.6 15.4l3.5-3.5"/></g>';
    var moon = '<path d="M38 12a15 15 0 1 0 8 26 12 12 0 1 1-8-26z" fill="#f4eecb"/>' + (live ? '<circle class="ui-twinkle" cx="14" cy="14" r="1.6" fill="#fff"/><circle class="ui-twinkle" style="animation-delay:-1.4s" cx="22" cy="6" r="1.2" fill="#fff"/><circle class="ui-twinkle" style="animation-delay:-2.6s" cx="52" cy="50" r="1.3" fill="#fff"/>' : '');
    var CL = light ? '#c3cedb' : '#ffffff', CS = light ? '#9aa7b8' : '#c9cfdc';
    var cloud = function (x, y, c, cls) { return '<g' + (cls ? ' class="' + cls + '"' : '') + '><path d="M' + (x + 8) + ' ' + (y + 22) + 'h28a10 10 0 0 0 0-20 13 13 0 0 0-25-3A10 10 0 0 0 ' + (x + 8) + ' ' + (y + 22) + 'z" fill="' + c + '"/></g>'; };
    var dc = light ? '#3a87d6' : '#9fd0ff';
    var drops = '<g stroke="' + dc + '" stroke-width="3.2" stroke-linecap="round">' + (live ? '<path class="mb-drop" d="M24 50l-3 7"/><path class="mb-drop" style="animation-delay:-.45s" d="M34 50l-3 7"/><path class="mb-drop" style="animation-delay:-.9s" d="M44 50l-3 7"/>' : '<path d="M24 50l-3 7M34 50l-3 7M44 50l-3 7"/>') + '</g>';
    var snow = '<g fill="' + (light ? '#8fb3d9' : '#fff') + '">' + (live ? '<circle class="mb-drop" cx="22" cy="53" r="2.6"/><circle class="mb-drop" style="animation-delay:-.6s" cx="33" cy="56" r="2.6"/><circle class="mb-drop" style="animation-delay:-1s" cx="44" cy="53" r="2.6"/>' : '<circle cx="22" cy="53" r="2.6"/><circle cx="33" cy="56" r="2.6"/><circle cx="44" cy="53" r="2.6"/>') + '</g>';
    var bolt = '<path d="M35 44l-8 12h7l-4 10 11-14h-7l4-8z" fill="#ffd15c"/>';
    var cc = live ? 'ui-bob' : '';
    var body;
    if (kind === 'clear') body = day ? sun : moon;
    else if (kind === 'partly') body = '<g transform="translate(6 -4) scale(.85)">' + (day ? sun : moon) + '</g>' + cloud(10, 22, CL, cc);
    else if (kind === 'fog') body = cloud(10, 14, light ? '#cfd8e3' : '#e6ecf3', cc) + '<g stroke="' + (light ? '#cfd8e3' : '#e6ecf3') + '" stroke-width="3.2" stroke-linecap="round" opacity=".85"><path d="M14 46h36M20 54h28"/></g>';
    else body = cloud(10, 16, kind === 'storm' ? CS : CL, cc) + (kind === 'snow' ? snow : kind === 'storm' ? bolt : drops);
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' + body + '</svg>';
  }
  var isDay = function (h) { if (typeof h.day === 'boolean') return h.day; var n = +String(h.time).slice(0, 2); return n >= 8 && n < 16; };
  // an arrow pointing the way the wind blows (it comes from dir)
  var windArrow = function (d, cls) { return '<svg class="ui-i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(' + (((d || 0) + 180) % 360) + 'deg)"><path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/></svg>'; };

  /* ---------- pictures for stories with none: drawn here, by what the story is about ---------- */
  function topicOf(t) {
    t = String(t || '').toLowerCase();
    if (/\\b(kill|killed|dies|died|dead|death|deaths|attack|war|bomb|shooting|murder|crash|explosion|explosions|hostage)\\b/.test(t)) return 'globe';
    if (/storm|snow|rain|flood|weather|heatwave|wildfire|hurricane|typhoon|cyclone/.test(t)) return 'weather';
    if (/football|cup|league|match|olympic|tennis|cricket|rugby|champion|tournament|grand prix|marathon/.test(t)) return 'sport';
    if (/election|parliament|government|president|minister|vote|court|law|impeach|assembly|senate|congress|referendum/.test(t)) return 'civic';
    if (/space|nasa|rocket|moon|mars|satellite|telescope|orbit|astronaut|comet|asteroid/.test(t)) return 'space';
    if (/earthquake|volcano|eruption|tsunami/.test(t)) return 'globe';
    if (/science|study|vaccine|research|scientist|species|discover|fossil|dinosaur|museum|archaeolog/.test(t)) return 'science';
    return 'globe';
  }
  function topicArt(t) {
    var k = topicOf(t), sky = '<defs><linearGradient id="ta-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe2fb"/><stop offset="1" stop-color="#eef4fd"/></linearGradient></defs><rect width="320" height="140" fill="url(#ta-s)"/>', b = '';
    if (k === 'weather') b = '<path d="M0 112q80-26 160-6t160-4v38H0z" fill="#b8cde6"/><path d="M0 124q90-18 170-2t150-2v20H0z" fill="#9db7d6"/><g class="ui-bob"><path d="M118 70h76a20 20 0 0 0 0-40 26 26 0 0 0-49-6 20 20 0 0 0-27 46z" fill="#fff"/></g><g stroke="#3a87d6" stroke-width="4" stroke-linecap="round"><path d="M130 82l-5 11M152 82l-5 11M174 82l-5 11M196 82l-5 11"/></g>';
    else if (k === 'sport') b = '<rect y="92" width="320" height="48" fill="#5cae5c"/><path d="M0 92h320" stroke="#fff" stroke-width="3" opacity=".7"/><ellipse cx="160" cy="116" rx="44" ry="12" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M40 92V52M280 92V52" stroke="#8f9aa8" stroke-width="5"/><g fill="#ffd15c"><circle cx="40" cy="46" r="8"/><circle cx="280" cy="46" r="8"/></g><g class="ui-bob"><circle cx="160" cy="70" r="15" fill="#fff" stroke="#17181c" stroke-width="2.5"/><path d="M160 61l7 5-3 8h-8l-3-8z" fill="#17181c"/></g>';
    else if (k === 'civic') b = '<path d="M60 128h200v6H60z" fill="#8f9aa8"/><path d="M76 120h168v8H76z" fill="#a8b3c1"/><path d="M84 66h152v54H84z" fill="#e9edf2"/><path d="M76 66l84-34 84 34z" fill="#cfd6df"/><g fill="#a8b3c1"><rect x="96" y="72" width="10" height="46"/><rect x="122" y="72" width="10" height="46"/><rect x="148" y="72" width="10" height="46"/><rect x="174" y="72" width="10" height="46"/><rect x="200" y="72" width="10" height="46"/><rect x="214" y="72" width="10" height="46"/></g><path class="ui-wave" d="M160 32V14h18l-4 5 4 5h-18" fill="#2f6fd6" stroke="#2f6fd6" stroke-width="1.5"/>';
    else if (k === 'space') b = '<rect width="320" height="140" fill="#1d2a54"/><g fill="#fff"><circle class="ui-twinkle" cx="40" cy="30" r="1.6"/><circle cx="90" cy="70" r="1.2"/><circle class="ui-twinkle" style="animation-delay:-1.5s" cx="250" cy="24" r="1.8"/><circle cx="290" cy="90" r="1.3"/><circle cx="200" cy="110" r="1.1"/><circle class="ui-twinkle" style="animation-delay:-2.3s" cx="130" cy="18" r="1.4"/></g><circle cx="262" cy="104" r="34" fill="#c9cfdc"/><circle cx="252" cy="96" r="6" fill="#aab3c4"/><circle cx="276" cy="114" r="8" fill="#aab3c4"/><g class="ui-bob"><path d="M150 96l10-46 10 46z" fill="#f4f6fa"/><path d="M150 96l-8 12h36l-8-12z" fill="#e2463a"/><circle cx="160" cy="76" r="5" fill="#6fb6f2"/><path d="M154 108l6 14 6-14z" fill="#ffd15c"/></g>';
    else if (k === 'science') b = '<path d="M0 116q80-14 160-4t160 0v28H0z" fill="#cfe6cf"/><g class="ui-sway"><path d="M160 116c0-30 0-46 0-60" stroke="#4f9a5a" stroke-width="5" stroke-linecap="round"/><path d="M160 84c-22-2-34-16-34-32 20 0 32 14 34 32zM160 72c20-4 30-18 28-34-18 2-28 16-28 34z" fill="#62b36d"/></g><circle cx="96" cy="64" r="20" fill="none" stroke="#8f9aa8" stroke-width="5"/><path d="M110 78l18 18" stroke="#8f9aa8" stroke-width="7" stroke-linecap="round"/>';
    else b = '<g class="ui-orbit"><circle cx="160" cy="70" r="46" fill="#6fb6f2"/><path d="M128 44q14 6 12 20t10 14q14 2 10 18M178 32q-6 12 6 18t4 22q-4 12 10 16" fill="none" stroke="#5cae5c" stroke-width="10" stroke-linecap="round"/></g><circle cx="160" cy="70" r="46" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>';
    return '<svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + sky + b + '</svg>';
  }
  /*lines>*/
  // a shield in a colour worked out from the team's name, with its short name
  function crest(name, short) {
    var cols = ['#c8102e', '#1d428a', '#00843d', '#6c1d45', '#f5a800', '#034694', '#241f20', '#d71920'], h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    var c = cols[h % cols.length], t = esc(String(short || name.slice(0, 3)).slice(0, 3).toUpperCase());
    return '<svg viewBox="0 0 52 58" aria-hidden="true"><path d="M26 2 48 9v18c0 15-9 24-22 29C13 51 4 42 4 27V9z" fill="' + c + '"/><path d="M26 2 48 9v18c0 15-9 24-22 29z" fill="#fff" opacity=".12"/><path d="M8 12h36" stroke="#fff" stroke-width="2" opacity=".5"/><text x="26" y="35" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-size="13" font-weight="800" fill="#fff">' + t + '</text></svg>';
  }
  /*<lines*/
  var ART_WHERE = '<svg class="art" viewBox="0 0 84 64" aria-hidden="true"><g class="ui-breathe"><circle cx="30" cy="24" r="17" fill="#ffd15c" opacity=".3"/></g><circle cx="30" cy="24" r="12" fill="#ffd15c"/><g class="ui-bob"><path d="M22 54h44a12 12 0 0 0 0-24 16 16 0 0 0-31-3 12 12 0 0 0-13 27z" fill="#cfe2fb"/></g><path d="M64 10s-6 6-6 11a6 6 0 0 0 12 0c0-5-6-11-6-11z" fill="#2f6fd6"/><circle cx="64" cy="21" r="2.4" fill="#fff"/></svg>';
  /*lines>*/
  var ART_BALL = '<svg viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="16" ry="3.5" fill="#000" opacity=".1"/><g class="ui-bob"><circle cx="32" cy="30" r="22" fill="#fff" stroke="#17181c" stroke-width="2.5"/><path d="M32 19l9 6.5-3.4 10.6H26.4L23 25.5z" fill="#17181c"/><path d="M32 19V8.5M41 25.5l10-3.5M37.6 36.1l6 8.6M26.4 36.1l-6 8.6M23 25.5l-10-3.5" stroke="#17181c" stroke-width="2.2"/></g></svg>';
  /*<lines*/
  var ART_CUP = '<svg class="art" viewBox="0 0 92 70" aria-hidden="true"><g class="ui-bob" fill="none" stroke="#c3cedb" stroke-width="3" stroke-linecap="round"><path d="M36 16c-4-5 4-8 0-13M46 18c-4-5 4-8 0-13M56 16c-4-5 4-8 0-13"/></g><ellipse cx="46" cy="64" rx="30" ry="4" fill="#000" opacity=".08"/><path d="M22 26h48l-4 28a8 8 0 0 1-8 7H34a8 8 0 0 1-8-7z" fill="#f2a93b"/><path d="M70 32h4a8 8 0 0 1 0 16h-6" fill="none" stroke="#f2a93b" stroke-width="4.5"/><path d="M22 26h48" stroke="#d88a1d" stroke-width="3" stroke-linecap="round"/><path d="M38 40l5 5 10-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ART_BOOK = '<svg viewBox="0 0 76 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="76" height="100" fill="#f3e6cf"/><rect x="12" y="12" width="52" height="76" rx="4" fill="#9d3b2f"/><rect x="12" y="12" width="7" height="76" fill="#7d2c22"/><path d="M26 30h30M26 38h22" stroke="#f3e6cf" stroke-width="3" stroke-linecap="round"/><circle cx="41" cy="62" r="9" fill="none" stroke="#f2a93b" stroke-width="2.5"/></svg>';
  function discArt(on) {
    return '<svg viewBox="0 0 150 150" aria-hidden="true"><g' + (on ? ' class="ui-breathe"' : '') + '><circle cx="75" cy="75" r="70" fill="var(--accent)" opacity=".12"/><circle cx="75" cy="75" r="56" fill="var(--accent)" opacity=".16"/></g><circle cx="75" cy="75" r="42" fill="var(--accent)"/><g fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"><path d="M58 82v-8a17 17 0 0 1 34 0v8"/><path d="M55 80h7v15h-3a4 4 0 0 1-4-4zM95 80h-7v15h3a4 4 0 0 0 4-4z" fill="#fff"/></g></svg>';
  }
  function moonSvg(age) {
    var p = age / SYN, r = 26, waxing = p < 0.5, k = Math.cos(2 * Math.PI * p), rx = Math.abs(k) * r;
    var so = waxing ? 1 : 0, si = waxing ? (k > 0 ? 0 : 1) : (k > 0 ? 1 : 0);
    return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#2a3550"/><path d="M32 6A' + r + ' ' + r + ' 0 0 ' + so + ' 32 58A' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + si + ' 32 6Z" fill="#f4eecb"/><circle cx="25" cy="24" r="3" fill="#000" opacity=".06"/><circle cx="38" cy="40" r="4" fill="#000" opacity=".06"/></svg>';
  }

  /* ---------- example content, for a look at it only ---------- */
  var svgUrl = function (s) { return 'data:image/svg+xml;utf8,' + encodeURIComponent(s); };
  function demoLead() {
    return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb4cc"/><stop offset="1" stop-color="#dfe7f0"/></linearGradient></defs><rect width="320" height="180" fill="url(#s)"/><g fill="#fff" opacity=".85"><circle cx="30" cy="20" r="2"/><circle cx="80" cy="44" r="1.6"/><circle cx="140" cy="16" r="2.2"/><circle cx="210" cy="36" r="1.8"/><circle cx="270" cy="18" r="2"/><circle cx="300" cy="56" r="1.5"/><circle cx="60" cy="70" r="1.7"/><circle cx="180" cy="64" r="1.4"/></g><path d="M0 104l50-34 40 22 46-40 52 36 44-26 88 42v76H0z" fill="#f4f7fb"/><path d="M0 104l50-34 40 22 46-40 52 36 44-26 88 42" fill="none" stroke="#c9d5e3" stroke-width="2"/><path d="M0 130q80-20 160-6t160-8v64H0z" fill="#e9eff6"/><g fill="#7d8a9b"><rect x="70" y="118" width="180" height="8" rx="2"/><path d="M84 126h12v40H84zM124 126h12v40h-12zM164 126h12v40h-12zM204 126h12v40h-12z"/><path d="M84 126q16 18 52 0M124 126q16 18 52 0M164 126q16 18 52 0" fill="none" stroke="#7d8a9b" stroke-width="4"/></g><g><rect x="104" y="98" width="74" height="20" rx="5" fill="#c8102e"/><rect x="180" y="100" width="56" height="18" rx="4" fill="#d9dee6"/><g fill="#fff"><rect x="114" y="103" width="10" height="7" rx="1.5"/><rect x="130" y="103" width="10" height="7" rx="1.5"/><rect x="146" y="103" width="10" height="7" rx="1.5"/><rect x="188" y="104" width="9" height="6" rx="1.5"/><rect x="203" y="104" width="9" height="6" rx="1.5"/><rect x="218" y="104" width="9" height="6" rx="1.5"/></g><circle cx="174" cy="108" r="2.5" fill="#ffd15c"/></g><path d="M0 160q90-10 170 2t150-6v24H0z" fill="#fff"/></svg>');
  }
  function demoPotd() {
    return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b87a"/><stop offset=".55" stop-color="#f9d9a8"/><stop offset="1" stop-color="#cfe0ee"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb0cc"/><stop offset="1" stop-color="#47678a"/></linearGradient></defs><rect width="320" height="200" fill="url(#a)"/><circle cx="214" cy="86" r="22" fill="#ffe9b8"/><path d="M0 118l54-58 34 30 50-58 62 64 40-36 80 58v20H0z" fill="#5d6f8d"/><path d="M138 32l14 15-6 2 10 10 12-6M54 60l10 11-5 2" fill="none" stroke="#f4f6fa" stroke-width="3" stroke-linejoin="round"/><path d="M0 128l70-38 50 26 60-30 70 30 70-18v40H0z" fill="#3f516f"/><rect y="136" width="320" height="64" fill="url(#w)"/><g fill="#fff" opacity=".35"><rect x="190" y="146" width="48" height="2.5" rx="1"/><rect x="200" y="154" width="30" height="2" rx="1"/><rect x="40" y="170" width="70" height="2" rx="1"/></g><path d="M0 126q60-8 120 0t120-2 80 2v12H0z" fill="#fff" opacity=".55"/><path d="M0 188q60-12 110-2l-30 14H0z" fill="#2e3f58"/></svg>');
  }
  function demoLong() {
    return svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 152 200"><defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5f0"/><stop offset="1" stop-color="#dcefff"/></linearGradient></defs><rect width="152" height="200" fill="url(#k)"/><path d="M0 150q40-14 76-6t76-2v58H0z" fill="#3b78b0"/><path d="M20 160l30-22 34 6 30-14 38 26v44H20z" fill="#6b5a4e"/><path d="M64 56h24l8 88H56z" fill="#fff"/><path d="M60 90h32l1 12H59zM58 118h36l1 12H57z" fill="#c8102e"/><rect x="62" y="40" width="28" height="16" rx="3" fill="#2e3f58"/><path d="M60 40l16-12 16 12z" fill="#c8102e"/><circle cx="76" cy="48" r="5" fill="#ffd15c"/><path d="M80 46l60-14v26z" fill="#fff3c4" opacity=".7"/></svg>');
  }
  function demoWx(seed) {
    var now = new Date(), hr = now.getHours(), hours = [], days = [];
    var kinds = seed ? ['cloud', 'cloud', 'partly', 'partly', 'clear', 'clear', 'partly', 'cloud', 'cloud', 'partly', 'clear', 'clear'] : ['partly', 'partly', 'cloud', 'drizzle', 'rain', 'rain', 'cloud', 'partly', 'clear', 'clear', 'clear', 'partly'];
    var rains = seed ? [5, 5, 10, 5, 0, 0, 5, 10, 15, 10, 0, 0] : [10, 15, 30, 65, 80, 70, 40, 15, 5, 0, 0, 5];
    for (var i = 0; i < 24; i++) {
      var h = (hr + i) % 24, dy = h >= 8 && h < 16, w = Math.round(18 + 9 * Math.sin(i / 4));
      hours.push({ time: ('0' + h).slice(-2) + ':00', temp: Math.round(((seed ? 9 : 7) + 3 * Math.sin((h - 9) / 24 * Math.PI * 2)) * 10) / 10, feels: Math.round(((seed ? 7 : 4) + 3 * Math.sin((h - 9) / 24 * Math.PI * 2)) * 10) / 10, rain: rains[i % 12], mm: rains[i % 12] >= 60 ? 0.8 : rains[i % 12] >= 30 ? 0.1 : 0, kind: kinds[i % 12], day: dy, wind: w, gust: Math.round(w * 1.8), dir: Math.round(225 + 25 * Math.sin(i / 6)), uv: dy ? Math.max(0, Math.round((1.2 - Math.abs(h - 12) / 3.5) * 10) / 10) : 0 });
    }
    var dd = [['rain', 9, 3, 80, 4.2], ['partly', 8, 2, 20, 0.2], ['cloud', 7, 1, 30, 0.6], ['clear', 6, -1, 0, 0], ['snow', 3, -2, 60, 2.1], ['partly', 5, 0, 10, 0], ['clear', 7, 1, 0, 0], ['cloud', 8, 3, 40, 1.1], ['rain', 9, 5, 70, 5.3], ['drizzle', 10, 6, 50, 1.4], ['partly', 9, 4, 20, 0.3], ['clear', 8, 2, 5, 0], ['cloud', 7, 3, 30, 0.4], ['partly', 8, 3, 15, 0.1]];
    for (var j = 0; j < 14; j++) { var dt = new Date(); dt.setDate(dt.getDate() + j); var e = dd[(j + (seed ? 3 : 0)) % 14]; days.push({ date: ymd(dt), kind: e[0], text: KIND_TEXT[e[0]], hi: e[1] + (seed ? 2 : 0), lo: e[2] + (seed ? 2 : 0), rain: e[3], mm: e[4], uv: e[0] === 'clear' ? 1 : 0.4, wind: 22 + (j * 7) % 15, gust: 40 + (j * 11) % 20, dir: 200 + (j * 23) % 90, sunrise: '08:1' + Math.min(9, 8 + (j > 6 ? 1 : 0)), sunset: '15:4' + Math.min(9, 6 + (j > 4 ? 1 : 0)), light: 26900 - Math.abs(4 - j) * 18 }); }
    var h0 = hours[0];
    return { now: { temp: h0.temp, feels: h0.feels, kind: h0.kind, text: KIND_TEXT[h0.kind], wind: h0.wind, gust: h0.gust, dir: h0.dir, humidity: seed ? 78 : 86, pressure: seed ? 1018 : 1003, uv: h0.uv, vis: seed ? 32000 : 18000, day: h0.day }, hours: hours, days: days, air: { aqi: seed ? 31 : 17, pm25: 4.6, pm10: 8.2, no2: 12, o3: 51, pollen: { grass: 0, birch: 0, alder: 0, ragweed: 0, olive: 0, mugwort: 0 } } };
  }
  var WORDS = ['serendipity', 'ephemeral', 'petrichor', 'halcyon', 'eloquent', 'luminous', 'quixotic', 'ineffable', 'mellifluous', 'sanguine', 'ebullient', 'lucid', 'wistful', 'resilient', 'gregarious', 'nostalgia', 'meander', 'reverie', 'tenacious', 'whimsical', 'zenith', 'candour', 'effervescent', 'felicity', 'gossamer', 'harbinger', 'idyllic', 'jubilant', 'kindred', 'labyrinth', 'nebulous', 'oblivion', 'panacea', 'quintessential', 'resplendent', 'solace', 'tranquil', 'ubiquitous', 'vivacious', 'zeal', 'aplomb', 'benevolent', 'cacophony', 'dulcet', 'epiphany', 'forlorn', 'gallant', 'hubris', 'incandescent', 'juxtapose', 'languid', 'magnanimous', 'nonchalant', 'opulent', 'paradigm', 'quandary', 'rhetoric', 'sagacious', 'tenuous', 'unfettered', 'vicarious', 'wanderlust', 'zephyr', 'ardent', 'bucolic', 'clandestine', 'diligent', 'enigma', 'fastidious', 'garrulous', 'hiatus', 'impetus', 'jovial', 'kaleidoscope', 'lethargic', 'mercurial', 'nuance', 'oscillate', 'pensive', 'quaint', 'rapport', 'scintillating', 'trepidation', 'unwavering', 'verbose', 'whittle', 'yearn', 'zealous', 'astute', 'brevity', 'cogent', 'demure', 'elated', 'fervent', 'gratitude', 'humble', 'insatiable', 'jaunty', 'keen', 'lament', 'meticulous', 'nimble', 'ominous', 'plethora', 'quell', 'robust', 'serene', 'tactile', 'uncanny', 'vestige', 'wily', 'yonder', 'zest'];
  var todayWord = function () { var n = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 1)) / DAY); return WORDS[n % WORDS.length]; };
  /*lines>*/
  var LEAGUES = [['eng.1', 'Premier League'], ['eng.2', 'Championship'], ['sco.1', 'Scottish Premiership'], ['esp.1', 'La Liga'], ['ger.1', 'Bundesliga'], ['ita.1', 'Serie A'], ['fra.1', 'Ligue 1'], ['usa.1', 'MLS']];
  var DEMO_TEAMS = ['Harbour Town', 'Millbrook United', 'Ashford Rovers', 'Castlegate City', 'Kingsbridge FC', 'Riverside Athletic', 'Northfield Albion', 'Westmoor Wanderers', 'Eastbay United', 'Stonebridge Town', 'Oakley City', 'Fenwick Rovers', 'Highmoor FC', 'Larkspur Athletic', 'Mardale United', 'Pennyfield Town', 'Redcliffe City', 'Saltmarsh FC', 'Thornbury Rovers', 'Underwood United'];
  function demoTable() {
    var pts = [36, 33, 31, 29, 27, 26, 25, 24, 22, 21, 20, 19, 18, 17, 16, 15, 13, 12, 10, 8];
    return DEMO_TEAMS.map(function (t, i) { var w = Math.floor(pts[i] / 3) - 1, dr = pts[i] - 3 * w, l = Math.max(0, 15 - w - dr); return { rank: i + 1, team: t, short: t.replace(/[^A-Z]/g, '').slice(0, 3) || t.slice(0, 3).toUpperCase(), played: w + dr + l, won: w, drawn: dr, lost: l, diff: 18 - i * 2, points: pts[i] }; });
  }
  /*<lines*/
  // weather is kept for each place, so moving between them is instant
  S.cache.wxp = S.cache.wxp && typeof S.cache.wxp === 'object' ? S.cache.wxp : {};
  if (S.cache.wx && S.cache.wx.k && S.cache.wx.v) S.cache.wxp[S.cache.wx.k] = { at: S.cache.wx.at, v: S.cache.wx.v };
  delete S.cache.wx;
  if (DEMO && !S.places.length) {
    S.places = [{ name: 'Leeds', region: 'England', country: 'United Kingdom', lat: 53.8, lon: -1.55 }, { name: 'London', region: 'England', country: 'United Kingdom', lat: 51.51, lon: -0.13 }];
    S.pi = 0;
    S.cache.wxp[pkey(S.places[0])] = { at: Date.now() - 6 * 6e4, v: demoWx(0) };
    S.cache.wxp[pkey(S.places[1])] = { at: Date.now() - 9 * 6e4, v: demoWx(1) };
    S.cache.news = { at: Date.now() - 20 * 6e4, v: { items: [
      { text: 'Heavy snow is forecast across northern England and Scotland this weekend, with travel warnings in place for high roads and rail lines.', pic: { credit: 'Example picture' }, about: [{ title: 'Snow in the United Kingdom', text: 'Snow falls most often in the north and on high ground, where it can lie for weeks in a hard winter. Lower down it usually melts within a day or two, but even a few centimetres can slow roads and railways.' }, { title: 'Weather warnings', text: 'Warnings are given in three colours, yellow, amber and red, by how likely the weather is and how much harm it could do. Yellow means be aware; red means take action now.' }] },
      { text: 'A new survey finds more people are walking or cycling to work than at any time in the last ten years.', about: [{ title: 'Active travel', text: 'Walking, wheeling and cycling for everyday journeys, rather than for sport. Towns encourage it with protected lanes, safer crossings and places to leave bikes.' }] },
      { text: 'A deep-sea expedition photographs a species of glowing squid never seen alive before.', about: [{ title: 'Bioluminescence', text: 'The making of light by living things. Most animals that glow live in the deep sea, where they use light to find food, hide or signal to each other.' }] },
      { text: 'Scientists report a promising early result for a vaccine against a common winter virus in young children.', about: [{ title: 'Winter viruses', text: 'Colds, flu and other viruses spread more in winter, when people spend more time indoors and closer together.' }] },
      { text: 'The national football team names a young squad for its spring friendlies.', about: [] }
    ], onthisday: [{ year: 1773, text: 'A crowd in Boston throws a cargo of tea into the harbour in a protest over taxes.' }, { year: 1903, text: 'The first powered aeroplane flight lasts twelve seconds.' }, { year: 1965, text: 'Two crewed spacecraft meet in orbit for the first time.' }, { year: 1791, text: 'The first ten amendments to the United States Constitution come into force.' }],
      read: [{ title: 'Winter solstice', text: 'The day with the fewest hours of daylight', views: 1240000, ex: 'The winter solstice is the day of the year with the shortest daylight. In the northern half of the world it falls on 21 or 22 December, when the sun reaches its lowest point at midday.' }, { title: 'Aurora', text: 'Natural light display in the night sky', views: 856000, ex: 'An aurora is a display of moving lights in the sky, seen most often near the poles. It happens when particles from the sun meet the air high above the Earth.' }, { title: 'Christmas market', text: 'Street market held in the weeks before Christmas', views: 412000, ex: 'A Christmas market is a street market held in the weeks before Christmas, with stalls selling food, drink and gifts.' }, { title: 'Mince pie', text: 'Small sweet pie of dried fruit and spices', views: 298000, ex: 'A mince pie is a small sweet pie filled with mincemeat, a mixture of dried fruit and spices, eaten mostly at Christmas.' }, { title: 'Robin', text: 'Small bird with an orange breast', views: 187000, ex: 'The robin is a small bird with an orange-red breast, often seen in gardens in winter.' }],
      article: { title: 'The Gull Rock Lighthouse', desc: 'Lighthouse on a stretch of northern coast', pic: { credit: 'Example picture' }, text: 'The Gull Rock Lighthouse stands on a low island off a rocky northern coast. It was built in stone in the nineteenth century after a winter of shipwrecks, and its light could be seen more than twenty miles out to sea. Keepers lived on the rock in turns of a month until the light was made automatic. Today the tower is a home for seabirds, and boats run out to it on calm summer days.' },
      pic: { title: 'Morning mist on a mountain lake', text: 'Mist lifting off a mountain lake at sunrise, with the first light catching the peaks behind.', credit: 'Example picture' } } };
    IMG = { date: ymd(new Date()), items: [demoLead()], pic: demoPotd(), art: demoLong() }; saveImg();
    S.cache.money = { at: Date.now() - 40 * 6e4, v: { rates: { USD: 1.268, EUR: 1.203 }, prev: { USD: 1.265, EUR: 1.205 }, prevDay: 'yesterday', btc: { price: 74120, change24h: 1.8 }, eth: { price: 2640, change24h: -0.4 } } };
    S.cache.tech = { at: Date.now() - 30 * 6e4, v: { items: [{ title: 'A tiny open-source text editor that fits in a single file', points: 812, comments: 214, url: 'example.org/editor' }, { title: 'How a small team rebuilt their search in a weekend', points: 640, comments: 151, url: 'example.org/search' }, { title: 'Show: a pocket synthesiser made from a calculator', points: 455, comments: 98, url: 'example.org/synth' }, { title: 'The hidden maths of train timetables', points: 390, comments: 120, url: 'example.org/trains' }, { title: 'Why old video games still look sharp', points: 301, comments: 77, url: 'example.org/pixels' }] } };
    /*lines>*/
    var sat = new Date(); sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7 || 7)); sat.setHours(15, 0, 0, 0);
    S.team = { lg: 'eng.1', name: 'Kingsbridge FC', short: 'KBF' };
    S.cache.sport = { at: Date.now() - 25 * 6e4, lg: 'eng.1', v: { league: 'League', rows: demoTable(), games: [{ when: sat.toISOString(), state: 'pre', clock: '', home: { name: 'Kingsbridge FC', short: 'KBF', score: null }, away: { name: 'Harbour Town', short: 'HT', score: null }, venue: 'Riverside Park' }] } };
    /*<lines*/
    S.cache.word = { w: todayWord(), v: { word: 'serendipity', phonetic: '/ˌsɛr.ənˈdɪp.ɪ.ti/', meanings: [{ part: 'noun', defs: [{ text: 'The happy chance of finding something good without looking for it.', example: 'By pure serendipity, they met again on the same train.' }] }] } };
    var dago = function (n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getTime(); };
    S.words = { seen: [{ w: 'serendipity', m: 'The happy chance of finding something good without looking for it.', at: dago(0) }, { w: 'petrichor', m: 'The pleasant smell of earth after rain.', at: dago(1) }, { w: 'halcyon', m: 'Calm, peaceful and happy, especially of a time in the past.', at: dago(2) }, { w: 'ephemeral', m: 'Lasting for only a short time.', at: dago(3) }, { w: 'lucid', m: 'Clear and easy to understand.', at: dago(4) }, { w: 'zenith', m: 'The highest point reached by something.', at: dago(5) }], saved: ['petrichor', 'halcyon'] };
    S.day = { date: ymd(new Date()), items: [{ id: uid(), t: 'Reply to the landlord about the boiler', done: true }, { id: uid(), t: 'Book a haircut', done: false }, { id: uid(), t: 'Pick up a birthday card for Mum', done: false, carried: true }] };
    save();
  }

  /* ---------- what the weather means for the day ---------- */
  function summary(now) { var t = String(now.text || KIND_TEXT[now.kind] || '').toLowerCase(); t = t.charAt(0).toUpperCase() + t.slice(1); return now.wind == null ? t : t + ' and ' + windPhrase(now.wind); }
  function headsUp(v) {
    var hs = (v.hours || []).slice(0, 13), d0 = (v.days || [])[0] || {};
    if (!hs.length) return null;
    var first = function (f) { for (var i = 0; i < hs.length; i++) if (f(hs[i], i)) return i; return -1; };
    var i = first(function (h) { return h.kind === 'storm'; });
    if (i >= 0) return { ic: 'bolt', t: i === 0 ? 'Thunder about now. Stay indoors if you can' : 'Thunder possible around ' + hs[i].time };
    i = first(function (h) { return h.kind === 'snow' && (h.rain == null || h.rain >= 40); });
    if (i >= 0) return { ic: 'snow', t: (i === 0 ? 'Snow now' : 'Snow from ' + hs[i].time) + '. Take care on the roads' };
    var wet = function (h) { return (h.rain || 0) >= 60 || (h.mm || 0) >= 0.5; };
    i = first(wet);
    if (i === 0) { var dry = first(function (h, k) { return k > 0 && (h.rain || 0) < 30 && !((h.mm || 0) >= 0.2); }); return { ic: 'umbrella', t: dry > 0 ? 'Rain now, drying up by ' + hs[dry].time : 'Rain on and off all day. Take an umbrella' }; }
    if (i > 0) return { ic: 'umbrella', t: 'Rain likely from ' + hs[i].time + '. Take an umbrella' };
    var temps = hs.map(function (h) { return h.temp; }).filter(function (x) { return x != null; });
    var lo = Math.min.apply(null, temps), hi = Math.max.apply(null, temps);
    if (lo <= 0) return { ic: 'snow', t: 'Frost and ice likely, down to ' + tC(lo) + '°' };
    var g = Math.max.apply(null, hs.map(function (h) { return h.gust || 0; }));
    if (g >= 64) return { ic: 'wind', t: 'Gusts up to ' + wsp(g) + ' ' + wu() + ' today' };
    i = first(function (h) { return h.kind === 'fog'; });
    if (i >= 0) return { ic: 'eye', t: 'Fog around ' + hs[i].time + '. Allow extra time' };
    if ((d0.uv || 0) >= 6) return { ic: 'sun', t: 'UV ' + uvLevel(d0.uv).toLowerCase() + ' around midday. Wear sunscreen' };
    if (hi >= 27) return { ic: 'sun', t: 'Hot, up to ' + tC(hi) + '°. Drink plenty of water' };
    if (hs.every(function (h) { return (h.rain || 0) < 20; })) return { ic: 'check', t: 'Dry for the next 12 hours' };
    return { ic: 'cloud', t: 'A small chance of a shower' };
  }

  /* ---------- what is being looked up, and what came back with nothing (22 December 2026) ----------
     Every lookup goes through Everything, which asks first whether it may. After "Not now", or with no signal, the answer is
     nothing, and the page used to wait on grey blocks for ever with no word of why. A block is there only while its own
     lookup is out (fifteen seconds at most; what comes later is still drawn); after that, one line that asks again. */
  var OUT = {}; // how many lookups are out for each part: wx, news (its picture and this day in history too), tech, money, word and the rest
  var AGAIN = 'Nothing was looked up. Tap to try again.';
  /* Nothing at all is looked up before they ask for it (22 December 2026, row 7.1 of tests/launch.md): the first time, the page is
     what is on the phone already (the day, their own list) and one button. Anybody who has had an answer before gets the day
     looked up as the page opens, as before: what somebody picks to follow is only ever picked from one. */
  var ASKED = false, NONE = false; // the button was tapped since the page opened; and nothing came of it
  var live = function () { var c = S.cache; return DEMO || !can() || ASKED || !!S.set.live || S.places.length > 0 ||/*lines>*/ !!S.team || !!c.sport ||/*<lines*/ !!(c.news || c.tech || c.money || c.word) || Object.keys(c.wxp || {}).length > 0; };
  function getDay() {
    ASKED = true; NONE = false; render();
    fetchAll().then(function (n) { if (n > 0) { S.set.live = true; save(); } else if (n === 0) { ASKED = false; NONE = true; render(); } });
  }
  function gap(part, h, off, top) {
    var st = top ? 'margin-top:16px' : '';
    if (!can()) return '<div class="mb-off" style="' + st + '">' + off + '</div>';
    return OUT[part] ? '<div class="mb-skel" data-gap="' + part + '" style="height:' + h + 'px;' + st + '"></div>' : '<button class="mb-off" type="button" data-gap="' + part + '" style="' + st + '">' + AGAIN + '</button>';
  }
  var PAINT = {
    wx: function () { renderWx(); if (UI.top() === 'wxs') renderWxs(); }, news: function () { renderNews(); renderPic(); renderOtd(); },
    tech: function () { renderTech(); },/*lines>*/ sport: function () { renderSport(); },/*<lines*/ money: function () { renderMoney(); }, word: function () { renderWord(); }
  };
  // one part's lookup, start to end. get draws the part itself when something came, and says whether it did
  async function look(part, get) {
    var paint = function () { if ($('[data-gap="' + part + '"]')) PAINT[part](); }, got = false;
    OUT[part] = (OUT[part] || 0) + 1; paint();
    var p = get(); p.then(function (ok) { if (ok) renderEnd(); }, function () { /* the line says so */ });
    try { got = await Promise.race([p, new Promise(function (r) { setTimeout(r, 15000); })]); } catch (e) { got = false; }
    OUT[part]--; paint(); return !!got;
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('button[data-gap]')) return;
    fetchAll().then(function (n) { if (!n) UI.toast('Still nothing. Try again in a moment'); });
  });

  /* ---------- the page ---------- */
  var greet = function () { var h = new Date().getHours(); return h < 5 ? 'Hello' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
  function hello() {
    $('#h-hello').textContent = greet();
    $('#h-date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + (live() ? ' · ' + readMins() + ' min read' : '');
  }
  var wxC = function () { var p = place(); return p ? S.cache.wxp[pkey(p)] || null : null; };
  var wxNow = function () { var c = wxC(); return c ? c.v : null; };
  function renderWx() {
    var el = $('#wx');
    if (!live()) {
      var both = UI.on('news');
      el.innerHTML = '<div class="mb-where">' + ART_WHERE + '<h3>The weather' + (both ? ' and the news' : '') + '</h3><p>' + (NONE ? 'Nothing was looked up. Tap to try again.' : (both ? 'They come' : 'It comes') + ' from the internet, so nothing is looked up until you ask.') + '</p><button class="ui-btn block" type="button" id="wx-get">Get today\\'s weather' + (both ? ' and news' : '') + '</button></div>';
      $('#wx-get').onclick = getDay; return;
    }
    if (!place()) {
      el.innerHTML = '<div class="mb-where">' + ART_WHERE + '<h3>Where are you?</h3><p>For the weather where you are, each morning.</p><button class="ui-btn block" type="button" id="wx-set">' + icon('search') + ' Find my town</button></div>';
      $('#wx-set').onclick = openPlaces; return;
    }
    var c = wxC(), v = wxNow();
    if (!v || !v.now) { el.innerHTML = gap('wx', 250, 'The weather comes in when this app runs inside Everything.', true); return; }
    var now = v.now, d0 = (v.days || [])[0] || {}, k = now.kind || 'cloud', night = now.day === false, hu = headsUp(v);
    var hrs = (v.hours || []).slice(0, 24).map(function (h, i) { return '<div class="mb-hour"><small>' + (i ? esc(h.time) : 'Now') + '</small>' + wxArt(h.kind, isDay(h)) + '<b>' + tC(h.temp) + '°</b><em>' + (h.rain >= 20 ? h.rain + '%' : '') + '</em></div>'; }).join('');
    var nowH = new Date().getHours() + new Date().getMinutes() / 60, srH = toH(d0.sunrise), ssH = toH(d0.sunset);
    var sun = srH != null && nowH < srH ? ['Sunrise', d0.sunrise] : ssH != null && nowH < ssH ? ['Sunset', d0.sunset] : ['Sunrise', ((v.days || [])[1] || {}).sunrise || d0.sunrise];
    el.innerHTML = '<div class="mb-wx" data-k="' + esc(k) + '"' + (night ? ' data-night' : '') + '>' +
      '<div class="mb-wx-head"><button class="pl" type="button" id="wx-pl" aria-label="Change place">' + icon(S.pi === 0 ? 'home' : 'pin') + '<span>' + esc(place().name) + '</span>' + icon('down') + '</button><small>' + ago(c.at) + '</small></div>' +
      '<button class="mb-wx-body" type="button" id="wx-open" style="display:block;width:100%;text-align:left;color:inherit">' +
      '<span class="mb-wx-main" style="display:flex"><span class="mb-wx-t">' + tC(now.temp) + '°</span><span class="mb-wx-art">' + wxArt(k, !night, false, true) + '</span></span>' +
      '<span class="mb-wx-line" style="display:block">' + esc(summary(now)) + '<small>High ' + tC(d0.hi) + '° · Low ' + tC(d0.lo) + '° · Feels like ' + tC(now.feels) + '°</small></span>' +
      (hu ? '<span class="mb-heads">' + icon(hu.ic) + '<span>' + esc(hu.t) + '</span></span>' : '') + '</button>' +
      '<div class="mb-hours">' + hrs + '</div>' +
      '<button class="mb-wx-foot" type="button" id="wx-open2" style="width:100%;text-align:left;color:inherit"><span>Wind<b>' + windArrow(now.dir) + wsp(now.wind) + ' ' + wu() + '</b></span><span>Rain<b>' + (d0.rain != null ? d0.rain + '%' : '–') + '</b></span><span>UV<b>' + uvLevel(now.uv != null ? now.uv : d0.uv) + '</b></span><span>' + sun[0] + '<b>' + esc(sun[1] || '–') + '</b></span></button></div>';
    $('#wx-open').onclick = openWxs; $('#wx-open2').onclick = openWxs; $('#wx-pl').onclick = openPlaces;
  }
  var toH = function (t) { var m = /^(\\d\\d):(\\d\\d)/.exec(t || ''); return m ? +m[1] + m[2] / 60 : null; };

  /* your day: a few things, ticked off; what is left of yesterday comes back */
  function dayRoll() {
    var t = ymd(new Date());
    if (S.day.date === t) return;
    var left = S.set.carry ? (S.day.items || []).filter(function (x) { return !x.done; }).map(function (x) { return Object.assign({}, x, { carried: true }); }) : [];
    S.day = { date: t, items: left }; save();
  }
  var GONE = {}, goneT = 0; // things just removed: an undo row stays in their place for a few seconds
  function renderDay() {
    dayRoll();
    var now = Date.now(); Object.keys(GONE).forEach(function (id) { if (now - GONE[id].t > 4500) delete GONE[id]; });
    var items = S.day.items, done = items.filter(function (x) { return x.done; }).length, rows = items.map(function (x) { return { x: x }; });
    Object.keys(GONE).forEach(function (id) { var g = GONE[id]; rows.splice(Math.min(g.i, rows.length), 0, { g: g, id: id }); });
    $('#d-s').textContent = !items.length ? '' : done ? done + ' of ' + items.length + ' done' : items.length + ' to do';
    $('#day').innerHTML = rows.map(function (o) { if (o.g) return '<div class="mb-task gone" data-gone="' + o.id + '"><span>Removed</span><button type="button" data-undo>Undo</button></div>'; var x = o.x; return '<div class="mb-task' + (x.done ? ' done' : '') + '" data-id="' + x.id + '"><button class="mb-tick" type="button" data-tick aria-label="' + (x.done ? 'Not done yet' : 'Done') + '">' + icon('check') + '</button><b>' + esc(x.t) + (x.carried && !x.done ? '<small>From yesterday</small>' : '') + '</b><button class="x" type="button" data-x aria-label="Remove">' + icon('close') + '</button></div>'; }).join('') +
      '<label class="mb-add">' + icon('add') + '<input id="d-new" type="text" maxlength="80" enterkeyhint="done" placeholder="' + (items.length ? 'Something else today' : 'What do you want done today?') + '"></label>';
    $$('#day [data-tick]').forEach(function (b) { b.onclick = function () { var x = itemOf(b); x.done = !x.done; save(); renderDay(); if (x.done && S.day.items.every(function (y) { return y.done; })) UI.toast('All done for today'); }; });
    $$('#day [data-x]').forEach(function (b) { b.onclick = function () { var x = itemOf(b), i = S.day.items.indexOf(x); S.day.items.splice(i, 1); save(); GONE[x.id] = { x: x, i: i, t: Date.now() }; renderDay(); clearTimeout(goneT); goneT = setTimeout(renderDay, 4600); }; });
    $$('#day [data-undo]').forEach(function (b) { b.onclick = function () { var id = b.closest('[data-gone]').getAttribute('data-gone'), g = GONE[id]; if (!g) return; delete GONE[id]; S.day.items.splice(Math.min(g.i, S.day.items.length), 0, g.x); save(); renderDay(); }; });
    var inp = $('#d-new');
    inp.onkeydown = function (e) { if (e.key === 'Enter') { var t = inp.value.trim(); if (!t) return; S.day.items.push({ id: uid(), t: t.slice(0, 80), done: false }); save(); renderDay(); var n = $('#d-new'); if (n) n.focus(); } };
  }
  var itemOf = function (el) { var id = el.closest('[data-id]').getAttribute('data-id'); return S.day.items.filter(function (x) { return x.id === id; })[0]; };

  /* the top stories, what people are reading, tech */
  var newsV = function () { var c = S.cache.news; return c && c.v ? c.v : null; };
  function renderNews() {
    var c = S.cache.news, v = newsV(), items = v ? v.items || [] : [];
    $('#n-s').textContent = c ? 'Wikipedia · ' + ago(c.at) : '';
    if (!items.length) { $('#news').innerHTML = gap('news', 260, 'Top stories come in when this app runs inside Everything.'); }
    else {
      var lead = items[0], limg = (IMG.items || [])[0];
      var about = (lead.about || []).map(function (a) { return a.title; }).slice(0, 2);
      $('#news').innerHTML = '<button class="mb-lead" type="button" data-n="0">' + (limg ? '<img class="ph" alt="" src="' + esc(limg) + '">' : '<span class="art">' + topicArt(lead.text) + '</span>') + '<span class="bd"><span class="k"><i></i>Top story</span><span class="t">' + esc(lead.text) + '</span>' + (about.length ? '<span class="ab">Background: ' + esc(about.join(', ')) + '</span>' : '') + '</span></button>' +
        (items.length > 1 ? '<div class="mb-list">' + items.slice(1, 6).map(function (n, j) { var im = (IMG.items || [])[j + 1]; return '<button class="mb-story" type="button" data-n="' + (j + 1) + '"><i>' + (j + 2) + '</i><span>' + esc(n.text) + '</span>' + (im ? '<img alt="" src="' + esc(im) + '">' : '<em></em>') + '</button>'; }).join('') + '</div>' : '');
      $$('#news [data-n]').forEach(function (b) { b.onclick = function () { openStory(+b.getAttribute('data-n')); }; });
    }
    var rd = v ? v.read || [] : [];
    $('#reads').innerHTML = rd.length ? '<div class="mb-list" style="margin-top:0">' + rd.slice(0, 6).map(function (r, i) { return '<button class="mb-read-row" type="button" data-r="' + i + '"><i>' + (i + 1) + '</i><span style="min-width:0"><b>' + esc(r.title) + '</b><small>' + esc(r.text || '') + '</small></span><em>' + views(r.views) + '</em></button>'; }).join('') + '</div><p class="mb-src" style="margin:10px var(--side) 0">The most read pages on Wikipedia</p>' : (can() && !c ? gap('news', 240) : '<div class="mb-off">What people are reading comes in a few hours into the day.</div>');
    $$('#reads [data-r]').forEach(function (b) { b.onclick = function () { openPage(rd[+b.getAttribute('data-r')]); }; });
    renderTech();
  }
  var views = function (n) { return n == null ? '' : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\\.0$/, '') + 'm reads' : n >= 1000 ? Math.round(n / 1000) + 'k reads' : n + ' reads'; };
  function renderTech() {
    var c = S.cache.tech, v = c && c.v, items = v ? v.items || [] : [];
    if (!items.length) { $('#tech').innerHTML = gap('tech', 240, 'Tech stories come in when this app runs inside Everything.'); return; }
    var dom = function (u) { var m = /^(?:https?:\\/\\/)?(?:www\\.)?([^/]+)/.exec(u || ''); return m ? m[1] : ''; };
    $('#tech').innerHTML = '<div class="mb-list" style="margin-top:0">' + items.slice(0, 5).map(function (t, i) { return '<div class="mb-ti"><i>' + (i + 1) + '</i><b>' + esc(t.title) + (dom(t.url) ? '<small>' + esc(dom(t.url)) + '</small>' : '') + '</b><em>' + icon('chat') + (t.comments != null ? t.comments : t.points || 0) + '</em></div>'; }).join('') + '</div><p class="mb-src" style="margin:10px var(--side) 0">Most talked about on Hacker News · ' + ago(c.at) + '</p>';
  }

  /* the picture of the day, and something to read */
  function renderPic() {
    var v = newsV(), p = v && v.pic, a = v && v.article, im = IMG.pic;
    $('#p-s').textContent = '';
    var head = $('[data-f~=pic] .mb-sh h2');
    if (head) head.textContent = !v || (p && im) ? 'Picture of the day' : 'Something to read';
    $('#pic').innerHTML = p && im ? '<button class="mb-pic" type="button" id="pic-open"><img alt="" src="' + esc(im) + '"><span class="cap"><b>' + esc(p.text || p.title) + '</b><small>' + esc(p.credit || '') + '</small></span></button>' : '';
    if ($('#pic-open')) $('#pic-open').onclick = openPic;
    if (!v) { $('#long').innerHTML = gap('news', 220, 'The picture of the day comes in when this app runs inside Everything.'); return; }
    if (!a) { $('#long').innerHTML = p && im ? '' : '<div class="mb-off">Nothing here today. Have a look tomorrow.</div>'; return; }
    var ai = IMG.art;
    $('#long').innerHTML = '<button class="mb-long" type="button" id="long-open"' + (p && im ? '' : ' style="margin-top:0"') + '><span style="min-width:0"><span class="kk">Something to read</span><b>' + esc(a.title) + '</b>' + (a.desc ? '<small>' + esc(a.desc) + '</small>' : '') + '<span class="tx">' + esc(a.text || '') + '</span></span>' + (ai ? '<img alt="" src="' + esc(ai) + '">' : '<span class="bk">' + ART_BOOK + '</span>') + '</button>';
    $('#long-open').onclick = openLong;
  }

  /* on this day */
  var OTD_ALL = false;
  function renderOtd() {
    var v = newsV(), od = v ? v.onthisday || [] : [];
    $('#o-s').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    if (!od.length) { $('#otd').innerHTML = gap('news', 140, 'This day in history comes in when this app runs inside Everything.'); return; }
    var first = od[0], rest = od.slice(1, OTD_ALL ? 6 : 3);
    $('#otd').innerHTML = '<div class="mb-otd"><b>' + esc(first.year) + '</b><p>' + esc(first.text) + '</p>' + (rest.length ? '<div class="more">' + rest.map(function (o) { return '<div><em>' + esc(o.year) + '</em>' + esc(o.text) + '</div>'; }).join('') + '</div>' : '') + (od.length > 3 ? '<button class="all" type="button" id="otd-all">' + (OTD_ALL ? 'Show fewer' : 'More from this day') + '</button>' : '') + '</div>';
    if ($('#otd-all')) $('#otd-all').onclick = function () { OTD_ALL = !OTD_ALL; renderOtd(); };
  }

  /*lines>*/
  /* your team: this round's game and where they are */
  var same = function (a, b) { return String(a || '').toLowerCase().replace(/\\bfc\\b|\\bafc\\b|[^a-z0-9]/g, '') === String(b || '').toLowerCase().replace(/\\bfc\\b|\\bafc\\b|[^a-z0-9]/g, ''); };
  var nth = function (n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  function renderSport() {
    var el = $('#sport'), t = S.team;
    if (!t) { $('#s-s').textContent = ''; el.innerHTML = '<div class="mb-follow">' + ART_BALL + '<div><b>Follow a team</b><p>Their next game or the score, and where they are in the league.</p><button class="ui-btn sm" type="button" id="sp-pick">Pick your team</button></div></div>'; $('#sp-pick').onclick = openTeam; return; }
    var c = S.cache.sport, v = c && c.lg === t.lg ? c.v : null;
    $('#s-s').textContent = c && v ? ago(c.at) : '';
    if (!v) { el.innerHTML = gap('sport', 220, 'Scores come in when this app runs inside Everything.'); return; }
    var rows = v.rows || [], me = -1;
    rows.forEach(function (r, i) { if (me < 0 && same(r.team, t.name)) me = i; });
    var r = rows[me], lgName = (LEAGUES.filter(function (l) { return l[0] === t.lg; })[0] || [0, v.league || 'the league'])[1];
    var g = (v.games || []).filter(function (x) { return same(x.home && x.home.name, t.name) || same(x.away && x.away.name, t.name); })[0];
    var gh = '';
    if (g) {
      var d = new Date(g.when), when = isNaN(d) ? '' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }), tm = isNaN(d) ? '' : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
      var mid = g.state === 'pre' ? esc(tm) + '<small>' + esc(when) + '</small>' : (g.home.score != null ? g.home.score : 0) + ' – ' + (g.away.score != null ? g.away.score : 0) + '<small>' + (g.state === 'in' ? esc(g.clock || 'Playing now') : 'Full time') + '</small>';
      gh = '<div class="mb-game"><div class="side"><b>' + esc(g.home.name) + '</b><small>Home</small></div><div class="mid">' + mid + '</div><div class="side"><b>' + esc(g.away.name) + '</b><small>Away</small></div></div>' + (g.venue ? '<p class="mb-src" style="margin:8px 16px 0;text-align:center">' + esc(g.venue) + '</p>' : '');
    } else gh = '<div class="mb-game none">Not playing in this round of games.</div>';
    var lo = Math.max(0, Math.min(rows.length - 5, me - 2)), mini = me >= 0 ? rows.slice(lo, lo + 5) : rows.slice(0, 5);
    el.innerHTML = '<div class="mb-team"><button class="mb-team-top" type="button" id="sp-change" style="width:100%;text-align:left;color:inherit"><span class="mb-crest">' + crest(t.name, t.short) + '</span><span style="min-width:0"><b>' + esc(t.name) + '</b><small>' + (r ? nth(r.rank) + ' in ' + esc(lgName) + ' · ' + (r.points != null ? r.points + ' pts' : '') + (r.played != null ? ' · ' + r.played + ' played' : '') : esc(lgName)) + '</small></span></button>' + gh +
      (rows.length ? '<div class="mb-mini"><div class="hd"><span>#</span><span>Team</span><span>P</span><span>Pts</span></div>' + mini.map(function (x) { return '<div' + (same(x.team, t.name) ? ' class="me"' : '') + '><span>' + x.rank + '</span><span>' + esc(x.team) + '</span><span>' + (x.played != null ? x.played : '') + '</span><span>' + (x.points != null ? x.points : '') + '</span></div>'; }).join('') + '</div>' : '') + '</div>';
    $('#sp-change').onclick = openTeam;
  }
  /*<lines*/

  /* money: today's rates against the day before, two coins, and a converter */
  var SYM = { GBP: '£', USD: '$', EUR: '€' }, CNAME = { GBP: 'pound', USD: 'dollar', EUR: 'euro' };
  function renderMoney() {
    var cur = S.set.cur, c = S.cache.money && (S.cache.money.cur || 'GBP') === cur ? S.cache.money : null, v = c && c.v;
    $('#m-s').textContent = c ? ago(c.at) : '';
    if (!v || !v.rates) { $('#money').innerHTML = gap('money', 180, 'Rates come in when this app runs inside Everything.'); return; }
    var others = ['GBP', 'USD', 'EUR'].filter(function (x) { return x !== cur; });
    var chg = function (n, label) { if (n == null || isNaN(n)) return '<em></em>'; return '<em class="' + (n > 0.0001 ? 'up' : n < -0.0001 ? 'dn' : '') + '">' + (Math.abs(n) > 0.0001 ? icon(n > 0 ? 'up2' : 'down2') + pct(n) : 'No change') + '</em><span class="w">' + label + '</span>'; };
    var cells = others.map(function (o) { var r = v.rates[o], p = v.prev && v.prev[o]; return '<div class="mb-rate"><small>' + SYM[cur] + '1 in ' + CNAME[o] + 's</small><b>' + (r ? SYM[o] + r.toFixed(3) : '–') + '</b>' + chg(r && p ? (r - p) / p * 100 : null, 'since ' + (v.prevDay || 'yesterday')) + '</div>'; });
    [['btc', 'Bitcoin'], ['eth', 'Ethereum']].forEach(function (x) { var b = v[x[0]]; cells.push('<div class="mb-rate"><small>' + x[1] + '</small><b>' + (b && b.price ? SYM[cur] + Math.round(b.price).toLocaleString('en-GB') : '–') + '</b>' + chg(b ? b.change24h : null, 'today') + '</div>'); });
    $('#money').innerHTML = '<div class="mb-money">' + cells.join('') + '</div><div class="mb-conv"><label>' + SYM[cur] + '<input enterkeyhint="done" id="cv" type="text" inputmode="decimal" maxlength="12" value="' + esc(String(S.set.conv || 100)) + '" aria-label="Amount to change"></label><div class="out" id="cv-out"></div></div>';
    var paint = function () { var n = parseFloat(String($('#cv').value).replace(/[^0-9.]/g, '')); $('#cv-out').innerHTML = isNaN(n) ? 'Type an amount' : others.map(function (o) { var r = v.rates[o]; return r ? '<b>' + SYM[o] + (n * r).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</b>' : ''; }).filter(Boolean).join('<br>'); };
    $('#cv').oninput = function () { var n = parseFloat(String(this.value).replace(/[^0-9.]/g, '')); if (!isNaN(n)) { S.set.conv = n; save(); } paint(); };
    paint();
  }

  /* a word to learn. The word is on this page, so it is there at once; only what it means is looked up */
  var wordNow = function () { var c = S.cache.word; return c && c.w === todayWord() && c.v && (c.v.meanings || []).length ? c.v : null; };
  function renderWord() {
    var v = wordNow(), n = S.words.seen.length;
    $('#w-all').innerHTML = n ? 'Your words (' + n + ')' + icon('forward') : '';
    var sayIt = UI.canSay() ? '<button type="button" id="w-say">' + icon('speaker') + ' Say it</button>' : '', say = function (w) { var sb = $('#w-say'); if (sb) sb.onclick = function () { UI.say(w, 'en-GB'); }; };
    if (!v) { $('#word').innerHTML = '<div class="mb-word"><h3>' + todayWord() + '</h3>' + gap('word', 48, 'What it means comes in when this app runs inside Everything.') + (sayIt && '<div class="acts">' + sayIt + '</div>') + '</div>'; say(todayWord()); return; }
    var m = v.meanings[0], d = (m.defs || [])[0] || {}, sv = S.words.saved.indexOf(v.word) >= 0;
    $('#word').innerHTML = '<div class="mb-word"><h3>' + esc(v.word) + '</h3>' + (v.phonetic ? '<div class="ph">' + esc(v.phonetic) + '</div>' : '') + '<div class="pt">' + esc(m.part || '') + '</div><p>' + esc(d.text || '') + '</p>' + (d.example ? '<div class="eg">“' + esc(d.example) + '”</div>' : '') + '<div class="acts">' + sayIt + '<button type="button" id="w-save" class="' + (sv ? 'on' : '') + '" aria-pressed="' + sv + '">' + icon('heart') + (sv ? ' Saved' : ' Save') + '</button></div></div>';
    say(v.word);
    $('#w-save').onclick = function () { toggleSave(v.word); renderWord(); UI.toast(S.words.saved.indexOf(v.word) >= 0 ? 'Saved to your words' : 'Taken off your words'); };
  }
  function toggleSave(w) { var i = S.words.saved.indexOf(w); if (i >= 0) S.words.saved.splice(i, 1); else S.words.saved.unshift(w); save(); }
  function seeWord(v) { // today's word joins the words you have seen
    if (!v || !v.word) return;
    var m = ((v.meanings || [])[0] || {}).defs, mean = m && m[0] ? m[0].text : '';
    if (!S.words.seen.some(function (x) { return x.w === v.word; })) { S.words.seen.unshift({ w: v.word, m: String(mean).slice(0, 220), at: Date.now() }); S.words.seen = S.words.seen.slice(0, 365); save(); }
  }

  /* the end of the brief: you're up to date. It used to count the days you had read it; a paper does not, and there is a new
     one tomorrow whatever you did today (22 December 2026) */
  function renderEnd() {
    var c = S.cache, w = wxC(), last = Math.max.apply(null, ['news', 'money', 'tech'/*lines>*/, 'sport'/*<lines*/].map(function (k) { return c[k] && c[k].at || 0; }).concat(w ? w.at : 0));
    $('#end').innerHTML = '<div class="mb-end">' + ART_CUP + '<h3>' + (last ? 'You\\'re up to date' : 'That\\'s all for now') + '</h3><p>' + (last ? 'That\\'s your brief for today.</p><p style="margin-top:10px">Updated ' + ago(last) : 'Tap Refresh to look up the rest.') + '</p><button class="ui-btn gray" type="button" id="end-refresh">' + icon('repeat') + ' Refresh</button><p class="mb-src" id="src"></p></div>';
    $('#end-refresh').onclick = refresh;
    renderSrc();
  }
  function renderSrc() {
    var bits = ['Weather and air quality from Open-Meteo'];
    if (UI.on('news') || UI.on('otd') || UI.on('pic')) bits.push('stories, pictures and history from Wikipedia and Wikimedia Commons, text under CC BY-SA');
    if (UI.on('news')) bits.push('tech from Hacker News');
    /*lines>*/
    if (UI.on('sport') && S.team) bits.push('scores from ESPN');
    /*<lines*/
    if (UI.on('money')) bits.push('rates from the European Central Bank (free on ecb.europa.eu) and CoinGecko');
    if (UI.on('word')) bits.push('words from Wiktionary, CC BY-SA 3.0');
    var el = $('#src'); if (el) el.textContent = bits.join(', ') + '.';
  }
  // about how long the brief takes to read
  function readMins() {
    var w = 60, v = newsV();
    w += (S.day.items || []).length * 6;
    if (v && UI.on('news')) w += (v.items || []).slice(0, 6).reduce(function (a, n) { return a + String(n.text).split(' ').length; }, 0);
    if (v && UI.on('pic') && v.article) w += 80;
    if (v && UI.on('otd')) w += 40;
    if (UI.on('word')) w += 30;
    return Math.max(1, Math.round(w / 200 + 1));
  }
  // something picked in Settings before anything was looked up: the rest of the page comes with it
  function begin() { if ($('#home .mb-wait')) { render(); fetchAll(); } }
  // the parts that are looked up wait, unseen, until the first look-up is asked for
  function waiting() { var on = live(); $$('#home .mb-sec[data-f]').forEach(function (s) { s.classList.toggle('mb-wait', !on); }); $('#end').hidden = !on; }
  function render() { waiting(); hello(); renderWx(); renderDay(); renderNews(); renderPic(); renderOtd();/*lines>*/ renderSport();/*<lines*/ renderMoney(); renderWord(); renderEnd(); }

  /* ---------- the weather, in full ---------- */
  var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  var dShort = function (d, i) { return i === 0 ? 'Today' : new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'short' }); };
  function openWxs() { renderWxs(); UI.push('wxs'); }
  // the next few parts of the day, each with what the weather does most
  var WET = ['storm', 'snow', 'rain', 'drizzle'], DRY = ['fog', 'cloud', 'partly', 'clear'];
  function mostOf(hs) {
    for (var w = 0; w < WET.length; w++) { var n = hs.filter(function (h) { return h.kind === WET[w]; }); if (n.length >= 2 || n.some(function (h) { return (h.rain || 0) >= 60; })) return WET[w]; }
    var best = 'cloud', bn = -1;
    DRY.forEach(function (k) { var n = hs.filter(function (h) { return h.kind === k; }).length; if (n > bn) { bn = n; best = k; } });
    return bn > 0 ? best : (hs[0] && hs[0].kind) || 'cloud';
  }
  function dayParts(v) {
    var hs = (v.hours || []).slice(0, 24), groups = [], last = null;
    var seg = function (h) { return h < 6 ? 'n' : h < 12 ? 'm' : h < 18 ? 'a' : 'e'; };
    hs.forEach(function (h) { var s = seg(+String(h.time).slice(0, 2)); if (!last || last.s !== s) { last = { s: s, hs: [] }; groups.push(last); } last.hs.push(h); });
    var name = { m: 'morning', a: 'afternoon', e: 'evening' }, crossed = false, first = true;
    return groups.slice(0, 4).map(function (g) {
      if (g.s === 'n' && !first) crossed = true;
      var label = g.s === 'n' ? 'Overnight' : (crossed ? 'Tomorrow ' : 'This ') + name[g.s];
      first = false;
      var temps = g.hs.map(function (h) { return h.temp; }).filter(function (x) { return x != null; });
      var k = mostOf(g.hs), rain = Math.max.apply(null, g.hs.map(function (h) { return h.rain || 0; })), gust = Math.max.apply(null, g.hs.map(function (h) { return h.gust || 0; }));
      var day = g.hs.filter(isDay).length * 2 >= g.hs.length;
      var t = g.s === 'n' ? Math.min.apply(null, temps) : Math.max.apply(null, temps);
      var say = KIND_TEXT[k] + (gust >= 50 ? ' and windy' : '') + (k === 'clear' && !day ? ' skies' : '');
      return '<div class="mb-part"><b>' + label + '</b>' + wxArt(k, day, true) + '<span>' + esc(say) + '</span><em>' + tC(t) + '°' + (rain >= 20 ? '<small>' + rain + '%</small>' : '') + '</em></div>';
    }).join('');
  }
  // the next 24 hours as one picture: the temperature as a line, rain as bars, the wind as arrows
  function chart(v) {
    var hs = (v.hours || []).slice(0, 24); if (hs.length < 4) return '';
    var x0 = 16, x1 = 324, dx = (x1 - x0) / (hs.length - 1), f = S.set.temp === 'f';
    var vals = hs.map(function (h) { return h.temp == null ? null : f ? h.temp * 9 / 5 + 32 : h.temp; }), ok = vals.filter(function (x) { return x != null; });
    var mn = Math.min.apply(null, ok), mx = Math.max.apply(null, ok);
    if (mx - mn < 4) { var mid = (mx + mn) / 2; mn = mid - 2; mx = mid + 2; }
    var yT = function (t) { return 80 - (t - mn) / (mx - mn) * 44; };
    var pts = vals.map(function (t, i) { return [x0 + i * dx, yT(t == null ? (mn + mx) / 2 : t)]; });
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) { var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]; d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }
    var lab = 'style="font:700 11px var(--ui-font);fill:var(--ink)"', sm = 'style="font:600 10.5px var(--ui-font);fill:var(--ink3)"', out = '';
    hs.forEach(function (h, i) {
      var x = x0 + i * dx, r = clamp(h.rain || 0, 0, 100), bh = Math.max(1.5, r / 100 * 26);
      out += '<rect x="' + (x - 4).toFixed(1) + '" y="' + (120 - bh).toFixed(1) + '" width="8" height="' + bh.toFixed(1) + '" rx="2" style="fill:var(--rain)" opacity="' + (r < 5 ? 0.18 : 0.35 + r / 160).toFixed(2) + '"/>';
      if (i % 3) return;
      if (vals[i] != null) out += '<circle cx="' + x.toFixed(1) + '" cy="' + pts[i][1].toFixed(1) + '" r="3" style="fill:var(--surface);stroke:var(--temp)" stroke-width="2"/><text x="' + x.toFixed(1) + '" y="' + (pts[i][1] - 9).toFixed(1) + '" text-anchor="middle" ' + lab + '>' + Math.round(vals[i]) + '°</text>';
      if (r >= 20) out += '<text x="' + x.toFixed(1) + '" y="' + (116 - bh).toFixed(1) + '" text-anchor="middle" style="font:700 9.5px var(--ui-font);fill:var(--rain)">' + r + '%</text>';
      out += '<text x="' + x.toFixed(1) + '" y="138" text-anchor="middle" ' + sm + '>' + (i ? esc(h.time) : 'Now') + '</text>';
      if (h.wind != null) out += '<g transform="translate(' + (x - 7).toFixed(1) + ' 153) rotate(' + (((h.dir || 0) + 180) % 360) + ')"><path d="M0 4.5V-4.5M-3.2 -1.3 0 -4.5l3.2 3.2" fill="none" style="stroke:var(--ink2)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g><text x="' + (x - 1).toFixed(1) + '" y="157" ' + sm + '>' + wsp(h.wind) + '</text>';
    });
    return '<svg viewBox="0 0 340 162" role="img" aria-label="Temperature, rain and wind over the next 24 hours"><defs><linearGradient id="mbc-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--temp)" stop-opacity=".24"/><stop offset="1" style="stop-color:var(--temp)" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + d + ' L' + x1 + ' 88 L' + x0 + ' 88 Z" fill="url(#mbc-g)"/><path d="' + d + '" fill="none" style="stroke:var(--temp)" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M' + x0 + ' 120.5H' + x1 + '" style="stroke:var(--line)" stroke-width="1"/>' + out + '</svg>' +
      '<div class="key"><span><i style="background:var(--temp)"></i>Temperature</span><span><i style="background:var(--rain)"></i>Chance of rain</span><span>Wind, ' + wu() + '</span></div>';
  }
  function days14(v) {
    var ds = (v.days || []).filter(function (d) { return d.hi != null && d.lo != null; }); if (!ds.length) return '';
    var lo = Math.min.apply(null, ds.map(function (d) { return d.lo; })), hi = Math.max.apply(null, ds.map(function (d) { return d.hi; })), span = Math.max(1, hi - lo), nowT = v.now && v.now.temp;
    return ds.map(function (d, i) {
      var l = (d.lo - lo) / span * 100, r = (hi - d.hi) / span * 100, bg = 'background:linear-gradient(90deg,' + tempCol(d.lo) + ',' + tempCol(d.hi) + ')';
      var dot = i === 0 && nowT != null ? '<b style="left:' + clamp((nowT - lo) / span * 100, 0, 100).toFixed(1) + '%"></b>' : '';
      var more = '<b>' + esc(d.text || KIND_TEXT[d.kind] || '') + '.</b> Up to ' + tC(d.hi) + '° by day, down to ' + tC(d.lo) + '° at night.<br>' +
        'Rain: ' + (d.rain != null ? d.rain + '% chance' : 'unknown') + (d.mm ? ', about ' + d.mm + ' mm' : '') + '.<br>' +
        (d.wind != null ? 'Wind: ' + wsp(d.wind) + ' ' + wu() + (d.dir != null ? ' from the ' + dir8(d.dir) : '') + (d.gust ? ', gusts ' + wsp(d.gust) : '') + '.<br>' : '') +
        'UV ' + uvLevel(d.uv).toLowerCase() + (d.sunrise ? '. Sunrise ' + esc(d.sunrise) + ', sunset ' + esc(d.sunset || '') : '') + '.';
      return '<button class="mb-d14" type="button" aria-expanded="false"><span class="r"><span>' + dShort(d.date, i) + '</span><span class="ic">' + wxArt(d.kind, true, true) + (d.rain >= 20 ? '<span class="rain">' + d.rain + '%</span>' : '') + '</span><span class="lo">' + tC(d.lo) + '°</span><span class="bar"><i style="left:' + l.toFixed(1) + '%;right:' + r.toFixed(1) + '%;' + bg + '"></i>' + dot + '</span><span class="hi">' + tC(d.hi) + '°</span></span><span class="more">' + more + '</span></button>';
    }).join('');
  }
  // a colour for a temperature: icy blue, teal, green, yellow, orange, red
  var TCOL = [[-5, [90, 150, 235]], [3, [100, 190, 230]], [9, [110, 200, 150]], [15, [240, 205, 70]], [21, [245, 160, 55]], [28, [228, 90, 58]]];
  function tempCol(t) {
    if (t == null) return '#ccc';
    for (var i = 1; i < TCOL.length; i++) if (t <= TCOL[i][0] || i === TCOL.length - 1) { var a = TCOL[i - 1], b = TCOL[i], f = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return 'rgb(' + a[1].map(function (x, j) { return Math.round(x + (b[1][j] - x) * f); }).join(',') + ')'; }
    return '#ccc';
  }
  function compass(dir, spd) {
    var t = ''; for (var a = 0; a < 360; a += 30) t += '<path d="M48 9v5" transform="rotate(' + a + ' 48 48)" style="stroke:var(--line)" stroke-width="2" stroke-linecap="round"/>';
    var L = function (x, y, s) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" style="font:700 10px var(--ui-font);fill:var(--ink3)">' + s + '</text>'; };
    return '<svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="44" style="fill:var(--fill)"/>' + t + L(48, 25, 'N') + L(74, 52, 'E') + L(48, 79, 'S') + L(22, 52, 'W') +
      (dir != null ? '<g transform="rotate(' + ((dir + 180) % 360) + ' 48 48)"><path d="M48 70V28M40 37l8-9 8 9" fill="none" style="stroke:var(--accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>' : '') +
      '<circle cx="48" cy="48" r="13" style="fill:var(--surface)"/><text x="48" y="52" text-anchor="middle" style="font:800 12px var(--ui-font);fill:var(--ink)">' + (spd != null ? spd : '–') + '</text></svg>';
  }
  function sunArc(d0) {
    var sr = toH(d0.sunrise), ss = toH(d0.sunset); if (sr == null || ss == null) return '';
    var n = new Date(), nh = n.getHours() + n.getMinutes() / 60, f = (nh - sr) / (ss - sr), up = f >= 0 && f <= 1;
    var fc = clamp(f, 0, 1), x = 160 - 130 * Math.cos(Math.PI * fc), y = 76 - 58 * Math.sin(Math.PI * fc);
    var sm = 'style="font:600 11px var(--ui-font);fill:var(--ink3)"';
    return '<svg viewBox="0 0 320 96" aria-hidden="true"><path d="M30 76A130 58 0 0 1 290 76" fill="none" style="stroke:var(--line)" stroke-width="2" stroke-dasharray="4 5"/>' +
      (up ? '<path d="M30 76A130 58 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" style="stroke:var(--sun)" stroke-width="3" stroke-linecap="round"/>' : '') +
      '<path d="M14 76.5H306" style="stroke:var(--ink3)" stroke-width="1.2" opacity=".5"/>' +
      '<g' + (up ? ' class="ui-breathe"' : '') + '><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="13" style="fill:var(--sun)" opacity="' + (up ? 0.25 : 0.08) + '"/></g><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7.5" style="fill:var(--sun)" opacity="' + (up ? 1 : 0.35) + '"/>' +
      '<text x="30" y="92" text-anchor="middle" ' + sm + '>' + esc(d0.sunrise) + '</text><text x="290" y="92" text-anchor="middle" ' + sm + '>' + esc(d0.sunset) + '</text></svg>';
  }
  function tile(ic, h, body, wide) { return '<div class="mb-tile' + (wide ? ' wide' : '') + '"><h4>' + icon(ic) + h + '</h4>' + body + '</div>'; }
  function tiles(v) {
    var now = v.now || {}, d0 = (v.days || [])[0] || {}, d1 = (v.days || [])[1] || {}, air = v.air, out = [];
    // wind
    var f = force(now.wind);
    out.push(tile('wind', 'Wind', '<div class="mb-wind">' + compass(now.dir, wsp(now.wind)) + '<div><b>' + (wsp(now.wind) != null ? wsp(now.wind) : '–') + '<small>' + wu() + '</small></b><span>' + (now.dir != null ? 'From the ' + dir8(now.dir) : '') + (now.gust != null ? '<br>Gusts up to ' + wsp(now.gust) + ' ' + wu() : '') + '</span></div></div><div class="mb-scale bf"><i style="left:' + (f / 12 * 100).toFixed(1) + '%"></i></div><p>Force ' + f + ', ' + BF_NAME[f].toLowerCase() + '</p>', true));
    // feels like
    var diff = (now.feels != null && now.temp != null) ? now.feels - now.temp : 0;
    out.push(tile('thermo', 'Feels like', '<div class="v">' + tC(now.feels) + '°</div><p>' + (diff <= -1.5 ? 'The wind makes it feel colder than it is.' : diff >= 1.5 ? 'Damp air makes it feel warmer than it is.' : 'About the same as the real temperature.') + '</p>'));
    // rain
    var next = -1; (v.hours || []).some(function (h, i) { if ((h.rain || 0) >= 50 || (h.mm || 0) >= 0.3) { next = i; return true; } return false; });
    out.push(tile('umbrella', 'Rain', '<div class="v">' + (d0.mm != null ? (Math.round(d0.mm * 10) / 10) : '–') + '<small>mm</small></div><div class="l">' + (d0.rain != null ? d0.rain + '% chance today' : '') + '</div><p>' + (next === 0 ? 'Raining now.' : next > 0 ? 'Rain likely from about ' + esc(v.hours[next].time) + '.' : 'No rain expected in the next 24 hours.') + '</p>'));
    // UV
    var uv = d0.uv != null ? d0.uv : now.uv, ul = uvLevel(uv);
    out.push(tile('sun', 'UV', '<div class="v">' + Math.round(uv || 0) + '</div><div class="l">' + ul + '</div><div class="mb-scale uv"><i style="left:' + clamp((uv || 0) / 11 * 100, 0, 100).toFixed(1) + '%"></i></div><p>' + UV_SAY[ul] + '</p>'));
    if (air && air.aqi != null) {
      var al = aqLevel(air.aqi);
      out.push(tile('air', 'Air quality', '<div class="v">' + Math.round(air.aqi) + '</div><div class="l">' + al + '</div><div class="mb-scale aq"><i style="left:' + clamp(air.aqi, 0, 100).toFixed(1) + '%"></i></div><p>' + AQ_SAY[al] + '</p>'));
      var po = air.pollen || {}, mxx = function () { var a = Array.prototype.slice.call(arguments).filter(function (x) { return x != null; }); return a.length ? Math.max.apply(null, a) : null; };
      var g = pollenLevel(po.grass), tr = pollenLevel(mxx(po.birch, po.alder, po.olive)), we = pollenLevel(mxx(po.ragweed, po.mugwort));
      out.push(tile('flower', 'Pollen', g == null && tr == null && we == null ? '<p style="margin-top:8px">Not measured here.</p>' : '<div class="mb-pollen" style="margin-top:6px"><div>Grass<b>' + (g || '–') + '</b></div><div>Trees<b>' + (tr || '–') + '</b></div><div>Weeds<b>' + (we || '–') + '</b></div></div><p>A rough guide from a forecast model.</p>'));
    }
    var hum = now.humidity;
    out.push(tile('drop', 'Humidity', '<div class="v">' + (hum != null ? hum : '–') + '<small>%</small></div><p>' + (hum == null ? '' : hum >= 85 ? 'Very damp air. It can feel raw and chilly.' : hum >= 60 ? 'Fairly damp air, usual for here.' : hum >= 40 ? 'Comfortable for most people.' : 'Dry air. Skin and lips may feel it.') + '</p>'));
    var vis = now.vis, vk = vis == null ? null : vis >= 10000 ? Math.round(vis / 1000) : Math.round(vis / 100) / 10;
    out.push(tile('eye', 'Visibility', '<div class="v">' + (vk != null ? vk : '–') + '<small>km</small></div><div class="l">' + visLevel(vis) + '</div><p>' + (vis != null && vis < 1000 ? 'Fog. Allow extra time on the roads.' : 'How far you can see clearly.') + '</p>'));
    var pr = now.pressure;
    out.push(tile('gauge', 'Pressure', '<div class="v">' + (pr != null ? Math.round(pr) : '–') + '<small>hPa</small></div><p>' + (pr == null ? '' : pr < 1000 ? 'Low pressure, often unsettled.' : pr > 1020 ? 'High pressure, often settled.' : 'About average.') + '</p>'));
    // sun
    if (d0.sunrise && d0.sunset) {
      var ch = d1.light != null && d0.light != null ? Math.round(d1.light - d0.light) : null;
      var chs = ch == null ? '' : Math.abs(ch) < 60 ? Math.abs(ch) + ' seconds' : Math.floor(Math.abs(ch) / 60) + ' min ' + (Math.abs(ch) % 60) + ' s';
      out.push(tile('rise', 'Sunrise and sunset', '<div class="mb-sunarc">' + sunArc(d0) + '</div><p>Daylight today ' + hm(d0.light) + (ch == null ? '' : ch === 0 ? '. The same tomorrow' : '. ' + chs + (ch > 0 ? ' longer' : ' shorter') + ' tomorrow') + '.</p>', true));
    }
    // moon
    var age = moonAge(Date.now()), lit = Math.round((1 - Math.cos(2 * Math.PI * age / SYN)) / 2 * 100), toFull = (SYN / 2 - age + SYN) % SYN, toNew = (SYN - age) % SYN;
    var nf = Math.round(toFull) <= 0 ? 'Full moon tonight' : 'Full moon in ' + Math.round(toFull) + (Math.round(toFull) === 1 ? ' day' : ' days'), nn = Math.round(toNew) <= 0 ? 'New moon tonight' : 'new moon in ' + Math.round(toNew) + (Math.round(toNew) === 1 ? ' day' : ' days');
    out.push(tile('moon', 'Moon', '<div class="mb-moon">' + moonSvg(age) + '<div><b>' + moonName(age) + '</b><span>' + lit + '% lit</span><span>' + (toFull < toNew ? nf : nn.charAt(0).toUpperCase() + nn.slice(1)) + '</span></div></div>', true));
    return out.join('');
  }
  function renderWxs() {
    var p = place(), band = $('#b-band');
    if (!p) { if (UI.top() === 'wxs') UI.pop(); renderWx(); return; }
    var c = wxC(), v = c && c.v;
    var chips = S.places.map(function (q, i) { return '<button type="button" data-pi="' + i + '" class="' + (i === S.pi ? 'on' : '') + '">' + icon(i === 0 ? 'home' : 'pin') + esc(q.name) + '</button>'; }).join('') + (S.places.length < 5 ? '<button type="button" id="b-add">' + icon('add') + 'Add a place</button>' : '');
    var back = '<div class="row"><button class="back" type="button" id="b-back">' + icon('back') + 'Brief</button>' + (c ? '<small style="font:500 13px/18px var(--ui-font);opacity:.85">Updated ' + ago(c.at) + '</small>' : '') + '</div>';
    if (!v || !v.now) {
      band.removeAttribute('data-k'); band.removeAttribute('data-night');
      band.innerHTML = back + '<div class="pls">' + chips + '</div><h2 style="margin-top:22px">' + (!can() ? 'The weather comes in when this app runs inside Everything.' : (OUT.wx ? 'Getting the weather for ' : 'No weather yet for ') + esc(p.name)) + '</h2>';
      $('#b-parts').innerHTML = can() ? gap('wx', 120) : '';
      ['#b-chart', '#b-days', '#b-tiles'].forEach(function (s) { $(s).innerHTML = can() && OUT.wx ? '<div class="mb-skel" style="margin:0;height:120px"></div>' : ''; $(s).closest('.mb-sec').hidden = can() && !OUT.wx; });
      $('#b-tday').textContent = '';
    } else {
      var now = v.now, d0 = (v.days || [])[0] || {}, k = now.kind || 'cloud', night = now.day === false, hu = headsUp(v);
      ['#b-chart', '#b-days', '#b-tiles'].forEach(function (s) { $(s).closest('.mb-sec').hidden = false; });
      band.setAttribute('data-k', k); if (night) band.setAttribute('data-night', ''); else band.removeAttribute('data-night');
      band.innerHTML = back + '<div class="pls">' + chips + '</div><div class="big"><span class="t">' + tC(now.temp) + '°</span><span class="a">' + wxArt(k, !night, false, true) + '</span></div><h2>' + esc(summary(now)) + '</h2><p>High ' + tC(d0.hi) + '° · Low ' + tC(d0.lo) + '° · Feels like ' + tC(now.feels) + '°</p>' + (hu ? '<div class="mb-heads">' + icon(hu.ic) + '<span>' + esc(hu.t) + '</span></div>' : '');
      $('#b-tday').textContent = d0.sunrise ? 'Sun up ' + d0.sunrise + ' to ' + d0.sunset : '';
      $('#b-parts').innerHTML = dayParts(v);
      $('#b-chart').innerHTML = chart(v);
      $('#b-dt').textContent = (v.days || []).length + ' days';
      $('#b-days').innerHTML = days14(v);
      $('#b-tiles').innerHTML = tiles(v);
      $$('#b-days .mb-d14').forEach(function (b) { b.onclick = function () { var o = !b.classList.contains('open'); b.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }; });
    }
    $('#b-src').textContent = 'Weather' + (v && v.air ? ', air quality and pollen' : '') + ' from Open-Meteo. The moon is worked out on this phone.';
    $('#b-back').onclick = function () { UI.pop(); };
    $$('#b-band [data-pi]').forEach(function (b) { b.onclick = function () { pickPlace(+b.getAttribute('data-pi')); }; });
    var ad = $('#b-add'); if (ad) ad.onclick = openPlaces;
  }

  /* ---------- your places ---------- */
  function pickPlace(i) {
    if (i === S.pi || !S.places[i]) return;
    S.pi = i; save(); placeChanged();
    var c = wxC(); if (!c || Date.now() - c.at > 15 * 6e4) look('wx', function () { return fetchWx(S.places[i]); });
  }
  function placeChanged() { renderWx(); if (UI.top() === 'wxs') renderWxs(); renderSet(); renderEnd(); }
  function openPlaces() { $('#pl-q').value = ''; $('#pl-list').innerHTML = ''; renderMine(); UI.sheet('sh-place'); }
  function renderMine() {
    $('#pl-mine').innerHTML = S.places.length ? S.places.map(function (p, i) { return '<div class="mb-place' + (i === S.pi ? ' on' : '') + '"><button class="pm" type="button" data-pi="' + i + '">' + icon(i === 0 ? 'home' : 'pin') + '<span><b>' + esc(p.name) + '</b><small>' + esc([i === 0 ? 'Home' : '', p.region, p.country].filter(Boolean).join(' · ')) + '</small></span></button><button class="rm" type="button" data-rm="' + i + '" aria-label="Remove ' + esc(p.name) + '">' + icon('close') + '</button></div>'; }).join('') + '<p class="mb-src" style="margin:8px 0 0">The first place is home. Keep up to five.</p>' : '<p class="ui-sub" style="margin:0">Add the places you want the weather for: home, work, family.</p>';
    $$('#pl-mine [data-pi]').forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-pi'); UI.close('sh-place'); if (i !== S.pi) { pickPlace(i); UI.toast('Weather for ' + S.places[i].name); } }; });
    $$('#pl-mine [data-rm]').forEach(function (b) { b.onclick = function () {
      var i = +b.getAttribute('data-rm'), was = JSON.stringify({ places: S.places, pi: S.pi }), p = S.places[i];
      S.places.splice(i, 1); if (S.pi === i) S.pi = 0; else if (S.pi > i) S.pi--; S.pi = Math.max(0, Math.min(S.places.length - 1, S.pi));
      save(); renderMine(); placeChanged();
      UI.toast('Removed ' + p.name, { undo: function () { var o = JSON.parse(was); S.places = o.places; S.pi = o.pi; save(); renderMine(); placeChanged(); } });
    }; });
  }
  var plT = 0;
  $('#pl-q').oninput = function () {
    clearTimeout(plT); var q = this.value.trim(), list = $('#pl-list');
    if (q.length < 2) { list.innerHTML = ''; return; }
    if (!can()) { list.innerHTML = '<div class="mb-off" style="margin:0">Finding a place works when this app runs inside Everything.</div>'; return; }
    plT = setTimeout(async function () {
      var r = null; try { r = await host.web('place', { q: q }); } catch (e) { r = null; }
      if ($('#pl-q').value.trim() !== q) return;
      if (!r) { list.innerHTML = '<button class="mb-off" type="button" id="pl-again">' + AGAIN + '</button>'; $('#pl-again').onclick = function () { $('#pl-q').oninput(); }; return; }
      var ps = r.places || [];
      list.innerHTML = ps.length ? ps.slice(0, 6).map(function (p, i) { return '<button class="mb-place" type="button" data-p="' + i + '">' + icon('add') + '<span><b>' + esc(p.name) + '</b><small>' + esc([p.region, p.country].filter(Boolean).join(', ')) + '</small></span></button>'; }).join('') : '<div class="mb-off" style="margin:0">No place by that name. Try a bigger town nearby.</div>';
      $$('#pl-list [data-p]').forEach(function (b) { b.onclick = function () {
        var p = ps[+b.getAttribute('data-p')], np = { name: p.name, region: p.region || '', country: p.country || '', lat: p.lat, lon: p.lon }, k = pkey(np), have = -1;
        S.places.forEach(function (x, j) { if (pkey(x) === k) have = j; });
        if (have < 0 && S.places.length >= 5) { UI.toast('Keep up to five places. Remove one first'); return; }
        if (have < 0) { S.places.push(np); have = S.places.length - 1; }
        S.pi = have; save(); UI.close('sh-place'); placeChanged(); look('wx', function () { return fetchWx(np); }); begin(); UI.toast('Weather for ' + np.name);
      }; });
    }, 350);
  };

  /* ---------- a story, a page, the picture, something to read ---------- */
  var SRC_NEWS = '<small class="src">From Wikipedia\\'s In the news. Text under CC BY-SA 4.0.</small>';
  function openStory(i) {
    var v = newsV(), n = v && (v.items || [])[i]; if (!n) return;
    var im = (IMG.items || [])[i];
    $('#rd-t').textContent = i === 0 ? 'Top story' : 'In the news';
    $('#rd-body').innerHTML = (im ? '<img alt="" src="' + esc(im) + '"><span class="cr">' + esc(n.pic && n.pic.credit ? 'Photo: ' + n.pic.credit : '') + '</span>' : '') + '<h3>' + esc(n.text) + '</h3>' +
      ((n.about || []).length ? '<h4>The background</h4>' + n.about.map(function (a) { return '<div class="bg"><b>' + esc(a.title) + '</b><span>' + esc(a.text) + '</span></div>'; }).join('') : '') + SRC_NEWS;
    UI.sheet('sh-read');
  }
  var PAGES = {};
  var bigNum = function (n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\\.0$/, '') + ' million' : Math.round(n).toLocaleString('en-GB'); };
  async function openPage(r) {
    if (!r) return;
    $('#rd-t').textContent = 'Most read';
    var paint = function (x, waiting) { $('#rd-body').innerHTML = '<h3>' + esc(r.title) + '</h3>' + (r.text ? '<p style="color:var(--ink2);font-size:15px;line-height:21px;margin-top:4px">' + esc(r.text) + '</p>' : '') + (waiting ? '<div class="sk"></div><div class="sk"></div><div class="sk" style="width:70%"></div>' : x ? '<p>' + esc(x) + '</p>' : '<p style="color:var(--ink2)">The page could not be read just now.</p>') + (r.views ? '<small class="src">Read about ' + bigNum(r.views) + ' times on Wikipedia yesterday. Text under CC BY-SA 4.0.</small>' : ''); };
    var have = r.ex || PAGES[r.title];
    paint(have, !have && can());
    UI.sheet('sh-read');
    if (have || !can()) return;
    var w = null; try { w = await host.web('wiki', { q: r.title }); } catch (e) { w = null; }
    if (w && w.text) PAGES[r.title] = w.text;
    if ($('#rd-t').textContent === 'Most read' && $('#sh-read').classList.contains('is-open') && $('#rd-body h3') && $('#rd-body h3').textContent === r.title) paint(w && w.text, false);
  }
  function openPic() {
    var v = newsV(), p = v && v.pic; if (!p || !IMG.pic) return;
    $('#rd-t').textContent = 'Picture of the day';
    $('#rd-body').innerHTML = '<img alt="" src="' + esc(IMG.pic) + '"><span class="cr">' + esc(p.credit ? 'Photo: ' + p.credit : '') + '</span>' + (p.text ? '<p>' + esc(p.text) + '</p>' : '<h3>' + esc(p.title || '') + '</h3>') + '<small class="src">The picture of the day on Wikimedia Commons.</small>';
    UI.sheet('sh-read');
  }
  function openLong() {
    var v = newsV(), a = v && v.article; if (!a) return;
    $('#rd-t').textContent = 'Something to read';
    $('#rd-body').innerHTML = (IMG.art ? '<img alt="" src="' + esc(IMG.art) + '" style="max-height:300px;object-fit:cover"><span class="cr">' + esc(a.pic && a.pic.credit ? 'Photo: ' + a.pic.credit : '') + '</span>' : '') + '<h3>' + esc(a.title) + '</h3>' + (a.desc ? '<p style="color:var(--ink2);font-size:15px;line-height:21px;margin-top:2px">' + esc(a.desc) + '</p>' : '') + '<p>' + esc(a.text || '') + '</p><small class="src">Today\\'s featured article on Wikipedia. Text under CC BY-SA 4.0.</small>';
    UI.sheet('sh-read');
  }

  /*lines>*/
  /* ---------- your team ---------- */
  var TM_LG = 'eng.1', TABLES = {};
  function openTeam() { TM_LG = S.team ? S.team.lg : 'eng.1'; teamSheet(); UI.sheet('sh-team'); loadTeams(); }
  function teamSheet() {
    $('#tm-lg').innerHTML = LEAGUES.map(function (l) { return '<button class="ui-chip' + (l[0] === TM_LG ? ' on' : '') + '" type="button" data-lg="' + l[0] + '">' + esc(l[1]) + '</button>'; }).join('');
    $$('#tm-lg [data-lg]').forEach(function (b) { b.onclick = function () { if (TM_LG === b.getAttribute('data-lg')) return; TM_LG = b.getAttribute('data-lg'); teamSheet(); loadTeams(); }; });
    $('#tm-off').hidden = !S.team;
  }
  async function loadTeams() {
    var lg = TM_LG, el = $('#tm-list'), rows = DEMO && lg === 'eng.1' ? demoTable() : TABLES[lg];
    if (!rows) {
      if (!can()) { el.innerHTML = '<div class="mb-off" style="margin:0">Teams come in when this app runs inside Everything.</div>'; return; }
      el.innerHTML = '<div class="mb-skel" style="margin:0;height:200px"></div>';
      var r = null; try { r = await host.web('table', { league: lg }); } catch (e) { r = null; }
      if (lg !== TM_LG) return;
      rows = r && r.rows;
      if (!rows || !rows.length) { el.innerHTML = '<button class="mb-off" type="button" id="tm-again">' + AGAIN + '</button>'; $('#tm-again').onclick = loadTeams; return; }
      TABLES[lg] = rows;
    }
    el.innerHTML = rows.map(function (r, i) { return '<button class="mb-place' + (S.team && S.team.lg === lg && same(S.team.name, r.team) ? ' on' : '') + '" type="button" data-t="' + i + '"><span class="mb-crest">' + crest(r.team, r.short) + '</span><span><b>' + esc(r.team) + '</b><small>' + nth(r.rank) + (r.points != null ? ' · ' + r.points + ' pts' : '') + '</small></span></button>'; }).join('');
    $$('#tm-list [data-t]').forEach(function (b) { b.onclick = function () {
      var r = rows[+b.getAttribute('data-t')];
      if (S.cache.sport && S.cache.sport.lg !== lg) delete S.cache.sport;
      S.team = { lg: lg, name: r.team, short: r.short || '' }; save(); UI.close('sh-team'); renderSport(); renderSet(); look('sport', fetchSport); begin(); UI.toast('Following ' + r.team);
    }; });
  }
  $('#tm-off').onclick = function () { var was = S.team; S.team = null; save(); UI.close('sh-team'); renderSport(); renderSet(); UI.toast('Stopped following ' + was.name, { undo: function () { S.team = was; save(); renderSport(); renderSet(); } }); };
  /*<lines*/

  /* ---------- your words, and a quick test ---------- */
  function openWords() { renderWords(); UI.push('words'); }
  function renderWords() {
    var saved = S.words.saved, seen = S.words.seen;
    var mean = function (w) { return (seen.filter(function (x) { return x.w === w; })[0] || {}).m || ''; };
    var row = function (w, m) { var on = saved.indexOf(w) >= 0; return '<div class="mb-wrow"><span style="min-width:0"><b>' + esc(w) + '</b><small>' + esc(m) + '</small></span><button type="button" class="' + (on ? 'on' : '') + '" data-sv="' + esc(w) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Take off your words' : 'Save') + '">' + icon('heart') + '</button></div>'; };
    var h = '';
    if (!seen.length) h = '<div class="mb-off">Each day\\'s word lands here, ready to test yourself on.</div>';
    else {
      var pool = seen.filter(function (x) { return x.m; });
      h += '<div class="ui-pad" style="margin:2px 0 22px">' + (pool.length >= 4 ? '<button class="ui-btn block" type="button" id="wl-quiz">' + icon('learn') + ' Test yourself</button>' + (S.qbest ? '<p class="mb-src" style="text-align:center;margin-top:8px">Your best so far: ' + S.qbest + ' right</p>' : '') : '<p class="mb-src" style="text-align:center;margin:0">A quick test opens once you have four words.</p>') + '</div>';
      if (saved.length) h += '<div class="mb-sh"><h2>Saved</h2><span>' + saved.length + '</span></div><div class="mb-words">' + saved.map(function (w) { return row(w, mean(w)); }).join('') + '</div>';
      h += '<div class="mb-sh" style="margin-top:' + (saved.length ? 28 : 0) + 'px"><h2>Every word so far</h2><span>' + seen.length + '</span></div><div class="mb-words">' + seen.map(function (x) { return row(x.w, x.m); }).join('') + '</div>';
    }
    $('#wl').innerHTML = h;
    var qb = $('#wl-quiz'); if (qb) qb.onclick = startQuiz;
    $$('#wl [data-sv]').forEach(function (b) { b.onclick = function () { toggleSave(b.getAttribute('data-sv')); renderWords(); renderWord(); }; });
  }
  var QZ = null;
  var shuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  function startQuiz() {
    var pool = S.words.seen.filter(function (x) { return x.m; }); if (pool.length < 4) return;
    var sv = shuffle(pool.filter(function (x) { return S.words.saved.indexOf(x.w) >= 0; })), rest = shuffle(pool.filter(function (x) { return S.words.saved.indexOf(x.w) < 0; }));
    QZ = { pool: pool, qs: sv.concat(rest).slice(0, Math.min(5, pool.length)), i: 0, right: 0, lock: false };
    paintQuiz(); UI.sheet('sh-quiz');
  }
  function paintQuiz() {
    var el = $('#qz');
    if (QZ.i >= QZ.qs.length) {
      var best = QZ.right > S.qbest; if (best) { S.qbest = QZ.right; save(); }
      el.innerHTML = '<div class="bar"><i style="width:100%"></i></div><div class="res"><b>' + QZ.right + ' of ' + QZ.qs.length + '</b><span>' + (QZ.right === QZ.qs.length ? 'Every one right.' : QZ.right >= QZ.qs.length / 2 ? 'Nicely done.' : 'They will stick with practice.') + (best && QZ.right ? ' Your best so far.' : '') + '</span></div><button class="ui-btn block" type="button" id="qz-again" style="margin-top:16px">Go again</button><button class="ui-btn gray block" type="button" id="qz-done" style="margin-top:8px">Done</button>';
      $('#qz-again').onclick = function () { startQuiz(); };
      $('#qz-done').onclick = function () { UI.close('sh-quiz'); renderWords(); };
      return;
    }
    var q = QZ.qs[QZ.i], opts = shuffle([q.w].concat(shuffle(QZ.pool.filter(function (x) { return x.w !== q.w; })).slice(0, 2).map(function (x) { return x.w; })));
    el.innerHTML = '<div class="bar"><i style="width:' + (QZ.i / QZ.qs.length * 100) + '%"></i></div><div class="q" style="margin-top:14px"><small>Which word means</small>' + esc(q.m) + '</div><div class="opts">' + opts.map(function (o) { return '<button type="button" data-o="' + esc(o) + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="mb-src" style="text-align:center">' + (QZ.i + 1) + ' of ' + QZ.qs.length + '</p>';
    $$('#qz [data-o]').forEach(function (b) { b.onclick = function () {
      if (QZ.lock) return; QZ.lock = true;
      var ok = b.getAttribute('data-o') === q.w; if (ok) QZ.right++;
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) $$('#qz [data-o]').forEach(function (x) { if (x.getAttribute('data-o') === q.w) x.classList.add('right'); });
      setTimeout(function () { QZ.i++; QZ.lock = false; paintQuiz(); }, ok ? 650 : 1300);
    }; });
  }

  /* ---------- listen: the brief read aloud by the phone's own voice ---------- */
  var spoken = function (t) { return String(t).replace(/\\b(\\d\\d):(\\d\\d)\\b/g, function (m, h, mi) { var n = +h, ap = n < 12 ? 'am' : 'pm'; n = n % 12 || 12; return n + (mi === '00' ? '' : ':' + mi) + ap; }); };
  var andList = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
  function script() {
    var parts = [], v = wxNow(), p = place(), n = newsV();
    parts.push({ t: greet(), s: greet() + '. It\\'s ' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '.' });
    if (v && v.now && p) { var d0 = (v.days || [])[0] || {}, hu = headsUp(v); parts.push({ t: 'Weather', s: 'In ' + p.name + ' it\\'s ' + tC(v.now.temp) + ' degrees. ' + summary(v.now) + '. Today, a high of ' + tC(d0.hi) + ' and a low of ' + tC(d0.lo) + '. ' + (hu ? spoken(hu.t) + '.' : '') }); }
    var open = S.day.items.filter(function (x) { return !x.done; });
    if (open.length) parts.push({ t: 'Your day', s: 'You have ' + (open.length === 1 ? 'one thing' : open.length + ' things') + ' to do today: ' + andList(open.map(function (x) { return x.t; })) + '.' });
    if (UI.on('news') && n && (n.items || []).length) parts.push({ t: 'Top stories', s: n.items.slice(0, 4).map(function (x) { return x.text; }).join(' ') });
    if (UI.on('otd') && n && (n.onthisday || []).length) parts.push({ t: 'On this day', s: 'On this day in ' + n.onthisday[0].year + '. ' + n.onthisday[0].text });
    /*lines>*/
    var t = S.team, sc = S.cache.sport;
    if (UI.on('sport') && t && sc && sc.lg === t.lg && sc.v) {
      var g = (sc.v.games || []).filter(function (x) { return same(x.home && x.home.name, t.name) || same(x.away && x.away.name, t.name); })[0], s = '';
      if (g) {
        var home = same(g.home.name, t.name), us = home ? g.home : g.away, them = home ? g.away : g.home, dt = new Date(g.when);
        if (g.state === 'pre') s = t.name + ' play ' + them.name + (home ? ' at home' : ' away') + (isNaN(dt) ? '' : ' on ' + dt.toLocaleDateString('en-GB', { weekday: 'long' }) + ' at ' + dt.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(':00', '')) + '.';
        else if (g.state === 'in') s = t.name + ' are playing ' + them.name + ' now. It\\'s ' + (us.score || 0) + ' ' + (them.score || 0) + '.';
        else { var a = +us.score || 0, b = +them.score || 0; s = t.name + (a > b ? ' beat ' + them.name + ' ' + a + ' ' + b : a < b ? ' lost ' + a + ' ' + b + ' to ' + them.name : ' drew ' + a + ' all with ' + them.name) + '.'; }
      }
      var row = (sc.v.rows || []).filter(function (r) { return same(r.team, t.name); })[0];
      if (row) s += ' They\\'re ' + nth(row.rank) + ' in the league.';
      if (s) parts.push({ t: 'Your team', s: s.trim() });
    }
    /*<lines*/
    var mc = S.cache.money;
    if (UI.on('money') && mc && mc.v && mc.v.rates && (mc.cur || 'GBP') === S.set.cur) {
      var cur = S.set.cur, o = ['GBP', 'USD', 'EUR'].filter(function (x) { return x !== cur; }), m = mc.v;
      var ms = 'A ' + CNAME[cur] + ' buys ' + o.map(function (x) { return (m.rates[x] || 0).toFixed(2) + ' ' + CNAME[x] + 's'; }).join(' and ') + '.';
      if (m.btc && m.btc.change24h != null) ms += ' Bitcoin is ' + (m.btc.change24h >= 0 ? 'up ' : 'down ') + Math.abs(m.btc.change24h).toFixed(1) + ' percent today.';
      parts.push({ t: 'Money', s: ms });
    }
    var wc = wordNow();
    if (UI.on('word') && wc) { var df = ((wc.meanings[0].defs || [])[0] || {}).text || ''; parts.push({ t: 'Word of the day', s: 'Today\\'s word is ' + wc.word + '. It means: ' + df }); }
    parts.push({ t: 'That\\'s your brief', s: 'That\\'s your brief. Have a good day.' });
    return parts;
  }
  var LS = { parts: [], i: 0, on: false, tok: 0 };
  function openListen() {
    if (!UI.canSay()) return;
    LS.parts = script(); LS.i = 0; LS.on = false; LS.done = false;
    UI.sheet('sh-listen', { onClose: function () { stopListen(); } });
    play();
  }
  function stopListen() { LS.on = false; LS.tok++; try { speechSynthesis.cancel(); } catch (e) { /* fine */ } paintPlayer(); }
  function play() {
    var p = LS.parts[LS.i]; if (!p) return;
    LS.on = true; LS.done = false; var my = ++LS.tok;
    try { speechSynthesis.cancel(); } catch (e) { /* fine */ }
    var bits = String(p.s).match(/[^.!?]+[.!?]*/g) || [p.s], vs = [];
    try { vs = speechSynthesis.getVoices().filter(function (x) { return /^en[-_]GB/i.test(x.lang); }); } catch (e) { vs = []; }
    bits.forEach(function (b, j) {
      var u = new SpeechSynthesisUtterance(b.trim()); u.lang = 'en-GB'; u.rate = +S.set.rate || 1; if (vs[0]) u.voice = vs[0];
      if (j === bits.length - 1) u.onend = function () { if (my !== LS.tok || !LS.on) return; if (LS.i < LS.parts.length - 1) { LS.i++; play(); } else { LS.on = false; LS.done = true; paintPlayer(); } };
      try { speechSynthesis.speak(u); } catch (e) { /* fine */ }
    });
    paintPlayer();
  }
  function paintPlayer() {
    var p = LS.parts[LS.i] || {};
    $('#ls-disc').innerHTML = discArt(LS.on);
    $('#ls-t').textContent = p.t || 'Your brief';
    $('#ls-now').textContent = LS.on ? 'Part ' + (LS.i + 1) + ' of ' + LS.parts.length : LS.done ? 'Finished. Play it again any time.' : 'Paused';
    $('#ls-play').innerHTML = icon(LS.on ? 'pause' : 'play'); $('#ls-play').setAttribute('aria-label', LS.on ? 'Pause' : 'Play');
    $('#ls-prev').innerHTML = icon('back'); $('#ls-next').innerHTML = icon('forward');
    $('#ls-prev').disabled = LS.i <= 0; $('#ls-next').disabled = LS.i >= LS.parts.length - 1;
    $$('#ls-rate [data-v]').forEach(function (b) { var on = +b.getAttribute('data-v') === (+S.set.rate || 1); b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    $('#ls-chap').innerHTML = LS.parts.map(function (x, i) { return '<button type="button" data-c="' + i + '" class="' + (i === LS.i ? 'on' : i < LS.i ? 'done' : '') + '"><i></i>' + esc(x.t) + '</button>'; }).join('');
    $$('#ls-chap [data-c]').forEach(function (b) { b.onclick = function () { LS.i = +b.getAttribute('data-c'); play(); }; });
  }
  $('#ls-play').onclick = function () { if (LS.on) { stopListen(); return; } if (LS.done) LS.i = 0; play(); };
  $('#ls-prev').onclick = function () { if (LS.i > 0) { LS.i--; play(); } };
  $('#ls-next').onclick = function () { if (LS.i < LS.parts.length - 1) { LS.i++; play(); } };
  $$('#ls-rate [data-v]').forEach(function (b) { b.onclick = function () { S.set.rate = +b.getAttribute('data-v'); save(); if (LS.on) play(); else paintPlayer(); }; });
  $('#ls-done').onclick = function () { UI.close('sh-listen'); };

  /* ---------- settings ---------- */
  function renderSet() {
    $('#st-place-s').textContent = S.places.length ? S.places.map(function (p) { return p.name; }).join(', ') : 'Not set';
    var seg = function (id, key, after) { $$(id + ' [data-v]').forEach(function (b) { var on = b.getAttribute('data-v') === S.set[key]; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.onclick = function () { if (S.set[key] === b.getAttribute('data-v')) return; S.set[key] = b.getAttribute('data-v'); save(); renderSet(); after(); }; }); };
    seg('#st-temp', 'temp', function () { renderWx(); renderEnd(); });
    seg('#st-wind', 'wind', function () { renderWx(); });
    seg('#st-cur', 'cur', function () { renderMoney(); if (live()) fetchAll(); });
    /*lines>*/
    $('#st-team-s').textContent = S.team ? S.team.name : 'Not following a team';
    /*<lines*/
    UI.sw($('#st-carry'), S.set.carry);
  }
  $('#st-place').onclick = openPlaces;
  /*lines>*/
  $('#st-team').onclick = openTeam;
  /*<lines*/
  $('#st-carry').onclick = function () { S.set.carry = !S.set.carry; save(); renderSet(); };
  $('#st-copy').onclick = function () {
    var text = 'Morning brief, ' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + '\\n\\n' + script().slice(1, -1).map(function (p) { return p.t + '\\n' + p.s; }).join('\\n\\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { UI.toast('Copied. Paste it to anyone'); }, function () { UI.toast('Could not copy here'); });
  };
  $('#st-wipe').onclick = function () {
    var was = JSON.stringify(S), wasImg = JSON.stringify(IMG);
    S = { set: { temp: 'c', wind: 'mph', cur: 'GBP', carry: true, rate: 1 }, places: [], pi: 0, day: { date: ymd(new Date()), items: [] }, cache: { wxp: {} }, team: null, words: { seen: [], saved: [] }, reads: [], qbest: 0 };
    IMG = {}; save(); saveImg(); render(); renderSet();
    UI.toast('Everything deleted', { undo: function () { S = JSON.parse(was); IMG = JSON.parse(wasImg); save(); saveImg(); render(); renderSet(); } });
  };

  /* ---------- fetching, kept for a while so the page opens at once. Each says whether something came ---------- */
  async function fetchWx(p) {
    if (!can() || DEMO || !p) return false;
    var r = null; try { r = await host.web('weather', { lat: p.lat, lon: p.lon, days: 14, air: true }); } catch (e) { r = null; }
    if (!r || !r.now) return false;
    S.cache.wxp[pkey(p)] = { at: Date.now(), v: r };
    Object.keys(S.cache.wxp).forEach(function (k) { if (!S.places.some(function (x) { return pkey(x) === k; })) delete S.cache.wxp[k]; });
    save();
    if (place() && pkey(place()) === pkey(p)) PAINT.wx();
    return true;
  }
  async function fetchNews() {
    var r = await host.web('news', { pics: true });
    if (!r || !(r.items || r.onthisday)) return false;
    // the pictures go apart from everything else; only their credits stay with the words
    IMG = { date: ymd(new Date()), items: (r.items || []).map(function (n) { return n.pic && n.pic.image || null; }), pic: r.pic && r.pic.image || null, art: r.article && r.article.pic && r.article.pic.image || null };
    (r.items || []).forEach(function (n) { if (n.pic) n.pic = { credit: n.pic.credit || '' }; });
    if (r.pic) delete r.pic.image;
    if (r.article && r.article.pic) r.article.pic = { credit: r.article.pic.credit || '' };
    S.cache.news = { at: Date.now(), v: r }; saveImg(); save();
    hello(); PAINT.news(); return true;
  }
  async function fetchTech() { var r = await host.web('tech', {}); if (!r || !r.items) return false; S.cache.tech = { at: Date.now(), v: r }; save(); renderTech(); return true; }
  var dayWord = function (d) { var y = new Date(); y.setDate(y.getDate() - 1); return d === ymd(y) ? 'yesterday' : new Date(d + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long' }); };
  async function fetchMoney() {
    var cur = S.set.cur, to = ['GBP', 'USD', 'EUR'].filter(function (x) { return x !== cur; }).join(',');
    var rr = await Promise.all([host.web('fx', { from: cur, to: to }), host.web('crypto', { ids: 'bitcoin,ethereum', vs: cur.toLowerCase() })].map(function (p) { return p.catch(function () { return null; }); }));
    var fx = rr[0], cg = rr[1]; if (S.set.cur !== cur) return fetchMoney(); // another currency was picked meanwhile
    if (!fx || !fx.rates) return false;
    var prev = null, prevDay = '';
    if (fx.date) { var d = new Date(fx.date + 'T12:00'); d.setDate(d.getDate() - 1); var pr = null; try { pr = await host.web('fx', { from: cur, to: to, date: ymd(d) }); } catch (e) { pr = null; } if (pr && pr.rates && pr.date && pr.date !== fx.date) { prev = pr.rates; prevDay = dayWord(pr.date); } }
    if (S.set.cur !== cur) return fetchMoney();
    S.cache.money = { at: Date.now(), cur: cur, v: { rates: fx.rates, prev: prev, prevDay: prevDay, btc: cg && cg.prices && cg.prices.bitcoin || null, eth: cg && cg.prices && cg.prices.ethereum || null } };
    save(); renderMoney(); return true;
  }
  /*lines>*/
  // this round's game: today's, else last night's result, else the next one in the coming week
  async function fetchSport() {
    var t = S.team; if (!t || !can() || DEMO) return false;
    var tb = null; try { tb = await host.web('table', { league: t.lg }); } catch (e) { tb = null; }
    var games = [], lg = '', ds = [0, -1, 1, 2, 3, 4, 5, 6];
    for (var i = 0; i < ds.length && !games.length; i++) {
      var d = new Date(); d.setDate(d.getDate() + ds[i]);
      var r = null; try { r = await host.web('sports', { league: t.lg, date: ymd(d).replace(/-/g, '') }); } catch (e) { r = null; }
      if (!r) { if (i === 0) break; continue; }
      lg = lg || r.league || '';
      games = (r.games || []).filter(function (x) { return same(x.home && x.home.name, t.name) || same(x.away && x.away.name, t.name); });
      if (ds[i] === -1 && games.length && games[0].state !== 'post') games = [];
    }
    if (!S.team || S.team.name !== t.name) return fetchSport();
    if (!(tb && tb.rows && tb.rows.length) && !games.length) return false;
    S.cache.sport = { at: Date.now(), lg: t.lg, v: { league: (tb && tb.league) || lg, rows: tb && tb.rows || [], games: games } };
    save(); renderSport(); return true;
  }
  /*<lines*/
  async function wordToday() {
    var w = todayWord();
    var i0 = WORDS.indexOf(w);
    for (var k = 0; k < 3; k++) {
      var ww = WORDS[(i0 + k) % WORDS.length], r = null;
      try { r = await host.web('define', { word: ww }); } catch (e) { r = null; }
      if (r && r.meanings && r.meanings.length) { S.cache.word = { w: w, v: r }; seeWord(r); save(); renderWord(); return true; }
    }
    return false;
  }
  // everything that is missing or old, or everything there is; a part already out is not asked for twice. -> how many came
  async function fetchAll(force) {
    if (!can() || DEMO) return 0;
    var old = function (k, mins) { return !(S.cache[k] && S.cache[k].at && Date.now() - S.cache[k].at < mins * 6e4); }, jobs = [], c = wxC(), p = place(), v = newsV();
    var ask = function (part, stale, get) { if ((force || stale) && !OUT[part]) jobs.push(look(part, get)); };
    if (p) ask('wx', !c || Date.now() - c.at > 15 * 6e4, function () { return fetchWx(p); });
    if (UI.on('news') || UI.on('otd') || UI.on('pic')) ask('news', old('news', 30) || !(v.items || []).length || !(v.onthisday || []).length, fetchNews);
    if (UI.on('news')) ask('tech', old('tech', 30), fetchTech);
    if (UI.on('money')) ask('money', old('money', 60) || (S.cache.money.cur || 'GBP') !== S.set.cur, fetchMoney);
    /*lines>*/
    if (UI.on('sport') && S.team) ask('sport', old('sport', 20) || S.cache.sport.lg !== S.team.lg, fetchSport);
    /*<lines*/
    if (UI.on('word')) { if (wordNow()) seeWord(wordNow()); else ask('word', true, wordToday); }
    var came = (await Promise.all(jobs)).filter(Boolean).length;
    save(); renderEnd(); return jobs.length ? came : -1; // -1: there was nothing to look up
  }
  function refresh() {
    if (DEMO) { UI.toast('Up to date'); return; }
    if (!can()) { UI.toast('The latest comes in when this app runs inside Everything'); return; }
    UI.toast('Getting the latest'); fetchAll(true).then(function (n) { render(); if (!n) UI.toast('Still nothing. Try again in a moment'); });
  }

  /* ---------- start ---------- */
  $$('[data-settings]').forEach(function (b) { b.innerHTML = icon('settings'); b.onclick = function () { renderSet(); UI.push('set'); }; });
  $$('[data-back]').forEach(function (b) { b.insertAdjacentHTML('afterbegin', icon('back') + '<span>Back</span>'); b.onclick = function () { UI.pop(); render(); }; });
  $$('[data-close]').forEach(function (b) { b.onclick = function () { UI.close(b.getAttribute('data-close')); }; });
  var lb = $('#h-listen'); lb.innerHTML = icon('phones'); lb.hidden = !UI.canSay(); lb.onclick = openListen;
  $('#w-all').onclick = function () { if (S.words.seen.length) openWords(); };
  render(); renderSet(); UI.show('home');
  if (live()) fetchAll();
  document.addEventListener('visibilitychange', function () { if (document.visibilityState !== 'visible') return; render(); if (live()) fetchAll(); });
})();
<\/script>
</body>
</html>
`;export{e as default};